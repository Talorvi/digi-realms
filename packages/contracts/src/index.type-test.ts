import type {
  CommandId,
  CommandMetadata,
  ContentReleaseVersion,
  IdempotencyKey,
  RulesetVersion,
} from './index.js';

const metadata: CommandMetadata = {
  commandId: 'command-1' as CommandId,
  idempotencyKey: 'request-1' as IdempotencyKey,
  issuedAt: '2026-07-22T10:00:00.000Z',
  rulesetVersion: 'rules-1' as RulesetVersion,
  contentReleaseVersion: 'content-1' as ContentReleaseVersion,
};

JSON.stringify(metadata);

// @ts-expect-error raw strings must be explicitly validated or branded at a boundary
const invalidCommandId: CommandId = 'command-1';
void invalidCommandId;
