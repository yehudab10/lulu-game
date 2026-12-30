# Chapter 4: NUMBER 37

*Spoilers. The page to build from, 2026-12-29. For chapter 4 the wording here counts, also where `people.md` 4a or `setpieces.md` 6 has an older one. Released for building 2026-12-30 (the owner: "keep pushing to the site until we're done with season 2"); if the owner changes 1 to 3, this changes too. Times are targets, nobody has played it. City Hall was read in the code (`cityhall/lobby.js`, `hall-set.js`, `data.js`), not walked through.*

**In short:** Lulu goes into City Hall at night to ask why nobody went. The whole building hangs on one old lady's string. At its end lies the plan of a road that used to be straight, and 37 tickets from the people who wanted it bent. The last one is in Bubbe's handwriting.

## 1. The turn

| | |
|---|---|
| **Before** | Somebody promised Mirel something in 1962 and forgot her. The town is embarrassed. It can happen to anybody; it has just happened to the player. |
| **After** | Nobody forgot. They remembered very well, and it got later and later. In the end they bent a road so that they wouldn't have to stop at her door. It's the road Lulu loves. And the family's favorite story is about the seat Mirel gave away. |

**How it uses chapter 3 without anybody saying so.** In every scene Lulu has to leave Mirel somewhere again: in the car, then at Ima's. The player will want to look back, and may: the car can be seen through City Hall's front door. Then come three people who'd only have to walk out of a door, Fraidy, Bunim and Bubbe. Each has a reason. The player knows by now how good reasons sound.

**Nobody says it:** not Lulu, not Mirel, not the voices in the windows. The last window only plays back what Lulu herself said or did.

## 2. The time plan

*Bold: something new for the hands. Nowhere more than about 20 seconds without something to do. Nobody ever has to keep a button down: the string and the screw stay in Lulu's fingers by themselves, and the player only answers when they move. Speaking time was reckoned from the words, not measured.*

| Time | Scene | What the player does |
|---|---|---|
| 0:00 | 4.1 The drive, 240 m | **drives**; honks, if she likes |
| 0:45 | 4.2 Outside | parks; **gives Mirel the keys** (or gets the timer); walks to the door; looks back |
| 1:25 | 4.3 The strings *(plainly fun)* | takes a number; **pulls strings**, any of five, in any order, two at once |
| 2:40 | | the thick one: 38; then it pulls back. The lamps go out |
| 3:00 | 4.4 "Five minutes" *(the big event)* | **along the string, hand over hand**; lets go to knock or to light the phone |
| 3:50 | | windows after windows; knocks |
| 4:35 | | all at once; the last one; **opens the door** |
| 5:00 | 4.5 The string | **gets the string wound round her finger**; about every 15 s it tugs, one press |
| 5:50 | | opens the wrong drawer with the other hand |
| 6:10 | | **runs a finger down the road** till it stops; then along the red line, all the way round |
| 7:05 | | fans out the tickets, one by one; turns over the last |
| 7:50 | | gives the string back, or does nothing |
| 8:15 | 4.6 Thirty-eight | walks back: with the light on it's eleven steps; **ties a shoe**, five moves |
| 9:45 | 4.7 Resting | drives, 170 m; stops at Ima's; watches Mirel go in |
| 10:35 | | drives to East 15th, 350 m; knocks |
| 11:10 | 4.8 Bubbe's kitchen | **the tiny screw**; seven times it gives a little: press and nudge, a few seconds each |
| 13:35 | | push, then left; keeps the earring in her open hand |
| 14:05 | | holds Bubbe's coat for her; follows her to the door; picks up a coin |
| 14:45 | 4.9 The couch | walks through the dark house; blanket; lamp off |
| 15:20 | | wakes up; walks to the couch, to the window |
| 15:55 | end | |

*Reserve:* the clock in 4.5 and 1971 in 4.6 can be left out, 15 seconds each.

## 3. The script

*In quotes = said aloud. The word in front is the line's id for `lines.js`. New in `WHO`: bunim. `tape` is Fraidy's voice from a tape. The facts are the ones in `ch3.js`: `came`, `crossed`, `cake`, `link`.*

### 4.1 The drive (0:00, 45 s)

*Night, the rain thins out. Card: 4 · NUMBER 37. Up the Parkway, along Avenue K, City Hall. The lights are ordinary again; one of them is red, and there one stands next to each other.*

- **`came: "late"`:** *Mirel sits in the back and looks out over the trunk. No directions. Honk long, short, short: nothing. Do it twice: only the wipers (one exception: section 4,* `crossed`*).*
- **`with` / `back`:** *she sits in front, belt on. On the dashboard still stands Getz's timer. At the red light:* `confetti` MIREL: "You have confetti. Here. And here." *(She picks it out of Lulu's hair and doesn't know where to put it. Into the handbag.)*

**If nothing:** the car rolls there by itself.

### 4.2 Outside (0:45, 40 s)

*City Hall, dark, green roof, the mayor's statue in the wet. The tower clock: ten to five. Over the door:* est. whenever · now serving 37. *Inside, red, a 37 is glowing.*

- `isitopen` LULU: "Is it even open?"
- `alwaysopen` MIREL: "It's always open. Nobody ever locked it."
- `arentyou` LULU: "Aren't you coming?"
- `fromhere` MIREL: "I've seen it from here."
- `yougo` MIREL: "You go. I'd like somebody else to ask."
- `askwhat` LULU: "Ask what?"
- `theyknowwhat` MIREL: "They know what."

**Late:** `illbe` LULU: "Okay. I'll be…" *(She shuts her mouth. The car key is still in her hand. ✋ Give it to Mirel. Mirel looks at the key, and closes her hand round it.)*

**With / back:** *Mirel takes the timer off the dashboard and winds it up as far as it goes.* `takeanhour` MIREL: "Take an hour." *(It ticks.)*

*From the steps, and later through the glass of the door, one sees the car under the street lamp, and her in it. She's there every time one looks.*

**If nothing:** after 30 s `gogo` MIREL: "Go, go. I'm fine here."

### 4.3 The strings (1:25, 95 s: the fun one)

*The lobby (real), at night: marble, two benches, the rope line, the ticket machine, the mayors on the wall. One red light: NOW SERVING 37. Her steps echo.*

- `hellocity` LULU: "Hello? …City Hall?"
- *✋ Take a number. Ding.* `fourtwelve` LULU: "Four hundred and twelve."

*Beside the display five strings come down the wall, through little brass eyes, like bell pulls. No writing on them. Each does something:*

| String | Does |
|---|---|
| thin, white | in the mayor's office the giant scissors go *snip* |
| thin, green | the wall clock jumps to five o'clock, and back to five to |
| parcel string | a window's shutter goes up and down with a rattle; behind it the sign, BACK IN 5 MINUTES |
| red wool | the ticket machine spits out paper, and more paper, and doesn't stop |
| **thick, dark with hands** | nothing. It's stiff |

*Pull and let go; pull two; pull quickly. Snip, rattle, ding, ratchet: after a while they fall into a beat, and the scissors wait for the player. Nothing to win.*

- *First snip:* `haha` LULU: "Ha!"
- *Paper round her ankles:* `okaystop` LULU: "Okay. Stop. STOP."

*After any three of them, or 60 s, the thick one gives. Everything rattles at once, the display jumps:* **38.** *DING, so loud that it goes through the whole street. Across the road, behind the glass door, a window lights up. Then the thick string jerks in Lulu's hand, hard, from the other end. 37. All the lamps go out.*

- `whosthat` LULU: "…Who's THAT?"

**If nothing:** the thick one starts to tremble by itself; whoever touches it is pulled.

### 4.4 "Five minutes" (3:00, 2 min: the big event)

*Dark. Behind the counter a little door has come open, and the string goes in there. One sign shines, warm yellow:* BACK IN 5 MINUTES.

- `tapefive` TAPE *(polite, a little tired)*: "Five minutes."

***Hands.*** *Along the string, hand over hand. To do anything else she has to let go: knock, light the phone, turn round. Let go, and the string lies there shining and can be found again.*

***Bigger, once.*** *The next window has a sign too. So does the next. By day there are three. She's passing the ninth. They stand along both sides like houses in a street, their light lies on the wet-looking marble, and as she comes up to each, a lamp goes on behind its shutter, which is open a hand's breadth at the bottom. As she passes, it says it:* `tapefive`. *Behind her the lamp goes out. (It's chapter 2 the other way round: here every house has a light on, and nobody opens.)*

*Knock: it's quiet for a moment. Then the one behind her answers.* `tapefive`

- *At the first knock:* `anybodyin` LULU: "Is anybody in there?"

***Bigger, twice.*** *The hall opens. Windows as far as one can see, left, right, and overhead, hundreds of small yellow signs, like a town at night seen from a hill. All of them at once, not quite together:* `tapefive`. *It rolls away into the distance and comes back. Then silence. Then all the shutters come down at once, hundreds of them, one single bang, and it's black. One has stayed open that hand's breadth, very close, its lamp on.*

*That one speaks with Lulu's voice. It plays back what the player's own Lulu said or did:*

| `came` | The last window |
|---|---|
| late | `backinfive`, just as she said it at the bench. Then this shutter comes down too, quietly |
| back | `backinfive`. Two seconds. A car door. Then Lulu's voice again, out of breath: `imbackhere` LULU: "I'm back." The shutter goes up. A lit little room, a chair, nobody in it. It's the only one in the hall that ever opens |
| with | `comeon`: "Come on. Come with me." The lamp stays on till she's past |

*No line about it. The string goes under a door, and there's light in the crack.*

**Safe:** nobody jumps out, no faces, nothing touches her. Turn round and walk: after ten steps she's in the lobby, and the string is there. **If nothing:** the string pulls her on, gently, a hand's breadth at a time.

### 4.5 The string (5:00, 3:15)

*A room like a closet. A small lamp, a thermos, a kitchen chair, an old tape recorder turning. All the strings in the building end here, on hooks. The thick one is wound round the finger of Tante Fraidy, in coat and slippers.*

- `draft` FRAIDY: "Close the door, there's a draft."
- `tantefraidy` LULU: "Tante FRAIDY?"
- `youpulled` FRAIDY: "Was that you, pulling? Don't pull. It's old."
- `inwindows` LULU: "Who's in all those windows?"
- `atape` FRAIDY: "Nobody. It's a tape. I got tired of saying it."
- *Late only:* `soundedme` LULU: "One of them sounded like me." / `soundslike` FRAIDY: "Everybody sounds like that."
- `retired` FRAIDY: "I retired in 2009. I only come in for the string."
- `holdthis` FRAIDY: "Here, hold it a second. My finger's asleep."

*✋ She winds it round Lulu's finger. **It hangs there by itself; no button is held.** About every fifteen seconds it tugs. One sees it coming: far off in the wall the string begins to hum, a ripple runs along it to the finger. ✋ One press, within about a second and a half. Missed: far off a ding, and Fraidy grabs it herself.* `holdit` FRAIDY: "Hold it! HOLD it. …Good."

*Fraidy shakes out her hand and pours tea.*

- `whatsitfor` LULU: "What's it even FOR?"
- `stays37` FRAIDY: "It keeps it on thirty-seven."
- `ifletgo` LULU: "And if I let go?"
- `then38` FRAIDY: "Then it's thirty-eight. Then we have to serve him."
- `sugar` FRAIDY: "There's sugar in the drawer. Not THAT drawer."

*✋ With the free hand; whichever she takes, it's that one. From here till the tickets are turned over the string doesn't tug. A big plan, rolled up, that opens by itself across the table. An old road in ink. ✋ Run a finger down it: Lakewood, Midwood, along the water, a tiny tower. There the ink ends.*

- `ourroad` LULU: "That's our road." / *at the tower:* `itstops` LULU: "But it stops."
- `busturned` FRAIDY: "That's Point Oy. The bus turned around there."

*From the tower a line in red pencil goes on. ✋ The finger follows it: away from the water, over empty land, a long curve, and another, till it comes out behind Lakewood, where she began. The ratchet of a pencil. One sees it before anybody says it.*

- `abagel` LULU: "It's a bagel."
- `anoval` FRAIDY: "It was supposed to be an oval."
- `whybend` LULU: "Why would anybody bend a ROAD?"
- `thetrucks` FRAIDY: "The trucks. The trucks couldn't turn around there."
- `thebusdid` LULU: "You just said the bus did."

*She stirs her tea. There's no sugar in it. Then low, to the cup:*

- `getout` FRAIDY: "At the end you had to get out."
- `lighton` FRAIDY: "The light was on the next night. I said, look, she's working. Such a worker."
- `sixtyyears` LULU: "For sixty YEARS?" *(Fraidy blows on her tea.)*

*Under the plan a stack of little numbered tickets, stapled to its corner. ✋ Fan them out: one, two, three. The last is 37.*

- `whosethese` LULU: "Whose are these?"
- `tookanumber` FRAIDY: "Whoever wanted it took a number. It was very orderly."
- `nonames` FRAIDY: "I said no names. It's nicer."
- `and38` LULU: "And thirty-eight?"
- `bunim38` FRAIDY: "That's Bunim. He wanted the road left alone. He had a letter with him."
- `haveaseat` FRAIDY: "I told him, have a seat."
- *(can be left out)* `andtheclock` LULU: "And the clock? It's always ten to five." / `atfive` FRAIDY: "At five we close. He'd lose his place."

*✋ Turn over the last one. On the back, in a quick, round hand:* eggs, onions, MIREL!! *The player knows that hand from the kugel's label.*

- `herwriting` LULU: "That's my Bubbe's writing."
- `myglasses` FRAIDY *(very loud)*: "Is it? I don't have my glasses!" *(They're on her nose.)*

*Lulu pulls it off the staple and puts it in her pocket.*

- `stringback` FRAIDY: "Give me the string, Lulu."

*✋ Give it back. Or do nothing: it tugs, 38, DING, and Fraidy has it again with both hands.* `luluno` FRAIDY: "LULU!" *Either way:*

- `inmycar` LULU: "She's outside, Tante Fraidy. She's in my car."
- *(Fraidy looks at the wall, on the side where the street is.)* `howlook` FRAIDY: "How does she look?"
- `comesee` LULU: "Come and see. I'll hold the string."
- `ofcoursecome` FRAIDY: "I'd come! Of course I'd come. But who's going to hold the string?"
- `justsaid` LULU: "I just SAID I'll—"
- `draftagain` FRAIDY: "The door, Lulu. There's a draft."

**If nothing:** Fraidy does with her elbow whatever the player leaves undone, and complains about her finger.

### 4.6 Thirty-eight (8:15, 90 s)

*The lamps are on again. The hall is eleven steps long and has three windows. In the lobby, on the left bench, on a cushion of his own, sits a small neat man of 84: blue cardigan over pajamas, hair combed wet, one shoe open, a ticket in his hand. He's out of breath. The display says 37.*

- `itsaid38` BUNIM: "It said thirty-eight! I saw it from my window!"
- `thatwasme` LULU: "That was me. I pulled something. I'm sorry."
- `ohnever` BUNIM: "Oh. …Never mind." *(He sits back. He looks better than before.)*
- `sitwobbles` BUNIM: "Sit, sit. That one wobbles."
- `yourshoe` LULU: "Your shoe's open."

*✋ She kneels down and ties it: left lace, right lace, a loop, round, through. Between the moves he talks, looking over her head at the number.*

- `hatstore` BUNIM: "I had a hat store. Across the street, there. Well, now it's a bank."
- `couldsee` BUNIM: "From the register I could see the number. Now I see it from the bed."
- *(can be left out)* `itcameup` LULU: "And it never came up?" / `in1971` BUNIM: "Once. In 1971. A whole minute." / `whatdidyoudo` LULU: "What did you do?" / `tiedmyshoe` BUNIM: "I tied my shoe."
- `aboutaletter` BUNIM: "I came in about a letter. I still have it."

*He takes it out. It's been folded so often that it's soft, like cloth. He doesn't need to look.*

- `hermother` BUNIM: "Her mother writes, 'Isn't she with you, by the water?' So I knew."
- `sincechanukah` LULU: "And you've been here since Chanukah?"
- `whichone` BUNIM: "Nobody ever asks me which one."
- `awalk` BUNIM: "I asked her to go for a walk. She said, 'Maybe. Ask me Thursday.'"

*Lulu's hands stop on the lace.*

- `redhair` LULU: "Does she have red hair?"
- `fromabottle` BUNIM: "From a bottle."
- `sheshere` LULU: "She's HERE! Look! By the street lamp!"

*✋ Last pull; the shoe is tied. He gets up. He goes to the glass door. Out there, under the lamp, the pink car, and a small head in it. He puts his hair straight. He does up the cardigan, one button wrong.*

- `whatday` BUNIM: "What's today?"
- `itswednesday` LULU: "Wednesday."
- `shesaidthursday` BUNIM: "She said Thursday."
- `almostthursday` LULU: "It's almost Thursday!"
- `sotomorrow` BUNIM: "Tomorrow, then. I'll put on the good shoes."

*He goes back and sits down on his cushion, the ticket on his knee.*

**If nothing:** he ties it himself, wrong, and says the same.

### 4.7 Resting (9:45, 85 s with the drive)

*Mirel hasn't moved.* **Late:** *she holds the key out over the front seat. It's warm.* **With / back:** *she looks at the timer.* `minutesleft` MIREL: "You have {n} minutes left." *(the true number)*

- `whatsaid` MIREL: "So? What did they say?"
- `saidfivemin` LULU: "They said five minutes."

*Nothing, for a second. Then Mirel laughs, one short laugh, and puts her hand over her mouth, as in chapter 1. Then Lulu has to laugh too.*

- `amaninside` LULU: "There's a man in there. He has a number, and he—"
- `notonight` MIREL: "No names, please. Not tonight."

*They drive. East 34th. All the windows are dark but one.*

- `sheresting` MIREL: "Your mother's resting. The light's on."

*Lulu stays at the wheel. Her hand is on the pocket with the ticket.*

- `tobubbe` LULU: "I just have to go see my Bubbe. I'll…"
- **Late:** `gowet` MIREL: "Go. It's wet." / **With / back:** `whereiscouch` MIREL: "Go. I know where the couch is."

*She walks up the path. The door opens before she's there. Light, Ima's arm, a towel. The door shuts. The player may drive when they like, also at once.*

**If nothing:** after 20 s Ima knocks on the window from inside and waves: go, or come in. Going in: `sheseating` IMA: "She's eating. Go do what you have to do."

### 4.8 Bubbe's kitchen (from 10:35; the scene from 11:10, 3:35)

*East 15th. No light in front; at the back the lamp over the table. Through an open door the back of Zaidy's chair. The scene is `people.md`, 4a; here it is with ids.*

***Hands.*** *From* `helpme` *on, Lulu has the tiny screw between two fingers and keeps it there by herself. Bubbe sits with her face to the wall and must keep still; Lulu can't walk off. Turning doesn't do it: "Ow." At each* ▸ *(seven) it gives a little: ✋ press and nudge, never longer than about four seconds, then it sits fast again and one only listens and waits for the next. The way out is* **push, then left,** *like the bulb; nothing says so. Do nothing at a* ▸ *for four seconds:* `doingit` BUBBE: "Lulu? Are you doing it or not?" *Then it goes on. A slip costs nothing; with the "press once" setting one press does the whole nudge.*

- `soaked` BUBBE: "You're soaked. Did you eat?"
- `foundlist` LULU: "I found a shopping list, Bubbe. It's your writing."
- `iwritelists` BUBBE: "So? I write lists."
- `eggsonions` LULU: "Eggs. Onions. Mirel."
- *(She sits down.)* `gottheeggs` BUBBE: "I got the eggs."
- *(Her hand is at her ear. It pulls.)* `helpme` BUBBE: "Come here, help me. My fingers are no good. Take this out."
- `youknowher` LULU: "You DO know her."
- `ofcourseiknow` BUBBE: "Of course I know her."
- `whynobody` LULU: "Why didn't anybody go get her?"
- *(She turns her face to the wall.)* `knowstory` BUBBE: "You know this story. There was a storm. Your Zaidy had a car."
- *(She waits. Somebody always says the next line with her.)* `luluseat` LULU: "…He had one seat left."
- `andigotin` BUBBE: "He had one seat left. And I got in."
- ▸ `heldthedoor` BUBBE: "She held the door for me. She said, you go. Take my earrings."
- `theface` BUBBE: "She said I had the face for them. She was being nice."
- `heyells` BUBBE: "And he leans out and he yells, 'Back in five minutes!' And he meant it, Lulu."
- `andthen` LULU: "And then?"
- ▸ `sucheears` BUBBE: "Then it was raining, and we were talking. He had such ears."
- `anhour` BUBBE: "It's an hour to Lakewood. I don't know where it went. Ow." / `sorryow` LULU: "Sorry."
- ▸ `inslippers` BUBBE: "So we get there. Everybody's on the sidewalk, in slippers. It's pitch dark."
- `didsomebody` BUBBE: "I said, 'Did somebody get Mirel?' And somebody said, 'Yes.'"
- `whosaidyes` LULU: "Who said yes?"
- ▸ `theydidnt` BUBBE: "I don't know who. I heard how they said it. They didn't know."
- `somebodyelse` LULU: "Everybody thought somebody else went."
- `zaidygoing` BUBBE: "Your Zaidy was going."
- *(The clock. The tap.)* ▸ `gaveussoup` BUBBE: "They gave us soup. He has the bowl in his hand."
- `yourfriend` BUBBE: "And he jumps up. 'Your FRIEND!'"
- ▸ `hehaskeys` BUBBE: "He has the keys out. He's halfway to the car. And he turns around."
- `didsomebodyget` BUBBE: "He says to me, 'Or did somebody get her?'"
- *(Nothing. The screw doesn't move either.)* `somebodygot` BUBBE: "And I said, 'Somebody got her.'"
- `youthought` LULU: "But you thought so."
- `wantedsit` BUBBE: **"I wanted him to sit down."**
- ▸ `thatsall` BUBBE: "That's all it was. I wanted him to come back and sit down."

*(✋ Push, then left. Click. It lies in Lulu's open hand, very small; the player keeps the hand open, and it closes a little by itself. Bubbe touches the ear. She stays turned to the wall.)*

- `afterthat` LULU: "And after that?"
- `everybodyhappy` BUBBE: "In the morning the light was on, out there. Everybody was so happy."
- `fewdays` BUBBE: "Then it's a few days, and nobody says anything. Then it's a month."
- `tookmine` BUBBE: "By Chanukah they wanted to bend the road. I took a number, like everybody."
- `everyyear` LULU: "And you tell us that story every YEAR."
- `whoheldit` BUBBE: "I know. I always think somebody's going to ask who held the door."

*(✋ Lulu holds out the earring.)*

- `giveittoher` LULU: "Come and give it to her. The car's right outside."

*(She gets up. ✋ Hold her coat for her; one sleeve, the other. She takes the earring. She goes to the front door and puts her hand on the lock. Five seconds. The hand stays there.)*

- `youtakeit` BUBBE: "You take it to her." / `lno` LULU: "No."
- `lpleasebubbe` BUBBE: "Lululeh, please." / `nobubbe` LULU: "No, Bubbe."

*(She opens the drawer in the hall to put it away. It's full of gold coins, up to the top. One rolls out. ✋ Pick it up, and put it back.)*

- `whatisthat` *(there already)* LULU: "What is THAT?"
- `fromstep` BUBBE: "It's from the step." *(She shuts it. The earring is still in her fist.)* `gohomelate` BUBBE: "Go home. It's late."
- *(At the door, quietly:)* `doeszaidy` LULU: "Does Zaidy know?"
- `hethinks` BUBBE: "He thinks he forgot her. He asks me sometimes, how could he sit down."
- `hewastired` BUBBE: "I tell him he was tired."
- `nevertold` LULU: "You never told him?"
- *(She sits down in the hall, in her coat.)* `hessleeping` BUBBE: "He's sleeping, Lulu."
- *(In the next room the chair creaks.)* `imsleeping` ZAIDY: "I'm sleeping."

*Cut.*

### 4.9 The couch (14:45, 70 s)

*Ima's kitchen, one in the morning. The lamp, Ima asleep on her arm, three bowls washed. In the next room Mirel on the couch, the mustard coat over her, her shoes side by side on the floor. Her eyes are shut. ✋ Pull the blanket over her feet.*

**Late:**
- `morningnine` LULU *(whispers)*: "We'll go to Bubbe's in the morning. You and me. Nine o'clock."
- `dontsay` MIREL *(eyes shut)*: "Don't say a time."

**With / back:**
- `morningjust` LULU *(whispers)*: "We'll go to Bubbe's in the morning. You and me."
- `ninesharp` MIREL *(eyes shut)*: "Nine o'clock."

*✋ The lamp. Off. Lulu sits down on the floor with her back against the couch. In the dark one hears two people breathing, then one.*

*The kitchen clock: four. A gray window. ✋ Get up. The couch is empty, the blanket folded, edge on edge. No shoes.*

| `came` | On the blanket |
|---|---|
| late | nothing |
| back, straight away (B) | a note: *Thank you for the soup. You came back twice. I'd like to leave it at that. M.* |
| back, later | *Thank you for the soup. You came back. I'd like to leave it at that. M.* |
| with | *Thank you for the soup, and for the dancing. I'd like to leave it at that. M.* |

*✋ The window. East 34th, empty, wet. Under the street lamp lies a coin. Then another. Eight, in a row, that weren't there last night. From round the corner something small that needs oil: squeak, squeak.*

*The picture goes dark. The squeak goes on for a while, slower, nearer, and stops. End of chapter 4.*

**If nothing:** Ima calls from the kitchen without opening her eyes: `closewindow` IMA: "Who's up? It's cold." and Lulu gets up.

## 4. What's different for whom

*All small, none better or worse. In the player's hands, not explained.*

| Fact | What changes |
|---|---|
| `came` | the seat (back / front) · the key or the timer · the confetti · the last window · `soundedme` · the goodbye at Ima's · the couch and the note |
| `came: "back"`, straight away | "twice" in the note |
| `crossed: "honked"` | in 4.1, *late only*, after the player's second honk: a small hand comes up from the back seat and goes down again. Those who didn't honk at the Parkway hear only the wipers |
| `cake: "six"` | *with / back:* the timer has stopped at 0:00 and Mirel has to shake it before it winds. `cake: "four"`: it winds at once |
| `link` | nothing in this chapter |

## 5. The big one and the fun one

**The big event is 4.4.** Beautiful: a hall that turns into a town at night, all in lit windows. Dark: every one of them says something polite. It can't happen in the regular game, where there are three windows and one sign. **The fun one is 4.3:** one can play City Hall like an instrument, for no reason. It also explains the building without a word, before Fraidy does.

## 6. The holes it closes

*Only things that are in the game today. Nothing is planted.*

| In the game | Now |
|---|---|
| The highway is a ring | 4.5: it was a line. The player draws the ring with a finger |
| NOW SERVING 37, forever; now and then it flicks to 38 | the string; when it slips, it's 38 |
| 38: "Since Chanukah." "THAT'S ME! …oh. Never mind." | which Chanukah, and why he's relieved |
| BACK IN 5 MINUTES, "since 2009"; "You knock. A voice says 'five minutes'. Nobody's there." | Fraidy retired in 2009 and left a tape |
| The tower clock: always ten to five | at five they close, and he'd lose his place |
| Mayor Katz, 1960–1988: "paved it again" | his portrait hangs in the lobby; no line |

**Not closed, on purpose:** the coins in the drawer and in the street. That's chapter 5.

## 7. What's there, what's new, what goes

**There already:** City Hall outside and in (`cityhall/models.js`, `lobby.js`, `hall-set.js`: lobby, office, windows, display with 37 and 38, scissors, ticket machine, portraits) · Fraidy, Bubbe, Ima, Mirel, the pink car, the wet town at night · Ima's kitchen (`kitchen.js`) · the push-then-left of the bulb · the lamps that go on and off per house (`townout.js`) · the timer · the lines the last window plays.

**New, biggest first:**
1. The hall of windows: one window, many times; its light and its sound do the work
2. Bubbe's kitchen, with the hall, the front door from inside and the drawer
3. The earring: seven short nudges, Bubbe's head very close
4. Bunim: a new person, pajamas and cardigan
5. The strings and what they move
6. The plan one draws on with a finger, the 37 tickets
7. Fraidy's closet
8. The shoelace
9. The couch by night and at four

**What I'd cut, first to last:**
1. The clock in 4.5 and 1971 in 4.6 (30 s together)
2. The confetti in 4.1, the state of the timer
3. The strings: three instead of five (scissors, paper, the thick one)
4. The shoelace: he ties it himself while he talks
5. The hall: nine windows and the last one; no great opening at the end. It's then only eerie and no longer beautiful, so rather not

**Not to be cut:** the finger on the red line, `myglasses`, the hand on the lock, "They said five minutes" and the laugh, the seconds in which Bubbe says nothing.

**Unsure:** three people in one chapter don't go out to her. I think the third works *because* of the first two; if testers sigh at Bubbe's door, Bunim's part ends at "Never mind" and he learns nothing. Chapter 5 works either way.
