# ci/secrets — what she finds in people's houses, and the trails (plan)

Roadmap 71 (e) + (f). The owner, 2026-12-20: "the player can maybe even find illegal things in people's houses and can
choose what to do with that information" · "I'd make the illegal things to be found darker with occasional trails that
could lead to big finds if a player is dedicated enough". New feature `features/secrets/` → `ctx.secrets`, switch
`data.js › SWITCH` (`?secrets=0|1`). The houses themselves are `ci/insides`' (`features/homes/`); everything I put in a
house goes through their placement service on `ctx.homes`.

Tone: dark in what it IS, cartoon in how it is DRAWN. No violence, no bodies, nothing sexual, no child in a secret, the
substances are buzz's made-up ones and she never makes or sells them, no real technique (invented gadgets with silly
names), nothing holy anywhere near it, no real people / organisations / politics, Dina's mode none of it. Every criminal
is a neighbour with a line and a reason.

## 1. The finds (`data.js › FINDS`)

| id | what it is | which houses | how she notices it (the tell) | her line when she understands |
|---|---|---|---|---|
| `fence` | the back room of stolen goods being sold on: Kumquats still in the plastic, a stack of car stereos, price tags in marker | starter, twofamily, classic | one door SHUT when the others stand open | "Twelve Kumquats. Still in the plastic. Nobody needs twelve Kumquats." |
| `press` | the Dubbel-O-Matic: a hand-cranked cartoon press, green sheets on a drying line, a paper cutter | basement, twofamily | a light + a hum under the floor; a rug that doesn't lie flat → a hatch | "That's not a printer. That's… twenties. Wet twenties." |
| `ledger` | a loan shark's ledger: the NEIGHBOURS' names (real household names from this street), what they owe, a red pen | any but newbuild | a desk drawer with a padlock in a house with no other lock | "The Feldmans. The Rosens. Half the block owes this house." |
| `lab` | a basement of bubbling Zoom (buzz's made-up pill): a cotton-candy drum that spits purple pills, a label maker | basement only — **18+** (`ctx.adult` + buzz on) | a purple glow under the basement door, the smell line at the door | "Purple. Humming. That's Zoom. They MAKE it here." |
| `blackmail` | a file box: photos of grown-ups doing small wrong things (Inspector Pinchas taking an envelope…), typed letters | newbuild, classic, bubbe | a filing cabinet that's locked in a house that locks nothing | "Pictures. Of people. With dates. Somebody's getting letters." |
| `payroll` | the envelope trail: envelopes marked INSP. P · OFC. K · 2B, a calendar of Tuesdays | newbuild, bubbe, classic | a look-closer ✋ on a shoe box that's too heavy | "Envelopes. For an inspector, a cop… and a judge." |
| `crates` | crates stencilled JFK with no customs stamp: "NOT CHEESE", "FRAGILE: VERY", straw | twofamily, classic | crates under a blanket in the hall, the blanket not quite long enough | "Crates from JFK. No stamp. That's not cheese." |

**Rarity.** A door has a find when `h01(doorId + month) < 0.045` (≈ 1 door in 22) AND its house type fits AND it isn't
Lulu's family's / a player's home / a landmark's. Seeded from the door id + the world calendar month: the same on every
visit and for a friend, and the town's secrets turn over each month. A find she has SEEN stays in her notes for good.

**How it's found (golden rule 12).** Never listed, never a marker. The tell is a THING she can see (the shut door, the
lump in the rug, the light, the padlock); its ✋ appears only within ~1.6 m ("Something's off about this rug"). Holding
✋ looks (a short ring) → the reveal: the camera frames her + the thing, the thing opens / lifts / lights, her line in
her own bubble. Near it, the household's KEEPER (an adult of the cast) changes: drifts toward her, the "?" fills ×2, a
line ("That's the linen closet. Nothing in there."); as a guest she's steered away ("Bathroom's the OTHER way"). A find
seen while sneaking in is marked `sneaked` (it matters for reporting).

## 2. The choice (`choices.js`) — at the door (knock menu row) or from her 📱 notes

| choice | what happens | the world remembers |
|---|---|---|
| Say nothing | nothing; it stays in her notes | — |
| Tell them she knows | the keeper at the door, a line with a reason; ONE favour from that household, ever: next time she's chased within the town, they hide her once (`law.clearHeat`) — never coins | react: that person `knows` her, crooked +1 with the block |
| Report it | 📱 a row "Call the precinct"; next played day a RAID at that door she can watch from the street (cop cars, boxes carried out, the family on the porch); friends near see it | precinct trusted +1, the household furious; **sneaked in → "How did YOU see it?"**: law's own BURGLARY charge + court |
| Tip the reporter | Yenta Kvetchman runs it in the 🥯 group chat (react's `CHAT_EXTRA`); `emit("secrets:tip")` + `ctx.secrets.tips()` = roadmap 67's hook | the block knows; the household wary of everyone |
| The DA | a DA-side lawyer (careers): it's her case — service points, a line from the DA; anyone else: the courthouse clerk's row "I have something for the DA" (careers' clerk hook, a label) → the household is charged next day | City Hall trusted +1 |
| The Shpilkis family | in the family: the Don "takes care of it" (the household pays the family now) + the Don's favour; outside: the Don remembers her name | feared +1, crooked +1 |
| Take a cut | she's in: a small cut each real week she comes by (inside crime's caps; ≤ 60 a real week from all secrets), RISK +1 a cut; at risk 3 the raid comes with HER name on it (accessory charge) | crooked +1 each time |

No pop-ups: the choice is a person's menu (the door) or rows in 📱. Rule 13: the door asks what she came for; secrets
add one labelled row.

## 3. Trails (`trails.js`, data) — three complete, more can be added as rows

A trail is a list of STEPS; a step is a place + what she finds + what it points to. A trail begins only at a find marked
`thread` (≈ 1 find in 4, seeded). Each step: unlocks the next REAL day at the earliest (`wait: 1`), some only on a
weekday / at night; guarded steps use view cones (a guard + the "?" meter, impound's way); if she was SEEN at a step or
TOLD the household, the next link is WARNED (a guard on, or the thing moved: one more day). Her 📱 notes say what she
knows in her own words ("A delivery slip: Unit 14, a storage place on Coney Island Ave."), never a pin.

**A · Who really owns the loan shark** (`ledger`) — 1. the ledger's last page: "M.B. — Tuesdays — the back of the
pickle shop" → 2. a Midwood shopfront's back door, Tuesday nights: the cash bag's tag "UNIT 14" → 3. the storage unit
(a night watchman, a cone): a key on City Hall letterhead → 4. an office at City Hall after hours (the Deputy
Commissioner of Parking Meters — fictional): **BIG FIND** — the whole loan book belongs to the man who writes the
tickets. Prize: "The Red Pen" trophy.

**B · The vault the money goes to** (`press`) — 1. a phone number written on a drying sheet → 2. a shopfront that
answers it (the wrong-number line at its counter; at night its back door) — a shipping label "T4½ CARGO" → 3. JFK's
cargo shed (guards, a camera cone): a vault code on a lunch bag → 4. **BIG FIND** — the vault under the cargo shed:
pallets of Dubbel-O-Matic money. Prize: "A framed wet twenty".

**C · The ring behind a quiet block** (`fence` / `crates`) — 1. a delivery slip → 2. ANOTHER HOUSE on a quiet block
(seeded door; its own crates find) → 3. a storage unit (the same place as A, another unit) → 4. JFK's cargo shed
(another bay) → **BIG FIND** — every garage on that quiet block opens into the next: one ring. Prize: "The Golden
Blanket".

**The big find** is a one-time staged scene and a one-time prize (decor's EARNED shelf / wall piece, golden rule 5:
once per trail, never repeatable) + the big choice: the raid of the year (law; the Bureau of Beeps if she took cuts) ·
the front page (the reporter) · the family's biggest favour (careers' Shpilkis) · her own cut (once, ≤ 250) and a new
enemy (react: a cast person furious; underworld's road-ragers find her more). A finished trail stays finished (her
save). Friends: every step is seeded from the trail's start door + month, so two friends who both found it find the
same places; a raid is one `ctx.mp.event` (friends near see the cop cars).

## 4. Numbers + caps
≈ 1 door in 22 has a find (month-seeded) · 1 find in 4 is a thread · ≤ 1 raid a played day · a favour once per
household ever · cuts ≤ 60 coins a real week from every secret together, risk grows by one a cut · a trail step ≥ 1
real day after the last · big-find prize once per trail · nothing on Shabbos / Yom Tov (the step waits), abroad, in a
party activity, in Dina's mode; the lab + anything with substances behind `ctx.adult`.

## 5. What other players see
The props in the house (seeded: the same house, the same find); the raid at the door (one event); her bubble lines as
puppet bubbles near her. Her notes, choices and prizes are her own.

## 6. Tests
`secretsrules` (pure, Node): rarity over 20,000 doors (≈ 4.5 %), type fits, the lab only in a basement + only 18+,
nothing in a kids' room, every find has a tell + a line + choices, no row pays repeatable coins, the cut cap over a
simulated year, every trail ends in a big find with a prize used once, hard-line greps (no holy words, no real places
/ techniques). `secrets` (browser): force a find through `ctx.secrets.debug.force(doorId, kind)`, walk into the house,
the tell, the reveal + her line, each choice's effect (law charge, react deed, chat line), the notes row. `secrets2`:
a trail's out-of-house steps forced one by one, the guard, the big find, the prize once. Plus `homes`, `react`,
`law`, `careersreporter`, `core,platform`, and `homeperf`, `nolag`, `doors`, `hudfit`, `hudworst`, `calm` before
switching it on.

## 7. Landings
1. Data + rules + notes + the choices off-house (the door menu row, 📱) — switch OFF.
2. In-house finds through `ctx.homes`' placement service (once `ci/insides` lands it) — the staging.
3. Trails' out-of-house steps + the big finds. Switch ON after the screenshots pass.

## 8. Golden rule 14 + rule 5 › Corruption may pay (the owner, 2026-12-20) — what changed
- **No invisible gates.** The family and the DA are offered to anyone (the Don listens to a stranger and remembers her;
  the clerk takes a good story). Reporting is always there; when a raid is already set for today, Officer Pomerantz says
  "tomorrow, first thing". A trail's place ALWAYS stands: too soon, the hook is empty ("Nothing yet. Whoever comes here
  hasn't been by"); a night step by day has someone at the door, standing still with a wider view — she can try, and
  be seen. The cut's weekly limit is said by the keeper ("That's all there is this week" / "Business is slow").
- **The cut is a gamble, not a faucet:** 8–14 a week from a household (≤ 60 a real week from all of them); each cut is a
  seeded roll that her name gets onto an envelope (12 % → 62 %, growing with every cut from that house); then the raid
  carries her name (ACCESSORY TO A RACKET (CARTOON)) and the court takes back 2 × everything she took from it. The long
  run (`secretsrules`): cutting a household until caught averages about −37 coins, the worst −130.
- **Rob the stash:** after the reveal, a fence's cash box, the loan shark's own grey cash box (never anything that reads as a charity box), the fattest envelope — 30–60
  coins ONCE per find; seen doing it → "HEY! That's OUR —" and ROBBING A ROBBER (CARTOON) on file; the ring remembers
  either way (a grudge driver, the household).
- Unchanged: the hard lines; the big find's prize and its cut once per trail.

## 9. Two more ends (2026-12-20, the coordinator's yes)
- **D · Who's selling next year's phone** (`fence`): the boxed Kumquats → a shop's back step (half a badge, a gate code) →
  storage unit 9 (crates of phones that don't exist yet) → Kumquat Park's lab back door at night (`ctx.campus.lab.spot()`
  only; Rafi from the gate) → BIG: the leak is inside the lab. Prize: a framed half of a LAB badge.
- **A · the loan shark** now ends in Shtark Holdings' office, third floor of the Kugelman Building
  (`ctx.corp.addFind`): the boss's filing drawer is there while the trail is at that step; the night cleaner decides it.
  No corporate feature → City Hall's room 3-B as before.
