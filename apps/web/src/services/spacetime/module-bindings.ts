/**
 * Hand-written boundary around generated SpaceTimeDB code.
 * Application features should import through this adapter instead of reaching
 * into the generated directory directly.
 */
export {
  DbConnection,
  DbConnectionBuilder,
  reducers,
  tables,
  type ErrorContext,
  type EventContext,
  type ReducerEventContext,
  type SubscriptionEventContext,
  type SubscriptionHandle,
} from '../../generated/index';
