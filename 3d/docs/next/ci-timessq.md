# 🌃 Times Square-ish — the plan (roadmap 85, owner 2026-12-22)

The owner: "you could start working on Times Square… the dedicated part of Manhattan… a bunch of buildings and flashing
billboard lights and everything. The ads could be for the companies in games, and you could even make a system that the ads
that are shown are based on the company sizes and how much they could afford to advertise. And, maybe it'll be worthwhile for
them to pay for more advertising, even though it comes out of their budget, because maybe they'll get more customers. …people
packed in the streets and make it annoying to drive in there… those costume scammers on the street, like a parody of them.
Maybe a Q train that goes there also. And you could add other things also… that you think would be funny or useful."

**Starts after** ci/qtrain (the Q to Manhattan) has landed. Three builders: **A `ci/timessq`** (the place; the plaza and
the ball first) → then side by side **B `ci/adspend`** (who's on the screens) and **C `ci/broadway`** (the theater: real
shows + the ticket lotto). A switch each, off until finished. A leaves C a theater front on the square with a real door.

## A. The place (`features/timessq/`, on the `timessq` block of Manhattan: x −190…30, z 222…420, Broadway runs into it)
1. **The ground.** Broadway goes on north through the block and crosses a slanted avenue: the bow-tie, with a paved plaza in
   the middle. The "Midtown under construction" barricade moves to the far end. Not a new town: part of Manhattan's.
2. **The buildings.** 10–14 tall fronts around the plaza, each a wall of screens: big wraparound corners, a stack of screens
   on the narrow building at the head of the square, blade signs, chasing bulbs, a news ticker band (the real in-game news:
   scandal's front page + `ctx.stocks` prices). By day bright, at night the light of the screens falls on the street, the
   people and her.
3. **The screens' contract** (B fills it): `ctx.timessq.screens()` → `[{ id, size: "giant"|"big"|"small", w, h }]` and
   `ctx.timessq.show(id, ad)`; until B lands, a fixed rota of the game's own companies.
4. **The people.** Packed. Tourists who stop dead to look up, selfie sticks, groups behind a flag. Crowd = homes' instanced
   people with far figures; phones get fewer near ones, never an empty square.
5. **Driving is a pain, on purpose.** Slow crawl, people who cross whenever they like, double-parked vans, a tour bus that
   stops in the lane, pedicabs, honking, a plaza cars can't enter, a traffic agent and a real "don't block the box" ticket.
   Always a way through and never a trap: she can't be boxed in for good (`unstuck` knows the place).
6. **The costume hustlers.** Grown-ups in worn-out costumes of OUR OWN invention (never a real character's look or name):
   a big red furry thing out of breath, a "Statue of Liver-ty", a superhero with a cape and a cough, a giant bagel. They step
   into her photo, then want a tip, then their friend wants one. Pay, haggle, "I don't have cash", photobomb back, walk off
   (they follow for half a block and complain), or call the traffic agent. Small coins, never a real threat; what they get is
   a sink. She can also **put on the costume herself** — a small capped job inside earn's existing slope, with rivals who
   think it's their corner.
7. **The Q stops here** — the line's next stop after lower Manhattan (ci/qtrain's table takes more stops). A subway entrance.
8. **Funny / useful extras, best first:** her face live on a giant screen when she stands on the spot (Coney's photo code) ·
   the red steps: sit with friends and watch the screens · the half-price ticket booth (part C sells through it) · the man with "free" CDs · "you like comedy?" ticket sellers · a souvenir shop
   where everything says I ♥ NU · a singing cowboy who is wearing far too many coats · a pretzel cart that prices by accent ·
   the caricature artist · **the ball drop at midnight on December 31** on the world's own clock, everyone counting together.

## B. Who's on the screens (`features/adspend/`)
1. **Every company has an ad budget:** a share of what it earns (`ctx.corp.books` for the companies, `ctx.stocks`' books for
   the listed ones, the relay's sold totals for players' listed shops). Big and healthy buys the giant corner; small gets a small
   screen or a slot in a rota; one in trouble goes dark — you can SEE who's doing well by looking up.
2. **The weekly auction:** screens go to the highest bids, seeded by the world's week, so every player sees the same square
   with no messages sent.
3. **Does it pay?** Ads cost real money from the books and bring customers over the next days, each extra coin a little less;
   a good name makes ads work better, an annoying ad or a bad product makes them work worse. So advertising is a judgement,
   not a button: sensible spending comes out ahead on average, silly spending loses.
4. **Where a player decides:** as a director / CEO (the ad budget is a decision in the meeting room) · for her own shop (rent
   a small screen for a week: more orders / customers through the shop's existing slope) · once her company is listed, the
   giant corner. Pick a design (picture + line from a list — **no free text on a screen other players can see**).
5. **The crooked side (rule 14):** a smear ad about a rival, a claim that isn't true, a bribe to jump the queue, sneaking up
   to swap a screen's picture for a night. Each can work, and each can end in the Fairness Commission, a scandal or a fine.
6. **It connects:** a scandal pulls a company's ads; a bust leaves "YOUR AD HERE"; the same ads turn up on the highway's
   billboards (`features/banter`) and the subway cars.
7. **Proof before it goes on:** a year-long sim. No repeatable free coins (rule 5: an ad on your own shop can't out-earn its
   cost by a loop, nor move a share price for a sure profit — a CEO's own trades around it are insider trading as today);
   more advertising never earns less in customers, only less and less more.

## C. The theater (`features/broadway/`) — the owner, 2026-12-22, later the same day
"I'd also make the Broadway show an actual show the players can watch — have some funny performance play I guess for a few coins —
maybe even have multiple performances. Like maybe there can even be a Broadway lotto and if the player wins they can go see it
and maybe even bring friends — if they get there on time — and have it be somewhat entertaining."

1. **The house.** The Schmaltz Theater: marquee with tonight's title in bulbs, lobby, an usher with a flashlight and opinions,
   red seats, a balcony, two boxes, an orchestra pit, a stage with a curtain, painted sets that slide and drop, footlights, a
   follow spot. One room on the interiors engine; the audience = the cheap instanced crowd.
2. **Three shows**, a different one each evening (the world's date picks it, the same for everybody), about 4 minutes each with a
   beginning, a middle and a punchline, staged with real movement: entrances, choreography, set changes, people who react.
   - **Kvetch: The Musical** — a building's tenants all complain, in harmony, about one radiator. It's the landlord's birthday.
   - **The Phantom of the Kugel** — somebody is eating the opera house's kugel from below. A chandelier made of a
     colander. Everyone knows who it is except the detective.
   - **Twelve Angry Mechutanim** — two families, one seating chart, no windows.
   All original: no real show's songs, lines, logo or staging. New shows are a file of data (cast, sets, cues), so more can follow.
3. **No two nights alike.** Seeded small disasters: the understudy who learned the wrong play, a set that won't leave, a
   mouse, the lead with a cold, a power cut finished by flashlight. Seeing it twice is worth it.
4. **She's IN the audience, not watching a film.** Clap and laugh on the beat (a good crowd makes the cast better), unwrap a very
   loud candy, forget to silence her phone (it rings — everyone turns), heckle once and get an answer, get picked to go up on
   stage for one scene, start the standing ovation. Behave badly enough and the usher walks her out. She can leave any time, or
   slip in late at the change of scene.
5. **Tickets.** A few coins for the back, more for the front, a lot for a box; half price at the booth for whatever hasn't sold.
   Matinee + evening on the world's clock; none on Shabbos or Yom Tov.
6. **🎟️ The Broadway lotto.** Free to enter, one entry a day a person — at the booth or one row in 📱. NOTHING is staked, so it
   isn't betting; keep it that way (never a paid entry, never coins as the prize, seats can't be sold). Drawn in the afternoon.
   A win = front-row seats for her **and up to three friends** for TONIGHT. Get there before the curtain: the clock runs, the
   square is jammed, the Q is quicker than the car. Late → standing at the back; very late → the seats went to a man from Teaneck.
   The odds: often enough to be a nice surprise in a week of trying. It never nags; a missed win is one line in Messages.
7. **Friends see the same show** at the same moment: start time from the world's clock, everything on stage seeded, so no new
   relay traffic; claps and stage call-ups travel with what `party` / `together` already send.
8. **Sound.** Pit-orchestra stings + the cast's babble voices made from what the game has, **plus really sung songs** (owner,
   2026-12-22: "Sure. But make sure they sound like it's not ai"). **The owner's limits: 2026-12-22 = 8 songs made, 2 downloaded.
   2026-12-25 = 10 more made, 4 more downloaded, "use them wherever u want around the game". Nothing beyond that without the
   owner's word.** The coordinator makes and downloads them; a builder never does.
   - **Both downloads of 12-22 are used and the files are ready on branch `ci/broadway`** (start the theater's branch from there):
     `3d/assets/music/show-radiator.mp3` (Kvetch, 2:31: one dry old tenant, half talking) + `show-kugel.mp3` (Kugel, 2:18: a pompous inspector, a
     crowd shouting "Not me!", the band drops out at "It needed salt?"), treated to sound like an old small theater, and `shows.json`: every
     line's words, who sings it and its start / end second, to stage and caption by. Not on main until something plays them.
   - All 8 songs of 12-22 are made; the other 6 takes stay in the owner's Suno library, not downloaded: `168a05a7…`, `d178a18d…`, `667cc97d…`
     (Radiator), `d418251c…`, `abd79743…`, `e647acd9…` (Kugel).
   - **12-25: all 10 made, all 4 downloads used.** On the radio (`hustle/data.js`): `lulu-got-my-mailbox` (country), `not-the-q` (four men a cappella
     on a platform) + `nobody-swims` (Faye, a lemonade stand in winter) on Smooth 88.8. **Twelve Angry Mechutanim's song, "The Seating Chart"**
     (1:51: one dry old man, eleven who shout NOT ME), waits with its timed words on branch `ci/mechutanim` for its stage. Nothing more without the owner's word.

## How it ties into the whole game — FAME, as Gelt Street is MONEY
The owner: "add more immersion and interaction in Times Square as well — try to fit it into the entire game thing as a whole similar to
the idea that making it big fits into gelt street and vice versa."

**Gelt Street is where you get rich. Times Square is where you get known. Each opens doors to the other.**
- **The ladder up (a `careers` role row, `ci/broadway`):** a costume on the corner → a busker with a hat on the plaza → an
  extra in the back row ("Radiator #2") → understudy, and one night the lead has a cold → the lead, her name in the bulbs → her
  own face on a screen. The played work IS being in the shows above: hit the marks, hold the note, cover a mistake.
- **Fame → money:** a known face gets asked to be in a company's ad (part B), a better table, a client who wants to meet her; a
  company whose boss is famous gets more from the same ad.
- **Money → fame:** with Gelt Street money she can **put on a show**: pick the play, the lead, the budget, the ads. Opening night, the
  Shmooze's critic sits in row C, the review is the front page. A hit pays her back over weeks and fades; a flop closes on Tuesday. A
  gamble with real skill in it, never a faucet: the sim proves it.
- **It cuts both ways:** famous people get followed by a man with a camera, tipped worse by hustlers, recognised by a cop. A
  scandal closes the show; a great night softens one. Fame fades if she stays away.
- **Crooked (rule 14):** counterfeit tickets from the man by the subway (they may not scan), a paid review, box seats for an
  official who has her permit on his desk (power's bribery, with its risk), laundering through a show nobody has seen
  ("sold out" every night, empty house: the Commission counts seats).
- **The people cross over:** Gelt Street's traders in the good seats after the bell, Mendy who always cries, the ABA office's
  night out, the matchmaker who books row F for a first date (a visit's story), her neighbours asking for tickets, her secretary who can
  get her in. One line each, through `react` / `connect` rows, never a pop-up.
- **The square answers back:** busk or dance on the plaza and a ring of people forms; stop to look up and others stop to look
  up; the street portrait hangs in her house; the souvenir goes on her shelf; a photo on the steps with friends goes in the
  scrapbook; New Year's Eve everyone she knows is somewhere in the crowd.

## Limits
Our own companies, characters and logos only; no real brand, show or character. No ad for the casino or any betting. On Shabbos and
Yom Tov every one of the game's companies' screens says only "Good Shabbos" / "Good Yom Tov", quietly; no hustlers, no shows, no lotto. Nothing
in Dina's mode. No new pop-ups. The hustlers are adults and never bother a child. These are pretend ads: nothing to do with the iPhone app's
real ones.

## Speed
The hard part. All screens share one or two picture sheets animated in the shader (no canvas repaint per frame, no light per
screen — the glow is painted light + bloom where the level allows), buildings merged, crowd instanced. Bar: no slower than Gelt Street on LOW and
MEDIUM (4 alternated pairs), nothing left on the graphics card after leaving.
