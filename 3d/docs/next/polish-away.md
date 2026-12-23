# 🧳 The big polish: everywhere else she can go (`ci/polish-away`, roadmap 92)

Tool: `node scripts/looktest/away.js <places|all> [noon,night]` photographs every away place with the game's own camera and prints draws + triangles (`UP=1` upright, `RAIN=1`, `TIER=low`). `enable=all` is NOT everything in a test page (some thirty features want their own name): the tool names them all.

## What playing it showed, best first
1. **Israel was the heaviest place in the game, for nothing.** Each city's props were ONE mesh: Tel Aviv's 234,000 triangles, drawn twice a frame (the sun's shadow too) whichever way she looked. → step 1.
2. **Away places died at night.** Lit windows threw no light, the shuk had no lamps, the beach was full of sunbathers at midnight and in the rain. → step 1.
3. JFK's landside is bare ground and blank walls next to the newer places; the terminal's travellers are the old look.
4. Arrivals: she comes up the stairs at Times Square-ish with her back to it, under a sign that says LOWER MANHATTAN.
5. The crowd bunches into tight packs that march in step (Yaffo, Gordon St).

## Step 1: Israel light on its feet, and awake after dark
- `jerusalem/geo.js › Parts.build(group, mats, { cell })`: one mesh a block of ground; `nearOnly`: small things out of the picture past 150–170 m.
- `town/spill.js`: the light that falls out of shop windows, off bulbs, round a fire (one additive mesh a place, vertex-coloured, no texture, hidden by day). Towns abroad + Coney get it from the engine (`T.litFronts`); at home `storefronts` already does this.
- The shuk stands in the light of its own bulbs; Ben Yehuda + Rothschild under their strings; the sea wall's line of light; the bar's dance floor in colours.
- The beach has two shifts: the day people leave block by block at dusk (and in rain), umbrellas fold, then couples on the sand and a kumzitz round a fire (✋ SIT BY THE FIRE).

Triangles, MEDIUM, noon, every feature on, 844 × 390 (`scripts/smooth/draws.js › COUNT`):
| where | before | after |
|---|---|---|
| Tel Aviv, the Tayelet | 582k | 238k |
| Tel Aviv, Rothschild | 748k | 481k |
| Jerusalem, Zion Square | 429k | 364k |
(The rest of what's left is mostly people: the crowd picks who's near by chance, so ± 50k.)

## Step 2: arriving
`features/arrivals/`: the first look at eight places + a line about today. The square's own welcome sign (`towns/manhattan.js › welcomeAt`).

## Step 3: JFK's grounds
`airport/grounds.js` (forecourt, zebra, the Lost Suitcase, flags, waiting travellers, carts, the clipped JFK, flower beds, the night's light), the casino's back + sides dressed.
Budget: `airport` allows 120k triangles + her car on the kerb; the first version was 13k over. Now 136.9k of 137.5k: small things in blocks, only within 65 m. There is NO room left at JFK: something new there has to replace something.

## Step 4: the crowd
Nobody is put back at the very END of a street any more (`homes/crowd.js › respawnNear` held them there: 31 of 393 on one exact spot at the end of Gordon St, now 0).

## Step 5: the people in rooms
Terminal 4½, the hotel lounge, the plane, Ben Gurion, the Stock Exchange floor and the campus hall fill up with homes' far figure (70 triangles, no arms, no face) five metres from her. `lodGeometry(fine)` is a 400-triangle one with arms, hands, eyes and shoes for rooms (LOW keeps the old). Terminal: 129k → 133k triangles. The greeters' signs no longer read backwards from behind.

## Step 6: Manhattan
- Gelt Street's 48 walkers were drawn in full 300 m behind her in Times Square-ish (`wallst/outside.js`): 480k → 320k triangles in the square.
- The towers' street floor + Gelt Street's five buildings had blank walls on every side but the front: windows + piers (one box through the building does two sides).
- The square has its own welcome sign.

## Step 7: the sky
Golden hour → sunset: the sky's fill goes lilac while the sun goes orange (`atmos/sky.js`, everywhere in the game). Both were orange: walls, paving, faces and shadows were one flat terracotta.

## Step 8: a reason to come back to the beach
`telaviv/fire.js`: a guitar round the fire; sit down and somebody tells a story, another one each evening (seven). Not on Shabbos, not in the rain, pays nothing.

## Decided
- The Sandy Shekel's dance floor stays as it was on Shabbos (`ci/telaviv`: "Tel Aviv stays open"); the new fire doesn't burn then.
- The first look at a place runs once a save, five seconds, ends at a touch; no setting for it (`prefers-reduced-motion` skips it).

## Left, best first
1. A real phone: nobody has seen any of this on one. Numbers here are draws + triangles from a machine without a graphics chip.
2. Jaffa Gate is now mostly people: 21 full bodies of 5,800 triangles each within 30 m (`homes/crowd.js › near`, jerusalem `max: 34`). Passed on to polish-home / newlook.
3. Coney's forecourt between Surf Ave and the boards is a big bare floor when no lot stands on it.
4. The casino, the hotel lobby, the theaters, the arcade, the yeshiva: looked at, not worked on.
5. The farm at night: dark beyond the barn's lantern.

## Step 9: the sky weighs what's in it
Our drifting clouds (`atmos/sky.js › layoutClouds`) were 132 puffs a frame in every outdoor place, whatever the weather: on a fair day 102 of them shrunk to nothing. Now `count` = the ones that are out: 10,560 → 2,400 triangles on a clear day, everywhere.
JFK's FULL test (`airport`, not `AIRPORT_PART=perf`: a part alone reads 2–3k low): main 135.8k, this branch before the clouds 140.1k, limit 137.5k.
