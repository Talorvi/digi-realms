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
- [Canonical content policy](docs/content-source-of-truth.md)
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
- [x] Fungal atlas previews temporarily power non-canonical battle sprites through lazy runtime profiles
- [x] Complete current-species combat matrix resolves below the 0.5% draw threshold
- [x] Final healthy partner may enter Library and leave zero raising partners
- [x] Library freeze expanded to all partner-local clocks through G32
