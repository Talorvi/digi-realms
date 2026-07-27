# G22 — First bounded team battle

## Status

COMPLETE

## Purpose

Prove that server-owned teams can resolve deterministic PvP-shaped and PvE battles with stable targets,
per-target outcomes, partial defeats, team-wide support, immutable persistence, and understandable
desktop/mobile replay without changing any completed V1 or G21 record.

## Required proof

- player-controlled teams contain between one and four combatants, with 4v4 as the maximum PvP shape;
- a computer-controlled team may contain up to sixteen combatants, with twenty total combatants as the
  hard battle cap;
- PvP snapshots contain two distinct player owners, while PvE snapshots contain one player owner and
  one explicit encounter owner;
- combatant IDs, team membership, loadouts, strategies, and target preferences are stable snapshots;
- `all_enemies` and `all_allies` resolve targets in stable combatant-ID order;
- `single_enemy` and `single_ally` use explicit target preference rather than client array position;
- every legal area target receives its own deterministic accuracy and status outcome;
- defeated combatants cannot act, but surviving allies continue their scheduled legal actions;
- victory is emitted only when every combatant on one side is defeated;
- Tail Sweep, Rallying Roar, Cinder Fan, Riptide Arc, Cooling Mist, Crosswind Barrage, Tailwind Path,
  Faultline Wave, Resonant Wave, and Harmonic Lattice keep their stable keys;
- Burning and Soaked reuse the approved G21 status definitions instead of drifting copies;
- team battle, participant, roster, result, and event snapshots survive reconnect and migration;
- existing V1 and G21 battle rows, event rows, loadouts, results, and replays remain unchanged;
- desktop and Pixel 7 expose selection of up to four raising partners, one to sixteen computer
  opponents, roster membership, per-target effects, partial defeats, final winner, and replay order;
- no shared technique or roster slot is filled automatically.

## Current evidence

- the pure team resolver and stable target selector compile and pass focused domain tests;
- one area action emits one target roll, damage outcome, and status roll per living enemy;
- ally-wide support targets self and living allies in stable ID order;
- a defeated opponent is skipped while its surviving teammate still acts, and the battle continues until
  the full opposing team is defeated;
- the server-only team catalog activates exactly ten approved techniques, defines six new statuses,
  and requires the shared Burning and Soaked definitions;
- cross-package tests compile and execute all ten canonical techniques against two legal targets.
- domain tests cover deterministic 4v4 PvP shape and 4v12 PvE, while cross-package content proof covers
  the hard-cap 4v16 PvE roster;
- schema 36 persists private team battle, participant, combatant, event, and consent-based challenge
  records with caller-scoped views;
- `start_team_practice_battle` resolves reward-free PvE with one to four raising partners against one
  to sixteen computer opponents and leaves V1/G21 tables untouched;
- `create_team_battle_challenge`, `respond_team_battle_challenge`, and
  `cancel_team_battle_challenge` freeze the challenger's roster, require an explicit opponent response,
  accept a separately selected opponent roster, and authorize the immutable replay to both players;
- Battle UI supports one-to-four partner selection, one-to-sixteen computer encounters, incoming and
  outgoing player challenges, decline/cancel/accept actions, and caller-relative team/result labels;
- each selected partner exposes an editable `lowest_health`, `highest_health`, or `lowest_id` strategy,
  and the chosen per-technique target preference is validated server-side and frozen into the roster
  snapshot;
- isolated Maincloud desktop and Pixel 7 runs each prove one 1v6 PvE encounter plus explicit declined,
  cancelled, and accepted two-player challenges with reconnect-safe replay for both participants;
- SQL proof for each profile records two battles, three participant ACL rows, nine combatants, and three
  challenge outcomes while V1 and G21 battle tables remain empty;
- schema-35-to-36 migration preserves the bounded-team battle, participant ACL, seven combatant
  snapshots, final results, and immutable event stream byte-for-byte while adding the empty challenge
  table and caller-scoped view;
- the canonical browser fixture has one partner per fresh player, so cross-stack PvP resolves 1v1;
  deterministic 4v4 player ownership and the four-per-side hard bound are covered by the domain suite,
  while the same production reducers accept any valid one-to-four roster from each player;
- full workspace verification and cleanup completed with no permanent smoke database retained.

## Follow-on work

- synchronous turn-by-turn PvP commands, spectators, ranked matchmaking, and seasonal rating remain
  separate features;
- automatic expiry cleanup may later move to a scheduled reducer; reducers already reject offers after
  their authoritative ten-minute deadline.
