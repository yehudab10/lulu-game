# ci/corporate — roadmap 72 (A): 🏢 the corporate world (companies, offices, the ladder, the ABA agency)

The owner, 2026-12-20: "…different companies — corporate world stuff — maybe an ABA agency and have it fit right into the
ABA stuff… another player could work there as a corporate employee, maybe a secretary, maybe some business operations.
Maybe they could work their way up to the CEO. They could have meetings in there… maybe corruption also, work with the
government… We need more connections around the game… the stock market… will tie in afterwards."

New `features/corporate/` → `ctx.corp`. Client only (nothing in `server/`). Sibling: `ci/kumquat` (Kumquat Park, the phone
maker's campus off the highway) builds ON this API — §2 is the contract.

## 1. The company model (`corporate/data.js` + `rules.js`, PURE — Node test `corporaterules`)

A company is a DATA ROW: `{ id, name, short, kind, icon, colors, town | lap, home (its front / campus), ladder (5 rung
names, its own), staff (named NPCs + their desks by the hour), books, calls (played work by rung) }`.
**Its books are plain seeded numbers** a stock market can price later (roadmap 68): `booksOf(co, day)` → `{ day, income,
costs, profit, cash, rep (0–100), staff, owes (to the town: permits, fees, fines), flags (audit, scandal, contract) }` —
the base from the row, a seeded wobble by the world's day (`ctx.worldDate`: the same books on every screen), PLUS what she
did there (her deeds are saved as small effects that fade: a good schedule +rep, a padded bill +income now / −rep when
found). `history(co, n)` → the last n days. Nothing here is coins: the books are the company's, not hers.

**What the server would need later** (golden rule 3 › standing approval; NOT built): one table `corp_books(co, day, income,
costs, rep, …)` + `corp_staff(co, role, player_id, since)` so ONE CEO / ONE books per company world-wide; a daily close
on the relay's clock; her deeds as small capped events (≤ a few an hour) the relay folds in; the shares table of roadmap 68
reads `corp_books`. Until then every player sees the same SEEDED base + her own effects.

## 2. The API (`ctx.corp`) — what `ci/kumquat` uses

```js
ctx.corp.addCompany(row)          // register a company (data row above); its office / campus is the caller's own room(s)
ctx.corp.company(id) / companies()
ctx.corp.books(id, day?) / history(id, n)    // the seeded books + her effects
ctx.corp.job()                    // her job: { co, rung 1–5, title, onShift } | null  (ONE company at a time)
ctx.corp.desk(rt, co, opts)       // open a company's HIRING / front-desk menu from any room's ✋ (rule 13: it asks)
ctx.corp.addWork(co, rung, call)  // a played-work row for that company: { id, emoji, name, at, run(rt, api) → "well"|"okay"|"bad" }
ctx.corp.effect(co, fx, why)      // move the books: { income, costs, rep, owes } (her deed; fades)
ctx.corp.crooked(co, play)        // a corruption take through the ONE risk ledger (§5) → { paid, caught }
events: corp:job { co, rung, how } · corp:work { co, id, q } · corp:books { co } · corp:caught { co, play }
```
The careers engine stays the engine: ONE role row `corp` (registered into careers' `ROLES` from `corporate/roles.js` — no
edit in `features/careers/`), its five ranks = the rungs, its shift = an INDOOR runner in the company's room, pay through
`payCareer` (CAREER_DAY 500 holds), SP + ranks + strikes + quitting as every role. A company renames the rungs
(`ladder`); Kumquat's are its own (Maven · Engineer · Keynote crew …).

## 3. The ladder (anyone; no degree for the office side)

| rung | title (the agency's) | played work (a shift = 3 of these, seeded, a reload keeps them) |
|---|---|---|
| 1 | Front desk | 📞 the phone on her desk (put through · a message · the calendar); 🚪 who gets in to see the boss (the courier, a parent, the inspector, the man with the brochure); 📅 the boss's calendar — drawn on her monitor |
| 2 | Scheduling & billing | 🧩 the CASE BOARD: match technicians to families (drawn grid: who's free when, who the child likes); 🧾 the insurer's forms (codes, hours — honest, or padded: §5) |
| 3 | Office manager | 🪑 the staff meeting (seated, picked lines; what she says moves morale + rep); 🤝 hiring (an interview she runs); the hard talk (letting someone go — kind, never cruel, never a gag) |
| 4 | Director | 🍽️ the client lunch (the insurer's rep); 🔎 the audit (the auditor in the meeting room with the binders); 🏛️ City Hall: a permit, an inspection, a bid |
| 5 | CEO | 📈 the board meeting (the books on the screen); the deal (buy a front for the holding company); the Shmooze interview |

Ranks by the engine's points (12 · 36 · 80 + 7 d · 150 + 14 d + a connection). **Rule 14 on the ladder:** no invisible
gate — she may walk into the corner office, sit in the boss's chair, read the file on his desk, try the meeting she
wasn't invited to; people REACT (the receptionist's look, the boss's line, a strike if she's staff and it was rude). The
crooked road up: getting the boss fired (§5).

## 4. The ABA agency — the first company (landing 1)

**Gold Star Behavioral Group, LLC** — "2nd floor", on a Midwood front that today says "ACCOUNTANT · LAWYER · 2nd floor"
(storefronts' fill cycle `office`; one is kept for corporate like the arcade's front: `storefronts/data.js › CORP`). One
📍 Map entry (`midwood:corp_aba`). Shut on Shabbos / Yom Tov like every office.
**The rooms** (one interior `corpOffice`, box-built on the interiors engine like the Kollege's hall, dressed per company):
the LOBBY (the reception desk, its receptionist, the waiting chairs, the logo wall, the take-a-lollipop jar), the FLOOR
(four desks in two pods, monitors that glow, phones, THE CASE BOARD on the wall), the MEETING ROOM (glass, a long table,
a screen), the CORNER OFFICE (the big desk, the chair, the window, the file). **People by the hour** (core/daytime's
hour — the same on a friend's screen): the receptionist, the scheduler, the biller, the office manager, the BCBA
supervisor, the CEO (Mr. Gelt); in at 9, lunch in the meeting room at 12, out after 6 (the cleaner at night). Each does
something (types, phones, files, argues with the printer) and has a line.
**The technician + the BCBA work FOR it** (roadmap 69; additive — a technician keeps everything she has; sessions stay
in the Kollege's Learning Lab): her clients are on the agency's CASE BOARD (their first names + her name in the slot); each
finished session gives her a SESSION NOTE to hand in at the front desk (a played moment: the receptionist stamps it;
late notes are a running joke, never a penalty); SUPERVISION with the agency's BCBA in the meeting room (once a real
week, a seated picked-line scene, +1 SP to her technician rank — `ctx.careers.addSp`); PAY DAY at the front desk (a pay
stub with her week's sessions on it — drawn; the coins were already paid by the engine: nothing paid twice). A BCBA: her
cases on the same board, the technicians' supervision is hers to give.

## 5. Corruption (golden rule 14 + rule 5 › Corruption may pay)

ONE risk ledger per company (`rules.js › crook`): every take adds HEAT that fades slowly (−1 a played day); the chance a
take is found = base + heat × step (capped); being found = a CLAWBACK larger than all she took there this month + a
strike (or fired) + the company's rep −, sometimes law's charge. Plays (numbers in `data.js › CROOK`): padded bill to the
insurer (+25, base 8 %), cooked books before the audit (+40, the audit's own roll), a kickback on the paving contract (+60,
with `ci/careers-mayor`'s hook), a bought inspector (−30 out, the permit waved), a rival's file that goes missing, getting
the boss fired (the file to the Shmooze / the Bureau: rung +1 at a seeded chance, or she's the one fired). Every take is
paid inside CAREER_DAY and is offered by a PERSON (the biller who winks, the contractor at the lunch). Found out by: the
audit, a whistle-blowing colleague, the Shmooze, the Bureau → a hearing (law), the clawback, fired, the rep. A Node test
simulates 20,000 takes: the expected value of crooked play is below an honest shift's, and never a faucet.
**Roadmap 69's line holds absolutely:** every fraud is PAPER — billing, hours, forms. Nothing is ever done to a child or a
family; a client's child is never a prop, a gag or a victim.

## 6. More companies + connections (landing 3)

**Feldstein Paving & Sons** (the mayor's road contracts; ONE hook agreed with `ci/careers-mayor`: the mayor's contract
lever names a company → `ctx.corp.effect`), **Nebech Mutual Insurance** (the agency's payer — the forms go there; the
nurse's and the body shop's too), **Shtark Holdings** (owns storefronts; the CEO's deal). Links: City Hall's windows
(permits, inspections, a bid — `addWindowHook` with an offer), the bank (payroll; a business loan), the Shmooze (a story
about the company), the DA / the Bureau (a case), the Shpilkis family (a "partner"), player shops as clients,
`ci/secrets`' trails (a ledger that leads to an office).

## 7. What friends see (golden rule 11)

The office's people by the hour (0 messages: the world clock); her at the reception desk / the board / the meeting
table as her own figure in a shared room (together's room sharing); her lanyard (a drawn uniform `career_corp`); a
company's books are seeded (the same base everywhere). Two players in one company: her schedule is his case board — the
board reads the agency's day from the seed + each player's own effects (no new relay messages).

## 8. Tests

`corporaterules` (Node: books, ladder, the corruption EV over 20,000 takes, save cleaning) · `corporate` (the agency's
door + rooms + people by the hour + the BT's note / board / supervision; `--shots`) · `corporate2` (a front-desk shift
played through; the ladder) · `corporate3` (corruption found out) + the touched `careers1`, `careersbt`, `calm`, `hudfit`,
`nolag`, `core,platform`. Pictures in `3d/docs/qa/corporate-*` (phone upright, sideways, desktop).

## 9. Landings

1. The agency in Midwood + its rooms + people by the hour + the technician / BCBA hooks + `ctx.corp` (the API above).
2. The ladder: the `corp` role, the front desk's played shift, scheduling + billing, the manager's meeting, the director's
   audit, the CEO; the corner office.
3. Paving, insurance, holding + City Hall / bank / Shmooze / DA links.
4. Corruption with its risk ledger + the long-run test.
