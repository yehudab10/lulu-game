# ci/fedprison — 🏛️ the federal prison (roadmap 78)

The owner, 2026-12-21: "Let's add a federal prison… more high-end prison for federal crimes… a little more intense than
regular prison with higher security and maybe more time spent there, maybe a nicer overall cell… build connections in
prison with other players or NPCs. Maybe plot some schemes there also."

## The shape (`features/fedprison/`, `data.js › SWITCH`, `?fedprison=0` off)
- **Which crimes are federal** — a TAG on law's existing charge strings, not a new crime system (`data.js › FEDERAL`,
  matched as substrings, like law's own `addCharge` keys): securities fraud, insider trading, market manipulation, the
  big robbery jobs (armoured car, bank robbery / the bank heist, the casino cage, insurance fraud), bribing a public
  servant / BRIBERY (an official, not the kugel fund), smuggling, money laundering, racketeering. Other features add
  theirs: `ctx.fedprison.tag("CUSTOMS FRAUD")`; `ctx.fedprison.federal(charges)` answers. Everything else goes to the
  town jail exactly as before.
- **Getting there** — law's court is untouched until a JAIL verdict: law asks its sentence claimers (`law.onSentence(fn)`,
  a tiny additive hook in `law/service.js` + one line in `court.js`). A sheet with a federal charge → the judge's
  one line ("a FEDERAL matter — the marshals take it from here") → **the marshals' bus** (`bus.js`, a skippable ~9 s
  code-built scene: the bus on a pine road, the towers, the gate) → **Shlufy Pines Federal Camp** ("Club Fed" to the
  people inside — a parody, its own name and look).
- **The place** — ONE walk-in room on the interiors engine, built from boxes (`camp.js`, baked like the roadside rooms):
  the search at the gate (the arch beeps, CO Pinsky's wand — cartoon), her cell (a real bed, a desk + lamp, a window on
  the pines), the corridor with the count line, the mess hall + the commissary window, the library (the law library
  desk), the visiting room (the lawyer's phone, the agent's table), the laundry (the work detail), the yard behind a
  fence with a tower. No door out: the room is LOCKED (`def.locked` — a tiny additive hook in the engine) until she
  is released.
- **The sentence is a playable chapter** — a day is a schedule: count → breakfast → work detail → yard → dinner →
  count → lights out. Doing the slot that's up moves the calendar (`data.js › SLOTS`: 28 days a played day); nothing
  waits on real time. First sentence 84 days = 3 played days ≈ 8–12 minutes. Repeat / more federal charges → longer
  (cap in `SENTENCE`). A clean day earns good time.
- **Shorter, honest + crooked** — 📚 an appeal from the law library (three sessions, then file: a chance that shrinks
  each time) · 📞 her lawyer (a fee that climbs each use; may fail) · 🍖 CO Brisket "loses paperwork" (a price + a
  growing chance he's being watched: caught → more days + a write-up) · 🕴️ the agent (inform on someone: it always
  works and costs her — that person is an enemy outside, the yard goes cold). All are coin SINKS; nothing pays out.
- **Out** → `ctx.onegame.home()` (her porch, a fresh run). The bills outside: Mr. Zeitlin's letter at mail call says
  what highlife's statement really says (no second, hidden punishment).
- **Reload** — the term lives in `save3d.f.fedprison.term`; a reload drops her back in the camp, on the same day.

## Slices
1. the tag + the bus + the place + a playable sentence + the four ways to shorten it — LANDED 2026-12-21.
2. LANDED with slice 1 — contacts: four inmates (Marty Fishbein the fund man, Yossel the Pen the forger, Sal Moskowitz the family's
   accountant, Hershy Tarif the customs broker) — eat at his table / work beside him / a commissary favour → a contact
   (📱 Contacts row, a letter outside).
3. other players doing time share the yard (together's shared room: `SHARED.fedprison`, the world clock — 0 messages).
4. schemes paid off outside through finance / robbery / partners, each a gamble with a sim (golden rule 5).

## Not here
No betting inside (no cards for coins or goods). No guns, no gore, no prison jokes of THAT kind, no child at anything
crooked, nothing holy as a prop. Dina's mode: nothing. US only (`ctx.region`). No new pop-ups.
