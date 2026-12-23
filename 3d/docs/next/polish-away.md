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

## Step 4: the crowd
Nobody is put back at the very END of a street any more (`homes/crowd.js › respawnNear` held them there: a dozen on one spot).

## Step 5: the people in rooms
Terminal 4½, the hotel lounge, the plane, Ben Gurion, the Stock Exchange floor and the campus hall fill up with homes' far figure (70 triangles, no arms, no face) five metres from her. `lodGeometry(fine)` is a 400-triangle one with arms, hands, eyes and shoes for rooms (LOW keeps the old). Terminal: 129k → 133k triangles. The greeters' signs no longer read backwards from behind.
