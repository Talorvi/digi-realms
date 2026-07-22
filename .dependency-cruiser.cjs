const domainNames = [
  'identity',
  'lifecycle',
  'care',
  'evolution',
  'combat',
  'expeditions',
  'habitat',
  'journal',
];

const crossDomainRules = domainNames.map((domain) => ({
  name: `domain-${domain}-must-not-import-other-domains`,
  severity: 'error',
  comment:
    'Bounded contexts coordinate through application commands and events, not direct imports.',
  from: {
    path: `(^|/)packages/domain/src/${domain}/`,
  },
  to: {
    path: `(^|/)packages/domain/src/(?:${domainNames.filter((item) => item !== domain).join('|')})/`,
  },
}));

module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'no-unresolvable',
      severity: 'error',
      from: {},
      to: { couldNotResolve: true },
    },
    {
      name: 'domain-must-not-depend-on-web',
      severity: 'error',
      from: { path: '(^|/)packages/domain/src/' },
      to: { path: '(^|/)apps/web/src/' },
    },
    {
      name: 'domain-must-not-depend-on-backend-runtime',
      severity: 'error',
      from: { path: '(^|/)packages/domain/src/' },
      to: { path: '(^|/)modules/game/src/' },
    },
    {
      name: 'domain-must-not-depend-on-framework-runtime',
      severity: 'error',
      from: { path: '(^|/)packages/domain/src/' },
      to: { path: '(^|/)(vue|pinia|vue-router|spacetimedb)(/|$)' },
    },
    {
      name: 'content-must-not-depend-on-web',
      severity: 'error',
      from: { path: '(^|/)packages/content/src/' },
      to: { path: '(^|/)apps/web/src/' },
    },
    {
      name: 'content-must-not-depend-on-backend-runtime',
      severity: 'error',
      from: { path: '(^|/)packages/content/src/' },
      to: { path: '(^|/)modules/game/src/' },
    },
    {
      name: 'content-must-not-depend-on-framework-runtime',
      severity: 'error',
      from: { path: '(^|/)packages/content/src/' },
      to: { path: '(^|/)(vue|pinia|vue-router|spacetimedb)(/|$)' },
    },
    {
      name: 'backend-must-not-depend-on-web',
      severity: 'error',
      from: { path: '(^|/)modules/game/src/' },
      to: { path: '(^|/)apps/web/src/' },
    },
    {
      name: 'web-must-not-import-backend-source',
      severity: 'error',
      from: { path: '(^|/)apps/web/src/' },
      to: { path: '(^|/)modules/game/src/' },
    },
    {
      name: 'generated-bindings-must-use-adapter',
      severity: 'error',
      comment:
        'Hand-written web code imports generated bindings only through services/spacetime/module-bindings.ts.',
      from: {
        path: '(^|/)apps/web/src/',
        pathNot: [
          '(^|/)apps/web/src/generated/',
          '(^|/)apps/web/src/services/spacetime/module-bindings\\.ts$',
        ],
      },
      to: { path: '(^|/)apps/web/src/generated/' },
    },
    ...crossDomainRules,
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '(^|/)(dist|coverage|test-results|playwright-report)/' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    combinedDependencies: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['types', 'import', 'default'],
      mainFields: ['types', 'module', 'main'],
    },
  },
};
