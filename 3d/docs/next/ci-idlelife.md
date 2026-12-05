# ci/idlelife — nobody in a room stands like a post (2026-12-05)

## What was wrong
`core/idles.js` (ci/alive) already gave every `core/people.js` Person a weight shift and an idle clip "every few
seconds". Measured on main (test `idlelife`, biggest pose change in any 1 s window over 2.6 s): between two clips a
person moved ~3° — on a phone that's a post. Bank: 3 of 5 people still · casino: 8 of 13 · pizza shop 4 of 5 ·
hotel lobby 1 of 2 · courthouse clerk, realtor, clothes clerk, hospital patients, bar patrons.

## What's done (one shared layer — no per-room code)
`core/people.js` › `update()`, the idle block (only when standing / sitting with nothing else asked, within the
graphics level's idle distance — `IDLE.far`, the same gate as before):
- **base layer** (every person): weight from foot to foot on two slow waves (settles on a hip for a while), the chest
  rising with the breath, the head drifting + a small new look every 2.6–6 s (seeded), hands never quite still;
  clips come 1.5–5.5 s apart (was 2.5–8.5).
- **role loops** — `core/idles.js` › `ROLE_LOOPS` (data, below): what a job does all the time between clips. A clip
  blends over it; talking replaces the arms.
- **talking**: the hands that talk + a nod on the words; **listeners** near the one talking nod along (engine).
- **look-at**: she walks within 3.3 m (was 2.55) → head + shoulders turn to her for 2.4–3.4 s, look away, again
  every 4–7.5 s while she stays.
- **asleep** (`pose.sleep` or an id with asleep / snor): slumps, deep slow breaths, no clips, no look-at (the bank guard).
- **holy rooms**: `shul*` / `yeshiva*` rooms set `person.idleCalm` → ci/alive's gentle layer exactly as before.

The interiors engine picks the role from the person's id / model / **name** / pose (`ROLE_RX` in
`features/interiors/engine.js`; `rt.person(…, { role })` overrides).

| role | picked from | loop between clips | clips (`ROLES`) |
|---|---|---|---|
| clerk | teller, desk, cashier, cage, host, the bar, recept… | hands on the counter; busy 62 % of a 7.3 s cycle — types or stamps (seeded) — then a look round | wipe, type, look, nod, hips, fold |
| guard | cop, guard, bouncer, bailiff… | hands clasped in front, rocks on his heels, scans the room | fold, hips, look, watch |
| dealer | dealer, croupier, stick | hands over the felt, a deal / sweep every 3.4 s | look, nod, shrug, hips |
| wait | wait, line, queue, patient… | more weight shift, up on the toes to see the front every ~9 s | watch, phone, look, sigh, fold, scratch |
| seat | `pose.sit` | settles back + forward, hands shift on the lap | read, sip, nod, look, type, sigh |
| sleep | `pose.sleep`, asleep / snor | slumped, slow deep breaths | none |
| others | — | base layer only | `ROLES` as before |

Out in town: every spawned Person (stalls, doors, cameos) runs the same `update()`, so it gets the base layer too.
The instanced crowds (`idleAt`) are untouched.

## Numbers (bank, MEDIUM, software WebGL)
- draws: 55 → 55 (the layer is arithmetic only); skinned-people budget stable over 5 visits.
- CPU: ~0.6 µs more per person per frame (main 3.8 µs with the layer on → 4.5 µs; a 13-person casino ≈ 8 µs a frame).
- stillest person per room, degrees in a second, main → now: bank 2.9 → 7.7 · casino 2.7 → 10 (seated slot players) · pizza 2.7 → 30 ·
  city hall 2.7 → 14.5 · hotel lobby 4.3 → 58 · courthouse 2.8 → 25.8.

## Pictures
`3d/docs/qa/idlelife-<room>-strip-2026-12-05.png` — t, t+1 s, t+2 s (`IDLELIFE_QA=1 SMOKE3D_ONLY=idlelife`).

## What's left
- Blinks: faces are baked into the Body mesh — would need a texture/UV trick per model; not done.
- A real separate head turn: the person rig has no Head node (head is part of Body), so a look turns head + shoulders.
- Queue "shuffle forward" with real steps (positions would move — not done; the peek reads as alive).
- Per-room touches only where a role's guess is wrong: pass `role` in `rt.person(…)`.
