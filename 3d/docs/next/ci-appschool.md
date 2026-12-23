# ci/appschool — learning to make an app, inside the game (roadmap 82)

The owner, 2026-12-21: "this should be taught in game in a cute way… either at the college or maybe multiple ways like a
course or from within the kumquat company itself maybe." 2026-12-23: work out how, and build it.

## The idea

**Pip** is the phone's little language, and a pip is the seed in a kumquat. So Kumquat Park has a **greenhouse**: you plant a
pip there, and an app comes up. (What grows can go to the Grove later.) Every lesson she finishes is a pot on her shelf, with
her app's own picture on the stake; it gets a leaf, a flower, a kumquat. That shelf is the certificate.

- **Mrs. Kern** teaches (Kern = the seed inside). She is 74, she wrote Pip on the back of a kugel recipe because the engineers'
  language had nine hundred words ("I raised six children on eleven"), she is never in a hurry and never impressed.
- **Yanky the intern** (three weeks at Kumquat, nobody has told him what he does) tries every app she makes. He believes
  whatever an app tells him. He is the joke, the tester, and in lesson 3 the one who "helped" and broke it.

## How a lesson works

A lesson runs in the REAL Workshop (Try + Steps), not in a copy of it: a bar at the bottom of the phone with Mrs. Kern's face,
one line, at most one button. The bar watches what the app HAS (never which button was pressed), so she may do things in any
order and write any words. The thing to touch next glows. A wrong turn gets its own line where it happened, and "Put it back".
While a lesson is on, the Workshop shows only what the lesson needs (no Pip tab, a short list of steps); the rest is there after.
Every blank that wants words has three ideas to tap, so nobody has to type (thumb, pad).

| # | New idea | Her app afterwards | Good for |
|---|---|---|---|
| 1 | words + a button that does something | **"Lost Again"**: says something, a button puts home on her Map | works everywhere, from her phone |
| 2 | it remembers | the same app counts how often she was lost, and still knows tomorrow | |
| 3 | a choice (If) | it answers differently after a few times; Yanky broke it, she mends it | |
| 4 | a list | **"Excuses"**: gives her one, she adds her own | |
| 5 | asking the game | **"Thirsty"**: her car's fuel, the nearest pump that fits | the pumps |
| 6 | a small game | **"Catch the Kugel"**, best score kept (buttons in a grid until Pip has the canvas) | |
| 7 | make it nice, give it away | picture, color, Pip beside the cards ("the same thing, written down") → the Grove's publish button if it's on, else Yanky keeps it | |

She can stop anywhere (it goes on at the same line), do a lesson over, or start any lesson: 2 and 3 bring their own app if she
has none.

## Where, and how she finds it

1. The greenhouse on the park's plaza (between the food truck and the dome); open whenever it isn't Shabbos / Yom Tov.
2. After she has met Mrs. Kern, the lessons go on from 📱 Apps, anywhere.
3. The Kollege in Midwood: the Registrar signs her up for the same lessons, free (second road, same data).
Pointers, none of them a pop-up: the Workshop's empty page, the apps wall in the visitor center, Rafi + Tova + Noa when asked.

**No phone for it?** Apps need a Kumquat 7 (300 coins). Mrs. Kern lends her the classroom's old one, and she may take it along:
it runs the apps she makes and nothing else. When she buys a 7 her apps are simply there.

## Decided

- Free, no coins in or out (rule 5). Gives: the apps, the shelf, one badge, people who heard.
- A lesson's app uses none of the places for her own apps (a full phone can never stop a lesson).
- `apps/steps.js` + `apps/workshop.js` get one marked hook each (`FRIENDLY`, `COACH`); everything else lives in
  `features/appschool/`. The friendlier blanks (a count inside words as `{count}`, "more than 3" as three taps, a sound / a
  place / a station picked from chips) are for every app, not only in lessons.
- Not in Dina's mode. Other players see her in the greenhouse as in every room; the shelf is her own.

## Steps

1. The greenhouse, Mrs. Kern, Yanky, lessons 1–3, the loan phone, going on from the phone. **First landing.**
2. The Kollege's road, lessons 4–7, somebody in town who wants an app for the counter and really uses it.

## Status

2026-12-23: **step 1 is built and ON** (`?appschool=0` off): the greenhouse, Mrs. Kern + Yanky, lessons 1–3, the loan phone, going on from the
phone, word of mouth, a badge. Played by thumb upright and sideways, and with a pad; two readers who knew nothing were given only the pictures
(what they got stuck on is fixed: red that wasn't red, talk about cards that weren't on the screen, lesson 3 too long, "Start again" sounds like
erasing). What neither of them could do afterwards, and step 2 should teach: take a step out, move one, a second button, back to zero.

Good to know: a lesson's text is data (`lessons.js`), ≤ 150 letters a line; add a beat by saying what the app HAS when it's done. The page goes back to
the cards by itself when the step she was asked for is in. `scripts/lib/appschool.js` is a thumb that refuses to touch what is covered.

## Step 2, designed (not built)

**Lesson 4, a list — "Bored?"** Her own list of things to do ("Go see the goats", "Bowl a strike", "Call Ima. Really."); a button picks one.
`var ideas = [...]` · `said = ideas[math.random(#ideas)]` · `{said}` in the words. `friendly.js` needs: a list card with one blank a line + "one
more", a "Pick one from a list" step. New idea: one thing that holds many.

**Lesson 5, asking the game — "Thirsty"** `Tank: {fuel} of 100`, a button that shows the way to the nearest pump her car can use, "Drink something!"
under 25. Needs two reads in `apps/sdktable.js` + `sdk.js` (`cars.fuel` a number, `world.pump` the nearest one that fits) and slots for facts among her words
(`{time}`, `{weather}`, `{fuel}`), the same way `FACTS` works for a choice. The Grove's server reads the same table: a new row is a relay deploy (tell the coordinator).

**Lesson 6, a game — "Catch the Kugel"** nine buttons (`columns 3` + a count), it moves every second (`every`), a point for a hit, the best kept. She starts from a
board where nothing moves. On the canvas instead, if Pip has one by then.

**Lesson 7, make it nice, give it away** picture, color, looks; the Pip tab appears for the first time: "the same thing, written down", change one word there.
Then `ctx.apps.publish(id)` when `ctx.apps.canPublish` (the Grove; it only opens the "Send it" page, SHE sends it; it says no while a lesson is
on that app, so end the lesson first), else Yanky keeps it on his phone.

**What both readers couldn't do** belongs in 4–7 as small moments: take a step out, move one up, a second button, back to zero.

**The Kollege** (`careers/kollege/index.js › registrar`): one row, "Making apps · free", no tuition, not in `PROGRAMMES` (that costs coins and leads to a job). The
Registrar: "Mrs. Kern doesn't travel. The phone travels." → `S.met = 1`, the loan if she needs one, `ctx.appschool.start(next)`. After lesson 3 a certificate on the wall there.

**Somebody who wants an app** one shopkeeper (the pizza man fits: he already asks for eggs, `connect/favors.js`): "make me one that counts slices" — any app of hers with a
counter does (`lessons.js › look().count`); from then on a phone stands on his counter with her app's name, and he complains about what it says. Thanks, not coins.

**The computer (roadmap 93; BUILT 2026-12-23, `features/computer`: lessons run at a computer, Mrs. Kern lends no more phones; test `computerschool`):** apps are made at a computer, tested and used on the phone. The lessons are ready to move: `data.js › PLACE` holds
the words that name the place, how it opens and closes, and the class of the box; the pages measure the box they are in (`PLACE.low`), never the screen.
**"Describe it"** (`ci/appdescribe`): the lessons go on teaching by hand; the last one may mention it once it's on.

## Hand-over (2026-12-23), for whoever builds step 2

**Read:** this file · ARCHITECTURE › Learning to make an app · `lessons.js` (its header is the whole format) · `coach.js › now(d)` (what the bar says and why).

**Beside the Grove and "Describe it":** an app in the middle of a lesson is changed by her own hand only. `workshop.js › coached(d)` (`WS.coached`) is the one question:
no Grove strip, no "Change it", no send page, and something "Describe it" was already writing for it lands beside it. The phone on loan has neither (`grovenet.js › GATE`,
`describe.js › lent()`). A draft with `les` keeps its `g / gs / ai / fresh` like any other. Test: `appschoolgrove`.

**Add a lesson:** a row in `LESSONS` (its own first app, `from`, `need`, beats, `bye`, `yanky`, `hello`) + an app good for something. The page, the shelf, the badge's count,
"Next: …" and the room follow by themselves; the shelf (`room.js › fillShelf`) has room for three pots: make it longer or two rows. `appschoolrules` counts the lessons.
Then play it by thumb in `appschool.js`, look at it upright and sideways, and give the PICTURES ALONE to a fresh reader: both times that found what no test had.

**Traps:** a beat's `done` looks at the app, so a beat that is true from the start is skipped in silence · an animation class on a card hides the orange ring (`as-new` + `as-glow`)
· after the step she was asked for is in, the page goes back to the cards by itself · words with quotes or `{}` must survive (`toWords` / `toPip`) · in a test the phone can't open
while somebody is speaking · `S.good` is the last text that had everything: "Put it back".

**Not tested yet:** a real phone, how long lesson 1 takes a person, two players in the greenhouse, the badge on the wall, the TV layout, the iPhone app.
