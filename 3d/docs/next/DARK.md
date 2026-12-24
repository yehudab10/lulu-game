# THE DARK ROUND — the shared plan (coordinator, 2026-12-24)

The owner, 2026-12-24: "Any other crazy 18+ ideas we can add? I wanna hear really messed up things." Then, of the coordinator's list of ten:

> "I like 1, but wouldn't we need an insurance thing part of the game then? And also wouldn't she lose lots of progress unless we do it in a specific way which
> I guess the agent can figure out? I'm also assuming the life insurance money would have to be pretty big for this to be worth it which I'm fine with. 2. This is
> good except Florida isn't in the game yet so maybe do Israel for now. Follow all rules if immersion. … 5. Not bad, u could do this. 6. Good one … 8. I like this
> one. 9. Yes this could be really cool and should be integrated with the power and immersion thing. I guess it'd also be pretty interesting for people to disappear
> in different ways. I'd take this even deeper and darker, I'm imaging some sort of hunger game parody. 10. Lol also could be good. … Remember to integrate everything together"

So: build 1, 2, 5, 6, 8, 9, 10. **Not chosen, do not build:** 3 the other Lulu (players would think it's another player), 4 the night with no laws, 7 the breakup agency.

| Branch | Builds | Row |
|---|---|---|
| `ci/latelulu` | 1 the late Lulu + a real insurance counter | 112 |
| `ci/vanish` | 2 the hitwoman who can't do it + the shared "who's gone" list | 113 |
| `ci/hungry` | 9 the rich people's game | 114 |
| `ci/drlulu` | 8 Dr. Lulu, no license + 10 the boss won't wake up | 115 |
| `ci/oneinch` | 6 one inch a night + 5 what's in the kugel? | 116 |

## The seven
- **1 THE LATE LULU: a system of the open world, not a one-time story** (rewritten 2026-12-24 with the owner's words; the first version said "once in a save, nothing changes hands, one press ends it, 25,000–60,000", and that is replaced).
  > "it feels like pretty stupid if Lulu could just get all of her stuff back just like that … it should be way higher, and there should be some sort of system to it … It's more than a story. It's the open world."
  > "Yes, this seems good. I'd even increase the insurance payments to even, potentially bigger things depending on how worthy she is, how valuable she is. A clean slate would also kind of have to affect, I guess, a lot of areas of the game."
  - **NEBECH MUTUAL first** (built: `features/insure`): a counter anybody can walk up to; a policy on her car, home, jewels, ship; claims argued on page 40; the law about the car.
  - **What she's worth.** The policy on HER follows what she really has (homes, companies, ships, cars, jewels, shares, shops) and her standing, measured over days she played so it can't be borrowed for an afternoon. A slope with no top number: about 40,000 for an ordinary Lulu, 300,000 and more for a big one, up to a million for the biggest. The price and the questions grow with it (a second man, a medical, a company in Israel that takes half). A worthless Lulu gets a worthless policy.
  - **How she went.** Always an ACCIDENT, staged, seen by the right people, with something she owns and nobody in it: the swan, a car off the pier, the ship that comes home without her, the helicopter on a sandbank, the "wrong" elevator. Ordinary pays once, big twice, spectacular three times. The thing itself is insured separately, and it is really gone.
  - **Who gets it.** She picks them beforehand, each with a character and a price: honest, slow, greedy, "I thought it was a gift".
  - **The estate.** She prepares by hand: sells, gives to a keeper, puts it in a company's name, hides it; too much too fast is the first page of the investigator's file. What she leaves is divided and auctioned in public, and it is really gone: she gets it back by bidding in a mustache, by talking, by stealing, or by winning it. The lawyer reads her the whole list beforehand. The money in her pocket isn't in it. **Always hers:** her room at Ima's, Ima's minivan, her account and name, friends, badges, stickers, pets, apps, the clothes, joining.
  - **A clean slate, both ways.** Fines, warrants, loans, the feds' board, feuds and a bad name die with her; so do her standing, her regulars, the mayor's ear and her jobs. And it is NOTICED: a file stamped CLOSED, her stool, a new sign on her shop, a stranger's price at Sal's, tales about her told TO her, "you remind me of somebody".
  - **Again?** No number says no. One file holds all her deaths: the same way or the same witness never works twice, and each time wants a new face, a new town, somebody else to collect. The first is the great score, the second comes out about even for a careful player, then it's an expensive hobby.
  - **Coming back** is a choice and it costs. People give her name back, partly; the trouble comes back whole; what was sold stays sold. Or she stays somebody else as long as she likes; the estate waits for the days she plays.
  - **Ima knows in ten seconds** ("You didn't call. A dead person has an excuse?"): nobody who loves her ever grieves. The evening about her at the Avenue M ballroom stays, and so does Mr. Zweifel, who has never paid a claim.
  - **HER PROGRESS IS SACRED** still: the lawyer's list is exactly what happens to the save, checked both ways for every road, with a reload at every step; the switch off in the middle = everything as before she went; an older app; her other device. **The heart is the registry**: `features/estate/map.js`, one line per saved thing: dies · the estate · hers · the world's. No line = it stays.
- **2 GONE, AND VERY HAPPY.** Word gets round that Lulu "makes people disappear" (she moved somebody's couch once). Clients ask in corners. She can't hurt a fly, so she stages it: the scene, the photo, the proof, and
  the "target" (always a grown-up, always in on it by then, usually relieved) gets a suitcase, a silly new name and a seat on TKA to **Israel**. Each one has a reason somebody wants them gone and a dream. Then she meets
  them there, at places that exist (the shuk, the falafel war, the beach, Kilometer 101, the Dead Sea), living it. And then a client books a vacation in Tel Aviv. Greedy = too many in one city, one of them writes home,
  somebody wants a refund; honest = tell the client, or talk two people into making up. The marshals, scandal and the Fixer care.
  `ci/vanish` also lands FIRST, small and early, **`features/gone/` → `ctx.gone`**: who has vanished (name, look, why, by which feature, where they really are): `add`, `at(place)`, `found(id)`, a cap, saved. The others put their
  people in it, so somebody who lost the game turns up washing dishes or selling corn in Tel Aviv. Everybody works without it.
- **5 WHAT'S IN THE KUGEL?** People keep going into one restaurant and not coming out; the neighbors have a theory about the meat. She looks: the freezer, the grinder, the locked door, the owner who hums. The truth: they couldn't pay the
  bill, and they've been washing dishes in the basement ever since, some for years, with a union, a bunk bed and a newsletter. Nobody's locked in: they're embarrassed. She can pay for one, tell, wash, keep the secret for a
  table for life, or take the place over and find out why he did it.
- **6 ONE INCH A NIGHT.** A house she wants, a grown man who won't sell and who has it coming (a miserable landlord, say). In at night on homes' own engine, move ONE thing one inch, out. By day she watches him: the
  tape measure, the salt circle of sugar, the expert he hires (her?). Everything she moved stays moved. Never a word about anybody's mind: the joke is the HOUSE. He sells cheap and is glad; or he catches on and moves HER things; or he starts to like it. The deed is realestate's, the profit is honest work's size.
- **8 DR. LULU, NO LICENSE.** A front, a white coat, a diploma from a cereal box. Faces are clay here: chins, ears, eyebrows, foreheads, cheeks, hair, a smile that won't stop. **NEVER A NOSE, nor a word about one** (that joke is about Jews, and
  it's an old and ugly one), never a body: face, ears, hair and hands only, no cutting, no needle, no blood, nobody undressed. By hand, with a picture they brought in. What she makes walks round town afterwards for weeks, and they say hello. Good hands are a
  real business; greed is upselling eyebrows. The board, a rival with a real license, somebody famous who wants to look like Lulu, somebody who can't be recognized by the people he owes (`ctx.gone`).
- **9 THE RICH PEOPLE'S GAME** (the biggest; the deep, dark one). A dozen broke grown-ups, a mansion nobody can leave, people in evening clothes behind glass, eating. Two ways in: she owes money (evil's loans, a bad week), or she's rich enough that the envelope comes to her as a GUEST
  (`ctx.power`'s rungs), and she can end up on either side of the glass. Rounds she plays with her own hands, each about people, not reflexes only: share or keep, vote, lie, carry somebody or don't. Allies who remember. Sponsors who send the one she needs a useless thing. The one who loses
  **vanishes, every time in another way** (a trapdoor, a claw from the ceiling, mailed, rolled up in the carpet, the lake of cholent, a door that wasn't there yesterday), and nobody says where to. The dread is real: the empty chair, the plate cleared away, the announcer's voice. Then she finds out where they
  go, and that is worse and funnier. She can win, break it from inside, get out with somebody, or be offered the best chair: running it. That road is there, it pays, and it costs her people. Expose it = scandal + the feds. A parody of the whole KIND of story: our own names, clothes, signs and sounds, nothing
  from any film or book (no arena names, no salute, no cannon, no tracksuits or masks people know). **Nobody bets, and there's no betting in it** (no new betting surface). Grown-ups only: no child in it, watching, or mentioned as a contestant.
- **10 THE BOSS WON'T WAKE UP.** He hasn't slept in four days (he says so, then he's out, snoring; nothing was given to him, he's fine). In ten minutes there's the biggest meeting of the company's life. She works his arms from behind the chair, does his voice, signs, drinks his coffee, takes him
  down in the elevator. What she makes him say is what the company does (corporate's books, the market hears of it like everybody: never a tip that's free money). He wakes up and loves it, or finds out, or she keeps doing it.

## The lines, for all seven

- **Nothing that looks like how our people mourn or wait for somebody taken:** no missing posters or flyers, no faces on poles, ribbons, candles or vigils, nobody counts days, and **no empty, saved or set-aside chair or place at a table for somebody who's gone** (that is the hostages' chair; coordinator, 2026-12-24). The town is nosy, never grieving.
- **Nothing that adds up to the Holocaust,** however innocent each piece is: where people go in and don't come out, no heaps or rows of hats, shoes, glasses, suitcases or clothes left behind, no bunks, no uniforms or numbers on people, no ovens, smoke, chimneys, showers, soap, trains or lampshades near it (coordinator, 2026-12-24). A cartoon can be as frightening as it likes about soup, kugel and landlords. Nor (2026-12-24, found in Dr. Lulu's clinic): heads, faces, masks or casts of people in a row, a row of skin colors, a doctor or inspector who MEASURES anybody's face or head.
Dark means dread, greed, betrayal and a terrible idea carried out politely. The camera may believe the worst; the truth is always that nobody died and nobody was hurt.
No death, blood, gore, bodies, real weapons or how-to; **no suicide or self-harm, not as a hint, a joke or a misunderstanding** (number 1 is an accident, staged, with nobody in it). No sexual content, always modest clothes. No child in any of it, no animal hurt. Nothing holy a prop, a gag, a
reward or a place for this: no funeral, shiva, kaddish, stone, shul or rabbi in number 1 (an evening with bad speeches and good food). No jokes AT Jews: no money or greed stereotype (the greedy one is a person, not a type), no noses. No real people, no politics. In Israel: no borders, conflict, soldiers in it, and nobody is
taken anywhere against their will, there or on the way there (they go because they want to; the words hostage, kidnap and siren don't exist). Nothing in Dina's mode; shut on Shabbos and Yom Tov; no 18+ switch.

## Everybody lives in one world, and everybody gets their own turn (the owner, 2026-12-24, later the same day)
"it's a multiplayer world, it's open world, so everything kind of has to sync up for the most part. But I do want to give everyone an opportunity to do stuff with those to an extent." So, for every story here
(it replaces "solo first" below; ARCHITECTURE's shared / personal table says how each kind of place does it today):
1. **The PLACE is the world's.** The restaurant, the mansion's gate, the counter, the clinic's front, a cart: the same spot, sign and opening hours for everybody, from the world's clock and a seed, never from one player's save.
2. **The STORY is hers.** How far she is, what she chose, what she was paid. Nobody can use up, finish, spoil or steal somebody else's: no single customer, victim, policy or chair that is gone because another player was first. A story's people are its own characters, never one of the shared crowd, so two players side by side never see one man here and gone.
3. **What she DOES is seen.** Friends and strangers near her see her do it (carrying the suitcase, in the mustache, the laptop on her lap, wheeling the boss), and the big moments once, by one `mp.event`. What her story left on the street (a face she shaped, her front's sign) others may see as hers, light; if it can't be shown, they see something sensible, never an empty spot she talks to.
4. **Friends can JOIN, by asking.** Each story names its good part for two or more and builds it after its solo slice works (through `ctx.group.invitable`, partners, the shared rooms; the pay split as `payCrew` does). A friend helping never loses her own turn at the same story later. Suggested: 9 = the best one: up to four friends as contestants at one table, who vote, help and betray each other, only among friends who both said yes; 10 = one is the arms, the other the voice; 2 = one stages, one takes the picture or drives the taxi; 6 = one keeps watch at the window; 5 = washing dishes side by side; 1 = a friend at the memorial evening who has to keep a straight face; 8 = a friend in the waiting room, or in the chair (it washes off); the illegal laptop = one plays, one watches the street.
5. **The town's mystery** (`ci/missing`) has a part that is the same for everybody (what the town talks about this week, from the world's calendar and a seed) and a part that is hers (what the town suspects about HER). In a group everybody hears the same talk.
6. Never against another real player: their coins, things, name and look stay theirs, and nothing happens to them they didn't say yes to (Player law's own rules).
7. Both sides, slow connections, somebody leaving in the middle: the one who stays always gets a way to finish. A test with two pages for each part for two. The relay as it is today should do; new relay code only under golden rule 3's standing approval.

## The rules that decide whether it's good
- **She does it, in the picture** (today's lesson, `interiors/film.js`, `filmcam.js`, `heist/play.js`): no black cards, no lists of options where a pair of hands would do. Phone upright first, wide, controller; a finger must always have a way out.
- **It's in the world**: nobody opens it from a menu. A person, a rumor, a door, a letter. No new pop-ups. It remembers, and people talk about it afterwards (connect, buzz, the Shmooze, Ima, react).
- **Golden rules 5 and 14**: careful pays, careless about even, greedy loses; nothing repeatable is free; the world says no, not the game; more never makes less; no timers or caps. A sim per money road, in `scripts/money-benchmark.mjs`.
- **They plug into each other and into what's there**, each through optional calls (`ctx.x?.y?.()`), each good alone: a loser of 9 in 5's basement; 8 gives the late Lulu a new chin; 1's investigator looks under 2's scene; 10's company is 9's sponsor; a house from 6 for somebody who has to vanish; Nebech insures 8's hands.
- One world: the section above. The solo slice may land first, if a friend standing there already sees something sensible.
- **Light**: rooms load when entered, everything is given back on leaving, measured on LOW.
- **Don't ask for permission for what you can do yourself.** Small landings: the first playable slice in a few hours, then more. Exact sha to the coordinator, who reads, tests and lands. At most one what's-new note a landing; "big" only for the first landing of a number, and the coordinator picks the day.
- One plain sentence per feature for the App Store notes (`store/RESUBMIT_18PLUS.md`) in the hand-over: what it is, honestly.
- **Afterwards** the two trailers are filmed again with these in them, so leave a way to stage each big moment (`ctx.<id>.debug`).
