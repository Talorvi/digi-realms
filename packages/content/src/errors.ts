export interface ContentIssue {
  readonly path: string;
  readonly message: string;
}

export class ContentValidationError extends Error {
  public readonly issues: readonly ContentIssue[];

  public constructor(source: string, issues: readonly ContentIssue[]) {
    super(
      `Invalid content in ${source}: ${issues.map((issue) => `${issue.path}: ${issue.message}`).join('; ')}`,
    );
    this.name = 'ContentValidationError';
    this.issues = Object.freeze([...issues]);
  }
}

export class ContentNotFoundError extends Error {
  public constructor(kind: string, key: string) {
    super(`${kind} content not found: ${key}`);
    this.name = 'ContentNotFoundError';
  }
}
