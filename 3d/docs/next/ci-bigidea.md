# 📐 The Big Idea — do things nobody wrote in advance (roadmap 88: `ci/bigidea` + `ci/works`)

The owner, 2026-12-22: "figure out how to make power more aligned in Coney Island. We need more freedom in the game overall. For example mayors should be able to have
the power to construct big things and so could powerful people either with money or with status's or violence or something. After all, the game is 18+ already. I'm kind of
imagining that u can have some sort of system where things can be done in game despite not being there already. For example u could have some groundwork for code where
players can do crazy things that most games don't have. For example, a mayor can choose to start funding a private grocery store, or they could choose to do something
to rent or some really rich person can choose to defy laws and start building something without permits, a person can choose to construct a new ride on Coney Island etc.
possibilities could be almost endless tho I'm not sure the best way to make this system where it's still user friendly and doesn't use ai in game."

## The answer in one line
**An idea is a SENTENCE made of blocks; the world is made of PEOPLE WHO WANT THINGS; what happens is worked out from the two.** We write blocks and wants, never outcomes.
Twenty verbs × sixty things × thirty places × six ways is tens of thousands of ideas nobody typed in, each with an answer that makes sense. No model, no server brain, no free text.

    I'm going to  [BUILD]  [a coaster that spins]  [on the empty lot by the boardwalk]  [with my own money]  [and no permit].
    I'm going to  [FUND]   [a grocery store]       [on Avenue J]                        [with the town's money].
    I'm going to  [FREEZE] [the rents]             [in Midwood]                         [by order of the mayor].

## The blocks (all DATA: one row each; a new row works with everything already there)
- **DO** — build · fund · buy up · open · close · ban · allow · tax · make free · freeze / raise / cut (a price, a rent, a fare) · move · rename · tear down · paint · throw (a parade, a feast) · guard · block · spread (a rumour)
- **WHAT** — a grocery, a ride, a tower, a statue (of herself), a bridge to nowhere, a park, a parking lot, a pickle museum; and things that aren't buildings: rents, meters, the noise, pigeons, Tuesdays, a rival's
  shop. Each carries TAGS (`food`, `loud`, `tall`, `cheap`, `green`, `silly`, `traffic`, `jobs`, `view`, `dangerous`…) and numbers (cost, upkeep, size, who works there).
- **WHERE** — a lot, a block, a street, a town, the boardwalk, the beach. Tags too (`homes`, `shops`, `seaside`, `historic`).
- **HOW (what her power is)** — and this is the answer to "either with money or with status or violence":
  **the office** (mayor: the budget, an order) · **money** (hers, a loan, investors, her listed company) · **standing** (power's rungs, a favour called in) · **fame** (the crowd is on her side) ·
  **fear** (the family's people, a threat, a crew that turns up at night) · **nerve** (just start, no permit, and see who comes). Any idea can be tried any way, by anybody, from day one (golden rule 14): a nobody
  with a shovel may begin a tower. The world says no with people, prices, law and gravity.

Not every pair makes sense ("freeze a statue"): verbs take kinds of things; nonsense is simply never offered. **Silly but possible is always offered.**

## The people who answer (what makes it feel alive)
Every town has about a dozen INTERESTS, each a face she already knows, wanting and hating TAGS: tenants, landlords, shopkeepers, the Shmooze, inspectors, the police captain, the family, the unions, parents, the
pickle lobby, the boardwalk's old-timers, the birds man. An idea's tags against their wants → who backs it, who fights it, and HOW each fights (a petition, a lawsuit, a price war, a stop-work order, a picket line, a
brick with a note, a very long speech). Fights use what exists: `cityhall` protests + inspectors, `law` + court, `scandal`, `react`, `careers`' family + election mood, `stocks`.
She answers back in kind: talk, pay, compromise (change ONE block of the sentence: smaller, elsewhere, free on Tuesdays), win them, ignore them, lean on them.

**The town has a memory: a few plain numbers** (rents, food prices, jobs, traffic, noise, safety, fun, trust). Ideas push them; neighbours, shops, rents, crowds, elections and the news read them. Second effects come by themselves: a
funded grocery → food gets cheaper → the old shops lose customers → their owners picket → the rent beside it goes up. Everything drifts back unless she keeps it up (upkeep).

## It happens to EVERYONE, and everyone can answer (owner, 2026-12-22, the same day: the core of it, not a last stage)
"the new system should be affecting everyone. Players and npcs should be able to act with what a player does whether it's a law or a building. Whether in a positive way or negative way. It would need to be integrated tho like npcs
would need to notice it and depending on the size of the change would need to be more noticeable by npcs. For example the paper might pick it up or protesters or more to build upon."

**1. One world.** A law or a building is a row in ONE registry on the relay (`server/ideas.mjs`, `WORLD.ideas`, OFF first; model: `civic.mjs` for what a mayor orders, `homes.mjs` for who holds a lot). Every player in that town lives with it: the ride
stands on everybody's Coney Island, the frozen rent is everybody's, the banned thing is banned for all. Without the relay (or offline) it is her own town's, the same code. The outcome is computed from the row by the same pure file everywhere (`ideas.js`),
so nobody's town disagrees. Stored: the player id, the username, the idea's ids and numbers, the answers' counts. No text.

**2. SIZE decides who notices.** `size(idea)` 1 to 5, from what it costs, how many people it touches, how loud / tall / strange it is, and who did it (a mayor's or a famous person's small thing is bigger). Size grows when people fight over it and fades as they get used to it.

| size | like | who notices |
|---|---|---|
| 1 | a bench, a painted hydrant | whoever walks past it: a look, a word |
| 2 | a booth, a parking rule on a block | the block: neighbours talk about it, shopkeepers mention it, someone tries it |
| 3 | a grocery, a rent change in part of town | the town: a small piece in the Shmooze, a petition or a queue at the door, an inspector, new habits |
| 4 | a tower, a coaster, a town-wide law | front page, radio callers, protesters AND supporters outside, the rival makes a move, prices and crowds shift, the election feels it |
| 5 | a bridge to nowhere, abolishing meters, rent at zero | every town talks: people come from Lakewood to see it, Gelt Street reacts, lawsuits, copycats, a holiday or a scandal named after it |

People notice with their EYES and in their own order: the one across the street first, then the block, then the paper. They stop, point, look up, take a photo, cross the road to avoid it, line up for it, bring a chair to watch the crane. What they say names the thing, its place and the player who
did it ("Whose idea was the herring wheel? …Hers? Of course it's hers."). Opinions come from what each one wants, so two people on one corner disagree. The feeling moves with time: shock → argument → used to it → "it was always here" → missing it when it's gone. One engine (`features/bigidea/notice.js`) feeds
the things that exist: `react`, `life` / `streets` crowds, `cityhall/protest.js`, `careers/newsboard.js` + `reporter.js`, `scandal`, radio, homes' households, `stocks`. Calm rules hold: no pop-ups, and size 1–2 never leaves its block.

**3. NPCs act, not just talk,** both ways: open a shop beside it, move in, invest, name a sandwich after it; or picket, sue, undercut, vote her out, start their own idea against it.

**4. Other PLAYERS act too.** Standing at it (✋), or from its row: **use it** (ride it, shop there) · **back it** (a hand on the shovel, coins into it, a "yes" sign) · **join in** (partners, by asking) · **fight it** (sign the petition, stand on the picket line and other players see her there, take it to court,
run against the mayor who ordered it, repeal it in office) · **build against it** (a quieter ride, a cheaper grocery). Counts move the answer for everyone; the seeded NPCs are the other half of every count (as in `careers/vote.js`), so a quiet day still has an outcome and one player with friends can't own it. One answer per player per idea.
Whoever did it hears what happened while she was away (one 📱 letter a day at most: who came, who's angry, what's due).

**Fair to other players** (rule 14 keeps these): effects on others stay inside bands, as the mayor's levers do today; nothing reaches into anyone's wallet, home, shop stock or name; a law never locks a player out of something she already owns or is in the middle of; a rule that makes life dearer always says so on the thing itself (the price tag, the sign), who did it, and what can be done about it;
every idea can be fought and every idea ENDS (upkeep, a term's end, a repeal, idle days); rate limits + a 🚩 on a thing somebody built to spoil the place; names from word lists only. A player's shop may lose or win NPC customers from what is built nearby, gently, with its reason and an answer she can give.

## Easy to use (it must fit one thumb, and a ten-second attention span)
- **Where:** a rolled-up plan she can open anywhere in 📱 (one row), or by ✋ on an empty lot, a desk (the mayor's), a "FOR LEASE" sign. Opened at a place, WHERE is filled in; opened as mayor, HOW is.
- **The sentence is the screen.** Tap a word, pick another from a short list of cards (six at a time, best fits first, 🎲 for "surprise me"). Never a form, never a slider wall, never typing.
- **Under it, plain words, live:** what it costs · how long · 👍 who'll love it · 👎 who'll fight it and how · what could go wrong. Honest odds. Then one button: DO IT.
- Ready-made sentences for people who don't want to think ("Three ideas for this lot"), and people she knows suggest theirs. Names come from word lists (NOODLE + TERROR + 3000), so nothing needs a filter.
- News of it comes the calm way: people say it, the paper prints it, a sign goes up. No new pop-ups. One row shows what she has going, each with its next step.

## Things really appear (`ci/works`)
A thing she builds STANDS in the world: a **kit of parts** (bases, walls, towers, roofs, signs, lights, moving parts) put together by a recipe from the idea's own tags and a seed. Fence and hole → scaffold and crew → opening day with a
ribbon → people really use it → it ages, breaks, gets painted, comes down. Cheap: one merged mesh + instanced bits per building, picture-perfect from the street, a door that opens on a room when the kind has one (the storefront / market
rooms exist).
**Rides are the showpiece**, built the same way: a MOVE (spins, climbs and drops, swings, floats, bumps, goes much too slowly) × a THEME (a kugel, a herring, the tax office, Bubbe's living room) × size × speed × how much was spent on
safety. She can RIDE what she built, and so can friends. A cheap one gets stuck at the top; the riders are served lunch. Nobody is ever hurt.
**Coney Island is where it opens:** the empty plot there already says "SOMETHING LOUD IS COMING. ANY DAY NOW, SAYS MR. FINK (sign put up in 1974)". She's the one who makes it true. Coney gets its own powers to deal with: the
Boardwalk Association (old-timers, one vote each, all of them no), Mr. Fink, the family who "look after" the booths, the inspector who loves rides. Whoever holds its plots holds the boardwalk: rent, whose posters hang,
who gets a booth. Then the empty lots of Midwood and Lakewood, then Manhattan.

## No permit: the road the owner asked for by name
Start digging. The crane man asks no questions (he charges more). A neighbour calls it in, sooner the louder it is. The inspector comes: talk, a fine, an envelope, a judge, or carry on at night. A stop-work order is a
piece of paper; going on is a bigger case. It can end finished and legal ("grandfathered"), taken down at her cost with the whole street watching, or seized and opened by the town under the mayor's name. Fear works fast and leaves enemies who remember.
Violence is cartoon and against property and pride: a crew leaning on a fence, a truck of herring tipped out, a crane "borrowed". Nobody shot, no guns, nobody hurt.

## Rules that hold
- **Rule 5, proven by a machine that tries everything:** a test runs every legal sentence (tens of thousands) through years of play: nothing throws, nothing prints coins for nothing, more never makes less, every idea has somebody for AND somebody
  against, every fight can end. Income comes from customers who can go elsewhere; size costs upkeep and attention.
- Nobody else's things: an idea never takes or changes another real player's shop, home, coins or name (what it may do to everybody's town: › It happens to EVERYONE).
- **With others:** the relay is part of the first public version, behind `WORLD.ideas`. Friends standing together see the same stage of a building, the same crowd and the same picket line at the same moment (world clock + seed); builders write + test the relay file, the coordinator deploys and tells the owner.
- NPCs have big ideas too: the real mayor, a rival developer, the pickle lobby. The world moves when she isn't looking, and she can fight THEIRS with the same blocks.
- No real-world politics, people or parties (policy satire as `cityhall/mayor.js`). Nothing holy is built on, sold, fought over or a gag (a shul's lot is never offered). No child in a crime. Quiet on Shabbos and Yom Tov: no work, no crews. Nothing in Dina's mode.
- A handful of ideas standing at once must cost the frame nothing you can measure on LOW (budget per lot; far ones a simple block).

## Who builds what (two sessions at once; the contract comes first, day one)
`features/bigidea/ideas.js` is PURE and shared: `Idea = { v, seed, do, what, where, how, opts }`, all ids and small numbers. `check(idea)` · `price(idea, world)` · `answer(idea, world)` → for / against / events · `step(idea, world, day)`.
- **(A) `ci/bigidea`** (`features/bigidea/`): the contract file, the blocks, the interests, the town's numbers, the sentence screen, the fights, the ties, **the NOTICE engine (`size`, who sees it, what they do about it)**, the every-sentence test. First landing: ideas that need no building, for a mayor,
  a rich player and a nobody, WITH sizes 1–5 noticed on the street and in the paper.
- **(B) `ci/works`** (`features/works/`): the kit of parts, building sites and their stages, the lots, rides she can ride, Coney's plot first; **and the shared registry `server/ideas.mjs` + its client** (one row shape for laws and buildings, agreed with (A) in `ideas.js`; `server/test-ideas.mjs`: two players at once, a lying client, a lot two people want, an idea
  that ends, the switch off, an old client). Exposes `ctx.works.lots(town)` · `raise(idea, lot)` · `state(id)` · `remove(id)`. First landing: a ride on Coney's empty plot, from the hole in the ground to the first scream; second: the same ride standing there for everybody.
Then both: other players' answers (back · join · fight · build against) → no-permit building end to end → NPCs' own ideas.

**A lot everybody wants** (B decides the details, writes them under "Decided"): there is one of each, so holding it is a real thing: ground rent, upkeep and idle days let it go; more lots open as they fill (Mr. Fink finds another "temporary" plot) so nobody is ever told "full"; a holder can be outbid only when her time is up, never robbed of it.
