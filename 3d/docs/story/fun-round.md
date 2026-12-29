# Story Mode: the round of fun and love

The owner, 2026-12-28: **"I'm thinking we need more funness involved. It seems like we don't have enough in the story levels to make the player really fall in love with their characters and time period."**

This page is the brief for that round. Where an older page disagrees with it, this one wins. `BRIEF.md` (tone, sources) and `2-jerusalem-round-two.md` (plain talk, the lenient approach) still hold.

## Parked (2026-12-28)

The owner: "I got a different idea. Let's pivot this story mode into its own game. For now u can park it at some slash of Lulu.boats. The new story mode would need to be more integrated with the current open world. Less serious but still beautiful and plot twisty, and dark, I guess it would be single player(?) but things can carry over to the main world such as exclusive items only from story mode. I'm open to ideas"

- **This game** (Egypt, Jerusalem, the sea) is a game of its own now, at **lulu.boats/history** (`history/index.html`; the working title "Lulu, Long Ago" is ours). Nothing in the Road Trip links to it, search engines are asked to leave it out, the iPhone app doesn't have it, and `gate.js › STORY` stays off. Nobody builds on it until the owner says so. Everything below stays true for whoever picks it up; unfinished work is on `ci/story-fun`.
- **Last landing 2026-12-29.** Everything finished is on main: the race, the ladder, the oven, the five stones, the round in the cellar, the stream bed, the grasshopper, Shimon, the sea that divides, and all 174 lines of this round. Not begun: the man from Athens, the uncle, the sandals. The figures (`look/guests.js`) are there, and the Athenian's six lines are spoken. Five short lines have no voice (race: "Short way!", "Sorry! Sorry, uncle!", "Hup!"; lid: "Who's going with Yose?"; field: "That's exactly how your father sang it."). Where the sea rests: `script/1-sea.md` › "Where it rests". Nobody has listened to the voices with human ears yet, and nobody has measured the sea on a real phone.
- **The recordings** the voices are made from are only on the branch `ci/story-sound`. Never delete it.
- **The new Story Mode** is another thing: a mode of its own, single player, other code, other rules: `3d/docs/next/five/BRIEF.md` on `ci/five`.

## Where things stand

Both chapters were told a second time, are fully voiced and are live behind the switch (players don't see Story Mode):

| Chapter | Address on lulu.boats/3d/story.html | Script | Code |
|---|---|---|---|
| Egypt, about 30 min | `?story=1&map=egypt2&fresh=1` | `script/1-egypt-v2.md` over `script/1-egypt.md` | `3d/js/features/story/egypt2/` |
| Jerusalem, about 44 min | `?story=1&map=jerusalem2&fresh=1` | `script/2-jerusalem-v2.md` | `3d/js/features/story/jerusalem2/` |

**What this round has put in so far (2026-12-28).** Jerusalem: the frame (`home`, `bed` and the lines that remember), and really in the places: holding the ladder, the oven, the five stones, the race over the roof, the round in the cellar, the stream bed under the torch. All with voices (the extra lines of stones, stream bed and home are still being spoken) and sounds. The shortest way got 3:42 longer. Still to come: the open stretch (the man from Athens, the grasshopper, the uncle, sandals, calls), better sleepers on the roof. Egypt: only gray trials (`&map=toysegypt`: hand, handnight, lamb, crowd). The white stone of awe is a gray trial, too (`&map=toys&scene=stone`), and the hanging hail (`&map=toysegypt&scene=hail`; for the real one: cut the bank short before it runs out between the fields, because the sea has that picture; `toysegypt/out.js` asks for `step-earth-bare`, which exists only numbered -1 to -5: use `sound.vary`); the sea's water is on `ci/story-fun-water`.

`&scene=<name>` starts at a scene. The first tellings (`egypt`, `jerusalem`) stay until the owner says the second ones are better.

## What's wrong (from the scripts, scene by scene; check it by playing)

1. **She watches people more than she does things with them.** Most of what the player does is "go there" or "hold the button". The five stones with Miriam, the only game between two people in Jerusalem's good year, is ONE throw.
2. **Nothing is there just because it's nice.** Every action moves the plot on. There's no time to be in the place and poke at it, except the long looks at the Beis Hamikdash.
3. **Nobody is anyone's friend yet when it gets dark.** We're told that Elazar is sweet and funny. Nine years later he searches her house for bread, and it only hurts if the player has laughed with him first.
4. **The time is shown, not lived in.** What did children play, how does one haggle, what's it like to have seventeen strangers on the roof?

## What we want

After the good part of a chapter the player can name each main person, say one funny thing about them, and would have liked to stay longer.

1. **Love comes from doing something together, by choice, more than once.** Not from a line that says how dear somebody is.
2. **Every main person has ONE thing that's theirs**, which the player does with them: real play, with a knack to it, funny when it fails, a little better each time.
3. **The same thing comes back in the dark, changed.** That's why it's there. She throws the five stones again in the cellar; she bakes one loaf with the hands that learned on forty. Nobody points it out.
4. **One open stretch in each chapter's good part:** a small place (a street, a yard, a roof) with a handful of people and things, in any order, or none of them. No list, no counter, no clock. A line somebody calls tells her when to move on, and she can stay.
5. **People remember.** What she did with them turns up in what they say later: two or three lines per person that depend on it, and a good line for when she did nothing.
6. **Funny.** Families tease. Things go wrong in the good time: burnt loaves, a lamb in the bed, a baby in the flour.

## Things to start from (ideas, not a list to tick off; better ones win)

**Jerusalem, the good year (Sukkos).**
- *Miriam:* the five stones as a proper game with rounds; she gloats and bends the rules. A race over the roofs from sukkah to sukkah.
- *Elazar:* dares. He teaches her to juggle with figs, badly, on the day before the night of the torches. He talks too much and falls off something.
- *Yose, one year old:* he crawls off with whatever he can swallow; she gets one thing into his head (a word, a clap, a face). Nine years later he still does it.
- *Abba:* the morning rush. Loaves on the wall, off before they burn, people calling, his song with the three wrong notes.
- *The street:* people from everywhere, their goods, their odd questions; haggling where the other one enjoys it too.

**Egypt, before the evening** (the lamb has been in the house for days; the script starts on the last one).
- *Noa and the lamb:* it gets loose, it eats things, it sleeps in the wrong bed. Hide and seek with a child who can't keep quiet.
- *Meryt and Paser:* the loose brick in the wall between the two houses. Things go back and forth through it: a fig, a joke, a made-up creature Paser and Noa add to in turns. Then comes the knock.
- *Grandpa:* he bets on everything, and cheats.
- *Uri:* something he's proud of and bad at.

## What stays out

- Coins, scores, stars, collections, counters, a list of goals, a second button. One button and a thumb, as in `script/how-it-plays.md`; new moves are new uses of them.
- **No play once the dark starts.** The rope, the meal, the knock, the hunger, the fire and the going out stay as they are, but for the one quiet moment where a game comes back.
- **Nothing holy is a game:** not the Avodah, the lamps, the lulav, a brachah, the blood on the door. Beside them people may be as funny as people are.
- Nobody is laughed at for being poor, a slave, a Jew or an Egyptian.
- No longer chapters: the straight way through grows by five minutes at most. The rest is by choice.
- **Chapter 5 isn't touched, and nothing here is a model for it.** Chapters 3 and 4: ideas on paper only. Nobody builds Spain before the owner says yes.
- What people play, sell, eat and say comes from the sources (BRIEF rule 12), with the exact place, and gets its lines on "Where this comes from". What we made up is marked as ours.

## How to work

1. **Play both chapters whole first**, on a phone-shaped screen, before reading about them. Write down where you smiled and where you were bored.
2. **One page per chapter** (`script/1-fun.md`, `script/2-fun.md`): who, their one thing, where it returns, which existing step it uses, what comes out to make room. The facts are checked now, not later.
3. **Gray first.** Each toy as a rough version in the engine. The test: does somebody do it a third time without being asked? If not, it goes. Four that are fun beat ten that are there.
4. **Then really built, Jerusalem first:** look, voices, sound, tests. The owner gets the link and plays before Egypt follows.
5. **A cold player at the end** who has read nothing: who are these people, whom do you like, why, where did you want to stay?

## The sea: which water (decided 2026-12-28)

Two makers built the `walls` scene separately; the owner asked for the best and for the weaker one to be stopped and told why.

- **Goes on: `ci/story-fun-water`** (from zero; wave code ported from Ultra Water, MIT, notice in `sea/NOTICES.md`). A real night, deep water, wet ground that mirrors people and walls, people seen behind the water.
- **Not taken as a whole: `ci/story-fun-look`** (head 6725a441c). Lost on even gold flecks, light on the clothes that looked like cracks, a pixelated crest. Don't merge the branch itself again.
- **Its maker brings its strengths into the winner** (owner, same day: "have the first version agent work on what was good on version 1 and integrate it into version 2"): the big calm hollow, the streaks along the curl, the rounded white lip, the calm light. Branch `ci/story-fun-wave`, files `sea/swell.js` and `sea/flow.js` only; everything else in `sea/` is `ci/story-fun-water`.
- **The water is held:** slow and heavy, one broad glow that follows the fire, no flicker. Look at a strip of 6 frames a second, not only at a still.
- **How high:** the front wave is 20 to 30 m, so that its crest can be seen on an upright phone; higher water rises behind it. The sources' height (about 290 m) stands on "Where this comes from", with one honest sentence that ours in front is lower.

## Hand-over, the technical part

- **Steps:** `ENGINE.md`. `{ tasks: [...] }` (things in any order), `toss`, `bake`, `sort`, `rock`, `clap`, `still`, `share`; what she did is a fact the later lines can ask for. New steps go beside them.
- **People and how they move:** `look/KIT.md`, `look/DIRECTION.md`, `look/STATE.md`; tools on `ci/story-look`. Every line has a face, somebody it's said to, and one hand at most.
- **Voices and music are made by us, free** (`sound/SOUND.md`, `EGYPT.md`, `JERUSALEM.md`, `EFFECTS.md`). The recipes and the first take of every voice are on **`ci/story-sound`** under `3d/docs/story/sound/make/` (`v2-cast.json`, `v2-voices.py`, `takes/`): a new line must come from the same take, or the person changes. No Suno, no paid service, no copy of a real voice, no put-on accents; no woman or girl sings or hums; no brachah, tefillah or pasuk by a machine voice.
- **Facts not merged yet:** newer versions of `facts/2-jerusalem.md` and `facts/bayis-outside.md` are on `ci/story-facts`.
- **Limits (LOW):** 120 draws and 150,000 triangles, 90 MB of pictures, 4 MB until the first picture, about 30 MB for a chapter, 20 MB of sound held at once (Jerusalem stood at 27.8 MB before the second half of its voices, so measure first).
- **Every scene upright (390x844) and sideways:** whoever talks is in the picture. The first picture takes about 20 s at 1.5 Mbit/s; don't make it longer.
- **Tests:** every `scripts/tests3d/story*.js` with `core,platform,pack`; `storysecond` and `storyegyptsecond` play a chapter to the end both ways, and must also do so when she skips every new thing.
- **The switch stays off:** `3d/js/features/webdoor/gate.js › STORY = false`. Website only, nothing in the iPhone app (test `storyapp`), no What's-new note. The dedication page stays hidden and untouched.

## Open with the owner

Which of three voices Lulu gets (1 is in for now), which voices are weak, whether the second tellings replace the first, and a yes or no to Spain.

## Added by the owner while it was running (2026-12-28)

- **Playable action:** "I'm wondering if you can even have some more action scenes that are playable." → `script/action.md`. In the good part wild and funny; in the dark only danger the story has already, short, never a game, never a weapon, nobody dies so that she can try again.
- **Egypt goes on to the sea** (asked whether it should, with the cost named: a new place, and longer than the five minutes): "Yeah sure. U can delegate agents to work on different parts such as accuracy from Jewish sources, graphics, sound, etc. I want to make it really immersive and awe. If we can have crazy scenes that'd be great." → facts `facts/1-the-sea.md`. The five minutes still hold for everything else. Built after the rest of Egypt's round; its facts and its water are tried out earlier.
- **A swarm, and only the best stays** (while Jerusalem was being built): "Swarm with agents for best quality and terminate the ones that produce less then ideal results and let them know about this." → rivals on the same job where taste decides, an independent checker for the sources, and every agent is told. Judged is what one sees, hears and plays. Saying honestly what's weak never counts against anybody; hiding it does.

**About the sea, after seeing the trial (2026-12-28):** "I don't know if I'm happy with the C texture, graphics, and animation. […] I'm wondering if you could steal some water, texture tips, either open source or even not open source. Just look at what prompts people are using online, see what tools they're using that are free for you to use, and just, make it much more better and beautiful."

What follows from it: no blocks or joints in the water. It has to read as water at first sight: swells, foam, spray, light through thin crests, wet ground. Code only from projects whose license allows it, with the notice kept; from everything else only the idea. Two agents make the same picture (`ci/story-fun-look`, `ci/story-fun-water`); the better one makes the whole sea.

**More danger and more awe (2026-12-28):** "Can we have more interactive violent or Godly interactive scenes? Ofc sourced"

The coordinator's pick (sources opened that day: Shemos 9:18-26 with Rashi and Shemos Rabbah 12:4; Rashi 14:19; Shemos 14:24-25; Josephus, War V.6.3 and VI.5.3; Yoma 39b):
1. **Egypt, the hail with fire in it.** Whoever is outside dies; whoever feared the word brought people and animals in. The ice stops at the edge of Goshen. **Changed the same day:** the owner asked whether it's written anywhere that Jews went over to save Egyptians. It isn't, as far as we know, so nobody of ours goes over or saves an Egyptian. An Egyptian who feared the word brings her own in (9:20); our people see it from the dry side (9:26).
2. **The sea, the arrows.** Arrows and stones come out of the dark, and the cloud takes them.
3. **The sea, the wheels.** The chariots come after them, and the wheels come off.
4. **Jerusalem, "The stone is coming!"** The watchmen see the white stone and shout; whoever hears it throws himself down. Then the Romans blacken the stones.
5. **Jerusalem, the armies in the clouds,** before sunset, over the city; and the heavy gate that opened by itself.

Rules for all of them: the player runs, holds, pulls, hides, saves; never hits or kills. Danger is real, but no blood and no bodies. What Hashem does is never a power, a button or a reward: she only lives under it. No voice, hand or figure for Him, none for Moshe or an angel. Not used: the keys thrown up to heaven (Taanis 29a), because that is the first Beis Hamikdash and ends in the fire. For these scenes the way through may get about two minutes longer in each chapter.

The plan: `script/awe.md`. Order in gray: the stone (by whoever makes the sounds), then the hail. The arrows stay short, for the look at the family from out of the dark. The wheels are decided in gray; Grandpa sitting down stays in any case. The clouds come last: they need two new sizes of people and a voice.
