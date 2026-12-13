# Resubmitting 2.1.0 after Apple's "hidden features" rejection (guideline 2.5.19)

*Written 2026-12-11. The owner's choice: keep the casino in the iPhone app and declare everything.*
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

1. **Freeze what the reviewer sees.** The app downloads the newest game from the website by itself. So the
   reviewer could see something newer than these notes describe (a pet store is being built right now).
   Either ask the coordinator to hold the app's updates, or do it yourself: GitHub → Actions →
   "App updates (stable channel)" → Run workflow → action **pin** + the commit the notes were checked against.
   Lift it (action **resume**) only after Apple approves.
2. **Change the age rating answers** (step A below) so the app is 18+.
3. **Change the description and keywords** (step B) so the store page no longer reads as a family game.
4. **Update the privacy answers** (step C).

Then paste the notes (step D), send the reply (step E) and submit once.

---

## A. Age rating  (App Information → Age Rating → Edit)

Change these answers. Everything not listed stays as it is in `STORE_LISTING.md` §5.

| Question | New answer | Why |
|---|---|---|
| Simulated Gambling | **Frequent** | a casino with five games and a lottery, played for in-game coins |
| Alcohol, Tobacco, or Drug Use or References | **Frequent** | three bars, drinks with effects, three made-up substances, a habit meter, a vaping joke |
| Mature or Suggestive Themes | **Frequent** | crime, bribes, a recovery storyline, political satire |
| Medical or Treatment Information | **Infrequent** | a comedy ER and a recovery meeting — no real medical advice |
| User-Generated Content | **Yes** | usernames, name plaques (typed text), player-run shops |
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
• Resorts Whirled, a casino by the airport: slots, blackjack, craps, roulette and poker against the dealer
• The Tri-State Mazel Lottery: scratch cards and a nightly draw
• All of it is played with in-game coins only. Coins are earned in the game and can't be bought or cashed out. There are no in-app purchases
• Bars, drinks and made-up cartoon substances, each with its price to pay
• Talk radio and politicians, all parody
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
| **User Content → Other User Content** (the text on a name plaque a player sponsors; the shops a player runs: which shop, its stock and prices) | The game | App Functionality | **Yes** | No |

The privacy page (lulu.boats/privacy.html) was updated on 2026-12-11 to say the same.

## D. Notes for Review  (the version page → App Review Information → Notes)

Replace the whole old note with this.
```
Lulu's Road Trip 2.1 is a 3D open-world comedy for adults (18+). This note lists everything in the app, including what our last submission failed to describe (2.5.19). Nothing is hidden; unfinished work (a pet shop) and test tools are switched off and players cannot enable them. No login. No in-app purchases: coins are only earned in play and cannot be bought or cashed out.

GETTING AROUND
The tracking prompt appears at launch. Tap PLAY: you start on foot at home in Midwood. Stick = walk; hand button = interact. Walk to the pink car, tap GET IN, drive to the highway: exits lead to the towns and the airport (Exit 12). Phone button: Map, Friends, Messages. Pause: settings, "I'm stuck", the older 2D game.

SIMULATED GAMBLING (in-game coins; no real money or prizes)
- CASINO "Resorts Whirled": Exit 12, beside the airport car park; on Phone > Map from the start. Slots, blackjack, craps, roulette, Casino Hold'em against the dealer. A loyalty card earns in-game hotel nights.
- LOTTERY "Tri-State Mazel Lottery": machines outside each town's grocery and Midwood's gas station. Scratch cards and a nightly draw; tickets are in Phone > Messages.

ALCOHOL AND MADE-UP SUBSTANCES (cartoon)
- Bars: The Thirsty Scholar in Midwood, the hotel bar by the airport, a beach kiosk in Tel Aviv. Drinks make Lulu tipsy, then hung over.
- Invented substances: "Shvitz" energy drink (grocery shelf), a "special" brownie, "Zoom" pills from a fixer. Effects are comic and short; overuse leads to a blackout, the hospital, a habit meter and a recovery storyline. Driving tipsy can end in a traffic stop and court. A character vapes.

CRIME AND SATIRE (slapstick; no blood, no sexual content)
Car theft, burglary, a bank heist, bribes, crooked cops, chases, jail, court. Pepper spray, cartoon missiles; no real guns. Parody talk radio, protests and politicians, including spoofs of real public figures. Places include a synagogue, a yeshiva and Israel (Jerusalem, Tel Aviv; soldiers are street characters, no weapons shown).

USER-GENERATED CONTENT
- USERNAME (optional; "Later" skips it), checked on our server: profanity, slurs, sexual words, staff impersonation and contact details are refused.
- NAME PLAQUES: a wealthy player can sponsor one of 7 places (a bench, a bowling league...) and type up to 32 characters, shown on a sign to all players. Same filter; anyone can report a plaque; 3 reports replace its text.
- PLAYER SHOPS: a player can rent a shop and set prices within fixed limits; other players buy there with coins. No typed text.
- APPS WORKSHOP: on the in-game phone a player can write mini-apps in a toy language. They run only in the game, with no network or device access, and are never shared.
- No chat, voice, photos or links; 8 preset gestures only.

ONLINE PLAY
Players online share one world, labelled with usernames; they cannot touch, rob or arrest each other. Friends (both must agree) can do jobs together, share a wanted level and a cell, and pay each other's bail. Players in the casino share its roulette wheel. Tap a player (or Phone > Nearby) > Report this name; Block. Settings > Your name > Delete my online account erases it from our server (5.1.1(v)). Settings > Play online turns it all off. Dina's mode: a simple side mode with no online play, ads, gambling or substances.

ADS
Google AdMob. A full-screen ad only at a stop in play (every second knock-out; once per jail stay at most), never while driving. Optional "watch an ad for 50 coins" after a knock-out.

ALSO IN THE GAME
Homes with mortgages, a bank (accounts, parody cards, loans; in coins), shops, bowling, jobs, careers (police, nurse: a test, uniform, shifts), a DMV, a hospital, a hotel, flights.

UPDATES
The app (Capacitor + WebKit) can download newer copies of its own HTML/JavaScript (DPLA 3.3.1(B)). This is held during review, so you see exactly what is described here. Afterwards: fixes and more content of the kinds listed; anything new in kind ships as a new App Store version with new notes.
```

> The last paragraph ("UPDATES") is a promise. Only paste it if you agree to it: the app's updates are
> held while Apple reviews, and afterwards a new *kind* of thing (anything that would change a rating or
> privacy answer, a new way for players to share something, anything with betting or payments) waits for a
> new App Store version. Ordinary new content (a shop, a place, pets) can still arrive by itself.

## E. Reply to Apple  (App Store Connect → the rejection message → Reply)

```
Hello,

Thank you for the review, and you are right. Version 2.1.0 added a casino and a lottery played with in-game coins, and our Notes for Review did not describe them. That was our mistake. Nothing was meant to be hidden: the casino has a pin on the in-game map and both features are announced inside the game. But the notes were written for the previous version and we did not update them.

We have now gone through the whole app and corrected the submission:

1. The Notes for Review are rewritten and list every feature: the casino (slots, blackjack, craps, roulette, Casino Hold'em), the lottery, the bars and made-up substances, all user-generated content (usernames, name plaques, player-run shops), online play, ads and the app's content updates, with where to find each one.
2. The age rating is changed to 18+ (Simulated Gambling: Frequent; Alcohol, Tobacco or Drug Use or References: Frequent; Mature or Suggestive Themes: Frequent).
3. The App Store description now states the casino, the lottery and the alcohol references.
4. The App Privacy answers and the privacy policy now include the plaque text and shop data.

All gambling is simulated: it uses in-game coins that are earned by playing. There are no in-app purchases, coins cannot be bought, sold or exchanged for anything of value, and there are no real prizes.

The app's over-the-air content updates are held for the duration of this review, so the build you test matches the notes exactly.

If anything else should be described or changed, please tell us and we will do it before submitting again.

Thank you.
```

## F. What the owner still has to decide (the coordinator's advice in brackets)

1. **Hold the app's automatic updates during review** — needed for the notes to stay true. (Yes.)
2. **The promise in "UPDATES"** — new kinds of things only with a new App Store version. (Yes: this is the
   habit that prevents the next rejection.)
3. **The made-up substances in the iPhone app** — legal for an 18+ app when declared, as they now are.
   (Keep them; if you want the smallest possible risk, they can be switched off in the app only.)
4. **Parodies of real people** — "Mayor Marxdani", "Ben Shapirough", and the radio caller with an imitated
   voice. Apple's rule 1.1.1 allows professional political satire but not content that is "defamatory,
   discriminatory or mean-spirited". (Keep the name puns; consider giving the imitated-voice caller an
   invented character instead — that one is the likeliest to be questioned.)
5. **Watch-an-ad coins can be bet in the casino.** Not against a written rule, but it links ads to betting.
   (Leave it; mention it only if Apple asks.)
6. **New build or the same build?** A fresh build made after the updates are pinned means the app itself
   contains exactly what the notes describe. (Make a fresh build — same version 2.1.0, new build number.)

## Where the facts came from

Checked against the code and the live game server on 2026-12-11 at commit `d9197d67`: `ctx.adult`
(`3d/js/core/ctx.js`), `features/casino`, `features/lottery`, `features/buzz`, `features/power/plaques.js`,
`features/playershops`, `features/apps`, `features/bank`, `features/native/ads.js`, and the server's
`/plaques/config` and `/shops/config` (both answer, so plaques and player shops are live for everyone).
