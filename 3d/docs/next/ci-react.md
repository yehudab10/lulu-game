# ci/react — the world reacts (roadmap 61)

## Plan (≤ 15 lines)
1. `features/react/` behind `SWITCH` (data.js, lands OFF; `?react=1`; a test page only with `&enable=…react…`); never in Dina's mode / a party; 18+ rows ask `ctx.adult`.
2. WHO SHE IS (`rules.js › levels`, pure): 5 facts — generous · crooked · wild · feared · trusted — 0–3, from counters the game keeps (shared stats, memory's notoriety, power's rung) + DEEDS (what she did, WHO SAW IT). Facts per GROUP (street · law · bar · hall · trade) and per PERSON (the cast's records, `cast.js`: nature + relations). Her state now: sober / tipsy / drunk / high (`ctx.buzz` feature-detected via the perks it gives), power rung, wanted.
3. SITUATIONS: data rows (`situations/*.js`), the picker (`rules.js › pick`): ≤ 1 waiting, never `ctx.engaged()` / a dialog / a screen, a gap between offers, a per-row cooldown, "Not now" always, ignoring = not now. Arrives as a PERSON (on foot in a town: a passer-by says one line + ✋ TALK; in a room: the person there, ✋), or a 📱 TEXT (the 💬 pin "Someone wants a word" — answer when she's stopped). Chains via flags + "≥ N played days since".
4. STANCES (`stances.js`): kind · blunt · lie · bribe · threaten · pull rank · say what you really think; `resolve` = a score from the person's nature + the facts, no dice. Wired: Sal's haggle, the traffic stop, Big Schlomo, City Hall's Permits window (its own hook).
5. ETHICS: deeds move facts; end states are connect rows (a line, an offer, a refusal) + street lines + one line per group in 📱 › 🤝 Who knows you.
6. Tests `reactrules` (pure) + `react` (played).

## Landings 4–6 — BUILT on the branch (one landing; the plan below is what it does)
- (4) `cast.js` 33 people · `social.js` gossip (delays family 0 / friend 1 / debt 1 / feud 2, ≤ 3 tellers, tough = quiet,
  hushed = quiet, loud = the whole group) · the 🥯 Avenue J Shmooze pin (read-only, Mute; the Kvetch's weekly line lives
  there because ci/hud took the Kvetch out of the phone) · `secrets.js` 7 secrets (overheard on foot → `secretAsk`) ·
  `hushAsk` (one nosy / greedy witness wants something).
- (5) `favours.js` 17 favours / 16 people, kinds waive · open · heat · ticket · boost · flag; earned by situation branches
  (`owe`), a kept secret (the one who let it slip), a warned / used secret (its subject), siding in an argument, an envelope
  that lands; asked in a talk (`talks.js › talk` puts "🤝 Call in a favour" first) or from the ledger's Ask buttons;
  `callIn` after 2 played days, "not this time" = their favours closed 7 days + trusted −2 told LOUD. One small addition
  outside: `ctx.connect.give(o)`.
- (6) the marks: `MARKED` (Knish → Mr. Knish at the unemployment office, Sergeant Pomerantz, Sol's seltzer, the
  Shmooze's Editor-in-Chief, Lipa + Blimi on the bench), Sol pours seltzer at the bar's drink spot after the seltzer end,
  a rival's line where she goes (7 played days), Big Schlomo's shut door after a refused call-in, `argue` on the corner
  (side / shake hands → the feud is gone from the map), Dodah Ruchie's text abroad (one a trip).
- Not built (no hook): Tuvia's tow, the teller's late fee, the doctor's note for court, Miriam the Eim Bayit's curfew, the
  realtor's first look, the gabbai (a gossip node only — paperwork, never the service); shop signs / hours changing, a
  bench or a wall with her name (no 3D prop: the marks are lines, names and doors).

## Landings 4–6 (the owner, 2026-12-06: "take it even further") — the model was shaped for them in landing 1
- People are RECORDS (`cast.js`: id, name, group, town, nature, rel { id: family | friend | feud | debt }); deeds carry WITNESSES (`w: [ids]`) so a person knows only what they saw (or, from landing 4, were told); facts per person = what THEY know.
- (4) the cast to ~30–40, where they are by the hour, GOSSIP along `rel` with a delay (a deed's `w` grows; told in the teller's voice), SECRETS (deeds nobody else saw; hers + theirs), a read-only parody group chat pin in 📱.
- (5) FAVOURS + DEBTS: each cast record gets `can: [favour ids]` wired to hooks that exist; a ledger `S.owe` { person: ± }; ✋ "ask a favour" in a talk; people call in what she owes.
- (6) the world keeps the marks: shop signs / hours, the cast moving up or out, two of the cast arguing on a corner (step in, take a side), the Kvetch pin's line about her week, Ruchie in Jerusalem has heard.
- Shared version (NOT built): friends would need the relay to carry a small per-player "reputation card" (5 numbers per group, a few public deeds) — a server change, the owner's word.

## Open source (the coordinator's decision, recorded)
- The picker is the "quality-based narrative" / storylets pattern (as in SimpleQBN, MIT) written here on the game's own bus
  (`rules.js`, ~150 lines). No dependency in landing 1. No model at runtime (no API, no key, no server).
- Only CC0 / MIT may ever be vendored; a blocked download is reported, not worked around.

### ink (`inkjs`) for LONG authored conversations — evaluation (2026-12-06, inkjs 2.4.0, looked at the npm tarball only)
- **License** MIT. **Dependencies** none (`npm view inkjs dependencies` is empty).
- **No build step: yes.** The package ships `dist/ink.mjs` — ONE self-contained ES module (no `import` lines) exporting
  `Story` and `InkList`: vendor it as `3d/vendor/ink/ink.mjs` and `import { Story } from "../../../vendor/ink/ink.mjs"`, the
  same as three.js. **Size**: 128 KB raw / ~31 KB gzipped (the runtime only). `ink-full.mjs` (248 KB) adds the compiler —
  not needed: stories are written in Inky (the free editor) and exported to `.ink.json`, which is plain data the game loads
  with `fetch` (and `sw-version.js` / `copy-web.js` must learn the new file type).
- **How a situation's `open` would hand a conversation to it** (one page):
  ```js
  // features/react/situations/<x>.js — a row whose talk is too long for 2–4 choices
  { id: "salFamily", chain: "…", who: "sal", where: "room:…", when: F => …,
    async open(api) {                       // (api = the runner: io.say / io.choose, the view F, apply(choiceKey))
        const { Story } = await import("../../../vendor/ink/ink.mjs");          // lazy: only when this row opens
        const story = new Story(await (await fetch("assets/ink/salFamily.ink.json")).json());
        // what she IS goes in as ink variables — the story reads them, never rolls dice
        for (const f of ["generous", "crooked", "wild", "feared", "trusted"]) story.variablesState[f] = api.F.lv(f, "sal");
        story.variablesState.state = api.F.state;
        story.BindExternalFunction("stance", id => api.resolve(id).ok);           // a stance inside the ink = our resolve()
        while (true) {
            while (story.canContinue) await api.say(story.Continue().trim());     // each line through the dialog box
            if (!story.currentChoices.length) break;
            const i = await api.choose(story.currentChoices.map(c => c.text).concat("‹ Not now"));
            if (i < 0 || i >= story.currentChoices.length) return api.notNow();
            story.ChooseChoiceIndex(i);
        }
        return api.end(story.variablesState.end, { flags: story.variablesState.flags, marks: … });   // back to OUR state
    } }
  ```
  The ink story owns only the WORDS of a long talk; the facts going in, the end / flags / marks coming out and every rule
  (no coins out, "Not now", one at a time) stay in `features/react`. Tests: the `.ink.json` is data, so `reactrules` can
  walk every path of it with the same Story class in Node.
- **Verdict**: fits the game's no-build rule; adopt it the day one conversation needs more than ~3 beats of branching.
  Not vendored in landing 1.

## Landing 2 (buzz + power, both on main now) — done from this side, nothing edited in their folders
- buzz: her state is read from its boosts through `ctx.perks.has` (tipsy / drunk / mellow · zoom · shvitz = high) while
  `ctx.buzz.live()`; `buzz:take` (id "drink") counts drinks → wild with the bar crowd; after Sol's seltzer end the bar's
  drink spot is wrapped from `interior:enter` (Sol pours seltzer, no charge) — buzz never has to ask `refused("barDrink")`.
- power: `power:favour` / `power:deal {made}` count → crooked with City Hall; `power:deal {exposed}` → a LOUD deed the
  Shmooze saw (the whole block knows the next played day; the chat tells it).

## Left
- Shared version: friends would need the relay to carry a small per-player reputation card — a server change (not built).
- Each person's figure is a town model in her own colours (`walkup.js › LOOKS`), not a bespoke model; a person with no
  look, or no clear on-screen spot near Lulu, means the street row simply waits (no text fallback for street rows).
- The gap counts PLAYED seconds (`K.play`), which includes driving and rooms — so an approach can be due the moment she
  steps out of the car.

## The walk-up landing (coordinator review, 2026-12-07)
- `walkup.js`: the named person walks up (8 m → 1.8 m, on a clear spot inside the frame), faces Lulu, waves, says the
  hook in her own bubble (`ctx.foot.say(…, { own: true })`); the ✋ TALK spot is on her and wins over the car's GET BACK IN
  (`first: true`); "Not now" / the end / ignored → she walks ~7 m off and is removed. Rooms: only when Lulu is within 4.5 m.
- How often: the first approach no sooner than 3 min of play into a run (`TUNE.firstGap` 180 s), then ≥ 9 min of play
  between approaches (`TUNE.gap` 540 s), ≤ 5 a played day (`TUNE.perDay`), never the same person twice in a row, and a row
  that was ignored / "Not now" rests 30 real minutes. An hour of play: at most ~6 chances, capped at 5 a played day.
- Wording: connect's pin is `ctx.connect.waitingLine()` — "🍕 A slice on the house — waiting for you at Slice of Sinai
  (from Shloimy)." (the giver's own place, `o.place`; connect's own rows read the shops' names) (`connect/data.js › PLACE` names each place); the `react` test checks the ledger + chat + pin for
  "at behind", "at at", "undefined", "null", "[object", empty names.
- 🥯 has its own bagel icon in `core/icons.js` (it showed as a pizza slice).

## The name audit (coordinator, 2026-12-07)
Every cast member who IS someone the game already has goes by that person's name, place and look, read from that
feature's data (`known.js › KNOWN`, laid over `cast.js` at load; `TEXT` for people who live only inside a room builder —
the test checks the file still names them). Where a role differs per town it's MIDWOOD's. ids never changed (saves), only
what's shown. `reactrules` checks: every mapped id resolves and the names are equal; every role below is mapped; no
invented name is one the game already gives someone (it caught "Mrs. Feldman, P.I." in hustle → ours is Mrs. Birnbaum);
no line react says still uses an old name.

| cast id | shown as | source |
|---|---|---|
| sol | Sol | interiors/bar.js › bartender |
| schlomo | Big Schlomo | interiors/bar.js › bouncer |
| chaim | Lipa | new (was Chaim — Big Chaim bowls at the lanes) |
| pomerantz | Officer Pomerantz | interiors/police.js › deskcop (+ connect › PEOPLE.desk) |
| knish | Officer Knish | new |
| ostrow | Captain Ostrow | power/data.js › CAPTAIN |
| trafficCop | The officer | new (a role: the traffic stop's officer) |
| mayor | The mayor | cityhall/data.js › TOWNS.midwood.mayor — look + Midwood Borough Hall; the NAME is withheld: react's mayor asks a crooked favour and Midwood's mayor's name is a pun on a real one (no real-world politics) |
| teitelbaum | Mr. Stempler | cityhall/lobby.js › CLERK_LOOKS.permits |
| lefkowitz | Mendel Brick (Brick by Brick Realty) | realestate/data.js › REALTORS.midwood |
| kvetchman | Yenta Kvetchman | new (her paper: power/data.js › STORY.paper, The Midwood Shmooze) |
| sal | Sal Mazel | dealers/data.js › SAL |
| moti | Shloimy (Slice of Sinai) | shops/data.js › ROOMS.pizza.midwood.server (Lakewood's is Mendy at Pizza Shmizza) |
| rubin | Mrs. Glick (Challah-Day Inn) | shops/data.js › ROOMS.bakery.midwood.server |
| tuvia | Tuvia | coach/index.js › PEOPLE.tuvia |
| teller | Rhoda (Savings & Bagel) | bank/data.js › BANKS.midwood.teller (Lakewood's is Gitty) |
| sheldon | Sheldon (East Midwood Lanes) | lanes/data.js › SHELDON |
| lenny | Sid (the TKA Hotel's bar) | hotel/data.js › BAR (Lenny is the casino's host — a different man) |
| shmerel | Shmerel (his van) | shops/data.js › BLACK |
| ima | Ima | community/lines.js › ORGS.ima |
| feldman | Mrs. Birnbaum | new (was Mrs. Feldman — hustle has Mrs. Feldman, P.I.) |
| grossman | Mr. Grossman | new |
| pincus | Mr. Pincus | new |
| gold | Mrs. Fruchter | new (was Mrs. Gold — City Hall's Mrs. Tziporah Gold, the realtor Shprintzy Gold) |
| yanky | Ezzy | new (was Yanky — Yanky's 24-Hour Makolet) |
| malka | Blimi | new (was Malka — Malka the meter maid) |
| yossi | Bentzy | new (was Yossi — the valet, the lanes' birthday boy) |
| gabbai | The gabbai | shul/room.js › gabbai |
| rebbetzin | The rebbetzin | shul/room.js › rebb |
| eimBayit | Miriam | sem/data.js › CAST.eim |
| drFeh | The doctor (Midwood General) | interiors/hospital.js › doctor + places/data.js › NAMES.midwood.hospital (St. Shloimy's is Lakewood's) |
| ruchie | Dodah Ruchie | ilhotel/data.js › PLACES.ruchie.aunt |
