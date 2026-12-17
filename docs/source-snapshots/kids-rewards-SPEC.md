# Star Quest — Kids Rewards System · Build Spec

> Audience: AI coding agents and developers. This is the single source of truth.
> Prototype (kid view, clickable): https://claude.ai/artifact/EdorN41X4GZE8XRx94zKXd
> Status: MVP design agreed. Kid view prototyped. Parent dashboard and backend not built.

---

## 1. Product summary

A family rewards web app. Parents design **journeys** made of **activities**. Kids complete activities, earn **stars**, and spend them on **rewards** and **power-ups**. The kid view works first on a **living room TV** (remote control), and also on tablet and phone. An **Islamic skin** comes later as a theme.

Main idea compared with chore apps (e.g. PointUp): the journey is the game. PointUp puts XP stats on top of a task list. Here, tasks live inside a level map or a day journey that the parent designs.

### Goals
- Kids want to do good habits: education, behaviour, chores, prayer, health
- Parents stay in control, with strictness they can choose
- Fun and readable on a TV from a sofa (the 10-foot UI)
- Ready for SaaS (many families), but launch simple with one family

### Non-goals (MVP)
- Native mobile apps (web app and PWA only)
- Real money, payments or subscriptions
- Social features between families, leaderboards

---

## 2. Decisions (locked)

| # | Topic | Decision |
|---|---|---|
| D1 | Approval | Parent approves, with strictness set per activity: `auto`, `approve`, `photo` (photo + approve) |
| D2 | Scope | Multi-tenant data model from day one (`family_id` on every row). MVP UI for one family |
| D3 | Devices | All devices. **Living room TV is the most important** kid surface |
| D4 | Penalties | Allowed. The parent can deduct stars. Balance floor is 0 (configurable) |
| D5 | Wallet | One star wallet per kid across all journeys, quests and days. Stars never expire |
| D6 | Platform | Web app only (responsive + PWA). No native apps |
| D7 | Solat | Ships as a default activity template, fully editable and removable |
| D8 | Look | Always light "soft sky" theme. No automatic dark mode. Theme system ready for skins |
| D9 | Ledger | Every star change is an immutable ledger row. Balance = sum(ledger) |
| D10 | Interest | No interest on saved stars (avoids riba). Use a parent "hadiah" bonus instead |

---

## 3. Glossary

| Term | Meaning |
|---|---|
| Family | Tenant. Owns parents, kids and all content |
| Parent | Adult account with login. Manages everything, approves |
| Kid | Child profile. No email. Logs in by avatar + 4-digit PIN |
| Activity | A task template: name, category, stars, approval mode, recurrence, skippable |
| Journey | A structured path assigned to a kid. Type `level` or `days` |
| Level | One node on a level map. Holds 1–N activities. May be a chest or a key-locked level |
| Day | One day in a days journey. Has a daily checklist |
| Quest | A side task outside journeys. Types: `daily`, `weekly`, `bounty`, `timed` |
| Key quest | A quest that unlocks a specific level node |
| Completion | A kid's claim that an activity/quest is done. States: `pending`, `approved`, `rejected` |
| Stars | The single currency |
| Reward | A real-world item in the shop (ice cream, game time). Needs parent approval to redeem |
| Power-up | An in-game item bought with stars: skip ticket, streak shield, 2x stars |
| Chest | A level that gives bonus stars when completed |
| Streak | Consecutive completed days in a days journey |
| Skin | A visual theme (default "soft sky", later "Islamic") |

---

## 4. Users and surfaces

| Surface | Route | User | Device | Purpose |
|---|---|---|---|---|
| Parent dashboard | `/parent` | Parent | Phone, laptop | Set up, approve, monitor |
| Kid app | `/kid` | Kid | Tablet, phone | Play, complete, shop |
| TV mode | `/tv` | Kid (family) | Smart TV browser | Same as kid app, 10-foot UI, remote navigation, celebration screen |

---

## 5. Domain model

```mermaid
erDiagram
  FAMILY ||--o{ PARENT : has
  FAMILY ||--o{ KID : has
  FAMILY ||--o{ ACTIVITY : owns
  FAMILY ||--o{ JOURNEY_TEMPLATE : owns
  FAMILY ||--o{ REWARD : owns
  FAMILY ||--o{ QUEST : owns
  JOURNEY_TEMPLATE ||--o{ LEVEL : "has (level type)"
  JOURNEY_TEMPLATE ||--o{ DAY_TASK : "has (days type)"
  LEVEL ||--o{ LEVEL_ACTIVITY : contains
  ACTIVITY ||--o{ LEVEL_ACTIVITY : used_in
  ACTIVITY ||--o{ DAY_TASK : used_in
  KID ||--o{ JOURNEY_ASSIGNMENT : plays
  JOURNEY_TEMPLATE ||--o{ JOURNEY_ASSIGNMENT : assigned_as
  KID ||--o{ COMPLETION : submits
  KID ||--o{ LEDGER : owns
  KID ||--o{ POWERUP_INVENTORY : holds
  KID ||--o{ REDEMPTION : requests
  REWARD ||--o{ REDEMPTION : redeemed_as
  QUEST }o--o| LEVEL : unlocks
  FAMILY ||--o{ TV_DEVICE : pairs
```

### 5.1 Tables (Postgres)

All tables: `id uuid pk`, `family_id uuid not null` (except `family`), `created_at`, `updated_at`. Use indexes on `(family_id, …)`. Plan for Postgres RLS on `family_id`.

**family**: `name`, `timezone` (default `Asia/Kuala_Lumpur`), `skin` (`soft_sky` | `islamic`), `settings jsonb` (`balance_floor int default 0`, `powerups_enabled bool`)

**parent**: `user_id` (auth), `display_name`, `role` (`owner` | `parent` | `caregiver`)

**kid**: `name`, `avatar` (`bear|cat|rabbit|…`), `color`, `pin_hash`, `birth_year?`, `reading_level` (`icons` | `simple` | `full`), `active bool`

**activity**: `name`, `category` (`education|behaviour|chores|prayer|health|custom`), `icon`, `stars int`, `approval_mode` (`auto|approve|photo`), `recurrence` (`once|daily|weekly|custom` + `rrule text?`), `skippable bool default true`, `is_template bool`, `archived bool`

**journey_template**: `name`, `type` (`level|days`), `theme` (`island|masjid|garden|ramadan|…`), `length int` (levels or days), `settings jsonb` (`chest_every int default 4`, `chest_bonus int default 25`, `day_bonus int default 10`, `gift_every int default 10`, `gift_bonus int default 30`)

**level**: `journey_template_id`, `index int`, `title?`, `is_chest bool`, `skippable bool`, `required_quest_id uuid?` (key quest)

**level_activity**: `level_id`, `activity_id`, `stars_override int?`, `sort int`

**day_task**: `journey_template_id`, `activity_id`, `sort int` (the same checklist every day for MVP)

**journey_assignment**: `kid_id`, `journey_template_id`, `status` (`active|completed|paused`), `current_index int` (level index or day number, 0-based), `skipped_indexes int[]`, `streak int`, `best_streak int`, `started_on date`

**quest**: `name`, `description`, `type` (`daily|weekly|bounty|timed`), `activity_id?` or inline (`category`, `stars`, `approval_mode`), `duration_sec int?` (timed), `expires_at?`, `assignee_kid_ids uuid[]` (empty = all kids), `claimed_by_kid_id uuid?` (bounty), `unlocks_level_id uuid?`

**completion**: `kid_id`, `source_type` (`level|day|quest`), `source_id` (level_id, journey_assignment_id + date, or quest_id), `activity_id`, `period_key text` (e.g. `2026-12-14` for daily, `2026-W51` for weekly, `level:5` for levels), `status` (`pending|approved|rejected|auto`), `stars int` (snapshot, after multiplier), `photo_url?`, `decided_by_parent_id?`, `decided_at?`, `note?`. Unique: `(kid_id, source_type, source_id, activity_id, period_key)`

**ledger** (append-only, never update or delete): `kid_id`, `amount int` (+/-), `type` (`earn|spend|penalty|refund|bonus|donate|gift`), `reason text`, `ref_type?`, `ref_id?` (completion, redemption, powerup purchase), `created_by` (`system|parent:<id>|kid:<id>`)

**reward**: `name`, `icon`, `color`, `cost int`, `stock int?`, `active bool`

**redemption**: `kid_id`, `reward_id`, `cost int` (snapshot), `status` (`pending|approved|rejected|fulfilled`), `decided_by_parent_id?`

**powerup_inventory**: `kid_id`, `type` (`skip|shield|double`), `qty int`, `active_until timestamptz?` (for `double`)

**tv_device**: `name`, `pair_code` (6 chars, short TTL), `paired_at?`, `token_hash`, `last_seen_at`

---

## 6. Business rules

### 6.1 Completing an activity
1. The kid taps a task → create `completion`.
2. `approval_mode = auto` → status `auto`, write ledger `earn` right away.
3. `approve` → status `pending`, no stars yet. Notify parents in realtime.
4. `photo` → the kid must attach a photo first, then same as `approve`.
5. Parent approves → status `approved`, ledger `earn`. Parent rejects → status `rejected`, the task becomes available again.
6. Stars = `activity.stars` (or the override) × multiplier (2 if a `double` power-up is active at submit time). Snapshot this on the completion.
7. Idempotency: the unique key in 5.1 blocks double claims in the same period.

### 6.2 Level journey
- A level is complete when all of its activities are `approved` or `auto`.
- On complete: `current_index += 1`. If `is_chest`, write ledger `bonus` (`chest_bonus`).
- The kid can only open the current level. Done levels are read-only. Locked levels show a lock.
- Key quest: if `required_quest_id` is set, the level stays locked until that quest is approved for this kid.
- Journey completed when `current_index == length`.

### 6.3 Skipping a level
- Needs `level.skippable = true` **and** at least 1 skip ticket.
- Uses 1 ticket and adds the index to `skipped_indexes`. `current_index += 1`. **No stars** and no chest bonus.
- A skipped node shows as hollow/dashed on the map.
- Limit: at most 1 skip per 5 levels (configurable). Prayer/hafazan-type levels should default to `skippable = false`.

### 6.4 Days journey
- One checklist per day (`day_task` rows). Day boundary = family timezone midnight.
- Day complete when all tasks are approved/auto → ledger `bonus` (`day_bonus`), `streak += 1`, day number += 1.
- Every `gift_every`th day → extra ledger `bonus` (`gift_bonus`).
- Missed day: if a `shield` is held, use it automatically (or let the kid choose) and keep the streak. Otherwise `streak = 0`. The day number still moves forward with the calendar (MVP: it moves forward only on completion, decide in Phase 2).

### 6.5 Quests
- `daily` resets at midnight, `weekly` resets Monday 00:00 (family timezone).
- `bounty`: the first kid to submit claims it (`claimed_by_kid_id`). Hidden from other kids after the claim.
- `timed`: the kid presses Start, a countdown runs on the client, and the kid can submit before or after the timer ends (MVP: the timer is motivation only, not enforced).
- Completed quests use the same completion and approval flow as activities.

### 6.6 Shop
- **Reward**: on request, write ledger `spend` (−cost) right away and set redemption `pending`. Approve → `approved`. Reject → ledger `refund` (+cost).
- **Power-up**: instant purchase, ledger `spend`, inventory `qty += 1` (`double` sets `active_until` = end of today).
- Can't buy if the balance is less than the cost.

### 6.7 Penalties
- Parent only. Ledger `penalty` (−n) with a required reason.
- The balance can't go below `balance_floor` (default 0). Clamp the amount and note it in the reason.

### 6.8 Balance
- `balance = SUM(ledger.amount) WHERE kid_id = ?`. Cache it in a materialised column or view if needed, but the ledger is the truth.

---

## 7. Kid app UI (built in the prototype)

Reference file: prototype `index.html` (single file, vanilla JS). Rebuild it in React for production.

### 7.1 Layout
- **Header**: kid avatar switcher (round animal faces), "Hi {name}!", streak chip (flame), stars chip (gold gradient), Parent button with a pending-count badge
- **Tabs**: Level map · 30 days · Quests · Shop
- **Level map**: a vertical winding road over an illustrated island (sky → grass gradient, clouds, trees, hills). Level 1 at the bottom. Side panel: journey name, current level, progress bar, "Play level", next chest
- **Level sheet** (bottom sheet / modal): the level's tasks, a skip button (or "can't be skipped")
- **30 days**: 30-tile grid (done = green star, today = gold ring, gift days = dashed gold, shield used = blue shield) + today's habits list
- **Quests**: cards with a type tag (Daily/Weekly/Bounty/Timed), stars, button (Start → I did it! → Waiting → Done)
- **Shop**: rewards grid, power-ups grid, star history (ledger), my power-ups
- **Parent sheet** (demo only in the kid view; the real version lives in `/parent`): pending list with photo thumbnails, approve/reject

### 7.2 Node states
| State | Look |
|---|---|
| done | green gradient, check icon |
| current | larger, gold gradient, gentle bobbing, "You are here" tag |
| locked | light grey, lock icon (box icon if chest) |
| skipped | white with a dashed border |
| chest | box icon |

### 7.3 Task row
Category icon tile (gradient by category) · name · "{Category} · {mode label}" · status pill (`+N ★` / `Waiting` / `Done`).
Mode labels: auto = "Instant stars", approve = "Parent checks", photo = "Photo + parent".

### 7.4 Feedback
- Confetti on level, day or reward approval
- "+N" floating number on earn
- Toast messages written as short, kid-friendly sentences ("Yay! +10 stars", "Sent to parent to check")
- Respect `prefers-reduced-motion`

### 7.5 Design tokens (soft sky skin)

```css
--sky:   #a9dcf7;   /* page gradient top */
--sky2:  #e2f3fd;   /* page gradient bottom, tabs, map sky */
--grass: #6fcf5e;  --grass2: #4fb246;
--sun:   #ffc928;  --sunk: #7a5300;            /* accent + text on accent */
--gsun:  linear-gradient(180deg,#ffe36b,#ffb300); /* primary buttons, stars, current node */
--gmint: linear-gradient(180deg,#5ee39a,#22a85f); /* done states */
--coral: #ff6b6b;  /* badges, timers, negatives */
--ink:   #1b2a4a;  --muted: #53627f;
--card:  #ffffff;  --soft: #eef7ff;  --line: #d6e6f5;
--shd:   rgba(27,42,74,.13);  /* card shadow */
```
- Page background: `linear-gradient(180deg, var(--sky), var(--sky2)) fixed`
- **Card**: white, radius 24px, `box-shadow: 5px 6px 0 var(--shd)` (light, bottom + right, cards only)
- Category gradients (135deg): education `#8fb0ff→#3d6fff`, behaviour `#ffb27a→#ff6a1a`, chores `#6be3a0→#1fa65b`, prayer `#c2a3ff→#7a45ff`, health `#ff93b5→#f03a72`
- Shop/quest tiles: `linear-gradient(135deg, color-mix(base 55%, #fff), base)`
- Fonts: **Baloo 2** (600/800) for headings and numbers, **Nunito** (500/700/800) for body. Body 17px
- Icons: Tabler Icons (outline). No emoji
- Always the light colour scheme (D8). Buttons at least 44px; on TV at least 64px

---

## 8. TV mode (`/tv`) — priority surface

- **Spatial navigation**: arrow keys move focus to the nearest focusable item in that direction; Enter = select; Back/Escape = close sheet. Production: `@noriginmedia/norigin-spatial-navigation`. The prototype has a simple geometric version.
- **Focus ring**: 5px gold outline with offset, always visible
- **10-foot UI**: scale everything about 1.5×, at least 24px text, safe margins of 5% of the screen, no hover-only states
- **Pairing**: the TV shows a 6-character code plus a QR code → the parent opens `/parent/pair?code=` on a phone and approves → the TV gets a long-lived device token. No typing on the TV.
- **Kid picker**: avatars across the screen → 4-digit PIN entered with a remote number pad (or arrows)
- **Ambient screen** (Phase 2): shows today's progress for all kids, and a celebration when a parent approves something in realtime
- Target browsers: Android TV / Google TV Chrome, Samsung Tizen, LG webOS. Test with a TV remote and a keyboard.

---

## 9. Parent dashboard (`/parent`) — to build

| Page | Features |
|---|---|
| Home | Pending approvals (with photos), today's progress per kid, quick +/- stars |
| Kids | Create/edit kid, avatar, PIN, reading level, assign journeys |
| Activities | Create/edit activities, category, stars, approval mode, recurrence, skippable. Template packs (General, Islamic) |
| Journeys | Create a level or days journey, set length, drag activities into levels/day checklist, mark chests, skippable, key quests |
| Quests | Create daily/weekly/bounty/timed, assign to kids, link to unlock a level |
| Rewards | Create rewards with cost and stock. Redemption queue |
| Ledger | Per-kid history, filters, penalty with reason, refunds |
| Settings | Family timezone, skin, balance floor, power-ups on/off, pair TV, invite co-parent |

---

## 10. Tech stack

| Layer | Choice |
|---|---|
| App | Next.js (App Router) + TypeScript. One app: `/parent`, `/kid`, `/tv` |
| UI | Tailwind CSS + shadcn/ui; Motion for animation; Lottie or a CSS confetti |
| TV nav | `@noriginmedia/norigin-spatial-navigation` |
| DB | PostgreSQL + Drizzle ORM. RLS by `family_id` later |
| Auth | Better Auth (parents: email/Google). Kids: profile + PIN session scoped to a parent or paired device |
| Realtime | Server-Sent Events (or Ably/Pusher) on channel `family:{id}` for events `completion.created`, `completion.decided`, `ledger.created`, `redemption.*` |
| Storage | GCS (or S3) for photo proof, signed upload URLs, resized thumbnails |
| Hosting | GCP Cloud Run + Cloud SQL (alt for speed: Vercel + Neon) |
| PWA | Manifest + install prompt for tablet/phone |

### 10.1 API (route handlers / server actions)

```
POST   /api/auth/kid-pin            {kidId, pin} -> kid session
POST   /api/tv/pair/start           -> {code, qr}
POST   /api/tv/pair/confirm         {code} (parent) -> ok
GET    /api/kids/:id/state          -> balance, journeys, today, quests, inventory
POST   /api/completions             {kidId, sourceType, sourceId, activityId, photoUrl?}
POST   /api/completions/:id/decide  {approve: bool, note?} (parent)
POST   /api/levels/:id/skip         {kidId}
POST   /api/shop/rewards/:id/redeem {kidId}
POST   /api/redemptions/:id/decide  {approve: bool} (parent)
POST   /api/shop/powerups/:type/buy {kidId}
POST   /api/ledger/penalty          {kidId, amount, reason} (parent)
GET    /api/events?family=          SSE stream
CRUD   /api/activities | /api/journeys | /api/levels | /api/quests | /api/rewards | /api/kids
```
- Every write that touches stars runs in **one DB transaction** (completion/redemption + ledger).
- Check the balance inside the transaction (`SELECT … FOR UPDATE` on the kid row) to prevent overspending.

---

## 11. Islamic skin (Phase 2)

Built as a skin: tokens, icons, journey themes, template content. **No logic changes.**

- **Palette**: mint/green + gold, starting from "mint meadow" (`#c9f2dc → #f3fff8`), with geometric pattern accents, arches and a crescent
- **Hijri date** in the header
- **Level theme "Bina Masjid"**: each level adds a part of the masjid (base, walls, door, dome, minarets, crescent)
- **Days themes**: Ramadan 30 lanterns, 40-day solat streak, 10 days of Zulhijjah
- **Category names**: Ibadah (solat, Quran, doa), Akhlak/Adab, Ilmu, Khidmat (chores)
- **Templates**: solat 5 times (per prayer or combined), mengaji, short surah hafazan (good "boss" levels), adab of the day, doa before eating, Jumaat quest (read Al-Kahf)
- **Sadaqah jar**: the kid donates stars (ledger `donate`); when the jar is full, the family gives real sadaqah together
- **Sensitivities (must follow)**:
  - Call the currency stars/coins, **never "pahala"**
  - Gentle "niat kerana Allah" messages so ibadah isn't only about prizes
  - Consider giving solat streaks and badges with small or no shop stars
  - No images of prophets or companions; mascots are animals, objects or patterns
  - No interest mechanics on savings

---

## 12. Phases

**Phase 1 — MVP**
- Auth (parent), kid PIN, TV pairing
- Activities, one level journey, one days journey, quests (all 4 types), rewards, power-ups (skip, shield, 2x)
- Approval modes + realtime approval to the TV
- Ledger, penalties, refunds
- Kid view as in the prototype; TV mode with spatial nav
- Parent dashboard: home, kids, activities, journeys (simple form, no drag and drop), quests, rewards, ledger

**Phase 2**
- Islamic skin + template packs, sadaqah jar
- Drag-and-drop journey builder, journey themes
- TV ambient screen, sounds
- Co-parent invites and roles, notifications (web push)
- Focus mode, subtasks (borrowed from PointUp)

**Phase 3 — SaaS**
- Self sign-up for families, onboarding, plans/billing, admin

---

## 13. Acceptance criteria (MVP)

- [ ] A kid can complete an `auto` task and the balance updates within 1 second on every open screen
- [ ] An `approve` task shows "Waiting" until the parent decides; approve adds stars, reject makes the task available again
- [ ] A `photo` task can't be submitted without a photo; the parent sees the thumbnail
- [ ] Finishing all tasks in the current level moves to the next level; chests add +25
- [ ] Skipping uses a ticket, gives no stars, shows a dashed node, and is blocked on non-skippable levels
- [ ] Finishing all daily tasks closes the day (+10), the streak goes up, and every 10th day adds +30
- [ ] A bounty disappears for other kids once claimed
- [ ] Redeeming a reward deducts stars right away; a rejection refunds them
- [ ] A penalty never takes the balance below the floor
- [ ] Balance always equals the sum of the ledger
- [ ] The whole kid app can be used with only arrow keys + Enter + Back on a TV
- [ ] The TV pairs with a code/QR without typing
- [ ] Every row is scoped by `family_id`; one family can't read another's data

---

## 14. Open questions

1. Days journey: should the day number move forward with the calendar even when it's missed, or only on completion?
2. Skip limit per section: 1 per 5 levels, or set per journey?
3. Solat: one task "pray 5 times" or 5 separate tasks (Subuh, Zohor, Asar, Maghrib, Isyak)?
4. Can kids see siblings' progress (friendly) or only their own?
5. Kid PIN: required on a personal tablet, or only on the shared TV?
6. Product name: "Star Quest" is a working name.
