# ci/bugs-together: bugs when two and more play together (hunter 6 of 7, from 2026-12-25 21:00 UTC)

How I play: two to four real pages on the LOCAL relay (`scripts/lib/party3d.js`), at the wrong moment, twice, at once; every fix is shown red on main's code first (a worktree) and green here.

## Fixed
| # | what a player saw | cause | check |
|---|---|---|---|
| 1 | After she reloaded her page, nothing she told the group arrived any more: a yes to a game, a finish, a bank job's result, a gelt | same uid, but the numbers of her reliable events began at 0 again and the leader drops numbers it has seen (`party/net.js › evNonce`) | `partyfreeze`, `friendsswitch` |
| 2 | Whoever won a game with friends got the 20 coins again at every reload, with the old scoreboard | the last game stays in the group's state and was "finished" again (`openworld › CL.lived`) | `friendsswitch` |
| 3 | A friend's share of a safe was paid again after a reload | what's paid was only remembered by the page (`homes/safes-shared.js`) | read + `safes3` |
| 4 | From one group into another (▶ Join): the new friends saw no clothes, no pet, no home, no friend's name of hers until she changed something | the wire was wiped, every feature thought it had said it (`party/net.js › over`; whoever resets on `party:status` clears its own line) | `friendsswitch` |
| 5 | "Tap to join" did nothing for the first game of a second group | the yes was remembered by number only | `friendsswitch` |
| 6 | Two hop into one passenger seat at once: both sat in it, in each other | nobody gave way (`openworld/ride.js › rivalFor`) | `rideclash` |
| 7 | Two hop into each other's car at once: both cars gone from every screen | the same | `rideclash` |
| 8 | A passenger always had brown hair, and the clothes of her first ride | the seat's figure was made once (`ride.js › seatFor`) | `rideclash` |
| 9 | A friend who had left stood there frozen for half a minute, beside the real her | her record is kept 30 – 90 s in case she's back (`party › goneFrom`) | `friendsgone` |
| 10 | Friends who opened the same link together stood inside each other; joining somebody near metre 0 put them ahead of her | one landing spot (`openworld › joinRow`) | `friendsgone` |
| 11 | A job for two never started after the leader changed; a job went on though whoever offered it had left | the new leader counts from 1 again (`friends/missions.js`) | `missionsagain` |
| 12 | A robbery foiled with a friend standing by: the reward was split with her, and she never got her part | only who rammed or tackled took a share (`heist/party.js`) | `partyheist` (no check of the sum yet) |
| 13 | A passenger was thrown out of a moving car when the driver's line blinked for half a second | the members' list drops her that instant | `friendsride`, `qafriends` |
| 14 | "Kugel Kid left" about a friend with a username of her own | the old rider's name | read |
| 15 | A link to a group that's over → "Host my own party" led into the old lobby and a separate run (her hearts and coins gone) | an old button nobody had moved along with the rest | `deadlink` |
| 16 | "Play with a friend: send a link" (title, that card, 📍 Nearby) opened a group and gave her no link | only 👯 › Add a friend did both (`party › hostAndInvite`) | `deadlink` |
| 17 | Two friends who both opened an old link waited for each other for good ("Joining the party…") | nobody led, and nobody could (`party/net.js › electHost`) | `deadlink` |
| 18 | Wrong words: "Leave the group: you go home" (she stays where she is), "other players show up see-through" (they don't) | from before the rules changed | read |
| 19 | A player blocked while the server couldn't be reached was blocked on that one device only, for good; an unblock made then came back | marked as sent before it was (`friends/server.js`) | `accountsfriends` (the unblock shown red on main, the block by reading) |
| 20 | Taken in together: in the arrest scene the friend wore MY clothes | nothing said about clothes means the player's own (`law/crew.js › escortPerson`) | `crimefriends` |
| 21 | A rich player at home who leads a game: friends saw a car in her living room, no clothes, no name | the update was longer than the relay takes, and everything went at once (`party/net.js › BULKY`) | `partyfreeze` |
| 22 | A passenger who asked the phone to take her to another friend stood there on foot and invisible to the group, still counted as sitting in the first friend's car, with no way out | going there never let her out of the seat (`openworld/index.js › goToFriend0, warpBack`, `openworld/ride.js`) | `rideclash` |
| 23 | The moment a friend joined, every car she had left parked vanished off the streets and from her kerb, until the group was over | the car records rested in ANY group, also when each plays on her own run; only a party game has none (`cars/index.js › gaming`) | `friendscars` |
| 24 | Nobody ever came up to her with a big job while she was in a group | "in a group" was read as "in the middle of a game" (`bigjobs/state.js › inGame`) | `bigjobs` |
| 25 | The investment desk was gone from the bank (and Gelt Street) while a friend was in the group | the same mistake (`finance/index.js`) | `friendscars` |
| 26 | A robbery could be started in the middle of a party race on foot | it asked the group in a way that always failed, silently (`robbery/index.js › inParty`) | read |
| 27 | **Two friends at the same spot didn't see each other** when one of them had driven once round the loop more (a few minutes of driving, or a reload): on the road and in town, each pointer said "15 km", though the map showed them together; a game's pin, a chase together, the car left behind: all a lap away | positions were sent in plain world metres and every lap lies 15 km further on (only strangers were placed by the town's own frame). A friend's update is now moved onto my lap as it comes in (`party/laps.js`, `party/net.js › onMyLap`, `party/index.js › setFrame`) | `partylaps`, `friendslaps` |
| 28 | After a reload her first wave wasn't seen | it had the number friends had heard already (`party/emotes.js › ME.seq`) | read |
| 29 | One hiccup of a phone's connection (a second) ended Cops & Robbers for everybody, dropped her from a game that was starting, ended a chase together, took back a job she had offered | the list of who's there dropped her that instant (`party/net.js › members`, 4.5 s now; "X left" comes after 5) | `gamesfair` |
| 30 | Cop tag called off early: "You were the cop the least, you win!" for the one who had been the cop all along, 0 s for everybody | only Hot Kugel counted the running turn (`openworld/index.js › endGameNow`) | `gamesfair` |
| 31 | The others left in the middle of Hot Kugel or Cop tag: the last one was told to bump somebody until the clock ran out | nobody left to pass it to wasn't an end (`openworld/games.js`) | `gamesfair` |
| 32 | A link to a group that's full (8), opened in the middle of a run: her run was thrown away and she stood on the title | leaving a group she never was in went the title's way (`party/index.js › noRoom, onOwnRun`) | `friendsfull` |
| 33 | A cab, a delivery or a getaway for two after the friend had left: half of every fare was paid to nobody | the crew was counted as it had started (`hustle/together.js › stillIn`) | `friendsjobs` |
| 34 | **She starts a group, sends the link from another app, and her phone loads the game again: "No party called ABCD", and the link she has just sent is dead** (the same for whoever comes back when all the others are gone) | a page that comes back to its own group found nobody and took it for a wrong code; now it leads the group again (`party/net.js › remember, electHost`) | `friendsreload` |
| 35 | A reload more than a quarter of an hour after she had joined took her out of the group | the time was written down once, when she joined (`party/net.js › remember`) | read |
| 36 | She came by a friend's link and left the group: the next reload took her straight back in | the link stayed in the address (`party/index.js › dropLink`) | `friendsreload` |
| 37 | In a bar, a shul, a hospital, a school, a court: whoever was inside already when the group started never saw the friend who came in after her, nor the friend her | which copy of a room she is in goes by its door, written down only while a group was on (`together/index.js › DOOR`) | `roomjoinlate` |
| 38 | **A friend's invitation to a game: "tap to join", and the tap only put the invitation away** (the same for "tap to start now", and for the friends' line that opens 👯) | every line up there is put away the moment a finger touches it, before the tap itself (`hud.js › objective`: a line whose own tap does something says so with the class `tap`) | `gamesfair` |
| 39 | "Ride with" a friend who was walking: she sat in nothing, with the driving controls, until she was put out somewhere | nobody asked whether there is a car (`openworld/ride.js › startRide`) | `rideclash` |
| 40 | "A friend joined": never her name | the name came a line after the news (`party/net.js › player`) | `partyfreeze` |
| 41 | Her friend code, and the 4 letters of a group, in pale yellow on cream: hardly to be read; the box to type in grey on grey | colors from when the phone was dark (`friends/ui.js`) | looked at |
| 42 | A race nobody finished: "Nobody made it!", and a trophy and a silver medal in the list | the place alone decided (`openworld/apps.js`) | looked at |
| 43 | The crew bank job started from the highway: "Head to [object Object]'s bank", and at no bank did it go on. Nobody could play it unless it was started in a town | `ctx.town.home` is `{ town, exitS }`, taken for a name (`heist/crew.js › jobTown`); a town without a bank sent them nowhere too | `friendsjobs` |
| 44 | A friend offers a job, her line opens Friends, and "Join in" is behind "Show all", under eleven games (it lasts half a minute) | missions stood below the games (`openworld/apps.js`) | `friendsjobs` |
| 45 | Whoever offered a job or a game read "1 in · 30 s" for ever; "Go now" never came, and the page stayed up over the job when it began | the page was drawn once (`openworld/apps.js › keepUp`, `friends/missions.js › begin`) | `friendsjobs` |
| 46 | A job for two from a town: "Side jobs are off right now." (it only wants the highway) | the wrong reason (`hustle/together.js`) | played |
| 47 | "Run the same stop sign or speed trap…" ran off the left edge of an upright phone (the bank crew's line too) | one line that never wrapped (`partners/missions.js`, `heist/common.js`) | looked at |
| 48 | With friends, the Hatzalah / Shomrim car of a town stood still in the street for the rest of the evening after somebody left the town at the wrong moment | it steered by a town that was already gone, and its driver switched off after the error (`openworld/index.js › townLoops`) | random play |
| 49 | "Your first game with friends +50" for starting a photo hunt all alone, even stopped at once | every game counted, also with one player (`openworld/index.js › enterGame`) | `openworld` |
| 50 | In the middle of a race or a chase with friends: Ima calls and turns the steering round, texts, an old grudge, a payphone job | they all asked `ctx.multiplayer.inRace`, which nothing had answered since the old race room went (`openworld/index.js`) | `gamesfair` |
| 51 | The King Dovid's doorman never heard that she had slept in the TKA suite | he waited for an event nobody sends (`ilhotel/index.js`) | read |
| 52 | A friend who lay down in a bed stood upright in the mattress; up on a balcony she stood on the floor below, through the wall | friends only got her place, her facing and five poses (`together/rooms.js › offFloor`). Found by trying every ✋ of 97 rooms and comparing | `roomjoinlate` |
| 53 | Two friends sit down on one bench (couch, bed): one sits inside the other | a seat had one spot, and nobody looked whether it is taken. Beside each other now (three on a bench), a chair for one is taken, and if both sit down at the same moment one moves over (`useit/index.js › freeSpot`, `usables/index.js › freeSeat`) | `friendssit` |
| 54 | On foot, whatever a game or a card does with her for a moment (a dealer's card, the lottery machine, a crank, a street game, the few steps to a bench): her friends saw her SITTING in the air, and gliding on still legs if she moved | every such script went out as "sits", with no speed (`foot/index.js › animCode, netVel`). They get the pose she is really in | `friendssit` |
| 55 | Coney Island: a friend sitting under a tree was drawn 76 to 280 m away, at the coach stop | seat numbers used twice, and the coach answered first (`useit/index.js › sitSpot`): only a seat near her counts | played (`friendssit` for the rest) |
| 56 | Pause menu, phone, a friend, "Catch up" (or a side job, a place on the map): it began, and the pause menu stood over it | closing the phone after doing something went back like ‹ Back (`phone/ui.js › api.close`) | `phone` |
| 57 | In a booth at the Kugel a friend stood on the bench while she sat on her own screen | the room seats her itself and never says so; friends get the pose she is really in (`together/rooms.js › myBits`). Found by the second round through all rooms | read (`roomjoinlate`, `together` for the rest) |
| 58 | The driver leaves a town another way than over its line (she catches up with somebody, a game takes her along): her passenger flips in and out of the town on every frame, for good, alone in the seat | the crossing was tried again and again, and each try put off the fallback that brings her along (`openworld/ride.js`) | `rideclash` |
| 59 | In the passenger seat of a friend's bus, truck or ambulance: nothing to see but its back wall | only the driver's lens stepped back for a big vehicle (`streets/jack.js › fitCamera`) | looked at |
| 60 | A passenger read "Get out & walk" as soon as the friend stopped, not "Hop out"; "driving a ambulance", "a ice-cream truck" | the driver's own prompt took its place (`foot/index.js`); no "an" (`party/presence.js`) | looked at |
| 61 | On the coach between the towns everybody sat in the first seat, in each other; in a group one pair of friends in four, on every ride | the seat went by the player's id alone (`coach/index.js › sitters, makeRoom`) | `coachfriends` |
| 62 | A small phone held sideways: "2 riders" lay across the middle of a message | the messages knew nothing of the middle column (`hud.js › fitHud`) | looked at (667x375) |
| 63 | With a friend in the group, everything that brings her home (out of prison, Shabbos starting on the road, "I'm stuck", a sweet too many) left her in her car on the highway's first metre | a run with a group on never began at home, a rule from the old party games (`world/depart.js › wantsDeparture`). Found by playing the single-player tests while she is in a group | `friendshome` |
| 64 | The Parking Challenge with a friend in the group: the course is open (they take turns), but the attendant's booth and its card under Jobs, the only places to unlock it, were gone | the old rule for party games (`onegame/index.js › parkOpen`) | the card looked at |
| 65 | With a friend in the group the Jobs app was gone from her phone in every town, with the town's shifts in it | it asked whether side jobs are on, and a town switches those off (`phone/apps.js`) | `friendshome` |
| 66 | …and on the highway, Nearby showed no place up the road (Lookout, Hatzalah station…) and no ringing payphone | the old rule for party games (`openworld/apps.js › roadAhead`) | looked at |
| 67 | "Cop Tag", "End game", +20 coins, and again, every ten seconds: a game with friends that was called off still paid its winner | the payout never asked whether the game had been called off (`openworld/index.js › finishGame`); a race she really finished still pays | `gamesfair` (red, then green) |
| 68 | A full group of eight: "Your first game with friends +50" was printed across the big "GELT DASH 3-2-1" | messages now wait for the countdown, as they do for a room's name (`hud.js › pumpToasts`) | looked at (375x667, 667x375) |
| 69 | Phone held sideways: a friend's arrow lay on the radio station's name, and the countdown's line ran into the speedometer | the arrows only kept off the button, not what hangs below it (`together/pointers.js`); the line is narrower | looked at (667x375) |
| 70 | Midwood, alone: a car turning left and the city bus stood nose to nose in the crossing of Ocean Pkwy and Avenue L for good; both streets filled up behind them (once in some 150 minutes of traffic) | the bus did not count a car that had only just begun to turn (slower than 1 m/s), the driver never looked for the bus, and a car stuck half-way through a turn was never "stuck" (`openworld/towntraffic.js › busCrosses, blockedAhead`, `town/cars.js`) | `towntraffic` (240 tries: 4 stuck, then none) |
| 71 | …and a driver could be put down past the stop line of Ocean Pkwy, where they never got to go | the spot was 16 m from the middle, the line is at 22 m (`town/cars.js › randomSpot`) | seen in the measuring, not on a screen |
| 72 | Her own shop: somebody bought a kugel, she turned her shelf round before she had heard of it, and the kugel was back on the shelf AND its coins in the till | the whole old count went to the relay after every change (`playershops/server.js › settle, settleNow`: what sold comes off first) | `playershopsworld` (red, then green) |
| 73 | …a wholesale box another shop had already bought could still be taken back, or went on offer a second time | the same (`playershops/room.js › wsOffer, wsTakeBack`) | `playershopsworld` (red, then green) |
| 74 | …a price she changed never reached the customers; and what she put on a shelf could be the wrong box if something sold while she was choosing | the change was not sent (`room.js`); the box was found by its old place in the row | read, not played |
| 75 | On a slow line: a house she had just bought (7,400 coins) was "seized and gone" at once, and one she had just let go was hers again, to sell a second time | the regular hello was answered from before the change (`realestate/server.js › changedAt`) | `realestateworld` (red, then green) |
| 76 | The exchange (players' companies): the line dropped just as an order went through: she had 200 shares and had not paid; or she had sold them, or collected her money, and got nothing | the relay answers a repeated request with its first answer, but the game never repeated one (`ipo/net.js › write`: the same number, up to 3 times) | `ipomp` (red, then green) |
| 77 | …the same with a wholesale box of her own: on offer and still in her back room | `playershops/server.js › wsell` looks whether the list got there | `playershopsworld` |
| 78 | An invitation's link opens a new tab: the old one fell asleep but stayed in the group. Her friends saw her twice, her old car on the road for good, and a group she had started was led by a sleeping tab | nothing told the group (`party/index.js`, `multiplayer/index.js`, `friends/bell.js` on "save:elsewhere"); "Play here instead" comes back to it | new test `friendstabs` (red, then green) |
| 79 | "Catch up with…" a friend in the same town a lap away put her where the friend's town stands, not her own (seen only when a test pressed two things in one moment) | the warp asked for the town's name, not its exit (`openworld/index.js › warpNow`) | random players |
| 80 | **Made by #62, on main for a few hours:** on a small phone held upright the news lay on the speedometer again | the new rule ran after the old one and undid it (`hud.js › toastsClear` has both now) | `radiobadge` (red, then green) |
| 81 | Her username was gone from her phone: the server had forgotten it (a reset, an old save code), the game told it again, and just that request found no line | no answer was taken for a no (`accounts/index.js › hello`) | `accounts` (red, then green) |
| 82 | In a room with friends: one who stood a step behind her was a head as wide as the phone, and she herself was gone behind it (pizza shop, bank, casino, bowling; upright and sideways) | a room fades its own people out of the way, but not the other players (`interiors/engine.js › fadePeople`, `together/rooms.js`: `rt.others`); her name goes with her | `roomjoinlate` (red, then green), looked at with eight |
| 83 | Friends and Map on a small phone: a username of sixteen wide letters ran into the distance beside it | one word never broke (`phone/style.js`) | measured (315 px, the distance begins at 299; now 273) and looked at with eight long names |
| 84 | A cab, delivery or getaway for two: her line was gone for seven seconds just as the job ended, and her half of the last pay was lost | the driver showed the total for six seconds after the end; now 45, and says that it is over (`hustle/together.js`) | `friendsjobs` (red, then green) |
| 85 | …and when her phone loaded the game again in the middle of the job, she went on riding along and was paid nothing any more, while the driver went on giving half away | she no longer knew whose crew she was on; now she reads it off the driver, and what she has had is kept for the tab, so nothing is paid twice | `friendsjobs` (red, then green) |
| 86 | A robbery the two of them had foiled: her line gone in that second, and her share of the reward never came | it was announced once, for a second and a half (`heist/party.js`); it now stays up for 45 seconds | `friendsjobs` (red, then green) |
| 87 | Two in one group, each out in her own world, and neither saw the other: the group itself was still "in the lobby", for good | it is started once, by whoever leads; seen once by random players (a reload, two joins and "home" within seconds). **What exactly went between wasn't found** (45 tries at chosen moments: all fine); now whoever leads starts it after 4 s (`party/index.js › frame`) | `roomjoinlate` (the state is put there by hand) |
| 88 | Keeping watch for a friend: her line blinked for half a second, and the watch was over, the time at the post and the lookout's cut with it | not hearing from her was taken for her having gone (`partners/lookout.js › blinking`); found by playing the tests for two with a line that drops every 11 s | `crimefriends` (red, then green) |
| 89 | Two friends run from the police and split up: with a shaky line the cops never picked one of them, and the one who was out of sight didn't get away | the count towards the split began again with every blink (`law/crew.js › hostTick`) | `partners` played with a line that drops every 11 s: 0 of 3, then 2 of 2 |
| 90 | Dr. Lulu with a friend in her chair: "She left!" at every blink of the line, and there she sat | not hearing for half a second was leaving; now 4 s, as for the other two (`drlulu/pal.js`) | read; `drluluhands` green |
| 91 | **Made by #79:** a warp to a friend in a town that stands at no real exit (only tests make those) left her on the road | the check asked for "not the same exit", now for "the same exit, whole laps apart" (`openworld/index.js › lapsOff`) | `drluluhands` (0 of 3, then 4 of 4) |
| 92 | A job for two: the driver's line blinks once, and whoever rides along is paid nothing more until the job ends | "the group was left" was read out of every `party:status` without `want`, and a line that goes or comes back says only `connected` (`hustle/together.js`) | `friendsjobs` with the leader's line dropping every 11 s (5 red, then green) |
| 93 | The leader's line blinks: the open "job for two" offer is gone for everybody, and joining it did nothing | the same mistake (`friends/missions.js`); an offer of somebody who doesn't lead any more is dropped | `missionsagain` (red, then green) |
| 94 | A ➕ asked for in the group was forgotten when the line blinked | the same mistake (`friends/index.js`) | `missionsagain` (red, then green) |
| 95 | With friends Lulu's chatter should be "quiet"; it was back on "normal" half a second after joining, always | the same mistake (`calm/index.js`) | `missionsagain` (red, then green) |
| 96 | Partners in crime: my partner's line blinks and the police "lose" me though they still see her; the two were then never split | what she last said was thrown away at once, not after the six seconds meant (`law/crew.js › statusOf`) | `partners` with the leader's line dropping every 11 s (red 3 of 3, then green 2 of 2) |
| 97 | The leader's line is gone for a moment, another one leads: the open offer for a job for two was gone, joining did nothing | whoever leads next knew nothing of it; she goes on with it now (`friends/missions.js`) | `missionsagain` (red, then green) |
| 98 | The bank job, still gathering: the leader's line blinks and everybody is thrown out ("… called it off"), while she still counts them in | the state of the gathering was not kept for a moment, only that of the job itself (`heist/crew.js › memberTick`) | `bankcrew` (red, then green) |
| 99 | The bank job: "I'm in" said while nothing reached the leader: she waited in a crew that never heard of her | said once, never again; it is repeated until she is in, as everything else there (`heist/crew.js › again`) | `bankcrew` (red, then green) |
| 100 | Along on a friend's yacht: the captain's line blinks and the friend is put off the ship's wheel, the ship is gone, a moment later both are back | her ship was dropped at once instead of after eight seconds (`yacht/friends.js › shipOfFriend`) | `yachtpals` (red, then green) |
| 101 | A guest at a friend's evening for Lou: her line is away for a second and a half and the evening is over for the guest | eight seconds for a line that blinks, as elsewhere (`latelulu/rooms.js › visitor`) | `latefriends` |
| 102 | Another player's shop: the answer to a purchase got lost on the way: the thing was gone from the shelf, the buyer had neither it nor paid; pressed again, a second one was sold | a buy carries a request number and is asked again with it (`playershops/server.js › sure`, `server/shops.mjs`). **Needs the relay first**: the game asks again only when `/shops/config` says `rid: 1`, with the relay of before it behaves as before. The same for a wholesale box | `server/test-shops.mjs`, `playershopsworld` (red, then green) |
| 103 | Her own shop: the till was emptied, the answer got lost, the coins were gone for good | the same (`/shops/collect`); kept by the page only, so a reload in just that moment can still lose them | the same tests |
| 103b | (28 Dec, `ci/fix-open`) The other calls that move coins, from her side. **Homes:** a claim whose answer got lost and that she didn't pay in the end came home for nothing at the next hello; let go and bought back at once, it was taken from her; won in court with the answer lost, asked again = lost. **Ideas:** overtime, the ground rent and a partner's help went through and were never paid (and couldn't be asked for again). **The ballot:** on it at the relay, not at home: "already", for the whole term. **/wear** was safe (`limited.js › pending`) | asked once more, and "that was me already" is understood (`realestate/server.js › claiming, sure`, `works/net.js › sure`, `careers/civic.js › file`). **Nothing new on the relay.** | `lostanswers` (red, then green) |
| 104 | In a town with friends cars came out of nowhere (up to ten in Midwood), others on each screen; on Tel Aviv's beach, where there are no cars, one knocked her down | going into a group, and out of a game, switched the highway's own traffic on without asking whether she was in a town (`party/index.js › lightEnter`, `party/traffic.js › releaseTraffic`); in a town it waits now until she leaves (`ctx.town.roadTraffic`) | `friendstowncars` (new; red, then green), `abroadjoin` |
| 105 | A rented scooter was gone, without a word, when she was knocked over or stopped for a moment (that was the "ends by itself" of `abroadjoin`: the car of #104) | it waits for her and goes on (`telaviv/scooter.js › rideTick`) | `abroadjoin` |
| 106 | A group that stayed in the lobby for good (the cause of #87): the leader's line blinked while the start waited for everybody's clock | the waiting start was thrown away; it is kept now (`party/index.js › syncTick`) | `friendslobby` (new; red, then green) |
| 107 | The same: the leader's line dropped before the start, and whoever led next didn't know there was something to start | what the group is about to do goes with the group (`A.auto`) | `friendslobby` (red, then green) |
| 108 | The same: the next in line had her app put away: she counted as there for a minute and couldn't lead | she is passed over; a leader who puts her app away in the lobby is replaced after 4 s, not 24 (`party/net.js › electHost, hostAlive`) | `friendslobby` (red, then green) |

## Tests

- 26-12, 18:08–19:22: the leader's line dropping every 11 s in 77 files with two or three players (before only the guests' line did). It found #92–#101. Reds left over were the test's own press or measurement falling into a drop.
- The shared clock through 8 changes of leader: never more than 5 ms apart.

26-12, 12:35 to 14:30 UTC, on 25828ba9: **every test with two or more players (169 files; `space` left out)**, four side by side. Red: `careersshare` (the child kneels on the rug since today,
the test asked for the old height: fixed), and `multiplayer`, `partyplus`, `partyfoot`, `subwayfriends`, `tillfriend`, green on their own (a loaded machine; `partyplus` counts street props that are
dealt at random). `perf` ran out of time and says nothing about playing. Before that `friendsworld` (it measured in bare world metres; since #27 a friend lands on her own lap) and `friendsswitch`
(its prize came from a game that was called off, #67): both corrected. 14 of them again with the second phone's clock three hours fast: green.

## Suspicions, not a bug or not reproduced

- Red in the night and faults of the test, corrected: `bankline` (the police caught the two who stood waiting, so nobody was paid; now they get away first), `pull` (asked about the highway's jobs while she stood in town).

- **`vanishpair`** was red 3 of 18 times on a busy machine (26-12, evening): the second time she is asked, the answer on the controller doesn't close the box within 8 s. Not seen again in 12 runs that print what stands there. 3 of 3 green on f7e46b37. Cause not known.
- **Games with friends, "call it off"** pressed in the half second in which the lead passes from one to the other does nothing; a second press works. Not changed.
- **A one-off message** (`party.broadcast`) said while a friend's line is silent but not yet closed is lost for her. Most features say theirs again; a general repeat in `party/net.js` was not made: somebody who reloads could hear an old one a second time.

- Cinema, comedy club, Broadway: each takes a free seat as she sits down. Two who sit down within the same third of a second can still get the same one. Not seen, not changed.
- My random players once showed one friend a whole lap (15,106 m) off from the other two, in Midwood. Not seen again in 25 minutes of the same steps; the random players now print the numbers.
- A page that stands still for 28 s (a friend) and 30 s (the leader): both come back into the group, everybody is drawn again, one leader. Nothing wrong. A real phone in a pocket for minutes can't be shown here.
- Two friends who own the same home, with the world-wide registry off: whoever says the earlier date keeps it, on her word. Only then, and the coins come back. Left as it is.

- **Rests while a friend is in the group, on purpose or left over? For the owner to decide, not changed:** people who come up to talk (`connect/talk.js`), the
  knock at the door (`connect/door.js`), how the street sees her (`react`), the pushers of Coney (`ruckus`, written down), the federal agents (`feds`, written
  down), the music van of the seasons, "ask inside" at the bakery and the pizza shop (`earn/shifts.js`), Bigshot's fry line and shop (`bigshot`), her tenants' troubles (`landlady`),
  the DMV and stops for a suspended license (`dmv`), buying and swapping things for her own rooms (`decor`, `realestate/house.js`: a test says so on purpose), the
  gyms (`ruckus`), the men from the bureau at her door (`phonestore/bureau.js`), airport security (`airport/security.js`).

## Every feature: played how, when, what was found
| feature | played |
|---|---|
| abroad | its own test played with a friend in the group, 26-12: same as alone |
| accounts | its own tests with two accounts on the local relay, 26-12: green |
| adspend | its own test played with a friend in the group, 26-12: same as alone, but for night and weather (a group shares one sky, on purpose) |
| airport | its own test played with a friend in the group, 26-12: the planes and the kerb the same; airport security rests (list above) |
| alive | its own test played with a friend in the group, 26-12: same as alone |
| animals | its own test played with a friend in the group, 26-12: same as alone |
| apps | its own test played with a friend in the group, 26-12: same (one row more: The Grove, because the page was online) |
| appschool | its own test played with a friend in the group, 26-12: same |
| arcade | its own test played with a friend in the group, 26-12: same as alone |
| arrivals | its own test played with a friend in the group, 26-12: same as alone, but for night and weather (a group shares one sky, on purpose) |
| artblock | its own test played with a friend in the group, 26-12: same as alone |
| atmos | its own test played with a friend in the group, 26-12: same as alone, but for night and weather (a group shares one sky, on purpose) |
| bank | its own test played with a friend in the group, 26-12: same as alone |
| banter | its own test played with a friend in the group, 26-12: billboards and roadside people rest |
| bigidea | its own test played with a friend in the group, 26-12: same, but the game doesn't stand still while she reads (never with friends) |
| bigjobs | with a friend in the group 12-25; #24 (the jobs are hers alone, a friend has no part in them); its own test played with a friend in the group, 26-12: same as alone |
| bigshot | its own test played with a friend in the group, 26-12: her men the same; the town's talk about them rests (list above) |
| bossnap | its own test played with a friend in the group, 26-12: same as alone |
| broadway | its own test played with a friend in the group, 26-12: same as alone |
| bugreport | its own test played with a friend in the group, 26-12: same as alone |
| bunker | its own test played with a friend in the group, 26-12: same; one look at the neighbours too early |
| buzz | its own test played with a friend in the group, 26-12: same as alone |
| calm | its own test played with a friend in the group, 26-12: same as alone |
| cameos | its own test played with a friend in the group, 26-12: same; the crash story's skip not (story is alone) |
| cameras | its own test played with a friend in the group, 26-12: same as alone |
| campus | its own test played with a friend in the group, 26-12: same as alone |
| carcare | its own test played with a friend in the group, 26-12: same as alone, but for night and weather (a group shares one sky, on purpose) |
| cardoors | its own test played with a friend in the group, 26-12: same as alone |
| careers | its own test played with a friend in the group, 26-12: same as alone: ten of its tests; `careersreporter`: the group chat rests with a friend (react, list above) |
| cars | 2 pages 12-25: her parked cars while a friend is there, changing cars; #23; its own test played with a friend in the group, 26-12: #63 (home), else the same |
| casino | its own test played with a friend in the group, 26-12: same as alone, but for night and weather (a group shares one sky, on purpose) |
| chopper | its own test played with a friend in the group, 26-12: same as alone |
| cinema | its own test played with a friend in the group, 26-12: same as alone |
| cityhall | its own test played with a friend in the group, 26-12: same as alone |
| clothes | its own test played with a friend in the group, 26-12: same |
| coach | its own test played with a friend in the group, 26-12: same; #61 |
| comedy | its own test played with a friend in the group, 26-12: same as alone |
| community | its own test played with a friend in the group, 26-12: by its own plan for groups: cruisers and scenes from the group's seed, no chases by the Shomrim |
| computer | its own test played with a friend in the group, 26-12: same as alone |
| coney | its own test played with a friend in the group, 26-12: same as alone |
| coneypark | its own test played with a friend in the group, 26-12: same as alone |
| connect | its own test played with a friend in the group, 26-12: same; the page 🤝 "Who knows you" was empty in the group (alone it is full): its doors and favours rest in a group on purpose; the page is hers to read there too since 28 Dec (`react/index.js › readable`; test `react`) |
| corporate | its own test played with a friend in the group, 26-12: same as alone |
| crime | its own test played with a friend in the group, 26-12: same |
| deadsea | its own test played with a friend in the group, 26-12: same as alone |
| dealers | its own test played with a friend in the group, 26-12: same; self-driving ended once by a key |
| decor | its own test played with a friend in the group, 26-12: rests on purpose (list above) |
| dina | its own test played with a friend in the group, 26-12: same as alone |
| dinner | its own test played with a friend in the group, 26-12: same as alone |
| dmv | its own test played with a friend in the group, 26-12: rests (list above) |
| drlulu | its own test played with a friend in the group, 26-12: same as alone |
| dualsense | not played: needs the real controller; read: nothing in it knows about the group |
| earn | its own test played with a friend in the group, 26-12: same as alone |
| estate | its own test played with a friend in the group, 26-12: same as alone |
| evil | its own test played with a friend in the group, 26-12: same as alone |
| exits | its own test played with a friend in the group, 26-12: same; more is drawn at a rest area with the group's traffic there (299 calls to 189) |
| family | its own test played with a friend in the group, 26-12: her day follows the group's clock, the test's own clock did nothing |
| farm | its own test played with a friend in the group, 26-12: same as alone, but for night and weather (a group shares one sky, on purpose) |
| fedprison | its own test played with a friend in the group, 26-12: same as alone |
| feds | its own test played with a friend in the group, 26-12: rest on purpose (list above) |
| feel | its own test played with a friend in the group, 26-12: same as alone |
| finance | the desk in the bank with a friend there; #25 |
| foot | its own test played with a friend in the group, 26-12: same (the road trip ends when a group opens) |
| fresh | not played in a group: only a check on ▶ PLAY, before any group; read |
| friends | 2–3 pages 12-25: list, join, jobs for two, blocks, a first-time player by link; #11, #19, #34–36 |
| fuel | its own test played with a friend in the group, 26-12: same as alone |
| gala | its own test played with a friend in the group, 26-12: same as alone |
| gallery | its own test played with a friend in the group, 26-12: same as alone |
| garage | its own test played with a friend in the group, 26-12: same as alone |
| gone | its own test played with a friend in the group, 26-12: same as alone |
| goodfor | its places (test places2) played with a friend in the group, 26-12: same as alone |
| guys | its own test played with a friend in the group, 26-12: same as alone |
| hands | read 12-25 (join, let go, leaving a group); its two-page test; one small leftover cleared; its own test played with a friend in the group, 26-12: same as alone |
| heist | read: the crew's job, a robbery together; tests bankcrew, partyheist; #12; its own test played with a friend in the group, 26-12: with friends it's the crew's job, on purpose |
| highlife | its own test played with a friend in the group, 26-12: same as alone |
| highwaylook | its own test played with a friend in the group, 26-12: same as alone |
| homes | its own test played with a friend in the group, 26-12: same as alone; no e-bikes in a group (written down) |
| horizon | read: the hills follow each player's own camera, nothing shared |
| hotel | its own test played with a friend in the group, 26-12: same as alone, but for night and weather (a group shares one sky, on purpose) |
| houseitems | its own test played with a friend in the group, 26-12: same as alone |
| hungry | its own test played with a friend in the group, 26-12: dinner is offered to the friend first, on purpose |
| hustle | read: jobs for two; #33; its own test played with a friend in the group, 26-12: same as alone |
| ilbeach | its own test played with a friend in the group, 26-12: same as alone |
| ilhotel | its own test played with a friend in the group, 26-12: same as alone |
| ilstreet | ilfalafel, ilshops, ilsnow, ilround played with a friend in the group, 26-12: same as alone; ilsnowfriends with the line dropping: green |
| iltrouble | its own test played with a friend in the group, 26-12: same as alone |
| impound | its own test played with a friend in the group, 26-12: same as alone |
| install | its own test played with a friend in the group, 26-12: same as alone |
| insure | its own test played with a friend in the group, 26-12: same as alone |
| interiors | its own test played with a friend in the group, 26-12: same as alone |
| ipo | two players on the local relay, 26-12; #76 |
| jerusalem | its own test played with a friend in the group, 26-12: same as alone |
| jewels | its own test played with a friend in the group, 26-12: same as alone |
| journey | its own test played with a friend in the group, 26-12: the road trip is for one |
| km101 | its own test played with a friend in the group, 26-12: same as alone |
| kugel | its own test played with a friend in the group, 26-12: same as alone |
| landlady | its own test played with a friend in the group, 26-12: rests (list above) |
| landmarks | its own test played with a friend in the group, 26-12: same as alone, but for night and weather (a group shares one sky, on purpose) |
| lanes | its own test played with a friend in the group, 26-12: same as alone |
| latelulu | its own test played with a friend in the group, 26-12: same as alone |
| law | its own test played with a friend in the group, 26-12: same |
| life | its own test played with a friend in the group, 26-12: same as alone |
| looktest | its own test played with a friend in the group, 26-12: same as alone |
| lottery | its own test played with a friend in the group, 26-12: same |
| lulu | its own test played with a friend in the group, 26-12: same as alone |
| manhattan | its own test played with a friend in the group, 26-12: same as alone |
| market | its own test played with a friend in the group, 26-12: same as alone |
| memory | its own test played with a friend in the group, 26-12: same as alone |
| meta | its own test played with a friend in the group, 26-12: same (one step of the test starts the page anew and then found itself back in the group) |
| misrad | its own test played with a friend in the group, 26-12: same as alone |
| missing | its own test played with a friend in the group, 26-12: what people say rests (list above) |
| moves | its own test played with a friend in the group, 26-12: same as alone |
| multiplayer | 2–3 pages 12-25: EVERYONE beside a group, leaving a group; #9 |
| native | its own test played with a friend in the group, 26-12: ads at a game over rest with friends |
| netping | read; nothing; its own test played with a friend in the group, 26-12: same as alone |
| nozoom | its own test played with a friend in the group, 26-12: same as alone |
| onegame | its own test played with a friend in the group, 26-12: the road trip is for one; #64 |
| oneinch | its own test played with a friend in the group, 26-12: same as alone |
| onpaper | its own test played with a friend in the group, 26-12: same as alone |
| openworld | 3 pages 12-25: games, joining, rides, 390x844 and 844x390 pictures; #2, #5–8, #10, #22, #30, #31 |
| outwork | its own test played with a friend in the group, 26-12: same as alone: boat, film, sky, tower, parade |
| parking | its own test played with a friend in the group, 26-12: #64 |
| partners | its own test played with a friend in the group, 26-12: same as alone: five of its tests |
| party | 2–4 pages 12-25: links, codes, reloads, leader changes, standing still; a relay that is gone for 8 / 40 / 110 s, a full group, a phone that reloads; #1, #4, #9, #15–17, #21, #27–29, #32, #34–36 |
| perks | its own test played with a friend in the group, 26-12: same as alone |
| pets | its own test played with a friend in the group, 26-12: same as alone |
| phone | its own test played with a friend in the group, 26-12: #65; Friends and Map are the group's own |
| phonestore | its own test played with a friend in the group, 26-12: same; the group's own Map |
| pins | its own test played with a friend in the group, 26-12: the group's own Map |
| places | its own test played with a friend in the group, 26-12: same; one door in the test reopened |
| play | its own test played with a friend in the group, 26-12: same as alone |
| playershops | its own test played with a friend in the group, 26-12: same as alone |
| power | its own test played with a friend in the group, 26-12: same as alone |
| props | its own test played with a friend in the group, 26-12: same as alone |
| purpose | its own test played with a friend in the group, 26-12: same as alone: three of its tests |
| qtrain | its own test played with a friend in the group, 26-12: same as alone |
| react | its own test played with a friend in the group, 26-12: rests (list above) |
| realestate | its own test played with a friend in the group, 26-12: same; decorating rests (list above) |
| regulars | its own test played with a friend in the group, 26-12: same as alone |
| rental | its own test played with a friend in the group, 26-12: same as alone |
| repairs | its own test played with a friend in the group, 26-12: same as alone |
| richcrime | its own test played with a friend in the group, 26-12: same as alone |
| rides | its own test played with a friend in the group, 26-12: same; the paramedics' refund after a trip to the ER doesn't come with friends (the code says so) |
| roadevents | its own test played with a friend in the group, 26-12: by the group's seed |
| roadster | its own test played with a friend in the group, 26-12: same as alone |
| robbery | read: when it may start; #26; its own test played with a friend in the group, 26-12: same; no talk of it |
| roll | its own test played with a friend in the group, 26-12: same as alone |
| route | its own test played with a friend in the group, 26-12: same as alone |
| ruckus | its own test played with a friend in the group, 26-12: rests on purpose (list above) |
| scandal | its own test played with a friend in the group, 26-12: same; no talk of it |
| seasons | its own test played with a friend in the group, 26-12: only the written rule differs (no music van in a group) |
| secretary | its own test played with a friend in the group, 26-12: same; no talk of it |
| secrets | its own test played with a friend in the group, 26-12: same; no talk of it |
| sem | its own test played with a friend in the group, 26-12: same as alone |
| shabbos | its own test played with a friend in the group, 26-12: same as alone |
| sherut | its own test played with a friend in the group, 26-12: same as alone |
| shops | its own test played with a friend in the group, 26-12: cars and lots the same; no test drives (rests) |
| shul | its own test played with a friend in the group, 26-12: same as alone |
| soldiers | its own test played with a friend in the group, 26-12: same as alone |
| stocks | its own test played with a friend in the group, 26-12: same (ten listings, online) |
| storefronts | its own test played with a friend in the group, 26-12: same as alone |
| streets | its own test played with a friend in the group, 26-12: same as alone |
| subway | its own test played with a friend in the group, 26-12: same; one stop later by the shared clock |
| tamper | its own test played with a friend in the group, 26-12: same; two things for the night not to be seen by day, the precinct's row in the phone rests |
| telaviv | its own test played with a friend in the group, 26-12: same as alone |
| timessq | its own test played with a friend in the group, 26-12: same as alone |
| together | 2–3 pages 12-25: rooms, doors, pointers (tests), rides; #6–8 |
| town | its own test played with a friend in the group, 26-12: same as alone, but for night and weather (a group shares one sky, on purpose) |
| trade | its own test played with a friend in the group, 26-12: same as alone |
| underworld | its own test played with a friend in the group, 26-12: rests on purpose, but for the pickpocket |
| unstuck | its own test played with a friend in the group, 26-12: #63 (home), else the same |
| usables | its own test played with a friend in the group, 26-12: same as alone |
| useit | its own test played with a friend in the group, 26-12: same; the hoop only at the real home |
| vanish | its own test played with a friend in the group, 26-12: same as alone |
| wallst | its own test played with a friend in the group, 26-12: same as alone |
| weave | its own test played with a friend in the group, 26-12: same as alone |
| whatsnew | its own test played with a friend in the group, 26-12: same as alone |
| works | its own test played with a friend in the group, 26-12: same as alone |
| world | its own test played with a friend in the group, 26-12: same as alone; #63 (home) |
| wrecks | its own test played with a friend in the group, 26-12: same as alone |
| yacht | its own test played with a friend in the group, 26-12: same as alone |
| yeshiva | its own test played with a friend in the group, 26-12: same as alone |
