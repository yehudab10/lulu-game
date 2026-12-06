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

## Left
- (fill in as landings go)
