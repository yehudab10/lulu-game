# ci/kotel — 🕊️ a note in the Wall (roadmap 83)

The owner, 2026-12-21: *"Let's make the western wall more usable. Like maybe players could write notes on a paper and
put it in the wall. And then I'd even have you save all notes somewhere in a database for us to look at to see what
people write. You don't have to mention this when they write the note. You could just put it in the privacy policy."*

## The tone (read twice)
The Wall is the holiest place in the game: quiet, plain, exactly as a person does it. No reward of any kind (coins,
perk, badge, stat, streak, unlock), no joke line at the Wall, no parody names, no hype (ONE calm What's New note). Nothing
political, no soldiers' scene added, no child beyond the crowd already drawn. Dina's mode gets nothing. It is the one
place she does something only because she wants to.

## A. In the game — `features/jerusalem/kotel.js` (numbers + words: `jerusalem/data.js › KOTEL`)
- **Switch** `SWITCH.kotelNote` (`?kotelNote=0` off; a test page only with `&enable=…kotelNote…`). Region: only in
  Jerusalem with `regionNow() === "il"` (ctx.region). No 18+ anything.
- **The plaza stays quiet.** foot's hush (`addQuiet`) still hides every ✋ there; a spot marked `quiet: true` is the one
  thing that comes through (`foot/index.js › quietSpot()`). Only two such spots exist, both on HER side of the mechitza.
- **The stand** (local −22.5, 386.2 — just inside the women's section's opening in the low wall): a small wooden table,
  a box of slips, a cup of pencils. ✋ "📝 Write a note" → a card (rule 13, she can decline): a text field (the device's
  own keyboard; `dir="auto"` so Hebrew reads right to left; ≤ 200 characters) · **Fold it** · **Take a blank slip** ·
  **Not now**. A controller / TV player can always take a blank slip (or type on a keyboard if one is attached).
  The phone keyboard never covers the field: while the field has focus the card slides up inside `visualViewport`
  (tested upright 390×470 and sideways 844×190).
- **She folds it** (gesture `kfold`) and holds it (a small folded paper on her right arm's node).
- **At the stones** (anywhere along her side, local x −37.2…−9.2): ✋ "Place your note in the Wall" → she steps up,
  reaches and tucks it into a crack (`ktuck`), stands a moment (`ktouch`; the camera settles behind her, the music goes
  to 0), then walks back a couple of paces still facing the Wall, as people do. No words on screen; nothing is said.
- **Without a slip** the same ✋ reads "Stand a moment" (the moment + stepping back, no tuck). These are the two
  "more usable" extras chosen (item 5); no tzedakah box (a coin sink isn't needed to make it feel right — left out).
- **Her slip stays**: her save (`save3d.f.kotel.slips`) keeps WHERE — `{ x, j (which joint), at }`, never the words —
  drawn as ONE `InstancedMesh` (the last 120) beside the folded notes already merged into the Wall's cracks.
- **Shabbos / Yom Tov**: asked, not computed — `ctx.seasons.day()` (shabbos / yomtov) and Jerusalem's own Shabbos by
  Israel's clock (`ctx.il.shabbosIL`). The stand gets a dark-blue cloth with a gold band, offers nothing; the Wall's
  "Stand a moment" stays.
- **After a note** the stand has no paper for 60 s (the box of slips is gone, no ✋, no counter) — the relay's own gap.
- **Sending**: the words go ONCE, fire-and-forget, at the moment she tucks it — only when `GET /world/config` says
  `notes: 1`. Off / an old relay (no `notes` flag) / unreachable / offline / Dina's mode / a test page without `mpurl`:
  not sent, no error, no retry, nothing queued; a later visit never re-sends. A blank slip sends nothing.

## B. The relay — `server/notes.mjs` (+ `mp-worker.js`, `local-relay.js`; kill switch `WORLD.notes`, ships **0**)
- `POST /notes/put { pid, sec, text }` (the player auth: the account's secret hash) → `{ ok: true }`.
  Kept: a random note id (never returned) · the player id (ONLY so deleting her account deletes her notes — never
  returned by any read) · the text · the time. Nothing else: no username, place, device or IP.
  Text: newlines/tabs → a space, every control + bidi-override character dropped, spaces squeezed, trimmed, ≤ 200
  characters (whole characters — Hebrew / emoji never cut in half). Empty → `{ ok: false, why: "text" }`.
- **No public read.** A note is never shown to another player.
- **Protections (abuse / flooding only, not gameplay caps):** one note a minute per player, 30 in any 24 h, one put per
  IP every 2 s (memory). **Size guard:** past **50,000** notes (≈ 15 MB at the 200-character worst case — far inside
  the Free plan's storage) the heaviest writer's oldest notes are trimmed first, again and again, back to **45,000**.
- `/acct/delete` → `releaseAll(pid)` deletes her notes (wired in both the Worker and the local relay; tested).
- **The owner's reading page** `GET|POST /notes/read`: newest first, 50 a page, TEXT + DATE only (no id, no player id,
  no username), `format=json` too. It opens ONLY with the key: header `X-Notes-Key: …` or a form post (field `key`) from
  the small password form a keyless browser visit gets (401). A key in the query string does NOT open it (it would land in
  logs). Wrong key → 403. **When the Worker has no `NOTES_KEY` secret the route is a plain 404** (closed by default).
  Constant-time compare; `no-store`, `noindex`, `no-referrer`, `DENY` framing. (The paging buttons re-post the key the
  owner typed, inside his own page only.)
- `GET /notes/config` → `{ v, max }` or `{ v, off: 1 }`. With `WORLD.notes = 0` every route answers off (503 `why: off`).
- **No key, default, example or hash of one is anywhere in this repo**; tests make a throwaway key per run and hand it to
  the local relay through its env (`NOTES_KEY`, `NOTES=1`, `NOTES_CFG`).

### For the coordinator — the owner-side step (pass this on)
> Cloudflare dashboard → Workers & Pages → the **`lulu-shared-road`** Worker → **Settings** → **Variables and Secrets** →
> **Add** → type **Secret**, name **`NOTES_KEY`**, value: a long random phrase only you keep (a password manager's
> generated one is ideal) → Save/Deploy. Then open `https://<the relay>/notes/read` in a browser and type it into the box.
> Until that secret exists the reading page is closed (404).

### Order (the brief)
1. This landing: A + B with `WORLD.notes: 0` + the privacy draft below (NOT yet on privacy.html).
2. The coordinator reads `server/notes.mjs`, deploys OFF, checks production (`/world/config` → `notes: 0`;
   `/notes/put` → 503 off; `/notes/read` → 404 without the secret).
3. ONE push to `main` turns it on: `WORLD.notes: 1` + the privacy page + store row below — never collect before the
   policy says so. (The game sends only while the flag is 1, so no client change is needed then.)

## C. Privacy — the draft (goes live in step 3's push)
**privacy.html**
- `<p class="updated">Last updated: <that day> (notes in the Wall)</p>`
- In the list of what the online server keeps, after the farm pen bullet:
  `<li>if you write a note and place it in the Western Wall in the game: the words of that note (up to 200 letters)
  and when you placed it. They are kept on our server with your player number only so they can be deleted with your
  account. They are never shown to other players. The developer may read them, without your username or player number,
  to see how the game is used. Deleting your online account deletes them.</li>`
- The paragraph after the list: "Our server keeps your username, … shops and farm pens" → "… shops, farm pens and the
  notes you place in the Wall".
- Your choices › Delete your online account: "… blocks and reports from our server right away" → "… blocks, reports and
  the notes you placed in the Wall from our server right away".

**store/RESUBMIT_18PLUS.md** (the coordinator edits this file — not this branch):
- the data table's "User Content → Other User Content" row: add "the words of a note a player places in the Western
  Wall in the game (never shown to other players; read by the developer without a name)" and the purpose
  **Analytics** beside App Functionality.
- ONE proposed line for the 4,000-character block's user-content part:
  `• A player may write a short note and place it in the Western Wall; it is never shown to other players.`

## Tests
- `node server/test-notes.mjs` — 38 checks: tidy (trim, control/bidi chars, 200, emoji), put, auth, empty, rate (gap +
  day), Hebrew round-trip, no read without / with a wrong key / with the key in the query, header + form, no id /
  username on the page, escaping, account deletion, closed without `NOTES_KEY`, `WORLD.notes = 0`, the size guard.
  The other server tests (shops 87 ✓, civic 76 ✓, stocks 94 ✓, world 25 ✓, accounts ✓, plaques 26 ✓) unchanged.
- `scripts/tests3d/kotelnote.js` (touch): the stand ✋, the card, Hebrew RTL, keyboard upright + sideways, Fold, the
  tuck + moment + stepping back, the relay round-trip (keyed page, no player id), blank slip not sent, flag off not
  sent, coins unchanged, no ✋ elsewhere / on the men's side, paper out for a moment, Shabbos cover, a later visit.
  Pictures: `3d/docs/qa/kotel-*.png`.

## Status (2026-12-21)
- LIVE: the coordinator deployed the relay, then turned `WORLD.notes` on together with privacy.html + the store rows
  (main 6005a9785). The reading page stays 404 until the owner adds the `NOTES_KEY` secret.
- Follow-up landed: no banter from her at the stand, while writing, tucking or in the moment — `ctx.foot.hushSay(fn)` /
  `clearSay(anchor)` (foot/bubbles.js `HUSH`); checked in `kotelnote`.
- Red on main before this branch (not ours): `freedomlines` ("the caps are people"), `jerusalem` ("4 buys at the shuk").
