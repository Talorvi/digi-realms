# @digital-realms/content

Typed, read-only access to versioned Digital Realms content.

The package:

- parses evolution-line manifests and evolution requirement sets from `unknown` input;
- reports validation errors with field paths;
- preserves stable keys instead of replacing them with display names;
- creates an immutable registry for lines, nodes, routes, and requirement sets;
- provides a Node-only file-loading adapter through `@digital-realms/content/node`;
- does not evaluate evolution requirements or perform mutations.
