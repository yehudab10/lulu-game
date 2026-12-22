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
