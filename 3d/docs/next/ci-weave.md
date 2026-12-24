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
| the brother-in-law on the couch | the mayor's odd job, Ima | he becomes City Hall's night guard with the lantern | a letter; the game doesn't know him yet |
| Nebech's counter (`ctx.insure`) | KUKKER | a claim on the computer, argued at the window | when `ci/latelulu` lands |
| the hitwoman's clients (`ci/vanish`) | the Back Pages (`ctx.weave.ad`), EVERYBODY | "somebody made my cousin disappear, very professional" | when it lands |
| Dr. Lulu's faces | the false name (a new chin passes better), EVERYBODY's portraits | | when it lands |
| Tunkel's (`ci/oneinch`) | the Back Pages, Mrs. Zilberquit on EVERYBODY (IN 14, OUT 0) | | when it lands |
| Seconds (`ci/hungry`) | an ad without an address, the feds' board | | when it lands |

## Money
Nothing pays. Costs: a name 90 (35 for "Normal Person"), an address 80, buying back 40. The combination that could make the odd jobs free (jobs + the flower instead of a raid) is in `weaverules`: far under an honest hour, because the flower shuts the odd jobs for three played hours and the next man looks more often.

## Left
- Two for a scene (DARK.md, point 4): a friend distracts whoever is talking to the flower. · The night guard in the odd job's picture. · EVERYBODY in Lakewood and what it knows about shops. · KUKKER in Israel: only the directory, and there is nobody in it yet.
