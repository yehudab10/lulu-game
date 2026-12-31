# Resubmitting 2.1.0 after Apple's "hidden features" rejection (guideline 2.5.19)

*Written 2026-12-11; brought up to date 2026-12-13. The owner's choices: keep the casino in the iPhone app and
declare everything (2026-12-11); every feature goes to the iPhone app automatically and this file is kept true to
the game (2026-12-13: "Every feature should go to iOS automatically- you'll just update the apple docs").*
*THIS FILE IS KEPT CURRENT: whoever switches a player-visible feature on updates it in the same landing
(AGENTS.md golden rule 4c). Paste from it on the day you submit, not from an older copy.*
*Everything in a grey box is text to copy and paste. Do the steps in order; submit only once, at the end.*

## What Apple objected to (in one paragraph)

Not the casino itself, and not the age rating by itself. Apple found casino games in the app that the
"Notes for Review" never mentioned, and its rule is that everything in an app must be described to the
reviewer (2.5.19: no hidden or undocumented features; 2.3.1: every feature described "with specificity").
A check of the whole app on 2026-12-11 found that the old notes also left out: the lottery, the bars and the
made-up substances, name plaques (text a player types that every player sees), player-run shops, the bank,
the mini-apps workshop, the Israel trip and the parodies of real public figures. The new notes below
declare all of it.

## Before you submit — four things

1. **Tell the coordinator the day you press Submit.** The app downloads the newest game from the website by
   itself, and the owner's decision (2026-12-13) is that it keeps doing so. So while Apple is looking, the
   coordinator makes sure nothing of a NEW KIND (a new way to bet, a new thing players type, a new thing sent
   to the server) is switched on that these notes don't already describe. Ordinary new content keeps flowing.
2. **Change the age rating answers** (step A below) so the app is 18+.
3. **Change the description and keywords** (step B) so the store page no longer reads as a family game.
4. **Update the privacy answers** (step C).

Then paste the notes (step D), send the reply (step E) and submit once.

---

## A. Age rating  (App Information → Age Rating → Edit)

Change these answers. Everything not listed stays as it is in `STORE_LISTING.md` §5.

| Question | New answer | Why |
|---|---|---|
| Simulated Gambling | **Frequent** | a casino with seven games and a lottery, played for in-game coins |
| Alcohol, Tobacco, or Drug Use or References | **Frequent** | three bars, drinks with effects, three made-up substances, a habit meter, a vaping joke |
| Mature or Suggestive Themes | **Frequent** | crime (robbing a shop's till, pickpocketing, a bank payroll envelope, the dropped-wallet con, after-hours break-ins, a rolling-pin bluff, car gloveboxes, porch parcels, an ATM's service hatch, a sack off an armoured truck, a corner grocery's till, the casino cage on count night, laundering through casino chips, three silly computer pranks for a crook and a made-up bureau that carries her laptop off in a crate (no real method shown), an insurance claim for a robbery that never happened, a ring of crooks robbing her back, the mafia family's share of a job; a cartoon mafia family job too; neighbours' hidden crimes she can report, tip the paper about or take a cut of), bribes, a recovery storyline, political satire, a pyramid-scheme seminar parody (18+) |
| Medical or Treatment Information | **Infrequent** | a comedy ER and a recovery meeting — no real medical advice |
| User-Generated Content | **Yes** | usernames, name plaques (typed text), pet names (typed text), notes in jars on the moon (typed text, read by one other player), player-run shops |
| Messaging and Chat | No | unchanged — preset gestures only |
| Gambling (real money) | No | unchanged |
| Loot Boxes | No | unchanged |
| Contests | None | unchanged |

Apple will calculate **18+**. Accept whatever it calculates, including stricter ratings in some countries.
Answering "Frequent" on the other lines costs nothing once the app is 18+, and leaves nothing to argue about.

## B. Store page

**Description** — add this block after the "CARTOON TROUBLE" block:
```
FOR GROWN-UPS (18+)
• Resorts Whirled, a casino by the airport: slots, blackjack, craps, roulette, poker against the dealer, Bagel Drop (a peg board) and a money wheel
• The Tri-State Mazel Lottery: scratch cards and a nightly draw
• All of it is played with in-game coins only. Coins are earned in the game and can't be bought or cashed out. There are no in-app purchases
• Bars, drinks and made-up cartoon substances, each with its price to pay
• Talk radio and politicians, all parody
• The Kvell Method™: a job running self-help seminars, a pyramid-scheme parody
```

**Description** — in the "FRIENDS" block, replace the last bullet with:
```
• Online play is safe by design: preset gestures only, no chat. Usernames and the name plaques players can sponsor are checked by our server, with report and block. Strangers can't touch you. One switch turns online play off.
```

**Keywords** — replace the line (the word "family" goes):
```
open world,driving,car,town,friends,multiplayer,funny,casino,jewish,brooklyn,lakewood,cops,3d,walk
```

**What's New in This Version** — add one line:
```
• New for adults: a casino and a lottery played with in-game coins only, bars and drinks. The app is now rated 18+.
```

## C. App Privacy  (App Store Connect → App Privacy)

Keep every row in `STORE_LISTING.md` §4 and add one:

| Data type | Collected by | Purposes | Linked to the user? | Used for tracking? |
|---|---|---|---|---|
| **User Content → Other User Content** (the text on a name plaque a player sponsors; the name a player types for a pet; the shops a player runs: which shop, its stock and prices, an ad for it put together from fixed pictures, words and colours (nothing typed); a listed shop: its ticker (picked from a list), who holds how many shares, coins the game owes a player; a player's farm pen: which animals, their names picked from a list, the day each was bought; the words of a note a player places in the Western Wall in the game (never shown to other players; read by the developer without a name); the words of a note a player leaves in a jar on the moon in the game, up to 140 characters (shown, with her username, to the one player who finds the jar), and a report about one) | The game | App Functionality, Analytics | **Yes** | No |

The privacy page (lulu.boats/privacy.html) was updated on 2026-12-13 to say the same (pet names added; the farm pen added the same day).

## D. Notes for Review  (the version page → App Review Information → Notes)

Replace the whole old note with this (4,000 of Apple's 4,000 characters; the block is now 36 lines; 2026-12-27: + JAR NOTES (the moon, features/space/moon/jar*.js: ON since 2026-12-27), nine phrasings shortened; 2026-12-23: + the villain businesses (features/evil: joke scams she runs) in CONTENT, six phrasings shortened; 2026-12-22: + SLAPSTICK FIGHTING (features/ruckus; step 2 the same day: pies, crooks + police, shop fronts that break; step 3: a boxing gym, people who hit back; step 4: silly launchers — pickles, a kugel cannon, a spring glove — and a piano on a rope; step 5: two friends may box when both agree, each time), a few wordings shortened; 2026-12-21: + players elect / recall a town's mayor (features/careers elections, features/scandal's recall petition; no typed text) in ONLINE PLAY; + PLAYER LAW (features/careers stage 5, `WORLD.plaw` ON: opt-in arrests, prosecution and rulings by player officials, reportable) in ONLINE PLAY, + blackmail (features/scandal's hush money) in the crime list, EVERYTHING ELSE folded into CONTENT; + WALL NOTES (a note in the Western Wall, features/jerusalem/kotel.js — never shown to other players; the App Privacy row below gained it + Analytics); + smuggling at customs (features/trade's green lane) in the crime list; the phone's new paths;  + players' shops going public under STOCKS (features/ipo — a ticker from a fixed list, trades only against the game; the intro's list, "2D game" and two phrasings trimmed to fit); + the casino's private high-card table (features/highlife, through the casino's own ledger); + stock-market fraud (features/finance), the stale "18+ only" tag off the seminar (no switch any more); + robbing a till, pickpocketing — features/robbery, trimmed to fit; + cons, break-ins (robbery L2); + muggings (L3, merged with stocks' trims); + an ATM, an armoured truck (L5a), a casino cage, insurance fraud (L5b) — trimmed to fit; 2026-12-16: + the cartoon mafia family job and the 18+ Kvell Method™ seminar parody — careers; 2026-12-20: + neighbours' secrets — features/secrets).

*The owner, 2026-12-13: "cut out stuff from apples notes and only include stuff that they'd actually care about …
I don't want to give them any reason to reject me." So the note covers what App Review rules are about — how to
get around, betting, alcohol / substances, what players type or share, online play, ads, purchases, updates — in
full, and everything else in one line. Never cut one of THOSE to save space: leaving the casino out is what got
2.1.0 rejected.*

```
Lulu's Road Trip 2.1: a 3D open-world comedy for adults (18+). These notes cover what 2.5.19's left out. Nothing is hidden; test tools are locked off. No login. No in-app purchases: coins are earned in play only, never bought, sold or cashed out.

GETTING AROUND
Tracking prompt at launch. PLAY: you start on foot at home, Midwood. GET IN the pink car: highway exits lead to towns, the airport (Exit 12). Phone: Map, Friends, Messages. Pause: settings, "I'm stuck".

SIMULATED GAMBLING (in-game coins; no real money or prizes)
- CASINO "Resorts Whirled": Exit 12; on the Map. Slots, blackjack, craps, roulette, Hold'em, Bagel Drop (peg board), Wheel of Kugel, a private high-card table.
- LOTTERY "Tri-State Mazel Lottery": scratch cards, nightly draw.
- BACK-ROOM CARDS: a table in "Shpilkis Appetizing" (Midwood): one hand of high card, 10 to 50 coins.
- STOCKS: Phone > My stuff > Stocks: a broker trades shares of made-up companies (no real name or price) for coins. A player may list her shop (ticker from a list); others buy shares. Coins never pass between players.

ALCOHOL, MADE-UP SUBSTANCES (cartoon)
Bars serve drinks: Lulu gets tipsy, then hungover. Three made-up items (an energy drink, a "special" brownie, "Zoom" pills) have comic effects and a cost: hospital, a traffic stop, court.

CONTENT
Slapstick crime (car theft, robbing tills, pickpockets, cons, muggings, break-ins, heists: bank, ATM, armored truck, casino; insurance fraud, smuggling, chases, jail, court, mafia jobs, blackmail, stock-market fraud, neighbors' secrets), parody talk radio, political satire. Joke scams: "The Kvell Method", shops she runs (pickle juice as a cure, bad loans, a one-goose charity). No blood, sexual content or realistic weapons.
SLAPSTICK FIGHTING: punch, box (no bets), toss pies, fire pickles, a kugel cannon, drop a piano on adult cartoon passers-by, crooks, police: they get up, hit back. No injury, death; never children, animals. Friends may box if both agree each time (default off). Gentle mode.

USER CONTENT
- USERNAME (optional), server-checked: profanity, slurs, sexual words, staff impersonation, contact details refused.
- NAME PLAQUES: a player sponsors one of 7 places: up to 32 characters; same filter; 3 reports replace it.
- PET NAMES: same; 3 reports remove one.
- PLAYER SHOPS: limited prices, in coins; no typed text. FARM PENS: animals named from a list.
- PLAYER APPS (Phone > Apps > The Grove; free): mini-apps players write in a toy language (viewable; no network/device access, coins, links). Word filter, then a reviewer approves each version. 3 reports hide an app; hide a maker; we can pull one. After notice + OK, a typed wish goes to Anthropic's Claude; it writes one.
- WALL NOTES: left in the Western Wall; never shown to others.
- JAR NOTES (moon trip): a typed note (max 140) ONE other player finds, with the username. Same filter; no links, numbers, addresses, reply. 2 reports stop a writer until we look; Block works.
- No chat, voice, photos, links; 8 preset gestures.

ONLINE PLAY
Players share one world, by username; they can't rob each other. PLAYER LAW (Settings, off by default): a player may let player police, DAs and judges act on what the game caught her doing; she can report it. Friends (both agree) do jobs and share a cell. Players elect or recall a mayor. Tap a player (or Phone > Friends > Nearby) > Report this name; Block. Settings > Your name > Delete my online account erases it and her notes from our server at once (5.1.1(v)). Settings > Play online turns it off. Dina's mode has no online play, ads, gambling or substances.

ADS
Google AdMob. Full-screen only at a stop in play (every second knock-out; at most once a jail stay), never while driving. Optional: 50 coins after a knock-out; 5 more app wishes.

UPDATES
The app (Capacitor + WebKit) downloads newer copies of its own HTML/JavaScript from our site (DPLA 3.3.1(B)): fixes and content of the kinds described. The rating, store page and these notes are kept current.
```

### A message in a jar (the moon): ON since 2026-12-27, website and app

The notes above have it (JAR NOTES; should `WORLD.moonjars` ever go back to 0, leave that line out). To do by hand in App Store Connect:

**App Privacy**, the row *User Content → Other User Content*, add: "the note a player types and leaves in a jar on the moon for one other player to
find, and a report about one". Purpose *App Functionality*, linked to the user, not used for tracking.

**Age rating**: User-Generated Content is already **Yes**; *Messaging and Chat* stays **No** (one note to nobody in particular, one finder, no answer).

If Apple ever objects: `WORLD.moonjars` to 0 on the server takes the players' notes out of every copy of the game within the hour, with no release.

### The Grove (apps that players make for each other): SWITCHED ON 2026-12-23

The notes above have it. Still to do by hand in App Store Connect:

**App Privacy**, the row *User Content → Other User Content*, add: "the small apps a player writes and sends in for other players, which
of those apps she keeps, and a report she makes about one".

**Description**, the "FRIENDS" block, add: "The little apps players make are read by a reviewer before anyone else gets them."

If Apple ever objects: `WORLD.appsIos` to 0 on the server takes the Grove out of the iPhone app within the hour, with no release. The
website keeps it.

> The last paragraph ("UPDATES") says what the owner decided on 2026-12-13: the app keeps updating itself,
> and the rating, the store page and these notes are kept true to the game. It is honest only if this file
> really is kept current — and Apple reads the notes only when you submit. So when something of a new KIND
> goes live after approval (careers where players judge players…; typed pet names went live 2026-12-13 and are in the notes above), the coordinator will tell
> you, and the safe habit is to paste the newer notes with the next App Store submission.

## E. Reply to Apple  (App Store Connect → the rejection message → Reply)

```
Hello,

Thank you for the review, and you are right. Version 2.1.0 added a casino and a lottery played with in-game coins, and our Notes for Review did not describe them. That was our mistake. Nothing was meant to be hidden: the casino has a pin on the in-game map and both features are announced inside the game. But the notes were written for the previous version and we did not update them.

We have now gone through the whole app and corrected the submission:

1. The Notes for Review are rewritten and list every feature: the casino (slots, blackjack, craps, roulette, Casino Hold'em, Bagel Drop, a money wheel), the lottery, the bars and made-up substances, all user-generated content (usernames, name plaques, player-run shops), online play, ads and the app's content updates, with where to find each one.
2. The age rating is changed to 18+ (Simulated Gambling: Frequent; Alcohol, Tobacco or Drug Use or References: Frequent; Mature or Suggestive Themes: Frequent).
3. The App Store description now states the casino, the lottery and the alcohol references.
4. The App Privacy answers and the privacy policy now include the plaque text and shop data.

All gambling is simulated: it uses in-game coins that are earned by playing. There are no in-app purchases, coins cannot be bought, sold or exchanged for anything of value, and there are no real prizes.

The app loads its game content from our site, as the web version does; the notes describe everything that is live today, and we keep them, the rating and the store page true to the game.

If anything else should be described or changed, please tell us and we will do it before submitting again.

Thank you.
```

## F. Decisions

**Decided by the owner on 2026-12-13:**
- The app's automatic updates are NOT held. Every feature goes to the iPhone app as it lands; this file is
  kept true to the game instead.
- Pets, the pet shop and the farm are in the iPhone app (they were web-only for two days).

**Still open (the coordinator's advice in brackets):**
1. **The made-up substances in the iPhone app** — legal for an 18+ app when declared, as they now are.
   (Keep them; if you want the smallest possible risk, they can be switched off in the app only.)
2. **Parodies of real people** — "Mayor Marxdani", "Ben Shapirough", and the radio caller with an imitated
   voice. Apple's rule 1.1.1 allows professional political satire but not content that is "defamatory,
   discriminatory or mean-spirited". (Keep the name puns; consider giving the imitated-voice caller an
   invented character instead — that one is the likeliest to be questioned.)
3. **Watch-an-ad coins can be bet in the casino.** Not against a written rule, but it links ads to betting.
   (Leave it; mention it only if Apple asks.)
4. **New build or the same build?** (Make a fresh build — same version 2.1.0, new build number — so the copy
   of the game inside the app is today's, not the one Apple already rejected.)

## Where the facts came from

Checked against the code and the live game server on 2026-12-11 at commit `d9197d67`; pets, the pet shop and
the farm added on 2026-12-13 (`features/pets`, `features/pets/store`, `features/farm`): `ctx.adult`
(`3d/js/core/ctx.js`), `features/casino`, `features/lottery`, `features/buzz`, `features/power/plaques.js`,
`features/playershops`, `features/apps`, `features/bank`, `features/native/ads.js`, and the server's
`/plaques/config` and `/shops/config` (both answer, so plaques and player shops are live for everyone).

---

## ✍️ "Describe it" (apps written from a sentence): SWITCHED ON 2026-12-23 (`WORLD.appsAi`, `appsAiAds`)

The notes block in D has it (points 1 and 5). Still to do by hand in App Store Connect: point 2.

1. **Notes for review**: done, in the APPS WORKSHOP line and under ADS.
2. **App Privacy**: Other User Content also covers "the sentence a player types to have an in-game app written": purpose *App Functionality*,
   **not linked** to the user (no name, number or device is sent with it), **not used for tracking**. It is shared with a third party (Anthropic).
3. **Guideline 5.1.2(i)** (say so and ask before sharing with a third-party AI): the iPhone app shows a screen before the first use that names Anthropic's
   Claude, with "OK" and "Not now" (the website has no such screen: owner, 2026-12-23; `describe.js › askFirst`). Don't take the name out of the app. Nothing is sent before OK.
4. **Age rating**: nothing changes. What the writer makes stays in her own phone unless a reviewer lets it into the Grove.
5. **Ads**: the same rewarded ad as now, by her own tap, gives five more tries and never coins (`WORLD.appsAiAds`).

---

## 💻 Her computer (roadmap 93 a): where a reviewer finds "Describe it" now

Nothing of a new kind: the same mini-apps, the same notice and OK in the iPhone app. Only the place changed: the laptop on the desk in Lulu's room (into Ima's
house, the room on the right, ✋ at the desk), or the public computer in either City Hall. The notes line in D says so.

## 🕸️ KUKKER, a made-up browser (roadmap 117)

On every computer in the game: three invented sites of the game's own town (a directory of cartoon families, joke ads, the local paper). No real site, no internet, no text by other players. It leads to short cartoon scenes on a street
corner: a silly false name on a card, an agent in a fake mustache, a flower that is a microphone. Nothing shows how anything real is done, and nothing in it pays.

- **Her laptops** (ci/laptops): the player can carry a laptop, lose it and get it back, buy a parody maker's computers, and own an unlawful gadget that opens cartoon machines (a parking meter, a vending machine, a billboard) through a pipe-turning puzzle; getting caught costs in-game coins and the gadget. No real methods are shown.

## 🩺💤 Dr. Lulu and the sleeping boss (roadmap 115)

Nothing of a new kind. **Dr. Lulu, no license**: a comedy shop where the player reshapes cartoon faces (chin, ears, eyebrows, cheeks, hair, smile) by hand as if they were modelling clay; no medical procedure, tool or claim is shown.
**The boss won't wake up**: a comedy scene where the player moves the arms of a boss who fell asleep by himself and speaks for him in a business meeting; no substance is involved and nobody is harmed.

## 🍽️ A dinner called Seconds (roadmap 114)

One plain sentence for the notes: "A cartoon dinner-party story for adults: strangers who owe money play polite table games in a mansion, losers disappear in silly ways (a silver dome, a rolled-up carpet) and turn out to be fine; nobody is hurt, there is no violence and no betting."

## 🧳 Gone, and very happy (roadmap 113)

One plain sentence for the notes: "Somebody pays Lulu to make a person disappear; she stages a funny photo in a messy room and sends them, happily, on vacation with a new name. Nobody is hurt."

## 🥧📏 What's in the kugel? and One inch a night (roadmap 116)

Nothing of a new kind. **What's in the kugel?**: one plain sentence for the notes: "A restaurant people walk into and don't come out of turns out to have everybody who couldn't pay washing dishes in the basement; nobody is locked in, nobody is hurt, and the food is potatoes."
**One inch a night**: one plain sentence for the notes: "She sneaks into a stingy landlord's cartoon house at night and moves his furniture one inch at a time until he sells it, falls in love with it, or does it back to her."

## ☂️ Nebech Mutual, window 2 (roadmap 112)

One plain sentence for the notes: "Lulu can buy cartoon insurance with game coins for her car, home and ship, and argue a claim by finding the right line in the small print; no real money or real insurance is involved."

## 🔎 Where is everybody? (roadmap 119): one plain sentence

The neighbors in the cartoon town notice that some grown-ups have moved away without telling anyone, gossip about it with silly wrong theories, and mistake a visitor for one of them; nobody is hurt, taken or in danger, nothing is bet, and finding out where one of them went pays a small sum of game coins once.
---

## 🌊 The late Lulu (roadmap 112): one plain sentence (in the game since 2026-12-25)

- **The late Lulu**: a comedy caper in which the player stages her own disappearance in an obviously faked accident with nobody in it, wears a false mustache, and hears what the neighbors say. Nobody dies or is hurt,
  there is no self-harm in it or hinted at, and her family knows at once that she is fine.

## 🚀 SCHLEP-X (roadmap 121): nothing of a new kind; one plain sentence (on since 2026-12-26)

The notes already describe a made-up company, coins that are only earned in play, and slapstick crime with chases, jail and court, so the 4,000 characters stay as they are. The one thing near a line of theirs ("No chat … 8 preset gestures"):
"Lulu can ride a made-up company's cartoon rocket; friends in a group who both agree may sit beside her or talk to her from the ground by picking from set lines, with nothing typed and no voice, and nobody is hurt."

Since 2026-12-27 the same rocket goes on to the moon. Players who are up there at the same time see each other's cartoon figure and username, as on the road and in town; they can wave with the preset gestures. No chat, nothing typed; a blocked player is never shown.

## 🌙 Story Mode (in the app since 2026-12-31, after 2.1.0 was approved): one plain sentence for the NEXT submission

Nothing of a new kind (no bets, nothing typed, no other players, no payments, nothing new sent to the server). But it's a whole second way to play with a button on the title, and the
rejection of 2026-12-11 was about things the notes didn't mention. So when the next version is submitted, this goes into the notes (shorten another line: they are at 4,000 characters):
"STORY MODE (second button on the title): a one-player story in chapters. Its voices, sounds and models load from lulu.boats, so it needs the internet."

## 🎙️ LATER, NOT IN THIS VERSION: voice chat between friends in a group (ci/voice)

**Nothing here goes to Apple now.** The owner, 2026-12-27: "keep it off from the app version for now until approved our initial version". Voice chat is on the
website only. In the app there is no button, no setting, no microphone request and no What's-new line (`3d/js/features/voice/gate.js`; test `voiceapp`), so the
app's answers, privacy label and notes for review stay exactly as they are: the app has no voice chat and never uses the microphone.

When the owner says so, the app needs a new App Store build (golden rule 4c: `version` + `minNative` up together), and:

- **The microphone sentence** (`NSMicrophoneUsageDescription`), for example: "Lulu's Road Trip uses the microphone so friends in your group can hear you. Only while you turn it on."
- **Checked on a real iPhone first:** that the app's web view may use the microphone at all, the sound after the microphone closes, a phone call coming in, the screen locked.
- **App Privacy:** Audio Data is only "collected" if it is kept; live voice that nobody stores probably isn't, but read Apple's current wording that day. The IP address
  that friends in a call can see, and Cloudflare as the helper server, belong in the privacy page (they are there, for the website).
- **Age rating:** the question about people talking to each other / user-generated content becomes "yes" for voice.
- **Rule 1.2 (safety):** a way to report a person for what they said (today: report a NAME, silence, block, leave the group), blocking that also ends the voice (it does), and a
  contact that is answered. Reporting a voice is NOT built.
- **Notes for Review:** how two reviewers get into one group and talk; that it is only friends in a group, never strangers.
- `privacy.html`: take out "website only".
