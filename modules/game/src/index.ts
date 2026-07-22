import { schema, SenderError, table, t } from 'spacetimedb/server';

import {
  normalizePlayerProfileUpdate,
  normalizePlayerRegistration,
  PlayerProfileValidationError,
} from '@digital-realms/domain/identity';

const MODULE_NAME = 'digital-realms-game';
const MODULE_VERSION = '0.1.0-foundation';
const SCHEMA_VERSION = 1;

const player = table(
  {},
  {
    id: t.uuid().primaryKey(),
    identity: t.identity().unique(),
    username: t.string().unique(),
    displayName: t.string(),
    timezone: t.string(),
    locale: t.string(),
    status: t.string(),
    tutorialStep: t.u16(),
    createdAt: t.timestamp(),
    updatedAt: t.timestamp(),
    lastSeenAt: t.timestamp(),
  },
);

const myPlayerRow = t.row('MyPlayerProfileRow', {
  playerId: t.uuid().primaryKey(),
  username: t.string(),
  displayName: t.string(),
  timezone: t.string(),
  locale: t.string(),
  status: t.string(),
  tutorialStep: t.u16(),
  createdAt: t.timestamp(),
  updatedAt: t.timestamp(),
});

const spacetimedb = schema({
  moduleInfo: table(
    { public: true },
    {
      id: t.u8().primaryKey(),
      moduleName: t.string(),
      moduleVersion: t.string(),
      schemaVersion: t.u32(),
      pingCount: t.u32(),
      lastPingRequestId: t.string(),
    },
  ),
  player,
});

export default spacetimedb;

export const init = spacetimedb.init((ctx) => {
  ctx.db.moduleInfo.insert({
    id: 1,
    moduleName: MODULE_NAME,
    moduleVersion: MODULE_VERSION,
    schemaVersion: SCHEMA_VERSION,
    pingCount: 0,
    lastPingRequestId: '',
  });
});

export const developmentPing = spacetimedb.reducer(
  { requestId: t.string() },
  (ctx, { requestId }) => {
    const current = ctx.db.moduleInfo.id.find(1);
    if (!current) {
      throw new Error('module_info foundation row is missing');
    }

    ctx.db.moduleInfo.id.update({
      ...current,
      pingCount: current.pingCount + 1,
      lastPingRequestId: requestId,
    });
  },
);

function reducerError(code: string, message: string): never {
  throw new SenderError(`${code}: ${message}`);
}

function normalizeRegistration(input: {
  readonly username: string;
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
}) {
  try {
    return normalizePlayerRegistration(input);
  } catch (error) {
    if (error instanceof PlayerProfileValidationError) {
      return reducerError(error.code, error.message);
    }
    throw error;
  }
}

function normalizeProfileUpdate(input: {
  readonly displayName: string;
  readonly timezone: string;
  readonly locale: string;
}) {
  try {
    return normalizePlayerProfileUpdate(input);
  } catch (error) {
    if (error instanceof PlayerProfileValidationError) {
      return reducerError(error.code, error.message);
    }
    throw error;
  }
}

export const registerPlayer = spacetimedb.reducer(
  {
    username: t.string(),
    displayName: t.string(),
    timezone: t.string(),
    locale: t.string(),
  },
  (ctx, input) => {
    if (ctx.db.player.identity.find(ctx.sender)) {
      reducerError('player.already_registered', 'This identity already has a player profile');
    }

    const profile = normalizeRegistration(input);
    if (ctx.db.player.username.find(profile.username)) {
      reducerError('player.username_unavailable', 'This username is already in use');
    }

    ctx.db.player.insert({
      id: ctx.newUuidV7(),
      identity: ctx.sender,
      username: profile.username,
      displayName: profile.displayName,
      timezone: profile.timezone,
      locale: profile.locale,
      status: 'active',
      tutorialStep: 0,
      createdAt: ctx.timestamp,
      updatedAt: ctx.timestamp,
      lastSeenAt: ctx.timestamp,
    });
  },
);

export const updatePlayerProfile = spacetimedb.reducer(
  {
    displayName: t.string(),
    timezone: t.string(),
    locale: t.string(),
  },
  (ctx, input) => {
    const current = ctx.db.player.identity.find(ctx.sender);
    if (!current) {
      reducerError('player.not_registered', 'Register a player profile before updating it');
    }

    const profile = normalizeProfileUpdate(input);
    ctx.db.player.id.update({
      ...current,
      displayName: profile.displayName,
      timezone: profile.timezone,
      locale: profile.locale,
      updatedAt: ctx.timestamp,
      lastSeenAt: ctx.timestamp,
    });
  },
);

export const myPlayer = spacetimedb.view(
  { name: 'my_player', public: true },
  t.option(myPlayerRow),
  (ctx) => {
    const current = ctx.db.player.identity.find(ctx.sender);
    if (!current) return undefined;

    return {
      playerId: current.id,
      username: current.username,
      displayName: current.displayName,
      timezone: current.timezone,
      locale: current.locale,
      status: current.status,
      tutorialStep: current.tutorialStep,
      createdAt: current.createdAt,
      updatedAt: current.updatedAt,
    };
  },
);
