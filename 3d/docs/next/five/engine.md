# Story Mode: how it runs

*The builder's page, 2026-12-29. "Measured" means I ran it on the prototype in this branch. Everything else is read from the code or estimated.*

**In short:** Story Mode gets a page of its own, `3d/storymode.html`. It runs the regular game's engine, map, car and Lulu, but loads only the features it names. So the regular game is quiet there because most of it isn't loaded, and her save is safe because the page uses another one. The prototype boots, walks and drives at night in the storm. Expensive: the flood with its hundred cars, chapter 3, and anybody who walks along beside Lulu.

## 1. The big question: a quiet world

**There is no single gate today.** `ctx.enabled(id)` looks like one, but it's only there to hold back random events in tests. About 100 of the 195 features ask it; about 85 (bank, casino, pets, power, stocks, yacht…) never do.

| | A mode inside the regular game | A page of its own (prototype built) |
|---|---|---|
| Quiet | about 85 features each need a new question, and every future feature has to remember it | not loaded, so it can't ring, call or appear |
| Her save | every write needs a guard; forget one and her coins are wrong | another key: `lulu3dSave:storymode` |
| Loading (measured) | 2,235 requests, 38.9 MB | **353 requests, 11.9 MB** |
| Work (estimate) | two to three weeks, all over the repo, never quite finished | one line in the page's import map, five in `core/save.js` |
| Price | nothing when changing over | a page load when changing over, and a second pack before release |

**So: the page.** `features/fivemin/cast.js` lists who is in it. A chapter adds a line for what it plays with (City Hall: +0.5 MB of source). A second lock, `quiet.js`, lets only named features start anything by themselves.

Not loaded: friends, voice, other players, police, regular calls, events, shops, Israel, Dina's mode, Shabbos, seasons. The story has its own late-spring weekdays, whatever today is. What still talks is the small talk of the loaded features: Ima calls from the porch, Lulu remarks on the storm. I silence those one by one.

## 2. A chapter is data

A chapter is a list of beats. Every spoken line is in one lines file, so words change without code.

```js
{ id: "road", place: { s: 14300 }, sky: "storm-night", car: ["bulb"], say: ["huh", "check"], until: { near: "mirel" }, idle: [[25, "headlights"]] }
```

- **Kinds of beat:** drive to · walk to · say · choose · carry · wait for · hands (a small game). Each says where, which sky, who is there, what ends it, and what the world does if nothing happens.
- **Every beat can set itself up from nothing.** That's what makes reloading simple. The save holds the chapter, the beat and a few facts (`mirel: "in" | "passed"`, `came: "with" | "back" | "late"`). A reload, a crash and tomorrow all start the same beat again. In a hands game, finished steps count and a half-done push doesn't.
- **Beats don't lock.** Whoever drives off drives off. If nothing happens, first the world answers (headlights, a light, a figure), then somebody says something, then somebody comes. No list, no arrow, no reminder. The map shows people where they are.
- **Quit** at any moment: ❚❚, then the title or the regular game. **Story time** runs only while somebody plays; pause stops it.
- **Reused:** dialogue, phone, interiors, walking, car, sky, lighthouse, people. **New:** the runner. It borrows an idea from the parked story game, no code; that game stays out of the pack and the app.

## 3. What goes in and what comes out

- **In:** her hair, look, clothes and car are *read* from the regular save each time. Nothing is written there.
- **Out:** the story writes one small note under a third key: chapters done, things earned. In the regular game a single file (`fivemin/door.js`) knows about the story. It shows **Story Mode** on the title when the switch is on, reads the note, and gives each thing once, through the game's own ways.
- **One purse** (the owner, 2026-12-29). The story never writes the wallet. It keeps a ledger in its note: per beat the *numbers of the coins* she picked up (`"1.1": [0, 1, 7]`), and one line per thing she chose to buy. In the story she sees wallet plus what isn't booked yet.
  Built: `door.js`, the one file of the folder the regular game imports, so it stands on its own (core only): the switch, the coin list, the ledger (key `luluStoryLedger`: pick, due, book), the button and `bring()`; what's in already is `storyBooked` in luluSaveV2, beside totalCoins and written with it. `purse.js` is the story's side (balance, buy); it and `data.js` read door.js, never the other way round. A coin that can't be written down stays on the road. Tests: `FIVE=purse`.
  - **Booking happens in one place,** `door.js` in the regular game, when it opens and when its tab comes back to the front. It's one `shared.update()`: read the save fresh, add only the coins whose numbers aren't in `booked` yet, write. `booked` lies in `luluSaveV2` beside `totalCoins`, so both go in with the same write or neither does. A coin can't pay twice, not after a replay, a reload or a crash in between.
  - **Two tabs:** only the tab that owns the save books (`ownSave()`, which the regular game has already). The story page only writes its own ledger.
  - **Save full:** `writeJSON` has to tell whether it worked. If the ledger can't be written, the coin stays on the road.
  - **Spent in both places before it's booked:** the wallet stops at 0, never below, and she keeps the thing. That can be used to get something cheaper, so what the story sells has to be a story thing, nothing that can be sold again in the regular game.
  - **Another device:** coins don't travel with an account today; they stay on the device, and so do the ledger and `booked`. If saves ever travel, all three have to go together.
  - Why numbers and not a sum per beat, as first suggested: with a sum, somebody who picks up 5 coins here and 5 others there gets 5.
  - Tests: the same beat twice, a reload in the middle, two tabs, save full, switch off. It's built with 1.1, where the first coins lie; 1.5 to 1.7 have none.
- **Cost:** coat and lamp are easy. Cart and Mirel as a passenger: one to two days each. The changed signs: half a day.
- The note stays on the device. Carrying it with an account is a later piece.

## 4. Mirel on the bench, and her coat

- **Three states:** with somebody, alone, gone with Lulu. Plus `came`. The save holds the bench, her state and the story minute she sat down. She's rebuilt from that whenever the bench is near, so a reload can't lose her.
- **Quit and come back tomorrow:** the same minute, the same light, and nobody mentions it.
- The benches are in Midwood's data already, and people can sit. Cheap.
- **Her coat** belongs to the car from chapter 2 on: `car: ["coat"]`. Buckled into the passenger seat, one sleeve flapping with the speed, and it can lie under the cake tower with the sleeve out. Half a day.

## 5. What the story asks of the world

| Need | There already | Cost |
|---|---|---|
| Highway without coins, and coins back | taken off and seen (measured) | small |
| Beam off / on | switched off and seen (measured), without touching the feature | small |
| Storm at night | yes (measured) | small |
| Old people in slippers in the street | people yes, slippers and bathrobes no | small, up to 8 at a time |
| Bubbe on the phone down the stairs | the phone yes; talking while Lulu walks is new | small |
| The dish through the car window, the second sweater | no | small |
| Mirel beside Lulu, talking and pointing; Dina in the back | seats yes | small to medium |
| The player lays coins | town coins are data | small to medium |
| Bulb on the trunk, straps, the car swings late | places on the car yes | medium |
| The lighthouse from outside: rope, window, wave, lightning, the bulb, once round (`setpieces.md` 1 and 2) | a stage of its own (`storm.js`), built | **medium: most of chapter 1's work** |
| The day (1.1) | the regular highway itself, km 12.2 to 18.8, in its own evening light with more gold laid over it for the draw only (`day.js` › gild); `rows.js` is the story's coins (feel, notes, sparks, the hand on the wheel), `data.js` › COINS what each is worth. A beat with `cut: true` is set up from nothing even when played on; a scene of its own plugs into stage.js as day.js does (make, tick, controls, view, dispose, COND, ACT) How the coast looks is `coast.js`: where the sea stands right beside the road (SHORE), bungalows, gulls, kites, people, where the sun is, the gold rim. It uses two small doors in the regular game, both shut unless Story Mode opens them: `journey/env.js` › own (one ground, one sea, one shore) and `ctx.landmarks.skip`. Lighter than the regular highway (about 125 to 200 draws, 90 to 115 thousand triangles, the seconds with people and coins the most). Built | medium, done |
| The road that night (1.5) | the regular highway's line and car, everything round them its own (`nightroad.js`), with the storm's sky, rain, lightning and wind from `storm.js`; built. All sounds are `sound.js`; stage.js › HEARD says which are fetched where (the place itself and the one after it) | medium, done |
| City Hall at night | hall, clerk, benches | medium |
| Somebody walks beside Lulu through town | no | medium; fine for a block, shaky across Midwood |
| Curtains close down a street | no, the houses are one merged mesh | medium, for one street |
| Flooded loop | no | **large**; one stretch: medium |
| A hundred cars going round | the road carries about 8 to 16 | **large** as cars, medium as lights |

**For later, planned only:**
- **The horn, held and tapped.** The input tells them apart (`input.honkHeld`). Reading long, short, short generously, and the street answering, is two to three days.
- **The long hold** (the earring, the cart). One shared piece: a slip has a second's grace, nothing starts over, and "press once" is a setting. One day.
- **The truck that drops coins.** Town coins and driving cars exist; a driver with a route who can be chased doesn't. Three to four days, most of them for making the chase fun.
- **The tower on the seat.** A balance sum from braking and turning, drawn as a leaning stack. One to two days.
- **The ring.** `foot/wedding.js` has a ballroom, a fiddler, chairs and a hora, but only 16 guests in one ring that turns by itself. Rhythm, reaching for hands and instruments joining in are new: four to six days. Sixty women on a phone means about 16 real ones in front and simple copies behind.

## 6. What I'd advise the story against

1. **A really flooded loop with a hundred real cars.** Play it in the dark: far cars as moving pairs of lights, about six real ones near her, water only on the stretch she drives. It will probably look like more.
2. **Three equally big hands games in chapter 1.** The rope, the bulb and the light are now one piece (`setpieces.md` 1 and 2); straps and hook are one pull each.
3. **Long walks with Mirel.** Drive to the door, walk ten steps.
4. **Many rooms.** Each costs one to two days until it looks finished. Old Feldstein's flat could be played at its door.
5. **Two stagings of one big scene.** Different lines are cheap, different stagings aren't. `came` should mostly change words. The two endings are worth their price.

**The way there.** From Midwood the lighthouse is **11.5 km ahead or 4.5 km back**, and the ramp leads ahead: about 5 minutes at 85 mph against 2. I'll build the short way: that night a big tree lies across the road ahead, with a barrier and a lamp, and she drives back round. That's also the side the hand-painted board faces, and Mirel's "The road comes around anyway" fits.

**The sea** is drawn only on the first lap (metres 11,260 to 20,790; looked at: at 15,000 it's there). So the story starts Midwood one lap further on (exit at metre 19,600 instead of 3,600). From there the whole way back past the light has its sea, and so has the bright drive in 1.1. Whoever insists on a full circle at night is set back a lap where nobody can see it.

Bubbe's highway house belongs to the Shabbos feature, which isn't loaded, so it isn't there. The second board is one line of data. Chapter 1 ends without the title; page, address and loading text say only Story Mode.

## 7. Order, and what's missing before the switch goes on

First chapter 1 in gray, with runner, save, the door on the title and the bench. All of chapter 1 at a finished look is my guess of five to seven days of one builder's work.

Before the switch goes on: a second pack for this page; its place in `copy-web.js`, `sw.js` and the app; its entries in ARCHITECTURE and FEATURES; and a run on a real iPhone, which I can't do here.
