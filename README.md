# Digital Realms

Digital Realms is a browser-first virtual-pet and creature-battling game inspired by classic handheld digital-pet devices.

This repository is the planned replacement for the legacy Laravel project in:

```text
~/private/devspace/legacy/digital-realms
```

## Target architecture

- **Frontend:** Vue 3, Vite, TypeScript, Vue Router, Pinia, Tailwind CSS
- **Frontend hosting:** Vercel
- **Backend and database:** SpaceTimeDB TypeScript module
- **Realtime transport:** SpaceTimeDB subscriptions and generated client bindings
- **Authentication:** OIDC identity connected to a SpaceTimeDB player account
- **Testing:** Vitest, Playwright, domain-level scenario tests
- **Repository:** pnpm workspace monorepo

## Architectural direction

The application is a **modular monolith**, not a collection of microservices. Game state and authoritative rules live in one SpaceTimeDB module, but the source code is divided into explicit domains with strict dependency rules.

Core principles:

1. The server is authoritative.
2. Game rules are deterministic and independently testable.
3. Species, items, techniques, and evolution paths are data-driven.
4. Time-based pet state is calculated from elapsed time, not updated every minute.
5. Reducers are thin application commands, not containers for game rules.
6. Public subscriptions expose purpose-built projections, not internal tables.
7. Balance rules and content releases are versioned.
8. New gameplay systems should be added as modules without modifying unrelated domains.

## Product scope

The first production milestone recreates and improves the proven legacy loop:

- account creation and login;
- starter egg selection and hatching;
- feeding, training, cleaning, sleeping, sickness, injury, and death;
- branching evolution from Baby through Mega;
- experience and levels;
- species and technique collection;
- server-authoritative asynchronous battles;
- evolution tree and encyclopedia;
- player statistics and achievements;
- installable responsive PWA.

Trading, messaging, friends, live PvP, seasonal events, story campaigns, shops, and Jogress are planned as later modules.

## Documentation

- [Game systems plan](docs/game-plan.md)
- [Detailed core gameplay systems](docs/core-gameplay-systems.md)
- [Shared technique library and multi-battle design](docs/technique-library-and-multi-battle.md)
- [Personal functional terrarium decision](docs/decisions/0031-personal-functional-terrariums.md)
- [Creature design principles](docs/creature-design-principles.md)
- [First Egg creature roster](docs/first-egg-creature-roster.md)
- [Evolution lines content library](content/evolution-lines/README.md)
- [Pulseglass evolution line](content/evolution-lines/pulseglass/README.md)
- [Underbloom Covenant evolution line](content/evolution-lines/underbloom-covenant/README.md)
- [UI, UX and navigation plan](docs/ui-ux-navigation-plan.md)
- [Architecture and implementation plan](docs/architecture-plan.md)
- [Platform decision](docs/decisions/0001-spacetimedb-and-vercel.md)
- [Shared technique library decision](docs/decisions/0033-shared-technique-library-and-multi-targeting.md)
- [Automatic evolution windows decision](docs/decisions/0036-automatic-evolution-windows.md)
- [V-Pet form care decision](docs/decisions/0037-vpet-form-care.md)
- [Player-aligned daily rhythm decision](docs/decisions/0042-player-aligned-daily-rhythm.md)
- [Typed recurring offline Care Mistakes decision](docs/decisions/0043-typed-recurring-care-mistakes.md)
- [Universal healthy partner storage decision](docs/decisions/0046-universal-healthy-partner-storage.md)
- [Global techniques and Combat Balance V2 decision](docs/decisions/0047-global-techniques-and-combat-balance-v2.md)
- [Immutable cinematic battle replay decision](docs/decisions/0048-immutable-cinematic-battle-replays.md)
- [Authoritative persistent battlefields decision](docs/decisions/0049-authoritative-persistent-battlefields.md)
- [Spatial auto-battler and 2.5D battlefield decision](docs/decisions/0050-spatial-auto-battler-and-2-5d-battlefield.md)
- [Authoritative team deployment and tactics decision](docs/decisions/0051-authoritative-team-deployment-and-tactics.md)
- [Canonical spatial profiles and authoritative movement decision](docs/decisions/0052-canonical-spatial-profiles-and-authoritative-movement.md)
- [Tick-scheduled movement and spatial target queries decision](docs/decisions/0053-tick-scheduled-movement-and-spatial-target-queries.md)
- [Overlapping casts and authoritative interruptions decision](docs/decisions/0054-overlapping-casts-and-authoritative-interruptions.md)
- [Concurrent movement windows decision](docs/decisions/0055-concurrent-movement-windows.md)
- [Authoritative projectile lifecycle decision](docs/decisions/0056-authoritative-projectile-lifecycle.md)
- [Cross-window projectiles and moving-target sampling decision](docs/decisions/0057-cross-window-projectiles-and-moving-target-sampling.md)
- [Authoritative movement interruption decision](docs/decisions/0058-authoritative-movement-interruption.md)
- [Dynamic movement replanning decision](docs/decisions/0059-dynamic-movement-replanning.md)
- [Authoritative forced movement decision](docs/decisions/0060-authoritative-forced-movement.md)
- [Static terrain and line-of-sight decision](docs/decisions/0061-static-terrain-and-line-of-sight.md)
- [Dynamic terrain lifecycle decision](docs/decisions/0062-dynamic-terrain-lifecycle.md)
- [Terrain durability and structural damage decision](docs/decisions/0063-terrain-durability-and-structural-damage.md)
- [Active field effects and movement costs decision](docs/decisions/0064-active-field-effects-and-movement-costs.md)
- [Terrain material, armour, and resistance decision](docs/decisions/0065-terrain-material-armour-and-resistance.md)
- [Forced-movement collision damage decision](docs/decisions/0066-forced-movement-collision-damage.md)
- [Terrain repair, reinforcement, and field resistance decision](docs/decisions/0067-terrain-repair-reinforcement-and-field-resistance.md)
- [Field capability affinity and material-specific terrain support decision](docs/decisions/0068-field-capability-affinity-and-material-support.md)
- [Combatant mass, reciprocal terrain impact, and material presentation decision](docs/decisions/0069-combatant-mass-reciprocal-terrain-impact-and-material-presentation.md)
- [Minimal battle sprite clips decision](docs/decisions/0070-minimal-battle-sprite-clips.md)
- [Utility behavior profiles and adaptive battlefields decision](docs/decisions/0071-utility-behavior-profiles-and-adaptive-battlefields.md)
- [Pulseglass utility balance baseline decision](docs/decisions/0072-pulseglass-utility-balance-baseline.md)
- [Pulseglass Champion team-composition research](docs/pulseglass-champion-composition-research.md)
- [Deterministic replay test laboratory roadmap](docs/agent-implementation-roadmap-phase-61.md)
- [Continuous tick combat and top-down replay decision](docs/decisions/0073-continuous-tick-combat-and-top-down-replay.md)
- [Continuous top-down auto-battle roadmap](docs/agent-implementation-roadmap-phase-62.md)
- [Partner battle record decision](docs/decisions/0038-partner-battle-record.md)
- [Automatic Champion-to-Ultimate decision](docs/decisions/0039-automatic-champion-ultimate-evolution.md)
- [Agent implementation roadmap — Steps 0 and 1](docs/agent-implementation-roadmap-step-0-1.md)
- [Phase 1 vertical-slice roadmap](docs/agent-implementation-roadmap-phase-1.md)
- [Phase 2 growth and evolution roadmap](docs/agent-implementation-roadmap-phase-2.md)
- [Phase 3 combat and practice PvE roadmap](docs/agent-implementation-roadmap-phase-3.md)
- [Phase 4 progression and persistent health roadmap](docs/agent-implementation-roadmap-phase-4.md)
- [Phase 5 partner progression roadmap](docs/agent-implementation-roadmap-phase-5.md)
- [Phase 6 technique progression roadmap](docs/agent-implementation-roadmap-phase-6.md)
- [Phase 7 private Collection Journal roadmap](docs/agent-implementation-roadmap-phase-7.md)
- [Phase 8 partner library roadmap](docs/agent-implementation-roadmap-phase-8.md)
- [Phase 9 first Champion evolution roadmap](docs/agent-implementation-roadmap-phase-9.md)
- [Phase 10 shared recovery Champion roadmap](docs/agent-implementation-roadmap-phase-10.md)
- [Phase 11 Mirebit specialist Champion roadmap](docs/agent-implementation-roadmap-phase-11.md)
- [Phase 12 shared restraint Champion roadmap](docs/agent-implementation-roadmap-phase-12.md)
- [Phase 13 shared energy Champion roadmap](docs/agent-implementation-roadmap-phase-13.md)
- [Phase 14 Cinderlyn momentum Champion roadmap](docs/agent-implementation-roadmap-phase-14.md)
- [Phase 15 Mirebit current Champion roadmap](docs/agent-implementation-roadmap-phase-15.md)
- [Phase 16 first convergent Ultimate roadmap](docs/agent-implementation-roadmap-phase-16.md)
- [Phase 17 compression Ultimate roadmap](docs/agent-implementation-roadmap-phase-17.md)
- [Phase 18 recovery sanctuary Ultimate roadmap](docs/agent-implementation-roadmap-phase-18.md)
- [Shared techniques and multi-battle implementation program](docs/agent-implementation-roadmap-combat-technique-program.md)
- [Phase 19 shared technique foundation roadmap](docs/agent-implementation-roadmap-phase-19.md)
- [Phase 24 player-aligned daily rhythm roadmap](docs/agent-implementation-roadmap-phase-24.md)
- [Phase 25 typed recurring Care Mistakes roadmap](docs/agent-implementation-roadmap-phase-25.md)
- [Phase 28 universal healthy partner storage roadmap](docs/agent-implementation-roadmap-phase-28.md)
- [Phase 29 global techniques and Combat Balance V2 roadmap](docs/agent-implementation-roadmap-phase-29.md)
- [Phase 30 cinematic 1v1 battle replay roadmap](docs/agent-implementation-roadmap-phase-30.md)
- [Phase 31 technique presentation and combat affordances roadmap](docs/agent-implementation-roadmap-phase-31.md)
- [Phase 32 phased battle direction and camera rig roadmap](docs/agent-implementation-roadmap-phase-32.md)
- [Phase 33 authoritative battlefields and impact language roadmap](docs/agent-implementation-roadmap-phase-33.md)
- [Phase 34 runtime battle sprite pipeline roadmap](docs/agent-implementation-roadmap-phase-34.md)
- [Phase 35 battle audio and replay accessibility roadmap](docs/agent-implementation-roadmap-phase-35.md)
- [Phase 36 Battle Hub and replay history roadmap](docs/agent-implementation-roadmap-phase-36.md)
- [Phase 37 Team Battle Director roadmap](docs/agent-implementation-roadmap-phase-37.md)
- [Phase 38 spatial auto-battler presentation roadmap](docs/agent-implementation-roadmap-phase-38.md)
- [Phase 39 authoritative team deployment and tactics roadmap](docs/agent-implementation-roadmap-phase-39.md)
- [Phase 40 canonical spatial profiles and movement roadmap](docs/agent-implementation-roadmap-phase-40.md)
- [Phase 41 tick movement and spatial target queries roadmap](docs/agent-implementation-roadmap-phase-41.md)
- [Phase 42 overlapping casts and authoritative interruptions roadmap](docs/agent-implementation-roadmap-phase-42.md)
- [Phase 43 concurrent movement windows roadmap](docs/agent-implementation-roadmap-phase-43.md)
- [Phase 44 authoritative projectile lifecycle roadmap](docs/agent-implementation-roadmap-phase-44.md)
- [Phase 45 cross-window projectile simulation roadmap](docs/agent-implementation-roadmap-phase-45.md)
- [Phase 46 movement interruption roadmap](docs/agent-implementation-roadmap-phase-46.md)
- [Phase 47 dynamic movement replanning roadmap](docs/agent-implementation-roadmap-phase-47.md)
- [Phase 48 authoritative forced movement roadmap](docs/agent-implementation-roadmap-phase-48.md)
- [Phase 49 static terrain and line-of-sight roadmap](docs/agent-implementation-roadmap-phase-49.md)
- [Phase 50 dynamic terrain lifecycle roadmap](docs/agent-implementation-roadmap-phase-50.md)
- [Phase 51 terrain durability roadmap](docs/agent-implementation-roadmap-phase-51.md)
- [Phase 52 active field effects roadmap](docs/agent-implementation-roadmap-phase-52.md)
- [Phase 53 terrain material and resistance roadmap](docs/agent-implementation-roadmap-phase-53.md)
- [Phase 54 forced-movement collision damage roadmap](docs/agent-implementation-roadmap-phase-54.md)
- [Phase 55 terrain support and field resistance roadmap](docs/agent-implementation-roadmap-phase-55.md)
- [Phase 56 field affinity and material support roadmap](docs/agent-implementation-roadmap-phase-56.md)
- [Phase 57 combatant mass and reciprocal terrain impact roadmap](docs/agent-implementation-roadmap-phase-57.md)
- [Phase 58 minimal battle sprite clips roadmap](docs/agent-implementation-roadmap-phase-58.md)
- [Phase 59 utility AI and adaptive battlefields roadmap](docs/agent-implementation-roadmap-phase-59.md)
- [Phase 60 Pulseglass utility balance baseline roadmap](docs/agent-implementation-roadmap-phase-60.md)
- [Phase 61 deterministic replay test laboratory roadmap](docs/agent-implementation-roadmap-phase-61.md)
- [Canonical content policy](docs/content-source-of-truth.md)
- [Phase 62 continuous top-down auto-battle roadmap](docs/agent-implementation-roadmap-phase-62.md)
- [Pulseglass art direction](content/evolution-lines/pulseglass/art-direction.md)
- [G0 foundation-readiness gate](docs/gates/G0-foundation-readiness.md)
- [G1 implementation-foundation gate](docs/gates/G1-implementation-foundation.md)
- [G2 first playable partner loop](docs/gates/G2-first-playable-partner-loop.md)
- [G3 first deterministic growth path](docs/gates/G3-first-deterministic-growth-path.md)
- [G4 first deterministic practice battle](docs/gates/G4-first-deterministic-practice-battle.md)
- [G5 first recoverable health condition](docs/gates/G5-first-recoverable-health-condition.md)
- [G6 first persistent partner progression](docs/gates/G6-first-persistent-partner-progression.md)
- [G7 first level-based technique unlock](docs/gates/G7-first-level-technique-unlock.md)
- [G8 first private Collection Journal](docs/gates/G8-first-private-collection-journal.md)
- [G9 first limited partner library](docs/gates/G9-first-limited-partner-library.md)
- [G10 first Champion evolution](docs/gates/G10-first-champion-evolution.md)
- [G11 first shared recovery Champion](docs/gates/G11-first-shared-recovery-champion.md)
- [G12 first Mirebit specialist Champion](docs/gates/G12-first-mirebit-specialist-champion.md)
- [G13 first shared positive Champion](docs/gates/G13-first-shared-positive-champion.md)
- [G14 first shared energy Champion](docs/gates/G14-first-shared-energy-champion.md)
- [G15 first Cinderlyn momentum Champion](docs/gates/G15-first-cinderlyn-momentum-champion.md)
- [G16 first Mirebit current Champion](docs/gates/G16-first-mirebit-current-champion.md)
- [G17 first convergent Ultimate](docs/gates/G17-first-convergent-ultimate.md)
- [G18 second convergent Ultimate](docs/gates/G18-second-convergent-ultimate.md)
- [G19 recovery sanctuary Ultimate](docs/gates/G19-recovery-sanctuary-ultimate.md)
- [G20 first shared technique library](docs/gates/G20-first-shared-technique-library.md)
- [G21 first rich shared technique effects](docs/gates/G21-first-rich-shared-technique-effects.md)
- [G22 first bounded team battle](docs/gates/G22-first-bounded-team-battle.md)
- [G23 automatic evolution cycle](docs/gates/G23-automatic-evolution-cycle.md)
- [G24 V-Pet form care](docs/gates/G24-vpet-form-care.md)
- [G25 partner battle record](docs/gates/G25-partner-battle-record.md)
- [G26 automatic Champion-to-Ultimate evolution](docs/gates/G26-automatic-champion-ultimate-evolution.md)
- [G27 automatic Ultimate-to-Mega evolution](docs/gates/G27-automatic-ultimate-mega-evolution.md)
- [G28 first complete partner lifecycle](docs/gates/G28-first-complete-partner-lifecycle.md)
- [G29 first scheduled daily rest cycle](docs/gates/G29-first-scheduled-daily-rest-cycle.md)
- [G30 first recurring offline Care Mistakes](docs/gates/G30-first-recurring-offline-care-mistakes.md)
- [G31 organic waste and sanitation](docs/gates/G31-organic-waste-and-sanitation.md)
- [G32 persistent injuries and PvP wounds](docs/gates/G32-persistent-injuries-and-pvp-wounds.md)
- [G33 universal healthy partner storage](docs/gates/G33-universal-healthy-partner-storage.md)
- [G34 global techniques and Combat Balance V2](docs/gates/G34-global-techniques-and-combat-balance-v2.md)
- [G35 cinematic battle replay](docs/gates/G35-cinematic-battle-replay.md)
- [G36 technique presentation and combat affordances](docs/gates/G36-technique-presentation-and-combat-affordances.md)
- [G37 phased battle camera rig](docs/gates/G37-phased-battle-camera-rig.md)
- [G38 authoritative battlefields and impact language](docs/gates/G38-authoritative-battlefields-and-impacts.md)
- [G39 runtime battle sprite pipeline](docs/gates/G39-runtime-battle-sprite-pipeline.md)
- [G40 battle audio and replay accessibility](docs/gates/G40-battle-audio-and-accessibility.md)
- [G41 Battle Hub and replay history](docs/gates/G41-battle-hub-and-replay-history.md)
- [G42 Team Battle Director](docs/gates/G42-team-battle-director.md)
- [G43 spatial auto-battler presentation](docs/gates/G43-spatial-auto-battler-presentation.md)
- [G44 authoritative team deployment and tactics](docs/gates/G44-authoritative-team-deployment-and-tactics.md)
- [G45 canonical spatial profiles and movement](docs/gates/G45-canonical-spatial-profiles-and-movement.md)
- [G46 tick movement and spatial target queries](docs/gates/G46-tick-movement-and-spatial-target-queries.md)
- [G47 overlapping casts and interruptions](docs/gates/G47-overlapping-casts-and-interruptions.md)
- [G48 concurrent movement windows](docs/gates/G48-concurrent-movement-windows.md)
- [G49 authoritative projectiles](docs/gates/G49-authoritative-projectiles.md)
- [G50 moving projectile sampling](docs/gates/G50-moving-projectile-sampling.md)
- [G51 movement interruptions](docs/gates/G51-movement-interruptions.md)
- [G52 dynamic movement replanning](docs/gates/G52-dynamic-movement-replanning.md)
- [G53 authoritative forced movement](docs/gates/G53-authoritative-forced-movement.md)
- [G54 static terrain and line of sight](docs/gates/G54-static-terrain-line-of-sight.md)
- [G55 dynamic terrain lifecycle](docs/gates/G55-dynamic-terrain-lifecycle.md)
- [G56 terrain durability](docs/gates/G56-terrain-durability.md)
- [G57 active field effects](docs/gates/G57-active-field-effects.md)
- [G58 terrain material and structural resistance](docs/gates/G58-terrain-material-resistance.md)
- [G59 forced-movement collision damage](docs/gates/G59-forced-movement-collision-damage.md)
- [G60 terrain support and field resistance](docs/gates/G60-terrain-support-field-resistance.md)
- [G61 field affinity and material-specific terrain support](docs/gates/G61-field-affinity-material-support.md)
- [G62 combatant mass and reciprocal terrain impact](docs/gates/G62-combat-mass-reciprocal-terrain-impact.md)
- [G63 minimal battle sprite clips](docs/gates/G63-minimal-battle-sprite-clips.md)
- [G64 utility AI and adaptive battlefields](docs/gates/G64-utility-ai-and-adaptive-battlefields.md)
- [G65 Pulseglass utility balance baseline](docs/gates/G65-pulseglass-utility-balance-baseline.md)
- [G66 deterministic replay test laboratory](docs/gates/G66-deterministic-replay-test-lab.md)

- [G67 continuous top-down auto-battle](docs/gates/G67-continuous-top-down-auto-battle.md)
## Status

- [x] Legacy README and code structure reviewed
- [x] Target platform selected
- [x] Expandable domain architecture planned
- [x] Evolution-line content library established
- [x] Git repository and agent governance established
- [x] First-session Pulseglass art direction frozen
- [x] Content validator and requirement-set contract established
- [x] G0 foundation-readiness gate passed
- [x] G1 local implementation foundation ready
- [x] G1 external Vercel and SpaceTimeDB staging verified
- [x] G1 implementation-foundation gate passed
- [x] G2 first playable partner loop verified
- [x] Workspace scaffolded
- [x] SpaceTimeDB module initialized
- [x] Web application initialized
- [x] Player identity mapping and profile onboarding implemented
- [x] First vertical slice implemented and externally verified
- [x] G3 first deterministic growth path verified
- [x] G3 Blinkseed → Pollen slice externally verified
- [x] G3 care evidence slice externally verified
- [x] G3 bond foundation externally verified
- [x] G3 personality foundation externally verified
- [x] G3 environment affinity foundation externally verified
- [x] G3 random-event eligibility externally verified
- [x] G3 random-event instances externally verified
- [x] G3 bounded random-event outcomes externally verified
- [x] G3 Cinderlyn readiness externally verified
- [x] G3 Mirebit requirement definition deployed
- [x] G3 deterministic Rookie route schema externally verified
- [x] G3 full fast branching loop verified on desktop and mobile
- [x] Phase 3 combat scope and G4 gate defined
- [x] Deterministic combat content and pure engine foundation implemented locally
- [x] Schema-13 immutable practice battles and replay verified locally
- [x] Fast Cinderlyn/Mirebit practice verified on isolated Maincloud desktop and mobile
- [x] Schema-13 practice persistence deployed to Vercel and Maincloud
- [x] Partner-owned four-slot loadout and deterministic strategy verified locally and on isolated Maincloud
- [x] G4 first deterministic practice battle verified
- [x] Phase 4 persistent-health scope and G5 gate defined
- [x] Recoverable Signal Strain flow implemented locally
- [x] Schema-15 health flow verified locally and on isolated Maincloud
- [x] G5 first recoverable health condition verified
- [x] Phase 5 partner-progression scope and G6 gate defined
- [x] Schema-16 XP and level flow verified locally
- [x] Schema-16 progression verified on isolated Maincloud desktop and mobile
- [x] G6 first persistent partner progression verified
- [x] Phase 6 technique-progression scope and G7 gate defined
- [x] Schema-17 level technique unlock verified locally
- [x] Schema-17 technique unlock verified on isolated Maincloud desktop and mobile
- [x] G7 first level-based technique unlock verified
- [x] Phase 7 private Collection Journal scope and G8 gate defined
- [x] Schema-18 Journal verified locally
- [x] Schema-18 Journal verified on isolated Maincloud desktop and mobile
- [x] G8 first private Collection Journal verified
- [x] Phase 8 partner-library scope and G9 gate defined
- [x] Schema-19 partner-library flow verified locally
- [x] Schema-19 partner library verified on isolated Maincloud desktop and mobile
- [x] G9 first limited partner library verified
- [x] Phase 9 first-Champion scope and G10 gate defined
- [x] Schema-20 Cinderlyn-to-Rampartusk flow verified locally
- [x] Schema-20 Champion flow verified on isolated Maincloud desktop and mobile
- [x] G10 first Champion evolution verified
- [x] Phase 10 shared-recovery Champion scope and G11 gate defined
- [x] Schema-21 Cinderlyn/Mirebit-to-Patchmire flow verified locally
- [x] Schema-21 shared recovery Champion verified on isolated Maincloud desktop and mobile
- [x] G11 first shared recovery Champion verified
- [x] Phase 11 Mirebit specialist-Champion scope and G12 gate defined
- [x] Schema-22 Mirebit-to-Tidecoil flow verified locally
- [x] Schema-22 Mirebit specialist Champion verified on isolated Maincloud desktop and mobile
- [x] G12 first Mirebit specialist Champion verified
- [x] Phase 12 shared restraint Champion scope and G13 gate defined
- [x] Schema-23 Cinderlyn/Mirebit-to-Veilwing flow verified locally
- [x] Schema-23 shared positive Champion verified on isolated Maincloud desktop and mobile
- [x] G13 first shared positive Champion verified
- [x] Phase 13 shared energy Champion scope and G14 gate defined
- [x] Schema-24 Cinderlyn/Mirebit-to-Kilnkin flow verified locally
- [x] Schema-24 shared energy Champion verified on isolated Maincloud desktop and mobile
- [x] G14 first shared energy Champion verified
- [x] Phase 14 Cinderlyn momentum Champion scope and G15 gate defined
- [x] Schema-25 Cinderlyn-to-Gravemaw flow verified locally
- [x] Schema-25 Cinderlyn momentum Champion verified on isolated Maincloud desktop and mobile
- [x] G15 first Cinderlyn momentum Champion verified
- [x] Phase 15 Mirebit current Champion scope and G16 gate defined
- [x] Schema-26 Mirebit-to-Skyribbon flow verified locally
- [x] Schema-26 Mirebit current Champion verified on isolated Maincloud desktop and mobile
- [x] G16 first Mirebit current Champion verified
- [x] Phase 16 first convergent Ultimate scope and G17 gate defined
- [x] Schema-27 Rampartusk/Veilwing/Skyribbon-to-Bastiora flow verified locally
- [x] Schema-27 convergent Ultimate verified on isolated Maincloud desktop and mobile
- [x] G17 first convergent Ultimate verified
- [x] Phase 17 compression Ultimate scope and G18 gate defined
- [x] Schema-28 Gravemaw/Kilnkin/Tidecoil-to-Kernox flow verified locally
- [x] Schema-28 compression Ultimate verified on isolated Maincloud desktop and mobile
- [x] G18 second convergent Ultimate verified
- [x] Phase 18 recovery sanctuary Ultimate scope and G19 gate defined
- [x] Schema-29 Patchmire-to-Hearthloom flow verified locally
- [x] Schema-29 recovery sanctuary Ultimate verified on isolated Maincloud desktop and mobile
- [x] G19 recovery sanctuary Ultimate verified and deployed
- [x] Personal four-slot terrariums implemented locally for every raised partner
- [x] Phase 19 shared-technique foundation scope and G20 gate defined
- [x] Schema-32 shared-technique ownership and compatibility verified locally
- [x] All eleven shared-technique species routes verified on isolated Maincloud desktop and mobile
- [x] G20 first shared technique library verified
- [x] Phase 20 rich-effect interpreter and status-content foundation started
- [x] G21 first rich shared technique effects verified
- [x] Phase 21 generic team-combat domain and content foundation started
- [x] Schema-36 consent-based team PvP and editable target preferences verified
- [x] 1–4 vs 1–16 PvE and player-owned teams up to 4v4 implemented
- [x] G22 first bounded team battle verified on isolated Maincloud desktop and mobile
- [x] G23 automatic Fresh, In-Training, and Rookie evolution windows verified locally
- [x] G24 Condition Hearts, Care Mistakes, and Effort Hearts verified locally
- [x] G25 shared partner battle record and higher-evolution bands verified locally
- [x] Schema-42 automatic Champion-to-Ultimate resolution verified
- [x] Schema-43 automatic Bastiora/Kernox-to-Mega resolution deployed to permanent staging
- [x] Phase 23 complete partner-lifecycle scope and G28 gate defined
- [x] Schema-44 biological aging, mortality rescue, Memorial, and Legacy Egg verified
- [x] G28 first complete partner lifecycle verified on isolated Maincloud desktop and mobile
- [x] Schema-44 partner lifecycle deployed to permanent Maincloud staging and verified from Vercel
- [x] Schema-45 player-aligned daily rhythm verified locally on desktop and mobile
- [x] G29 first scheduled daily rest cycle verified locally
- [x] Schema-46 typed recurring Care Mistakes verified locally on desktop and mobile
- [x] Schema-44-to-46 no-data-loss migration verified locally
- [x] G30 first recurring offline Care Mistakes verified locally
- [x] Schema-47 organic waste, integrated cleaning, and offline sanitation verified locally
- [x] Schema-48 persistent injuries and rare PvP-only wounds verified locally
- [x] Schema-44-to-48 migration preserves partners and creates no retroactive waste or wounds
- [x] G31 organic waste and sanitation verified locally
- [x] G32 persistent injuries and PvP wounds verified locally
- [x] G33 schema-49 universal healthy partner storage verified locally
- [x] G34 schema-49 global techniques and Combat Balance V2 verified locally
- [x] G35 cinematic practice and rich 1v1 replay verified locally and on isolated Maincloud desktop and mobile
- [x] G36 explicit technique presentation and persistent combat affordances verified locally and on isolated Maincloud desktop and mobile
- [x] G37 phased battle camera rig verified locally and on isolated Maincloud desktop and mobile
- [x] G38 authoritative battlefields and impact language verified locally and on isolated Maincloud desktop and mobile
- [x] G39 runtime battle sprite pipeline verified locally and on isolated Maincloud desktop and mobile
- [x] G40 battle audio and replay accessibility verified locally
- [x] G41 Battle Hub, replay history, and 1v1 result analysis verified locally
- [x] G42 Team Battle Director and team result analysis verified locally
- [x] G43 compact 2.5D team battlefield and predefined tactic selector verified locally
- [x] G44 authoritative 4×2 team deployment and predefined tactic snapshots verified locally
- [x] G45 canonical spatial profiles, bounded AoE targets, and authoritative movement verified locally
- [x] G46 tick movement, path reservations, and authoritative geometric targets verified locally
- [x] G47 overlapping cast windows, authoritative interruptions, and explicit recovery verified locally
- [x] G48 concurrent movement windows and tick-level collision reservations verified locally
- [x] G49 authoritative projectile launch, travel, interception, and impact verified locally
- [x] G50 cross-window projectiles and moving-target collision sampling verified locally
- [x] G51 defeat and movement-breaking statuses truncate authoritative movement paths
- [x] G52 occupancy changes deterministically replan remaining active movement paths
- [x] G53 push, pull, and dash produce authoritative displacement and occupancy replanning
- [x] G54 static terrain blocks movement segments, line of sight, and projectiles authoritatively
- [x] G55 dynamic terrain creation, destruction, expiry, and replay are authoritative
- [x] G56 dynamic terrain durability and structural collapse are authoritative
- [x] G57 periodic field effects and movement costs are authoritative
- [x] G58 terrain material, armour, mass, and structural resistance are authoritative
- [x] G59 mass-scaled forced-movement collision damage and wall impacts are authoritative
- [x] G60 allied terrain repair, reinforcement, and active-field resistance are authoritative
- [x] G61 capability-based field affinity and material-specific terrain support are authoritative
- [x] G62 combatant mass, reciprocal terrain impact, and material presentation are authoritative
- [x] G63 battle sprites require only idle plus an optional action clip
- [x] G64 role-aware utility AI and roster-sized authoritative battlefields are implemented
- [x] G65 Pulseglass utility decisions have a deterministic role and mirror-balance baseline
- [x] Fungal atlas previews temporarily power non-canonical battle sprites through lazy runtime profiles
- [x] Complete current-species combat matrix resolves below the 0.5% draw threshold
- [x] Final healthy partner may enter Library and leave zero raising partners
- [x] Library freeze expanded to all partner-local clocks through G32
