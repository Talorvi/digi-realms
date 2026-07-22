# Pulseglass Asset Workspace

Store approved or in-progress assets under one directory per creature:

```text
assets/
├── pulseglass-egg/
├── blinkseed/
├── pollen/
├── cinderlyn/
├── mirebit/
├── rampartusk/
├── gravemaw/
├── veilwing/
├── kilnkin/
├── patchmire/
├── skyribbon/
├── tidecoil/
├── bastiora/
├── kernox/
├── hearthloom/
├── auralith-sovereign/
├── kinetarch/
└── havenwake/
```

## Naming convention

```text
<stable-slug>__<asset-purpose>__<view-or-state>__v<number>.<ext>
```

Examples:

```text
cinderlyn__concept__front__v01.png
cinderlyn__silhouette__battle__v02.svg
cinderlyn__portrait__happy__v03.webp
cinderlyn__habitat-animation__high-bond__v01.mp4
cinderlyn__vfx__ember-packet__v02.webm
```

## Suggested asset purposes

- `concept`
- `turnaround`
- `silhouette`
- `portrait`
- `journal-card`
- `habitat-animation`
- `battle-animation`
- `evolution-animation`
- `vfx`
- `icon`
- `audio-reference`

## Required metadata

Each approved asset should be accompanied by source metadata in the production asset system:

- creature stable key;
- artist or generator provenance;
- creation date;
- usage rights;
- approval status;
- revision;
- intended screen and resolution;
- spoiler visibility;
- notes about variants and deprecated versions.

Do not expose hidden species names in asset URLs shipped to clients before their release. Production builds may require opaque asset IDs or release-specific bundles.

Large binary assets should eventually live in the project’s selected media storage rather than Git. This directory defines organization and may contain lightweight references, thumbnails, or development mockups.

## Review vocabulary

Approval status:

- `draft` — working material, not suitable for implementation;
- `review` — ready for design, originality, rights, and production review;
- `approved` — accepted against the current canonical creature record;
- `deprecated` — retained only for history and must not be used in new builds.

Provenance:

- `human` — created directly by a human artist or designer;
- `generated` — produced by a generative system from a recorded prompt;
- `edited` — materially transformed from one identified source;
- `mixed` — combines human, generated, or licensed sources and must list all inputs.

Use `_templates/asset-metadata.template.yaml` beside every reviewed asset. Approval is revision-specific and becomes stale when the canonical creature record changes.
