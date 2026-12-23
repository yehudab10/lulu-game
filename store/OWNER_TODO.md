# What only you can do — Lulu's Road Trip 2.0 on the App Store

Everything an agent could do is done (the build setup, the update channel, the listing text, the privacy policy,
the screenshots). These are the steps that need YOU (your logins, your phone, your decisions), in order.
All the text to paste is in `STORE_LISTING.md`; the build details are in `IOS_BUILD.md`.

> **⚠️ 2026-12-11 — Apple rejected 2.1.0 ("hidden features", guideline 2.5.19): the casino was in the app but not
> in the notes for the reviewer.** Everything to paste for the resubmission (new notes, 18+ rating answers,
> description, privacy row, the reply to Apple) is in **`store/RESUBMIT_18PLUS.md`** — follow that file; it replaces
> the box below and `STORE_LISTING.md` §5b step 0 and §6.

> **🎰 From app version 2.1.0 the casino and the lottery are ON inside the iPhone app** (2026-12-06, your call).
> You submitted it with **Simulated Gambling: Infrequent** (13+): the casino is one optional place in a big game.
> If App Review pushes back, change that one answer to **Frequent** (Apple then shows 18+) and resubmit — nothing in
> the code changes. The review note to paste is in `STORE_LISTING.md` › 5b step 3.
> A 2.0.0 app already on a phone keeps working but stops getting new game updates until it is updated to 2.1.0.

> **🍻 2026-12-07 — the iPhone app now has everything the web has** (your call: "I want iOS and the web to be the same"):
> the drinks + made-up substances and the drink storylines are ON in the app. **One answer to match in App Store Connect**
> (App Information › Age Rating): **"Alcohol, Tobacco, or Drug Use or References"** — set it to Infrequent/Mild or
> Frequent/Intense (not None) before you resubmit 2.1.0, or App Review can reject the build for a rating that doesn't match.
> Changing your mind is one word in the code (`3d/js/features/buzz/data.js › SWITCH.app`), no new build.

> **🍎 2026-12-07 — Apple: "The app crashed on launch" (2.1.0).** Most likely cause: the app's wrapper was too old
> for the newest iOS (details: `IOS_BUILD.md` › "The app crashed on launch"). The fix is on main and Codemagic builds
> it by itself. What you do: **1.** wait for the new build in TestFlight (Codemagic → Builds: green; if nothing started,
> press **Start new build**). **2.** Install it from TestFlight and open it — ideally on a phone or iPad with the
> NEWEST iOS (Settings → General → Software Update). The title screen must appear and stay. **3.** App Store Connect →
> the 2.1.0 version → **Build** → remove the old build, pick the new one → **Resubmit to App Review** (nothing else
> on the page changes). If it opens on your phone but Apple still says it crashed, send an agent the crash log attached
> to Apple's message.

> **Heads-up on the age rating:** Apple dropped "12+" in 2025 (it's now 4+, 9+, 13+, 16+, 18+). Answered honestly,
> the game comes out **13+** — because of the bar / drinking jokes and the constant cartoon crashes. That's expected.

---

## First: two decisions (they change some answers you paste)

### Decision 1 — children and ads
The game is rated **13+** (Apple no longer has 12+), but younger children play it too, and the app shows Google
ads after asking permission to track. *This is not legal advice — if you're unsure, ask a lawyer who knows
children's privacy law (COPPA in the US, GDPR in Europe).* What AdMob lets you choose:

| choice | what it does | cost |
|---|---|---|
| **A. Maximum ad content rating** (G = all ages · PG = parental guidance · T = teen · MA = mature) | Google only shows ads up to that level. Set in the AdMob website: Apps → Lulu's Road Trip → Blocking controls → Content → Maximum ad content rating. No app update needed. | slightly fewer ads to choose from |
| **B. Non-personalised ads only** | ads are never based on the person's history or the advertising ID; the tracking prompt can be removed and the privacy answers become "not used for tracking" | noticeably lower ad income |
| **C. "Child-directed" tag** (US COPPA) | tells Google every player is a child: no personalised ads, only family-safe ads, and the app takes on the legal duties of an app *made for* children | the lowest ad income; only right if the game is aimed at kids |
| **D. "Under the age of consent" tag** (Europe) | like C, for European players under 16 | lower income in Europe |

**My recommendation:** do **A = PG** today (5 minutes in AdMob, no update). Keep the tracking prompt as it is (only
people who tap "Allow" get personalised ads). Don't use C/D for everyone unless you believe most players are under 13
— if you do, tell an agent: C + G is a small change that can reach the app over the air, and then the App
Privacy answers change too (an agent will tell you which).

### Decision 2 — how fast the app follows the website
| choice | what it means |
|---|---|
| **A. Every green commit** (set up now) | an app player gets the same game as the website within minutes of a change passing the automatic test — at their next launch |
| B. Once a day | an agent changes the workflow to publish once a day (say 4 am) — bad changes caught during the day never reach the app |
| C. Only when you press "promote" | nothing reaches the app until you press a button in GitHub |

**My recommendation: A** — it's what you asked for ("I can't have something working on the website and not the iOS
app"), a copy that doesn't start is rolled back automatically, and if a bad change gets through you press the brake
(GitHub → Actions → **App updates (stable channel)** → Run workflow → `pause` or `revert`; `resume` to undo).

---

## The steps

1. **Nothing to do for the update channel.** It's already running (first publish 22 Nov 2026). To check any time:
   GitHub → Actions → "App updates (stable channel)" shows a green tick after each green "Smoke test".

2. **Build in Codemagic.** codemagic.io → Lulu's Road Trip → workflow `ios-capacitor` → **Start new build** (branch
   `main`). (The **new 2.0 icon** — Lulu in her pink convertible, 2026-11-30 — is part of the app itself: it only
   shows on phones and in the App Store from a build made after that date. Nothing to upload by hand: App Store
   Connect takes the icon from the build.) What you should see and the three likely first-time errors: `IOS_BUILD.md` › *Press Start in Codemagic*.
   If it fails, copy the red step's log and paste it to an agent. (From now on Codemagic builds by itself only
   when something *native* changes; game changes go over the air.)
   **How to tell whether you need to press Start yourself:** in the app, ⚙️ More → 📱 App 2.0.0 (build N) — if it
   says *"Needs a newer app"*, the game on the server needs a newer build: press **Start new build** (then TestFlight).
   Also, after an agent says "this change needs a new app build", look at Codemagic's **Builds** list: if no new build
   started within a few minutes (or it's red), press **Start new build** yourself.

3. **TestFlight on your iPhone.** App Store Connect → TestFlight → the new build → install with the TestFlight app.
   **First thing to check: the game's title screen appears and stays — no flashing or reloading over and over**
   (an earlier TestFlight build looped at launch; that's fixed on main). Then check: the tracking prompt appears in the first seconds; your old coins and cars are there; you can drive, walk
   into a building, add a friend. Then close the app fully, open it again, play — still fine.

4. **Record the tracking-prompt video** (Apple asked for it after the July rejection): delete the app or reset
   Settings → Privacy & Security → Tracking, start the screen recording, open the app, let the prompt appear,
   tap either answer, play for a few seconds, stop the recording.

5. **App Store Connect → the app → App Information**: subtitle, categories, content rights, privacy policy URL —
   `STORE_LISTING.md` §1. **Age Rating** → Edit → answer item by item from §5 (it should come out **13+**).
   ⚠️ One answer needs your decision first (2026-11-30): **Simulated Gambling** — the street cups con lets Lulu bet 3
   coins (she always loses). Either answer "Infrequent" (still 13+ worldwide; some countries may show 18+), or ask
   an agent to remove the bet so the answer is "None" — see the note under the table in §5.

6. **App Privacy** (needs the Account Holder / Admin): answer item by item from `STORE_LISTING.md` §4, then
   **Publish**.
   ⚠️ Changed 2026-11-26 (usernames): "User ID" and "Gameplay Content" are now **linked to the user = Yes**, and in the
   Age Rating "User-Generated Content" is now **Yes** — use the updated answers in `STORE_LISTING.md` §4 and §5.

7. **Create version 2.0.0** ("+" next to iOS App → `2.0.0`): paste the promotional text, description, keywords,
   What's New, support + marketing URLs, copyright (§3). Upload the screenshots: `store/screenshots/iphone-6.9/`
   (and `iphone-6.5/` if asked) and `store/screenshots/ipad-13/`.

8. **App Review Information** (same page): untick "Sign-in required", your contact details, paste the **Notes**
   from §6, attach the tracking-prompt video from step 4.

9. **Build**: in the version page's "Build" section choose the build from step 2. If it asks about encryption:
   §7 (the app already says "exempt").

10. **Add for Review → Submit.** Typical review: 1–3 days. If Apple replies, paste their message to an agent.

11. **After approval:** release it (or let it release automatically). From then on, game changes reach players
    at their next launch — no more App Store releases unless an agent says "this one needs native code".

---

## Age rating: cartoon fighting (2026-12-22)

The game now has slapstick fighting (features/ruckus). In **App Store Connect → App Information → Age Rating → Edit**, set
**"Cartoon or Fantasy Violence"** to **Frequent**. "Realistic Violence" stays **None**. The review note already says it.

## Age rating: alcohol + parody drugs (asked for 2026-12-06)
- The game is getting drinks and made-up parody drugs (roadmap 60), behind the same 18+ switch as the casino, and
  they reach the app over the air. In **App Store Connect → App Information → Age Rating → Edit**, set
  **"Alcohol, Tobacco, or Drug Use or References"** to **Frequent/Intense** (the app is already 17+/18+ for the
  casino, so the rating itself should not move; this keeps the listing honest). Only you can do this.

## "Describe it": the phone writes an app from a sentence (your word, 2026-12-23)

**DONE 2026-12-23: connected, tried on the real server, switched on.** (Kept for the next time; the issuer URL must have NO slash at the end.) About 5 minutes, once. There is
**no key** to copy, keep or lose: the server signs in as itself, with a pass that lasts minutes. The words on the buttons are from Anthropic's guide
(read 2026-12-23); if a field is called something slightly different, go by what it asks for.

**Before you start** the coordinator tells you "the relay's address is live". Check it yourself: open
`https://lulu-shared-road.lulu-boats-1f4cdd.workers.dev/.well-known/jwks.json` and you see one short line that starts with `{"keys":[`.

1. Go to **platform.claude.com/keys/workload-identity**, signed in with the account that has your credits (you must be its admin). Press **Connect workload**.
2. **Choose your provider**: the tile **Custom OIDC**.
3. Fill in the form. Copy each value exactly, with no space or slash at the end:

   | The form asks for | Put in |
   |---|---|
   | **Issuer URL** | `https://lulu-shared-road.lulu-boats-1f4cdd.workers.dev` |
   | **JWKS source** (how it finds the public key) | **Discovery** (it is the default). If it asks for a discovery base: leave it empty |
   | Issuer **name** | `lulu-relay` |
   | Match: **Subject** (subject prefix) | `lulu-relay:appsai` |
   | Match: **Audience** | `https://api.anthropic.com` |
   | Match: claims, condition (CEL) | leave empty |
   | **Service account** name | `lulu-relay` (if it asks for a role: **developer**, never admin) |
   | **Federation rule** name | `lulu-describe-it` |
   | **Workspace** | one only: **Default** (not "all workspaces") |
   | **Scope** | **`workspace:inference`** (change it: the form starts with `workspace:developer`, which can do more than we need) |
   | **Token lifetime** | `600` seconds (what the form starts with) |

4. Press **Verify issuer**: it must say it could read the key. Then create it.
5. It now **waits 15 minutes for a first sign-in**. You can close it: nothing is lost if the time runs out, and the first app somebody describes is that sign-in.
6. Send the coordinator **two ids** (they open nothing by themselves, so a chat is fine, but don't put them in a file of this project):
   - the **rule's id**: starts with `fdrl_`, on the rule's own page;
   - your **organization id**: platform.claude.com/settings/organization, a long number with dashes.
7. Optional, a second lock: in the Console's billing / limits page set a monthly limit of **$60**. The game stops by itself at $5 a day and $60 a month.

To stop it at once, any time: the same page → the rule `lulu-describe-it` → **Archive**. If it ever doesn't work, that page's **History** tab says why.

What it costs: about a fifth to a third of a cent for one app. 1,000 apps ≈ $2 to $3.

**Ads for more** (5 more apps for one ad, 4 ads a day):
- **iPhone app: nothing to do.** It uses the ad you already have (the "+50 coins" one), shown only when she asks; it gives no coins.
- **iPhone app, optional, later** (Google tells our server itself that the ad was watched, so it can't be faked): AdMob → Apps → Lulu's Road Trip → Ad
  units → the **rewarded** one → **Server-side verification** → callback URL
  `https://lulu-shared-road.lulu-boats-1f4cdd.workers.dev/appsai/ad/ssv` → **Verify** → Save. Do it when an agent says that switch is ready to test.
- **The website** shows no ads until Google approves it. If you want them there:
  1. **AdSense**: adsense.google.com, the same Google account as AdMob, add the site **lulu.boats**. Send an agent your publisher id (`ca-pub-…`, not a
     secret); it adds the `ads.txt` file. Approval takes days to weeks.
  2. When the site is ready: search "AdSense H5 Games Ads" → **apply for access** (approval isn't guaranteed).
  3. **Europe's consent question**: AdSense → **Privacy & messaging** → European regulations → create the message for lulu.boats.
  4. **Ad content**: AdSense → Brand safety → Blocking controls: block the mature categories, as in Decision 1 above.
  Until then the website just says when the next free apps come, and nothing is broken.

## Good to know
- **Cost:** the update channel costs nothing (GitHub's free Actions + file hosting for a public repo; no other
  accounts). Codemagic builds now only run for native changes, which saves build minutes.
- **The brakes** (GitHub → Actions → "App updates (stable channel)" → Run workflow): `pause` · `revert` (back to the
  copy inside the app) · `pin` (stay on one version) · `resume` · `promote-latest`.
- **When a store update IS needed:** an agent will say so (a new plugin, ad changes, the icon, permissions). Then:
  steps 2, 3, 7 (a new version number), 9, 10.
