# ci/manyhands: MANY HANDS (roadmap 120; DARK.md's "one world" lines and rules hold here)

**The plan**
1. `features/hands/` → `ctx.hands.open(…)`: one thing in the world, one ✋, anybody near can put her hands on it. Kinds: carry, push / pull, hold two, all at once, a chain.
2. How screens agree, no referee: each player says only HER OWN work, on the update she already sends (`d.mh`, and `d.x.mh` in a group). Everybody adds up. Work only grows, so a lost packet, a freeze or a leaver costs nothing.
3. The end is one small reliable event, and one room note so somebody who comes later sees it done.
4. More hands: quicker, on a gentle slope. One player can always finish. A lazy or wrong hand slows it a little, it never goes back.
5. First example: the minivan in the pothole. Three-page test. This lands first.
6. Then the other moments, on the world clock and a seed: the couch and the stoop, the kugel cart on the hill, the dance floor off the truck, the giant inflatable, the car on its roof.
7. Then the bonus: cheers, a high five, both names said, a photo, the Shmooze; a small share each, the same with one or six, proven in a sim (two phones side by side too).
8. Then the dark ones with their sessions: the freezer, the mansion door, the sign, the sleeping boss, the clues, the getaway.
9. Nothing in Dina's mode; quiet on Shabbos and Yom Tov; no pop-ups; no text between players; light with six Lulus on LOW.

## `ctx.hands`: the contract (for ci/oneinch, ci/hungry, ci/laptops, ci/drlulu, ci/missing, ci/weave and everybody)

One thing in the world that several players put their hands on. You give it a place and a model to move; it does the ✋, who holds which corner, the ring on her screen, the hands you
see on everybody, how far it is and the end. No `ctx.hands` (or off, or Dina's mode) → `open` gives `null`: do it your own way for one.

```js
const h = ctx.hands?.open?.({
  id: "oneinch:freezer",                       // THE SAME on every screen: that is what makes it one thing
  kind: "push",                                // push · count · hold · carry · chain (below)
  need: 30,                                    // seconds one good pair of hands takes
  at: { x, z, h },                             // world metres; or p => ({ x, y, z, h }) for p 0…1
  to: { x, z, h },                             // optional: it goes there in a straight line as it gets done
  grips: [{ x: -0.6, z: -0.9, h: 0, high: 1 }, …],   // where hands go: the thing's own frame (z ahead), h = which way she looks, high = how high she holds it. ≤ 6
  label: "🧊 PULL THE FREEZER", word: "PULL",
  can: () => true,                             // may she take hold right now
  pace: () => 1,                               // optional, 0…1: how much the work counts right now (somebody looks: hold still). From ctx.hands.clock(): the same moment on every screen
  draw(s) { model.rotation.z = s.tip.x * 0.1; },     // every frame: s = { p, pose, n, hands, tip: { x, z }, beat 0…1, over }
  done(r) { … },                               // once, on every screen that has it open: r = { mine, n, people: [{ name, me, w }], late, figures }
});
h.p · h.n · h.mine · h.over · h.hands() · h.join() · h.leave() · h.close()
```

| kind | what she does | good for |
|---|---|---|
| `push` | ✋ when the ring closes (1.4 s) | pushing, pulling, heaving |
| `count` | three, two, one, NOW, together (4.2 s) | a door, a car on its roof |
| `hold` | holds on, again and again; one alone runs between the two ends | you the lever, I the door |
| `carry` | her corner sinks, ✋ lifts it; `s.tip` leans toward whoever lags | a couch, a sleeping boss |
| `chain` | it reaches her, she passes it on; the beat goes down the line | boxes, buckets, laptops |

- **One can always finish.** One pair: `need` seconds, about a third more for the awkward kinds. Two are ~1.5 × as quick, six ~3 ×. Only leaning on it gets there too, slowly.
- **Nobody can spoil it.** Work only grows. Five who do nothing don't stop one who works. Nobody is moved, blocked or robbed. Two who want one corner: one keeps it, the other gets the next.
- **Somebody leaves, freezes, loses the line:** after 3.5 s her hands are off it; what she did stays, and whoever is still there says it for her to whoever comes later.
  When everybody has left and nobody who saw it is there, a new pair of eyes sees it from the start: keep a note of your own if it has to last.
- **`word`: six letters at most** (PULL, TYPE, PASS): it stands inside the round button.
- **An id is one turn.** Once it's done, that id stays done (that is how late screens know). Something that can happen again needs a new id each time: add the day, the week or a seed everybody has.
- **`done` runs on each screen for itself.** `r.mine` = she really helped (9 % of it, or 3 s of work). Pay and story only when `mine`. `r.late` = it was already done when she came: show it done, no cheering.
- **Names** in `r.people` are already what this player may see (her account settings, the filter). Never send one yourself.
- **A crime:** say what it is in the label (or in what a person says beside it). Her hand on it is her yes; your own law runs for her when `r.mine`.
- **Shabbos, Yom Tov, closing hours** are yours: don't open it, or `can: () => false`.
- **Film it / test it:** `ctx.hands.debug.pilot(3)` = her hands work by themselves (3 on the beat, 1 whenever, 0 only stands there, null = off).
  Three pages: `scripts/tests3d/handsmp.js`, helpers in `scripts/lib/hands.js`.

**The getaway** (`features/hands/getaway.js`): a car standing still near somebody with cops on her tail gets one button, the horn: BLOCK. On the chased one's screen each of her cruisers that comes up to it stands there 5 s, once a car (a second car: 4 s more).
It rides on `d.mh` too. The one who blocks may get cops of her own, likelier each time in a day. Nothing is paid. Nobody else is ever stopped by it.

**What it costs.** While she works: 0 messages of its own, ~30 bytes on the update she already sends (`d.mh`; `d.x.mh` in a group), up to ~110 when many have left. One extra state as her hands
go on and one as they come off (so it's seen at once), one reliable event at the end. No relay change. If the relay's events are off, everybody still reaches the end by adding up.

**A moment in town** (which, where and when from the world clock): `addMoment({ id, w, build(M) })` in `features/hands/moments.js`; the shortest example is `features/hands/pothole.js`.
Two at once in Midwood and in Lakewood, a new pair every ten minutes, 0 messages; one note in the room when it's done.

**The dark ones, with their sessions** (2026-12-24)
| with | what | who builds | stands |
|---|---|---|---|
| ci/laptops | several laptops on one enormous sign | here: `features/hands/sign.js` | built, ON |
| ci/drlulu | the sleeping boss, out past reception | they: `bossnap/carry.js` | built on their branch |
| ci/missing | the town's board, one turn a day | they: `missing/townboard.js` | built on their branch |
| ci/hungry | the door | they | offered twice, no answer: free for whoever does the mansion next |
| ci/oneinch | the dish lift in the kugel cellar jams, everybody leans (instead of the freezer, which is in her own kitchen) | they: `kugel/lift.js` | built, ON |
| nobody | the getaway | here: `getaway.js` | built, ON |

## Next (agreed with the coordinator, 2026-12-24)
**1. The sleeping boss** out of his office, asleep in his chair, past the receptionist: up to four carry, one alone drags. **Built by ci/drlulu** (`bossnap/carry.js`), not here.

**2. The bank job for a crew** (`heist/crew.js` has the frame: roles, meeting, one car, the split; only the vault is played by hand)
1. The frame, the wire and the money stay: one take, split among who got away, never more than solo. Friends in a group only. Alone: today's solo job.
2. The crew plays the solo job's room (`heist/play.js`): one shared eye.
3. The desk: she keeps the teller and the line busy by hand. 4. The door: the guard, the sign, whoever wants in, a whistle when the policeman comes.
5. The vault: the dial by hand, quiet only while the others do their part; the round door is `ctx.hands` "push". 6. The wheel: engine warm, away from the meter maid and back; bags down a "chain" to the trunk.
7. Each says only what SHE keeps busy and until when, in the group's snapshot. Two play two parts each; somebody leaves: her part is free for the others.
- The coordinator's four: every part is a thing her hands do, nobody ever waits (a quiet desk: the teller asks HER something) · the eye can be read in the room itself (the guard's head, the line turning round), not only on the HUD ·
  the vault's line dies: the take is never lost, the last known state goes on and the leader counts · upright phone from slice a on.
- Slices: **a) eye + desk + vault for two: built (`heist/crewroom.js`, test `bankcrew`)** · **b) door + wheel for three: built (`crewroom.js` › door, `crewwheel.js`, test `bankcrew3`)** · c) **reconnects: built (`crew.js`, tests `bankline`, `bankline2`)**; **the bags: built, inside the bank (vault → door, before the alarm; at the trunk it would only slow the getaway)**. `bankplay*`, `bankjob`, `bankfriends` stay green.

**3. A test that delivers the room note before the end** (`endIf`, the coordinator's fix): done, in `hands`.

## HAND-OVER (2026-12-24): done
Everything above is built. Where things are: the helper `features/hands/index.js` (contract at `open()`), a moment in town `moments.js`, the crew's bank `heist/crewroom.js` (inside), `crewwheel.js` (the driver), `crew.js` (who leads, the split), numbers and pure rules `heist/playrules.js` (CREW, DOORS, BAGS) and `hands/rules.js`.
- **Three things not to undo:** the take is full only if the vault really opened (`opened`, not "the part is done": a drop-out's part counts as done); the claim lists only who is still in the group (the host used to refuse all of it); with a crew of two nobody extra comes to the door (one helper can't hold the desk, the line and the door: the button went every time).
- **Never tried:** a real phone, a real controller, real people's timing (tests press by themselves, on the beat); the driver's lap driven by hand (the test moves the car); two dead lines at once; the bags on a wide screen.
- **Ideas, not promised:** the mansion's door on `ctx.hands` (ci/hungry was offered it twice).
