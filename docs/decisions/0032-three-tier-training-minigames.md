# 0032. Three-tier training minigames

## Status

Accepted.

## Context

The foundation care ruleset exposed eleven named training activities directly to the player. They
were useful as internal evolution and personality signals, but presenting every activity as a
separate habitat action made routine care difficult to understand and would become increasingly
confusing as more species were added.

Training also resolved immediately after a button press. Player execution did not affect the
result, so training lacked the interactive character expected from an important recurring care
action.

## Decision

The habitat exposes exactly three training programs:

- **Calm training** — low cost, forgiving timing, no additional health-condition risk.
- **Normal training** — balanced cost, timing difficulty, and reward.
- **Extreme training** — highest cost and potential reward, with a result-dependent chance of a
  persistent health condition.

Every program launches a server-owned timing minigame. Starting a session selects one of the
program's allowed motion patterns and generates a deterministic randomized motion plan containing
separate keyframe tracks for:

- the player marker;
- the centre and width of the `good` zone;
- the offset and width of the nested `excellent` zone.

The foundation patterns are `drift`, `crossing`, `pulse`, and `orbit`. Both result zones move during
the session and their widths vary. The excellent zone remains nested inside the good zone, but does
not have to share its centre.

The browser receives the visual motion plan and interpolates it for presentation. It does not expose
static target coordinates or radii as test or data attributes. Completing a session sends the
session identifier and the elapsed time at which the player pressed Stop, never a position, score,
or grade. The module validates that time against its own session clock, evaluates the stored motion
plan, and calculates the marker position, moving-zone positions, score, grade, care effects,
personality strength, evolution progress, and any health-condition roll.

The immutable session also records the server receipt time and timing skew. This supports later
abuse analysis without treating a streak of accurate human results as proof of automation.

The three result grades are:

- `basic` — one progress unit and the weakest positive effects;
- `good` — one progress unit and stronger positive effects;
- `excellent` — two progress units and the strongest positive effects.

Training costs are never reduced by a poor result. Quality scales only positive care and
personality effects. Extreme training uses a per-grade risk configured in content; the foundation
values are 30% for `basic`, 15% for `good`, and 5% for `excellent`.

## Compatibility

The previous named activities remain as internal drill keys and as a temporary legacy reducer
surface. Existing evolution requirements continue to count those drill keys. New sessions select a
species-appropriate drill from earlier environmental evidence and health history. A fallback drill
is configured for every species/program combination, allowing the three-button interface to
preserve route diversity without asking the player to understand eleven specialized actions.

Legacy care evidence and new session progress are combined when evolution requirements are
evaluated. New care evidence records the public program key, while the immutable training session
stores the selected internal drill and awarded progress units.

## Consequences

- Routine training has a small, stable choice set even as the creature catalogue grows.
- Skill affects the outcome without allowing the client to declare its own grade or risk result.
- Per-session motion plans prevent a simple fixed-delay script from repeating one successful click.
- Removing raw target values from DOM attributes increases the cost of browser-only automation,
  although a sufficiently advanced client can still inspect or visually follow the public motion
  plan. Server-side timing validation remains the authoritative protection.
- Excellent play can accelerate training-based evolution progress.
- Extreme training remains optional and visibly communicates its health risk.
- Internal drill balancing must be maintained in content when species or evolution routes are
  added.
- The legacy `train_partner` reducer can be removed only after migration and smoke coverage no
  longer depend on it.
