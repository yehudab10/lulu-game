# ci/careers — roadmap 64: 💼 become anyone (careers and roles, GTA-level freedom)

**Status: APPROVED 2026-12-07** — the owner: "Yes approve all 19" (every decision in §17 as recommended, the server
work of stages 4–5 and decision 19 included). Building stage 1 → 6, each behind its own switch, OFF until green and looked at. Every number
below is a first number for `features/careers/data.js`; the builder may tune them inside the caps, never past them.

> The owner, 2026-12-07: "It's in regards to the status a person brings tho I do believe that we have an agent already
> building upon that somewhat so they will need to collaborate with each other. I want more gta level style freedom.
> People should have tons of agency — eventually being able to become mayor. Or an advisor. Or a mafia gangster. A
> lawyer. A clerk. A cop. A judge. A nurse. A cult leader? A terrorist? A farmer? Multiple things. This would need to be
> built first as a roadmap and with the details already baked in and then it would get to building. Bonus points if we
> can incorporate the phone apps builder thing into it so devs can make their apps more immersive and useful potentially."

**Agreed with the owner before planning:** **no terrorist role**, and no terrorism, bombs or attacks on civilians in any
form or under any other name (the game's own rule: no conflict or security-threat content, `3d/docs/next/ISRAEL.md`;
App Store rules; real-world harm). The "cult leader" is a **clearly secular parody** only: a self-help seminar /
pyramid-scheme "movement" that never touches Judaism or any faith, nothing holy, no clergy look. The mafia stays
cartoon, built on the underworld that exists.

## 1. The plan in 15 lines

1. ONE career model for every role (`features/careers/` → `ctx.careers`): a role is a DATA row (where, ways in, ranks,
   what a shift is, pay, how she leaves, what she may do to NPCs and to players). No role is a one-off.
2. Ways in are the same six for every role: **apply** at a desk that asks · **an exam** (a short minigame: the bar exam,
   the academy, the triage test, the civil-service stamp test) · **connections** (power's rung, a react favour, purpose's
   reference letter) · **an election** · **rising through deeds** (the Fixer's jobs → the family) · **buying in** (land, a room).
3. A SHIFT is 6–12 minutes of real activity on systems that exist (cops' chases + the street's crime, the ER bedside,
   City Hall's windows, Courtroom 2B, the underworld's jobs, the market). Clock in where the role lives, clock out any
   time. Nobody is ever scheduled: no chores, no penalty for not working.
4. Ranks (4–5 a role) come from shifts done well + real days in the rank; each rank OPENS something (a power, a place,
   a person's line), not a bigger number.
5. Pay goes through earn's per-real-day ledger: ≤ 2 shifts a role a real day, **≤ 500 coins a real day from ALL careers
   together** (golden rule 5). **Nothing done to another player ever pays coins.**
6. Up to 3 roles at once, only one of them a public office (mayor / judge), a short conflicts table.
7. Status is NOT a new number: it is power's rung + react's five facts + purpose's look, read live. Careers adds an
   "office" part to power's standing (≤ 15) and deeds to react. Agreed names with purpose: §5.
8. Roles: cop · lawyer (defence or the DA) · judge · nurse (+ the ambulance) · clerk · advisor · mayor · the mafia ·
   the guru (secular parody, 18+) · farmer · reporter (new: the check on player power). The NPC mayors, Captain
   Ostrow, Judge Pfeffer and Judge Kessler stay exactly as they are; player roles stand beside them.
9. Players vs players: heavy things (an arrest, a prosecution, a verdict) happen only to a player who switched
   **⚖️ Player law** on, only for something THE GAME saw her do, and always run on HER OWN device under the game's own
   rules. Offline players are never touched. Five fairness rules (§8).
10. The player mayor: ONE real mayor per town for the whole world, chosen in a real election every 2 real weeks (the
    relay; the owner's word). Players' votes + the town's NPC voters, half each. Powers = silly local decrees that land
    on everyone equally, inside bands. Two-term limit, scandals, recall.
11. Apps (the bonus): a "Your work" permission group, `job.*` rows and `world.market`, so makers build the case book,
    the campaign app, the dispatch screen, the market prices. Read-only; no action of their own (they use `map.ping`).
12. Gates: Dina's mode none; `ctx.adult` for the guru + the mafia's card game; US only (abroad a role just pauses);
    no shift starts on Shabbos / Yom Tov; old saves start with no role; all of it over the air.
13. Server: elections + office holders + reports + the official titles need `server/civic.mjs` (stages 4–5). Stages
    1–3 are client only.
14. Six stages, each something a player notices: (1) get a job: cop + nurse · (2) the courthouse + City Hall: lawyer,
    judge, clerk · (3) the other side of town: mafia, farmer, guru · (4) the town hall: advisor, reporter, the election
    · (5) player law · (6) families + turf.
15. 19 numbered decisions for the owner at the end (§17), my pick first on each.

## 2. What a player sees (the test of the plan)

**A week, lawful.** Lulu reads the HELP WANTED board outside the Midwood precinct: "NOW HIRING — must own shoes". At
the desk Officer Pomerantz ASKS what she needs (rule 13) → "Join the force" → the academy is three minutes on the rest
area's parking course: a foot obstacle run (roll, vault, the jump), a radio-codes quiz ("10-4 means…? a) yes b) a
bagel order"), and parking a cruiser. She passes. A uniform in her closet, 💼 Work in her 📱. Her first shift is a
ride-along with Officer Knish: a porch pirate on East 15th (crime's street crime, now hers to stop), a radar hour on
Ocean Parkway (law's trap, from the other side: ticket an NPC speeder, he argues), a lost kid back to his door. 142
coins, 3 service points. Two weeks of evenings later she's a Sergeant; Sol pours her coffee "for the badge". She
studies for the bar on the side, passes on the second try, and defends Mr. Pincus over his bench in Courtroom 2B.

**A week, crooked.** Lulu has done the Fixer's packages for a month. The payphone rings: "Someone wants to meet you.
The back of the Thirsty Scholar. Wear something nice." Don Zalman "the Herring" Shpilkis, a small man with a huge
napkin, makes her an associate. She collects "insurance" from three NPC shops a day (a cop can see her), runs a hot
truck of cholent pots to Velvel's, and climbs to Capo with a crew of NPC goons. The Bureau of Beeps' van appears on her
block (phone store stage 3 reads the same record). She's also a Sergeant. Internal Affairs gets curious.

**A month, to mayor.** Lulu is A Macher (power rung 3), a clerk at Borough Hall, and an advisor to Mayor Marxdani,
whose speeches she now writes. On the 1st of the next term she files Form C-1 ("in triplicate") with 1,000 coins and 50
signatures from Midwood's households. Her drawn poster goes up on the town's poster walls (everyone online sees it).
She holds a rally on Avenue J, wins the debate in the council chamber with three good picks, gets Sol's endorsement and
loses Big Schlomo's. Election night: 41 % of players' votes, 55 % of the NPC voters: Mayor Lulu. Her first decree:
Free Parking Fridays. Marxdani demands a recount from a pickle stand. The Shmooze's reporter (another player) writes
"MAYOR'S FIRST WEEK: PARKING FREE, PIGEONS FURIOUS".

## 3. Rules every role follows

- **Golden rule 5.** Pay through earn's ledger: a kind `career` on `features/earn`'s per-real-day ledger, cap
  `CAREER_DAY` = 500 across all roles; per role ≤ 2 shifts a real day. Rackets, farm sales and the mayor's stipend
  count in the same cap. Sinks (exam fees, filing fees, seeds, uniforms) are never refunded. Nothing done to, for or
  against another player pays coins. A loop test (§15) runs 20,000 random career actions: coins never rise past the cap.
- **No chores.** Nothing is scheduled. Not working costs nothing but the pay. A rank never drops from not playing.
- **She gets what she came for (rule 13).** Every desk ASKS; a role's business is one labelled row among the place's
  others; "Not now" goes back to the menu; a real block is one plain line ("You've got a warrant, sweetie. Cops don't.").
- **Calm budget.** No pop-ups. A call is a bubble, a 💬 row, or the person walking up. A shift's line on the HUD is an
  `H.objective` (put-away-able; a call she accepted with a timer can't go, as now).
- **Golden rule 12.** Uniforms are real clothes pieces; the exams are drawn minigames, not quizzes in a grey box; every
  rank-up is a small scene (a pin on her lapel, a handshake, the photo for the wall) — not a toast.
- **Words.** Interface text by `3d/docs/words.md`; characters keep their voice. **No free text between players** in any
  role: speeches, debates, verdicts, reporters' stories are PICKED lines. Names (a family, a farm, the welcome sign)
  go through `accounts/rules.js › checkText`.
- **No real-world politics** in elections: no real parties, slogans, issues or people; every policy is a silly LOCAL
  one (parking, pigeons, kugel). Nothing religious is a policy, a racket, a seminar topic, a reward or a prop.

## 4. The career model (ONE engine)

### 4.1 A role is a data row (`features/careers/roles/<id>.js`, collected in `roles/index.js`)

```js
{ id: "cop", name: "Police officer", icon: "badge",           // a drawn icon in core/icons.js
  home: ["mw:precinct", "lw:precinct", "hw:trooper"],          // where she clocks in (places / town spot ids)
  region: ["us"], adult: false,                                // ctx.region / ctx.adult gates; Dina's mode: never
  ways: ["apply", "exam"],                                     // §4.2
  need: { warrant: false, notorietyMax: 2, convictedDays: 7 }, // checked at the desk, said in one line if not met
  exam: "academy",                                             // features/careers/exams/academy.js
  ranks: [ { name: "Probie", sp: 0 }, { name: "Officer", sp: 12, opens: [...] }, ... ],
  shift: { mins: [6, 10], calls: "cop" },                      // the call table in roles/cop.js
  pay: [[90, 120], [120, 160], [150, 200], [180, 240], [220, 280]],   // coins a shift by rank (inside CAREER_DAY)
  uniform: ["copTop", "copCap"],                               // clothes pieces, style "uniform"
  strikes: { onShiftCrime: 1, convicted: 2, envelopeFound: 3 },
  conflicts: [],                                               // §4.6
  players: { look: true, light: ["help", "warn"], heavy: ["arrest"] } }   // §8: what she may do to players, by class
```

Adding a role later = one file + its exam + its call table + a test. The engine never names a role.

### 4.2 Ways in (the same six)

| way | how it plays | used by |
|---|---|---|
| **Apply** | the role's desk ASKS (rule 13): "Join the force" / "Apply for a job" beside the place's other rows; requirements said in one line each; passing = the uniform in her closet + 💼 Work | every role |
| **Exam** | a 2–4 minute drawn minigame at a real place, a fee (a sink), one retry a real day, a pass mark; passing is kept forever (the bar card / the licence in 📱 › 💼) | cop (academy), lawyer (bar), nurse (triage), clerk (civil service), judge (the bench test) |
| **Connections** | skip a requirement or a wait: power rung ≥ N, a react favour called in (`ctx.react` favours of kind `open`), purpose's reference letter (`ctx.purpose.reference()`), a role she already holds | advisor (needs one), clerk / nurse (a reference skips the wait), judge (a mayor's nomination) |
| **Election** | filing → campaign → the vote → the term (§6.7) | mayor |
| **Rising by deeds** | the existing jobs count: the Fixer's packages / wheelman / tail jobs → the family's call | mafia |
| **Buying in** | land at the realtor / a room at the TKA Hotel's conference floor (through their hooks) | farmer, guru |

### 4.3 Ranks

- Service points (SP) a shift: done well 3 · okay 2 · walked off 1. The shift's own score decides "well".
- Thresholds (all roles): rank 2 at 12 SP · rank 3 at 36 + its rank event · rank 4 at 80 + 7 real days in rank 3 ·
  rank 5 at 150 + 14 real days in rank 4 + a connection (power rung ≥ 3 OR a react favour). With ≤ 2 shifts a role a
  real day, the top takes ≥ ~25 real days: a long arc, never a grind in one sitting.
- A rank event is one short scene in the place (the pin on her lapel, the partners' dinner, Ima's phone call "my
  daughter the SERGEANT"), a scrapbook sticker and a `ctx.earn.first` (≤ once, the small-firsts cap).
- Each rank OPENS something (§6 lists them). Ranks never decay from absence.

### 4.4 A shift

1. Clock in at the role's home: ✋ at the locker / the desk / the barn door → the uniform goes on (the closet's change
   animation; her own outfit comes back at clock-out).
2. A shift is 6–12 minutes of play with 2–4 CALLS drawn from the role's call table, seeded per shift (a reload never
   re-rolls; the shift is saved like the lockup is). Calls arrive as a person walking up, a radio bubble, or a row on
   💼 Work; each points with the ONE ping (`features/pins`).
3. Clock out: back at the home, or 📱 › 💼 Work › "End my shift" anywhere (pay for calls done; never a penalty).
   Knocked out / arrested / leaving the town → the shift ends with what was done.
4. One shift at a time. A shift doesn't start in a chase, on Shabbos / Yom Tov (US clock), abroad, or in a party
   lobby activity (a 🎉 party's Free Roam is fine: §10).

### 4.5 Pay, quitting, firing, getting caught

- Pay by rank (`pay` in each row; every role's top is ≤ 280 a shift) + the day's career cap. Paid at clock-out,
  through `ctx.earn` (the ledger kind `career`), never above the cap (paid 0 past it, with one line: "the payroll
  office closed for the day").
- **Quit**: 📱 › 💼 Work › the role › Quit (asks once). Coming back within 30 real days = one rank lower, the exam
  kept; after that, the exam is kept and she starts at rank 1.
- **Strikes** (per role, fade after 14 real days): a crime a cop SAW while on shift (1), a conviction for a charge
  weighted ≥ 3 (2), an envelope the Shmooze found out (3), a judge's 3 reversed verdicts (2), a confirmed abuse report
  from players (3). **3 strikes = fired**: the role's door says so in one line; reapply after 7 real days at rank 1.
- **Suspended**: arrested while holding a public role (cop, judge, clerk, mayor's advisor) = no shifts for 3 real days
  (a 💬 row); convicted = a strike as above. Mayors: §6.7 scandals.
- **Caught** = the game's own law: every racket, bribe or theft is a charge in `ctx.law` (`addCharge`) with its court
  lines; courts and fines are law's, never a copy.

### 4.6 Holding more than one

- Up to **3 roles** at once; **one public office** among them (mayor OR judge).
- Conflicts: judge ✗ lawyer · mayor ✗ judge · mayor ✗ clerk (she'd be her own window) · the DA branch ✗ defence
  branch. Everything else may combine — **including a cop in the mafia**, which is the corrupt-cop story: each shift
  she works while in the family rolls Internal Affairs (underworld's I.A. stings, 1 in 12 a shift); caught = fired
  from the force + a charge. Freedom with a cost.
- 📱 › 💼 Work lists her roles, rank, SP to the next, today's pay vs the cap, strikes, the exam cards.

### 4.7 Save (`lulu3dSave › f.careers`, one key; a missing or broken key = no roles)

`{ v: 1, roles: { <id>: { rank, sp, since, rankAt, strikes: [[at, n]], susp, quitAt, branch } }, exams: { <id>:
passedAt }, tries: { <id>: dayKey }, shift: { role, seed, calls, done, at } | null, pl: "off" | "friends" | "all",
showTitle: bool }`. Pay lives in earn's ledger, not here. Nothing about any other player is saved here.

## 5. Status — built on purpose, power and react (no second copy)

| what | owner | careers' part |
|---|---|---|
| standing + rungs (Nobody → Gantzer Macher) | power (`ctx.power.standing()`) | a new optional part **"office"** (≤ 15 weight): mayor 15 · judge 12 · rank-5 anything 8 · rank-3+ public role 5 — one labelled input to `power/rules.js › standing(f)` (`f.office` from `ctx.careers.office()`), powerrules' loop proof kept green (decision 11) |
| the five facts (generous · crooked · wild · feared · trusted) per group + person | react (`ctx.react.did`) | each role's deeds go to the right group: a fair arrest → trusted (law); a racket round → feared (block) + crooked (trade); a kind nurse → trusted (block); a guru seminar → crooked (trade); a judge's lenient ruling → generous (hall). Data, in each role file |
| her look + the needs layer + the résumé | purpose (`ctx.purpose.look/dressed/townLook/lookKey/needsOn`) | uniforms are clothes pieces with style `uniform`; purpose decides what they mean to the look (§5.1) |
| people noticing her | connect (`ctx.connect.add`) | rows per rank ("Officer Lulu! Coffee's on me." — a waived coffee, never coins) |
| the scrapbook | meta | stickers per rank event |

**What careers exposes** (`ctx.careers`): `on` · `roles()` → `[{ id, role, rank, rankName, title, where, since,
onShift }]` (`title` = "Sergeant", `where` = "Midwood precinct": words careers owns) · `line(id)` → one display line
("Sergeant at the Midwood precinct since Kislev") · `has(id)` · `rank(id)` → 0 (none) … 5 · `onShift()` → id | null ·
`title()` → "Sgt. Lulu" | null · `office()` → 0–15 · `nextShift()` → `{ role, place, at, icon }` | null (`place` is a
town spot name as `ctx.town.spot` takes it; `at` = when that place is next open for her role today — the precinct and
the hospital are always open, so "now"; nothing is ever scheduled) · events `careers:role { role,
rank, how: "hired" | "promoted" | "quit" | "fired" | "elected" | "lost" | "suspended" }`, `careers:shift { role, on }`.

### 5.1 Agreed with purpose (`ci/purpose`, roadmap — places worth going for)

**AGREED 2026-12-07** (purpose's answer; also in `ci-purpose.md` › "With careers"). Purpose keeps the look, needs, the
week, the simcha, the suitcase, the sem + reference, the résumé; careers keeps no standing number of its own.
1. **The résumé** (purpose stage 4) prints one line per role from `ctx.careers.roles()` / `ctx.careers.line(id)` —
   the words stay careers'.
2. **`dressed("work")` is purpose's code**, off the dressy ladder: a piece with style `uniform` + its `role` field is
   worth 0 dressy points and doesn't spoil an outfit; on shift in that role's uniform `look()` adds `work: role` and
   `dressed("work")` is true (`dressed("simcha" / "luxury")` stay false); off shift a uniform reads as plain. Purpose
   reads `ctx.careers.onShift()` + the piece's `role`.
3. **`ctx.purpose.reference()`** → true / false counts as one reference in an application. False until purpose's
   stage 3e (the sem year) lands: careers guards it.
4. **The needs layer** pins `ctx.careers.nextShift()` when it's today and `place` is a spot in the town she's in, with
   the role's `icon`.
5. **A uniform never blocks and never grants**: at purpose's doors it is everyday clothes (in scrubs, Mr. Gold still
   sends her home to change for the simcha); the casino's high-roller room is the other fleet's call. Changing into a
   uniform out of sight while wanted is an ordinary change of clothes for purpose's disguise (cools the chase once,
   as now): no extra power.
Timing: purpose codes (2) + (4) against these names, guarded, after `ctx.careers` exists; (1) in its stage 4, (3) in its stage 3.

## 6. Every role in detail

Numbers in each role's file; pay rows are rank 1 → 5, coins a shift.

### 6.1 👮 Cop — the precincts (Midwood, Lakewood) + Trooper Post 7

- **In:** apply at Officer Pomerantz's desk (needs: no warrant, notoriety level ≤ 2 "Person of interest", no
  conviction in 7 real days) → **the academy** (exam, 60 coins): on the nearest rest area's parking course (the lot
  exists): a foot obstacle run with the roll / vault / jump (moves), the radio-codes quiz (3 picks, comedy answers), park
  the cruiser in a bay (the parking challenge's scoring). Pass = 2 of 3.
- **Ranks:** Probie (ride-along with Officer Knish; Knish drives) → Officer (her own cruiser: rides' shell + law's
  `lightBar`) → Sergeant (the radar gun on Ocean Parkway's trap; can write NPC tickets) → Detective (cases: the safes'
  burglaries, react's secrets, the porch-pirate ring — a 3-step investigation across shifts) → Lieutenant (the
  Captain's right hand: picks the shift's patrol area; Ostrow's lines change; her name on the precinct's board).
  Captain Ostrow stays the NPC captain above her.
- **A shift's calls** (all existing NPC systems, from the other side): the street's crime (`crime/others.js`: the cups
  table, the watch guy, the porch pirate → she stops them; crime's report/foil already has the beats) · underworld's
  pickpockets, road-ragers, gang cars (`copBust`, `reward.bust` becomes SP, not coins, while on shift) · a radar hour
  (law's `trap`: clock an NPC speeder, the traffic stop with react's stances — he's kind, blunt, lies, offers a
  "donation") · a tamper repair to guard (tamper's crew) · a lost kid / a locked-out neighbour (homes) · a parade or a
  protest to keep moving (cityhall's protests, seasons' parade) · "Shomrim on the radio" (community).
- **Pay:** 90–120 · 120–160 · 150–200 · 180–240 · 220–280.
- **Corruption:** underworld's Kugel Fund already exists for crooked cops: as a cop, NPCs offer envelopes at stops;
  taking one = crooked + coins inside the cap, and the I.A. sting odds that exist (caught = fired + BRIBERY in court).
- **To players:** §8 (an arrest only under Player law, only a player already wanted, the same court).

### 6.2 ⚖️ Lawyer — the courthouses (defence, or the DA's office)

- **In:** **the bar exam** at the courthouse clerk's window (exam, 150 coins, one try a real day): three rounds in
  Courtroom 2B, empty after hours — **Objection!** (a witness's lines scroll; tap at the one that's wrong: timing),
  **Cite the precedent** (match the charge to the joke case: "State v. Kugel, 1987"), **Billable hours** (fill the
  timesheet before the clock: a quick sort). Pass = 2 of 3; Abba texts.
- **Branch at rank 2:** Defence (the existing tiers from the defendant's side) or **the DA** (prosecutes NPC cases).
- **Ranks:** Fresh Out (plays like the Public Defender tier: may blunder) → Associate (Local Attorney's numbers) →
  Partner (Hotshot's) → Name Partner (her name on an office door: a storefront leased through playershops' lease flow
  as an "office" kind — a sink, decor) → Of Counsel (Judge Pfeffer asks her opinion; the bench test opens).
- **A shift:** the docket (`ctx.civic.courts.addCase` — Courtroom 2B's cases are already data): NPC clients from the
  street (the cups-table man she saw arrested; Mr. Pincus's bench; Shloime's custody case gets a second lawyer; react's
  cast in trouble: Ezzy's wallet). A case = meet the client (react stances: they lie / they're kind), pick a defence
  (law's defence lines), the hearing on court.js with the **same verdict maths**, her rank's `mitig` / `blunder`.
  The DA branch is the same hearing from the other table.
- **Abba:** in Midwood with Lulu as counsel he sits in the gallery: "That's my daughter. The LAWYER." (lines only).
- **Pay:** 100–130 · 130–170 · 160–210 · 190–250 · 220–280 (legal aid, inside the cap).
- **Disbarred:** a conviction weighted ≥ 4, or a found-out bribe → disbarred 14 real days, the bar exam again.
- **To players:** defending a player is HELP (the client asks for her; §8.4); prosecuting a player needs Player law.

> **2026-12-13 — THE LAWYER IS BUILT (defence)** (`roles/lawyer.js`, `lawshift.js`; `SWITCH.lawyer` ON; test `careerslaw`;
> pictures `3d/docs/qa/careers-law-*`). As built: the bar exam is three picked questions for 150 at the courthouse clerk;
> a shift is ONE hearing in Courtroom 2B built on `ctx.civic.courts.addCase` (five cases with the game's own people:
> Pincus's bench, Zelda's cats, Shimmy's cups, Mrs. Blau's chair, Yanky's e-bike): her opening, her objection, her closing
> → dismissed / a small fine / guilty, said by the judge; Abba in the gallery in Midwood. It does NOT use law/court.js's
> verdict maths or tiers (`mitig` / `blunder`): the hearing's quality is her three picks. Still to come: the DA's branch at
> rank 2, the three drawn bar-exam rounds, react's cast as clients, the office door, disbarment, defending a PLAYER.

> **2026-12-14 — NIGHT COURT IS BUILT BUT PARKED** (`roles/judge.js`, `nightcourt.js`, test `careersnight`; `SWITCH.judge`
> OFF): the desk gates (a Name Partner now or before · ten wins · A Macher · the bench test 200), the sitting of three
> NPC small claims on places' courtroom dressed for the night (her on the bench, the bailiff asleep, the two sides walk
> in, a question each, "Approach.", the ruling, SO ORDERED!). Its pictures have not been looked at yet. It was parked for
> the owner's new priority below and resumes after nursing.
>
> **2026-12-14 — ROADMAP 69, THE KOLLEGE + ABA (the owner: "a behavior technician in ABA and maybe a path to being a BCBA
> … use Brooklyn kollege in the game as an actual university for some careers like BCBA, lawyer … actual course work
> maybe mainly as parody")**. Landing order on this branch: (1) the Kollege as a real school + the technician certificate
> — BUILT (`careers/kollege/`, ARCHITECTURE › The Kollege); (2026-12-14 polish: he SAYS a line per slide, she plots at the dot, hands up round the room, the graduation three-quarters to the lens; two bugs it exposed are fixed game-wide — a room the town hosts must be on heist/bank.js › TOWN_INTERIORS, and people indoors now get their poses drawn: app.js › prerenderView); known thin spots: the catalogue has one programme, friends in the hall are the engine's own room sharing (no class puppets); (2) the behavior technician (the certificate + a competency
> check; one named child a session at a household's home, play-led, assent first, the clipboard, the note; capped pay);
> (3) the master's + fieldwork hours + the big exam + BCBA work — BUILT, ON (2026-12-14: `bcbawork.js`, `roles/bcba.js`; the
> exam fee is paid once); (4) NURSING as a REQUIRED degree (the owner: "nursing
> should obviously need a degree") — BUILT (2026-12-14; `SWITCH.nursing`, on once the coordinator has read it) — anyone already a nurse keeps her job and rank and is treated as a graduate; (5) Night
> Law as a lawyer's way UP (nobody loses anything) — BUILT, ON (2026-12-14: four evenings, +30 service points once, it
> stands in for the top rank's connection; the coordinator put it BEFORE nursing); then Night Court. **2026-12-18: Night Law is now
> REQUIRED for the bar** (the owner, via the coordinator: "decide … and build"): a new player studies first; anyone who was
> a lawyer before is grandfathered (`school.grand`) and loses nothing. School is REQUIRED only where the real job needs a
> degree (BCBA, nursing, the bar); the cop keeps the academy; farmer, clerk, mafia, guru: no school. THE TONE RULE: the jokes are on
> the system, never on a child or a family; a child's "no" bends the session.

> **2026-12-15 — THE DA'S OFFICE IS LANDED (ON)** (`roles/lawyer.js › SIDES`, `lawshift.js`, `dawatch.js`; `SWITCH.da`; tests
> `careersda`, `careersdashare`; pictures `3d/docs/qa/careers-da-*`; lines `3d/docs/qa/careers-da-lines.md`). As built: from
> rank 2 one calm pick at the clerk (defence / the DA / Not now), a switch free once a real week; the DA's own titles; a DA
> shift = one of 6 NPC cases heard from the prosecution table (her picks argue FOR the charge; a win = a small sentence,
> never jail; the defendant has the last word), the lawyer's pay bands inside the cap, a DA win counts toward the bench's
> ten. Either side's hearing can now be watched by a friend from the 2B doors (rule 11). The pay line of a one-case shift
> drops "1/1 …". Not yet: prosecuting a PLAYER (Player law), a DA envelope, the office door.

### 6.3 👩‍⚖️ Judge — Night Court (a new evening bench in each courthouse)

- Courtroom 2B and Judge Pfeffer stay as they are; Judge Kessler keeps the Highway Traffic Court. Player judges sit in
  **Night Court** (the same courtroom set after 18:00 on the game clock, a different sign on the door, a sleepy
  bailiff): small claims + petty charges.
- **In:** lawyer rank 4+, 10 cases won, no conviction in 14 real days, **the bench test** (an exam: three practice
  hearings, ruled within the band) **and** a nomination: Mayor Kugelman / Marxdani's office nominates when she's A
  Macher (power rung 3) or the town's player mayor nominates her (§6.7). Unlimited judges (each sits her own Night
  Court; players choose who hears them: §8).
- **Ranks:** Magistrate → Judge → Senior Judge → Chief Judge of Night Court (her portrait in the hall).
- **A shift:** 3–4 hearings from a table of ~30 small claims (Mrs. Fruchter v. Slice of Sinai, "the pie was cold";
  the neighbour's leaf blower; a parking spot "saved with a chair"; Sheldon v. the bowler who threw the ball into lane
  9) and petty NPC charges. Each: hear both sides (two picked questions), rule **within the band** the law's formula
  gives (lenient · standard · strict). React facts follow (lenient → generous; consistent → trusted).
- **Pay:** 110–140 · 140–180 · 170–220 · 200–260 (4 ranks).
- **Corruption:** an envelope from one side (power's envelope rules: the odds on the row, stored at hand-over); the
  Shmooze finds out → removed from the bench + BRIBERY.
- **To players:** only when the player defendant CHOSE a player judge (§8.4).
- **2026-12-15 — LANDED (ON).** As built: a Name Partner (or a Partner with Night Law) + 10 wins + A Macher + 14 clean days → the bench test (200) → Magistrate … Chief Judge of Night Court; a sitting = 3 NPC small claims (a question each, "Approach.", the ruling, the gavel); 12 claims, 3 seasonal by the real calendar; rank 5 paid as rank 4 (200–260); 2 sittings a day inside the 500 cap; the room is night whenever she sits (no game-clock gate); a friend in her party can watch from the 2B doors (`nightwatch.js`). Not yet: the envelope / BRIBERY path, ~30 claims + petty charges, player defendants (§8.4).

### 6.4 🩺 Nurse — Midwood General, St. Shloimy's, the Hatzalah Highway Station (absorbs roadmap 54)

- **In:** apply at the hospital's front desk → **the licence** (exam, 80 coins): triage six silly patients by urgency
  ("my thumb is purple" vs "I swallowed a domino"), then the bandage
  timing. A purpose reference letter skips the 2-day wait for the result.
- **Ranks:** Volunteer (the waiting room: water, forms, calm) → Nurse (the ER bedside: `cameos/er.js` from the other
  side) → Charge Nurse (triage desk: who goes first) → **Paramedic** branch or Head Nurse (the ambulance: rides'
  ambulance with the siren — roadmap 54's volunteer calls: a flat, a lockout, a fainting at a simcha, driven like a
  job; the DMV's "a siren on is no stop" holds).
- **A shift:** knocked-out NPC drivers from road events, the knocked-out townspeople she herself bumped earlier
  (comedy: "YOU again?"), a simcha's fainting uncle, Bubbe's "heart" (indigestion). A patient = a short care
  minigame (pick the right thing from the cart, a timing press). Golden rule 12: the cart, the curtain, the beep.
- **Pay:** 90–120 · 120–160 · 150–200 · 180–240 · 210–270.
- **To players:** a fast discharge for a knocked-out player in the same hospital (§8.4: help, they accept).

### 6.5 🗂️ Clerk — City Hall's windows, the courthouse clerk, the DMV's window 1

- **In:** apply at the Permits window (Mr. Stempler) → **the civil service exam** (exam, 40 coins): a stamping rhythm
  game (APPROVED / DENIED / "back in 5 minutes" to the beat) + filing forms in triplicate. A reference skips the wait.
- **Ranks:** Temp → Clerk → Senior Clerk → Deputy Commissioner (of the window she likes) → Commissioner (her name on
  the window's sign; the take-a-number machine moves on her word — it un-sticks from 37 for an hour).
- **A shift:** the line (cityhall's lobby people: the man holding ticket 38!) comes to HER window: a permit, a tax
  question, a joke complaint (`COMPLAINTS` data) — each a short stamp-and-sort; she can put up the "back in 5 minutes"
  sign and take a coffee (the comedy; a strike only if she does it 3 times in a shift). The DMV's window 1 the same.
- **Pay:** 80–110 · 110–150 · 140–180 · 170–220 · 200–250 (the lowest-paid role; the easiest to get).
- **Corruption:** the "expediting fee" from NPCs (power's inspector-donation rule: 1 in 5 it comes out).
- **To players:** a player at a window may pick her window instead of the NPC's; she can only make it FASTER (skip the
  line) or warmer, never slower, never refuse what the rules give (§8.4).

> **2026-12-13 — THE CLERK IS BUILT** (`roles/clerk.js`, `clerkshift.js`; `SWITCH.clerk` ON; test `careers2`; pictures
> `3d/docs/qa/careers-clerk-*`). As built: the job is asked for at ANY open window (not only Mr. Stempler's — Permits is
> the closed one some hours), the test is three picked questions for 40 (the stamping rhythm game is still to come, with
> the other exams), the shift is her behind the glass of the window with the sign: six kinds of people in the line (the
> boat permit, 27-B twice, Admiral Fishel, 400 cousins and a tuba, ticket 38, a complaint about Complaints), a form and
> a stamp each. Still to come: the expediting fee, the coffee break behind the sign, the DMV's window 1 + the courthouse
> clerk, the number machine on her word at rank 5, a player picking her window (stage 5: to the coordinator first).

### 6.6 🧑‍💼 Advisor — the mayor's office

- **In:** **connections only**: power rung ≥ 3 OR a called-in react favour from City Hall OR purpose's reference + a
  clerk rank ≥ 3; then the interview in the mayor's office: three questions answered with react stances (kind, blunt,
  lie, pull rank) scored by the mayor's nature (Kugelman likes blunt; Marxdani likes "the People").
- **Ranks:** Intern → Aide → Senior Advisor → Chief of Staff.
- **A shift:** steer the NPC mayor's week INSIDE the tables that exist: pick which of three ribbons he cuts (cityhall
  ribbon), which pothole gets fixed, how he answers a protest (cityhall's protests), the welcome sign's small line
  (power's hook), write his speech (a fill-in comedy with picked words), spin a scandal for him (react stances vs
  Yenta Kvetchman). What she picks is what the town sees that week, in HER world (and the shared world's NPC mayor
  when no player mayor holds the town — stage 4).
- **Pay:** 100–140 · 140–180 · 170–220 · 210–260.
- **To a player mayor:** the mayor appoints an advisor who agrees (both tap yes); she proposes, the mayor decides. The
  mayor's scandals splash on her standing (power's scandal part, half).

> **2026-12-16 — THE ADVISOR IS BUILT, to the NPC mayors** (`ci/careers-roles`; `roles/advisor.js`, `advisor.js`;
> `SWITCH.advisor` ON; test `careersadvisor`). The secretary's desk asks; connections only; the interview; the briefing
> (the ribbon — really his next cutting on her street —, the protest, the speech, the newspaper's question), scored by
> each mayor's taste. Five ranks (Intern → Right Hand: the engine's ladder is five). Not built: the pothole and the
> welcome sign's line (they need hooks in roads / power), and anything with a player mayor (stage 4, the server).

### 6.7 🏛️ Mayor — one real mayor per town, elected (stage 4, the server)

**Who is mayor.** Each US town (Midwood, Lakewood) has ONE mayor for the whole world. While no player holds the
office (or the server is off, or she's offline-solo), the NPC mayor (Kugelman / Marxdani) governs exactly as today.
A player who WINS becomes mayor for the term; the NPC becomes "former mayor" — still in the world, campaigning
(Marxdani's "the People's Recount" from a pickle stand; Kugelman's "Kugelman 2027" van) — and runs again every term.

**The term = 14 real days** (on the world date, Sunday 00:00 US Eastern start, never closing on Shabbos / Yom Tov:
a deadline that would fall on one moves to the next weekday evening).
1. **Filing (days 1–4).** At the Permits window: Form C-1 "in triplicate", fee **1,000 coins** (a sink, never
   refunded). Needs: an account with a username, ≥ 21 played days, power rung ≥ 2, no conviction in 7 real days, not a
   judge, ≥ **50 signatures** from the town's NPC households (a petition run: knock on doors — homes' knock flow — a
   household signs by react facts and luck: ~1 in 2; a household signs once a term). Max 6 player candidates a town a
   term (first come; the 7th is told "the ballot is full — try next term").
2. **Campaign (days 5–11).** Her drawn poster (her look + a picked slogan from ~40, e.g. "LULU: SHE PARKS LEGALLY")
   on the town's poster walls (memory's poster spots) for everyone; lawn signs in front of homes she owns; a **rally**
   (a scheduled event on the world clock at a town square: NPC crowd + any player there; she picks three lines, the
   crowd's mood answers — a rhythm of cheers); **the debate** (one evening at Borough Hall's council chamber, world
   clock; candidates online take part; three prompts, each answered by picking one of four lines; the NPC audience
   scores by the town's react facts; offline candidates "send a cardboard cutout"); **endorsements** from the cast
   (`react` people endorse by their facts about her: Sol, Big Schlomo, Mrs. Glick, Sheldon); canvassing (knock: the
   household's lean moves). Campaign spending is a sink only (posters 50, a rally 200), capped at 1,500 a term.
3. **The vote (day 12, 08:00–20:00 world clock).** Players vote **in person** at the ballot booth in City Hall
   (a curtain, a lever, a sticker "I VOTED (ONCE)") or by absentee ballot in 📱 (any day 5–12). One vote per account
   per town per term; voters need an account ≥ 7 days old with a username and ≥ 3 played days. **The NPC voters**
   (the town's households) vote by a pure, seeded formula: each candidate's "appeal" = campaign effort + standing +
   the town group's react facts + endorsements − scandals; the NPC incumbent gets a fixed base.
   **Result = 50 % players' share + 50 % the NPC share** (when fewer than 20 players voted, the player half shrinks:
   players × n/20, NPC × the rest). Ties → a recount comedy, then the earlier filer.
4. **Election night (day 12, 20:00).** Results on the board at City Hall + a 💬 row for every voter; the winner's
   speech (picked lines) on the steps if she's there; Marxdani's recount demand either way.
5. **In office (the next term's 14 days).**

**What a player mayor can change** — on everyone equally, inside a band, logged on City Hall's notice board and 📱:
- **The weekly decree** (one a real week) from a table of ~20 silly local policies, each a real, visible effect for 7
  real days in that town: Free Parking Fridays (meters off) · The Pothole Blitz (the potholes on the street she picks get
  fixed for good; speed cameras are never a decree) · Pigeon Protection Week (pigeons don't scatter, the comedy) · The Kugel Festival (a Sunday street
  fair: stalls on the shop kit, sinks only) · Hat Day (every NPC in a silly hat) · Mandatory Jaywalking Lessons
  (jaywalking warnings only, a week) · Double Meter Maids (Malka's twin) · The People's Pickle (the pickle shop 15 %
  off, the town pays) · Quiet Hours (no honking fines… honking itself makes NPCs shush) · Leaf Week (raked piles
  everywhere) · Free Coach Day (Mazel Trails costs 0 one Sunday). The table is data; each row names its effect, band
  and the feature it touches through its hook.
- **Property tax** rate in a band ×0.8 – ×1.2 (cityhall's tax; still only on days a player plays; never takes a home).
- **The player-shop cap** for the town inside a band (Midwood 2–4, Lakewood 4–6), never closing a shop already open.
- **The welcome sign's line** (checkText, ≤ 32) and her name on it.
- **Appoint** one advisor (a consenting player, or an NPC) and nominate Night Court judges (a qualified player agrees).
- **One "key to the city"** a term to a player who accepts (an honour, a plaque-like card; no coins).
- **Ribbon cuttings** (power's `cutRibbon` with `hers`), the mayor's office as hers (her portrait, her chair).
- **The stipend:** 400 coins a real week, paid only if she did ≥ 2 duties that week (a decree + one ribbon / meeting),
  inside the career cap.

**What a mayor can never do:** arrest, fine, tax, ban, evict or name any one player; touch anyone's coins, items,
homes, cars or shops; change law, court, the casino, the lottery or Israel; anything religious; any real-world issue.

**Term limits:** two terms in a row, then she sits one out. **Resign** any time (📱; the NPC mayor is back at once).

**Scandals + recall:** the mayor's office has envelopes (power's rules: a developer's "contribution" to push a decree
the developer wants; odds on the row; the Shmooze finds out 1–4 played days later). One found-out scandal = standing
hit + the decree undone; two in a term = an **impeachment hearing** in Courtroom 2B (NPC Judge Pfeffer, the same court
maths: removed = the NPC mayor back, no running next term). **Recall:** players who voted that term can sign a recall
(📱); ≥ 60 % of that term's player voters AND ≥ 10 → a snap 5-day election. Abuse reports: §8.6.

> **2026-12-20 — THE ELECTION + THE ELECTED MAYOR ARE BUILT, her own town first** (`ci/careers-mayor`; `vote.js` pure +
> shared with the relay, `roles/mayor.js`, `election.js`, `campaign.js`, `debate.js`, `mayoroffice.js`, `mayorwear.js`,
> `civic.js`; `SWITCH.mayor`; tests `careersmayorrules`, `careersmayor`, `careersmayor2`, `careersmayor3`). Played in the world
> as above, against each town's NPC slate (Midwood: Marxdani vs Pickleman; Lakewood: Kugelman vs Sheindy Blechman). Changes
> from the plan, each a builder's tuning inside the caps: her own town's ballot asks **16** signatures (`FILE.sigsLocal`; the
> world's ballot keeps 50 — one player knocking in four days is not a chore); "21 played days" is react's played-day count
> (the relay can only see the account's age); a vote that would fall on Yom Tov moves EARLIER (the next weekday is a Friday);
> the debate is any evening (17:00+) of days 8–11, not one fixed evening; posters hang on City Hall's wall and on A-frames
> out front (memory's poster spots are highway billboards); lawn signs stand on the lawns she WON on a canvass (+ the NPCs'
> on one door in six), not only on homes she owns. Decrees today: the board, a banner, the street talking, the group chat
> (their knobs in other features — meters, pigeons, hats, leaves — are the next step, each through its feature's hook);
> the property tax band, the shop cap, the welcome line, appointments and the key to the city are not built yet; the
> impeachment HEARING is simplified to "two found-out scandals in a term = removed". `server/civic.mjs` + `server/test-civic.mjs`
> are written + tested (62 checks); NOT deployed (golden rule 3: the owner's word, before / after).
>
> **2026-12-20 (later) — golden rule 14, the owner: "less guards… the world should impose its own thing".** Filing no
> longer refuses for standing, played days, a warrant, a recent conviction or a judge's robe: anyone files; a nobody finds
> the doors harder (`vote.js › signs`), and her record is used against her (`marks`: the Shmooze's headline, the
> incumbent's debate jab, a minus with the NPC voters). Removed from office = she may run again, with that on her poster.
> The charter's two-term limit stays (one line at the window). NEXT: corruption as played content for her and the NPC
> candidates (envelopes at doors, the family's block, the clerk who counts, the ballot box after hours, a smear with the
> Shmooze, a forged sheet — each inside the clamped bands, each with a growing risk), then the server rework (no account-
> age checks; you vote where you LIVE: a home, a lease or a room in that town).
>
> **2026-12-20 (evening) — THE MAYOR GOVERNS + THE CROOKED ROAD, her own town** (`policy.js`, `govern.js`, `graft.js`,
> `crooked.js`; tests `careersmayor3`, `careersmayor4`, `careersmayorrules`). Levers in bands read by the town's features in
> one line each (repairs' crews, tax, camera + meter fines, patrol, the Permits line), the budget split, residents who
> protest what she did; Mendel Brick's election plays + the honest exposé; kickbacks in office that pay inside the careers
> cap with a heat that grows, the audit, the clawback, the scandal. The relay part is next: the same `policy.js` / `vote.js`
> on the server, per-town shared policy, residency instead of account age.

**Offline mayor:** the town runs on the NPC deputy (the decree defaults to the NPC's pick for the week; the stipend
isn't paid). Nothing waits on her.

### 6.8 🕴️ The mafia — the Shpilkis family (cartoon, on the underworld)

- **The family (NPC):** Don Zalman "the Herring" Shpilkis (small man, huge napkin, the back room of the Thirsty
  Scholar — a new door through the bar's existing room, Big Schlomo minds it), his consigliere Aunt Frumie (knits,
  hears everything), capos and goons in loud tracksuits. Cartoon only: no guns, nobody hurt, the threats are comedy
  ("It'd be a shame if something happened to this… rugelach").
- **In:** rising by deeds: 8 of the Fixer's jobs done (packages, wheelman, tail — they already count) + heat under 50
  → the payphone: "Someone wants to meet you." The making ceremony is a sworn oath on Bubbe's kugel recipe card
  (food, not anything holy), a pin-prick of the finger replaced by a paper cut from the card.
- **Ranks:** Associate → Soldier ("made") → Capo (her own crew of 3 NPC goons who follow her on foot and help in a
  job) → Consigliere (Aunt Frumie retires to Boca; Lulu hears the town's secrets — react's `secrets` surface to her) →
  **Don** (a family of her OWN: she names it (checkText), the bar's back room becomes hers, Shpilkis "retires" — his
  lines change; in stage 6 friends can be made into it).
- **Rackets** (her shift = a "round"): "insurance" from 3 NPC shops (walk in, the shopkeeper's lines by react facts —
  pays or calls the cops; a cop who SEES it = RACKETEERING (CARTOON)), the hot truck (a road event: drive a truck of
  cholent pots to Velvel's garage), the bootleg (the van's no-questions goods moved to her shelf), the card game in the
  back room (**behind `ctx.adult`**; she only HOSTS NPC players — she never bets and never runs a wager; her cut is a
  fixed fee inside the cap), "a favour for the Don" (one of react's people needs leaning on
  — she can refuse).
- **Pay:** 100–140 · 140–180 · 170–220 · 200–260 · 230–280, inside the career cap like every role; heat added per
  round (underworld's heat table).
- **Getting caught:** law's chase → court (RACKETEERING, EXTORTION OF A BAKERY) → jail; her notoriety climbs →
  the phone store's **Bureau of Beeps** (stage 3 there) reads the same record and comes for her; the Don rank is the
  Bureau's favourite. A made member who's arrested and "doesn't talk" (a court choice) keeps her rank; "talks" = she
  walks with a lighter sentence and is OUT of the family for good (the family's cold lines for 3 real days, a tail
  once — cartoon).
- **Leaving:** "Nobody leaves the family" — she can, with the same 3 days of disappointed lines and a grey sedan that
  follows her once (underworld's tail job, reversed).
- **To players:** none in stages 1–5. Stage 6: families + opt-in turf (§12).

> **2026-12-16 — THE FAMILY IS BUILT** (`ci/careers-roles`; `roles/mafia.js`, `mafia.js`; `SWITCH.mafia` ON; test
> `careersmafia`). Two things differ from the text above: (1) **the Don's place is SHPILKIS APPETIZING, a herring shop on a
> Midwood street** (a claimed FOR LEASE front, the shop room dressed as it), not the Thirsty Scholar's back room — the bar
> stands on the highway's shop blocks, where a round (which works the town's shop doors) can't run; (2) **the sit-down**
> (three picked answers, no fee) stands in for the payphone call, and Aunt Frumie's one text says where to go. Built: the
> deeds gate (8 Fixer jobs, heat < 50), the oath on the recipe card, ranks Associate → Don, rounds at shop doors (the
> insurance, the hot cholent, the bootleg tichels, a favour for the Don) with heat + the shopkeeper calling the cops,
> outlaw rules, the corrupt cop's I.A., "Nobody leaves the family", the drawn tracksuit + shades. **Still to come:** the
> Capo's crew, the Consigliere's secrets, naming her own family, the card game (18+), the talk / don't-talk choice in
> court, the grey sedan after quitting, the hot truck as a road event.

### 6.9 ✨ The guru — "The Kvell Method™" (secular parody; behind `ctx.adult`, decision 9)

- **What it is:** a self-help + multi-level-marketing parody. **Never** a religion, a prayer, a holy word or object,
  robes, a "messiah", a temple, a real faith's look or a real movement. The jokes are about seminars and pyramids:
  whiteboards, headsets, "unlock your inner kvell", "Essential Schmaltz" oils, laminated certificates.
- **In:** buying in: Coach Brendan Fishbaum (her "upline", a headset at a bad suit) sells her the Starter Kit at the
  TKA Hotel's conference floor (500 coins, a sink — through the hotel's hook, never its files) + a seminar room booked
  through the hotel's room hook.
- **Ranks (pyramid parody):** Bronze Kveller → Silver → Gold → Diamond → **Visionary**.
- **A shift = a seminar:** NPC attendees (react's cast with a "gullible" or "skeptical" nature) fill chairs; she reads
  the room and picks buzzwords to a rhythm (the crowd's mood bar), sells Kvell Kits, recruits "downlines". The joke is
  the maths: most of the money flows UP to Brendan; she earns little unless she recruits; recruits drop out.
- **Pay:** 60–110 · 100–150 · 140–190 · 180–240 · 220–280 — the slowest start of any role (the satire).
- **The ending she chooses:** at Diamond, the State Attorney's letter (an NPC) — FRAUD (A LITTLE) in court, OR she
  "has an awakening", refunds her NPC recruits (a sink) and gets trusted +2 with the block and a scrapbook page. Both
  close the role; she can start again.
- **To players:** a player may sit in the audience (a shared room, emote reactions). Nothing costs or binds a player.
- **Gates:** `ctx.adult`; never Dina; US only.

> **2026-12-16 — THE GURU IS BUILT** (`ci/careers-roles`; `roles/guru.js`, `guru.js`; `SWITCH.guru` ON; test `careersguru`).
> One difference: the seminar room is a claimed shopfront in Lakewood, not the TKA Hotel's conference floor (the hotel is
> another fleet's, out by JFK, and a seminar is an indoor scene that fits the shop room). Built: the kit (once), the
> orientation, the seated seminar with the room's reactions, the five ranks, both endings. Still to come: players in the
> audience (a shared room), recruits who drop out as numbers on a board.

### 6.10 🚜 Farmer — Kugel Acres, a farm off the highway

- **The place:** Kugel Acres, a new roadside pull-off once a lap (the `places/roadside.js` pattern; a lot in AGENTS
  › Town lots) between Lakewood and the rest area: a red barn, a farm stand, 12 fenced plots, a scarecrow, Farmer
  Yankel (an old man who has opinions about everything). The highway's fields (highwaylook) frame it. Built only near
  it; merged meshes; no always-on meshes elsewhere.
- **In:** buying in: lease plots from Farmer Yankel (2 plots, 150 coins a real week, a sink) or buy them through the
  realtor's farmland listing (realestate's buy flow; counts in power's homes part as land). Rank 1 = 2 plots, then 4 ·
  6 · 9 · 12.
- **Crops** (6, nothing ritual): cucumbers (→ the pickle shop), potatoes (→ kugel; her own stove's recipe), apples,
  pumpkins (fall), strawberries (summer), sunflowers (Agent Ruthie Brack's seeds). Each: seed cost, grow time 1–3 real
  days (seasons from the real calendar), water once a real day for quality (forgetting lowers quality, never kills;
  Shabbos / Yom Tov days pause growth — nothing dies, nothing needs doing), crows (a scarecrow from decor helps).
- **Selling:** Yankel's farm stand, Glatt Mahal's produce buyer (market's hook), her own player shop (playershops
  stock), the **Sunday farmers' market** on Midwood's Avenue J (a world-clock street market, stalls on the shop kit).
  **Prices** are the same for everyone on a day (seeded by the world date: `world.market()`), with her own demand dip
  if she sells a lot of one crop the same day. Profit counts in the career cap.
- **The tractor:** a ride (rides' borrowed-vehicle shell; slow; on the highway's slow lane a trooper may cite
  IMPEDING TRAFFIC — comedy).
- **Ranks:** Hobby Gardener → Farmer → Big Farmer → Co-op Chair (stage 5+: friends' plots beside hers) → Agri-Macher.
- **To players:** friends see her crops (`ctx.mp.showMine` / room notes at the pull-off); nothing else.

> **2026-12-11 — THE PLACE EXISTS (`ci/farm`, `features/farm/` → `ctx.farm`; report + hand-off: `3d/docs/next/ci-farm.md`).**
> Kugel Acres is built as a place with animals (the red barn, Yankel's stand, the pond, fenced yards, a herd of 31 on the
> world clock, a petting zoo, a pen for the player's own chicks / goat kid with a small capped egg income) — behind
> `features/farm/data.js › SWITCH`. **Two things differ from the text above:**
> 1. **It is NOT between Lakewood and the rest area.** Lap metres 11.3–16 km are the Story's coast on the first lap (the
>    sea is 32 m off the right shoulder; later laps there are dusk / desert). It stands at **lap metre 4,650** — a
>    kilometre past Midwood's on-ramp, in the green farmland (AGENTS.md › Town lots).
> 2. **The farmer CAREER was not built** — no crops, ranks, leases, shifts, tractor ride or Sunday market. The 12 plots
>    are there as EMPTY tilled beds behind a fence with a scarecrow. Plug the role in through:
>    `ctx.farm.plots()` (12 rectangles in the farm's own metres + `world()`), `ctx.farm.stand` (Yankel's counter),
>    `ctx.farm.sold()` (coins the stand paid her today — count it in the 500-a-day career cap; the farm's own egg cap is
>    20 a day), `ctx.farm.at()` (`toWorld` / `toLocal`). Add crop sales to Yankel's menu (`features/farm/live.js › talk`)
>    rather than a second person at the stand, and keep ONE counter for what the stand pays. A blue tractor stands by the
>    barn as scenery (`build.js › tractor`): swap it for the real ride.

> **2026-12-13 — THE FARMER IS BUILT** (`roles/farmer.js`, `farming.js`, `farmwork.js`; `SWITCH.farm` ON; test
> `careersfarm`; pictures `3d/docs/qa/careers-farm-*`). As built: the lease at Yankel's stand (150 a week, his own menu),
> beds by rank, six crops with real-day growth + the once-a-day watering, Shabbos / Yom Tov pause, the day's market
> (seeded by the world date) + her own dip, the stand as the one buyer, the SAME 500-a-day career cap, the straw hat +
> overalls, the first harvest of a day → service points, other players see her beds. The work is animated (she walks the
> row with the trowel / the can / the basket) and every crop is drawn on its bed. **Still to come from the text above:**
> buying land through the realtor, the tractor ride (+ IMPEDING TRAFFIC), Glatt Mahal's produce buyer, her own player
> shop's stock, the Sunday farmers' market, crows + the scarecrow from decor, the Co-op's shared beds (stage 5+),
> `world.market` for apps. The board by the gate says "beds for rent. ask at the stand." where the career is on (`farm/data.js › PLOTS_SIGN`).

> **2026-12-16 — THE TRACTOR, CROWS, THE SUNDAY MARKET** (`ci/careers-roles`; `tractor.js`, `crows.js`, `market.js`;
> `SWITCH.farmx` ON; test `careersfarm2`). The tractor is driven from beside the barn (a farmer only), slow, IMPEDING
> TRAFFIC once a ride on the highway (a 25-coin sink). Crows land on a growing bed while she's there: she shoos them, or
> one unit comes off that bed (≤ 2). The market is Sundays 8–3 (world clock) along Ocean Parkway's walk — not on Avenue J's
> pavement (the stalls would block the shop doors), not the E 8th St lot (the Parking Challenge's); her crates sell there at 1.25 × the day's price, the same cap.
> Still to come: buying land through the realtor, Glatt Mahal's buyer, her player shop's stock, the Co-op, `world.market`.

### 6.11 📰 Reporter — the Midwood Shmooze (new: the check on player power)

- **Why:** a player mayor / judge / Don with nobody watching is how griefing starts. The paper is the game's own
  check: everything an official did in public is news.
- **In:** apply to Yenta Kvetchman (the Shmooze's office: a storefront through storefronts' namer) + a short "headline
  test" (pick the best of four headlines for a photo, three rounds).
- **Ranks:** Stringer → Reporter → Columnist (a weekly column line in react's 🥯 Shmooze pin) → Editor.
- **A shift:** cover the town: photograph a scene (earn's photos-for-the-paper engine, a beat higher), interview a
  react cast member (stances), and **write a story** from templates (picked lines, no free text) about NPC news or a
  player OFFICIAL's **public** record: the decrees, election results, a scandal the game itself already made public.
  Never a private player, never anything the game didn't publish. Stories show in the town's 🥯 Shmooze pin.
- **Pay:** 80–110 · 110–150 · 140–190 · 170–230.

> **2026-12-16 — THE REPORTER IS BUILT, NPC news only** (`ci/careers-roles`; `roles/reporter.js`, `reporter.js`;
> `SWITCH.reporter` ON; test `careersreporter`). The newsroom is a claimed shopfront in Midwood; the headline test; a beat
> of door calls; her best story runs in the group chat (📱). Five ranks (Stringer → Editor). Not built: the photo engine's
> higher beat, the weekly column line in a pin, and anything about player officials (stage 4, the server).

### 6.12 Roles that already exist, shown in 💼 Work (no new code)
Shop owner (`ctx.playershops.mine()`), landlord (`ctx.realestate.owned()` with a tenant), the sem student (purpose),
the Fixer's courier (underworld). Read-only rows, so 💼 Work is the one place her "jobs" live.

## 7. Which places and systems each role touches (hooks only; no edits in other fleets' folders)

| role | features touched | how |
|---|---|---|
| cop | law, crime, underworld, community, rides, interiors `police`, parking (the academy) | law: `addCharge`, `trap`, one new `law.onDuty()` read so cops never chase an on-shift officer for siren driving; crime + underworld: a `cop` hook "she's the cop" on the report/foil beats |
| lawyer / judge | places (courts), law/court.js | `ctx.civic.courts.addCase` (exists) + one hook `court.counsel(tier, charges)` that already exists for Abba; Night Court = the same set + a sign |
| nurse | cameos/er.js, rides (ambulance), community | an `er` hook: the bedside from the nurse's side |
| clerk / advisor / mayor | cityhall (`addWindowHook` with a label, ribbon, tax, permits, protests, mayor.js), power (`cutRibbon`, welcome) | windows through the hook (test `windowmenu`); decrees as data that call each feature's existing knob |
| mafia | underworld (fixer, heat, Velvel, I.A.), interiors `bar` (the back room door), law | the bar's room gets ONE door hook |
| guru | hotel (the other fleet's) | the hotel's room / conference hook only; asked in our AGENTS row |
| farmer | places/roadside, rides, market, playershops, realestate, seasons, decor | a new pull-off; the others through their ctx |
| reporter | react (the Shmooze pin), earn (photos), storefronts | a pin row kind `story` |

## 8. Players vs players — the hard part

### 8.1 The five fairness rules (every role, every stage)

1. **Heavy things only to a player who said yes** — her ⚖️ Player law setting — **and only for something the GAME saw
   her do** (a ★ the law gave her). A player official can never make anyone wanted, never accuse, never frame.
2. **Every consequence runs on the target's own device, under the game's own rules.** The same court maths, the same
   fines, the same jail. A player official only picks INSIDE the band the game computes (lenient / standard / strict).
   A modified client can't make another player lose a coin, because the loser's own game decides.
3. **Offline players are never touched**, except by the town's equal-for-everyone rules (a decree, a tax rate in its
   band, only on days they play).
4. **Limits:** never the same player twice a real day (arrest, prosecution, verdict); ≤ 3 heavy actions a real day per
   official; blocks stop everything both ways; a conflict of interest (a friend, someone who reported her, someone she
   arrested) hands the case to the NPC.
5. **Nothing done to a player pays coins, and abuse is reportable**: 🚩 on any official action; reports pause powers;
   staff review (§8.6).

### 8.2 ⚖️ Player law — the setting (⚙️ Settings › 🌐 Online, beside "who can join me")

| choice | means |
|---|---|
| **Off** (the default) | no player can arrest, prosecute or judge her. Player cops see her as an NPC case: the NPC law handles her |
| **Friends** | only friends on her list who hold a role |
| **Everyone** | any player official, inside the five rules |

- A player with Player law on shows a small ⚖️ beside her name for players in a role (nobody else sees it).
- Changing it takes effect after 10 minutes and never mid-chase (no switching off when the siren starts).
- Dina's mode, a party lobby activity, Israel, inside a home, the casino floor: Player law is off there, whatever the setting.
- Help actions (a lawyer, a nurse, a clerk's express) need no setting: the player asks for them or taps accept.

### 8.3 The three classes of action

| class | examples | needs |
|---|---|---|
| **Look** | a cop sees a player's ★ (already public on the online wanted board); a reporter reads a mayor's decrees | nothing |
| **Help** | a lawyer defends, a nurse discharges faster, a clerk skips her the line, a cop answers her call (§8.4), a mayor's key to the city | the player asks or accepts; no setting |
| **Heavy** | a cop's arrest, the DA's prosecution, a judge's verdict | Player law + a ★ the game gave + the five rules |

### 8.4 Each role, against players

- **👮 A player cop arresting a player:** on shift, within 8 m with line of sight, the target has Player law that
  allows her AND ★ ≥ 1 from the game. ✋ ARREST → the target sees a 5 s chip "🚔 Officer <name>: stop!" and either
  stops (cuffs: the same scene as the NPC arrest) or runs (law's chase with the player cop as one of the units; losing
  her works the same as losing NPC cops). The arrest hands the target to the SAME booking → court as an NPC arrest,
  with the charges the game recorded. The cop gets SP (≤ 1 a real day from players), never coins. Never in a party
  activity, inside a home, at a shop counter, abroad, on Shabbos. A target who goes offline mid-chase: the chase ends
  for both; nothing carries over.
- **🚓 A player calling a player cop:** "📞 Call the police" (pickpocketed, a road-rager) → the dispatch row of any
  player cop on shift within the town; she can answer (help). Fixes the robbed player's problem the NPC way.
- **⚖️ A player lawyer for a player:** in the court screen's lawyer choice, a new row "Lawyers online (n)" → the
  defendant asks one → the lawyer gets a 💬 "Courtroom 2B needs you — 60 s" → she joins the hearing as a seat (law's
  crew.js co-defendant court shows the same courtroom on two screens: a third seat). Her rank's tier numbers (never
  better than Hotshot). Paid legal aid like an NPC case (the cap), once a real day per client.
- **🏛️ The DA vs a player:** only when the defendant has Player law on; the DA argues, the NPC or chosen judge rules
  inside the band.
- **👩‍⚖️ A player judge:** only when the defendant CHOSE "a player judge" (the default is the NPC). She rules in the
  band. **Appeal:** the defendant can appeal once, free, to Judge Pfeffer (the NPC rerolls the standard). A verdict
  overturned = a "reversed" mark; 3 in 14 days = a strike.
- **🩺 A player nurse:** a knocked-out player in the same hospital → "Fast discharge?" on the patient's screen →
  accepted: out in half the time + one heart, the bill −25 % (≤ once a real day per patient; on the patient's device).
- **🗂️ A player clerk:** the player picks her window; express only (skip the line); never slower, never refuse.
- **🏛️ The mayor:** §6.7 — equal for everyone, nothing targeted.
- **🕴️ The mafia / ✨ the guru / 🚜 the farmer:** none (stage 6 families: opt-in turf only).
- **📰 The reporter:** public official records only.

### 8.5 Friends vs strangers

- Friends who both chose "Friends" may arrest / prosecute / judge each other in play (a friends' cops-and-robbers).
  The rules stay: once a real day, the game's ★ only, the same court, no coins.
- A friend is never the judge of a friend's case unless the defendant picked her by name (then it's play).
- Strangers only under "Everyone".

### 8.6 Reports, pauses, review

- 🚩 on any official action (an arrest, a verdict, a decree, a story) → the existing report path (accounts' reports,
  server-side). **3 reports from different accounts in 7 days** → that official's powers over PLAYERS pause for 3 real
  days (NPC shifts go on) and a row goes to the review queue.
- Review: the App Store's server-held staff roles (admin + QA, plan `ci-appstore-ugc.md` §7) get a "Roles" tab in the
  🛡️ Review app: confirm (a strike) or dismiss. Logged like app decisions (usernames + ids only).
- A confirmed abuse = a strike in that role (§4.5); 2 confirmed in 30 days = barred from player-facing powers for 30
  real days.
- Report spam: an account's reports that are dismissed 3 times stop counting for 7 days.

### 8.7 What other players see (golden rule 11)

Uniforms (outfits are already shared), the cruiser's lights + siren and the ambulance (`ctx.mp.showMine`, 0 messages),
her job title under her name **if she turns on "Show my job title"** (from the server's signed ticket for offices —
nobody can fake "Mayor"), the election posters + lawn signs (server data), the rally + the debate (a shared room at a
world-clock time), the seminar (a shared room), the farm's crops (room notes at the pull-off), the decree's effects
(everyone in the town). Never: her pay, her strikes, her cases' details.

## 9. Gates

- **Dina's mode:** none of it (Dina's mode gets nothing new).
- **`ctx.adult`:** the guru (all of it, decision 9) and the mafia's card game. The rest is for everyone (cartoon crime
  and the law are already in the game for everyone).
- **Israel (`ctx.region`):** every role is US-only. Abroad, roles **pause**: no shifts, nothing lost, no strikes. A
  mayor abroad is still mayor: the decree can be picked from 📱 (it's City Hall's paper). No player law abroad (the
  soldiers referee there, ISRAEL.md). A later stage may add a volunteer shift at the sem's chessed through purpose.
- **Shabbos / Yom Tov (US clock):** no shift starts; a running shift ends at candle-lighting with what was done; crops
  pause; elections never open or close on one; Player law is off. Nothing holy is touched or rewarded in any role.
- **Old saves:** no `f.careers` = no roles, nothing to repair. Settings default: Player law Off, title hidden.
- **The iPhone app:** all web code → over the air (golden rule 4c). No native code, no `minNative` change. App
  Review: elections + roles use picked lines only (no user text besides filtered names); the guru is inside the app's
  existing 17+ rating with `ctx.adult`; the mafia is cartoon like the underworld.
- **A party (🎉):** shifts work in a party's Free Roam (her own calls, seeded by her; a friend may ride along in the
  cruiser and gets SP for her own shift only if she holds the role); never inside a lobby activity; friends never
  frozen by her scene (golden rule 6). Party parity row in ARCHITECTURE.

## 10. Apps — the bonus (roadmap 63's SDK)

Agreed with the App Store session (§18). Each row's FACTS (name, gives, doc, eg) go in `features/apps/sdktable.js` ›
`SDK_ROWS` (so the Workshop's Book and the generated `3d/docs/apps-sdk.md` show them); careers supplies only `fn`
through `ctx.apps.sdk.add`. Rules of the box: plain data only (no functions or live objects), lists ≤ 30 rows, records
≤ ~10 keys, `fn` cheap (reads a cached table, never builds a docket per call — screens redraw often) and never throws
(returns `nothing`), list rows `cost: 40`. A row asks the SAME gate its role does (`ctx.adult`, `ctx.region`, the
switch) — never a gate of its own. Apps don't exist in Dina's mode. Never a row that moves coins, items or the save
(`appslang` holds it for every row). Optional `tier: 1..3` on a row would need a better Kumquat (decision 17).

**A new permission group "Your work"** (id `work`; one line in `sdktable.js` › `PERMS`: "The roles you hold, your
shift, and your own cases, calls and takings. Looking only."; careers' stage-1 landing adds it and tells the App Store
session):

| row | returns |
|---|---|
| `job.roles()` | list of { role, rank, rankName, since, onShift } |
| `job.shift()` | { role, place, calls, done, endsIn } or nothing |
| `job.calls()` | open NPC calls for her role near her: list of { id, kind, place (a Map place id), far, ageS } — **never a player** |
| `job.cases()` | her own docket (lawyer / judge / DA): list of { id, charge, client, hearingIn, stage } — a player client is always "a player" (a charge on another player's record is not public) |
| `job.ledger()` | her own week in the role: shifts, pay, the cap left; a racket's / a farm's take — looking only |

**Public (the world group, no question):** `world.market()` → today's crop prices { crop, price, trend } · and, ONLY if
the owner says yes (decision 19, a change to roadmap 63's approved "never another player's anything"):
`world.election(town)` → { stage, closesIn, candidates: [{ name, share }] } and `world.officials(town)` → { mayor, … },
under ONE rule: **an app may read about another player only what the game itself already shows any player standing in
that town** (the poster, City Hall's board): the name exactly as the game displays it and nothing else — no id, no
online / last-seen, no place, no coins; shares as whole percent. If the game doesn't post it on a wall, the app doesn't
get it. (An app can't send what it reads anywhere: no network, no chat, no other player — this is display only.) With
a "no", player office holders show as "a player".

**No action row.** `job.calls()` gives each call's Map place id; the app calls the existing `map.ping(c.place)` from
her press. Nothing that clocks in, arrests, rules, votes, campaigns, sells or pays — ever. And no role whose income an
app could both read AND trigger (roadmap 63's stage 5 may let apps sell things for coins through the phone's own pay
screen; careers' income never runs through an app).

**Apps makers could build:** a lawyer's case book (hearings, which defence won before), a campaign tracker (days
left, the shares), a cop's dispatch board, a nurse's shift log, a farmer's price watcher + "water today" list, a
reporter's beat (officials' decrees), a mafia "accountant" (her week's take vs the cap). **For one role:** for now the
app checks `job.roles()` itself and draws "this is for lawyers" otherwise (`job.*` gives nothing for a role she doesn't
hold — that is the real gate). A `role "lawyer"` label in the app's head (a LABEL, never a gate) may come with the
App Store's stage 3, when the Grove has shelves to file it under.

## 11. Server (golden rule 3 — the owner's word, stages 4–5)

`server/civic.mjs` on the Board, additive + backwards-compatible, a kill switch `WORLD.civic`, tests
`server/test-civic.mjs`, deployed from the head of `main` with the before / after `/world/config` lists.

| needs the server | why it can't be client-only |
|---|---|
| elections: filings, the ballot, one vote per account, results, the term's holder | one mayor for the whole world; votes must be counted once |
| office holders + titles on the name ticket (`badge`-like field, shared with the App Store's) | nobody can fake "Mayor" or "Judge" |
| decrees: the current one per town, the log | every player's town must show the same decree |
| reports + pauses + the review queue rows for roles | a client can't be trusted to pause itself |
| "lawyers / cops online" lists | finding a role holder across rooms |
| stage 6: family names + membership | shared names, one family per player |

Tables: `civic_terms (town, term, stage, startAt)` · `civic_candidates (town, term, owner, slogan, filedAt)` ·
`civic_votes (town, term, voter, cand)` (one row per voter) · `civic_office (town, role, owner, from, to)` ·
`civic_decrees (town, week, id, by)` · `civic_reports (target, role, action, by, at)`.
Limits: one write per 600 ms per account + 200 ms per IP (power's plaques numbers); votes need an account ≥ 7 days with
a username. The NPC half of the vote is computed by the SERVER from the same pure rules file the game uses
(`careers/vote.js`, bundled like power's PLACES), seeded by the term, so every player sees one result.
**Message cost:** a vote, a filing, a decree = one request each (a handful per player a term); titles ride the name
ticket that's already fetched; lawyers / cops online = one presence field. Well inside the Free plan.

> **2026-12-20 — reworked for golden rule 14 + the mayor governs** (`server/civic.mjs`, `node server/test-civic.mjs` 75 checks;
> `WORLD.civic: 0`): no account-age checks — you file and vote where you LIVE (`residentOf`: her house in the property
> registry, `homes.mjs`, else the lease / room her game reports); her campaign numbers, her record (`marks`) and her crooked
> moves (`graft.js`: each found or not at the count with the same seeded dice as the game) are clamped to the formula's
> bands; the NPC half uses the same `applyNpc` / `applyMine`; a new table `civic_policy` holds the mayor's budget + levers
> (`policy.js` cleans them) and `/civic/state` hands every player in that town the same levers; reports pause decrees AND
> policy. Other players' votes are never changed, deleted or shown.

Stages 1–3 need NOTHING from the server. Without the server (or offline), stage 4's mayor stays the NPC; advisor and
reporter work against the NPC mayor; player law (stage 5) is simply off.

## 12. Stage 6 — families + turf (opt-in, later)

A Don (§6.8) can make friends into her family (both say yes; ≤ 6). Families may switch on **Turf** (both families'
Dons agree): cartoon rivalry only — tagging a wall with the family's colour (cleaned by NPC crews), stealing the other
family's delivery van in a road event, a sit-down at the bar (picked lines). Never coins between players, never
anything to a player outside a turf-on family, never at homes. Its own plan before it's built.

## 13. Delivery — six stages, each one something a player notices

Each stage behind its own switch in `features/careers/data.js › SWITCH` (`?careers=1` / `0`; tests
`&enable=…careers`), ON with ONE What's New note when green and looked at.

| stage | a player notices | server |
|---|---|---|
| **1 — Get a job** | the engine (roles, ways in, ranks, shifts, the career cap, quit / fired, 💼 Work row, uniforms) + 👮 **cop** + 🩺 **nurse** (with the ambulance), HELP WANTED boards point to them; SDK `job.roles/shift/calls/ledger` + the "Your work" group | none |
| **2 — The courthouse + City Hall** | ⚖️ **lawyer** (defence + DA) + the bar exam, 👩‍⚖️ **judge** (Night Court), 🗂️ **clerk**; SDK `job.cases` | none |
| **3 — The other side of town** | 🕴️ **the mafia** (the Shpilkis family), 🚜 **Kugel Acres** + the Sunday market, ✨ **the guru** (18+); SDK `world.market` (+ `world.election/officials` in stage 4 if decision 19 is yes) | none |
| **4 — The town hall** | 🧑‍💼 **advisor** (to the NPC mayor at once), 📰 **reporter**, 🏛️ **the election + player mayors**, titles | `civic.mjs` (owner's word) |
| **5 — Player law** | ⚖️ Player law setting, player cops / lawyers / DA / judges / nurses / clerks on players, reports + review | `civic.mjs` reports + lists |
| **6 — Families + turf** | player families, opt-in turf | names + membership |

**Stage 1 as built (2026-12-07, `features/careers/`, OFF until looked at).** The engine, 👮 cop and 🩺 nurse, as above,
with these changes from the plan, each to come back in a **stage 1b** before stage 2: the academy is three drawn rounds at
the precinct (radio codes, the line-up, the report: the DMV test's way) — the rest-area parking course comes back with the
cruiser; a cop's shift is on foot at real doors (porch pirate, locked out, noise, a lost kid walked home, and from Officer
up the traffic stop with react's four stances + the envelope) — the cruiser, the radar hour and underworld's bust-as-SP
hook are 1b; a nurse's shift is house calls at real doors (fainted at a vort, Bubbe's "heart", the domino, "YOU again?",
the purple thumb) — the ER bedside, the bandage timing and the paramedic's ambulance (roadmap 54) are 1b. 💼 Your work is
a card in 📱 › 💼 Jobs (the app already there) rather than a row in 💬 Messages (decision 16's spirit: no new icon). Apps on
the Kumquats get the "Your work" group (`work`) + four looking-only rows: `job.roles` / `job.shift` / `job.calls` /
`job.ledger` (stage-1 shapes in `apps/sdktable.js`; careers gives the code in `careers/apps.js`; `job.cases` comes with stage 2).
The owner said yes to these picks on 2026-12-08 ("Yes, all picks").

**Taken over 2026-12-13** (a new session; the first stopped 2026-12-08). Stage 1 was text at a door with nobody there and a
navy recolour for a uniform — not golden rule 12. Before it went ON: `scene.js` stages every call (a caller out front, props,
gestures both ways, the lost boy at her side), `uniforms.js` draws the cap + badge + radio / the stethoscope + bag, the exam
is asked by the desk's own person. ON since 2026-12-13 with the "Get a job" note. Known thin spots, for 1b: the exams are
still picked questions; a caller who lies or sits is low in a sideways two-shot (the box covers him); the traffic stop's
car stands where the walk meets the road, not at a measured curb. **Order changed by the owner (2026-12-11 / 13): the
farmer (§6.10) is next, before stage 2.**

**Stage 1b, `ci/careers-world` (2026-12-20).** LANDED: the cop's cruiser (from Officer, waiting at the precinct's kerb; the
rides' cop car on duty, no impostor) + the paramedic's ambulance (from Paramedic, out front of the hospital), the callers
staged before she drives up, the traffic stop's car at a measured kerb (`fleet.js`, `scene.js`; test `careersworld`).
Still left for 1b: the radar hour, the academy's parking course, the ER bedside, exams that are played. (The lying caller:
the two-shot now aims at his head through his own tilt — core/talkcam.js › headOf; upright frames him, sideways still
sits low.) Also landed there: the town greets her by her role (`greet.js`), Officer Knish + Nurse
Faigy at work by the hour (`colleagues.js`), and the reporter's column on a board out front of the newsroom
(`newsboard.js` — §6.11's "a column where people read it"). And Glatt Mahal's produce buyer (`buyer.js`, §6.10).

**Stage 1b, the next session (2026-12-20, `ci/careers-world`).** LANDED: claimed fronts carry their own sign (storefronts ›
`assign.js › addClaimSign`); THE ACADEMY is the Parking Challenge's course (`academy.js`, parking's `addRoadTest`) and THE RADAR
HOUR an Officer's call (`radar.js`) — engine `EXAMS` / `PLAYS`; THE ER BEDSIDE (`bedside.js`: bed four inside the hospital — the
chart, the bandage ring; the nursing licence test is the same bed); THE FAMILY'S EXTRAS (`family.js`: talk / don't talk through
law's `court.js › DEFENSE_HOOKS`, the back-room card game — a stake only with `ctx.adult` —, the Capo's crew); CORRUPTION PER
ROLE (`bent.js`, `data.js › BENT`: the envelope on a stop + the family's truck, the padded bill, the killed story, the
expediting fee, the bought verdict — a growing risk, long-run test `careersworld7`); THE REALTOR'S FARMLAND (`farmland.js`,
realestate's `office.js › REALTOR_ROWS`). Still left: the bar exam played (it's still picked rounds), players in the guru's
audience (her seminar's chairs exist only on her screen — needs a design: see AGENTS §6), the grey sedan after quitting the
family, the advisor's pothole + welcome sign (the town's build code).

## 14. Where things live (for the builder)

`features/careers/`: `data.js` (SWITCH, CAREER_DAY, thresholds, every number) · `rules.js` (pure: ranks, SP, pay vs
cap, strikes, conflicts, the five fairness rules as `canAct(actor, target, action)`) · `engine.js` (shifts, clock in /
out, save) · `roles/<id>.js` (one per role: row + call table + lines) · `exams/<id>.js` (the minigames) · `work.js`
(📱 › 💼 Work) · `vote.js` (pure NPC-vote formula, shared with the server) · `civic.js` (the client for stage 4–5) ·
`pvp.js` (stage 5) · `sdk.js` (the app rows) · `index.js`. Registered in `features/index.js`, an ARCHITECTURE section +
party parity row, ONE `FEATURES.md` entry, tests below.

## 15. Tests per stage (each: `SMOKE3D_ONLY=core,platform,<these>` + the "3D full suite" on the branch with
`node scripts/affected.js`'s groups; played by hand at 390×844 upright + sideways + a pad; 2–4 screenshots looked at)

- **careersrules (node, pure, every stage):** 20,000 random career actions (shifts, rackets, farm sales, the stipend,
  exams, quits) — coins never rise past `CAREER_DAY` a real day, never from a player action, exam / filing / seed fees
  never refunded; SP thresholds; strikes fade; conflicts; the five rules' `canAct` table (every combination of
  setting × friend × blocked × offline × region × Shabbos × party × ★ × same-day repeat).
- **careers1:** apply at each desk (rule 13 menu + "Not now"; each requirement's one line); the academy + the triage
  exam pass / fail / retry once a real day; uniform on/off at clock-in/out; a cop shift's calls on the real systems
  (a porch pirate stopped, a radar stop with stances, a bust paying SP not coins); a nurse shift at both hospitals + the
  ambulance call; pay at the cap → 0 + the line; quit / rejoin one rank lower; 3 strikes → fired → reapply after 7
  days; reload mid-shift → the same calls; Shabbos → no shift; abroad → paused; Dina → none; a party's Free Roam shift;
  `job.*` rows return copies + empty when off; `appslang` green with the new rows in `SDK_ROWS`.
- **careers2:** the bar exam's three rounds; defence + DA branches; a case on court.js with the same verdict maths
  (seeded, compared with the NPC tier); Abba's gallery lines in Midwood; Night Court's sign after 18:00, rulings stay
  in the band; the clerk's windows through `addWindowHook` (+ `windowmenu` stays green); disbarred; envelopes' odds.
- **careers3:** the Fixer's 8 jobs → the call → made; rackets with a cop watching → a charge; the Don's family name
  through checkText; the card game only with `ctx.adult`; the Bureau reads the same record (phonestore's test with
  careers on); Kugel Acres builds only near, drops away; crops' grow / water / Shabbos pause / no death; prices equal on
  two pages on one world date; the tractor citation; the guru's whole arc both endings; guru off without `ctx.adult`.
- **careers4:** the election on a pinned world clock + `local-relay.js`: filing rules (each refusal's line), 50
  signatures, the poster on two pages, the rally + debate rooms, absentee + in-person votes (one per account), the NPC
  formula (pure, same as the server's), the 50/50 + the shrink under 20 voters, ties, election night, decrees' effects
  per row and their bands, never a targeted action, term limits, resign, scandal → impeachment, recall; offline mayor
  → the NPC deputy; server off → the NPC mayor; advisor against the NPC mayor; a reporter's story only from public
  records. `node server/test-civic.mjs`.
- **careers5:** Player law off / friends / everyone × every heavy action; the 10-minute switch + never mid-chase; an
  arrest only with ★ from the game; the target's own device applies it (a page that refuses an event stays clean);
  offline mid-chase; once a real day per target; ≤ 3 a day per official; blocks both ways; recusal; appeal; reports →
  pause → review → strike; the "Lawyers online" seat in court on two pages; the nurse's fast discharge accept/decline.
- **careers6:** families + turf (its own plan).

## 16. Risks, and the brake on each

- **Griefing** (the biggest). The brake: Player law off by default, the game's ★ only, the target's own device
  decides, once a day, reports pause powers server-side. If it still goes wrong: `WORLD.civic` off = every player power
  gone at once, NPC careers untouched.
- **Size.** This is the largest system yet. The brake: six stages, each switchable; the engine in stage 1 is small
  (a table + shifts); each role is a file on existing systems; no stage starts before the last is green.
- **Economy.** One cap for all careers through earn's ledger, the loop test, no coins from players, sinks never refunded.
- **Real politics creeping into elections.** Picked lines only, a fixed policy table of silly local things, no parties.
- **Religion.** The guru is a seminar + pyramid parody, reviewed against the rule; nothing holy anywhere; Shabbos
  closes shifts.
- **Apple.** No user text but filtered names; 18+ things behind `ctx.adult`; elections are a game mechanic, not real
  voting; no real money.
- **Collisions** with live sessions (purpose, phone store, App Store) and the other fleet (hotel, casino, airport):
  their `ctx` APIs + labelled hooks only; agreed names in §5.1 / §18.
- **Chores.** Nothing scheduled; nothing lost by not working; ranks never decay.
- **Phones.** Kugel Acres built only near; uniforms are clothes; no new always-on meshes or lights; the call tables run
  twice a second, not per frame.
- **A scarce office nobody can get.** Max 6 candidates, 2-term limit, the NPC half of the vote lets a small town's
  player win against a big clan of alts.

## 17. Decisions for the owner (my pick first, in bold)

1. **One career engine, every role a data row** — or each role built separately.
2. The roles: **cop, lawyer (+ DA), judge, nurse (+ ambulance), clerk, advisor, mayor, mafia, guru, farmer, plus a
   reporter** — add / drop any.
3. Stage order: **1 cop + nurse → 2 lawyer, judge, clerk → 3 mafia, farmer, guru → 4 advisor, reporter, the election →
   5 player law → 6 families** — or another order.
4. Mayor: **one real mayor per town for the whole world, elected every 2 real weeks (needs the server)** — or each
   player can be mayor in her own copy of the town (no server, but it means less).
5. The vote: **half players' votes, half the town's NPC voters** — or players only.
6. Term limits: **2 terms in a row, then sit one out** — or none.
7. What a player mayor can change: **the weekly silly decree, the tax rate ±20 %, the shop cap in a band, the welcome
   line, appointments, a key to the city — all equal for everyone, never one player** — or less / more.
8. Player law: **off by default; on = only for a ★ the game gave; the target's own device decides** — or on by default
   for wanted players.
9. The guru: **"The Kvell Method", a seminar + pyramid-scheme parody, behind 18+** — or not 18+ — or drop it.
10. The mafia: **for everyone, cartoon, like the underworld today (its card game behind 18+)** — or all of it behind 18+.
11. Office counts in power's standing: **yes, an "office" part up to 15** — or titles are only titles.
12. Pay: **≤ 2 shifts a role a real day, ≤ 500 coins a real day from all careers, nothing from players** — or other caps.
13. Holding roles: **up to 3, one public office, a cop may be in the mafia (Internal Affairs risk)** — or one role at a time.
14. Shabbos: **no shift starts on Shabbos / Yom Tov; crops pause; elections avoid it** — or roles run as usual.
15. Israel: **roles pause abroad (nothing lost)** — or some roles abroad later.
16. Where it lives on the phone: **one 💼 Work row in 📱 Messages, no new icon** (the owner's no-clutter rule) — or a Work app.
17. Apps: **the "Your work" group + `job.*` + `world.market`, read-only, no action row (apps use the existing
    `map.ping`), dispatch on any Kumquat 7 (no extra tier)** — or apps can't see work at all.
18. The server (`server/civic.mjs`, stages 4–5): **approve it with the plan, each deploy announced before and after** —
    or ask again at stage 4.
19. May apps show the names of players who RAN for office or HOLD one (mayor, judges), exactly as the posters and City
    Hall's board already show them to anyone in town, and nothing else about them? **Yes** — or no (apps say "a
    player"). (This changes one line of roadmap 63's approved rule "never another player's anything"; the App Store
    session rewords it if you say yes.)

## 18. Agreed with the sibling sessions (2026-12-07)

- **`ci/purpose`** (purpose's session): yes to the split; the five points as written in §5.1 (purpose owns
  `dressed("work")`; careers gives `roles()` with `title` / `where` + `line(id)`, and `nextShift()` with `place` as a
  town spot name + `at` + `icon`; `ctx.purpose.reference()` is false until purpose's stage 3e).
- **`ci/appstore-ugc`** (the App Store's session): `job.*` is free (row names `/^[a-z][a-z0-9]{1,15}\.[a-zA-Z][a-zA-Z0-9]{1,23}$/`);
  the group is "Your work" (id `work`), its line in `sdktable.js › PERMS`; row facts in `SDK_ROWS`, careers gives `fn`;
  no `for` line (Pip's loop word) — a `role "…"` label maybe at its stage 3, the app checks `job.roles()` meanwhile; no
  `job.ping` (return the place id, use `map.ping`); `job.cases` shows player clients as "a player"; `world.election` /
  `world.officials` wait for the owner (decision 19) under the "only what the game already shows on a wall" rule; list
  rows `cost: 40`, cheap `fn`, never throw; never a role whose income an app could read AND trigger. Its stages 1 + 2
  (the folder, the box, the Workshop) are built; the Grove is its stage 3.
- **power** (no live session): the "office" part in `power/rules.js › standing(f)` is decision 11; careers would add it
  with powerrules' loop proof kept green.
- **phone store**: no ask — the mafia's record reaches the Bureau of Beeps through `ctx.memory.notoriety()`, as its plan reads it.

## 19. Addendum 2026-12-21 — stages 5 + 6 as they FIT the game now (part 4 of `ci/careers`)

The owner, 2026-12-21: "64 should also be added and fit in as well". The plan above was written on 12-07; since then the
game grew the things these two stages lean on. This section is the builder's map: what changed, the hooks (named), and
where the plan was unclear and the SAFER reading was taken (marked ⚑).

### 19.1 What changed since 12-07 (and what it means here)
- **No 18+ switch** (owner 12-21): `ctx.adult` is always true. Nothing here is gated on it.
- **Golden rule 14** (12-20 / 12-21): the world says no — no levels, greyed rows, caps or hidden cooldowns. **What it does NOT
  lift: the protections of OTHER players — Player law's opt-in + the five rules stay exactly** (rule 14's own list). So §8.1
  rule 4 ("never the same player twice a real day", "≤ 3 heavy actions a real day per official") STAYS: it protects the other
  player, it is not a gate on her. Everything that is only about HER (the family, the blocks, NPC turf) uses people, prices,
  heat and consequences instead of counters.
- **Golden rule 5 › Corruption may pay** + **More never makes less**: the family's envelopes, a block's tribute and a cut of a
  route are GAMBLES — heat that grows with use, the Bureau, RACKETEERING (federal → Shlufy Pines) — proven by a sim
  (`scripts/family-sim.mjs`) + a rules test: expected value at or below an honest shift an hour, and minding more blocks never
  lowers her total (each adds a little less; the RISK is what grows, never a sure loss).
- **The phone has ONE door** (rule 13b): every new row goes through `ctx.phone.add({ kind })` — "notice" (a report waits, a
  sit-down is called), "owned" (her blocks). No new icon, no new top-level row.
- **What exists now that these stages plug into** (none of it existed on 12-07): the family itself (`mafia.js`, `family.js`:
  ranks, rounds, the Capo's crew, talk / don't talk, `ctx.careers.family` turf / tribute / fence / offer — used by robbery,
  finance and corporate), corruption per role (`bent.js`), the player mayor + `server/civic.mjs` (reports already pause a
  mayor's decrees: `civic_reports`, 3 accounts / 7 days → 3 days), federal prison (`features/fedprison`), the thieves' "name on
  the street" (underworld), Big Shloimy's machines + her route + the lunch cart (`features/route`), player shops, the suitcase
  trade, the boiler room (`finance/crook.js` already asks the family), the co-op boards (highlife), and the shared scandal
  engine being built on `ctx.power.scandal()` (`ci/scandal`).

### 19.2 Stage 5 — ⚖️ Player law, exactly §8
- **The setting** `f.careers.pl` (in the save since stage 1: off / friends / all) gets its row in ⚙️ Settings beside 🌐 Play
  online: "⚖️ Player law · Off" (Off → Friends → Everyone). A change waits **10 real minutes** before it counts, in BOTH
  directions ⚑ (on is as delayed as off — nobody can bait a cop and switch), and never mid-chase / mid-arrest (it waits for the
  chase to end). Old saves: Off.
- **Where it is OFF whatever the setting** (`pvp.js › safeHere()`): Dina's mode · a party LOBBY activity (Free Roam is not
  one) · Israel (`ctx.region !== "us"`) · inside ANY room ⚑ (the plan names a home, a shop counter, the casino floor — every
  interior is the simpler, safer line) · Shabbos / Yom Tov · jail, court, the federal camp · offline.
- **The ⚖️ mark**: a player whose Player law allows THIS viewer and who carries a ★ the game gave shows ⚖️ by her name — only on
  the screen of a player who holds a role that could act (a cop on shift; later the DA / a judge). Nobody else sees it.
- **The five rules as code**: `rules.js › canAct` (exists, tested) + `pvp.js` feeding it the truth of the device that decides.
  **Every heavy action is decided on the TARGET's device** ⚑: the cop's device only ASKS (a small reliable event with a nonce);
  the target's game checks her own setting, her own ★ (`ctx.law.wanted` / the warrant file), block, friend, place, Shabbos, her
  own "already today by this player" ledger and the official's pause from the server, and only then shows the chip. The cop's
  device keeps the official's side (on shift, ≤ 3 heavy a real day, the server's pause). A modified client can't make another
  player lose anything: the loser's own game decides, with the same `ctx.law.arrest(…)` as an NPC arrest.
- **The arrest** (§8.4): a cop ON SHIFT, within 8 m with line of sight, ✋ ARREST → the target sees "🚔 Officer <name>: stop!"
  for 5 s → ✋ STOP = cuffed (the NPC arrest scene, booking, court, the charges THE GAME recorded) · RUN = she has 8 s to put
  12 m between them ⚑ (measured on HER screen; getting away adds NOTHING — no charge ever comes from a player ⚑) · no answer =
  the same as running ⚑. The cop gets service points (≤ 1 a real day from players), never coins.
- **Transport — client first** (the brief's preference): inside a 🎉 group, the party's own events (`ctx.party.sendEvent`,
  `setX("pl", …)` for the mark); in the shared world (strangers, "Everyone"), the place room's reliable event
  (`ctx.mp.event("pl", { to, … })`) — a few an hour per player at most (golden rule 11 (c)). The relay is a pipe; it decides
  nothing.
- **The server** (`server/civic.mjs`, additive, its OWN kill switch `WORLD.plaw` 0 → deployed OFF first): only what a client
  can't be trusted with — **reports + pauses for every player-facing role** (the `civic_reports` table and its 3 / 7 / 3 rule,
  widened from "the mayor" to "any official, by player id") and a read `/civic/plaw?ids=` → which of these players are paused.
  Stores player id + numbers only. ⚑ **Without the server (off, or unreachable) heavy actions are OFF**: nobody can be sure an
  official isn't paused, so nothing heavy happens (§11: "player law is simply off" without it). Help actions and everything NPC
  go on. So stage 5 can land ON in the game and stays dark until the coordinator switches the relay on.
- **Reports**: after any heavy action the target gets ONE quiet 💬 row in 📱 ("Officer <name> arrested you · 🚩 Report") for
  24 h (`ctx.phone.add({ kind: "notice" })`); a report → the server; 3 different accounts in 7 days → that official's powers
  over PLAYERS pause 3 real days (NPC shifts go on). A report never pauses anyone's own play.
- **The DA / a judge versus a player** (slice 3): only when her setting allows that official, only for the charges already on
  her sheet, only through law's own court (`law/court.js › DEFENSE_HOOKS`, the hook careers already uses): before the hearing
  her cell offers "a player at the DA's table / on the bench tonight" (default: the NPC); the official's device shows the case
  and picks INSIDE the band the game computed (lenient · standard · strict) within 60 s; her own game applies it through the
  same `deliberate()` maths. Appeal once, free, to Judge Pfeffer (the NPC rerolls the standard).
- **Scandals** (`ci/scandal`): an official paused by reports, a bench envelope found — careers calls `ctx.power.scandal()` and
  emits `careers:scandal { kind, role, town }` for the shared engine to pick up. No second copy.

### 19.3 Stage 6 — the family + turf, as it fits now
- **Rising in the family (NPC play, works alone, offline)** — on top of the ranks that exist: **THE BLOCKS.** Midwood's streets
  are cut into a handful of named blocks (data, placed from the town's own spots); each "belongs" to the Shpilkis family, to
  the rival **Farfel crew** (Lakewood's cartoon outfit, mustard tracksuits) or to nobody. A Soldier is handed a block to MIND:
  its shops are offered "insurance" by a PERSON at the door — the shopkeeper's react facts decide (pays · argues · calls the
  cops). A Capo calls SIT-DOWNS (picked lines at the back table of Shpilkis Appetizing; Aunt Frumie knits) to take a block from
  the Farfels without a fight — a cartoon: who brought the better kugel, who blinks first. The Don names her family
  (`accounts/rules.js › checkText`) and holds the books. **Every coin is a gamble** (rule 5 › Corruption may pay): a block's
  heat grows with every take (the Bureau of Beeps' van on the block; one day the shopkeeper wears a wire), and the Bureau's
  case adds up across blocks: enough and it's **RACKETEERING — already a federal charge** (`fedprison/data.js › FEDERAL`
  matches "RACKETEERING (CARTOON)") → law's court → Shlufy Pines.
- **Real things she owns** (offers + consequences, never another player's loss): her vending machines on a block (`ctx.route`):
  whoever owns the block offers to "look after" them for a cut of each collection; say no and now and then the crew jams one
  (`ctx.route.thieves.rob(id, share)` — the route's own thief path). Her lunch cart's corner (`route/cart.js › pitchPos`) and her
  player shop (`ctx.playershops.mine()`) get the same visit. A member of the family that owns the block is left alone.
- **Turf between players (slice 5, opt-in)**: a Don player may make a FRIEND a member (both say yes, in a 🎉 group); membership
  is a mutual record in both saves ⚑ (no server table — the brief's "prefer client-only"; the family's name is filtered by
  `checkText` and shown only to friends). Two families' Dons may both switch on **Turf**: cartoon rivalry only — a block's
  colour on the wall, a sit-down (picked lines), "borrowing" the other family's herring van in a road event. A block that flips
  gives STANDING (service points in the family) — never coins, never anything from the other player's wallet or things, never
  at homes, never to a player outside a turf-on family, never in Dina's mode / Israel / Shabbos.
- **Cartoon lines (hard)**: no guns in her hands, nobody shot, no gore; threats are comedy ("It'd be a shame if something
  happened to this… rugelach"); no child at any crime; nothing holy anywhere (no shul or seforim store on a block's list).

### 19.4 The hooks, by feature (⚠ = an ask of another branch)
| feature | the hook |
|---|---|
| law | `ctx.law.wanted` (★ the game gave) + its warrant file; `ctx.law.arrest(charges, { onFoot })` on HER device; `ctx.law.addCharge` (RACKETEERING exists); court's `DEFENSE_HOOKS` (the player bench / DA, the appeal) |
| fedprison | read only: `ctx.fedprison.isFederal(c)` (RACKETEERING is), `.serving`, `.term`, `.contacts()`, its `fedprison:sentence` / `fedprison:release` events. ⚠ **ask of `ci/fedprison`**: (1) the `fedprison:sentence` event to carry the charges (so the family knows a soldier is inside and holds her rank); (2) a visiting-room row hook, e.g. `ctx.fedprison.addVisit(def)`, so Aunt Frumie can visit (herring, the family's word). No edit of fedprison's files. |
| underworld | her "name on the street" (`pickpocket.js › streetName`): careers adds ONE public getter `ctx.underworld.streetName()` (a line) — a big name makes a block's shopkeepers pay sooner and the Farfels keep away |
| robbery / heist / partners / crime | `ctx.careers.family.turf / tribute / noticed` (exist) answer per BLOCK and per crew; robbery's family file keeps calling the same API |
| route | `ctx.route.thieves.targets() / rob(id, share)` (a crew jams a machine she didn't protect), `route:collect` (the cut on a protected machine) |
| playershops | `ctx.playershops.mine()` / `fronts()` — which block her shop stands on |
| trade | the broker who "knows a guy": a member hears of a quieter green lane — named for later (`ctx.trade` read only) |
| finance / wallst | `finance/crook.js` already asks `ctx.careers.family.member()` — unchanged |
| highlife | the co-op board minds dirty money: a Don's envelopes as "where's this from" money — through `ctx.highlife` if it exposes it, else later |
| power / react / purpose | `ctx.power.scandal()` + `careers:scandal`; react facts decide the shopkeepers; status stays power's rung + react |
| scandal (`ci/scandal`) | emits only: `careers:scandal { kind: "family" \| "badArrest" \| "bench", role, town }` + `ctx.power.scandal()` |
| phone | `ctx.phone.add({ kind: "notice" })` (a report row, a sit-down called) · `{ kind: "owned" }` (her blocks) |
| settings | one `addMenuItem("settings", { id: "playerlaw" })` row beside multiplayer's "online" |
| server | `server/civic.mjs`: `/civic/plaw` (paused read) + `/civic/report` widened to any official; `WORLD.plaw` kill switch |

### 19.5 Slices (each lands on main when green)
1. this addendum · 2. stage 5 client: the setting, the ⚖️ mark, the rules as code + a rules test, a player cop's arrest of a
consenting wanted player (two clients) · 3. the DA / judge versus a player + reports pausing powers + the server (READY TO
DEPLOY) · 4. the blocks + rising in the family alone, with `family-sim.mjs` · 5. friends in the family + opt-in turf (two
clients) · 6. what is left.

### 19.6 Log + hand-over (2026-12-21, part 4)
**Landed:** slice 2 (⚖️ Player law's client + the relay's `/civic/plaw/*`) and slice 4 (🕴️ the blocks, alone) — see the
careers entry in `3d/FEATURES.md` and ARCHITECTURE › Careers › "⚖️ Player law (stage 5) + 🕴️ the blocks (stage 6)".
Pictures `3d/docs/qa/careersplaw-{mark,chip}-*`, `3d/docs/qa/careersturf-{map,door}-*`. Sim: `node scripts/family-sim.mjs`
(a year: greedy −9.6 / min, patient +3…+6.5 / min, one block +5.8…+9.5 / min, an honest round 20–31 / min; gross a cycle
by blocks minded 44 · 84 · 121 · 155 · 187 · 216). **The relay part is written + tested, NOT deployed**: `WORLD.plaw: 0`;
until the coordinator deploys and switches it on, nobody sees the ⚙️ row and nothing heavy can happen.

**Left — slice 3 (the DA / a judge versus a player):** the relay already takes `kind: "prosecute" | "judge"` (`PLAW_KINDS`)
and `plaw.targetWhy` / `canAct` already decide them. To build: (1) in `pvp.js`, a DA / a judge ON SHIFT in the same
courthouse as a booked player whose setting allows them gets a ✋ / 💬 "the docket" row (her ask rides the same `x.pl.a` /
`pla` wire with the aid); (2) on HER device, before her hearing, the cell asks once: "a player at the DA's table / on the
bench tonight?" (default the NPC; the judge ONLY if she picks a player judge — plan §8.4); (3) the official's device shows
the case (her charges only) and picks lenient · standard · strict within 60 s → the reply; (4) her game turns that pick into
the court through law's `court.js › DEFENSE_HOOKS` (an option whose `outcomes` are the band's — never better or worse than
the band law computes for that sheet); (5) "Appeal to Judge Pfeffer" once, free, after a player judge's verdict (law's NPC
re-roll — a second hook, or ask `features/law` for a `court.appeal()`); (6) a bench envelope found = `careers:scandal
{ kind: "bench" }`. Test: a third two-page test like `careersplaw` (the cop books her, the DA argues, her court applies it).
**Left — slice 5 (friends in the family + opt-in turf):** client-only on the party wire: a Don player's "🤝 Make her family"
on a friend in her group → both say yes → each save keeps `turf.fam = { don: fid, name }` / `turf.members: [fid…]` (≤ 6);
a family's name (picked, never typed) shows only to friends. TURF (both Dons switch it on, in a group): a block's colour on
the easel map + a small painted tag on a wall at the block (local, seeded by the group), a sit-down between the two players
(picked lines, each on their own device; the result is STANDING — family SP — never coins), "borrowing" the other family's
herring van in a road event. Never at homes, never to a player outside a turf-on family, never in Dina's mode / Israel /
Shabbos, no coins or items between players. Test: two pages (two Dons) like `careersplaw`.
**Also left:** the store note's lines for Player law + turf (sent to the coordinator — `store/RESUBMIT_18PLUS.md` is the
coordinator's), the What's New note for Player law (when the relay's switch goes on: "⚖️ Player law — let player cops arrest
you, only for what the game saw. Off unless you turn it on."), fedprison's two hooks (asked of `ci/fedprison`, §19.4).

### 19.7 Log + hand-over (2026-12-21, part 5)
**Landed:** slice 3 (the DA / a judge versus a player), fedprison's two hooks on careers' side, slice 5 (friends in the family +
opt-in turf), graft sized the crimepay way, robbery4's stale check. See the careers entry in `3d/FEATURES.md`.
- **Slice 3 as built** (⚑ = the safer reading): her DOCKET opens on law:arrest and closes on law:verdict (a small timer keeps the
  wire while she's in the booking / cell / courtroom scenes, where "hud" may not run). The docket's mark rides `x.pl.k` / "plm".
  The official's way in is a 📱 notice row "⚖️ The docket" (no pop-up, no ✋ — the courthouse is a room). ⚑ The judge kind
  always recuses a FRIEND (canAct) — "unless she picked her by name" isn't built: her pick at the plea comes after the ask.
  ⚑ No per-case "a player on the bench tonight?" question (no new pop-ups): her SETTING is the consent for the DA (like the
  arrest); the judge's ruling is only an OPTION at her plea (take it or plead as always) + one free appeal BEFORE anything is
  levied (law/court.js: `opt.appeal`, additive). Bands = law's own plain pleas (`plaw.bandsFrom(DEFENSE_POOL)`): the DA's picks
  are law's own court-event mechanics (drop / nothing / the annoyed nudge). Late picks (after her plea / events) simply don't
  apply — the NPC keeps the case. Service points: ≤ 1 a real day from players across ALL court work (`plSpC`), never coins.
- **Fedprison**: `fedprison:sentence { charges }` → `blocks.js › fedWord`; Aunt Frumie = `FRUMIE_VISIT` via `ctx.fedprison.addVisit`
  at boot (words only). `s.n.fedHeld` only picks words (nothing takes a block while she's away anyway).
- **Slice 5 as built**: `turf.fam` in the save (`famfriends.cleanFam`); the wire is `ctx.party.setX("fam", { n, d, of, t, i, y, s,
  sy, r })`; ✋ spots MAKE … FAMILY / JOIN / SIT-DOWN WITH / SIT DOWN; 📱 her blocks' owned row carries the name (cycled from a
  list), turf on/off (10 minutes) and Leave. ⚑ A friend needs no role to be family (a Don is mafia rank 5). ⚑ A sit-down needs
  her to stand on a block (blocks.js › blockAt). A block is named by its first OPEN shop, unique in the town (turf.js › blockName — never a "Coming Soon" / "For Lease" sign; none open → its avenue), the same in 📱, on the easel map and in Shmerel's lines; her family sits above the blocks in 📱. The rival's colour is on the LOSER's map only (teal); the winner just has her
  own colour. NOT built: the painted wall tag, "borrowing" the herring van in a road event.
- **Sims**: `node scripts/family-sim.mjs` — per played HOUR at the Don's rank: greedy −575 · daily −523 · patient +387 · one block
  +570 (the bar 951); with turf (standing only): ≤ +150/h. Graft (4,000 × 28-day terms): a take 1 day in 5 ≈ +55, every day ≈
  −135 (money-benchmark: +203/h · −318/h).
**Left (part 6):** a bench envelope found = `careers:scandal { kind: "bench" }` (no player bench envelope exists yet); the
herring-van road event + a wall tag for player turf; finance's crooked plays (30–70 through payCareer) are sized in finance's
own files (`finance/rules.js › take` — its claw) — measure them in the benchmark when finance's builder is next on.

## What's New notes (ready, one per stage)
- Stage 1: `{ id: "careers1", kind: "big", title: "Get a job", where: "The precinct · the hospital", text: "Join the force or the night shift at the ER. Ranks, a uniform and real calls." }`
- Later stages: one each, written when they land.
