# BACK IN FIVE MINUTES: Story Mode

*Spoilers. The coordinator's brief, 2026-12-28/29. Feature id `fivemin`, branches `ci/five*`. Where another page disagrees with this one, this one wins.*

## What the owner said

- "The new story mode would need to be more integrated with the current open world. Less serious but still beautiful and plot twisty, and dark, I guess it would be single player(?) but things can carry over to the main world such as exclusive items only from story mode."
- On this storyline: "This is actually a really good idea because it explains why the highway loops around in a circle. And it could also explain coins appearing randomly in the streets. I really like how it fixes plot holes. This would have to be done really well, and I'd have you use multiple agents to work on it. And yes, I agree with your point about you'd have to make the player forget about the girl."

- **Corrected by the owner the same night, and this wins over everything else here:** "But also I want this to be a story mode. It shouldn't be in the open world thing. Like, stuff from story mode should be able to be carried over into regular mode. Maybe even vice versa. But story mode is supposed to be, single player."

What that means: **Story Mode is a mode of its own, chosen on the title, single player.** It's played on the game's own map (the same Midwood, the same highway, the same driving, because the story explains exactly those), but in a copy that belongs to the story: its own time, weather, people and progress, nobody else online in it, none of the regular game's errands, calls, jobs, police or events unless the story wants them. It never starts by itself in the regular game.

**What crosses over.** From the story into the regular game: the coat, the lamp, the coin cart, Mirel as a passenger, and a few changed signs once it's finished. From the regular game into the story: her look, her clothes and the car she drives. Coins go both ways (one purse), but being rich decides nothing in the story.

- **And (2026-12-29), which wins over older lines below:** "I don't want to add in more clues later. I feel like the story mode would just be good to fill in existing plot holes about why things exist in this universe. But I also want the wording to be smooth and not sound like AI. … story mode could actually have big events that don't happen in the open world. You know, big, beautiful things, maybe dark things. Maybe some parts of story mode could, you know, use existing open world stuff. And again, like, stuff should carry over. Like, if a player gets coins in story mode, then it should be able to be carried over into the open world. And I guess vice versa."

What follows from that:
- **No clues are planted in the regular game.** `holes.md` part 3 is off. The story explains what's already there. (Mistakes in the regular game that contradict it, Zaidy and the hat, are still repaired.)
- **One purse.** Coins picked up in the story are hers in the regular game, and the coins she brings are there in the story to spend. Each story coin pays once per save, so playing a chapter again pays nothing new (golden rule 5). The story never takes coins by itself; she only spends what she chooses to.
- **Big events, at least one a chapter,** which can't happen in the regular game: big, beautiful, some of them dark. `setpieces.md`. Where `engine.md` advises something smaller, the picture comes first and the builder finds the way to it.
- **People talk like people.** Not every line is a punchline, nobody speaks in proverbs, each one sounds different.

So three things decide everything: **it closes the game's plot holes** (the loop, the coins on the highway AND in the streets), **the player really forgets her**, and **it's done really well**.

## The story in short

In 1962 a flood came. A convoy took Midwood out, there was one seat too few, and Mirel (19), who minded the light at Point Oy, offered to hold it so the others could see the road. "Back in five minutes." Everybody thought somebody else had gone back. After four days you can say sorry, after a month you need a cake; after a year they bent the road into a circle, because on a road that ends you have to get out and say hello, and on a circle you can wave. They always knew she was alive ("it's on. we checked."). The money they left at her door she threw on the road; one night a pink car came by and somebody was happy about it. Since then she lays the coins. She's 83.

1. **The bulb.** No coins on the highway, the lighthouse is dark, Midwood's old people stand in the street in slippers. Lulu drives out in a storm to change a bulb the size of a fridge, and picks up an old hitchhiker.
2. **Home, please.** Mirel directs her by a map of 1962. Old people hide. Bubbe: "I don't know this woman." Mirel: "She's wearing my earrings."
3. **Five minutes.** Lulu sits her on a bench: "Back in five minutes." The game gets wonderful, and the player forgets her. Night, rain, she's still there. **Now the player did it too.**
4. **Number 37.** City Hall at night: the machine is held at 37, and 37 numbered tickets without names, the last one in Bubbe's hand. The man with 38 had a date with her that Thursday.
5. **The trail.** Mirel has gone back. The coins lead to her door. At four in the morning the player lays them for somebody else.
6. **Big water.** The loop floods, a hundred cars go round in the dark, only her light leads them out. Go yourself, or make the ones who left her finally go?

Really in the game today (checked): the sign "POINT OY LIGHTHOUSE · it's on. we checked." (`landmarks/data.js`), "BACK IN 5 MINUTES" and NOW SERVING 37 with number 38 waiting (`cityhall/data.js`, `lobby.js`), "Then the road became a loop and we got a trailer" (`places/roadrooms.js`), many things "since 1962", the hitchhiker with the sign "BUBBE'S?" (`roadevents/passengers.js`), coins in rows of eight, some in a slalom, worth two in the oncoming lanes (`js/world.js`), a few trails in the towns' side streets (`town/build.js`).

## Rules

- **A mode of its own on the title** (the owner's word: the one exception to "one ▶ PLAY", golden rule "one game"), single player, with its own saved progress, left and picked up again at any time. No levels to reach, no list of tasks. About six chapters of 10 to 15 minutes.
- **Funny on top, dark underneath.** Dry plain Brooklyn talk, short sentences. Never a joke about her age or her loneliness at her cost: she makes the jokes.
- She's nobody's saint: proud, furious, funny. They aren't monsters: ordinary people who were ashamed. The player has to understand both.
- **It must never echo real tragedies** (`3d/docs/next/DARK.md`): she's an adult who offered; no counted days on a wall, no empty chair kept, no suitcases, no list of names read out, no poster. If the paper with the signatures comes too near, change it.
- Nothing holy as prop, joke, prize or plot device. No real-world politics, no real people. The story has its own calendar and plays on weekdays. No new content in Dina's mode.
- **Her save is sacred:** the story never takes or breaks anything the player owns; coins and earned things only ever go in, once. No repeatable free coins (golden rule 5): whatever lays coins lays the player's own.
- What one gets is only from the story, never for sale: Mirel's 1962 coat, the lighthouse lamp for the car, the coin cart, Mirel as a passenger who criticizes.
- **Mirel is a new person.** What is said about anybody who exists (Bubbe, Ima, the judge, Mr. 38) has to fit what the game already says.
- The feature is built behind a switch, `data.js › SWITCH`, OFF until the owner has played it.

## Decided (coordinator, 2026-12-29)

- **The title stays hidden.** On the title screen and until the bench it's only "Story Mode". BACK IN FIVE MINUTES appears for the first time over the bench at the end of chapter 3. Its card says "A SPOT".
- **Chapters 1 and 2 never say what Mirel was told in 1962**, nor the words "five minutes" in connection with her. They may show that people hide from her.
- **No task list anywhere in the story**, from the first minute; the map honestly shows where people are.
- **Chapter 3 is version A of `forgetting.md`** (the spot, the chocolate coins, the ring). Whoever goes back gets a scene just as good. The story's time only runs while somebody plays.
- We test the forgetting with people who know nothing. The owner knows the story, so they can judge whether it's fun, not whether one forgets.

- **Her name is Mirel.** (Her first working name belongs to somebody else; it isn't used anywhere in this story.) The cake driver is Getz; Zaidy keeps Mendel.
- **For chapter 3 the wording in `forgetting.md` counts** (2026-12-29, second round: time plan, lines with ids, the chain at the bench instead of the table for ten). In the last drive the car stays open, and the rain falls into it; nobody says a word about it.
- **The scenes in `people.md` part 4 are final (chapter 3: see the line above):** the kitchen, the bench, "You came BACK?", the door. Zaidy did remember, and Bubbe told him somebody had her. The horn (long, short, short) goes through the whole story.
- The three small Bubbe moments in chapter 1 are played and can't be skipped by accident: without them nobody loves her when it counts.
- Both long holds (the earring, the cart) forgive a slip and have a "press once" setting.

- **The flood is invented, and it stays that way.** A real storm hit this coast in March 1962 and people died in it. So: "that spring" at most; no month, no weekday, no "three days", nothing that sounds like that storm or like Sandy; the story of today plays in neither March nor late October. Somebody says early on that nobody was hurt.
- **From `holes.md`, accepted:** Bubbe's highway house ("The big table's at the other house. Here I like the window."); the second, hand-painted board facing Midwood with only its last line; nine coins "at your Bubbe's", on Fayge's stretch of the street; "Thirty-eight never stays"; "sixty-odd years", never an exact count; 37, the loop on the map, the clocks and "since 1962" are shown to newcomers as jokes in chapters 1 and 2.
- **After the ending the coins in the regular game stay as they are** (friends share them). Straight rows only in the story's own copy.
- **In the regular game** we repair three lines (Zaidy is alive; the hat blew away in 1968) and plant nothing new.

- **`story.md` is accepted**, both endings too. The paper in chapter 4 is 37 numbered tickets without names (not signatures). No street trail ends in a double coin; East 15th has nine, the ninth on Bubbe's step. The lamp one keeps: if she drove out, a lamp from the tower; if she stopped, the small one from Mirel's window, which still burns.

- **`engine.md` is accepted:** Story Mode is a page of its own (`3d/storymode.html`) on the same engine, map, car and Lulu, loading only the features it names, with its own save. The regular game keeps one door to it (the title button, the things earned). A hundred cars are lights; water lies only on the stretch she drives; the bulb is chapter 1's one big hands game. On the night of chapter 1 a fallen tree blocks the long way, not water.

- **`setpieces.md` is accepted, all nine,** with its cuts. It replaces: the inside stairs, crank and walk through Mirel's room (now 1, up the outside on a rope), Feldstein, the three landmarks (now 4), the sneaking in City Hall (now 6), most of the truck chase. The night of 1962 is played (8), as lights only: no crowds, no faces, everybody gets through. The last eight coins of chapter 5 can be the player's own: offered, never asked for, never paid back.
- **Order of building:** 1 and 2 first, because they show whether it works.

- **The wording of `voice.md`, `story.md` part 2 and `people.md` parts 4 and 5 counts** wherever another page quotes an older line. Every new line goes through the check in `voice.md`.
- **Mirel has seen the beam from outside every night** (she's out with the cart). What she has never seen is the light going on: she was always inside.
- **Why she tries once more in chapter 2,** though the whole town insulted her: she sat in the dark an hour to see whether anybody would come, and nobody did; then a girl came with a bulb. In chapter 5, in her words: "You came with the bulb. So I thought, maybe."
- **Why she stays outside City Hall in chapter 4:** she won't ask for herself any more. "You go. I'd like somebody else to ask."

## How we work

Chapters 1 to 3 are live (2026-12-30, behind `?storymode=1`). The owner, 2026-12-30: "It's ok keep pushing to the site until we're done with season 2": so 4 to 6 are built now, each chapter goes live as soon as it can be played through, and season 2 (`second-story.md`) follows. What the owner says about a chapter after playing it always goes first. Pages in this folder, one writer per page:

| Page | What | Whose |
|---|---|---|
| `story.md` | the whole story, chapter by chapter; chapters 1 and 2 with every line | the story's inventor |
| `forgetting.md` | chapter 3: how the player really forgets her | the one who writes for the player's hands |
| `people.md` | Mirel, Bubbe, Mr. 38: who they are, and the three scenes that carry it all | the one who writes people |
| `holes.md` | every hole the story closes, everything that contradicts it, clues to plant now | the continuity reader |
| `engine.md` | how the mode and its chapters run | the builder, `ci/five-engine` |
