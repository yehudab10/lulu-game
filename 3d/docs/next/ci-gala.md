# ci/gala: the gala about herself (roadmap 100)

`3d/js/features/gala/`, `ctx.gala`, `data.js › SWITCH`, `?gala=0` off. Nothing in Dina's mode, on Shabbos or on Yom Tov.

## What a player does
Mrs. Tischler (a clipboard, no sleep) stands by the kitchen door of the Avenue M Ballroom in Midwood. She sells Lulu an evening in
Lulu's honor: a silly cause, a hall, food, a band, Lulu in ice. Half now; the rest is always more. They go straight in.

1. **The chart** (in the hall, from above, on the real tables): twelve people who know her and each other, four tables. Thumb: drag or
   tap-tap; stick: pick up / put down; mouse. A face at a wrong table says so. Any seating may be used: a fight is an ending, not a mistake.
2. **The carpet**: they come in one by one, the photographer, who sent regrets and what the card says.
3. **Dinner**: she walks about; ✋ a table says how it's going, Ima brought foil pans, the ice Lulu is melting into somebody else.
4. **Her speech**: three picks, the room answers by who's in it.
5. **The auction** of things nobody wants · a guest who's leaving with the centerpieces.
6. **The fight** at the table she got wrong: words, a cake, chairs, a cloud. She pulls people out, jumps in, or has the band play louder.
   Or nothing at all happens: perfect, and nearly boring.
7. **The bill**, about 40 coins for the cause, the paper the next day; feuds made and healed are in the next chart.

## Landings
1. Planner, chart, carpet, dinner, speech, fight, bill, paper, memory. Halls: the ballroom's side room, the TKA hotel, a penthouse she keeps.
2. The auction, the centerpiece thief, tales + a lead in connect.
3. The car's birthday: which car, how old, what happened to it, from her garage. 400 guests, a band, the cake, the present.
4. Friends of her group at a table (only if no server change).

## Files
`data.js` words + numbers · `rules.js` pure (cast, feuds, solver, money, endings; Node test `galarules`) · `street.js` the planner ·
`hall.js` the room · `chart.js` the puzzle · `night.js` the evening's acts · `fight.js` · `ice.js` · `index.js`.

## Decided
- The chart is done on the real tables from above, not on a drawn sheet: the same faces, then the same people sit there.
- Family never fights (ruckus's line): Ima at a wrong table feeds it, loudly. No child is invited.
- No waiting for a date: "It was ready before you said yes." What limits her is people: too soon after the last one, more send regrets.
- What she can't pay: the ballroom's sink (400 plates) or it's owed, and Mrs. Tischler says so before the next one.

- Three halls, no penthouse: the room would have been the same room with another name on it. The yacht may offer its deck later (a `HALLS` row).
- The auction is hers to run (the hammer), not to watch. Its odds keep the evening at about 40 coins for the cause.

## Log
- 2026-12-23: landings 1 + 2 built together (planner, chart, carpet, dinner, Mimi, speech, auction, fight / almost / nothing, bill, paper, memory, tales, lead). LOW ≈ 157k triangles / 100 draws in the biggest hall, before that 225k.
- 2026-12-23: landing 3 built: the car's birthday (`party.js`, `life.js`). LOW ≈ 170k triangles / 132 draws with 400 guests and three copies of the car.
- 2026-12-23: landing 4 built: friends of her group at the gala (`friends.js`, test `galafriends`: two pages). No server change.
- 2026-12-23, second landing (the coordinator's two points): the chart's tray is only as tall as the guests still standing need, the card
  has the rest (smaller words, then a slow scroll, if a guest has a lot to say); angry faces shake on their chair, not round the screen's
  corner; the car party on LOW 171k → 133k triangles, 133 → 77 draws (a far figure for the 400, the cake as one mesh).

## Hand-over
All four parts are built and ON. Ideas nobody has started: the yacht's deck as a hall (a `HALLS` row + ci/yacht's word), bigshot's entourage
walking in behind her on the carpet (`gala:open`), friends at the car's birthday (same pattern as `friends.js`), the portrait she bought
from herself on her wall (`ctx.art`). Not measured on a real phone: the hall with 40 guests and the 400.
