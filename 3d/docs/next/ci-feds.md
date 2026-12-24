# 🕴️ Federal agents, and a state line you can cross (`features/feds/`, `ctx.feds`, branch `ci/feds`)

The owner, 2026-12-24: "for some situations you could incorporate maybe federal agents … integrated a little more for more serious
crimes or cross-state crimes, depending on the agency, with a different aspect to it … coordinate with the already federal system."

## What exists, and stays
| what | where | what we do with it |
|---|---|---|
| The Bureau of Beeps: phones, her record, the florist van, the knock | `phonestore/bureau.js` | one of the agencies. Its case file stays its own save; it is a card on the shared board |
| Agent Ziffer, Revenue & Regret: walks behind her about the island | `richcrime/ziffer.js` | the money agency's first man (slice 2 gives him colleagues with folding chairs) |
| The raid on her computers | `computer/raid.js` | the same Bureau: never while ours is at her door |
| Federal charges → the bus → Shlufy Pines | `fedprison/`, `law.onSentence` | where a case of ours ends |
| The chase, the stars, the court | `law/` | we listen, and stop a chase at the state line |

## The state line
Two on the lap: at 10,590 m (between JFK and Lakewood) and at 15,400 m (between Lakewood and Midwood). Between them is New Jersey, everything
else is New York. A gantry, a stripe on the asphalt, a welcome board each way, two old men with a checkers table on the line (one in each state).
* A chase that reaches it is OVER for the locals: they brake at the stripe, get out and argue across it with the other state's man, for a couple
  of minutes. Drive back over it while they stand there and they have her again.
* A petty chase carried over is just funny (a little each time: "she uses the line like a revolving door").
* A SERIOUS one (3 stars and up, or a federal charge), hot money or a car she took in front of a cop: now it's interstate. Nothing happens. Later
  somebody calmer picks it up.
* Any way over counts (the tunnels, the helicopter), not only the road.

## Agencies (people, not re-coloured cops)
1. **The Line Office** (slice 1): Agents LYNE (measures everything) and DOTT (hungry, likes Lulu). A gray car that never goes over the limit and
   whose blinker has been on since 2009. They only care about things that crossed a line.
2. **Revenue & Regret** (slice 2): folding chairs, boxes, receipts. Never runs. Stocks, laundering, the island, evil fronts.
3. **The marshals** (slice 3): for people who skipped or escaped. They know her habits and are already there, eating.
4. **The Quiet Division** (slice 4): two people who only whisper. Art and jewels.
5. **The Bureau of Beeps**: there already.

## The case file (one, `store("feds")`)
Facts she really did and was seen doing: `{ k, what, from, to, at, loot }`. `sure` 0…10 is how sure they are (never shown as a number: it is the
string on the board). Stages: quiet → asking around → the tail → the visit → the plan (an operation) → closed. The clock is seconds she PLAYS:
nothing moves while she is away, on Shabbos / Yom Tov, abroad, in Dina's mode, in a group.
Cools by itself when nothing new happens; a change of clothes AND car unseen loses the tail; the evidence gone (hot money, the car) helps.
She learns it from people: a neighbor, Ima's text about the kugel she gave them, the car itself, then the board in 📱 (a notice row, once she knows).

## How it ends
Give it back (half of what crossed with her + a fee, less if she came to them) · a lawyer · somebody else's fault (may work, may not) · Dott and
a kugel (he tells her where) · the box: three gray cars at exactly the limit around her, which she can see coming, avoid or break · lying low.
Boxed in = a calm voice, a federal sheet, court, Shlufy Pines. Nothing here ever pays a coin.

## Slices (2026-12-24)
1. **Built:** the state line, the case file, the Line Office from first sign to court.
2. **Built:** the marshals (`marshals.js`), Revenue & Regret's table (`audit.js`), one board for everybody (`board.js › OFFICES`).
3. **Built, the last one:** the box measured with people at the wheel, the other ways over the line, friends.
   40 drives each with ordinary traffic (`fedsbox`): first box, careless 43 % caught, attentive 5 %; second box (a third car on the shoulder), careless 52 %, attentive 0 %.
   The trick: they come over to her side, slower than she steers (`BOX.lat`); she shows them one side and goes through the hole. Hanging back doesn't wait them out: they slow down for her (`BOX.meet`).
   More than ~40 drives on one test page go stale (every one ends at 20 s): use fresh pages, `FEDSBOX_SEED`.
   The Hollandaise Tunnel (`manhattan:tunnel`, mouth b) and the helicopter count as crossings; a chase stays behind at the river.
   A friend in her group sees the cruisers stop at the line (law's `partyUnits`), not the officers on foot; somebody near her outside a group sees the officers, the nearest car and the gray cars
   (`showMine`: three things a player). A friend who joins during a box ends it; the case waits.
4. Not built: the Quiet Division (art and jewels, two people who whisper); wearing a wire (one office's deal against another); a friend seeing the box.

## Decided
- Crossing with the cops behind her uses law's `handOver`; the chase files stay the chase builder's.
- Over the line is worth LESS than losing them well (half the take back), or every bank job would end at the paint.
- The agents are never in a group, never at a shul, never on Shabbos / Yom Tov; Dooley takes nobody from a mother's table (and Dina sits there).
- Money jokes are about chairs, boxes and paper, never about the people who have the money.
