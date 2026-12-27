# 🏘️ The town on the moon (`ci/moon-w`, switch `TOWN`, `?moontown=1`)

Before she goes somebody at the site asks what she's bringing. She pays the shop's price, carries it out of the ship herself, puts it down in the next free place of a street everybody shares, and turns it. It stands there with her username on a tag. What the town has besides (lights, benches, lamps, a gazebo, more streets) grows with the count and never goes back. **Nothing comes back for it: it's a present.**

## What is where (`3d/js/features/space/moon/`)

| File | What |
|---|---|
| `town-rules.js` | pure, the relay reads it too: the 198 places, the 25 things (**their order is the save's: add at the end only**), a thing as five signs, what the town has from how many on |
| `town-data.js` | names, prices, everything that is said |
| `town-ask.js` | the question at the site; fetched when she's about to fly |
| `town-list.js` | her drawer in the save, the relay, the notes in the room; no picture in it |
| `town-things.js`, `town-mesh.js` | how it looks: one mesh, near things as geometry, all others as pictures of two triangles; their shadows in the draw that is there anyway |
| `town.js` | on the ground: carrying, putting down, sitting, tea, lamps; `over(There)` goes round `there.js` |

Relay: `server/moontown.mjs`. How to turn it on, what it reads, what it keeps: `ci-moon-s.md` › Hand-over › The town.

## Rows in other people's files

- `index.js`: `load()` puts `town.js` round `there.js` only when the switch is on; off, not one of these files is fetched but `moon-data.js`.
- `there.js`: one export, `HANDS`. `ways.js`: one `await` in `fly`, only with the switch on. `shared.js`: `r.moon.hands` when she's doing nothing else.
- `shared-rules.js`: `carry` 8, `chair` 11, `tea` 12. `shared-puppet.js`, `shared-light.js`: how those look on somebody else.
- `server/`: `moon.mjs` hands `/moon/town/*` over; one row each in `world.mjs`, `mp-worker.js`, `local-relay.js`.

## The save

`S.moon.town = { bag, own, c, said }`. `bag` is the thing she has paid for and not put down: written with the coins, so a refresh or a ride that broke off loses nothing, and she isn't asked or charged again while there is one. `own` is hers, at most 200. `c` is the highest count she has seen.

Empty hands: Mrs. Besen has put a broom or a bucket in the ship. While she carries, the basket and the mop wait by the ladder.

## Who says what stands where

Her own first, then her friends', then the newest. The relay gives the place out. If it doesn't answer, she counts herself; the thing stays where she put it for this visit and takes the relay's number the next time. Somebody she has blocked, or who has blocked her, isn't there.

## Tests and pictures

`moontown` (one page, with a refresh while she carries), `moontowntwo` (two pages on the local relay), `server/test-moontown.mjs`. `node scripts/space/moon-town-lots.js --check` after any change to the ground or the places. Pictures: `scripts/space/moon-town.js` (the street alone), `Q="&moontown=1" scripts/space/moon-there.js` (the game).
In a test, `ctx.space.debug.Ways.debug.X.bring = [shelf, thing]` is her answer; a test that sets nothing is asked nothing.

## Left

- Old flags may stand between the things; new ones can't be planted there.
- Not seen on a real phone, and with two real players at most.
