# Implemented local foundation contracts

Current engineering mappings: ENG-003–005. Candidate source: S02.1 API and endpoint
registries. These are new reviewed contracts, not recovered historical DTO text.

All protected APIs require configured loopback local/test services. Else return
503. Parent credentials are resolved from Better Auth session cookies, never actor
or family headers. Mutations require the configured Origin, application/json and
at most 64KiB streamed input. Strict Zod bodies reject unknown fields. Responses
are no-store with server-generated request IDs and the documented envelope.

| Endpoint | Current behavior |
| --- | --- |
| POST /api/auth/* | Better Auth email/password, verification/reset, optional TOTP; local private mail sink; durable library rate limits |
| POST /api/v1/families | name (1–80), valid IANA timezone, en-MY/ms-MY; Idempotency-Key (8–128 allowed characters); atomically family/owner/Free access/outbox; returns data.id |
| GET /api/v1/families/current | Current verified parent's family or null |
| POST /api/v1/children | nickname (1–80), ageBand 4-5/6-9/10-12, synthetic starter-sprout avatarId, locale, icons/simple/full readingMode; same key rules; atomically profile/preferences/zero wallet/Tuni/outbox; returns data.id |
| GET /api/v1/children | Own-family profiles, camelCase ageBand/avatarId, status/version |
| GET /api/v1/children/:id | Own-family profile; absent/other family 404 |
| GET /api/v1/entitlements | Free policy version 1 and centralized limits; no child upsell |
| GET /api/v1/realtime?cursor= | Scoped invalidations and sync requirement; read-only fallback |
| GET /api/v1/realtime/stream | Parent-only scoped invalidations, heartbeat/replay/auth recheck; no permanent DB connection per client |
| POST /api/v1/admin/sessions | Provisioned principal, recent verified parent session and explicit valid TOTP; separate HttpOnly credential; no idempotent credential replay |
| DELETE /api/v1/admin/sessions | Revoke separate credential and append audit event |
| GET /api/v1/admin/status | Dedicated admin credential, operations/super role; role metadata only |

Success uses data and meta.requestId. Core errors include ACCESS_DENIED, NOT_FOUND,
ORIGIN_DENIED, INVALID_JSON, JSON_REQUIRED, BODY_TOO_LARGE, INVALID_INPUT,
FAMILY_EXISTS, FAMILY_REQUIRED, CHILD_QUOTA, ENTITLEMENTS_UNAVAILABLE,
IDEMPOTENCY_CONFLICT, PLATFORM_UNAVAILABLE and generic INTERNAL_ERROR. No raw SQL,
validation bodies, credentials or cross-tenant existence details are returned.

Mutation response 201 also covers exact idempotent replay. Only explicit resource
identifiers are stored as replay results, for seven days. Domain uniqueness and
exactly-one-owner constraints remain independent of transport record expiration.
The schema-derived mutation subset is [OpenAPI](api-foundation.openapi.json),
regenerated with scripts/generate-openapi.ts. It does not pretend to describe every
future endpoint, Google provider, admin permission, or complete product API.
