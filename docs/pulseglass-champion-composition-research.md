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
| 1 | Kilnkin + Tidecoil | 91.3% | 100.0% | 1.74 | 54.0% | 177.7 ticks |
| 2 | Gravemaw + Kilnkin | 83.8% | 99.5% | 1.49 | 40.8% | 184.7 ticks |
| 3 | Rampartusk + Tidecoil | 80.8% | 100.0% | 1.47 | 38.1% | 225.1 ticks |
| 4 | Gravemaw + Tidecoil | 75.0% | 100.0% | 1.30 | 39.3% | 244.6 ticks |
| 5 | Tidecoil + Veilwing | 73.3% | 99.4% | 1.31 | 31.3% | 233.5 ticks |
| 6 | Kilnkin + Rampartusk | 71.7% | 100.0% | 1.21 | 27.3% | 202.1 ticks |
| 7 | Patchmire + Tidecoil | 67.1% | 100.0% | 1.13 | 30.1% | 251.6 ticks |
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
| Kilnkin | 72.4% | 3/6 |
| Tidecoil | 72.1% | 4/6 |
| Gravemaw | 52.3% | 2/6 |
| Rampartusk | 46.5% | 2/6 |
| Veilwing | 40.7% | 1/6 |
| Patchmire | 39.7% | 0/6 |
| Skyribbon | 26.4% | 0/6 |

## 4v4 ranking

| Rank | Composition | Score | Wins by elimination | Average survivors | Average health remaining | Average duration |
|---:|---|---:|---:|---:|---:|---:|
| 1 | Gravemaw + Kilnkin + Rampartusk + Tidecoil | 78.4% | 99.4% | 2.50 | 37.8% | 232.3 ticks |
| 2 | Kilnkin + Rampartusk + Tidecoil + Veilwing | 76.5% | 96.8% | 2.50 | 34.4% | 331.3 ticks |
| 3 | Gravemaw + Kilnkin + Tidecoil + Veilwing | 75.0% | 100.0% | 2.22 | 30.7% | 268.8 ticks |
| 4 | Kilnkin + Rampartusk + Skyribbon + Tidecoil | 74.5% | 97.4% | 2.27 | 34.7% | 380.4 ticks |
| 5 | Gravemaw + Kilnkin + Skyribbon + Tidecoil | 74.0% | 98.7% | 2.25 | 35.2% | 332.2 ticks |
| 6 | Gravemaw + Kilnkin + Patchmire + Tidecoil | 69.1% | 98.6% | 1.97 | 26.4% | 273.2 ticks |
| 7 | Gravemaw + Rampartusk + Skyribbon + Tidecoil | 64.7% | 100.0% | 2.09 | 29.6% | 276.5 ticks |
| 8 | Gravemaw + Rampartusk + Tidecoil + Veilwing | 64.7% | 100.0% | 1.92 | 25.1% | 254.9 ticks |
| 9 | Patchmire + Skyribbon + Tidecoil + Veilwing | 57.4% | 86.3% | 1.66 | 26.4% | 601.4 ticks |
| 10 | Gravemaw + Kilnkin + Rampartusk + Veilwing | 55.9% | 98.2% | 1.38 | 14.7% | 294.7 ticks |

### 4v4 interpretation

The strongest current composition is:

> **Gravemaw + Kilnkin + Rampartusk + Tidecoil**

It combines two finishers, a durable frontline, and Tidecoil's control. It is also the fastest of
the leading teams and preserves the most health among the top three.

The strongest Veilwing variant is:

> **Kilnkin + Rampartusk + Tidecoil + Veilwing**

It trades some direct pressure for mixed utility and finishes second. **Gravemaw + Kilnkin +
Tidecoil + Veilwing** is the more aggressive Veilwing alternative, while the two Skyribbon teams
in fourth and fifth place provide the most support-oriented leading options.

Skyribbon improves noticeably from 2v2 to 4v4. Its team-wide and area-oriented value has more
targets and more time to matter. Patchmire currently scales least successfully into four-creature
teams and appears in only two top-quartile compositions.

Average composition score by creature:

| Creature | Average score across its twenty squads | Top-quartile appearances |
|---|---:|---:|
| Tidecoil | 57.8% | 9/20 |
| Kilnkin | 53.3% | 6/20 |
| Gravemaw | 52.1% | 6/20 |
| Rampartusk | 50.5% | 5/20 |
| Skyribbon | 47.5% | 4/20 |
| Veilwing | 47.3% | 4/20 |
| Patchmire | 41.5% | 2/20 |

## Current conclusions

1. **Tidecoil is the strongest general team anchor.** It appears in four of the six top-quartile
   duos and all nine top-quartile 4v4 squads.
2. **Kilnkin is the strongest offensive partner.** Its speed and pressure convert Tidecoil's control
   into short, decisive fights.
3. **Gravemaw remains a strong pressure piece, but Kilnkin is slightly more transferable in the
   final neutral matrix.** Each appears in six top-quartile squads.
4. **Rampartusk is more valuable in complete teams than its individual average suggests.** It
   appears in five top-quartile 4v4 squads.
5. **Skyribbon is a scaling team piece rather than a strong duo anchor.** Its relative position
   improves materially in 4v4.
6. **Patchmire needs observation, not an immediate technique change.** The current result may come
   from its loadout, utility selector, matchup environment, or insufficient payoff for its survival
   identity. This study intentionally does not alter any of those systems.

## Caveats discovered by the matrix

### Team-side neutrality audit

The first 4v4 run exposed a 12.55% alpha-side advantage. The initiative hash itself was neutral;
the difference came from two spatial asymmetries:

1. The beta positions in `battlefield.standard` and `battlefield.large` were 1,000 milli-tiles away
   from their mirrored coordinates, which placed the engagement centre 500 milli-tiles toward the
   alpha side. Both teams are now shifted by 500 milli-tiles to centre the engagement while
   preserving the original distance between formations.
2. Collision-avoidance candidate offsets and emergency escape directions used opposite authored X
   conventions. They now have separate side-aware transforms so both teams prefer forward movement
   before backward movement without changing technique ranges or movement speed.

Current results after both corrections:

- 2v2: alpha 1,249, beta 1,271, no draws, 0.87% absolute bias;
- 4v4: alpha 1,784, beta 1,786, no draws, 0.06% absolute bias;
- 700 exact 4v4 mirrors: alpha 344, beta 356, 1.71% absolute bias;
- first decision window in exact mirrors: alpha 350, beta 350.

The research test now rejects a full-matrix side bias above 3%, an exact-mirror bias above 5%, or
a first-window initiative bias above 3%.

### Legal-action waits

- 2v2: 0 unexpected legal waits across 105,930 actions and no-legal-technique waits;
- 4v4: 143 across 680,632, or 0.021%.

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
