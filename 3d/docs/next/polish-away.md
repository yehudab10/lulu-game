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

## Hand-over (2026-12-23): a fresh session goes on from here
**State:** steps 1–9 are on `ci/polish-away`, sent to the coordinator to land. Nothing half-done is on the branch.
**Pictures** (`3d/docs/qa/polish-away-*.jpg`): `night-before` / `night-after`, `arrive-timessq`, `arrive-israel` (Tel Aviv's first frame has been moved since: not photographed again), `jfk`, `gelt`, `sunset-before-after` (top before, bottom after), `sunset-beach-highway`. All sideways; **nothing here was looked at on a phone held upright**, nor on a real phone.

**Left, best first**
1. **Tel Aviv + Jerusalem are still the heaviest places** (the coordinator's numbers: 954k + 744k triangles on MEDIUM; mine, one view each at 844 × 390 with the shadow pass, 238–481k and 364k: find out which spot + settings theirs are before believing either). What's left is mostly people: `homes/crowd.js` draws everybody within 30 m in full (a woman 5,772, a man 4,928; Jerusalem allows 34). A full body only within ~12 m, `skinFar` beyond, is the first thing to try; polish-home / newlook own the bodies.
2. Look at everything above upright (`UP=1 node scripts/looktest/away.js …`), Tel Aviv's arrival first.
3. JFK is close to its limit (`airport`, the whole file). Something new there replaces something.
4. Coney's forecourt between Surf Ave and the boards is a big bare floor while no lot stands on it.
5. Looked at once or not at all, not worked on: the casino's floor, the hotel lobby, the theaters, the arcade, the cinema, the comedy cellar, the yeshiva, the farm at night.

**Traps that cost me time**
- `runlocal.js` with a file name that doesn't exist runs NOTHING; piped into `tail` it still says exit 0. Read `--status`.
- A part of a test (`AIRPORT_PART=perf`) reads lower than the whole file. Only the whole file counts.
- `ctx.G.invT` set high in a test page = her car blinks (the crash shield): not a bug.
