# ADR 0011 — Mirebit route requirements

- Status: Accepted
- Date: 2026-07-24
- Scope: DR-0341

## Context

Mirebit is the patient, environment-oriented interpretation of Pollen. The route must represent
listening, moisture, exploration, resilience, and self-directed adaptation without becoming a
punishment branch for missed care. The manifest nevertheless states that irregular replies can
contribute to this form, so the requirement contract must preserve that theme without making neglect
mandatory.

DR-0341 defines the second Rookie requirement set but does not select between Rookie routes or
execute either transformation. Those responsibilities remain in DR-0342.

## Decision

`requirements.pollen.mirebit` uses the same 600-second Pollen maturity and active-partner hard gates
as Cinderlyn. Its server-private resonance is built from positive, independently useful evidence:

- moisture affinity;
- exploration affinity;
- patient adaptation;
- environmental exposure variety;
- focused observation through Pulse Focus;
- rising bond;
- stable mood;
- event-derived adaptive-listening memory.

One expired care call contributes a small optional adaptation signal. The route's positive score
excluding that signal still exceeds its threshold, and generation fails if this ceases to be true.
Players therefore never need to ignore a call to reach Mirebit.

The threshold is `95`. Route priority is `10`, below Cinderlyn's `20`, and Mirebit points back to
Cinderlyn as its fallback. DR-0342 owns the final comparison semantics and must not infer a result in
the browser.

## Privacy

The requirement set, metric names, weights, caps, threshold, evidence keys, and tie-break metadata
remain server-only. The browser bundle privacy check includes both Rookie requirement sets.

## Consequences

- Mirebit is a positive environmental route rather than a failure evolution.
- Irregular replies remain meaningful but are optional and non-punitive.
- Both Rookie routes now share a maturity contract and stable source form.
- DR-0342 can evaluate two complete requirement definitions without inventing missing balance data.

