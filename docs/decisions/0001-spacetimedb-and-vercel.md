# ADR 0001: Use SpaceTimeDB for the game backend and Vercel for the web frontend

- **Status:** Accepted for initial implementation
- **Date:** 2026-07-21

## Context

Digital Realms is a persistent virtual-pet and creature-battling game. Its backend needs server-authoritative mutations, persistent state, realtime updates, scheduled deadlines, player-specific subscriptions, and a path toward multiplayer battles.

The legacy Laravel project uses REST controllers, Eloquent models, scheduled jobs, queues, Firebase notifications, Redis, and a WebSocket package. This works, but reproducing that infrastructure for an early rebuild would add operational complexity and hosting cost.

## Decision

Use:

- Vue 3 + Vite + TypeScript for the browser application;
- Vercel for frontend hosting and preview deployments;
- a TypeScript SpaceTimeDB module for persistent tables, reducers, scheduled reducers, views, and realtime subscriptions;
- generated TypeScript client bindings for communication between the frontend and backend;
- OIDC authentication mapped to a stable internal player ID;
- a pnpm workspace monorepo.

The SpaceTimeDB module will be a modular monolith with domain-oriented source boundaries.

## Why

SpaceTimeDB's model aligns with the application:

- reducers provide transactional server-authoritative commands;
- subscriptions provide realtime synchronization without a separate WebSocket service;
- generated bindings reduce handwritten API contracts;
- schedule tables support discrete future game actions;
- client connections can subscribe only to player-specific or screen-specific data;
- one deployed backend avoids premature distributed-system complexity.

Vercel is appropriate because the browser application can be deployed as a mostly static Vite site. The browser communicates directly with SpaceTimeDB, so Vercel does not need to host the authoritative game backend.

## Consequences

### Positive

- one primary language across frontend and backend;
- fewer deployed services;
- realtime behavior is part of the platform rather than custom infrastructure;
- transactional game commands;
- generated typed bindings;
- straightforward preview frontend deployments;
- clean path toward live battles and presence.

### Negative

- stronger platform coupling than a conventional HTTP API and SQL database;
- a younger ecosystem than PostgreSQL/Laravel;
- developers must learn SpaceTimeDB's table, reducer, subscription, and deployment model;
- public/private table design must be handled carefully;
- subscription egress must be controlled;
- operational backup and recovery procedures require explicit attention;
- some common Node.js libraries may not be suitable inside the module runtime.

## Guardrails

To reduce lock-in and preserve maintainability:

1. Keep game calculations in pure TypeScript domain functions.
2. Keep SpaceTimeDB-specific APIs in schema, reducer, repository, projection, and scheduling adapters.
3. Do not put rules directly in frontend components or generated bindings.
4. Keep content in validated source files with stable identifiers.
5. Use explicit domain commands and events.
6. Maintain export tools for important player and content data.
7. Do not expose internal tables merely for frontend convenience.
8. Use narrow subscriptions instead of subscribing to all tables.
9. Introduce external services only when a demonstrated requirement cannot be met cleanly by the modular monolith.

## Alternatives considered

### Laravel + PostgreSQL + Redis + WebSockets

Familiar and mature, but requires more services, background workers, realtime infrastructure, and server hosting. It remains a viable fallback if SpaceTimeDB becomes a limiting factor.

### Cloudflare Workers + D1 + Durable Objects

Strong low-cost platform with good portability at the SQL layer, but requires more custom application code for realtime state, subscriptions, and multiplayer orchestration.

### Supabase + Vue

Mature PostgreSQL foundation and convenient auth/realtime features, but authoritative game commands would still require an application/server-function layer and careful transaction design.

## Re-evaluation triggers

Review this decision if any of the following occur:

- required query patterns cannot be implemented efficiently;
- subscription bandwidth becomes structurally excessive;
- module runtime restrictions block required game functionality;
- backup, recovery, or availability requirements exceed the selected plan;
- the platform cannot support required moderation or administrative workflows;
- live operations require independent scaling of a clearly isolated subsystem;
- team hiring or ecosystem constraints materially increase delivery risk.

If migration becomes necessary, the pure domain core, stable IDs, content files, export tooling, and explicit application commands should reduce the cost of moving to a conventional backend.
