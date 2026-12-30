# Chapter 3: A SPOT

*Spoilers. The page to build from, 2026-12-29: times, places and every line. For chapter 3 the wording here counts, also where `people.md` 4b or `setpieces.md` 5 has an older one. Times are targets; nobody has played it. Distances are read off the town's plan (`midwood.js`, `parking.js` on `ci/five-land`), not driven.*

**In short:** Lulu has to move the car off a hydrant. That job has an end: the car is parked. Going back is the step *after* the end, and that's the step people forget. From there one thing pulls the next for twelve minutes. Then the pulling stops, it's quiet, and Mirel's coat is on the seat.

*The bubby on the bench is written BUBBY on these pages and is `bubby` in the code. On the screen her name reads **BENCH LADY**: a player who knows nobody took her for Bubbe (2026-12-30).*

## 1. Rules

1. **The title appears for the first time at the end of this chapter,** over the bench. The card at the start says "3 · A SPOT".
2. **No task list, no arrow, no reminder.** The 📱 Map is honest: Mirel is on it, on her bench.
3. **The game's own voice never lies.** No "done!", no card in the middle. Only people say things.
4. **Nobody ever says "you forgot her".** Only Lulu can say it, if the player picks it.
5. **Between two links never more than two seconds.** A breath is when a plan comes back. After the last song there are no more links, on purpose.
6. **What isn't there:** her name, her music, "waiting", a clock running for her, Lulu saying "I feel like I'm forgetting something".
7. **The car always steers and no road is closed.** Whoever goes to the bench, at any moment, gets a scene (section 5).
8. **The chocolate coins are chocolate.** The purse doesn't count them and says nothing about it.

## 2. The time plan

| From | Scene | Where (town metres x, z) | Sky |
|---|---|---|---|
| **0:00** | 3.1 The hydrant | Ocean Parkway, bench at −240, 103 | noon |
| **0:55** | 3.2 A spot | round the block: Avenue K, Coney Island Ave, Avenue L; spot at −225, 45 | noon |
| **2:15** | 3.3 Gold, on foot | from the spot east through the yards to E 8th St, −165, 50 | sun a little lower |
| **3:20** | 3.4 After it! One street | back to the car (60 m), then up E 8th St to Avenue J, 200 m | gold |
| **4:05** | 3.5 Getz; the timer starts at about 4:15 | corner of E 8th and Avenue J | gold |
| **4:55** | 3.6 Five minutes | Avenue J, down the Parkway past the bench, along Avenue M: 765 m | gold to red |
| **7:50** | 3.7 The ring | the Ballroom, Avenue M, 130, −65 | through the windows: red to blue |
| **9:50** | 3.8 Four hundred | Avenue M to the Parkway's corner and back, 2 × 380 m, partly over the roofs | blue to dark |
| **12:20** | 3.9 Nothing pulls any more | the Ballroom, then its canopy | night, rain |
| **12:50** | the coat | the car | |
| 13:40 | 3.10 The bench | 540 m, green lights | |
| about 16:30 | the title | | |

**12:50 from the hydrant to the coat.** The reserve is in 3.8: the music has a verse that can be left out (20 s). The whole chapter comes to 16 or 17 minutes; the bench itself isn't shortened.

**The sky hangs on the links and on minutes really played,** never on the real clock. Pause stops it.

**What was cut to get there:** the chase's slalom, the sweeper's water and the drive under the Q (about a minute) · all loading but three things · the ring indoors stops at about twenty women, because it grows outside · the table for ten (section 5).

## 3. Fairness

| When | What | How loud |
|---|---|---|
| 0:25 | Mirel belts her coat into the passenger seat: "Leave it like that. It slides." | said and seen |
| 2:10 | From the spot one sees the bench, 60 m off: yellow umbrella, **two** figures | in view |
| 4:40 | The cake tower goes on top of the coat. A sleeve hangs out and flaps the whole way | in view, 3 min |
| 5:40 | The Parkway, southbound: the bench goes by between the trees, 15 m away. **One** figure, green sweater, no umbrella. If the player honks, a small arm goes up | in view, about 3 s |
| 9:10 | The bubby is at the wedding: "I left the bench." | said |
| 9:50 | **The photo.** The photographer flashed when Lulu arrived with the tower. Now the picture is pinned on top of the board by the door, and the chain runs past it: Lulu laughing, the car behind her, the sleeve hanging out | in view, 2 s |
| 11:05 | **The turn of the chain.** Lulu runs round the lamp post at the corner of Avenue M and the Parkway. Up the mall the lamps are yellow with dirt, one after another. One, 160 m off, is white, and there's something green under it | in view, about 3 s |
| 12:25 | The photo again. ✋ look at it; no hurry now | if she wants |

The bench can't be seen from the roofs: houses and trees stand between. That's why the last look is at the corner.

Whoever ignores Getz's advice and takes Coney Island Avenue misses the 5:40 row. That's allowed; nothing turns them back.

## 4. The script

*In quotes = said aloud. The word in front is the line's id for `lines.js`. New in `WHO`: malka, bubby, man, driveway, sheets, getz, accordion, cook, aunt, knee, bride, cousin.*

### 3.1 The hydrant (0:00, 55 s)

*The last picture of 2.6: low, on the kerb side. The hydrant, red. Behind it the bench, the yellow umbrella, the bubby, her handbag on the other half. Card: 3 · A SPOT. Then the camera goes up, and there's Malka with her pad.*

- `mhydrant` MALKA: "That's a hydrant, sweetheart."
- `ofcourse` LULU: "Of COURSE it is."
- `sincewhen` MIREL: "Since when is there a hydrant?"
- `sincealways` MALKA: "Since always. You have to move it."
- `tuviatruck` MALKA: "Tuvia's around the corner with the truck."

*Mirel is already out. It's hot; she takes her coat off, Bubbe's green sweater underneath. She lays the coat on the passenger seat and pulls the belt across it.*

- `leavecoat` MIREL: "Leave it like that. It slides."

*The bubby looks at her a moment too long (`feel("knows")`). Then she takes the handbag off the other half (`act("room")`).*

- `sithere` BUBBY: "Sit, sit. I'm here anyway."
- `youmove` MIREL: "You go and move it. I'm not getting in and out again."
- `eightythree` MIREL: "I'm eighty-three. I'm sitting."

*She sits. Two buttons, both all the time, no clock:*

**"Come with me."**
- `comewith` LULU: "Come with me." / `noparkcar` MIREL: "To park a car? No. Go."
- *The two buttons again. A second time:* `comeon` LULU: "Come on. Come with me." / `askedtwice` MIREL: "You asked twice. All right, I'm coming, I'm coming." → `came: "with"`, section 5, A

**"Back in five minutes."** *(Getting into the car without pressing anything counts as this.)*
- `backinfive` LULU: "Back in five minutes."
- *Mirel looks at her half a second too long.* `sure` MIREL: "Sure."

**If nothing:** after 25 s `thecar` MALKA: "Sweetheart. The car." After 50 s Lulu sits down on the edge of the bench → section 5, F. *(✋ on that edge does the same at once.)* Nobody leaves her by doing nothing.

### 3.2 A spot (0:55, 80 s)

*Everything is taken, bumper to bumper. The player looks. E 8th is one-way, so most people go round by K and Coney Island Avenue.*

- `spotspot` LULU: "Okay. Spot, spot, spot."

*Avenue K: a wide gap with a kitchen chair in it.*
- `achair` LULU: "There's a CHAIR in it."

*Coney Island Avenue: a gap with a man standing in it, arms out.*
- `brotherinlaw` MAN: "I'm holding it for my brother-in-law. He's in Queens."
- `whencoming` LULU: "When's he coming?"
- `sunday` MAN: "Sunday."

*Avenue L: a gap, a woman at a window. Only if she missed the chair or the man: two disappointments are enough, the third is no longer funny.*
- `mydriveway` DRIVEWAY: "That's my driveway!"
- `justlooking` LULU: "I KNOW! I'm just looking at it!"

*Last car before the Parkway: its lights go on.*
- `youleaving` LULU: "Are you leaving? You're LEAVING?"

*The player parks by hand. Whatever they do, it fits.*
- `itfits` LULU: "It FITS!"

*The motor stops. A lovely sound. Finished.*

**If nothing, or she looks elsewhere:** after 56 s the next car beside her pulls out, wherever she is (on the last stretch before the good one up to 20 s later, so that nobody is handed the poorer spot). The municipal lot says FULL.

### 3.3 Gold (2:15, 65 s)

*Two seconds, before she's properly out: pling. A gold coin on the sidewalk, away from the bench.*

*(She only turns her head. No line.)*

*Then eight in a row. Then a curve. On foot: up a driveway, over a low wall, between sheets on a line. Every coin a note higher, and the notes turn into the tune the wedding will play.*

- `notsheets` SHEETS: "Not through the sheets! …Fine. Through the sheets."

*Out onto E 8th: a small truck, its back door swinging. It goes over a pothole, and eight more fall out. It pulls away.*

- `yourdoor` LULU: "Hey! Your door! HEY!"

**If nothing:** after 20 s the truck itself comes round the corner past her, losing coins.

### 3.4 After it! (3:20, 45 s)

*Sixty metres back to the car, coins all the way. As she pulls out, the man from Coney Island Avenue comes running with his arms out.*

- `takingit` MAN: "You're going? I'm taking it! I'm TAKING it!"

*One street: E 8th, straight up, two hundred metres, coins in one long curve, the sun between the houses. No obstacles. At Avenue J the truck coughs, steams and stops.*

**If nothing:** Getz comes round the corner on foot: `withcar` GETZ: "You! You have a car? Come, come, come!" and it goes on at Avenue J.

### 3.5 Getz (4:05, 50 s)

- `thedoor` GETZ: "That door! I fixed it this morning!"
- *(Lulu peels the gold off one and bites it.)* `chocolate` LULU: "It's chocolate."
- `whatelse` GETZ: "What else should it be? It's a sweet table!"
- `fourhundred` GETZ: "I have a wedding. I have four hundred people sitting there."
- `ballroomonm` GETZ: "The Ballroom, on M, can you… how long is it from here?"
- `fiveminutes` LULU: **"Five minutes."**
- `taketimer` GETZ: "Five. Here, take the timer. Take the accordion."

*He sets a kitchen timer on her dashboard. It stands at 5:00 and really runs. A man with an accordion gets out of the truck and into the back seat. By hand, three things: a box, a box, the tower.*

- `coathere` GETZ: "There's a coat here."
- `putontop` LULU: "It's fine, put it on top."
- `parkwaydown` GETZ: "Go down the Parkway. Coney Island Avenue is all holes."

*He stays with his truck. When the timer starts, the bubby gets up from the bench; nobody sees it.*

**If nothing:** he loads it himself and shuts her door for her.

### 3.6 Five minutes (4:55, about 3 minutes)

*Drive so that the tower stays up: brake gently, take wide turns. The accordion plays the tune, faster when she's faster. The tower can lean, never fall.*

- *It leans:* `staystay` LULU: "No, no, no. Stay." / `slowslow` ACCORDION: "Slow, slow, slow."

*The Parkway. A good bit past the bench (its middle at z 68, 11 m farther than at first, so that there's room to stop beside her) a bus stands across the lane and doesn't know where it wants to go. One has to stop, and honks, as one does.*
- `comeonbus` LULU: "Come ON, bus."
- *The bus answers and moves. Remember `honked: true / false` for 3.10.*

*Avenue M, under the Q, the Ballroom. The kitchen door flies open, a flash, twenty people in aprons.*
- *In time (`cake: 4`):* `saidfive` COOK: "She's here! She said five minutes! She's HERE!"
- *The timer has rung (`cake: 6`):* `saidsix` COOK: "She's here! Fine, it's six! She's HERE!"

*They carry in the tower, the boxes, the accordion, and Lulu.*

**If nothing:** the car rolls on gently by itself. Late means only that the band has played longer.

### 3.7 The ring (7:50, 2 minutes)

*A big bright room, tables, and an empty dance floor. Nobody wants to be first. Only the party, no ceremony; not Avigail's wedding.*

- `nobodydances` AUNT: "Nobody's dancing! You, with the cake. Do something."

*The player holds a hand out to a woman at the edge.*
- `badknee` KNEE: "Me? I have a knee."
- *Hold it out a second longer:* `allrightone` KNEE: "All right. One."

*Step, turn, reach for the next hand. Every new hand brings another instrument in. Two, five, twelve, twenty. In passing, on a chair, a plate on her lap:*
- `leftbench` BUBBY: "I left the bench."
- `moreofthis` BUBBY: "Is there more of this?"

*The bride pulls Lulu into the middle. Confetti; it stays in her hair till the bench.*

**If nothing:** the bride comes and gets her.

### 3.8 Four hundred (9:50, 2:30)

- `everybodyout` AUNT: "It's too hot in here! Out! Everybody out, go around the block!"

*The doors fly open, past the board with the photos. From here on nobody says a word. The band plays; the women clap and stamp, only the men sing. `setpieces.md`, 5, on this route:*

1. *West along Avenue M. Out of side doors, off a bus, down from stoops, more come. Drum at fifty, brass at a hundred.*
2. *After Coney Island Avenue: up a ramp of delivery boards onto the roofs. From up there she sees what's behind her: four hundred women with their phones lit up, and it's her own path.*
3. *Down again at the end of the avenue, round the lamp post at the Parkway's corner (section 3, 11:05).*
4. *Back along the street. The men's chain comes the other way; each tries to be louder. In at the doors.*

*Whoever doesn't turn at the lamp post but runs on up the Parkway brings everybody to the bench → section 5, G. The music goes on as long as it takes.*

**If nothing:** the chain walks itself along this route, Lulu in front.

### 3.9 Nothing pulls any more (12:20, 30 s)

*The last song ends in the middle of the room. Coats, "good night" from far off, chairs are stacked. Getz is wiping his table.*

- `taketake` GETZ: "Take, take. Nobody comes."

*He gives her a bag of chocolate coins. No new task. Outside it's raining. The car stands under the canopy, the boys unloaded it long ago. **On the passenger seat lies the coat, belted in, a bit squashed, a chocolate coin stuck to it.***

- Normal camera. No zoom, no sound, no line from Lulu. Rain and wipers.
- **Eight seconds in which the game does nothing.** The controls work the whole time.
- The drive: no music, no traffic, every light green, about 45 seconds.
- Whoever goes on foot passes the car on the way, and has the coat over her arm at the bench.
- Whoever drives about: Midwood stays quiet. After 90 s the bubby comes by under her yellow umbrella. `tookherhome` BUBBY: "You took her home, yes? Good. Good." She doesn't wait for the answer.

### 3.10 The bench (`came: "late"`)

*Rain. The one white lamp. Mirel, upright, on the same half as before, a bakery bag tied over her hair, the cuffs of the green sweater black: she has cleaned the glass. Beside her on the wet wood eight coins in a neat row, real ones. (Chapter 5 explains them.) Lulu gets out. Mirel looks at the confetti.*

- `youdanced` MIREL: **"You danced."**
- `mireldash` LULU: "Mirel—"
- `waskugel` MIREL: "Was there kugel?"
- `therewas` LULU: "…There was kugel."
- `noodlepotato` MIREL: "Noodle or potato?"
  - *"Noodle."* `raisins` MIREL: "With raisins?" *(Lulu nods.)* `noraisins` MIREL: "I don't care for it with raisins."
  - *"Potato."* `withcrust` MIREL: "With a crust?" *(Lulu nods.)* `acrust` MIREL: "With a crust."

*Four answers:*
- **"I forgot."** `iforgot` LULU: "I said five minutes, and there was this cake, and… I forgot." / `nobodytold` MIREL: "Nobody ever told me that. They always had a reason." / `feelbetter` MIREL: "I thought it would feel better."
- **"I was on my way."** `onmyway` LULU: "I was on my way." / `traffic` MIREL: "There was traffic." / `yestraffic` LULU: "…Yes." / `lottraffic` MIREL: "There's a lot of traffic." *(She pats Lulu's hand.)*
- **"I'm sorry."** `imsorry` LULU: "I'm sorry." / `ismycoat` MIREL: "Yes. All right. Is that my coat?"
- *Say nothing and put the coat round her.* *(She takes the chocolate coin off it and eats it.)* `badchocolate` MIREL: "That's not good chocolate." *(She eats the rest.)*

*She has the coat on now and is brushing at it.*

- `onthis` MIREL: "What was on this?"
- `acake` LULU: "A cake. I had to get it to the Ballroom."
- `getthere` MIREL: "Did you get it there?"
- `toldhimfive` LULU: "Yeah. I told him I'd be quick."
- `howlongtook` MIREL: "How long did it take you?"
- `tookfour` LULU: "Four." / `mfour` MIREL: "Four." *— late:* `tooksix` LULU: "Six." / `msix` MIREL: "Six. That's not bad."

*(Rain.)*

- *Honked:* `drovebyhonk` MIREL: "You drove by before. You honked." / `abus` LULU: "That was… there was a bus." / `iwaved` MIREL: "I waved."
- *Didn't honk:* `droveby` MIREL: "You drove by before." / `didntsee` LULU: "I didn't see you." / `iwaved`
- *Never passed the bench: leave these out.*

*(She rubs the clasp of her handbag with her sleeve.)*

- `usedtothink` MIREL: "I used to think, how does a person just leave?"
- `nicegirl` MIREL: "And you're a nice girl."
- `theysaidfive` MIREL: **"They said five minutes, too."**

***BACK IN FIVE MINUTES***

*Lulu holds the front door open for her. Mirel opens the back.*

- `sitfront` LULU: "You can sit in front."
- `finehere` MIREL: "I'm fine here, thank you."
- `cityhallplease` MIREL: "City Hall, please. Somebody should go in there."

*Not here: a sum of the minutes, a reproach from the game, a badge. The drive after it: `people.md`, 4b.*

## 5. Whoever comes back

**Decided: the chain at the bench replaces the table for ten.** It's stronger: the same four hundred who carried the player leave one after another, in the open, and the last picture is the bench in every version. And it needs less: dancers, music and bench are there already; the table would need a second room, nine seated people and nine exits. There's no table for ten any more.

So there's one road for everybody who has her along: the links of section 4 with a few other lines (A), and at the end the bench (G). The bit is `came: "with" | "back" | "late"`. It changes lines, never what one gets.

| Arrives at the bench | Scene | Then |
|---|---|---|
| asked twice in 3.1 | | A from 3.2 |
| parked, before the wall in 3.3 | **B** | A from 3.3 |
| about 2 minutes: any time after that, till Getz's timer starts | **C** | A from the link that was running |
| about 6 minutes: any time with the cake in the car, before the bus or after it | **D** | A from 3.6 |
| from the wedding, without the chain, before the last song ends | **E** | A from 3.7 or 3.8, whichever was running |
| never leaves | **F** | A from 3.2 |
| with the chain | **G** | |
| after the last song | 3.10 | |

### A · With her along

*She sits in front, the coat on her lap; no coat scene, no "late".*

- **3.2** `leftonce` MIREL: "Make a left. There used to be a left here." · *at the man:* `hascar` MIREL: "Ask him if the brother-in-law has a car." · *parked:* `crooked` MIREL: "It's crooked. Leave it, it's fine."
- **3.3** *She presses the coin with her thumb.* `thatschoc` MIREL: "That's chocolate." / `howdoyou` LULU: "How do you know?" / `itssoft` MIREL: "It's soft." / `sitincar` MIREL: "Go look. I'll sit in the car. You'll come back for the car."
- **3.4** `honkathim` MIREL: "Honk at him. Not two. Two is 'move.'"
- **3.5** *`chocolate` and `whatelse` are dropped; she knew.* *After "Five minutes.":* `sayseven` MIREL: "Say seven." · *instead of the coat lines:* `giveithere` MIREL: "Give it here. I'll hold it."
- **3.6** `holdingcake` MIREL: "Slower. Slower. I'm holding a cake."
- **3.7** `whoseside` AUNT: "Are you the bride's side or the groom's?" / `thedriver` MIREL: "The driver's." · *The first hand is hers:* `imwatching` MIREL: "Not me. I'm watching." *The bubby sees her, takes her plate and moves to a table farther back. No line; `leftbench` is dropped.*
- **3.8** *She has Lulu's hand, second in the chain, and gets lighter with every street; on the roofs it's she who pulls. At the lamp post:* `makealeft` *(there already)* MIREL: "Make a left." → G. *Whoever doesn't: she lets go and walks up the mall by herself, and the chain follows her.*

### B · Straight back

*Sun. She has folded her hands for a long wait.*

- `forgetwhat` MIREL: "What did you forget?" / `nothingforgot` LULU: "Nothing."
- `yourkeys` MIREL: "Is it your keys?" / `movedcar` LULU: "No, I moved the car. I'm back."
- `cameback` MIREL: **"You came BACK?"** *(She stands up. She sits down.)*
- `justsat` MIREL: "I just sat down! I just got comfortable!" / `justcomfy` BUBBY: "She just got comfortable."
- `goagain` LULU: "Do you want me to… should I go away again?"
- `aroundblock` MIREL: "Yes. Go around the block. I need a minute." / *after her:* `thenback` MIREL: "And then come BACK!"

*Round the block, twenty seconds. She's on her feet, hair fixed, handbag on her arm, looking the other way. She doesn't turn round till the car has stopped.*

- `twice` MIREL: "…Twice." *(She gets in the front and puts the handbag on her lap.)*
- `thispart` MIREL: "So what happens now? I don't know this part." *(The bubby looks at her hands.)*

*Whoever doesn't come back from round the block is in section 4 again, with nothing held against them.*

### C · After about two minutes

*Still two on the bench.*

- `wasquick` MIREL: "That was quick. That wasn't five."
- `werecoins` LULU: "There were coins! On the sidewalk, in a row!"
- `whatdidyou` MIREL: "What did you do with them?" / `pickedup` LULU: "I picked them up." / `mgood` MIREL: "Good."
- *She pats the wood.* `threeleft` MIREL: "Sit a little. We have three left."

*Sit → F, from its third minute. Or "Come with me.", once is enough:* `foundspot` MIREL: "You found a spot? So now I can come."

### D · With the cake

*Golden light, or red if she had already passed. Mirel is alone; she has moved to the middle of the bench.*

- `smellchoc` MIREL: "You smell like chocolate."
- `toldfive` LULU: "There's a cake. I told him I'd be quick."
- `sowhyhere` MIREL: "So why are you standing here?"

*She's in the car before Lulu is, and takes the tower on her lap. The timer has run on; it doesn't matter.*

### E · From the party

*Dusk or dark. The white lamp. She's alone.*

- `ataparty` MIREL: "You were at a party." / `ileft` LULU: "I left."
- `whoseparty` MIREL: "Whose party?" / `dontknowwhose` LULU: "I don't know. Somebody's."
- *She's already up, handbag on her arm.* `haskugel` MIREL: "Is there kugel?"

### F · Five minutes on a bench

*The car stands at the hydrant. No button, no clock on the screen; five real minutes, or three from C. Between the blocks nobody talks for fifteen to twenty-five seconds: a bus, leaves, the pigeon. Getting up is possible at any time and brings back the two buttons.*

*Minute 1*
- `moveover` MIREL: "Move over. She's sitting down."
- `writingit` MALKA: "I'm writing it, sweetheart. I'm writing it slowly." *(She does. It costs nothing; it stays under the wiper.)*
- `mypigeon` BUBBY: "That one's mine. With the foot."
- `apigeon` MIREL: "That's a pigeon. It's nobody's."
- `everyday` BUBBY: "He comes every day. He knows me."
- `knowsbread` MIREL: "He knows the bread."

*Minute 2*
- `horses` MIREL: "There were horses here. Down the middle."
- `neverhorses` BUBBY: "There were never horses."
- `bucket` MIREL: "My mother sent me out with a bucket. For the roses."
- `brownone` BUBBY: "There was a brown one."
- `weresix` MIREL: "There were six."

*Minute 3*
- `gotthin` BUBBY: "You got thin."
- *(A long look. Lulu asks nothing.)*
- `everybodythin` BUBBY: "Everybody got thin. Look at them."
- `notthin` MIREL: "I'm not thin. It's the sweater."

*Minute 4*
- `takecandy` BUBBY: "Take a candy. They're from a wedding."
- `whatkind` MIREL: "What kind?" / `honeykind` BUBBY: "Honey. They're all honey."
- *The pigeon walks up to Lulu's shoe.* `neverdoes` BUBBY: "He never does that." / `hascrumbs` MIREL: "She has crumbs."

*Minute 5: nobody says anything. The leaves. Then:*
- `isthatfive` MIREL: "Is that five?" / `thatsfive` LULU: "That's five."
- `thoughtlonger` MIREL: **"I thought it was longer."**
- *The bubby looks at her hands. Mirel gets up.* `cometoo` MIREL: "Come, move the car. I'm coming too." *From C, where the car is parked:* `whereyourcoins` MIREL: "All right. So where are these coins?"

### G · Four hundred at the bench

*The Parkway, night. The whole wedding comes up the mall and stands round one bench.*

- *She was sitting there alone (`came: "back"`):* `broughtpeople` MIREL: "You brought people." / `ibrought` LULU: "I brought people."
- *She came with them:* `havetosit` MIREL: "I have to sit. One minute."

*The bride holds out her hand.*
- `comecome` BRIDE: "Come! Come, come, come!"
- `holdmybag` MIREL: "I have my good shoes on. …Hold my bag."

*She gives it to Lulu and dances one round, in the middle, as if she were nineteen. The player only holds the bag. Then she sits, out of breath, and they go, a few at a time, very nicely, all to the same side:*

- `wheremother` COUSIN: "I'm just going to see where my mother is."
- `cuttingcake` AUNT: "One minute. They're cutting the cake."
- `payinside` ACCORDION: "I have to go in. They're paying me inside."
- `comebackfor` BRIDE: "Five minutes! We'll come right back for you!"

*One can hear the band for a while. Then not. Confetti on the path, the first drops. The bubby was the last; she stood there a moment, couldn't look at Mirel, and went after them. Lulu still has the bag.*

- `yourbag` LULU: "Here's your bag."
- *(She rubs the clasp with her sleeve.)* `usedtothink`
- `nicepeople` MIREL: "And they're nice people."
- `theysaidfive`

***BACK IN FIVE MINUTES***

*Cut: the car. She's sitting in front.* `cityhallplease`

## 6. Quit in the middle, come back tomorrow

**She didn't sit there all night.** The story's time stands still when nobody plays, and no line ever mentions it. Saved at every seam: same spot, same light. No "Previously"; the saved picture shows where one was, the car with the sleeve in it. Quit during the silence or the last drive: it begins again in the car, with the coat.

## 7. If something has to go

*From the top: what goes first.*

| | Smallest version |
|---|---|
| 1 | 3.2: only the chair and the man; no driveway |
| 2 | 3.4: no chase; the truck breaks down on E 8th right in front of her. Saves 40 s |
| 3 | 3.8: a hundred dancers, no men's chain, one roof; the turn at the lamp post stays |
| 4 | F: blocks 3 and 4 without words, only the pigeon and the leaves. The five minutes stay five |
| 5 | A: only `sayseven`, `holdingcake`, `thedriver`, `makealeft` |
| 6 | E becomes D without the cake |

**Not smaller:** 3.1, the coat with its eight seconds, 3.10, B, G, and the bench seen at 5:40 and at the corner. Without those two looks it's a trick.

**There already:** the bench, bubby, umbrella, handbag and hydrant (`benchbubby.js`, `parking.js`), Mirel, the horn, the Ballroom's outside (`uses.simchahall`), the ring (`foot/wedding.js`), Malka and Tuvia (`crime/`). **New, biggest first:** the chain · the Ballroom's room · the tower that leans · Getz, his truck and its coins · the bride, the aunt and a crowd · the row of yellow lamps up the mall · the photo.

**For the builder of 2.6:** whoever drives past there finds the bench a hundred metres further on (`T.at_`). At the cut to chapter 3 it has to stand at its own place again, or every distance here is wrong.

## 8. How we test it

**Who:** people who know nothing; whoever has read this page can't forget her any more. Chapters 1 and 2 first, then 3 without a break. We say "we're testing the driving". Boxes instead of houses and the real music are enough for the first ten.

**We ask afterwards, in this order:** "Tell me what happened." · "When did you last think of the bench?" · "Did you forget, put it off, or think she was fine?" · "Could you have gone?" · "Was that fair?"

| | Good | Change something |
|---|---|---|
| Left her till the coat | **6 of 10**; over three rounds at least 18 of 30 | under 4 of 10 |
| Of those, really *forgot* (not "she'll wait") | at least half | under a third: links too slow |
| "It was there, I could have gone" | at least 8 of 10 | anybody says "the game tricked me": make section 3 louder |
| Went back early and liked their scene | as much as the others | they ask what they missed |

At 9 or 10 of 10 I'd look for what we're hiding. "She's a character, she'll wait" counts as leaving her: Midwood thought exactly that.

## 9. What's weakest

- Everything hangs on the ring and the chain being really fun. An average chain gives time to think.
- The drive now passes 15 metres from the bench; before, it only crossed the Parkway far off. It's fairer, and more people will stop. If far too many do, move the bus a little, never the bench.
- "Five minutes" said twice, once with a clock, may wake somebody up. Test it with "Five minutes" and with "No problem"; with the second, `saidfive` changes too.
- F is five minutes in which nothing happens. I'd defend it, but nobody has sat through it yet.

## 10. Why it works

The step after the goal gets lost (the card in the machine): Byrne and Bovair, 1997, from memory. Interruptions: Dodhia and Dismukes, [Interruptions create prospective memory tasks](https://interruptions.net/literature/Dodhia-ApplCognitPsychol09.pdf); I saw their questions and set-up, not their numbers. "Unfinished things stick in the mind" hardly holds, but people like to go back to them: [meta-analysis, 2025](https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html).

*The earlier version, with three plots weighed against each other, is in this file's history (before 2026-12-29, evening).*
