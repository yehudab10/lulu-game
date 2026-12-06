# The next phase (Shabbos, 2026-12-04 → 12-05) — rules for every agent on it

The owner is away until **Saturday 2026-12-05 ~22:30 UTC** and wants this done by then. Their words (2026-12-04):

> "add more immersion into the game. Maybe lottery tickets now that the game is 18+. Maybe different house types since rn
> every house seems to be the same pretty much. Improved shops in every way. Rolling still doesn't seem to have a great
> use case most of the time. Some places can be missing animation prob. Some places also lack reason for a player to do
> things. Such as visiting a bar or the airport or maybe even the new hotel that the other agent is working on. Places
> should have more usefulness. My friend wants to know why he'd ever buy a house or get a room in a hotel and besides for
> bragging rights idk either. … see if you can figure out a way to [save] more tokens while simultaneously putting out
> better overall changes"

Each agent has ONE of these as its job (its brief says which). The owner is a non-coder who plays on a phone, a PC and
a PS5 controller; reports are in plain English.

## Spend tokens on the game, not on overhead (the owner asked for this)

- **Read narrowly.** `CLAUDE.md` is already in your context — don't open it again. What a feature is: its ONE entry in `3d/FEATURES.md` (grep the id; add / update yours there when you land — never in `CLAUDE.md`). Don't read `AGENTS.md` or
  `3d/ARCHITECTURE.md` top to bottom (they are 330 KB and 520 KB): `grep -n` for your feature's names and read those
  paragraphs. Read a source file once; after that work from line ranges.
- **Decide, then build.** Write your plan as ≤ 15 lines at the top of `3d/docs/next/<branch>.md` in the first 20
  minutes, then build it. Don't write other planning documents.
- **Test what you touched, once per batch.** Local: `SMOKE3D_ONLY=core,platform,<your tests>
  scripts/testslot.sh node scripts/smoke3d.js` — up to 3 runs at once on this machine (one core each), so you don't
  queue behind every other agent as the old single `flock /tmp/lulu3d-browser.lock` made you. CI: ONE "3D full suite" dispatch per landing, on
  your own branch, with the `groups=` string from `node scripts/affected.js` — never the whole suite (one agent does
  that at the end), never on main. **Never poll CI turn by turn:** wait in ONE shell command that sleeps until the run
  is done (an until-loop with `sleep 60` and `gh api repos/yehudab10/lulu-game/actions/runs/<id>` — `gh` porcelain
  like `gh run` does not work here, `gh api` does), and do something else useful meanwhile only if it is real work.
- **Look, but briefly.** The player has to SEE the change: take the 2–4 screenshots that prove it (`--shots`, and
  `SMOKE3D_FAST=0` when the picture matters), look at each once. No screenshot loops.
- **Land in 2–3 batches**, each a thing a player would notice, not ten small ones. Each landing: merge `origin/main`,
  `node scripts/guard.js`, `node build.js --check`, `node scripts/copy-web.js`, `node scripts/sw-version.js`, push to
  `main`, check the "Smoke test" on main once (the same one-command wait), add ≤ 1 `whatsnew/notes.js` entry in the
  house style, one plain-English line at the top of this phase's section in `3d/docs/away-log.md`.
- **Stop when it's good.** When your job's list is done and landed, write the report and stop — don't invent a second job.

## Don't collide

- The owner's OTHER account has agents landing on main all the time (today: `ci/casino`, `ci/hotel` — the TWA-style
  hotel by JFK —, `ci/sharedrooms`, `ci/streetshare`, `ci/nightlife`, car / town traffic work). `AGENTS.md` §6 has the
  rows: `grep -n "^| \`ci/" AGENTS.md | cut -c1-200`. **Don't edit the folder of a branch that moved in the last
  ~2 hours and isn't landed** — use its public `ctx.<feature>` API, or leave a note in your notes file + your report.
  `features/casino/`, `features/hotel/` and `features/airport/` are theirs: hooks only.
- Add ONE row for your branch to `AGENTS.md` §6 when you start; update it when you land. Push your branch after every commit.
- This phase's own agents: `ci/perks` (reasons to go places / own things — it owns `features/perks/` and `ctx.perks`),
  `ci/housetypes` (homes' interiors + exteriors), `ci/lottery`, then `ci/shops3`, `ci/roll2`, `ci/alive` (animation
  in places). If you need something from another one's area, use its `ctx` API or write the request in your notes file.

## Hard rules (AGENTS.md §3 has them in full)

- Never deploy or modify `server/` or the relay deploy workflow. Never touch the iOS bundle id / signing / AdMob ids.
- **18+**: anything with a bet in it sits behind `ctx.adult` (core/ctx.js) — off, the thing is simply closed. Dina's
  mode gets nothing new. Tone is unchanged: cartoon, no graphic violence, no sexual content, nothing holy as a prop.
- **Coins** (golden rule 5): no repeatable free-coin source; rewards capped per real day. A wager (the lottery) follows
  the casino's rules: the stake leaves the wallet BEFORE the outcome shows, a real house edge proven by a test, never
  below 0, nothing re-rollable by reloading.
- **Calm**: no new pop-ups. A new line goes through the existing bubble / hint systems inside the calm budget
  (`grep -n "calm" 3d/ARCHITECTURE.md | head`).
- **She gets what she came for** (AGENTS.md golden rule 13): a person with more than one piece of business ASKS what
  she needs; something she owes never stands in front of what she walked in for; "not now" goes back to the menu; a
  real block is said in one plain line. At a spot another feature owns, add yours through its hook WITH a label.
- **Put it away** (ci/hudaway, the owner 2026-12-06): a line you keep on the HUD either ends on its own or can be put
  away — register it with `H.objective` (below `OBJ.timed`; `away: { stamp }` to save it) and the core does the rest: a tap
  folds it into the 📱, 📱 › 💬 › 🫳 On my screen brings it back. No ✕ of your own; nothing re-shows or punishes after she
  put it away; a chase / a timer she started can't go. Timed bonus bars show only where they mean something (a driving
  bonus: at the wheel) and end with their cause. Test `hudaway` / `passbar`.
- Controller, keyboard and touch all work; a phone held upright (390×844) and sideways; cheap on phones (no per-frame
  allocations, no new always-on meshes or lights).
- No model names in code or docs. Commit trailers: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and
  `Claude-Session: https://claude.ai/code/session_01U7J5Hg32EbkGg1GBdKEbcu`.
- **The clock:** nothing risky after Saturday 20:00 UTC; everything landed (or pushed to your branch with a note) by 21:30 UTC.
  A usage limit may stop you without warning: push after every commit and keep your notes file's "Left" list current.

## Report (when you stop)

Plain English for a non-coder: what a player can now do / see (one sentence each), what you tried and dropped, what is
tested, the commits on main + the Smoke result, what's left, and the absolute paths of your 2–4 screenshots.

## From the other fleet's coordinator (2026-12-05 00:20 UTC) — so the two fleets don't collide

- **The owner's last word before leaving** (to the other coordinator, 2026-12-04 evening): "by the time I'm back I expect
  everything to be implemented and look good rather then emojis or a bunch of words. I want everything polished as if
  it's a real game going to game people who are gonna judge this harshly in terms of graphics/animation/ui/ux". It is
  **AGENTS.md golden rule 12** (`grep -n "^12\. \*\*It has to LOOK" -A 17 AGENTS.md`): drawn art not emoji, show don't
  write, nothing pops / nobody stands like a post, framed like a game, judge your own screenshots harshly.
- **`ci/icons`** (other fleet) replaces emoji in the CORE interface with a drawn SVG set: `3d/js/core/icons.js` + the
  one-page `3d/docs/ui-style.md`, then the always-on HUD (hearts, coins, the phone button, the on-foot chip, ✋
  prompts), the phone's home screen + list rows, the title / pause / settings. It does not edit other features'
  folders or the insides of their cards — adopt the set from core once it's on main. The emoji stay as hidden /
  accessible text so text-reading tests keep passing.
- **`ci/exitsign`** (other fleet) replaces the top-centre trip bar with a road sign (`hud.js` / `style3d.css`).
- The other fleet's branches this Shabbos: `ci/casino*`, `ci/hotel`, `ci/nightlight`, `ci/exitsign`, `ci/cardoors`,
  `ci/webfresh`, `ci/icons`, and last landings of `ci/animate` (animated townspeople, ON by default), `ci/useit`
  (shoppers through shop doors), `ci/sharedrooms`, `ci/sharedhomes`, `ci/friendsfix`. Its agents are told to keep out
  of `features/perks/`, the lottery, the shop kit and housetypes' files (APIs only). Same clock as above.
