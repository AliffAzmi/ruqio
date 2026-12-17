# Ruqio — Product Requirements Document v2.0

Status: P01–P09 confirmed; P10 consolidation proposed for approval. This is a consolidated baseline, not an implementation or compliance certification. Latest explicit decisions take precedence over earlier proposals.

## Product and scope
Little deeds. Big growth. / Amalan kecil, perubahan besar. Malaysia-first, Muslim-first inclusive family growth adventure platform, ages 4–12 (primary 6–9). Parents are customers; children are players. English and Bahasa Melayu. Real-world actions drive adventures, stars and permanent growth, not screen time. Public ruqio.com; app.ruqio.com/{parent,kid,tv,admin}, subject to clearance. Always-light Soft Adventure brand; Tuni the Sprout. No ads, child upsells, real-money child purchases, buying stars, paid loot boxes, interest, sale of child data, religious scoring or paid bounty advantage.

## Functional requirements and acceptance
| ID | Requirement | Acceptance evidence |
|---|---|---|
| F01 | Parent email/password and Google, verified email, optional MFA; owner/co-parent; one family per parent MVP; minimal child profiles, optional PIN | Invitation, transfer, revoke, role and tenant tests pass |
| F02 | 100 bilingual activities, eight packs, editable templates, child overrides, 0–100 stars, five active custom activities Free | Pack reuse, archive/restore and quota tests |
| F03 | Flexible/strict schedules, daily/weekly/selected days/one-time/date range, up to ten daily occurrences, local periods | Midnight, week, timezone, retry and solat deduplication tests |
| F04 | Level, Days (calendar/completion), Build; six starter journeys; two premium worlds; form builder; two active slots | All three types finish; gates, skips, pause, restart and edits preserve history |
| F05 | Auto, standard approval, parent-only photo proof; bulk standard, individual photo review; submission snapshots | Duplicate approval, late approval, reject/retry and backdate tests |
| F06 | Immutable non-expiring single wallet, reservations, compensating entries, hadiah and optional penalties | Concurrent mutations preserve nonnegative balance and reservations |
| F07 | Daily, weekly, one-time, bounty, timed, key quests; 18 starter quests | Exclusive bounty, period and gate tests; shared activity credited once |
| F08 | 30 bilingual rewards, custom rewards, reserve/deduct/fulfil/refund, saving goal, three powerups | Overspend, expiry, refund, skip, shield and multiplier tests |
| F09 | 20 permanent achievements, 20 avatars (12 available, eight unlockable) | Unique durable unlocks; no extra badge stars |
| F10 | Eight Tuni stages, lifetime approved activity growth | One point per eligible completion, no regression or paid shortcuts |
| F11 | Guided parent onboarding, action-first dashboard, unified inbox, configuration, reports | Setup and daily management usability targets tested |
| F12 | Kid Today, adventure, shop, growth, profile selection; TV remote, QR/code pairing, reading modes | Physical TV navigation, privacy, pairing, reconnect and bilingual tests |
| F13 | In-app and parent web push, grouped approvals, quiet hours | Preferences, retries, grouping and quiet-hour tests |
| F14 | Free/Family Plus, centralized entitlements, FPX prepaid monthly/annual, protected downgrade | Verified payment, replay, expiry, grace, renewal and quota tests |
| F15 | Modular monolith, tenant isolation, private storage, durable jobs, admin, analytics, recovery | Security, restore, load, deployment and incident tests |

## Content inventory
100 activities: education 15, behaviour/adab 15, chores 15, ibadah 20, health/hygiene 15, physical 5, independence 10, family/social 5. Packs: Little Muslim, School Superstar, Morning Champion, Little Helper, Bedtime Hero, Healthy Hero, Ramadan Adventure, Good Character. Starter journeys: Adventure Island (12 levels), Kindness Garden (10), Little Muslim Adventure (10), 30 Days of Good Habits, Ramadan Challenge (29/30 days), Bina Masjid (6 stages). Premium worlds: Space Explorers and Ocean Discovery. 30 rewards, 18 quests, 20 achievements, 20 avatars, eight Tuni stages. Exact catalogue rows and artwork require separate content inventory and playtesting; this document does not invent missing rows.

## Commercial requirements
Free and Family Plus; pricing hypotheses RM14.90/month, RM149/year. FPX manual prepaid renewal both periods; recurring payments v1.1. Curlec preferred subject to validation; Billplz/CHIP reassess, Stripe fallback. No trial; complimentary beta grants. Free quotas: 3 active kids, 2 parents, 5 active custom activities, 5 active custom rewards, 3 saved custom journey templates, 3 active custom quests, 1 TV. Plus normal household fair use, 5 TVs, two premium worlds, routine presets/copy, advanced reports and weekly summaries. Core Islamic content, safety, all journey types, Tuni, powerups, basic reports, photo approval and bilingual experience free. See business rules for downgrade and billing.

## Release gates
v0.1 foundation: auth, family, database, tenant security, CI, bilingual tokens, early TV tests. v0.2 first playable: Level journey, activity submission, approval, wallet, redemption, realtime; own family then discovery/landing. v0.3 adventure expansion: Days/Build, builder, quests, scheduling, milestones; alpha 5–10 families. v0.4 family experience: co-parent, photos, powerups, Tuni, achievements, full content, premium convenience, reports, notifications; beta 30–50. v0.5 commercial: entitlements, FPX, admin, reconciliation, SSM/merchant, privacy and recovery. v1.0 public: all mandatory acceptance scenarios pass, no unresolved critical/high launch-blocking defects, legal and operational readiness. v1.1 recurring and additional payment methods. Milestone-driven, no fixed deadline.

## Validation targets
Weekly active families with at least one approved/auto real-world activity is north star. Setup ≤5 min, daily parent management ≤1 min, first activity within 24h ≥70%, D7 ≥50%, D30 ≥30%, regular TV use ≥50% beta, independent TV navigation ≥90% usability tests, Tuni positive feedback ≥60%, Islamic pack adoption ≥60% relevant families, parent satisfaction ≥4/5, paid conversion 3–5%, valid FPX checkout ≥95%. These are hypotheses, not measured results. Small samples are directional. Safety/integrity failures are launch blockers, not acceptable statistical targets.

## Deferred
Native apps, offline writes, cooperative quests, ambient TV, caregivers, drag/drop, full Islamic visual skin, Hijri, location prayer times, Sadaqah Jar, pets/accessories, additional locales, schools, international expansion, marketplace, branching and 3D. Advanced reports are MVP Plus, not deferred.
