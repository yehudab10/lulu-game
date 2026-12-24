# ci/weave — THE CONNECTOR (roadmap 117; the shared plan of this round is DARK.md)

**What it is:** no new big feature. What she does in one place is known, used, feared or paid for in three others. Round after round.

**Round 1, HER COMPUTER: where plans are made and trouble is found**
1. ONE browser on every computer: **KUKKER** ("have a look"), three of the town's own sites at most four (Nebech's comes when `ctx.insure` is there). Odd jobs move into it. ONE mailbox: Mail stays the phone's messages.
2. **EVERYBODY** (the town's directory): look a family up before she knocks or sneaks in: when they're out, what the safe opens to, what they can't stand. It TELLS them who looked: from her own computer they say so on the street, and in court; from the public one at City Hall it says "somebody at City Hall".
3. **THE BACK PAGES**: a handful of ads, some just odd, one that prints papers, one the Fixer's, and one that is BAIT, which a careful reader can tell (office hours, a receipt). She writes back and then goes there on her own feet; whoever placed it stands on a corner.
4. **THE SHMOOZE**: today's front page, and a letter to the paper. The attachment has to be clipped on by hand, and the wrong one can go out.
5. **Papers**: a name that isn't hers, pressed by hand on a man's laminating cart. A cop, a marshal and the gray car read it; an address that isn't hers sends the raid to a mailbox with a cactus. Each is a gamble that wears out.
6. **THE FEDS ARE ON IT TOO**: Agent Feinkuchen in a mustache as the client. A way out: a flower in her coat, and she walks beside somebody until he has said it. The Bureau closes her file; the street closes its doors. Or she tells him about the flower.
7. **THE OTHER BOOK**: a crooked business has two. The real one leaves the computer and is hidden by hand (Ima's flour, Getzel's good boxes); it can be found.
8. Nothing here pays a coin: it costs, helps, or gets her in trouble. So no faucet; the combination that matters (odd jobs + the flower) is in the sim.
9. Files: `features/computer/kukker*.js` (the browser), `features/weave/` → `ctx.weave` (what happens outside). `?weave=0` off.

**Round 2 and on:** each of the five as it lands (table below), then the islands of `connect-map`, then polish-connect's leftovers.

## Connections (from → to → what she sees)
| from | to | what she sees | state |
|---|---|---|---|
| EVERYBODY (computer) | homes, safes | a family's day, when the house is empty, the dates the safe may open to (also in 📱 Notes) | done |
| a burglary (homes) | her computer, the paper trail, the street | "The Kaplans, looked up 3 times" on the raid's list; their letter; "it says who looked, in PINK" | done |
| feds, the raid, evil's notebook, scandal | EVERYBODY › You | a flower shop looked at her nine times: before anybody says a word | done |
| the Back Pages | Mr. Presser, underworld's Fixer, evil's customers, the Bureau | ads; whoever placed one stands on a corner | done |
| a false name | law (a stop), feds (the Line Office), court | "I'm Mrs. Mildred Applebaum": waved on, or lunch meat, LAMINATED | done |
| a false address | the raid | they waited at a mailbox; Ruthie watered the cactus | done |
| the flower | the raid, underworld, odd jobs, connect, **gone** | the case closes; the Fixer is allergic; the man who talked presses socks in Jerusalem | done |
| the Shmooze | scandal, connect's tales, react | the tip, by hand; page six is what the street says about her; the wrong page | done |
| the other book | Books, the raid, Ima, Dreidel | 30 % less to find; the challah has a book in it | done |
| the brother-in-law on the couch | the mayor's odd job, Ima | he becomes City Hall's night guard with the lantern | done |
| `ctx.gone` (every dark story) | EVERYBODY › "Out of the office" | an auto-reply says where to look ("there is corn here"); no face, never a notice that somebody is missing; once she has met them she can TELL, and they come home and write to her | done |
| Tunkel's (`ctx.kugel`) | the Back Pages, EVERYBODY › You | "SUPPER IS GETTING COLD. To my husband, who went out for kugel" · Local 12 liked your picture | awake (its new version is clean); comes up when ctx.kugel is on main |
| Seconds (`ctx.hungry`) | the Back Pages, EVERYBODY | "DINNER, NO CHARGE. Twelve chairs." · somebody in evening clothes | ready |
| the hitwoman (`ctx.vanish`) | the Back Pages, her computer, the raid | the client's ad with his corner · a picture of a room with one shoe in it | ready |
| Dr. Lulu (`drlulu:face`) | the Back Pages, EVERYBODY | "FOUND: ONE CHIN" · the Board of Faces zoomed in | ready |
| the sleeping boss (`bossnap:done`) | scandal, the Shmooze, EVERYBODY | what was in his pockets: she knows something now, and may send it to the paper · "he would like to know what he said" | ready |
| Nebech (`ctx.insure`) | Mr. Presser, her computer, EVERYBODY | "Insurance cards, that's Berel" · every fourth big claim is a note · a man looked at her ceiling | ready |
| her laptop stolen (`computer:stolen`) | the other book, the Shmooze | "There's a BOOK in it. My wife read it out loud." She gets the laptop back, or the paper gets the book | done |
| THE ISLANDS (`saw-data.js`, 28 rows on 26 events: cinema, comedy, broadway, arcade, farm, coney, coneypark, subway, dinner, gallery, jewels, petstore, landlady, secretary, gala, yacht, chopper, animals, misrad, rental, ilbeach, km101, deadsea, sherut) | EVERYBODY › a family's page | somebody there posted what they saw her do; the last five things, on about every other page; a new place = one row | done |
| Mr. Grubman (`ctx.oneinch`) | the Back Pages, EVERYBODY › You | "DID SOMEBODY MOVE MY HOUSE?" from the second inch on · he measured her photo | done |
| Many Hands, her own articles, everything on the news board (`careers/newsboard › page()`) | the Shmooze's page on KUKKER | the same page one the whole town reads, with its picture | done |
| a friend on foot beside the man with the flower | the walk (`street.js › company`) | an audience: he talks 1.4 x as long before he looks round; nothing is sent, nobody can spoil it (`ctx.hands` wants a thing that stands still) | done |
| Nebech Mutual (`ctx.insure`, `ctx.weave.claimed(c)`) | the Back Pages → window 2 → her evidence | "NEBECH MUTUAL WOULD LIKE TO KNOW WHAT HAPPENED": wind, like that already, a goose; Mrs. Feinprint has read it. Two different stories: she reads out both, and it is a note | done; she says it once ci/latelulu's window 2 is on main |
| Lou Lewis (`ctx.late.page()`) | EVERYBODY | his own page, their words; reading it is no sign-in | done; the same |
| THE DARK ROUND, all eight → `ctx.missing` | what people say in the street | each story gives the town one theory, all wrong: "Nobody left. The HOUSES are moving." (`dark-data.js › THEORY`) | done |
| bossnap, late, hungry, oneinch, drlulu, the flower → Tunkel's basement | a letter from Local 12, each once, only after she has been down there | "You moved a boss around with your own two arms. We've been asking for a window for nine years. When are you free?" | done |
| `drlulu` → `gone` | somebody she hasn't met yet behind a cart in Israel | wears the chin of Dr. Lulu's worst customer, and says whose it was (`dark.js › second`: a long chin, never the top of the head, a hat goes there) | done |
| Dr. Lulu's awful face (`drlulu:face`) → the false card | the Back Pages, her window | "FOUND: ONE CHIN": with a card in her purse she takes it along; one officer long it helps (+0.12, never past the 0.72 of a perfect card): "Same chin. That's a LOT of chin." or "Your chin is on my shoe." | done |
| the late Lulu (`ctx.late.gone`, `late:gone`, `late:back`) | EVERYBODY, the Bureau, Mr. Presser | her page is a page about her (214 people miss her; who writes = whom she met); opened on her OWN desk it is a sign-in: once a played day `ctx.late.noticed(0.5)`, at City Hall it isn't · the Bureau closes her folder, there was cake, and opens it again when she is back · Presser knows the name Lou Lewis from 1991 | built, tested with a stand-in; asleep till ctx.late is on main |
| the Nudnik (`nudnik:out`) | the Back Pages, EVERYBODY | by its target: "It gave me the time back. I sat in the car." · a gray vacuum went over her page | done, all six (the billboard and the camera pay nothing: it goes by how she left, not by the coins) |

All "ready" rows were tried against the five branches merged together (2026-12-24, in a throwaway checkout).

| the town's talk (`ctx.missing`) | the mailbox, the Shmooze's site | its letters are ordinary mail; its headline stands under the front page; the week's three theories under the Back Pages' ads | ready |

## Two players side by side (DARK.md, "one world")
- **The corners** are the same places for everybody; who stands there is hers. A friend beside her sees somebody there (0 messages), a man for a man and a woman for a woman; the cart, the chair and the couch stand there for everybody (0 messages; the man on the couch is of her story).
- **KUKKER** is one player's screen; friends see the laptop on her lap. EVERYBODY reads the same families and the same dice for everybody; whom she looked up is hers.
- **The raid, evidence, the flower's price** are hers alone; nothing passes between players, and nothing pays, so two together make no faucet.
- **`ctx.gone`** is hers alone (a friend sees the cart, nobody at it): agrees with the shop corners, but two players in one place see two different truths about the same person of a story. To check with each story as it lands.
- **How a friend joins** (left to build): at the flower, she talks to him so that he doesn't look; at the cart, she turns the roller.

## Played (2026-12-24, one long page, everything on; walking by the stick, a car on the highway)
Desk at Ima's → the ad → out of the front door → 300 m on foot to the cart → a name → the chair's corner → the page turned, the bait, the mustache → the flower → back to the cart, the walk, "heard" → Jerusalem → the letters → a traffic stop with Nebech's "Insurance?" and the false card one after the other.
- Read right: "Two people in gray asked me which floor you live on" on the street in the middle of it; the Fixer's text after the flower.
- Fixed: three or four of a day's ads were crooked (one now, beside the names) · the folder was "closed" and two days later they asked for a page out of it (it is shredded now) · a friend saw nobody at the corner (the network refuses a name with a capital letter, silently).
- By hand (moved, not waited for): the evidence, the played days between the letters. Not played: meeting him in Jerusalem, the raid with the mailbox, the drive between the towns.

## Money
Nothing pays. Costs: a name 90 (35 for "Normal Person"), an address 80, buying back 40. The combination that matters is the odd jobs + the flower instead of a raid. At its best the flower makes raids never happen, so `weaverules` holds the ceiling: the odd jobs with no raid ever: ordinary hands 338 an hour, very good 760, perfect 1,042, and since every flower shuts them for three played hours, a perfect player ends near 950 against 900 honest ones. (The first version of this check used made-up raid numbers and proved nothing.)

### Played after 977da846c (each has a kept test now)
- **Tel Aviv** (`weavegone`): Feivel behind the juice cart, by his own words; he said his job in the third person → first person.
- **The raid with the mailbox** (`weave`, by eye upright): the agents wrote "we came by, we waited" twenty seconds after "we'll come in the morning", and a reload lost it → it comes 0.35 of a day later, from the save; at her door they say it too; an address bought AFTER their letter counts, one mailbox a raid. The second book hidden in the flour: "The books on it are so clean. And there's flour on the keys."
- **Jerusalem** (`weavejlm`): Mr. Presser behind the socks on Agrippas.
- **The drive** (`weavedrive`): "Drive around. A phone will ring" was lost on a reload and when another job stood there → saved, and he waits.

- **The couch** (the coordinator: it wasn't in its own picture): the shot is the couch's now (`foot.addFrame`), sideways and upright, and the test looks that it, the man on it and Tova are in it.

## Who hears whom, 2026-12-24 (`connect-map.mjs` over the dark round)
Before `dark.js` only vanish asked about another of the eight (missing); everybody shared `ctx.gone` and the paper, nothing else. Still deaf to each other, if somebody wants a next one: Mr. Grubman ↔ vanish (his house, once it's hers,
is a place for somebody who has to go) · the late Lulu's auction ↔ Mr. Swain's silver · a sleeping boss ↔ Dr. Lulu (eyes that look awake) · Mr. Swain ↔ Tunkel (who caters). Each needs a door in one of their own files: ask the owner of it.

## Left (the hand-over, 2026-12-24 evening)
- **Wakes up by itself when it lands** (each an optional call): Tunkel's ad (`ctx.kugel`), the week's theories (`ctx.missing.theories()`), what the estate takes of weave's save (`ctx.late.leave` + their map's line `weave`). `weavelate` checks the last two once they exist.
- ci/latelulu's own wishes: the loser of the mansion or a man on `ctx.gone`'s list at the same evening; Dr. Lulu's face for Lou; the auction's buyers.
- EVERYBODY in Lakewood and what it knows about shops · KUKKER in Israel: only the directory, and there is nobody in it yet.
- KUKKER's colors by `--sy-a` / `--sy-ink` when ci/laptops' three machines are the frame · polish-connect's leftovers · islands without a row yet: `node scripts/connect-map.mjs`, then one row in `saw-data.js`.
- The money (perfect hands, never raided: 5 to 16% above honest) is fine: the coordinator, 2026-12-24.
