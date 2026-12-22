# 🌃 Times Square-ish — the plan (roadmap 85, owner 2026-12-22)

The owner: "you could start working on Times Square… the dedicated part of Manhattan… a bunch of buildings and flashing
billboard lights and everything. The ads could be for the companies in games, and you could even make a system that the ads
that are shown are based on the company sizes and how much they could afford to advertise. And, maybe it'll be worthwhile for
them to pay for more advertising, even though it comes out of their budget, because maybe they'll get more customers. …people
packed in the streets and make it annoying to drive in there… those costume scammers on the street, like a parody of them.
Maybe a Q train that goes there also. And you could add other things also… that you think would be funny or useful."

**Starts after** ci/qtrain (the Q to Manhattan) has landed. Two builders, in this order: **A `ci/timessq`** (the place), then
**B `ci/adspend`** (the ad system; it can start once A's screens exist). A switch each, off until finished.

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
   the red steps: sit with friends and watch the screens · the half-price ticket booth and a show ("Kvetch: The Musical", a
   short stage scene she can sit through) · the man with "free" CDs · "you like comedy?" ticket sellers · a souvenir shop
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

## Limits
Our own companies, characters and logos only; no real brand, show or character. No ad for the casino or any betting. On Shabbos and
Yom Tov every one of the game's companies' screens says only "Good Shabbos" / "Good Yom Tov", quietly; no hustlers, no shows. Nothing
in Dina's mode. No new pop-ups. The hustlers are adults and never bother a child. These are pretend ads: nothing to do with the iPhone app's
real ones.

## Speed
The hard part. All screens share one or two picture sheets animated in the shader (no canvas repaint per frame, no light per
screen — the glow is painted light + bloom where the level allows), buildings merged, crowd instanced. Bar: no slower than Gelt Street on LOW and
MEDIUM (4 alternated pairs), nothing left on the graphics card after leaving.
