# ci/appdescribe — ✍️ "Describe it" (roadmap 63 stage 4): the hand-over

The owner, 2026-12-23: "implement ai for users to build apps … Let's do haiku 5.5 and give a nice amount of credits with the option for more uses in
exchange for ad watching". The plan was `ci-appstore-ugc.md` §9, §10, §19; these numbers replace the plan's.

## Decided
- 20 free builds a day, also on an account's first day (the coordinator, 2026-12-23). "Change it" counts.
- No key: the relay signs in as itself (Workload Identity Federation; the owner: connect it without handling a key). `server/relay-id.mjs`.
  A build that comes to nothing is free; after 20 of those in a day, tomorrow.
- One ad = 5 more, 4 ads a day, 40 builds a day at most. Builds from an ad don't run out at midnight. No ad while she has builds left, or when the
  day's money is nearly gone.
- The brake is money: $5 a day, $60 a month, the worst price written down before each question. 20 an hour an address, 6 at once, one an account.
- A build is a JOB on the relay (`build` → `job`, held up to 15 s), so a phone that was put away loses nothing.
- From a Kumquat 7 up: wherever the Workshop is. A username is needed.
- The Grove's `inspect` is the judge, so what is written could be sent to the Grove as it is. One exception: a changed app may keep a name it had
  ("Notes"); the Grove asks again.

## Switching it on
1. Deploy with everything 0: the two `/.well-known/` addresses answer, `/appsai/config` → `{ off: 1 }`. 2. The owner registers the issuer: **the steps, field by
field with the values to paste, are in `store/OWNER_TODO.md` › "Describe it"** (one copy, so it can't drift). 3. The two ids as Worker secrets (`server/README.md`), `WORLD.appsAi: 1`, deploy, build
one app by hand, read `appsai_money`. 4. `appsAiAds: 1` for the iPhone app. 5. In the same landing: `store/RESUBMIT_18PLUS.md` › the last section, and ONE
note in `whatsnew/notes.js`:
`{ id: "describe-it", date: "…", kind: "big", emoji: "✍️", title: "Say it, and it's an app", text: "Tell your Kumquat what app you want. It writes it, you try it, you change it. Ask for a kugel timer. We did." }`

## How good are the apps
Numbers and how they were taken: the section "Measured" below. To do it again: `node scripts/appsai-eval.mjs` (its header says how; it asks nobody).

## Measured (2026-12-23)
Taken with the named model started as a helper of the building session, told to read the sheet and the sentences from files and to write each app with
one write and no testing: 3 alone, the rest 4 to 8 sentences one after the other in one conversation (the real thing asks each alone), with that
session's own frame around it. The relay's `judge` did the judging. In round 2 one helper wrote four apps under each other's numbers: put right by hand.

| | sentences | rightly "can't" | wanted an app | ran at the first go | after the repair | never |
|---|---|---|---|---|---|---|
| Round 1 (set a) | 47 (+1 stopped by the filter) | 3 | 44 | 38 (86%) | 43 (98%) | 1: Russian letters |
| Round 2 (set b, fresh, better sheet) | 48 | 4 | 44 | 42 (95%) | 42 (95%) | 2: a four-in-a-row too slow, a wallet that said nothing |
| Round 3 (set c, the weak spots, better sheet) | 8 | 0 | 8 | 7 | 8 | 0 |
| All | 103 | 7 | 96 | 87 (91%) | 93 (97%) | 3 |

"Runs" = it parses, passes the filter and the limits, opens, and every button the try-out reached was pressed without a trip. Whether it does what was
ASKED was looked at by eye for 17 of them on the phone (games, lists, a quiz, a mood chart, Hebrew, boards): all 17 did.
**Tokens** (from the helpers' own usage): an answer 3,400 out on average with the thinking (95 answers), a repair 2,060; the sheet about 10,000 to
10,500 in. **Price from those**: $0.0018 when the sheet is still in the cache, $0.003 when it isn't, about $0.00015 more on average for repairs.
So $5 a day is about 1,600 to 2,500 apps. **Time**: 10 to 21 seconds an app.

## Left for later
- The sign-in was tested against a pretend Anthropic only, in node and in Cloudflare's own runtime on this machine (`wrangler dev`); never against the real one.
- `effort` was not compared (no access here): `medium` is the model's default. Once it is on, try `low` on the same sentences: faster and cheaper.
- Real token counts and seconds from the real API. The seconds she waits are a guess from the tests (15 to 30).
- The Grove's Publish button should send `d.ai` along (ci/appstore-grove owns it).
- `appsAiSsv` and `webads.js` were tested with pretend networks only.
