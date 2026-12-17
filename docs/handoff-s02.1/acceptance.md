# Acceptance and release verification
New test IDs SUP-AC below are proposed test contracts derived from recovered rules, not historical AC IDs. All unverified. Use controlled clock, synthetic families, real PostgreSQL pooled connections, concurrent transactions and fault injection; no real child data. Each test records commit, environment, command, actual result and artifact. Critical domain branch >=90%, overall line >=70%; no coverage substitute for invariant tests.

| ID | Tasks | Given / When / Then |
|---|---|---|
| SUP-AC-01 | 001–005 | Clean checkout with lockfile; frozen install/lint/typecheck/unit/build; all pass or record blocker. |
| SUP-AC-02 | 002 | Client imports server-only module; boundary check rejects. |
| SUP-AC-03 | 007,024 | Two families and pooled runtime role; read/write other tenant or no context; no exposure or mutation. |
| SUP-AC-04 | 007 | Cross-family composite FK insert; database rejects even with valid foreign ID. |
| SUP-AC-05 | 008 | Same actor/key/payload concurrent retry; one effect; changed payload conflicts; no credential replay. |
| SUP-AC-06 | 009,010 | Unverified parent or child/device actor calls protected parent mutation; denied. |
| SUP-AC-07 | 011 | Family creation fails after membership write; rollback leaves neither; retry creates exactly one owner. |
| SUP-AC-08 | 012–014 | Child creation fails during initialization; no partial profile/wallet/Tuni; concurrent fourth Free child rejected. |
| SUP-AC-09 | 026 | Admin without MFA or wrong role attempts restricted action; denied and audited. |
| SUP-AC-10 | 015–017 | Both locales, 320px reflow, keyboard and reduced motion; essential text/price visible, contrast and targets meet spec. |
| SUP-AC-11 | 019 | Crash after commit before outbox publish; restart delivers; duplicate consumer event has one effect. |
| SUP-AC-12 | 020–021 | Physical TV Dpad/OK/Back, modal and reconnect; no focus trap/steal; record device and timings. |
| SUP-AC-13 | 025 | Restore encrypted backup into isolated environment; verify constraints, ledger, privacy replay and actual RPO/RTO. |
| SUP-AC-14 | 028–030 | Same occurrence appears in Today and journey; one canonical key across schedule version change; GET no writes. |
| SUP-AC-15 | 034–038 | Submit 10 stars then edit to20; concurrent approvals credit10 once, one progression/growth; retry same outcome. |
| SUP-AC-16 | 036 | Reject pending, retry, approve; no duplicate base award; withdrawal releases pending. |
| SUP-AC-17 | 034,038 | Submit before midnight, approve after; original period and eligible targets used; no future stage contribution. |
| SUP-AC-18 | 050–052 | Balance100, request60; available40; second60 rejected; approve first balance40/reserved0; repeat no effect. |
| SUP-AC-19 | 050–052 | Pending expires7d or rejects; release once; approved cancellation refund once; fulfilled normal cancel denied. |
| SUP-AC-20 | 043–045,053 | Pair code expires5min or reused; reject; concurrent second Free TV denied; revoke disconnects; switch clears child cache. |
| SUP-AC-21 | 044 | Five wrong PINs; lockout5min escalating; reset never reveals old PIN. |
| SUP-AC-22 | 048 | Disconnect after approval; reconnect/replay or sync required; correct server balance, no duplicate animation guarantee. |
| SUP-AC-23 | 060–065 | Concurrent Level and Build rejected, Days allowed; paused retains slot; restart new assignment. |
| SUP-AC-24 | 060,065 | Calendar pause excludes paused dates, keeps original end; no retro missed removal; no eligible dates no bonus. |
| SUP-AC-25 | 066,076 | Skip eligible required task in block; no base/growth/chest for affected block; second skip same block denied; pending/mandatory denied. |
| SUP-AC-26 | 061,068 | Two successful completions same date; max one Days advancement; rest/pause no streak change; late approval recomputes. |
| SUP-AC-27 | 073 | Two valid bounty submissions race; one claim/winner; rejection releases; no retro bounty. |
| SUP-AC-28 | 074 | Gate depends on locked stage or exclusive bounty; configuration rejected; skip cannot bypass. |
| SUP-AC-29 | 082–083 | Invite wrong verified email/expired/reused denied; concurrent quota enforced; transfer requires both recent auth. |
| SUP-AC-30 | 089 | Individual and combined solat same day; one reward mode, no duplicate credit; no mandatory photo. |
| SUP-AC-31 | 091 | Bulk includes stale/invalid and valid standard approvals; valid independently settle, photo excluded, retry safe. |
| SUP-AC-32 | 092 | Photo oversized/invalid rejected; metadata stripped; cross-tenant access denied; signed link expires5min; retention job removes. |
| SUP-AC-33 | 093,097 | Penalty would violate floor or holds; reject; reversal once; correction no permanent growth reversal. |
| SUP-AC-34 | 095 | Last stock unit two requests race; one succeeds; pending counts period limit. |
| SUP-AC-35 | 099 | Shield protects missed eligible day without increase; late qualifying approval restores shield once. |
| SUP-AC-36 | 100 | Double active at submission, expires before approval; base doubled once; hadiah/chest/refund not doubled. |
| SUP-AC-37 | 039,102–105 | Unique eligible approvals reach threshold; one permanent unlock/evolution; spend/skip/penalty no regression. |
| SUP-AC-38 | 109–110 | Approval burst groups15min; quiet hours respected; child no external push. |
| SUP-AC-39 | 111–112 | Owner recent auth export expires24h; deletion disables immediately, recovery30d then purge; restore replays deletion. |
| SUP-AC-40 | 124–125 | Forged callback or duplicate verified webhook; no activation for forged, one paid period for valid. |
| SUP-AC-41 | 126 | Jan31 monthly anchor renews Feb28 then Mar31 nonleap year; exclusive end; early renewal extends. |
| SUP-AC-42 | 127–130 | Grace7d no excess increase; downgrade retains selected children only, grandfather active journeys, history/wallet/Tuni intact; restore within limits. |
| SUP-AC-43 | 131,134 | Promotion capacity race and full refund; no overuse, corresponding period revoked, later boundaries preserved. |
| SUP-AC-44 | 142–155 | Security, load, accessibility, restore, physical TV and retention evidence meets targets; critical failures block launch. |

First playable sequence: register→verify→family→child→five activities→five-level starter→pair→select/PIN→submit→approve→TV confirmed balance/level/Tuni→request reward→approve/fulfil. Negative cases above mandatory. Foundation gate S08; v0.2 first playable; v0.3 three journeys/quests/skip; v0.4 full content/privacy/family; v0.5 verified FPX/quotas/recovery; v1.0 all launch gates. Earlier security/privacy obligations cannot be deferred. Own family2–4w, alpha5–10 2–4w, beta30–50 4–6w only after applicable privacy/security gates.

Performance targets: p75 LCP<=2.5s INP<=200ms CLS<=.1; warm dashboard p95<=2s API reads<=300ms mutations<=750ms approval<=1s; realtime<=2s TV startup<=5s focus<=100ms. Early availability99%, commercial99.5%; early RPO/RTO24h commercial1h/4h. Daily encrypted backups14d weekly4w monthly restore; verify commercial PITR or frequent backups. VPS CPU70 memory80 disk75 capacity audit, supported Ubuntu LTS (24.04 preferred, 20.04 ESM verify), no modification without authorization. Docker nonroot, loopback proxy, separate web/worker, immutable digest, expand-contract migration, rollback compatible image not automatic DB restore. Existing VPS capacity unverified. No launch without merchant/legal/brand/privacy/physical TV evidence.
