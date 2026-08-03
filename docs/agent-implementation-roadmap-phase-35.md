# Phase 35 — Battle audio and replay accessibility

## Goal

Give immutable battle replays a reusable audio layer and explicit accessibility controls without
moving any combat timing, hit detection, or outcome authority into the browser.

## Delivered scope

1. A battle-audio director maps replay beats to deterministic synthesized cues.
2. Technique schools, misses, round transitions, pressure, and finish beats receive distinct cue
   shapes.
3. A low-volume ambient layer provides placeholder battle music after browser audio is unlocked by
   player interaction.
4. Master, music, and effects channels are independently adjustable.
5. Mute, captions, action announcements, high contrast, and motion preferences are exposed from the
   replay controls.
6. Preferences are normalized, versioned, and persisted in local storage.
7. Motion can follow the operating system, always reduce animation, or explicitly allow full
   animation.
8. Invalid persisted settings fall back to safe defaults rather than breaking replay startup.
9. Audio remains cosmetic: replay duration, event grouping, and server-authored outcomes are
   unchanged.

## Runtime boundaries

- Web Audio starts only after a browser-approved user gesture.
- Current tones and ambient music are generated placeholders, not final mastered assets.
- Captions and action announcements are driven by the same immutable narration as the visual
  director.
- No accessibility preference is written to SpaceTimeDB in this phase.

## Verification path

- preference normalization and volume-composition unit tests;
- deterministic cue-selection unit tests;
- web typecheck and unit tests;
- production build and manual desktop/mobile replay inspection;
- reduced-motion, muted, caption-off, and high-contrast checks.
