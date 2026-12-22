# 🎬 The Dent — an old neighborhood movie theater (roadmap 86, `ci/cinema`, `features/cinema/`)

**Starts when the Broadway show (`ci/broadway`, roadmap 85 C) has landed.** The owner, 2026-12-22: "when you're done with the Broadway show, I'd have you maybe
send out an agent to work on adding a movie theater, maybe in Midwood, maybe on either Coney Island, and you could call it Kent
Theater… it'll be a small theater, like an older one. Or you could add the Sheepshead Bay Theater. You could name these theaters
something else rather than their real name, because it's a parody… people should be able to watch movies… parody movies of famous ones.
So like maybe a parody movie of Harry Potter and a parody movie of The Hunger Games. And maybe a parody movie of Despicable Me also…
it would have to be different from the theater… cheaper, but also… more professional and on screen since it's a movie. And… the movie
theaters should have interaction, overall similar to the rest of the world."

## Decided here (the owner can change any of it)
- **Where:** Midwood, on Coney Island Avenue: her own neighborhood, so everybody walks past it. The builder claims the lot in AGENTS.md's
  table first (no player shop's front goes). A second house by the water ("The Sheepshead Oy") is only a data row later, once the first is good.
- **Name:** THE DENT ("since 1937. We've been meaning to fix it"). Own name, own front, own logo: nothing copied from a real theater.
- **The movies are made in the game's own engine**, not video files: small download, any screen size, the words stay readable.

## A movie is not a play: how the two differ
| | The Schmaltz (Broadway) | The Dent (movies) |
|---|---|---|
| Price | a few coins at the back, a lot for a box | cheap: about a slice of pizza, less for a matinee |
| When | one show an evening, be there for the curtain | several showings a day; walk in late and nobody minds (almost) |
| What she sees | a stage, live, one place at a time | a real MOVIE: camera moves, cuts, close-ups, places no stage could hold, titles, credits, its own look and score |
| Mistakes | the actors' | the projector's: never the film's. The film is the same every time, and perfect |
| Her part | the cast answers her | the AUDIENCE answers her; the screen never does |

## The three movies (about 4 minutes each; data files: shots, cast, sets, lines, music cues; more can follow)
Parody = the idea turned inside out, with our own names, looks, places, lines and music. No real title, character, logo, costume, tune or quote.
1. **Heshy Plotter and the Goblet of Borscht** — a boy who lives under his aunt's stairs gets a letter: he's been accepted. To a school with
   moving staircases, where the only thing anybody learns is how to make a dish disappear. The goblet is never empty. Nobody wants the borscht.
   The villain's name must not be said, because nobody can pronounce it.
2. **The Hungry Games** — twenty-four grown wedding guests, one carving station. Alliances at the coleslaw. A betrayal at the
   mini hot dogs. The heroine offers to go up in her sister's place: "I'll get you a plate." Nobody is hurt; one tie is ruined.
3. **Despicable Meir** — a grump with a pointy house wants the biggest matzah ball in the world, so he plans to steal the moon. His crew: a hundred
   round little KNEIDLACH who speak only soup. Then his mother calls. He puts it back, slightly to the left.
Before each: two fake trailers and "please silence your phones" (hers rings). The world's own bits turn up: an ad for a company in the
game (part B's `ctx.timessq` ads, if it can pay), a trailer for the current Broadway show.

## The place
Marquee with letters missing (tonight's title, always one letter short), a ticket window with one man who also tears the ticket, sells the popcorn and
runs the projector: he has to run upstairs, and the film waits for him. A lobby with a popcorn machine, posters, a lost-and-found; about
sixty seats, one with a spring, one behind a pillar; a dusty beam of light over the heads; the balcony is "closed" (there is a way up).

## Interaction (the bar: as alive as the rest of the world)
- Popcorn, soda, a very crinkly candy (`houseitems` things in her hand); share with a friend; throw one piece and somebody turns round.
- Pick a seat. The tall man sits in front of her: move, ask him, or wait for his hat to come off. Someone explains the plot out loud: shush him,
  or join him. The film breaks: the room groans, she can go up and help thread it (a little hand game), and gets a free ticket.
- A child in row C asks what everyone's thinking. The sleeper who claps at the end. The couple on a first date (`life`'s matchmaker).
- **Friends see the same film at the same moment** (showings on the world's clock, everything seeded, no new relay traffic): sit together, react together.
- Slip in through the side door (rule 14): a dark row, the usher's flashlight as a view cone; caught = out on the sidewalk, and a bill. Never a child doing it.
- **A job:** a shift at the Dent (tickets, popcorn, projector) in the `careers` / `earn` way, small and tapering. **The way up:** an extra in the next
  film, then a line, then a poster with her on it: the FAME of roadmap 85. With Gelt Street money she can fix the marquee and get a
  plaque ("fixed" is worse: the regulars complain).
- Afterwards people outside talk about the film she just saw (`react` lines); the ticket stub goes in the scrapbook, a poster on her wall.

## Limits
Nothing here pays coins over and over (rule 5). Shut on Shabbos and Yom Tov. Nothing holy as a gag, no child in danger or in a crime, no gore, no scares worse than
a loud organ. Not in Dina's mode. No new pop-ups: the showtimes are a row in 📱 and on the marquee.
Sung songs / a recorded score: only inside the owner's Suno limits (`ci-timessq.md` › C 8); the game's own instruments otherwise.

## Speed
While a film runs the camera is on the screen: draw the FILM's small set + the seat-row silhouettes, not the town (that is what buys the quality).
From the seats, the screen is one small render target, at a lower rate on LOW. Bar: no slower than a walk-in room on LOW and MEDIUM
(4 alternated pairs), nothing left on the graphics card after leaving.

## Order
The room + the projector + one film, looked at in pictures by the coordinator → the other two → people and trouble → friends → job + fame. Behind a switch until it's good.

---
# Hand-over (ci/cinema, 2026-12-22)

What it is: FEATURES.md › cinema · how: ARCHITECTURE › The Dent. Switch `3d/js/features/cinema/data.js › SWITCH` (ON; `?cinema=0` off).
Look at a film: `CN_SHEET="meir:0:300:6" CN_OUT=<dir> SMOKE3D_ONLY=cinemalook node scripts/smoke3d.js` (one picture, a frame every 6 s with its words). From her seat: `CN_SHOTS=1 CN_AT="meir:52" [CN_SEAT=row,seat] [CN_TALL=1]
[CN_BALC=1] [CN_UPRIGHT=1 | CN_TV=1]`, jammed: `CN_AT="meir:75:73"`; the lobby `CN_LOBBY=1`; the street `CN_SHOTS=1 SMOKE3D_ONLY=cinematown`. Console: `__lulu3d.ctx.cinema.debug.at("heshy", 100)`, `.slot("heshy", 20)`.

## Decided
- **The lot is on Avenue L at the corner of Coney Island Avenue** (block 2,0 north), not on Coney Island Avenue itself: every face there is a store row and a player's shop could be in it.
- **It stands in a CLEARING** (`town/build.js`, `use:` in a clearing), not as the face's kind: a new face kind re-rolled the whole town after it (57 homes moved, and players own homes by their place). Test `cinemadice`.
- **A showing every 6 minutes** (5 a game day), three films in turn: the longest wait is under 6 minutes, and alone she may doze till it starts.
- **The films run 2:50 to 3:40**, not 4:00: the jokes land better, and trailers + film + a jam must fit in 6 minutes.
- **A jam stops the film for everybody** (seeded, 26 s). Helping never makes it start sooner for her alone; it earns a free ticket.
- **Popcorn between friends is counted, coins never are:** the taker gets a handful, the giver loses one when she sees the hand; if a word gets lost on the way there is one handful too many in the world, and it is popcorn.
- **A giggle isn't catching, a laugh is:** else two friends would never stop by themselves.
- **All coins go out**, none come in: no sim needed yet. The job will need one.
- The film's picture is 24 a second (15 on LOW): that is what a film is, and it is what makes it cheap.
- Zelig is upstairs for the first seconds and during a jam: then nobody watches the door. That is the crooked way in, with the balcony; his flashlight is what can go wrong. A bill of 15 coins, no police.
- Nobody dies, nobody is hurt; the boy in the first film lives under the stairs because it's rent-controlled.

## Decided since (2026-12-22, second session)
- **Getzel shoots in the Dent's basement**: the owner's "extra → line → poster" is three small games, a minute each, and nobody is sent home: after the third take "it's art" (less fame).
- **The film never gets longer because she's in it:** her seconds are cut in where nobody speaks. So it stays the same showing for everybody.
- **Fame comes at the premiere** (when she sits there and sees it), not at the shoot: once a part. No coins at all for being in a film.
- **A friend's part** is seen by whoever is in the house with them; a stranger outside knows nothing about it (nothing is sent).
- **The two people outside share one bubble** (what one says and what the other says to that): the street's budget for bubbles is one at a time, 8 s apart.
- **The job is small:** 24 coins for a perfect minute, six a day at that, then × 0.8 each. Coins and the letter go through what was there (careers' payroll, `rt.pay`).
- **The letter and the plaque are on her own screen**; other players see the old sign. (A shared sign would need the relay.)
- **After the letter she never pays for a ticket**, whether it hangs there or not: the money's gone either way.

## Left (nobody asked for it yet)
1. An ad before the film from a company in the game, a trailer for the Schmaltz.
2. A second house by the water (a data row).

## Not checked
A real phone: how it SOUNDS (tests are silent), how warm it gets; the feel of the three shoots and the counter under a thumb (tests play them by themselves). A friend seen working behind the counter or gone to the basement (the bits are there, no test). (Two players side by side: test `cinemafriends`, the same frame. The balcony's light: test `cinemabalcony`.)
