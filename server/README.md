# Shared Road — multiplayer relay

The server side of **Shared Road**, the presence layer for *Lulu's Road Trip*.
It is a **dumb WebSocket relay**: clients broadcast tiny state heartbeats and
emoji events (honk / wave), and the server fans them out to everyone else in
the same room. The rooms have no auth, no persistence, no game logic (the global Board object keeps the board, the
property registry and — since 2026-11-26 — player accounts; see below). The protocol contract
lives in [`../MULTIPLAYER.md`](../MULTIPLAYER.md) and is the source of truth.

Two interchangeable implementations of the exact same protocol:

| File | Runtime | Use |
|------|---------|-----|
| `local-relay.js` | Node.js | local development |
| `mp-worker.js` + `wrangler.toml` | Cloudflare Worker + Durable Object | production (free tier) |

Both expose `GET /room/<ROOMID>` (WebSocket upgrade). Room ids are sanitized to
`[A-Z0-9]`, uppercased, max 12 chars. Each room caps at 24 members; a 25th is
rejected with WebSocket close code **4001**. Frames > 2 KB are dropped, and
state messages are rate-limited to 8/sec per client.

---

## 1. Local development

```bash
cd server
npm install          # installs `ws` (and wrangler for deploys)
node local-relay.js  # listens on ws://127.0.0.1:9977/room/<ID>
```

Then in the client, point the relay URL at it — set `MP_URL` in
`src/10f-multiplayer.js`:

```js
var MP_URL = "ws://127.0.0.1:9977";
```

(Rebuild the game after editing `src/`: `node build.js`.)

If `npm install` is unavailable, the relay automatically falls back to a
built-in zero-dependency RFC6455 implementation (`ws-fallback.js`) — it just
runs. You can force that path with `WS_IMPL=fallback node local-relay.js`.

### Run the protocol tests

```bash
cd server
npm test             # -> node test-relay.js
```

This boots the relay in-process and drives real WebSocket clients through
join / hello / peer-joined / state fan-out / honk / ping-pong / room isolation
/ peer-left / 8-Hz rate limit / 24-member cap / oversized-frame drop.

---

## 2. Deploy to Cloudflare (one-time, free)

The production relay is a Cloudflare Worker with a Durable Object (one DO
instance per room). Durable Objects with `new_sqlite_classes` are available on
the **free** Workers plan, and WebSocket Hibernation means idle rooms cost
nothing.

```bash
cd server
# 1. Create a free Cloudflare account at https://dash.cloudflare.com/sign-up
# 2. Authenticate wrangler (opens a browser to authorize):
npx wrangler login
# 3. Deploy:
npx wrangler deploy
```

`wrangler deploy` prints the deployed URL, e.g.:

```
https://lulu-shared-road.<your-subdomain>.workers.dev
```

The WebSocket endpoint is that host with `wss://` and the `/room/<ID>` path.

### 3. Wire the URL into the client

Put the `wss://` origin (no path) into `MP_URL` in
`src/10f-multiplayer.js`:

```js
var MP_URL = "wss://lulu-shared-road.<your-subdomain>.workers.dev";
```

The client appends `/room/<ROOMID>` itself. An empty string hides the feature.
Rebuild: `node build.js` (then `node scripts/copy-web.js`) and push.

### Quick smoke-test of a deployment

```bash
# should print: Shared Road relay OK
curl https://lulu-shared-road.<your-subdomain>.workers.dev/health
```

---

## 🏘️ The world-wide property registry (`homes.mjs`, added 2026-11-20 — owner-approved)

Lulu's Road Trip 2.0 lets players buy homes in Lakewood / Midwood; this registry makes ownership the same for
everyone online (one owner per house). Additive: new `/homes/*` endpoints, served by the existing global `Board`
Durable Object (no new class, no migration) with ONE new SQLite table, `homes`. Nothing that existed changed shape;
old clients never call it, and a new client against an old server gets a 404 on `/homes/config` and stays local.

| endpoint | body | answer |
|---|---|---|
| `GET /homes/config` | — | `{ v, cfg }` — the government's knobs (below) |
| `GET /homes/list?town=lakewood` | — | `{ list: [{ h, l, s, z }] }` every owned house in a town: id, the owner's generated label, since, seized |
| `POST /homes/hello` | `{ pid, sec, name }` | my houses + my label; restarts the idle clock |
| `POST /homes/claim` | `{ pid, sec, name, h }` | `{ ok, why: taken \| seized \| cap \| full \| mine, l }` |
| `POST /homes/release` | `{ pid, sec, h }` | `{ ok }` (only the owner) |
| `POST /homes/appeal` | `{ pid, sec, h }` | `{ ok, won }` — a seized house, once; the SERVER rolls |

**Stored** (one row per owned house): the house id (a door's place in the town), the owner's random player id (16
base32 chars made on the device — nothing personal), a SHA-256 hash of the device secret (never the secret), a
GENERATED label (one of the 12 curated names + a number from the id — never typed text), the town, bought / last
seen / seized / appealed times. No IP is stored (rate limits keep it in memory for seconds), no location, no device.

**The government's knobs** — `CONFIG` at the top of `homes.mjs` ("subject to change if the government decides
differently"; a server deploy changes them, no new client needed — clients show whatever `/homes/config` says):
`cap` homes a player (0 = no limit, since 2026-12-22; > 0 = the switch back, new claims only) · `seenGapMs` (a house's "last seen" is written once an hour, not every hello) · `idleDays` 14 (no hello → the Abandoned Kugel Ordinance seizes their homes) · `holdDays` 7
(seized → back on the market) · `appealWin` 0.5 (the court's odds) · `claimGapMs` 3000 (per player AND per IP) ·
`maxRows` 20000. If the towns fill up, turn `idleDays` down first (14 → 7), then `cap` (10 → 5).

**Tests:** `node server/test-homes.mjs` (local relay, a dev-only clock `POST /homes/_clock` that the worker does NOT
have) and the game's `scripts/tests3d/realestateworld.js` (two players, one local relay).

**Rollback:** Cloudflare keeps every deployed version — `npx wrangler rollback` (or the dashboard: Workers →
lulu-shared-road → Deployments → the previous one → Rollback). The `homes` table stays (harmless; nothing old reads it).

## 🪪 Accounts, usernames and friends (`accounts.mjs`, added 2026-11-26 — owner-approved, AGENTS.md golden rule 3)

Unique usernames, a friends list + friend requests that wait for an offline player, blocks and name reports. Additive:
new `/acct/*` endpoints on the same global `Board` Durable Object (no new class, no migration) with new SQLite tables.
Nothing that existed changed shape; old clients never call it. The name rules + filter are ONE file shared with the game:
`../3d/js/features/accounts/rules.js` (wrangler bundles it; the local relay imports it).

| endpoint | body | answer |
|---|---|---|
| `GET /acct/config` | — | `{ cfg }` |
| `GET /acct/check?n=Name` | — | `{ ok, why, sugg: [3 free names] }` (`n` empty → 3 ideas) |
| `POST /acct/hello` | `{ pid, sec, pk?, claims?: [pid], cards?: { pid: sealed } }` | makes the account on first sight; `{ me: { name, gen, ask, next, who }, friends: [{ f, n, pk, c, mine, at }], inReq, outReq, blocks, claims, badge }` |
| `POST /acct/name` | `{ pid, sec, name }` | `{ ok, why: short\|long\|chars\|start\|under\|rude\|staff\|contact\|taken\|retired\|wait, sugg, next }` |
| `POST /acct/ask` | `{ pid, sec, to: name }` or `{ t, room, rid }` | `{ ok, why: sent\|friends\|none\|self\|closed\|full\|outfull\|busy }` (429 = over the hourly limit) |
| `POST /acct/answer` | `{ pid, sec, f, yes }` | `{ ok, why: friends\|declined\|gone\|full\|busy }` |
| `POST /acct/cancel` · `/remove` · `/block` · `/unblock` | `{ pid, sec, f }` | `{ ok }` |
| `POST /acct/report` | `{ pid, sec, f }` or `{ t, room, rid }` | `{ ok, counted, replaced? }` |
| `POST /acct/set` | `{ pid, sec, who: 0\|1\|2 }` | who can send me requests: everyone · friends of friends · nobody |
| `POST /acct/ticket` | `{ pid, sec, room, rid }` | `{ t }` — "this relay connection is account X" (HMAC, 6 h) |
| `POST /acct/names` | `{ q: [[room, rid, t], …] }` (≤ 30) | `{ n: [name \| null, …] }` |
| `POST /acct/delete` | `{ pid, sec }` | deletes the account, its friendships, requests, claims, blocks, reports |

**Stored** — nothing else: `accounts` (random player id, SHA-256 of the device secret, username + its normalised form,
generated-name / please-pick flags, made / seen / renamed times, who-can-request, the friendship public key, when the
on-device list was first synced) · `edges` (a friendship + each side's SEALED doorbell note, which only the two phones can
open) · `requests` (who asked whom, when, declined when) · `claims` (on-device friendships waiting for the other side to
update) · `blocks` · `reports` (who reported whose name, when — cleared on a rename) · `retired` (normalised names taken
away after reports) · `acct_meta` (the ticket key, random, made on first use: no deploy secret). No IP (rate limits live in
memory), no email, no real name, no contacts, no location.

**Knobs** (`CONFIG` in `accounts.mjs`): rename once per 30 days · 30 friends · ≤ 20 waiting outgoing / 30 incoming
requests · 10 asks an hour per account (30 per IP) · a decline blocks re-asks for 30 days · unanswered requests expire
after 60 days · 3 reports from different accounts ≥ 1 day old (≤ 5 reports a day each) within 14 days replace a name ·
unnamed accounts unseen for 60 days are dropped. `/homes/*` also checks an account's secret, and its town list shows the
owner's username.

**Tests:** `node server/test-accounts.mjs` (local relay on node:sqlite — Node ≥ 22.5; a dev-only `POST /acct/_clock`) and
`node server/test-accounts.mjs --url https://…` against a deployment (throw-away `zz_test_…` accounts, deleted after).
The game: `scripts/tests3d/accounts.js`, `accountsfriends.js` (two / three real pages, some closed and reopened).

**Rollback:** Cloudflare → Workers & Pages → lulu-shared-road → Deployments → the previous one → Rollback (or
`npx wrangler rollback`). The new tables stay (harmless; nothing old reads them).

## 🌍 One shared world (`world.mjs`, ci/oneserver — owner-approved 2026-11-27, steps 1 + 2)

The relay's clock in the hello / pong (`st`), a server timestamp on every passed-on state, reliable one-time events
(`r` → passed on once, acked with `ra`, kept 20 s in memory for late joiners), `GET /world/config` (the kill switches
`WORLD` — flip a flag to 0 and redeploy to turn a step off) and `GET /world/usage` (the free-plan budget: rooms tell the
Board what they received every 2,000 messages or 10 minutes; `?text=1` gives a sentence; 503 `{ resting }` when the
Durable Objects are over the free allowance). Table: `world_usage` (one row per UTC day: messages, connections, HTTP
requests; 14 days kept) — counts only, nothing about players. Message table: `MULTIPLAYER.md` › ONE SHARED WORLD.
Tests: `node server/test-world.mjs` (`--url` for a deployment) + the game's `scripts/tests3d/worldclock.js`.

**Steps 4 + 5 — claims + room memory** (`ci/oneserver-claims`, 2026-11-29; flags `claims` / `memory`): `RoomWorld` in
`world.mjs`, used by both relays. A claim (`c`) is "first one wins" for a key, in memory only, ≤ 60 s (renewable), ended
20 s after its holder leaves unless she takes it back with her page's secret. A note (`m`) is a small thing a room
remembers (≤ 256 B, ≤ 30 min), saved as ONE storage value per room (`marks`), ≤ 120 saves an hour per room; the Board
counts the saves in `world_saves` (one row per UTC day) and `/world/usage` reports them (`roomSaves`). Messages:
`MULTIPLAYER.md` › Steps 4 + 5. Tests: `node server/test-claims.mjs` (local; `--url` = flags-off checks on a
deployment; `--on <url>` = the flags-on checks against a worker run with the flags on, e.g. `wrangler dev`).

## Files

- `mp-worker.js` — Cloudflare Worker + `Room` Durable Object (Hibernation API).
- `wrangler.toml` — deploy config (`name = "lulu-shared-road"`, DO binding + migration).
- `local-relay.js` — Node dev relay, same protocol, `ws://127.0.0.1:9977`.
- `ws-fallback.js` — zero-dependency WebSocket server used if `ws` is missing.
- `test-relay.js` — protocol conformance test (`npm test`).
- `homes.mjs` — 🏘️ the property registry (shared by the worker + the local relay); `test-homes.mjs` its tests.
- `world.mjs` — 🌍 the clock, reliable events, the kill switches and the free-plan budget (both relays); `test-world.mjs`.
- `accounts.mjs` — 🪪 accounts, usernames, friends, requests, blocks, reports (worker + local relay); `test-accounts.mjs`.
- `shops.mjs` — 🏪 player-owned shops (worker + local relay); `test-shops.mjs`.
- `package.json` — deps (`ws`) + scripts.

## 👜 Limited luxury pieces (`wear.mjs`, added 2026-11-27 — owner-approved: golden rule 3, third exception)

Lulu's Road Trip 2.0 sells a few luxury clothing pieces that are LIMITED IN THE WHOLE WORLD (the owner: "limited supply
of items rather than time based"). This counter hands out their numbers ("No. 17 of 50"). Additive: new `/wear/*`
endpoints on the existing global `Board` Durable Object with ONE new table, `wear_limited` (piece, number, holder's
random player id, held / owned, hold-until, when). Nothing that existed changed shape; old clients never call it.
Coins stay on the device. Totals: `LIMITED` in `wear.mjs` (keep in step with `3d/js/features/clothes/data.js`).

| endpoint | body | answer |
|---|---|---|
| `GET /wear/stock` | — | `{ v, stock: { piece: { total, left } } }` (held numbers count as taken) |
| `POST /wear/reserve` | `{ pid, sec, p }` | `{ ok, n, total, until }` — the lowest free number held 5 min · `{ ok: false, why: soldout \| owned }` |
| `POST /wear/confirm` | `{ pid, sec, p }` | `{ ok, n, total }` (paid on her phone) · `{ ok: false, why: expired }` (her phone refunds) |
| `POST /wear/cancel` | `{ pid, sec, p }` | `{ ok }` — a held number goes back |
| `POST /wear/mine` | `{ pid, sec }` | `{ mine: [{ p, n, st, total }], stock }` — a new phone restores her numbers, never charged twice |

Only an ACCOUNT with a username (`accounts.mjs`' secret hash); one of each piece per account; per-account + per-IP
rate limits; deleting the account (`/acct/delete`) gives its pieces back. No resale or trading. Tests:
`node server/test-wear.mjs` (local) · `node server/test-wear.mjs --url https://…` (production: a throw-away hold that's
cancelled; `prodcheck.mjs` runs it).

## 🏪 Player-owned shops (`shops.mjs`, added 2026-11-27 — owner-approved: golden rule 3, fifth exception)

Lulu's Road Trip 2.0 lets a player lease or buy a storefront and stock it; **only real players buy from it** (the plan
the owner approved: `3d/docs/playershops-plan.md`). Additive: new `/shops/*` endpoints on the existing global `Board`
Durable Object with THREE new tables — `shops` (storefront id, owner's random player id, kind, town, an optional name,
since / seen / seized, 👍 count, who reported the name), `shop_stock` (≤ 24 spots a shop: good, units, price, stars),
`shop_day` (per-day counters for the caps, dropped after 2 days) — plus `shop_till` (owner → coins waiting). Nothing that
existed changed shape; old clients never call it. Coins stay on the device: a buyer pays on her phone after the server
says yes; the owner's till (85 % of the price) reaches her phone through `/shops/collect`. Every number: `CONFIG` in
`shops.mjs` (keep in step with `3d/js/features/playershops/data.js`). **Kill switch:** `world.mjs` › `WORLD.shops`
(served at `GET /world/config`): 0 → `/shops/config` answers `{ off: 1 }` and every other call 503 — games show their
shops as OPENING SOON again.

| endpoint | body | answer |
|---|---|---|
| `GET /shops/config` | — | `{ v, cfg: { cap, total, licences, ownerDayProfit, buyerPerOwner, buysPerShop, salesTax } }` · `{ off: 1 }` |
| `GET /shops/list?town=` | — | `{ list: [{ id, k, n, o, z, t }] }` — every shop in the town: kind, name, the owner's username, under renovation, 👍 |
| `GET /shops/view?id=` | — | `{ ok, shop, shelf: [{ s, g, n, p, st, so }], soldOut }` (`so`: that spot is sold out for today) |
| `POST /shops/claim` | `{ pid, sec, id, kind, edictStruck? }` | `{ ok }` · `{ ok: false, why: taken \| mine \| edict \| cap \| licence \| full, o }` |
| `POST /shops/release` | `{ pid, sec, id }` | `{ ok }` (only the owner) |
| `POST /shops/stock` | `{ pid, sec, id, shelf: [{ s, g, n, p, st }] }` | `{ ok, n }` · `{ ok: false, why: price \| bad slot }` (her kind's goods, inside the band) |
| `POST /shops/buy` | `{ pid, sec, id, slot, p, tip? }` | `{ ok, g, st, p, tip, clerk, left }` · `{ ok: false, why: yours \| unminded \| new \| price \| buys \| spent \| soldout \| gone \| closed }` |
| `POST /shops/clerk` | `{ pid, sec, id, on }` | `{ ok, c }` — hire / let go of the clerk (stage 3) |
| `POST /shops/counter` | `{ pid, sec, id, off? }` | `{ ok }` — she's at her own counter for 90 s (pinged once a minute while she's inside) |
| `POST /shops/collect` | `{ pid, sec }` | `{ ok, coins }` — the till, emptied |
| `POST /shops/hello` | `{ pid, sec }` | `{ mine, till }` (any POST also marks her seen) |
| `POST /shops/thumb` | `{ pid, sec, id }` | `{ ok }` — once a day, only after buying there |
| `POST /shops/name` / `/shops/report` | `{ pid, sec, id, name }` / `{ pid, sec, id }` | the username rules; 3 reports from different accounts → the name is reset |

**The caps (a net sink, never a coin pump; v2 = ci/shops2, the owner 2026-11-29 "less limits"):** the owner earns at most `ownerDayProfit` (750) a real day above what her
stock cost; a buyer spends at most `buyerPerOwner` (400) a day at one owner's shops and buys at most `buysPerShop` (8)
a day in one shop (two friends trading both ways at these caps lose ≈ 510 a day as a pair — tested); nobody buys from her own shop; **stage 3 — who minds the shop:** it sells only while the owner was seen in the last `mindMs` (10 min) or she has hired the clerk (`clerkShare`, 10 % of each sale the clerk makes, out of the owner's share); the owner AT her counter can be tipped 5 or 10 (`tips`; the buyer's coins, inside the buyer's 150); a buyer needs a username and an account at least `minDays` (3) old;
prices sit inside cost × 1.2–1.8; the town keeps 15 %. Midwood allows 3 shops a player, Lakewood 5, 8 in all (v1: 1 — 2 with `edictStruck` —, 3, 4); 4–6 licences per kind per
town; 36 shelf spots × 6 (v1: 24 × 4; `/shops/config` says which, and the game lists only that much). Writes: one per 600 ms per
account, 200 ms per IP. **Ghost shops:** an owner unseen for 14 days → her shops are under renovation (sell nothing) for
7 days, then gone. Deleting an account (`/acct/delete`) gives its shops back. **Requests (the free plan):** ≈ 1 per
visit, per purchase, per restock, per till collection; a town's list on the way in + every 2 minutes while in town; an
owner's hello every 5 minutes out in the world (+ ≤ 4 views of her own shops). 500 sales a day ≈ 1,500 requests ≈
1.5 % of the daily allowance.

**📦 Wholesale (ci/shops2 stage 4, under the same approved /shops exception):** `POST /shops/wsell` `{ pid, sec, id, list: [{ s 0–3, g, n ≤ 6, p, st }] }` — her boxes on offer to other shops (replaces the list; a price inside cost × `ws.min`–`ws.max` = 1.1–1.3; only her kind's goods), shown in `/shops/view` as `ws`; `POST /shops/wbuy` `{ pid, sec, id, slot, p }` — another owner whose kind sells that good buys the WHOLE box (her coins move on her phone after the yes); the town keeps 15 %; a buyer spends ≤ `ws.buyerDay` (200) a day on wholesale, a seller takes ≤ `ws.sellerDay` (200). A seller's best profit is ≈ 0.1 × cost a piece — a sink, never a pump. Stored as `shop_stock` rows at slot 100–103 (no new table); `/shops/stock` and the retail `/shops/buy` never touch them. Requests: one per offer change, one per box bought.

**Tests:** `node server/test-shops.mjs` (local relay, small caps via the dev-only `SHOPS_CFG`; a dev clock
`POST /shops/_clock` and `/shops/_made` that the worker does NOT have) · `node server/test-shops.mjs --url https://…`
(production: the read-only config + list, then a throw-away zz_test account claims a shop at a lot no town has, stocks
it, releases it, and is deleted). **Rollback:** Cloudflare → Workers & Pages → lulu-shared-road → Deployments → the
previous one → Rollback (the tables stay; nothing old reads them) — or `WORLD.shops = 0` and deploy.

## ✍️ "Describe it" (`appsai.mjs`, roadmap 63 stage 4, added 2026-12-23 — golden rule 3, the owner's word for this one use of a model)

`/appsai/*` on the Board object. A player says what app she wants; the relay asks a model to write it in Pip, checks the answer with the Grove's
own rules and a try-out that presses every button (`features/apps/tryout.js`), sends it back once if it doesn't run, and hands over a draft.

- **Signing in, with no key** (`relay-id.mjs`): the relay is its own OpenID Connect issuer. The Board makes an ES256 pair once and keeps it in its table
  `relay_id`; `GET /.well-known/openid-configuration` and `/.well-known/jwks.json` publish the public half and answer whatever the switches say. A signed
  five-minute note is traded at Anthropic for a short pass (Workload Identity Federation; the library does the trade, keeps and renews the pass).
- **To switch it on**: (1) deploy with everything 0 and look at the two addresses; (2) the owner registers the issuer (`store/OWNER_TODO.md`, field by field);
  (3) set the ids as secrets of the Worker, never in a file: `npx wrangler secret put ANTHROPIC_FEDERATION_RULE_ID` and `… ANTHROPIC_ORGANIZATION_ID`
  (`ANTHROPIC_WORKSPACE_ID` only if the rule covers more than one workspace; `ANTHROPIC_SERVICE_ACCOUNT_ID` is never needed); (4) `WORLD.appsAi: 1`
  and deploy. Without the ids `/appsai/config` says `{ off: 1 }` whatever the switch says. A build that says "something went wrong on our side" with
  `[appsai] the question was refused (set 401)` in the Worker's log: the Console's History tab has the reason. The secret `ANTHROPIC_API_KEY` works too,
  when there are no ids.
- **The address is part of the identity**: if the relay ever moves, `ISSUER` in `relay-id.mjs` and the issuer in the Console change together.
- **Switches** (`appsAi` + `appsAiAds` on since 2026-12-23, the other two 0; `appsAi: 2` = a trial: games are told it is off, the endpoints work): `appsAi` · `appsAiAds` (an ad for more builds, iPhone app) · `appsAiWebAds` (the website's) · `appsAiSsv` (an iPhone ad
  counts only on Google's own signed call to `/appsai/ad/ssv`; needs the owner's step in AdMob first).
- **The numbers** (`CONFIG`, one table): 20 builds a day an account (5 on its first day), an ad = 5 more, 4 ads a day, 40 at the very most · 20 misses a
  day (a build that comes to nothing is free, asking forever isn't) · 20 an hour an address · 6 at once · **$5 a day, $60 a month**: the worst price
  is written down BEFORE each question and corrected after, so parallel builds can't pass the line · the model's id, effort and longest answer.
- **Stored**: `appsai_use` (account id, day, counts), `appsai_money` (a day or month: billionths of a dollar, counts), `appsai_seen` (Google's transaction
  ids, two days). Not her sentence, not the app: those are in memory for 15 minutes. `appsai_money` is how to see what it costs.
- **Why the official library and not `fetch`**: it bundles for a Worker as it is; the whole script goes from about 100 to 275 KB zipped (the Free
  plan's line is 3 MB) and it brings the retry, the time-out and the error kinds. It is loaded only when somebody builds.
- **Requests a player**: one `config` and one `hello` when she opens Apps; a build is 1 + about 2 (the answer is held up to 15 s).
- **Tests**: `node server/test-relay-id.mjs` (the identity, the sign-in at a pretend Anthropic) and `node server/test-appsai.mjs` (a pretend writer; with `npm install`
  done here also the library against a pretend API). By hand:
  `APPSAI=1 APPSAI_FAKE=$PWD/server/appsai-fake.mjs node server/local-relay.js`. How good the apps are: `node scripts/appsai-eval.mjs`.

## 🌳 The Grove: apps players make (`apps.mjs`, roadmap 63 stage 3, added 2026-12-23 — golden rule 3, standing approval)

`/apps/*` on the Board object. Players send in small apps (Pip, a text; never code), a reviewer says yes to that exact version, the
others get it on their phones. The rules an app is held to are `3d/js/features/apps/groverules.js`, the same file the Workshop shows.

- **Switches** (`world.mjs`), all shipped 0: `apps` (everything) · `appsIos` (the iPhone app too) · `appsPub` (new apps may be sent in).
- **Reviewers**: by account, in `grove_staff`. `STAFF_SEED` in `apps.mjs` is empty: fill it in with exact usernames and a date (its
  comment says how a name becomes an account, once). Whom it found: `GET /apps/log` has a `seeded` line for each (a username and a role). The admin appoints and removes QA reviewers inside the game.
- **Routes**: `config list get log` (GET) · `mine text submit withdraw out keep report` · `review/queue get decide pull back` (reviewers) ·
  `review/gone stop staff pause` (the admin). Her role and news of her apps ride on `/acct/hello` (`grove`), the DEV badge on `/acct/names` (`b`).
- **Tables**: `grove_apps grove_vers grove_keeps grove_reports grove_makers grove_staff grove_log grove_meta`, made at the first call with the switch on.
- **The numbers**: `CONFIG`, one table (24 KB an app, 3 versions kept, 5 or 10 apps a maker, 2,000 in all, 50 waiting).
- **Requests a player**: none unless she opens Apps on her phone. Then one `config` an hour, one `list` per 10 minutes of looking, one `get`
  and one `keep` for each app she takes.
- **The log**: `/apps/log?after=N`, public and read-only: app ids, usernames, preset reasons, an app's name once it is approved. The workflow
  `.github/workflows/app-log.yml` pulls it every 3 hours into the branch `app-log` (`scripts/app-log.mjs`). No key; nobody waits for it.
- **Tests**: `node server/test-apps.mjs`. By hand: `APPS=1 APPS_STAFF='{"SomeName":"admin"}' node server/local-relay.js`.

## 🎙️ Voice: credentials for the helper server (`voice.mjs`, ci/voice)

Friends in a group talk straight from browser to browser; the call set-up rides as sealed reliable events (`r`), so the relay needs no change
for that and can't read it. Only when a direct connection fails does a browser ask for a short-lived credential for Cloudflare Realtime's TURN server.

- **Message** (in a party's room `LP3…` only): `{ t: "vt", pid, sec }` → `{ t: "vt", ok: 1, ice, ttl }` or `{ t: "vt", ok: 0, why }`
  (`off alone who wait day full down blind`). The Room checks that somebody else is there; the Board checks the account, the two brakes below, and asks Cloudflare.
- **Switch:** `WORLD.voiceTurn` (`world.mjs`), on since 2026-12-27. Off, or with one of the four values missing, calls simply stay direct.
- **Worker secrets** (the coordinator sets them, `npx wrangler secret put …`; never in code, logs or tests, and a request that failed is never logged):
  `TURN_KEY_ID`, `TURN_KEY_API_TOKEN` (dashboard → Realtime → TURN → Create), `CF_ANALYTICS_TOKEN` (a token with ONLY Account Analytics: Read, for this account) and
  `CF_ACCOUNT_ID` (the 32-character account id: no secret, but Cloudflare's usage question can't be asked without it).
- **Brake 1, our count** (`CONFIG`): a credential lives 30 minutes · 12 a player a day (asking again gives the same one) · counted in full when made, 0.05 GB per friend in the room
  (four times a real voice) · nobody gets one past 20 GB a day or 200 GB a month.
- **Brake 2, the real number:** Cloudflare's GraphQL analytics (`callsTurnUsageAdaptiveGroups`, `sum.egressBytes`, the whole account) for this month and today, asked at most every
  30 minutes and only while somebody asks for a credential. Same limits. No reading younger than 3 hours (refused, malformed, down) = no credentials. Over a limit: every credential
  still alive is revoked, once each (one that failed is tried again the next time somebody asks), and nobody gets one until the number is under again.
- **What is left:** the real number is looked at when somebody asks, and Cloudflare's analytics run a little behind. So a changed game could overshoot by what it can push through the
  credentials it already has before the next look or their end (30 minutes; 50–100 Mbit/s per connection ≈ 11–22 GB each). The line is at 200 of 1,000 free GB for that reason. The free
  allowance is shared with Cloudflare's SFU, which this game doesn't use. A billing notification at the lowest amount is still a good idea.
- **Kept:** `voice_days` (day, MB counted, how many) · `voice_who` (a hash per player per day with a count, deleted the next day) · `voice_real` (the last reading) · `voice_live` (the random
  user names of credentials still alive, not linked to a player; deleted when they run out).
- **See it:** `GET /voice/usage` → `{ on, month, gb, dayGb, n, monthGb, capDayGb, real: { gb, dayGb, ageMin, fresh } | null }`.
- **Tests:** `node server/test-voice.mjs` (no key, never asks Cloudflare). Local relay: `VOICE_TURN=1`, `VOICE_ICE='[…]'` / `down`, `VOICE_REAL_GB=250` / `down`, `VOICE_CFG='{…}'`.
