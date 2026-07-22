import { schema, table, t } from 'spacetimedb/server';

const MODULE_NAME = 'digital-realms-game';
const MODULE_VERSION = '0.1.0-foundation';
const SCHEMA_VERSION = 1;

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
