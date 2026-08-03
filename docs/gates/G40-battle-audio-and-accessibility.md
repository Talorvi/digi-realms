# G40 — Battle audio and replay accessibility

STATUS: VERIFIED LOCALLY

## Required player path

1. The player opens an immutable 1v1 replay.
2. The replay can play without audio permission or audio hardware.
3. A player interaction unlocks synthesized music and event cues.
4. The player independently changes master, music, and effects volume.
5. The player can mute audio, hide captions, disable announcements, request high contrast, or
   override motion behaviour.
6. Reloading restores the normalized preferences.

## Pass criteria

- invalid stored values cannot break replay startup;
- mute produces an effective volume of zero on both channels;
- reduced motion still preserves readable state transitions;
- captions remain available independently of audio;
- action announcements can be disabled without hiding visual narration;
- audio code does not alter replay event order, timing metadata, or combat authority;
- web typecheck and unit tests pass.

## Known follow-up

Final music composition, mastered effects, spatial mixing, haptics, and account-synchronized
preferences remain separate production work.
