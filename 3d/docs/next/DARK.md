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
- **1 THE LATE LULU.** First the thing that's missing: **NEBECH MUTUAL** (it exists, `corporate/companies.js`, second floor) gets a counter anybody can walk up to: a policy on her car, her home, her
  jewels, her ship, each worth having on a bad day and a little dearer than it pays on average; claims are argued, played, and the small print is funny. Move jewels' and the gallery's own Nebech rows onto it
  if that's clean. Then the life policy. She's "lost at sea" off her ship (or a rented boat): an ACCIDENT she stages, seen by the right witness. Then she's gone: a mustache, a new name, a room over
  somebody's store, cash only, no bank, no phone. She goes to an evening in her own memory at the Avenue M ballroom and hears what people really say; the neighbors divide up her things;
  Mr. somebody from Nebech, who has never paid a claim, doesn't believe a word. **Ima knows in ten seconds** ("You didn't call. A dead person has an excuse?"): nobody who loves her ever grieves. Ways it
  ends: paid and back with a story, caught (INSURANCE FRAUD is federal already), she gives it back, she stays gone too long and everybody is doing fine.
  **HER PROGRESS IS SACRED:** nothing she owns is ever removed from the save; it is only out of reach, by people and paper, while the story runs. A check compares everything before and after, for
  every ending, a reload at every step, the switch turned off in the middle, and her other device. One press ("I'm alive!") ends it at any moment, for a price in coins, never in things.
  **The money is big, the owner is fine with that**, and it can be big because it happens ONCE in a save: no company on earth sells her a second one. Suggested: 25,000–60,000 by the policy she dared to take,
  a careful player keeps most of it. After that a small second life in it (people still jump when she walks in), no second payment.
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
Dark means dread, greed, betrayal and a terrible idea carried out politely. The camera may believe the worst; the truth is always that nobody died and nobody was hurt.
No death, blood, gore, bodies, real weapons or how-to; **no suicide or self-harm, not as a hint, a joke or a misunderstanding** (number 1 is an accident at sea, staged, and a swim). No sexual content, always modest clothes. No child in any of it, no animal hurt. Nothing holy a prop, a gag, a
reward or a place for this: no funeral, shiva, kaddish, stone, shul or rabbi in number 1 (an evening with bad speeches and good food). No jokes AT Jews: no money or greed stereotype (the greedy one is a person, not a type), no noses. No real people, no politics. In Israel: no borders, conflict, soldiers in it, and nobody is
taken anywhere against their will, there or on the way there (they go because they want to; the words hostage, kidnap and siren don't exist). Nothing in Dina's mode; shut on Shabbos and Yom Tov; no 18+ switch.

## The rules that decide whether it's good
- **She does it, in the picture** (today's lesson, `interiors/film.js`, `filmcam.js`, `heist/play.js`): no black cards, no lists of options where a pair of hands would do. Phone upright first, wide, controller; a finger must always have a way out.
- **It's in the world**: nobody opens it from a menu. A person, a rumor, a door, a letter. No new pop-ups. It remembers, and people talk about it afterwards (connect, buzz, the Shmooze, Ima, react).
- **Golden rules 5 and 14**: careful pays, careless about even, greedy loses; nothing repeatable is free; the world says no, not the game; more never makes less; no timers or caps. A sim per money road, in `scripts/money-benchmark.mjs`.
- **They plug into each other and into what's there**, each through optional calls (`ctx.x?.y?.()`), each good alone: a loser of 9 in 5's basement; 8 gives the late Lulu a new chin; 1's investigator looks under 2's scene; 10's company is 9's sponsor; a house from 6 for somebody who has to vanish; Nebech insures 8's hands.
- Solo first; a friend nearby sees something sensible and nothing breaks. No relay change unless it's really needed (golden rule 3).
- **Light**: rooms load when entered, everything is given back on leaving, measured on LOW.
- **Don't ask for permission for what you can do yourself.** Small landings: the first playable slice in a few hours, then more. Exact sha to the coordinator, who reads, tests and lands. At most one what's-new note a landing; "big" only for the first landing of a number, and the coordinator picks the day.
- One plain sentence per feature for the App Store notes (`store/RESUBMIT_18PLUS.md`) in the hand-over: what it is, honestly.
- **Afterwards** the two trailers are filmed again with these in them, so leave a way to stage each big moment (`ctx.<id>.debug`).
