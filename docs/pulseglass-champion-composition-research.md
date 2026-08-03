# Pulseglass Champion team-composition research

## Purpose

This report compares every unique team made from the seven Champion forms in the first Pulseglass
Egg family:

- Rampartusk;
- Gravemaw;
- Veilwing;
- Kilnkin;
- Patchmire;
- Skyribbon;
- Tidecoil.

The research does **not** change technique definitions, effect values, targeting, spatial profiles,
combat stats, behavior profiles, or loadouts. It only runs the existing canonical content through
the production continuous-timeline resolver.

Rookie, Ultimate, and Mega forms are not mixed into this matrix. Champion is the only stage in the
first Egg family with enough distinct forms to compare every unique 2v2 and 4v4 composition without
mixing evolution power levels.

## Method

- 21 unique 2-creature compositions;
- 35 unique 4-creature compositions;
- complete round-robin against every other composition of the same size;
- every matchup repeated after swapping alpha and beta sides;
- rotating `balanced`, `focus_fire`, `break_frontline`, and `controlled_advance` tactics;
- deterministic loadout-order reversal across samples;
- continuous timeline with a ten-tick upkeep interval and the production safety guard;
- canonical Pulseglass combat profiles, behavior profiles, shared techniques, statuses, terrain,
  mass, movement, and target selection.

The current test sample contains:

| Format | Unique compositions | Generated battles | Battles per composition |
|---|---:|---:|---:|
| 2v2 | 21 | 2,520 | 240 |
| 4v4 | 35 | 3,570 | 204 |

`Score` is match points divided by battles: one point for a win and half a point for a draw. The
current matrix produced no draws.

## 2v2 ranking

| Rank | Composition | Score | Wins by elimination | Average survivors | Average health remaining | Average duration |
|---:|---|---:|---:|---:|---:|---:|
| 1 | Kilnkin + Tidecoil | 91.3% | 100.0% | 1.74 | 53.9% | 177.7 ticks |
| 2 | Gravemaw + Kilnkin | 85.0% | 99.5% | 1.51 | 37.1% | 189.9 ticks |
| 3 | Rampartusk + Tidecoil | 80.8% | 100.0% | 1.47 | 38.1% | 225.1 ticks |
| 4 | Gravemaw + Tidecoil | 73.3% | 100.0% | 1.29 | 37.3% | 244.6 ticks |
| 5 | Tidecoil + Veilwing | 72.9% | 99.4% | 1.30 | 30.9% | 234.9 ticks |
| 6 | Kilnkin + Rampartusk | 71.7% | 100.0% | 1.21 | 27.3% | 202.1 ticks |
| 7 | Patchmire + Tidecoil | 67.9% | 100.0% | 1.15 | 30.1% | 252.1 ticks |
| 8 | Kilnkin + Veilwing | 66.7% | 100.0% | 1.21 | 25.7% | 184.8 ticks |
| 9 | Kilnkin + Patchmire | 66.3% | 98.7% | 1.19 | 22.8% | 178.6 ticks |
| 10 | Kilnkin + Skyribbon | 55.0% | 100.0% | 1.00 | 22.6% | 219.3 ticks |

### 2v2 interpretation

**Kilnkin + Tidecoil is the clearest current recommendation.** Kilnkin supplies fast offensive
pressure while Tidecoil contributes control, durability, and enough protection for Kilnkin to keep
acting. The duo wins more often, ends fights quickly, and retains substantially more health than
the other leading pairs.

The second meaningful archetype is double pressure: **Gravemaw + Kilnkin**. It is less durable than
the leading pair but converts almost every victory into a full elimination.

For a defensive alternative, **Rampartusk + Tidecoil** is the strongest tested pair. It is slower,
but it retains more structure than most non-leading compositions.

Average composition score by creature:

| Creature | Average score across its six duos | Top-quartile appearances |
|---|---:|---:|
| Kilnkin | 72.6% | 3/6 |
| Tidecoil | 71.7% | 4/6 |
| Gravemaw | 53.5% | 2/6 |
| Rampartusk | 45.5% | 2/6 |
| Veilwing | 39.8% | 1/6 |
| Patchmire | 39.4% | 0/6 |
| Skyribbon | 27.4% | 0/6 |

## 4v4 ranking

| Rank | Composition | Score | Wins by elimination | Average survivors | Average health remaining | Average duration |
|---:|---|---:|---:|---:|---:|---:|
| 1 | Gravemaw + Kilnkin + Rampartusk + Tidecoil | 78.4% | 99.4% | 2.57 | 37.6% | 267.3 ticks |
| 2 | Kilnkin + Rampartusk + Skyribbon + Tidecoil | 77.9% | 98.1% | 2.51 | 36.3% | 382.4 ticks |
| 3 | Gravemaw + Kilnkin + Skyribbon + Tidecoil | 76.0% | 97.4% | 2.39 | 35.4% | 396.2 ticks |
| 4 | Gravemaw + Kilnkin + Tidecoil + Veilwing | 73.0% | 99.3% | 2.05 | 27.8% | 296.5 ticks |
| 5 | Gravemaw + Rampartusk + Skyribbon + Tidecoil | 69.6% | 99.3% | 2.11 | 31.5% | 324.3 ticks |
| 6 | Kilnkin + Rampartusk + Tidecoil + Veilwing | 66.2% | 98.5% | 2.08 | 28.3% | 361.8 ticks |
| 7 | Gravemaw + Rampartusk + Tidecoil + Veilwing | 62.7% | 100.0% | 1.76 | 23.0% | 278.5 ticks |
| 8 | Gravemaw + Kilnkin + Rampartusk + Skyribbon | 60.8% | 100.0% | 1.79 | 20.9% | 288.4 ticks |
| 9 | Kilnkin + Patchmire + Rampartusk + Tidecoil | 60.3% | 95.9% | 1.98 | 26.6% | 537.3 ticks |
| 10 | Gravemaw + Patchmire + Rampartusk + Tidecoil | 59.8% | 99.2% | 1.66 | 23.2% | 297.2 ticks |

### 4v4 interpretation

The strongest current aggressive composition is:

> **Gravemaw + Kilnkin + Rampartusk + Tidecoil**

It combines two finishers, a durable frontline, and the strongest current control anchor. It is
also substantially faster than the next two compositions.

The strongest more balanced composition is:

> **Kilnkin + Rampartusk + Skyribbon + Tidecoil**

Its score is only 0.5 percentage point lower than the leader. It trades some direct pressure for
more support and control actions, but its average battle is much longer.

Skyribbon improves noticeably from 2v2 to 4v4. Its team-wide and area-oriented value has more
targets and more time to matter. Patchmire currently scales least successfully into four-creature
teams and appears in only one top-quartile composition.

Average composition score by creature:

| Creature | Average score across its twenty squads | Top-quartile appearances |
|---|---:|---:|
| Tidecoil | 58.6% | 8/20 |
| Kilnkin | 52.3% | 7/20 |
| Gravemaw | 52.2% | 6/20 |
| Rampartusk | 51.7% | 7/20 |
| Skyribbon | 47.3% | 4/20 |
| Veilwing | 45.7% | 3/20 |
| Patchmire | 42.2% | 1/20 |

## Current conclusions

1. **Tidecoil is the strongest general team anchor.** It appears in four of the six top-quartile
   duos and eight of the nine top-quartile 4v4 squads.
2. **Kilnkin is the strongest offensive partner.** Its speed and pressure convert Tidecoil's control
   into short, decisive fights.
3. **Gravemaw is strongest when another creature protects or controls space for it.** It performs
   especially well beside Kilnkin or in the full leading 4v4 core.
4. **Rampartusk is more valuable in complete teams than its individual average suggests.** It
   appears in seven top-quartile 4v4 squads.
5. **Skyribbon is a scaling team piece rather than a strong duo anchor.** Its relative position
   improves materially in 4v4.
6. **Patchmire needs observation, not an immediate technique change.** The current result may come
   from its loadout, utility selector, matchup environment, or insufficient payoff for its survival
   identity. This study intentionally does not alter any of those systems.

## Caveats discovered by the matrix

### Alpha-side initiative

- 2v2 side-win bias: 1.59%;
- 4v4 side-win bias: 12.55% in favor of alpha.

Every composition receives the same number of alpha and beta games, so composition exposure is
balanced. The larger 4v4 initiative bias should still be investigated before treating small gaps
between neighboring squads as definitive.

### Legal-action waits

- 2v2: 0 unexpected legal waits across 102,543 actions and no-legal-technique waits;
- 4v4: 131 across 713,880, or 0.018%.

This is small enough not to invalidate the ranking, but it identifies a separate utility-selector
edge case in dense battles. The research records it without changing selector or technique logic.

### Category percentages

One action may belong to more than one category, for example both offense and control. Category
percentages describe how often a category appears among actions and therefore do not need to sum to
100%.

## Reproduction

Run:

```bash
corepack pnpm combat:balance:compositions
```

The test prints:

- the top ten 2v2 and 4v4 compositions;
- inclusion scores for all seven Champions;
- alpha and beta win totals;
- unexpected legal-action waits;
- a deterministic leader-versus-runner-up showcase for each format.

The test also serializes the canonical technique definitions before the matrix and verifies that
they are byte-for-byte identical after all generated battles.
