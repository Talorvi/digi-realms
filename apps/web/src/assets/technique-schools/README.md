# Technique school icons

This directory contains the reusable symbols for the eight global technique schools.

| Stable school key | Asset | Symbol |
| --- | --- | --- |
| `body` | `body.svg` | clawed shield |
| `ember` | `ember.svg` | layered flame |
| `current` | `current.svg` | spiral current |
| `gale` | `gale.svg` | three wind streaks |
| `stone` | `stone.svg` | fractured stone |
| `bloom` | `bloom.svg` | sprouting plant |
| `venom` | `venom.svg` | fang and toxin drop |
| `resonance` | `resonance.svg` | concentric vibration waves |

The icons were separated and cleaned from a 1536×1024 source sheet generated for Digital Realms
with OpenAI/ChatGPT image generation. They were normalized to a common 512×512 view box and traced
as SVG paths so they can be scaled and recolored without maintaining separate raster variants.

Every icon uses `currentColor`, so normal CSS color utilities can style it when the SVG is embedded
inline. When loaded through an `<img>` element, use the SVG as a mask when runtime recoloring is
required.

The shape must remain sufficient to identify a school. Color is supplementary and must not be the
only distinction between technique schools.
