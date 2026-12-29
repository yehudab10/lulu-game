# HOLES: what the story closes, what contradicts it, what to plant now

*Spoilers. Belongs to `BRIEF.md`. The continuity reader's page, 2026-12-29, fitted to `people.md` (final) and `story.md` as of 00:34. Paths are under `3d/js/features/` unless they start with `world.js` or `core/` (those are `3d/js/`). Quotes are copied from the code. I read the code; I didn't play it. Where something is only calculated, it says so.*

**In short.** The story fits this game better than it should. The game already says aloud that the coins are strange, that somebody checks the light, and that the road wasn't always a loop. Six things need a decision before anybody writes on:

1. **March 1962 was a real flood on this coast, with dead** (2.1).
2. **Zaidy** is alive in the game, except in one line (2.2).
3. **Bubbe and Zaidy already knew each other in 1958**, says Coney Island (2.3).
4. **Bubbe's house stands on the highway** every Friday, not on East 15th (2.4).
5. **The coins on East 15th lie outside Fayge's door** (2.5).
6. **Coming from Midwood you can't read the board** "it's on. we checked." (2.6).

---

# 1 · HOLES THE STORY CLOSES

**👁 = somebody who has never seen the regular game doesn't know this is odd. The story has to show it first** (list in 1.5).

## 1.1 Explained by itself

| The hole | Where, in its own words | What the story says |
|---|---|---|
| 👁 **Everybody sees the coins, nobody asks** | `feds/data.js:170` Lulu: "They were on the ROAD! They're ALWAYS on the road!" Her defense: "Your Honor, coins float over the highway in rows of eight. Everybody has seen it. Nobody talks about it." | The best hole in the game: the whole town's secret, said in court as a joke. Nothing to change |
| 👁 **Somebody checks the light. Who's "we"?** | `landmarks/data.js:47` "POINT OY LIGHTHOUSE" · "¼ MILE" · "it's on. we checked." | Bubbe, every night, from the window |
| **A keeper's house, a lit window, no keeper** | `landmarks/quiet.js` builds the house, the window, a dock and a boat pulled up. No text in the game mentions a keeper | Mirel's. No contradiction anywhere |
| 👁 **The road became a loop. When? Why?** | `places/roadrooms.js:72` Judge Kessler: "This used to be a real courthouse. Then the road became a loop and we got a trailer. I love the trailer." | It happened in his lifetime, so he was there |
| **Everybody is proud of the loop, nobody explains it** | `roadrooms.js:43` Sgt. Feldman: "The road's a loop. Whatever you're rushing to, it'll come round again in sixteen kilometres." · `:152` "Forty years on the road and I've never seen a loop this nice." | On a circle you can wave |
| **Coins only where a cart can go** | The highway, Midwood and Lakewood have them. Manhattan, Coney Island, Jerusalem, Tel Aviv and the Dead Sea all have `coins: []` (`town/towns/*.js`) | A tunnel, a train and an ocean are too far with a cart. Nobody planned it, and it's perfect |
| **A trail on Lulu's own street** | `town/towns/midwood.js:226` E 34th St, eight coins | "I wanted to see where the car sleeps." |
| 👁 **37, for ever, and a man with 38** | `cityhall/data.js:50` `nowServing: 37` · `:116` "Thirty-eight. Since Chanukah. I've made friends here. I've LOST friends here." | Chapter 4 |
| **38 does come up, for a second and a half** | `cityhall/lobby.js:285-293`: every half minute or so the display flicks to 38 and back. "THAT'S ME! …oh. Never mind." | Somebody holds the string, and it slips |
| **BACK IN 5 MINUTES, for years** | `cityhall/data.js:65-67` "The sign is very dusty." · "Someone wrote 'since 2009' under it." · "You knock. A voice says 'five minutes'. Nobody's there." | The voice is Tante Fraidy's |
| **A second closed window, same year** | `dmv/data.js:90` "Window two has been closed since 2009. Nobody knows why. Nobody asks." | Fraidy retired in 2009. She had two jobs |
| **All old people know everybody** | `coach/data.js:94` "Whose daughter are you? No, wait. I know your grandmother." · `interiors/bar.js:36` "I knew your grandmother." · `shops/data.js:175` · `banter/lines.js:538` | They left in one convoy. And they'd all like to know what Bubbe has told you |
| **Bubbe hides from an old lady on a bench** | `town/towns/midwood-lines.js:141` "If you see Mrs. Feldman on the bench, you didn't see me. Long story." | She has always done it. Chapter 2 is only the big one |
| **1961 is always the last good year** | `cinema/data.js:31` "The balcony's rope says CLOSED SINCE 1961." · `guys/data.js:109` a proposal "in 1961" · `wrecks/people.js:101` "a rumba, from 1961" · `lanes/data.js:80` | Before the water. Never say it aloud; somebody will find it |
| **Traffic that never arrives** | Online the cars run on slots that repeat with the lap: they really do go round for ever. `shabbos/data.js:55` "Why is EVERYONE on this road?!" | Nobody wants to be the first to get off |

## 1.2 Needs one line

| The hole | Where | The line, for example |
|---|---|---|
| **Who paid for the loop** | `cityhall/hall-set.js:12`, portraits: "MAYOR KATZ" · "1960–1988" · "paved it again". Mayor in 1962, and no page of ours uses him yet | Fraidy, at the portrait: "'Paved it again.' He was so proud. He never said why." |
| **The clocks** | Brooklyn Kollege: "The clock says 4:07. It's ALWAYS 4:07." (`midwood-lines.js:113`). A gutted house: "Ten past four. Something happened at ten past four." (`wrecks/people.js:54`). City Hall: "The clock on the tower says ten to five. It always says ten to five." (`cityhall/data.js:43`) | The water came up the street: 4:07, 4:10, 4:50. Mirel, looking up: "That's when it got to here." Once. **Limp:** the drive out was in the evening, so it has to be four in the morning. That's also exactly when she lays the coins |
| **The newspaper under the floor** | `wrecks/people.js:103` "They wallpapered the floor with the NEWS." · "Somebody covered this up on PURPOSE? For SIXTY YEARS?" | A wet floor, and a paper nobody wanted to read |
| **"Since 1962", on everything** | Bubbe's cholent (`law/cops.js:553` "Hot every Friday · since 1962") and kugel (`banter/ads.js:68` "Fresh from the oven since 1962"); Mendel Brick (`midwood-lines.js:51`); "It's been up-and-coming since 1962. Any day now it'll ARRIVE." (`realestate/data.js:151`); "The ceiling came down on 1962. All of it. The whole YEAR." (`wrecks/people.js:57`) | They all began again that year, and Bubbe has fed everybody since. Dina: "Why does everything start in 1962?" Bubbe: "Eat." |
| **The secret of parking** | `storefronts/data.js:123` "'The secret,' he whispers, 'is to wait for someone to leave. Since 1962, nobody has.'" | Already the darkest line in the game. Let Mirel walk past the sign |
| **The empty spot** | `yeshiva/data.js:64` "one spot that's always empty. Nobody knows why. We respect it." | Too close to "no empty chair kept" to lean on |
| **Twos in the oncoming lane, zigzags** | `world.js:592-608`; `core/driving.js:375` "+2 RISKY COIN!" | Already said, and well, in `people.md` |

## 1.3 The coins, exactly

- **Highway** (`world.js:592-608`): one or two rows per 200 m. **Eight coins, 8 m apart.** About a third (30 %) in a slalom. About a fifth (22 %) in the oncoming lanes, worth 2; the rest are worth 1. The same coins in the same places every lap.
- **Extra patterns** (`play/spots.js:19, 74-89`, in up to 60 % of the stretches): five along the shoulder, six in a weave, three in the oncoming lane.
- **Midwood** (`midwood.js:223-229`): Avenue J 8 · **E 15th 9** · Kings Hwy 7 · Ocean Pkwy 10 · Avenue L 8 · E 34th 8 · the service road 6. All worth 1.
- **Lakewood** (`lakewood.js:135-138`): Main St 8 and 3 · Lake Dr 8 · Carpool Ln 7 · County Line Rd 8, plus **a ring of ten worth 2 round the traffic circle** (`town/build.js`, "nobody yields"). No trail anywhere ends in a double.
- **They come back at once.** Road is thrown away 160 m behind you and built again (`world.js:62`): turn round and the coins are there. In a town they're back on the next visit.

**Where it limps.** "Every night at four" doesn't cover coins that are back within a minute. Let her boast: "You turned round, they were there again? I'm quick." And "the cart gives eight" is true of the highway's main rows only; in town it's 6, 7, 8, 9 and 10, so there she lays by hand, "until the house is finished". East 15th isn't the longest either (Ocean Parkway has ten); say "nine at your Bubbe's", not "the only one".

## 1.4 Too far-fetched: leave it alone

- **Coins float a metre up and spin.** She may put them down and they get up by themselves. No line.
- **All the other 37s**: the deli (`market/data.js:58`), "Local 37" (`bigidea/people.js:63`), "form P-37" (`goodfor/data.js:37`). A running gag. One is enough.
- **The TKA hotel's 1962** ("It's 1962 forever in here, hon.", `hotel/data.js:112`). Jet-age nostalgia, a joke of its own.
- **Jerusalem's bagel "In 1962"** (`purpose/data.js:316`) and the man with the hotel key (`guys/jobs-data.js:33`). Another country.
- **The regular hitchhiker** is somebody else ("FINALLY someone stopped!", `roadevents/config.js:102`; "I have a NOTEBOOK!", `memory/lines.js:122`). Mirel walks; she never holds a sign.
- **Every other BACK IN 5** (shops; the car service's "Five minutes! (Five Brooklyn minutes. A fiscal quarter.)", `midwood-lines.js:114`). Don't explain them. They're the camouflage: in Midwood everybody says it.
- **The memorial lights** (`shul/data.js:173` "Somebody keeps the bulbs fresh, quietly, every week."). Holy. Not hers, not a clue, not a joke.

## 1.5 👁 Show these first

`story.md` 1.1 already shows three well: plenty of coins, "It's a circle, Dina", and the board. Still missing for a newcomer:

- **37 and the man with 38,** as a plain joke before chapter 4. Best in chapter 2, driving past: the sign outside already says it ("est. whenever · now serving 37", `cityhall/data.js:29`). **Not** the BACK IN 5 sign: `forgetting.md` wants that out of the way until the bench.
- **The loop, by eye.** The 📱 Map draws it as a ring. Let Dina hold it up once.
- **The two stopped clocks,** as a joke, on the drives through town.
- **"Since 1962"** on two signs she drives past anyway.
- **Bubbe's text about Mrs. Feldman,** so that hiding is something Bubbe does.

Understood without help: a lighthouse, an old lady in the rain, old people who know everybody.

---

# 2 · CONTRADICTIONS

## 2.1 🔴 The flood really happened

`story.md`: "One Wednesday night in March 1962 the sea came in", and the road is gone for three days. The **Ash Wednesday Storm** was 6 to 8 March 1962: it sat over the New Jersey coast for three days and five high tides, and about 40 people died along the East Coast ([Wikipedia](https://en.wikipedia.org/wiki/Ash_Wednesday_Storm_of_1962), [The Weather Network](https://www.theweathernetwork.com/en/news/weather/severe/this-day-in-weather-history-march-6-1962-the-ash-wednesday-storm)). Same year, month, weekday, coast and length. The brief forbids exactly this.

**Repair:** keep 1962 (the game is full of it). Drop the month, "Wednesday night" and "three days". Only her date stays a Thursday. "That spring" at the most; the game itself has "Nineteen sixty-two. Spring. A Tuesday, I'd say." (`wrecks/people.js:54`). Mirel's "Since Wednesday" and Leibish's cake "every March" would have to change too. The present-day chapters shouldn't be in March either, nor in late October (Sandy, 2012, in these very neighborhoods). **The owner should know about this one.**

## 2.2 🔴 Is Zaidy alive? *(asked by the coordinator)*

**Yes, everywhere but in one line.** Every place in the regular game that means Lulu's own:

| | Where | The words |
|---|---|---|
| **Dead** | `purpose/data.js:189` (Bubbe, when Lulu brings her Bomba) | "Bomba! Your Zeidy, alav hashalom, ate these by the bag." |
| **Alive** | `coney/data.js:109` | "Zaidy is putting it on. Zaidy is not taking it off. Zaidy says come for supper." |
| **Alive** | `town/towns/manhattan-lines.js:45` | "Your Zaidy worked on Gelt Street for one week in 1962. He still talks about the sandwiches." |
| **Alive** | `foot/index.js:2782` (only in the hidden Story Trip) | "Zeidy towed the car over." |
| **Alive, probably him** | `purpose/data.js:80` (a cousin's bar mitzvah) | "Nobody fell asleep. Okay, Zaidy. Zaidy fell asleep." |
| **Fits either** | `connect/tales.js:320` · `shul/data.js:70` · `coney-lines.js:32` | "older than your Zeidy" · "Your zaidy used to take the red ones." · the hat, see 2.3 |

**Smallest repair:** in `purpose/data.js:189`, "Your Zeidy, alav hashalom, ate these" → **"Your Zeidy eats these"**. Nothing else in the game has to change. The sleeper at the bar mitzvah is even a present for "I'm sleeping."

`story.md` and `people.md` agree by now: he drove the car, he's in his chair. Small: he's Mendel, and so is Mendel Brick, "up-and-coming since 1962" (`midwood-lines.js:51`). Somebody will take that for a clue.

## 2.3 🔴 They met in 1962. The wind took his hat in 1958

`coney-lines.js:32`, Bubbe: "The wind there took your Zaidy's hat in 1958 and we never saw it again." *We.* But the family's favorite story is that they met that night. **Repair, in the game:** 1958 → 1968, and in `coney/data.js:109` "Sixty-odd years!" → "Fifty-odd years!". (The rest fits: "one week in 1962" on Gelt Street is where he was while Midwood dried.)

## 2.4 🔴 Where Bubbe lives *(asked by the coordinator)*

Checked: everything `people.md` says about Bubbe.

| `people.md` says | The game | |
|---|---|---|
| As a girl she was **Ettie** | No Ettie, Etty or Ettel anywhere; her girl's name is never mentioned | Free |
| She lived in **Midwood in 1962** | Never says where she grew up or lived then. A friend's cousin, Coney Island and Ocean Parkway's farms all speak for Brooklyn | Fits |
| "Bubbe's old number from **Crown Heights** — the last three" | `homes/safes-data.js:53`. This is a **stranger's** Bubbe: a hint to the safe code of a random household. The same goes for `:180` "She dials it in her sleep." | No contradiction, no repair. If it itches: "from Avenue M" |
| She lives **on East 15th** | **No.** On Fridays the regular game sends Lulu to "BUBBE'S HOUSE" on the **highway**, 4.8 km up the lap, more than a kilometre past Midwood's exit (`shabbos/index.js:100`, `destS`; `world/map.js:15` "4.8 km up the road") | **The real one** |
| Also in the game | "three days at Bubbe's in Boca" (`perks/data.js:90`); "My Bubbe lives on Forest Ave!" (`community/lines.js:103`) | Boca: a winter place. Forest Ave: Lulu's excuse; "Everybody's Bubbe lives on Forest Ave. Nice try." |
| Mrs. Ganz, the cosigning, "the whole block", the cholent the police respect | `guys/data.js:112`, `bank/data.js:326-337`, `purpose/data.js:190`, `law/data.js:26` | All fit |
| She bakes, knits, and lets others drive | `banter/ads.js:34` "Bubbe doesn't even DRIVE." | Fits, and it's why she never "just drove out" |

**Smallest repair:** none in the game. One exchange in chapter 1, on East 15th: LULU: "Why don't we ever do Friday here?" BUBBE: "Out there I've got a big table. Here I've got a window." It explains the second house and plants the window. The story plays on weekdays, so the highway house simply isn't built in its copy.

**One earring afterwards:** in the regular game Bubbe stands in person only at the weekly family party (`purpose/simcha.js:150`); on the porch on Fridays it's Ima. The Bubbe at the arcade is somebody else's. So the earring needs a text to be noticed (part 4).

## 2.5 🟠 The nine coins lie outside Fayge's

The trail runs from 18 to 66 m past Avenue M (`midwood.js:224`). Lulu's married sister lives in a basement on that very stretch ("East 15th St, between Avenue M and Avenue L", `family/data.js:10-11`). **Repair in the story:** use it. "That's how Fayge got the basement. Bubbe knew somebody." And when the curtains close down the street, Fayge's closes too, and she doesn't even know why.

## 2.6 🔴 The board faces the other way

It stands 420 m before the lighthouse for people driving **up** the lap, and it has one face (`landmarks/index.js:39`, `world.js:695`). Chapter 1.1 is right: Lakewood, drive-in, bagel, board, lighthouse, Midwood. **Chapter 1.5 isn't:** from Midwood she reaches the lighthouse first and never gets to the board. **Repair:** the story's copy has a second board facing Midwood, older, hand-painted, with only the last line on it. That's a gift: it's the side Midwood sees.

## 2.7 🟠 The sea at the lighthouse

The ocean is drawn only from about metre 11,260 to 20,790 of the endless road (`journey/env.js`, `coastRange`). So the lighthouse has a sea on the **first lap only**. On the second, tower, dock and boat stand in a field; on the third the land round it is desert or neon (`journey/state.js`, `regionAt`). Calculated, not looked at. **Repair:** the story must always run on the first lap, or lay its own sea. In the regular game it's a real little bug that hurts "every lap is the same place"; worth its own fix.

## 2.8 🟠 Mr. 38

- **"Since Chanukah"** against a spring Thursday: solved, beautifully, by "Nobody ever asks me which one." He took the number months later.
- **"So there has never been a 38"** (`story.md`, ch. 4) isn't true: it flicks up all the time (1.1), and Bunim himself tells of 1971. Say "Thirty-eight never stays."
- **Lulu can serve him** as a clerk: "You serve number thirty-eight. He cries a little. The lobby applauds." (`careers/roles/clerk.js:111`). Next day he's back. Leave the game alone. Bunim: "A girl served me once. I said thank you, and I took another number."
- **He sits in both towns' halls.** In the story only in Midwood, as `people.md` says.

## 2.9 🟡 Small ones

| What | Where | Repair |
|---|---|---|
| **The lighthouse is in New Jersey.** State lines at 10,590 and 15,400, the light at 15,080 | `feds/data.js:12` | Mirel: "I went to sleep in New York. They moved it." |
| **"Someone wrote 'since 2009'"** on a sign meant to be older | `cityhall/data.js:66` | None. That's when Fraidy retired |
| **The road isn't closed:** exits, a tunnel, JFK, two state lines | `manhattan/toll.js`, `feds/data.js` | "You can get off anywhere. Then you'd have to stop." The flood closes them: chapter 6 |
| **The loop isn't a circle.** A ring on the map; in the world every lap lies beside the last | `world.js:115-121` | Never show it from above except on the map |
| **A judge from 1962 who isn't Kessler** | `places/data.js:76` "Judge Feldman, 1962–1989. Never once ran on time." | None. Kessler was the clerk |
| **Lulu: "Somebody has to change that bulb. Not me."** | `landmarks/data.js:59` | None! It's the best set-up for chapter 1 |
| **Names.** Mirel, Ettie and Bunim are free. Fraidy, Feldstein and Kessler exist and fit; there's also a Mr. Kessler in finance and a Getzel who sells computers | `finance/data.js:49`, `computer/store.js` | Always "Judge Kessler". The cake driver Getz is close to Getzel; harmless |
| **"Bubbe Bruck"** is Zaidy's name | `bank/data.js:326` | In 1962 she signed with her maiden name, so Lulu can miss it. The handwriting gives her away |
| **Today's date.** The game runs on the real calendar; 1962 + 64 = 2026 | `multiplayer/index.js:474` | Mirel is 83, full stop. "Sixty-odd years", never a number that ages |

**One thing that fits by itself:** down the lap the order is Lakewood (12,000), JFK, Midwood (3,600), lighthouse (15,080), and what's left between the lighthouse and Lakewood is three kilometres with the Big Bagel, a rest area and the drive-in. `story.md` says exactly that. The old line is really in the map.

---

# 3 · CLUES TO PLANT NOW

**Off (the owner, 2026-12-29): "I don't want to add in more clues later." Kept only as notes; don't build.**

Eleven, each half a sentence, in the regular game. None says that somebody lives out there, who lays the coins, or what anybody promised. Not in Dina's mode.

| # | Where | What |
|---|---|---|
| 1 | `feds/data.js` › `OLD.asides` (the two old men on the state line) | "Eight. It's always eight." / "In New Jersey also eight." |
| 2 | `town/towns/midwood-lines.js` › `BUBBE` | "You're passing the lighthouse? It's on? I'm only asking." |
| 3 | `midwood-lines.js` › the bubby on the bench | "On the highway I wave. If you wave you don't have to stop." |
| 4 | `midwood-lines.js` › `KVETCH` | "Coins on the highway again" · "Man asks from where. Man told to eat something." |
| 5 | `cityhall/hall-set.js`, a small frame under Mayor Katz | "OPENING OF THE NEW ROAD" · "they cut the ribbon twice. same ribbon" |
| 6 | `life/radio.js` › `BY_STATION.talk.rain` | "Rain. Six callers already, is the light on at Point Oy. It's ON. It's a LIGHTHOUSE. Line four." |
| 7 | `landmarks/data.js` › `LINES.lighthouse` | "Even the little house has a light on. Who's paying for that?" |
| 8 | `midwood-lines.js` › `KVETCH` | "Squeak on East 15th, four in the morning" · "Residents have oiled everything." |
| 9 | `midwood-lines.js` › `KVETCH` | "Man eats whole cake in parked car" · "Same man as last year. Same cake." |
| 10 | `coney/data.js` › Fima, forty years wrong about the weather | "Once I was right. Nobody sent a card." |
| 11 | `exits/lines.js` › `SOUVENIR.trinkets` | "🗺️ a map of the highway. It's round. She charged me extra for the middle" |

**The three best:** 1, 3 and 8. Number 3 is the whole story and nobody can know it; number 8 pays off in the last scene (`people.md` 4c). **Not in the same week:** 2 and 6. If one has to go, 7: it asks the question a little too loudly.

---

# 4 · AFTERWARDS: WHAT CHANGES IN THE REGULAR GAME

Only for a player who has finished the story; friends beside them see the old signs. Nothing pays, nothing gets lost, no job disappears. Nine.

| # | What | Where | She drove | She stopped |
|---|---|---|---|---|
| 1 | **The board's last line** (from `story.md`) | `landmarks/data.js:47` | "it's on. somebody went." | "it's off. we went." |
| 2 | **The light** | `landmarks/index.js`, the beam | burns as before | the beam stays dark, the little window stays lit |
| 3 | **City Hall** | `cityhall/data.js:28-29`, the display | "now serving 39" | the same |
| 4 | **The man with 38 is gone.** The lady who knits says it | `cityhall/data.js:116-117` | "He went. Just like that. He left me the cushion." | the same |
| 5 | **The dusty sign** | `cityhall/lobby.js:142` | "BACK" | the same |
| 6 | **Bubbe's text** | `midwood-lines.js:141` | "I'm wearing one earring. If anybody asks, ask them to ask me." | the same |
| 7 | **Judge Kessler** | `roadrooms.js:72` | "Then the road became a loop. I stamped it. I love the trailer. I don't love the stamp." | the same |
| 8 | **Lulu's defense** | `feds/data.js:170` | "Everybody knows who. Nobody's testifying." | the same |
| 9 | **The bubby, if clue 3 is in** | `midwood-lines.js` | "I used to wave. Now I stop. It takes all DAY." | the same |

**If only three:** 1, 3 with 4, and 8.

**Not possible as written:** `story.md` lets the coins lie in straight lines afterwards if she stopped. In the regular game friends share coins by number ("a coin a friend grabs is gone for everyone", `party/index.js:823`), so they must lie the same for everybody. Straight coins only in the story's own copy. The clerk's job also has a card with ticket 38 (`careers/roles/clerk.js:107`): for such a player it should drop out, or number 4 is a lie.
