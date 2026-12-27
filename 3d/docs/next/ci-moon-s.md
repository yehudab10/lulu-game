# 🌍 One moon for everybody (`ci/moon-s`)

Whoever stands on the moon stands on the same one. If somebody else is up there she sees them, by username, in the suit, walking, jumping, waving, sitting at the picnic. If nobody is, the flags and footprints of whoever came before are.

**The first half works with the relay as it is. The second half waits for a deploy** (below).

## What is where (`3d/js/features/space/moon/`)

| File | What |
|---|---|
| `shared.js` | puts it together; what the other parts call: `free(x, z)`, `planted(flag)`, `walkers()`, `cloths()`, `seated()`, `oneFlag()`; on `ctx.space.moon`: `wire()` (what goes out), `wave(i)` (the emote wheel) |
| `shared-rules.js` | pure, the relay reads it too: a flag / footprints as short strings, the ring of ships, where a flag may stand, what goes on the wire |
| `shared-net.js` | who is there, moved smoothly 0.3 s behind; `listen()` → `{ n, on, walkers(), close() }` for a screen that only looks (Times Square) |
| `shared-folk.js` | the nearest as whole people, names, words, footprints |
| `shared-puppet.js` | the ground's own way of walking, led along somebody else's way; poses, the eight gestures |
| `shared-melt.js` | a whole person in one skinned mesh |
| `shared-light.js` | everybody further off: one draw, limbs turned in the shader; one more for those past 40–46 m |
| `shared-ships.js` | the others' Kneidels on the ring, each in its owner's paint; the nearest one finely (within 16 m, let go at 19 m) |
| `shared-kneidel.js` | what those two look like: the plain one, the fine one, the nose as a stretched gem |
| `shared-flags.js` | the flags, the first one's sign |
| `shared-shade.js` | the shadows of all that, laid on the ground once; those who walk get theirs anew every frame, in the same draw |

Relay: `server/moon.mjs`, its tests `server/test-moon.mjs`, rows in `world.mjs`, `mp-worker.js`, `local-relay.js`. Outside those: one row at the end of `myPose()` in `features/multiplayer/index.js`, one import in `moon/all.js`.
Tools: `scripts/space/moon-shared.js` (pictures with made-up people), `scripts/lib/moonpage.js` (a test page onto the ground without the flight). Tests: `moonshared`, `moontwo`, `moonblock`.

The jars (`JARS` in `moon-data.js`, `?moonjars=1`): `jar.js` what stands there and what she does with it · `jar-look.js`, `jar-things.js` the jar, the eight things, the glint · `jar-paper.js` the sheet she writes on and reads · `jar-rules.js` the filter (pure; the relay reads it) · `jar-net.js` the relay · `jar-keep.js` what is saved, the row in the phone (loaded from the start) · `jar-home.js` the shelf and the book over her bed · `jar-site.js` the site's own jars, every line · `jar-desk.js` the staff's list · `jar-data.js`, `jar-names.js` numbers and names. Her handwriting is `3d/assets/fonts/patrick-hand.woff2` (24 KB, SIL Open Font License beside it), loaded with the first sheet.

## The wire

No new message and none more: the same update five times a second, with `w = ["moon", x, z, yaw]` and `f = [what she does, 0, height in 8 cm, landing place 0–15 + 16 × the cloth she spread + 32 × her ship's paint]`. Paint: 0 = the company's (whoever flies as crew or guest); else 1 + hull color + 5 × nose, her own rocket's from `site/livery.js`. **The name painted on it isn't sent.** Anything past 60 counts as nonsense. That makes the relay put her into the room `WTMOON` (40 people + 40 listeners, then a second room: people in different rooms don't see each other, and a listener hears only the first).

- **Old copies of the game**: her place on the road goes out as `null` while she is up there, so neither the 2D game nor an older 3D copy puts her on its highway (`moontwo` listens in the lobby as an old copy).
- **Everything that comes in is clamped or thrown away** (`moonshared` feeds nonsense). Nothing anybody typed is shown but the filtered username.
- Nobody can push, stop or take anything: others give way on her screen only.
- Her flag is also a note in the room (30 minutes), so whoever is up there sees it at once, without the relay's table.

## Whoever she has blocked

isn't there: no figure, name, word, wave, ship, cloth, seat, flag or print, not in `walkers()` and not on Times Square (`shared-net.js › called()`, `hides()`; test `moonblock`, two real accounts).

- She is known by the username the server gives for her ticket (or by the friend's id she had), compared with both names of a block. With "Other players' names: Off" it is asked for all the same, just not shown.
- **Hidden until it is clear who it is**, but only for somebody who has blocked anybody: others then appear a second or two later than for everybody else. Without a ticket after 4 seconds she counts as somebody without an account.
- A block made up there works at once; for up to 6 seconds, until the server has said the username, no stranger is drawn at all.
- Flags in the room's notes carry no name. If their owner isn't there and was never seen, somebody who has blocked anybody doesn't get them; with `moon: 1` they come from the relay with a name anyway.
- A name she has *reported* can't be resolved on her device any more: if she has blocked anybody, that player stays hidden as well.

**What can't be recognized: a player without an account** (or whose client sends no ticket). There is nothing to know her by, so somebody blocked who comes back without an account stands there as a color and a number. The same goes for the rest of the game's multiplayer.

## What it draws

Worst view: 8 people near and 4 far, 12 ships with her beside one of them, 40 flags (LOW shows 16), the first one's sign in sight, the nearest person's live shadow counted. Measured with today's body and with the new Lulu's (she is lighter, and one draw more); the worse of the two counts:

| | draws (limit) | triangles (limit) | whole people | the ship beside her |
|---|---|---|---|---|
| LOW | 10 (10) | 11,862 (12 k) | 1 | – |
| MEDIUM | 15 (20) | 23,874 (25 k) | 1 | 2,374, with something on its nose up to 2,610 |
| HIGH | 24 (30) | 42,705 (45 k) | 2 | 3,986, with something on its nose up to 4,642 |

(Measured on 728314740 at 844×390, the new Lulu's draws just before it.) An earlier count (LOW 10 draws) had left out the first one's sign: with it LOW stood at 12. Sign and shadows are one draw each now. **With more than eight near**, each costs 400 / 602 / 772 more, so ten and more at once go a little over on LOW and MEDIUM (LOW 12.7 k with eleven light ones).

**LOW has nothing to spare**: whatever is added there has to be saved somewhere else. It shows two labels at most, one while the sign is in sight and the nearest is a new Lulu; a word takes the place of the speaker's name. `Shared.sharedDebug.bill()` counts it. Its own time: 0.3–0.6 ms a frame on the test machine; the longest single frame 20 ms on LOW, 38 ms on HIGH, once, when forty flags' shadows are laid (measured in the first round).

**Hair.** Everybody has some, whatever comes in: no style or one nobody knows gets the plain hairdo; one whose model has still to be fetched too, until it has come. A heavier hairdo is welded coarser until it costs no more than the plain one (`shared-melt.js › MOST`). Whoever is a few steps off has a hairline, and black hair is lifted a little, or it would be gone before a black sky (`shared-light.js › hairOf`).

**The ship beside her** comes up out of the plain one in 0.45 s, grain by grain; the plain one goes when all of it is there.

All shaders are made during the coast, hidden (`shared.js › make`); `moonshared` checks that nobody's arrival needs a new one. After a refresh on the ground it is all made at once, behind her closed eyes.

## 📮 Hand-over: the relay (coordinator)

`WORLD.moon` ships **0**: `/moon/*` then answers "off", and the game asks it nothing.

1. Merge, run `node server/test-moon.mjs`, `test-world.mjs`, `test-accounts.mjs`, `test-farmpens.mjs`.
2. Start **Deploy Shared Road worker** by hand with `moon: 0`.
3. Check: `/world/config` shows `"moon":0`; `/moon/config` says `{"v":1,"off":1}`; `/moon/list` says off; a normal drive and a friend's car as before.
4. Set `moon: 1` in `server/world.mjs`, deploy again. Check `/moon/config` (`cfg` is there) and `/moon/list` (`"list":[]`).
5. One account flies up and plants: 20 s later, or when she climbs back in, `/moon/list` holds one row with her username and `first` is she.
6. Back out: `moon: 0`, deploy. The table stays and nobody asks for it.

No migration: the same Board object makes two small tables, `moon` and `moon_first`, the first time it is asked.

**What it costs.** A visit to the moon: 1 list, 1 put (2 if she plants again), 1–2 room notes, 2 room joins (there and back). Nothing while nobody flies there, no polling, no message more per hour of play. A list reads at most about 40 friends + 2 × (flags shown + 10) + 500 places, so **up to about 700 rows, plus a name for each flag**; that is the number to watch on the Free plan, and `CONFIG.spots` (500) is the knob. A put writes one row and its three index entries. One row an account, about 400 bytes, 20,000 rows at most.

**Two things to know**
- *The 20,000-row cap.* Finding the oldest reads the whole table (no index on `at`: that would be one more row written every put). So 100 go at a time: 20,000 rows read once every hundred new accounts, 200 each.
- *"First one ever" can be claimed by hand.* The relay sees an account and a flag, not a flight: a hand-made request from any account can be the first. To give it back: `DELETE FROM moon_first` (the next landing is first), or put the right `pid` in. The best moment to turn `moon: 1` on is therefore together with the release.

**About people**: a row is the account's id, a flag (one of 8 cloths, one of 4 hems, a place, a turn), up to 300 signs of footprints, two times. Shown: the username, never the id. Deleting the account deletes the row; the sign then says "Somebody. Didn't leave a name." Whoever is blocked, either way, isn't in her list.

## 🫙 Hand-over: the jars (coordinator)

**ON since 2026-12-27, `moonjars: 2`, on the website only** (the owner's word). The game asks for 2 AND for a website (`jar-net.js › switchOn`, `voice/gate.js › onWebsite`): in the iPhone app nothing is asked, left or found, until the owner says so after Apple's yes. Never send 1: older copies of the app would switch it on. To let the app in: take `onWebsite()` out of `switchOn`, the JAR NOTES line into Apple's notes, the App Privacy row, `privacy.html`.

Their own switch, `WORLD.moonjars`. At 0 `/moon/jar/config` answers "off", the game asks nothing, and the jars up there are the ones from the people of the site. Nobody is offered to leave one. It doesn't need `moon: 1`.

1. Merge, run `node server/test-moonjars.mjs` (and the four above), deploy with `moonjars: 0`. Check `/world/config` has `"moonjars":0`, `/moon/jar/config` says `{"v":1,"off":1}`.
2. **Before 1**: the lines in `store/RESUBMIT_18PLUS.md` (JAR NOTES, App Privacy) and `privacy.html` are in this same landing. While it is 0, leave the JAR NOTES line out of what goes to Apple.
3. `moonjars: 2`, deploy. Check: `/moon/jar/config` has `cfg.max` 140; one account leaves a jar, a second finds it, the first gets one row in the phone.
4. Back out: `moonjars: 0`, deploy. The tables stay and nobody asks for them; what somebody had begun to write stays on her phone.

No migration: three small tables (`moonjars`, `moonjar_reports`, `moonjar_shut`) are made the first time. At most 20,000 jars, three of one account waiting at once. A visit costs 1 look, 1 open, 1 leave, 1 news; no polling.

**Somebody was reported twice.** Their waiting notes are gone (jars and things stay) and they can put no note in. Whoever is on the Grove's staff (admin or QA in `grove_staff`: `apps.mjs › roleOf`) opens the Grove's review page: at the bottom, "Notes from the moon", with what was reported and what was taken out. **Let them write again** clears the two reports; **Keep it closed** leaves it and puts them at the end. A reviewer can't decide about her own notes. By hand: `POST /moon/jar/review/list { pid, sec }`, `POST /moon/jar/review/done { pid, sec, b, let: 1 | 0 }`. **Nobody is told that somebody waits**: look now and then.

Which reports count: only from whoever opened that jar, one an account for each writer, from an account at least a day old, two within 14 days. A second report from a brand-new account takes the note out of the reporter's book and counts for nothing.

**What still gets past the filter** (tried in `test-moonjars.mjs` and by hand). Two reports are what is left for these:
- Words pulled apart into other words: "pen is", "knee grow". "kus", and insults in other languages that aren't on the list.
- Numbers as words that sound like them: "won ate hundred"; "nine hundred seventeen five fifty five" (short); a number split over two jars.
- A place without the word street: "twelve Elm", "the yellow house by the pizza shop on 13th".
- Somebody's real name without "I'm" in front: "Chaim Goldberg from Midwood".
- Nastiness in polite words ("you are not my kind of person"); first letters that spell something; "you up?".

**Two gaps no filter closes.** Whoever was stopped can delete the account and start a new one. And a note already in somebody's book stays on that phone when its writer's account goes.

## 🏘️ Hand-over: the town (`moontown`)

`WORLD.moontown` was deployed 0, then **1** on 2026-12-27. With 0 `/moon/town/*` then answers "off" and no game asks. It lives inside `moon`: it needs `moon: 1`, and one deploy can carry both.

1. Run `node server/test-moontown.mjs` and `test-moon.mjs`.
2. Deploy with `moontown: 0`; `/moon/town/config` says `{"v":1,"off":1}`.
3. Set `moontown: 1`, deploy; `/moon/town/list` says `{"v":1,"c":0,…}`.
4. The client's own switch is `TOWN` in `moon-data.js`. With the client on and the relay's at 0 the town works from her save and from whoever is up there with her; things put down then are sent afterwards, a few at a time.
5. Back out: `moontown: 0`, deploy. The tables stay and nobody asks for them.

No migration: three small tables (`moon_town`, `moon_town_free`, `moon_town_c`) are made the first time they are asked for.

**What it costs.** A visit: 1 list, 1 hold, 1 put, 2–3 room notes; one more list every 45 s while she is within 60 m of the street. A list reads her own rows (at most 200) and her friends' (at most 80 answered); the newest 600 are read once and kept in memory until something changes. A full street's answer is about 2.4 kB. A put writes one row and its index entry. At most 40,000 rows, 200 an account.

**About people**: a row is the account's id, which of the 25 things, a turn, a place, the trip's own random name, a time. Shown: the username, never the id; nothing typed. Deleting the account removes the things and gives their places out again; the count stays. Blocked either way: not in the list. **Nobody can move or take anything**: there is no such call.

**To know**: the relay sees an account and a number, not a flight and not a price, so a hand-made request can put a sofa there without paying (six at once, then one every 4 minutes; at most 12 of a stranger's are shown to anybody).

## Left

- Not seen on a real phone, and not with more than two real players: five and more were made-up people on one page.
- The 41st player gets a second room and doesn't see the first forty; Times Square hears the first room only.
- `moon: 1` has only run on the local relay. Reads on the real one are worked out, not measured.
- LOW has no fine ship: there every one is the plain one (216 triangles), with a framed door and round corners.
- The name on somebody's ship isn't shown (it isn't sent).
- Laid shadows are one flat color, and they don't fall on people or on each other's ships.
- Footprints seen at a flat angle break up into black dots (the ground's own mesh, `ground-prints.js`).
- Names of people who sit close together overlap.
