# ci/react — the world reacts (roadmap 61)

## Plan (≤ 15 lines)
1. `features/react/` behind `SWITCH` (data.js, lands OFF; `?react=1`; a test page only with `&enable=…react…`); never in Dina's mode / a party; 18+ rows ask `ctx.adult`.
2. WHO SHE IS (`rules.js › levels`, pure): 5 facts — generous · crooked · wild · feared · trusted — 0–3, from counters the game keeps (shared stats, memory's notoriety, power's rung) + DEEDS (what she did, WHO SAW IT). Facts per GROUP (street · law · bar · hall · trade) and per PERSON (the cast's records, `cast.js`: nature + relations). Her state now: sober / tipsy / drunk / high (`ctx.buzz` feature-detected via the perks it gives), power rung, wanted.
3. SITUATIONS: data rows (`situations/*.js`), the picker (`rules.js › pick`): ≤ 1 waiting, never `ctx.engaged()` / a dialog / a screen, a gap between offers, a per-row cooldown, "Not now" always, ignoring = not now. Arrives as a PERSON (on foot in a town: a passer-by says one line + ✋ TALK; in a room: the person there, ✋), or a 📱 TEXT (the 💬 pin "Someone wants a word" — answer when she's stopped). Chains via flags + "≥ N played days since".
4. STANCES (`stances.js`): kind · blunt · lie · bribe · threaten · pull rank · say what you really think; `resolve` = a score from the person's nature + the facts, no dice. Wired: Sal's haggle, the traffic stop, Big Schlomo, City Hall's Permits window (its own hook).
5. ETHICS: deeds move facts; end states are connect rows (a line, an offer, a refusal) + street lines + one line per group in 📱 › 🤝 Who knows you.
6. Tests `reactrules` (pure) + `react` (played).

## Landings 4–6 (the owner, 2026-12-06: "take it even further") — the model is shaped for them now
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

## Left
- Landing 2: buzz / power hooks once `ci/buzz` lands (state comes from buzz's boosts already; `ctx.buzz.state()` is read
  first when it exists); Sol's seltzer-only refusal for buzz to ask (`ctx.react.refused("barDrink")`).
- The street walk-up uses the town's own crowd (`LIFE.people`); in the test page nobody was within 16 m so the ✋ sat on
  an empty spot beside her (the test's fallback) — check a real walk-up in a played session.
