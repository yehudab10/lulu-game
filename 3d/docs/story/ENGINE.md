# Story Mode: how to build a chapter

Read [BRIEF.md](BRIEF.md) first. This page is for whoever builds a chapter. The living example is `3d/js/features/story/graya/` (every tool in five minutes) and `grayb/`.
Play them: `npm run serve`, then `/3d/?story=1` → Story Mode, or straight in: `/3d/story.html?story=1&map=graya`.

## What it is
Story Mode is **a page of its own**, `3d/story.html`, with its own renderer and its own save. The open world is left, not paused. Its code never loads the game's save, law, friends or voice, so a chapter can't touch them; test `storyapp` fails on an import from outside `features/story/` (allowed: three.js, `js/input.js`, the gate).

Why (`scripts/story/measure.js`; LOW, software graphics, one run, this browser's own processes): world asleep = 585 + 214 MB (page + graphics); its shapes and textures freed in the page = 556 + 233 MB; another page = 145 + 90 MB, there in 0.2 s, back at the title in 3.3 s.

## A chapter = a folder
`features/story/<id>/chapter.js`, one line in `chapters.js`, models in `3d/assets/story/<id>/`.

```js
export default {
  id, folder, title, opening, script,                             // script = plain data, see below
  pieces: {                                                    // a street, a room: loaded in turn
    people: { files: ["people.glb"], build() {} },             // optional: this one stays the whole chapter
    room: { files: ["room.glb"], spots: { door: [x, z, turn°, lift, floor] },
            *build({ THREE, piece, models, low }) { piece.root.add(models.room); yield; return { solids }; } },
  },
  lights: { dawn: { sky, fog: [near, far], hemi: [sky, ground, i], sun: [color, i, [x, y, z]], lamps: [{ at, color, i, range, flicker }], exposure } },
  beds: { wind: { kind: "wind", vol: 0.6 } },                  // wind room fire murmur rain, or { file: "x.mp3" } listed in a piece's files
  truth: { title, text: ["…", { t: "Read more", href }] },     // the last page: what is true, what is invented
  person(spec, { models }), thing(id, spec, { models }), crowd(spec), draw(renderer, scene, camera), end(G), start(renderer, scene), light(id, secs),   // all optional: gray without them
};
```
- **Measures**: metres, ground y = 0, facing +Z, turn in degrees. `solids` = boxes `{ x, z, w, d, h, turn }`: she walks round them, they hide her, the camera stays in front of them; up to 1.15 m high they are seen over. `gray.js › grayPiece({ boxes })` makes a whole street from such a list.
- **Ground that isn't flat**: `build` also returns `height(x, z, y) → y` (`solids.js › field` makes one from a grid of heights; `grayPiece({ heights })` draws it, see graya's street). `y` = where the one who asks stands, so a house with two floors can answer for the right one. A box has its foot at `y`; what is over her head or under her feet isn't in her way. A spot's `lift` = above the ground there (a thing on a table), `floor` = the height she starts from.
- **From a table**: `table.js › tablePiece("graybox.json", "quarter")` makes a piece of the places session's table: walls, falling ground, decks, two floors, spots. Walk Segovia with `&map=segovia` (only the measures, not the chapter). Stairs are only drawn: a scene puts her on the right floor. She stops at a ledge or a drop of more than 40 cm.
- **`yield` often** in `build` (about every 5 ms of work). Everything is drawn once unseen before its door opens. **No lights in a piece**: there are 4 lamps, always, set by `lights` (another number of lights means new shaders, in the middle of play).
- **A person**: `{ obj, update(dt), pose(name), talk(on), look(x, y, z | null), hold(thing | null), dispose() }`. Poses: stand walk sit kneel crouch carry bow. The stage moves `obj` and writes `obj.userData.speed`.
- **The renderer is yours** during a chapter (tone mapping, shadows, targets); it is put back at the end.

## The script (plain data)
`{ first, again?, her, cast, things, scenes: { id: { piece, next?, light, bed, her, people, things, cam?, crowd?, noises?, set?, dark?, beats } } }`. `again` = where it begins once she has been through it. `next` = the piece to fetch while she's busy here: name it, or she waits at the door.

**A close-up** (`close.js`): something held so near that it is a picture of its own, with its own scene and shaders. In `chapter.js`: `close: { id: async (renderer, o) => start }` (`start()` makes it: `{ L: { scene, camera }, frame(dt, dry), dispose() }`); in a scene `close: "id"` fetches it while she's busy, one scene ahead. The kitchen's own table wears the same cloth. The first is the look's stone (`home/`, `look/wayin.js`): `{ turn: "stone", near: "stone", each }`, then `{ lift: true }`. If it doesn't come, the room plays the beat itself; every close-up needs such a second way. A new word on `G`: look first whether it is taken.

**Voices** (`sound.js › voices`): `voice: true` in a scene = one file for it, `assets/story/<chapter>/voice/<scene>.mp3` (mono), beside it `<scene>.json`: `{ "ima-1k2x9f": [start, end] }` in seconds. `node scripts/story/check.mjs --lines home` prints every line with its scene and its id. The id is made of the words: a rewritten line is silent until it is spoken anew. The words are always on the glass; no file, sound off or voices off (❚❚, only where there are some) = as before. Going on stops the voice, a voice never goes on by itself. Decoded it is 7.5 MB a minute, and only this scene's is kept (20 MB of sound a map). `tell`, `listen` and answers have no voice.

**Switches** (`script.switches: { named: 1 }`): what somebody may still turn off, one setting each, read with `{ if: { named: true }, then, else }`. `&off=named` in the address tries it. `&map=egypt&scene=stone` goes straight to a scene.

**Sounds of a scene**: `sounds: ["straw-1", "bed-stubble"]` in the scene = `assets/story/<chapter>/sound/<name>.mp3`, kept for this scene only; `beds: { wind: { file: "bed-stubble" } }`, `{ sound: "dog-bark" }`. In `chapter.js` `sounds: { tk: "stone-falls", rasp: ["drill-1", "drill-3"] }` = what is played for the built-in names when it is there. **Test what is drawn, not only the sums**: for days nobody who followed or was led by the hand moved on the screen, and every check was green, because the checks looked at the sums. `K.drawn()` says who isn't drawn where the story thinks they stand: ask it wherever somebody follows or is led.

**First and last page** (`dedication.js`, the owner's dedication; its words are one constant): shown once before the first evening (the drawer's `set.knows.words`; `&fresh=1` = again), then the opening line, black and silence, the kitchen. The story's very last chapter says `last: true` in its `chapter.js`: its `truth` and `credits` come first, then the same page until she taps, then the game. Nothing funny next to it, nothing else on it.

| beat | what happens |
|---|---|
| `{ say: ["mother", "…"] }` · `{ think: "…" }` · `{ note: "…" }` | a line, her own thought, a place or a year. She taps when she has read it (a note also goes by itself). |
| `{ choose: [{ t, id, set, then, to }], id, who, ask }` | 2 to 4 answers, none marked, no clock. Kept as the fact `chose_<id>` |
| `{ tell: ["We're going away", "and we can't come back"], id, to: "luna", then: [[], [], []] }` | **she says it herself**, word by word while the button is held; let go = she stops at the last place to breathe. Nothing at all is an answer too (after about 25 s). `again: "…"` = what the other one says when she stays silent. `stay: true` = silence never answers. `or: "Take her hand"` = something she can do instead (the stick, or the button on the glass): fact `took_<id>`. Kept as `told_<id>` = how many parts; `then` = a list for 0, 1, 2 … parts |
| `{ spin: true }` … `{ spin: false }` · `{ tremble: "wool", secs }` · `{ knots: 2 }` · `{ spin: "no", secs }` | **her hands** spin under everything that is said meanwhile (a line then goes on with her next twist). While it trembles, losing the beat puts a lump called `"wool"` in the thread, for the whole chapter. Knots are felt while winding. `"no"`: she won't |
| `{ lumps: { wool: [beats] }, none: [beats] }` | the thread runs through her hands again: the beats of every lump, in order |
| `{ listen: [{ who, t, at: 0.3, must: true, id }], id, ear }` | her ear at a wall: words with holes in them, whole at the crack (`at` = 0 to 1 along the wall, moved with the stick); hold = she holds her breath. A `must` line always comes through in the end (one is required). Facts `heard_<id>` |
| `{ blend: { to, pace }, id, goal, greet: [], seen: [], unseen: [] }` | walk like everybody: their pace, their way, close to them. If she stands out the light and the sound draw back; if it goes on, `greet` happens, once. Then `seen` or `unseen` where she arrives. Needs a crowd on the stage (`crowd.near(x, z)`) |
| `{ bundle: [things], on: "cloth", room: 7, as: "bundle", goal }` | she lays things on a cloth and ties it (hold). A thing's `big` is 1 to 3; over `room` the corners don't meet. Facts `in_<thing>`, and `off_<thing>` for what she took off again. The rest stays where she put it for this scene; in a later one a thing may lie by a fact: `things: { pot: { if: { in_pot: false }, at: "hearth" } }`. `says: { thing: [[who, line]] }` when it is put there, `back:` a thing a child puts back (once; the second time it leaves the cloth for good, fact `kept_<thing>`), `alone: [things]` packed for her after 45 s of nothing |
| `{ hand: "luna", wants: ["well"], id }` … `{ hand: false }` | hold = Luna's hand in hers. Let go for long and she's off to what she wants, and comes back by herself. Fact `lost_<id>` |
| `{ go: "door", goal }` · `{ take: "bread", goal }` · `{ put: "bread", at, goal }` | she does it. A ring shows where; after 30 s without getting nearer, "Take me there" |
| `{ pack: [things], max: 2, until: "door", goal }` | she takes and puts back until she goes. Facts `has_<thing>` |
| `{ hide: { spots, by: { guard: { path, see, cone, speed, look } }, secs }, goal, unseen: [], found: [] }` | she hides while they walk their way once. Both ends go on with the story |
| `{ become: "luna", was: "oro" }` · `{ led: "mose", to, goal }` | she is somebody else from here on: no cut, the camera comes down to her height; later scenes say `as: "luna"`. `led`: a big hand has hers; held, they go; let go, he stops, and after a while takes it again |
| `{ tasks: [{ at, t, id, see?, nudge?, then }], goal, idle, mark? }` | a handful of things to do in any order (`t` = what the button says; `see: [x, y, z]` = the thing itself). When she does nothing for 5 seconds they catch the eye one after the other: a dot of light at `see`, the sound `nudge`, and the piece moves it a little if it knows how (`G.stir` = the task's id). `mark: 4`: after 4 seconds the ring shows the nearest place to go. After `idle` seconds she walks to the next one by herself, its word stands there for 2.4 seconds, then it happens. Facts `did_<id>` |
| `{ pull: "label", at, secs, goal }` · `{ roll: "stone", by: [spots], secs }` · `{ turn: "stone", each: [[], [], []] }` | a slow pull (hold); a small thing rolls away; a stone turned on a table, longer each time whatever she does (`each` = what follows every turn). `idle: 12` = after that long it goes on by itself |
| `{ noise: { radio: false } }` · `{ drop: "stone", at }` · `{ hidden: "radio" }` | one of the room's noises stops or starts (`noises` in the chapter and in the scene); a thing lies there; a thing is gone |
| `{ pet: "lamb", wants: [spots], stay }` · `{ pet: false }` | an animal of the house (`pet.js`): follows her, dashes ahead, stands in the way (she goes slower, he hops aside), sniffs at `wants`. Along her own footsteps when something is between them, so no door holds him. `stay` = where he is. `walk` moves him, too |
| in a task: `cam` | its own picture while it lasts: the thing, and the face that talks. A task is offered only within 0.95 m (`near`); whoever does nothing is walked there |
| `{ pull: "…(hold)", secs, show: "bundle" }` | the thing shows it: `userData.loosen(k, t)`, or it comes up in her hands. Let go: a second long nothing is lost, and never what a third has won |
| `drill.words: [[0.14, who, line]]`, `drill.cams: [[0.36, cam]]`, `tug.hint: [who, line]` | said and cut at a depth, under her work: such a line takes no tap (`talk.aside`) |
| `{ laugh: "grandpa", with: "sandals", secs }` | without a sound; the thing on him goes up and down |
| `{ tug: "stone", from: "lamb", idle, t, alone: [] }` | the thing is in his mouth: hold = he pulls, harder and harder; let go = he drops it. After `idle` seconds by himself (fact `alone_<thing>`) |
| `{ drill: "drill", t, slip: [] }` | a hole through a stone (`drill.js`): hold and let go, evenly. Bad strokes get there too. With `slip` the hand slips at 0.62, always, and that is what is heard then. The thing shows it: `userData.show(D, dt)`. `{ spun: "stone", secs }` = it turns on its edge, quite straight |
| `{ gather: [spots], as: "armful", t, goal }` | three places in any order, hold at each; the armful grows (`userData.grow(k)`) |
| `{ lose: "meryt", along, what: [things], by, of, id, seen, none, fine }` | home behind somebody (`straw.js`): let go = a handful slides out, hold when her head comes round. Caught once at the most, then she doesn't look again. Facts `lost_<id>`, `seen_<id>` |
| `{ level: "lentils", along: [spots] or secs, words, spill: [[who, line]], id, t }` | keep it level (`level.js`): hold when it wants to slop, let go when it's calm. Three times at the most something goes over. The thing shows it: `userData.level(near the edge, phase, spilled)`. Fact `spilled_<id>` |
| `{ rock: "bowl", with: "baby", swings }` · `{ carry: "scarf" }` · `{ laugh: ["meryt", "her"] }` | rock until he sleeps (he always does) · in her hands at once · two of them. A thing with `userData.rock(x, how far)` moves its own way (dough); `on`, `off` its two sounds, `words: [[after, who, line]]` |
| `{ keep: "fist", t: "Her hand", idle: 11 }` · `{ give: "hyssop", to: "chanan" }` | a hand held for as long as the player likes, no clock; let go, or never taken, and it opens by itself (`userData.keep(k, open, t)`, fact `kept_<thing>` in seconds) · into somebody's hands, `"nothing"` = out of them |
| `{ rock: "bowl", with, sentence: [parts], until: 9 }` · `{ rest: [parts], said: 9, id, secs }` | a sentence that comes with the rocking, a piece each time she lets the bowl go; she stops, it is quiet; never begun, she talks by herself. It stays on the glass until `rest`: what is left stands there pale, the button says it, or it fades (fact `told_<id>`) |
| `{ pass: "holed", by: "senbi", words }` | a stone that turns, his turn, her turn, as long as the player likes; only leaving it alone ends it (fact `passed`) |
| `{ visit: "meryt", past: "end_of_row", stand, id }` | somebody she can go up to or walk past; nothing tells her to (fact `visit_<id>`; after 45 s of nothing she goes) |
| in `listen`: `say: true`, `move: [[who, at, pose]]` | said on her own side, whole · somebody changes places meanwhile. Fact `breath_<id>`: she held her breath nearly all the time |
| in a cam: `hide: ["id", "id-beginning"]` | blocks of the piece that aren't drawn in this shot (still walls) |
| `walk` / `to` / `speed` / `wait: false` · `face` / `to` · `pose` / `as` / `at?` (with a seat, `at` takes her onto it: `go` ends *near* a place) · `place` / `at` · `gone` | other people, or `"her"`. A place may have a person's name: whoever is put there under her own name goes to the place |
| `cam: { from, at, to?, secs?, fov?, up?: { … } }` (`up` = what is different on an upright phone) or `"free"` with `look: "spot"` (which way she and the camera are turned when it lets go: always say it) · `light` · `bed` · `sound` · `crowd` · `fade` · `wait` | the stage |
| `set` · `if` / `then` / `else` (a value, or `[from, to]`) · `to: "scene"` · `next: "piece"` · `map: "id"` · `end: true` | the way on |
| `{ bake: "loaves", n: 6, words }` · `{ toss: "pebbles" }` · `{ gaze: "Turn around", after: 8 }` | chapter 2 (`flour.js`, test `storyflour`): bread on the wall of an oven: hold till it touches, let go, take it off when it's done (`userData.bake(S, dt)`; words count every loaf twice, on and off; facts `baked`, `fell`) · one throw of five pebbles (`userData.toss(S)`) · a long look at a held picture: nothing to press, the picture gives a little, and only after a while a word says how one leaves |
| `{ sort: "sieve", by: "sight" or "touch", n, words }` · `{ clap: 12 }` · `{ drowse: [cams], lights: [ids] }` | wheat: it runs, hold when something else is under the thumb (`userData.sort(S)`; by touch a small tick, a dot with the sound off) · along with the others, no right and wrong · her eyes shut; each press (and, three times, just holding on) opens them once more on the next picture, with a little less light (facts `claps`, `awake`) |
| `{ creep: "spot", goal, by: "follower", find: { at, t, id }, id }` | she goes there like somebody who hasn't eaten: hold = slowly. Too fast for a while and somebody goes after her until she's slow again, and does nothing (fact `followed_<id>`). Slowly and close by, she sees what is at `find` (fact `found_<id>`) |
| `{ still: 6, of: "spindle", t }` · `{ share: "loaf", to: [{ who, t, id }] }` | keep still for so long: hold = she breathes evenly; let go and the stick knocks once, nobody looks round (fact `knocks`) · one loaf: for each in turn hold and a piece breaks off, the longer the bigger; nothing pressed = the next one; no piece is bigger than about a quarter (`userData.share(left, piece)`; facts `gave_<id>` in hundredths, `left`) |
| in a cam: `fovTo`, `secs` · in a scene: `as: { fact, is, then, else }` | the held picture comes closer without moving · who she is here hangs on what was chosen |
| `quiet: true` | **a moment to save at.** A scene's start is one by itself. Only in a scene's own list. Put one after everything she wouldn't want to do twice |

`node scripts/story/check.mjs <id>` says whether a script is whole (names, scenes nobody reaches, scenes without a way on, lines too long). The page checks the spots too, in `?test`.

## The way in
`home/`: Ima's kitchen, after `script/1-the-way-in.md`. It looks like the game because it is the game's: `kitchen.glb` is copied out of the running game by `scripts/story/kitchen-glb.js` (run it again when the real kitchen changes), the family are the game's model files, moved by `home/toy.js`; Lulu is the world's current figure (`home/lulu.js`: `lulu_new.glb` with the clips of `lulu/base.glb`). It ends in `{ map: "graya" }` until chapter 3 exists.

`&fresh=1` = the first evening again, for somebody who has been there (once; chapters lived and gifts stay).

## Learning to hold
Whoever only taps for 5 seconds sees a thumb print press and let go in the right rhythm (`hint.js`), after 10 more the words, once; it never comes back after she has really held (`set.knows`). A chapter does nothing for it.

## Memory
The limit taken for an old iPhone: **840 MB** for the page, the fallback WebKit hard-coded for iOS ([bug 188091](https://bugs.webkit.org/show_bug.cgi?id=188091)); newer ones get more. WebKit's memory handler gets strict at half of its threshold (`MemoryPressureHandler.cpp`), so the whole page should stay under 420 MB. **No real iPhone has been measured yet.** From that, an estimate for a chapter: textures 90 MB on the card, shapes 30 MB, sound 20 MB decoded (`stage.js › BUDGET`; the console says when it's over), ≤ 120 draws and 150k triangles a picture on LOW, first piece ≤ 4 MB to download, chapter ≤ 15 MB.
**The split** (places' proposal, `places/3-spain/6-budget.md`; places and look have both agreed): in view ≤ 110k triangles and 90 draws, of that 45k / 32 MB of pictures for the place, 65k for people (6 to 8k for one who speaks, five at once; 400 to 700 in a crowd).
**Tried with the look's people** (2026-12-27, a throwaway chapter: the painted shop, six speaking people, 844 × 390, software graphics; counts are of everything drawn, whether or not it is in view):

| | draws | triangles, shadows included | pictures + screen buffers | download | until the picture |
|---|---|---|---|---|---|
| LOW, six | 9 | 64,000 | 51 MB | 5.4 MB | 2.5 to 2.7 s |
| MEDIUM, six | 21 | 102,000 | 57 + 14 MB | 6.0 MB | 2.6 to 2.7 s |
| LOW, nine | 12 | 86,000 | 67 MB | 7.2 MB | 2.9 to 3.0 s |
| MEDIUM, nine | 27 | **134,000** | 73 + 14 MB (the ledger says 86 of 90) | 8.0 MB | 3.0 to 3.2 s |

(`ci/story-look` 3255fec6b; the first try took 7 and 15 s.) Nothing is left behind, also when she leaves while the packed pictures are still coming. Six at once fit. Nine don't on MEDIUM, and leave no room for a town's own pictures anywhere: about 5 MB and 7,000 to 11,000 triangles for each one more. A chapter says who is there at once, not who is in it. (Only the close-up's part of the look is on `main`; the people, the places and `look/engine.js` are on `ci/story-look`.) `prepare(renderer, people)` of `look/engine.js` packs ahead, from the kitchen: to be wired in with chapter 3.

**From chapter to chapter the page stays.** Twenty rounds through three maps end where they began (test `storymemory`, with the kitchen: 17.8 → 18.7 MB of script memory, the same number of shapes, pictures and shaders), and a new page would cost her the sound: an iPhone plays nothing on a fresh page before the first touch. If something does stay behind, the next map gets a new page by itself.
One map at a time: the old one is gone before the new one is asked for. `ledger.js` lists everything uploaded and frees it at a map's end; what you forgot is freed too and named in the console (`T.swept`; tests fail on it). If something really stays, the page starts over by itself at the next map.

## In and out
The title's entry checks that the page is there, saves the game, leaves a group and goes. She takes a small copy of her hair along (`G.herLook`, read-only). On a page nobody has touched yet the first map waits in the dark behind one line (`opening`, else the title) for a tap: that is what turns the sound on. ❚❚, Esc, Start and the browser's "back" all open the pause card; "back" once more leaves. No connection, a lost file: a card with two ways on. After it the game starts at its title.

## The save
`localStorage.lulu3dStory`, `drawer.js`: version, place, facts, done, her settings. A new shape = `V` + 1 and one step in `UP`. A place that no longer exists leads to the start of its chapter.

## What comes home
`gifts.js`, one way. The story only writes which chapters she has lived (`done` in its drawer). On the game's page the door reads that note and gives what is due through the game's own ways (`ctx.clothes.give`, `ctx.decor.grant`, the wallet), marked thing by thing in the shared save (`storyGifts`), so never twice: not by a replay, a refresh, a wiped story save or the 💾 code on another device. What a gift is, and the 1,800 coins at the very end, stand in the table, not in the note. **Anybody can forge that note in their own browser**; it brings them each thing once, which was judged acceptable. A new piece: an entry in `clothes/data.js` (`prize: true`, like `st_belt`) or an `earned` option in `decor/data.js`; until it exists the gift waits. So far only the belt exists. An app that doesn't know a piece draws her usual one. The gifts arrive on a page with the switch on.

## The app
Website only. The door is fetched by `features/webdoor/` (the only lines in the shared game: `gate.js` has the switch `STORY`, OFF). `copy-web.js`, `pack.js`, `sw.js`, `sw-version.js` each leave the story out. Never import a story file from the game: the pack stops.

## Tests
`SMOKE3D_ONLY=storydoor,storyapp,storyplay,storysave,storymemory,storyglass,storyhome,storyhands,storymoves,storygifts,storygroup,storytable,storywords,storyclose,storyvoice,storyegypt,storytomorrow,storynight,storyout,storyreal,storythumb`. In `?test` the page has no clock: `window.__story.step(n)`. `scripts/lib/story.js` has a player who walks, reads and answers (`K.play(condition, label, seconds, { pick, want, hide, avoid, tell, spin })`). A new chapter gets one test: played from its start to its end, both ends of every choice that leads elsewhere, nothing in `T.swept` or `T.over`.

## Credits
Chapter 3's streets: map data © OpenStreetMap contributors (ODbL), heights SRTM (NASA / USGS). They go into the chapter's `credits: ["…"]`, shown at the end of its last page; the exact lines are in `places/CREDITS.md`.

## People out of a close picture
A cam's `hide: [...]` takes names of people too (`"her"`, `"hadas"`), not only parts of the piece: for as long as that picture lasts.

## Gray here, real there
A chapter's `real: { scenes: { tomorrow: "dawn", asking: "drill" }, make: async (gray, set) => … }` names the scenes that have their real look and the set each one is played in (one set = the same people and light); `make` gives the same chapter with other pieces, people and lights (egypt/real.js over look/engine.js). The map is put up anew at the seam, facts and place are kept. `&gray=1` = all gray, `&look=low|medium|high`. A person or thing nobody has made is a gray one in the room's light (look/dress.js). `K.place(file, { half, parts, more })`: a file turned half round, some of its baked mesh as things (the bowl, the bundle), spots and walls from the table.

## People on the move
Egypt's morning (`egypt/real.js › SETS.morning`; `look/road.js`, `look/tread.js`; test `storymorning`). `lookFor({ road: { file, kinds, cloth, old, along, wide } })` gives `K.crowd`, the chapter's `crowd`, with the words of `grayCrowd`: the script changes nothing. `file` = `people/<file>.crowd`; `kinds` = who walks, in turn (`["girl", true]` = small); `cloth` = kinds whose head gets a wound cloth; `shod: true` = sandals on feet that are bare in the file (Shemos 12:11; Egypt's are `crowd_egypt`, good from about 6 m); `along` = where straw lies. They go in households of about five. Under 0.2 m a second they stand and wait, and move up a step now and then. In a light: `dust: [strength, height, how bright toward the sun, where it begins]` (0 = none, and then it costs nothing) and `span` = how far the far light's shadows reach.
**What comes a moment later** (`look/pack.js › late, release, follow`): the pictures of how rough a fold or a wall is (`_n`, `_na`) are asked for only when the first picture stands. Until then a person has their body's own shape and a wall is smooth; from a few steps away nobody sees the change. Egypt's first room: 3.8 MB before it stands on a phone, 5.4 MB before.
**Somebody without a file of their own** in a set with a road: `road.folk: { man: { kind, cloth, tints, seed } }` makes one of the crowd stand in for them (`look/road.js › figure`). Their mouth doesn't move: only for a line from some metres away.
**The straw field** (`egypt/real.js › SETS.field`, `look/field.js`; test `storyfield`): the look's place stands where the gray row stands (the same metres), so all spots and walls are the gray ones; `spots` in a set moves single ones. `stoop: true` = whoever takes the pose "bow" picks up from the ground with both hands. A held thing with `userData.front` lies in both arms. `{ hand }`: with real people the two hands meet (`person.clasp`).
**The supper** (`egypt/real.js › SETS.supper`, `supping`; test `storysupper`): the board and what's on it are shapes of ours in the room's light until the look session has made them. A held thing with `userData.stick` (how high its middle is) stands on the floor beside whoever holds it, one hand on it. In a set with `shod`, the things `soles…` and `bare` are nothing: the shoes are on the feet, and who isn't in `shod` is barefoot.
**The strokes on the door** (`egypt/brush.js › brushed`): uneven, dry at the end, a run or two, dark; `m.count` = how many of the three are there. Gray and real scenes use the same; `marks: true` in a set puts them inside into the look's room (they are inside in every scene from `strokes` on, and outside in none: from.js, Rashi on 12:13; the switches marks_in / marks_out / marks_jamb move them, strokes_seen: 0 hides them).
**Whoever is told to `face` somebody** turns with their whole body, standing or sitting (`stage.js`). `{ lose, near: place }`: from that place on the picture of the walk comes closer, once.
**The evening** (`SETS.evening`; test `storyevening`): `open: { leaf_front }` stands open until the fact set_night; `shodBy: fact` = everybody but Grandpa has shoes on while that fact is there. `handsOn(person, thing, at)`: both real hands on a gray thing for as long as it is there (the dough, the water, the cloth between them).
**The strokes** (`real.js › painting, steps`; test `storystrokes`): in the real look Uri walks and bends where the gray script only puts him somewhere. Fact strokes_seen 0 = only Noa is in the picture. **Faces** (test `storyfaces`): at the lines that matter nobody turns their back; add a line there when you add a scene. `{ rock, sentence, cams: [[from which piece on, camera]] }`: another picture while something long is said; as `{ at: 7, cam, light, set, sound, vol }` the piece also changes the light, a fact, or is heard (`stay` = seconds before the next piece comes). `idle` = after how many seconds her hand goes on by itself (4). A thing she carries can be rocked, too (`covered` on the road). Fact `dog_lies` = the dog in the night street lays his head on his paws (`night.js › dog`, `dog.js › lies`).
**A file is asked for again** (`net.js › ask, need, again`; test `storynet`): network errors, 5xx, 429 and 408 four times in all (after 0.5, 1.5 and 4 s), a 404 once. Every new loader of the story uses `need` (it must be there) or `ask` (voices, sounds, robes: it goes on without), never `fetch`.
**The story never stops for a player** (`stage.js › slip`, `run.js › tidy`; test `storyslip`): a place, person or light that isn't there is written down in `T.slips` and left out, a beat that breaks off is put away and the next one comes, a scene without a way on goes to the one after it. In a test (`?test`) the same is an error; `&soft` = as for a player. Only a file that doesn't arrive still says so.
**Robes for sitting and kneeling** (`people/laps/`, `person.js › laps, wear`, the look session's): they come by themselves when a pose is reached; with `late` they are fetched once the first picture stands. The pose words in `engine.js`: kneel, crouch, grab = both knees down; floor, hold_up, palm = on the floor (on their heels, for whoever has no robe for it); what is held lies as high as the lap is.
**Shoes** (`look/shoes.js`): `person.shoes(true)` puts sandals on somebody's own feet: the sole is cut after the foot that stands on it, two straps go over the instep, and they hang on the foot bones. A set's `shod: [ids]` = who wears them from the start. In Egypt Grandpa's are in his hands first; when the script lays down `soles2`, they are on his feet.
`K.plain(piece, { inside, roof })` puts a gray piece into the chapter's surfaces and light, with its own `update` going on (strokes, sets). LOW has no shadow of moving people: a soft strip lies behind each walker.

## The night
Egypt's night (`egypt/real.js › SETS.night`, `look/night.js`; test `storynightlook`; the script's own test `storynight` plays it too). One lamp on the floor; `K.place(…, { lamp: 1 })` = the second lamp a room was baked with is the one that throws shadows. `makeNight` gives the things `feet_big`, `feet_small` (they take the moon away in the strip under the door) and `ajar` (the real leaf turns, a wedge of moon falls in with somebody's shadow in it). A set's `unseen: [ids]` = people who are only a voice (Meryt outside, on purpose). The street is made only for the eye at the crack: earth, wall, the yellow dog asleep. She never barks that night (Shemos 11:7).
**The dog** (`look/dog.js › makeDog("asleep" | "awake", { shells, moon })`) is one animal for the night and for the road (thing `yellowdog`): one closed skin run together out of round limbs, and a coat of 6 (LOW) to 14 thin skins in one draw. She lies quiet; nothing in her moves.
**The first light** (`SETS.bread`, `look/night.js › makeFirstLight`, `look/bread.js`; test `storybread`; look/egypt-bread.jpg): the same door and the same strip as in the night. `step(0…1)` by the kneading makes it lighter and warmer, `open()` (the cloth is on the bowl) turns the leaf, and it only turns once it is light: nobody opens before (Shemos 12:22). The dough gives under her hands and never rises. Without real bodies' help: `makeDough(r).userData.press(push, turn)`, `drape(r, height, top)` = a cloth over something round.
**The hand at the wall** (`SETS.wall`, `look/gap.js`; test `storywall`; look/egypt-wall.jpg): by day, seen from one side only. Meryt and Paser are `unseen`; at the very end she kneels behind the wall and one hand comes through the gap as far as the wrist. Grandpa lays his flat on the wall a hand's breadth beside it; the two never touch (a man and a woman who aren't married). A hand that lies on something needs its own soft dark patch (`shade`), or it hangs in the air. The gap's colours are the picture's own, not lit. `low` in a set = how high somebody sits in the pose `floor`.
In CAMS: `door`, `eye` and `swap: [[what the gray camera looks at, the other camera]]` change a gray camera wherever it comes in a scene, also inside an answer.

## The hill in Jerusalem
What one sees from the baker's roof (`look/hill.js`, `assets/story/jerusalem/hill`; test `storyhill`; bench `3d/docs/story/look/hill/hill.html?kind=sunrise`). **Painted, never built:** no shape of the Beis Hamikdash is in the game's files and none is to be made; its measures are changed on purpose (places/2-jerusalem/outline.json), don't correct them.
`makeHill("sunrise" | "night" | "siege" | "burning" | "steps", { base, size })` → `{ obj, light(0…1), dispose }`: one draw, a flat sheet that stands where `hill_card` stands and fills the frame of the cameras `spot` and `steps`, with its own sky, glow and smoke. `light` = how far the light has come: at sunrise it walks along the southern wall (about half a minute); at night and in the burning it's the same number that runs down the courtyard's wall. Load only the one that's needed.
`prepareHill(kind)` one scene earlier fetches it ahead.
**What stands before it** (`look/town.js › makeTown(kind, blocks, { low, feast })`; test `storytown`; bench `hill/town.html`): the great wall with its half pillars, the royal hall and the roofs, made from the table's own blocks `hill_wall`, `hill_hall`, `roofs1…17` (and `wall` in the set `hill_way`), in the same light as the painting; those boxes aren't drawn gray any more. Two draws, under 5,000 triangles (9,000 with the baker's own roof), no picture files. `own: { sets, stairs }` adds that roof (`look/roof.js`): rail, stairs, on Sukkos the sukkah with its mats, poles and three layers of branches, later only the holes; `feet([[x, z, size]])` = the dark place under whoever stands there. In the chapter its gray boxes stay for her feet and are only hidden. A rail round every roof (Devarim 22:8); on Sukkos a sukkah on nearly every roof, its branches thick enough to give more shade than sun. The windows, stairs, rollers and which roof has what are ours.
While she looks, the camera comes closer with its field of view alone (34 → about 17), the same in scenes 1 and 9: a flat picture bears that, but not a step to the side of more than about 20 cm.
The paintings are made by `3d/blender/story/hill/paint.py` (one picture) and `pack.py` (all files). What is from a source and what is ours: docs/story/facts/bayis-outside.md, and the notes in paint.py. No windows, no doors, no gold, nobody up there, no flames.

## A thumb that only taps
A wait that ends by itself must not start over with every press: ask `hold.long` (this press has lasted 0.35 s), not `hold.down`. Test `storythumb` taps through the whole of Egypt without holding or walking once.

## Where this comes from
A chapter's `from: [{ after: "wall", title, from: [...], ours }]` is a page of the ❚❚ menu, one for each scene, there once the scene named in `after` has been left (fact `been_<scene>`). What the sources tell, and what is ours; no quotations.

## Poses
`sit` is on a chair or a bench. On the ground: `floor`, `hold_up` (a thing against the light), `palm` (a hand on the wall). `lace`: on a bench, bent over a sandal. A chapter's own people need the same names.

## Not there yet
Recorded voices, a pack for the story's own files (they load one by one), Hebrew letters in the page's font, the story's place in the 💾 code.
