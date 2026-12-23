# ci/appdescribe — ✍️ "Describe it" (roadmap 63 stage 4): the hand-over

The owner, 2026-12-23: "implement ai for users to build apps … Let's do haiku 5.5 and give a nice amount of credits with the option for more uses in
exchange for ad watching". The plan was `ci-appstore-ugc.md` §9, §10, §19; these numbers replace the plan's.

## Decided
- 20 free builds a day (5 on an account's first day, so a new player can try at once and a throw-away account isn't worth making). "Change it" counts.
  A build that comes to nothing is free; after 20 of those in a day, tomorrow.
- One ad = 5 more, 4 ads a day, 40 builds a day at most. Builds from an ad don't run out at midnight. No ad while she has builds left, or when the
  day's money is nearly gone.
- The brake is money: $5 a day, $60 a month, the worst price written down before each question. 20 an hour an address, 6 at once, one an account.
- A build is a JOB on the relay (`build` → `job`, held up to 15 s), so a phone that was put away loses nothing.
- From a Kumquat 7 up: wherever the Workshop is. A username is needed.
- The Grove's `inspect` is the judge, so what is written could be sent to the Grove as it is. One exception: a changed app may keep a name it had
  ("Notes"); the Grove asks again.

## Switching it on
1. The owner's key as the Worker secret (`store/OWNER_TODO.md`). 2. Deploy with everything 0 (`/appsai/config` → `{ off: 1 }`). 3. `WORLD.appsAi: 1`, deploy, build
one app by hand, read `appsai_money`. 4. `appsAiAds: 1` for the iPhone app. 5. In the same landing: `store/RESUBMIT_18PLUS.md` › the last section, and ONE
note in `whatsnew/notes.js`:
`{ id: "describe-it", date: "…", kind: "big", emoji: "✍️", title: "Say it, and it's an app", text: "Tell your Kumquat what app you want. It writes it, you try it, you change it. Ask for a kugel timer. We did." }`

## How good are the apps
Numbers and how they were taken: the section "Measured" below. To do it again: `node scripts/appsai-eval.mjs` (its header says how; it asks nobody).

## Left for later
- `effort` was not compared (no key here): `medium` is the model's default. With the key in, try `low` on the same sentences: faster and cheaper.
- Real token counts and seconds from the real API. The seconds she waits are a guess from the tests (15 to 30).
- The Grove's Publish button should send `d.ai` along (ci/appstore-grove owns it).
- `appsAiSsv` and `webads.js` were tested with pretend networks only.
