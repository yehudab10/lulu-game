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

## Suspicions, not a bug or not reproduced

## Every feature: played how, when, what was found
| feature | played |
|---|---|
| abroad | |
| accounts | |
| adspend | |
| airport | |
| alive | |
| animals | |
| apps | |
| appschool | |
| arcade | |
| arrivals | |
| artblock | |
| atmos | |
| bank | |
| banter | |
| bigidea | |
| bigjobs | |
| bigshot | |
| bossnap | |
| broadway | |
| bugreport | |
| bunker | |
| buzz | |
| calm | |
| cameos | |
| cameras | |
| campus | |
| carcare | |
| cardoors | |
| careers | |
| cars | |
| casino | |
| chopper | |
| cinema | |
| cityhall | |
| clothes | |
| coach | |
| comedy | |
| community | |
| computer | |
| coney | |
| coneypark | |
| connect | |
| corporate | |
| crime | |
| deadsea | |
| dealers | |
| decor | |
| dina | |
| dinner | |
| dmv | |
| drlulu | |
| dualsense | |
| earn | |
| estate | |
| evil | |
| exits | |
| family | |
| farm | |
| fedprison | |
| feds | |
| feel | |
| finance | |
| foot | |
| fresh | |
| friends | |
| fuel | |
| gala | |
| gallery | |
| garage | |
| gone | |
| goodfor | |
| guys | |
| hands | |
| heist | |
| highlife | |
| highwaylook | |
| homes | |
| horizon | |
| hotel | |
| houseitems | |
| hungry | |
| hustle | |
| ilbeach | |
| ilhotel | |
| ilstreet | |
| iltrouble | |
| impound | |
| install | |
| insure | |
| interiors | |
| ipo | |
| jerusalem | |
| jewels | |
| journey | |
| km101 | |
| kugel | |
| landlady | |
| landmarks | |
| lanes | |
| latelulu | |
| law | |
| life | |
| looktest | |
| lottery | |
| lulu | |
| manhattan | |
| market | |
| memory | |
| meta | |
| misrad | |
| missing | |
| moves | |
| multiplayer | |
| native | |
| netping | |
| nozoom | |
| onegame | |
| oneinch | |
| onpaper | |
| openworld | |
| outwork | |
| parking | |
| partners | |
| party | |
| perks | |
| pets | |
| phone | |
| phonestore | |
| pins | |
| places | |
| play | |
| playershops | |
| power | |
| props | |
| purpose | |
| qtrain | |
| react | |
| realestate | |
| regulars | |
| rental | |
| repairs | |
| richcrime | |
| rides | |
| roadevents | |
| roadster | |
| robbery | |
| roll | |
| route | |
| ruckus | |
| scandal | |
| seasons | |
| secretary | |
| secrets | |
| sem | |
| shabbos | |
| sherut | |
| shops | |
| shul | |
| soldiers | |
| stocks | |
| storefronts | |
| streets | |
| subway | |
| tamper | |
| telaviv | |
| timessq | |
| together | |
| town | |
| trade | |
| underworld | |
| unstuck | |
| usables | |
| useit | |
| vanish | |
| wallst | |
| weave | |
| whatsnew | |
| works | |
| world | |
| wrecks | |
| yacht | |
| yeshiva | |
