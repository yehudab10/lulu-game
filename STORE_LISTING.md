# App Store Connect — Lulu's Road Trip 2.0 (copy-and-paste)

Everything to paste into App Store Connect for the **2.0** update of the existing app (`boats.lulu.game`).
Character limits are checked (the counts are in brackets). The step-by-step order is in
`store/OWNER_TODO.md`; screenshots are in `store/screenshots/` (captions in `store/screenshots/CAPTIONS.md`); the
app icon is `icon-1024.png` (= `assets/icon.png`, a copy in `store/icon/app-icon-1024.png`).
_Text last checked against the game: 2026-11-30 (other players are drawn solid, 8 preset gestures, the new places)._

---

## 1. App Information  (App Store Connect → the app → App Information)

| Field | Paste |
|---|---|
| **Name** | `Lulu's Road Trip` |
| **Subtitle** (≤ 30) | `Funny open world with friends` [29] |
| **Primary category** | Games → **Simulation** (sub-category: **Adventure**) — or Games → Adventure; NOT the Kids category (ads aren't allowed there) |
| **Secondary category** | Entertainment |
| **Content Rights** | "No, it does not contain, show, or access third-party content" — the game, art, music and characters are your own (the airlines and shops are made-up parodies — Kugel Air, El Oy, Shmear Jet; the real place names — Midwood, Lakewood, JFK — are just places) |
| **Age Rating** | answer as in §5 (Simulated Gambling: **Infrequent**) → **13+**. From app 2.1.0 the casino + lottery are in the app: the owner submitted 2.1.0 with **Simulated Gambling: Infrequent** (2026-12-06: the casino is one optional place in a big game; Apple gives no definition of "frequent") → **13+**. If App Review asks for **Frequent** (→ 18+), change that one answer — nothing in the code changes (§5b) |
| **Privacy Policy URL** | `https://lulu.boats/privacy.html` |
| **Bundle ID / SKU** | already set (`boats.lulu.game`) — don't change |

## 2. Pricing and Availability
Free. All countries (or your choice).

---

## 3. Version 2.0.0  (the version page — "+ Version" → `2.0.0`)

**Promotional Text** (≤ 170, can be changed any time without review):
```
2.0 is a whole new 3D world: start at home in Midwood, drive the highway to Lakewood or the airport, walk into shops, shul and court — alone or with friends.
```
[157]

**Description** (≤ 4000):
```
Lulu's Road Trip is a funny little open world you live in. Lulu is 18, she has a pink car, a mother with a list, a little sister called Dina, and a talent for getting into trouble.

START AT HOME
Every game starts on Lulu's street in Midwood, Brooklyn. Ima is at the door with today's errands. The car is in the driveway. Where you go from there is up to you.

ONE WORLD, NO MENUS
• Drive the highway between Midwood and Lakewood — each town has its own exit
• Take Exit 12 to the airport: taxi runs from the kerb, a lost suitcase, planes overhead and Kugel Air at the check-in desk
• Park and walk: knock on doors, go into houses, shops, the pizza place, the bakery, the shul and city hall
• Go bowling at East Midwood Lanes, try on outfits at the clothing shops, take a number at City Hall
• The police precinct, the courthouse and the hospital are real buildings you can walk into
• Fill up at the gas station, wash the car, get a dent fixed
• Rest areas, side jobs, shifts, deliveries and the parking challenge all start from places in the world

CARTOON TROUBLE
• Jaywalking sprees, shopping-cart joyrides, double-parking empires and other very small crimes
• The cops notice — then it's a chase, a night in a cartoon cell and a day in court (Abba might be your lawyer)
• Speed cameras that mail you the photo, crooked meter maids, a towing racket and a garage that asks no questions
• Pick things up and use them: a frying pan, a rubber chicken, a lampshade for a hat
Everything is slapstick: no blood, nothing realistic, all played for laughs.

FRIENDS
• Other players who are online are simply there, in the same world — no lobby, no chat
• Add friends with a code or a link and join them in one tap
• Do things together: missions for friends, share a wanted level, get caught together, break out together
• Online play is safe by design: preset gestures only, no chat, made-up usernames checked by our server, report and block, strangers can't touch you. One switch turns online play off.

YOUR STUFF
• Earn coins, then buy cars at Uncle Refael's Pre-Loved Cars, the luxury showroom or the electric-car dealer
• Add horns, decorations and outfits
• Buy homes in town with a mortgage from the bank, and decorate them (watch out for the city's funny rules)
• Your coins, cars and progress from earlier versions carry over

ON THE RADIO
Six stations with original songs: wedding-band horas, smooth lounge, talk radio with call-ins, and Route 9 Country.

ALL YEAR ROUND
The town follows the real Jewish calendar: menorahs in the windows at Chanukah, a Purim parade, sukkahs going up before Sukkos, Friday stalls before Shabbos.

PLAY YOUR WAY
• Touch controls on iPhone and iPad, portrait or landscape
• Game controllers (PlayStation, Xbox, Switch) with rumble
• The classic 2D game is still inside, under More → Classic 2D

Free to play, with occasional ads (never while you drive). No email, no password: just pick a made-up name to play with friends.
```

**Keywords** (≤ 100, no spaces after commas):
```
open world,driving,car,town,friends,multiplayer,funny,family,jewish,brooklyn,lakewood,cops,3d,walk
```
[98]

**What's New in This Version** (≤ 4000):
```
Lulu's Road Trip 2.0 — the whole game rebuilt as a 3D world.

• Start at home in Midwood and go anywhere: the highway, Lakewood, the airport, rest areas
• Walk into houses, shops, the pizza place, the bowling alley, the shul, the courthouse and the hospital
• Friends: add each other and play in the same world
• Buy cars, homes and outfits; pick things up and use them
• A car radio with six stations of original songs
• Game controller support, portrait and landscape, iPad
• Your coins, cars and progress carry over
• The game now gets new things and fixes without waiting for an App Store update

The classic 2D game is still there under More → Classic 2D.
```

**Support URL:** `https://lulu.boats/support.html`
**Marketing URL:** `https://lulu.boats`
**Copyright:** `2026 [your name or company]`
**Version:** `2.0.0` (must match the build — `package.json` "version")

**Screenshots** (`store/screenshots/`): upload the **iPhone 6.9"** set (`iphone-6.9/`) — App Store Connect
scales it for smaller iPhones; also upload `iphone-6.5/` if it asks for 6.5". Upload the **iPad 13"** set
(`ipad-13/`) — required because the app runs on iPad. Portrait or landscape, both are fine (the game rotates);
use one orientation per set so the gallery looks tidy. Up to 10 per set; order = the file numbers.

---

## 4. App Privacy  (App Store Connect → App Privacy — needs the Account Holder or an Admin)

"Do you or your third-party partners collect data from this app?" → **Yes.** Then, data type by data type
(from what the code actually does — the game itself, plus the Google AdMob SDK):

| Data type | Collected by | Purposes | Linked to the user? | Used for tracking? |
|---|---|---|---|---|
| **Identifiers → Device ID** | Google AdMob (the advertising identifier — only readable if the player taps "Allow" on the tracking prompt; Google also uses app-scoped ids) | Third-Party Advertising, Analytics | No | **Yes** |
| **Usage Data → Advertising Data** (ads seen / tapped) | Google AdMob | Third-Party Advertising, Analytics | No | **Yes** |
| **Usage Data → Product Interaction** (app launches, taps on ads) | Google AdMob | Third-Party Advertising, Analytics | No | **Yes** |
| **Location → Coarse Location** (approximate, from the IP address — the game itself never asks for location) | Google AdMob | Third-Party Advertising, Analytics | No | **Yes** |
| **Diagnostics → Crash Data** | Google AdMob (its own SDK crashes) | Analytics | No | No |
| **Diagnostics → Performance Data** | Google AdMob | Third-Party Advertising, Analytics | No | No |
| **Identifiers → User ID** (a random player id the game makes on the device + the made-up USERNAME the player picks — no real name, email, phone or password) | The game (online world, friends list, friend requests, home ownership) | App Functionality | **Yes** (since 2.0's accounts, 2026-11-26: the username and friends list belong to an in-game account) | No |
| **User Content → Gameplay Content** (position in the world — passed on live, not kept —, car, preset emoji reactions, scores on leaderboards, the friends list, friend requests, blocks, name reports, the homes you own) | The game | App Functionality | **Yes** (kept under the in-game account) | No |

Everything else → **not collected**: no contact info, no real name (the username is a made-up game name, declared as User ID above), no email, no precise location, no contacts, no
photos (📸 photo mode saves only to the phone), no messages (there is no chat), no health, no financial info,
no purchases (there are no in-app purchases), no browsing or search history, no sensitive info.

> If you ever switch AdMob to non-personalised ads only (see `store/OWNER_TODO.md` › decision 1), the "Used for
> tracking" answers above can become "No" AND the tracking prompt can go — but only change these answers in the
> same release as that switch.

---

## 5. Age Rating  (App Information → Age Rating → Edit) — target **13+**

Apple's 2025 ratings are 4+, 9+, 13+, 16+, 18+ (12+ no longer exists). The game's honest answers make it
**13+** (because of the bar / alcohol references and frequent cartoon violence). Item by item:

| Question | Answer | Why |
|---|---|---|
| Parental Controls | No | — |
| Age Assurance | No | — |
| Unrestricted Web Access | **No** | the game never opens arbitrary web pages; links go to its own pages only |
| User-Generated Content | **Yes** (since 2026-11-26) | the only thing a player types is a USERNAME (3–16 letters / numbers / _), shown to other players. It is filtered on the server (rude words incl. spelled-around ones, slurs, sexual words, staff impersonation, phone numbers / social media), every player can 🚩 report a name (several reports from different accounts replace it automatically), block a player, hide other players' names, and turn friend requests or online play off. No other text, images or content |
| Messaging and Chat | **No** | no chat or messages; online players can only show 8 preset gestures with fixed captions ("Hi!", "Mazel tov!"…) |
| Social Media | No | — |
| Shared Location | **No** | the game never uses the device's location; other players see only where your car is in the game |
| Advertising | **Yes** | Google AdMob interstitial + opt-in rewarded ads |
| Cartoon or Fantasy Violence | **Frequent** | car crashes, chases, knock-outs, pepper spray, cartoon "missiles", stun nets, bumping — slapstick, no blood |
| Realistic Violence | None | nothing realistic |
| Prolonged Graphic or Sadistic Realistic Violence | None | — |
| Guns or Other Weapons | **Infrequent** | water pistols, a banana pointed like a gun, cartoon missiles from a van (on foot they only go straight up as a firework), pepper spray, a frying pan / rolling pin bonk — no real guns are used by the player |
| Profanity or Crude Humor | **Infrequent** | mild insults and slapstick ("idiot", "shut up", bathroom-ish jokes); no swear words |
| Mature or Suggestive Themes | **Infrequent** | crime played for laughs (robbing a bingo hall's jackpot, burglary jokes, crooked cops, bribes), a bar with tipsy regulars who flirt clumsily, a wedding |
| Horror / Fear Themes | None | — |
| Medical or Treatment Information | None | the ER is a comedy scene (a joke diagnosis, a silly bill) — no real medical information. (Answering "Infrequent" instead would still give 13+.) |
| Health or Wellness Topics | No | — |
| Alcohol, Tobacco, or Drug Use or References | **Infrequent** | the bar ("The Thirsty Scholar"), drunk regulars, L'chaim toasts, a beer; no tobacco or drugs |
| Sexual Content or Nudity | None | — |
| Graphic Sexual Content and Nudity | None | — |
| Dating and Relationships | No | (that question is about dating apps) |
| Simulated Gambling | **Infrequent** ⚠️ (was "None" — see the note under this table) | the street "Find the Kugel" three-cup con (features/crime `monte.js`): Lulu can put 3 in-game coins on it, at most 3 times a real day, and always loses (it's rigged — the joke is that it's a con she can report). Nothing else: the bingo hall is a place in a cartoon robbery (no bingo is played), golden dreidels are collectibles (not spun for stakes), the precinct coffee machine "jackpot" is a joke line |
| Gambling (real money) | No | — |
| Loot Boxes | No | no paid random rewards (coins are earned in play; there are no in-app purchases) |
| Contests | None | leaderboards only, no prizes |

Calculated: **13+** (Infrequent alcohol → 13+, Frequent cartoon violence → 13+). If Apple's calculator shows
something else, keep the answers honest and accept its result — don't change answers to get a lower rating.

> ⚠️ **Simulated gambling (found 2026-11-30).** The cups con was added after this table was first written, and
> betting in-game coins on it fits Apple's definition ("betting or wagering without real money"). "Infrequent"
> keeps the worldwide rating at 13+ (Apple: infrequent simulated gambling = 13+, frequent = 18+), but Apple applies
> stricter REGIONAL ratings for simulated gambling in some countries (Australia, South Korea), so the game could
> show as 18+ there. Two honest ways out — the owner's choice: (a) answer **Infrequent** and accept the regional
> ratings; (b) take the "play" bet out of the cups table (the con stays: she can report it or be the shill), and the
> answer goes back to **None** — a small change an agent can make before the build.

> (2026-12-04: (b) happened — ci/streetshare made the cups table a no-stake gag, so the honest answer for TODAY's app
> build is **None** again. The casino below does NOT reach the app until the owner approves an 18+ build.)

### 5b. The casino and the 18+ build (roadmap 48, the owner's decision of 2026-12-04)

> ⚠️ **2026-12-11: Apple rejected the 2.1.0 submission described here** ("hidden features": the casino was not in the
> review notes). The answers to use now — **Simulated Gambling: Frequent**, **Alcohol / Tobacco / Drugs: Frequent**,
> the full notes and the reply to Apple — are in **`store/RESUBMIT_18PLUS.md`**. Step 0 below is history.

The web game (lulu.boats) now has **Resorts Whirled**, a walk-in casino by JFK (`3d/js/features/casino/`): slot
machines (and, landing one by one, blackjack, roulette, craps, a poker room) where the player bets **in-game coins**
with a real house edge and no daily cap. No real money, no in-app purchases, coins can't be bought or cashed out.

**In the iPhone app it is ON from app version 2.1.0** (the owner, 2026-12-06: "flip on the 18+ stuff for iOS as
well") — one switch, `ctx.adult` in `3d/js/core/ctx.js` (`ADULT_APP = true`), and `package.json` "version" +
"ota"."minNative" = 2.1.0 in the same commit. A 2.0.0 app (reviewed as 13+) keeps its last copy without the casino or
the lottery and shows "a new version of the app is in the App Store"; the 2.1.0 build has both. **So every 2.1.0+
build must be submitted with the 18+ answers below** — the table in §5 above is the OLD 13+ app.

**The owner's steps in App Store Connect for the 2.1.0 build (the 18+ build):**
0. **THE OWNER'S DECISION (2026-12-06):** the owner submitted 2.1.0 with **Simulated Gambling: Infrequent** (2026-12-06: the casino is one optional place in a big game; Apple gives no definition of "frequent") → **13+**. If App Review asks for **Frequent** (→ 18+), change that one answer — nothing in the code changes. Steps 1–2 below are the FALLBACK if Apple disagrees; step 3's
   review note is worth pasting either way (it tells the reviewer plainly what is there).
1. (fallback) Age Rating → **Simulated Gambling: Frequent** (casino games played for in-game currency, the core of a whole
   place) → Apple calculates **18+** (frequent simulated gambling = 18+). Everything else stays as above. Regional
   ratings may be stricter still (Australia, South Korea…) — accept them.
2. Gambling (real money): **No** · Loot Boxes: **No** · Contests: **None** — unchanged.
3. Review notes: "Simulated casino games (slots, cards, roulette, dice) played only with in-game coins earned in the
   game. Coins cannot be bought, sold or exchanged for anything real. There are no in-app purchases."
   + the lottery (`3d/js/features/lottery/`, behind the same switch: "out of order" in the 13+ app): add "…and a parody
   lottery (scratch cards and a nightly number draw) played the same way, with in-game coins only." — it doesn't change
   any answer above (it is the same Simulated Gambling).
4. DONE 2026-12-06 (the code half): `ADULT_APP = true` in `3d/js/core/ctx.js` with `package.json` "version" +
   "ota"."minNative" raised to 2.1.0 together, so older 13+ app builds keep their last copy without the casino
   (AGENTS golden rule 4c). Never flip it over the air alone.
5. Going back to 13+ later: `ADULT_APP = false` + a new build (version + minNative raised again), Simulated Gambling back
   to Infrequent (the cups con, §5).

---

## 6. App Review Information  (the version page → App Review Information)

- **Sign-in required:** No (uncheck "Sign-in required").
- **Contact:** [first name] [last name] · [phone] · [email]
- **Attachment:** the ATT screen recording (see `store/OWNER_TODO.md` step 7).
- ⚠️ **2026-12-11: do NOT paste the note below for 2.1.0** — Apple rejected 2.1.0 because this note does not mention
  the casino, the lottery, the substances or the name plaques (guideline 2.5.19). The note for 2.1.0 is in
  **`store/RESUBMIT_18PLUS.md`** › D. The one below is the 2.0.0 (13+) note, kept for the record.
- **Notes** (the 2.0.0 note — ≤ 4000 characters; this is 3938):
```
Lulu's Road Trip 2.0 is a 3D open-world comedy game built with web technology (Capacitor + WebKit). No login, email or password; online players pick a made-up username (optional — "Later" skips it). It works fully offline; online play is optional and on by default.

SEEING EVERYTHING IN 2 MINUTES
1. Launch: the App Tracking Transparency prompt appears over the loading/title screen 1-2 seconds in (either answer is fine). Then tap the big PLAY.
2. You start at home on foot (Midwood). Walk with the on-screen stick; the hand button interacts (doors, people). The pink car is in the driveway: walk up to it and tap GET IN to drive.
3. Drive onto the highway; the exits lead to the towns (Midwood, Lakewood), the airport (Exit 12, parody airlines) and rest areas. In town, park anywhere and walk into the open doors: shops, the pizza place, the bowling alley, the shul, the police precinct, the courthouse, the hospital.
4. The phone button in the corner opens Lulu's phone: Map, Jobs, Friends, Messages, the radio and the camera.
5. The pause button: settings, "I'm stuck", and under More the Classic 2D game.

ONLINE PLAY (the only user-generated content is a filtered username)
- USERNAMES: the first time the game reaches the title screen online it asks for a made-up username (three one-tap suggestions, or type one; "Don't use your real name"; "Later" skips it). No email, password or real name. Every name is checked on our server: rude words (also spelled with numbers or stretched letters), slurs, sexual words, staff impersonation ("admin", "official") and contact details are refused.
- Other players who are online appear in the same world as ordinary cars and people labelled with their username (Settings > Your name > Other players' names: Off shows a colour and a number instead). They cannot touch, push or follow you.
- The only way to communicate is a wheel of 8 preset gestures with fixed captions ("Hi!", "Follow me!", "Wait up!", a cheer, a dance, "Oy vey!", "Mazel tov!", "GG!"). No text chat, no voice, no photos or other shared content.
- REPORT / BLOCK: tap a player's car (or Phone > Nearby) > "Report this name" — hidden on your screen at once; several reports from different accounts replace the name and its owner must pick another. Friend requests: "No thanks", "Block", "Report this name". Friends > Remove or block; "Friend requests from: Everyone / Friends of friends / Nobody"; "Who can join me" can be nobody.
- Friends: add by username, with a code or link, or from Nearby — both must agree.
- ACCOUNT DELETION (5.1.1(v)): Settings > Your name > Delete my online account deletes the username, friends list, requests, blocks and reports from the server at once.
- Settings > Play online turns all online play off. It is always off in Dina's mode (a small extra for younger players).

ADS
- Google AdMob. An occasional full-screen ad only at a stop in play: after every second knock-out (once Lulu is back on her feet) and at most once during a jail stay; never while driving, during a scene or dialogue, with friends, or in Dina's mode. The game is fully paused while an ad is up.
- An optional "Watch an ad for 50 coins" button after a knock-out.
- Tracking permission is asked before ads start; "Ask App Not to Track" works normally (non-personalised ads).

UPDATES OF THE GAME CONTENT
The app contains the complete game. Like other Capacitor / web-based games it can download newer versions of its own HTML/JavaScript/models (interpreted code run by WebKit, per section 3.3.1(B) of the Developer Program License Agreement), so content fixes reach players without an App Store update. These updates only change the game itself, never add native code or capabilities, run inside the WebKit sandbox, and fall back to the bundled version if anything fails.

The game is a family comedy set in the Orthodox Jewish neighbourhoods of Brooklyn and Lakewood; all crime is cartoon slapstick played for laughs.
```

---

## 7. Export compliance
`ITSAppUsesNonExemptEncryption = NO` is in the app (Codemagic adds it), so App Store Connect shouldn't ask.
If it does: "Does your app use encryption?" → **Yes** → "Does it qualify for any of the exemptions…?" → **Yes**:
it only uses the encryption built into iOS (HTTPS / secure WebSockets and WebKit's standard Web Crypto). No
documents need uploading. (Not legal advice; this is the standard answer for a game that only uses HTTPS.)

---

## 8. TestFlight — Test Information
- **Feedback Email:** [your email]
- **Beta App Description:** `Lulu's Road Trip 2.0 — the 3D open-world version. Please report crashes, layout problems or anything confusing.`
- **What to Test:** `Start at home, drive to Lakewood, walk into a few buildings, try online with a friend (Friends → add with a code). Check your old coins and cars carried over.`
- External testers only: the Beta App Review contact (same as §6).

---

## 9. Where things live
| What | Where |
|---|---|
| Privacy policy | `privacy.html` → https://lulu.boats/privacy.html |
| Support page | `support.html` → https://lulu.boats/support.html |
| Screenshots + captions | `store/screenshots/` |
| The owner's step-by-step | `store/OWNER_TODO.md` |
| Build / Codemagic / updates / Apple's rules | `IOS_BUILD.md` |
