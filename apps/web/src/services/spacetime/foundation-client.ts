import type {
  MyPlayerProfile,
  PlayerId,
  PlayerStatus,
  RegisterPlayerInput,
  UpdatePlayerProfileInput,
} from '@digital-realms/contracts';

import { DbConnection, type SubscriptionHandle } from './module-bindings';
import {
  checkFoundationContract,
  type FoundationModuleInfo,
  reconnectDelayMilliseconds,
} from './foundation-contract';
import type { SpacetimeTokenStore } from './token-store';

export type FoundationConnectionState =
  | 'idle'
  | 'connecting'
  | 'subscribing'
  | 'ready'
  | 'reconnecting'
  | 'connection-error'
  | 'schema-mismatch'
  | 'disconnected';

export interface FoundationClientConfig {
  readonly uri: string;
  readonly database: string;
  readonly tokenStore?: SpacetimeTokenStore;
}

export interface FoundationClientSnapshot {
  readonly state: FoundationConnectionState;
  readonly message: string | null;
  readonly identity: string | null;
  readonly moduleInfo: FoundationModuleInfo | null;
  readonly player: MyPlayerProfile | null;
}

interface MyPlayerRowLike {
  readonly playerId: { toString(): string };
  readonly username: string;
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
  readonly status: string;
  readonly tutorialStep: number;
  readonly createdAt: { toISOString(): string };
  readonly updatedAt: { toISOString(): string };
}

export type FoundationClientListener = (snapshot: FoundationClientSnapshot) => void;

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export class FoundationSpacetimeClient {
  readonly #config: FoundationClientConfig;
  readonly #listener: FoundationClientListener;
  #connection: DbConnection | null = null;
  #subscription: SubscriptionHandle | null = null;
  #token: string | undefined;
  #identity: string | null = null;
  #moduleInfo: FoundationModuleInfo | null = null;
  #player: MyPlayerProfile | null = null;
  #state: FoundationConnectionState = 'idle';
  #message: string | null = null;
  #manualDisconnect = false;
  #reconnectAttempt = 0;
  #reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  #connectTimeout: ReturnType<typeof setTimeout> | null = null;
  #suppressNextDisconnect = false;

  public constructor(config: FoundationClientConfig, listener: FoundationClientListener) {
    this.#config = config;
    this.#listener = listener;
    this.#token = config.tokenStore?.load();
  }

  public connect(): void {
    if (this.#connection || this.#reconnectTimer) return;
    this.#manualDisconnect = false;
    this.#openConnection(false);
  }

  public disconnect(): void {
    this.#manualDisconnect = true;
    if (this.#reconnectTimer) {
      clearTimeout(this.#reconnectTimer);
      this.#reconnectTimer = null;
    }
    this.#clearConnectTimeout();
    if (this.#subscription?.isActive()) {
      this.#subscription.unsubscribe();
    }
    this.#subscription = null;
    this.#connection?.disconnect();
    this.#connection = null;
    this.#setState('disconnected', null);
  }

  public async ping(requestId: string): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB foundation connection is not ready');
    }
    if (!requestId.trim()) {
      throw new Error('Diagnostic request ID must not be empty');
    }

    // Intentionally no automatic retry. A caller may decide what to do after a
    // transport failure without risking a duplicate reducer execution.
    await this.#connection.reducers.developmentPing({ requestId });
  }

  public async registerPlayer(input: RegisterPlayerInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.registerPlayer(input);
  }

  public async updatePlayerProfile(input: UpdatePlayerProfileInput): Promise<void> {
    if (!this.#connection || this.#state !== 'ready') {
      throw new Error('SpaceTimeDB connection is not ready');
    }
    await this.#connection.reducers.updatePlayerProfile(input);
  }

  #openConnection(isReconnect: boolean): void {
    this.#setState(isReconnect ? 'reconnecting' : 'connecting', null);

    try {
      let builder = DbConnection.builder()
        .withUri(this.#config.uri)
        .withDatabaseName(this.#config.database)
        .withCompression('gzip')
        .withLightMode(true)
        .onConnect((connection, identity, token) => {
          this.#clearConnectTimeout();
          this.#connection = connection;
          this.#token = token;
          this.#config.tokenStore?.save(token);
          this.#identity = identity.toHexString();
          this.#setState('subscribing', null);
          this.#subscribe(connection);
        })
        .onConnectError((_context, error) => {
          this.#clearConnectTimeout();
          this.#connection = null;
          this.#setState(
            'connection-error',
            errorMessage(error, 'Unable to connect to SpaceTimeDB'),
          );
          this.#scheduleReconnect();
        })
        .onDisconnect((_context, error) => {
          this.#clearConnectTimeout();
          this.#connection = null;
          this.#subscription = null;
          if (this.#manualDisconnect || this.#suppressNextDisconnect) {
            this.#suppressNextDisconnect = false;
            return;
          }
          this.#setState(
            'reconnecting',
            errorMessage(error, 'SpaceTimeDB connection was interrupted'),
          );
          this.#scheduleReconnect();
        });

      if (this.#token) {
        builder = builder.withToken(this.#token);
      }

      this.#connection = builder.build();
      this.#connectTimeout = setTimeout(() => {
        const timedOutConnection = this.#connection;
        this.#connection = null;
        this.#suppressNextDisconnect = true;
        timedOutConnection?.disconnect();
        this.#setState('connection-error', 'SpaceTimeDB connection timed out');
        this.#scheduleReconnect();
      }, 5000);
    } catch (error) {
      this.#connection = null;
      this.#setState(
        'connection-error',
        errorMessage(error, 'Unable to create SpaceTimeDB client'),
      );
      this.#scheduleReconnect();
    }
  }

  #subscribe(connection: DbConnection): void {
    connection.db.moduleInfo.onInsert((_context, row) => this.#acceptModuleInfo(row));
    connection.db.moduleInfo.onUpdate((_context, _oldRow, row) => this.#acceptModuleInfo(row));
    connection.db.myPlayer.onInsert((_context, row) => this.#acceptPlayer(row));
    connection.db.myPlayer.onUpdate((_context, _oldRow, row) => this.#acceptPlayer(row));
    connection.db.myPlayer.onDelete(() => {
      this.#player = null;
      this.#emitSnapshot();
    });

    this.#subscription = connection
      .subscriptionBuilder()
      .onApplied(() => {
        this.#reconnectAttempt = 0;
        const player = connection.db.myPlayer.iter().next().value;
        this.#player = player ? this.#mapPlayer(player) : null;

        const row = connection.db.moduleInfo.iter().next().value;
        if (row) {
          this.#acceptModuleInfo(row);
        } else {
          this.#setState('connection-error', 'The module_info foundation row is missing');
          return;
        }
      })
      .onError(() => {
        this.#setState('connection-error', 'The module_info subscription was rejected');
      })
      .subscribe(['SELECT * FROM module_info', 'SELECT * FROM my_player']);
  }

  #mapPlayer(row: MyPlayerRowLike): MyPlayerProfile {
    const allowedStatuses: readonly PlayerStatus[] = ['active', 'restricted', 'disabled'];
    if (!allowedStatuses.includes(row.status as PlayerStatus)) {
      throw new Error(`Unsupported player status: ${row.status}`);
    }

    return Object.freeze({
      playerId: row.playerId.toString() as PlayerId,
      username: row.username,
      displayName: row.displayName,
      timezone: row.timezone,
      locale: row.locale,
      status: row.status as PlayerStatus,
      tutorialStep: row.tutorialStep,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    });
  }

  #acceptPlayer(row: MyPlayerRowLike): void {
    this.#player = this.#mapPlayer(row);
    this.#emitSnapshot();
  }

  #acceptModuleInfo(row: {
    readonly moduleName: string;
    readonly moduleVersion: string;
    readonly schemaVersion: number;
    readonly pingCount: number;
    readonly lastPingRequestId: string;
  }): void {
    const moduleInfo = Object.freeze({
      moduleName: row.moduleName,
      moduleVersion: row.moduleVersion,
      schemaVersion: row.schemaVersion,
      pingCount: row.pingCount,
      lastPingRequestId: row.lastPingRequestId,
    });
    this.#moduleInfo = moduleInfo;
    const contract = checkFoundationContract(moduleInfo);
    this.#setState(contract.compatible ? 'ready' : 'schema-mismatch', contract.message);
  }

  #clearConnectTimeout(): void {
    if (this.#connectTimeout) {
      clearTimeout(this.#connectTimeout);
      this.#connectTimeout = null;
    }
  }

  #scheduleReconnect(): void {
    if (this.#manualDisconnect || this.#reconnectTimer) return;
    const delay = reconnectDelayMilliseconds(this.#reconnectAttempt);
    this.#reconnectAttempt += 1;
    this.#reconnectTimer = setTimeout(() => {
      this.#reconnectTimer = null;
      this.#openConnection(true);
    }, delay);
  }

  #setState(state: FoundationConnectionState, message: string | null): void {
    this.#state = state;
    this.#message = message;
    this.#emitSnapshot();
  }

  #emitSnapshot(): void {
    this.#listener(
      Object.freeze({
        state: this.#state,
        message: this.#message,
        identity: this.#identity,
        moduleInfo: this.#moduleInfo,
        player: this.#player,
      }),
    );
  }
}
