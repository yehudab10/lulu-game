# ci/phone — 📱 the phone, simple (roadmap 81, the owner 2026-12-21)

> "I really want to get rid of anything unnecessary — stuff that carries no purpose … so much buttons … a cluttered ui of
> scrolling. I want simplicity." (and 2026-12-08: "i dont want to clutter the phone with unuseful features")

## 1. The audit (2026-12-21, main d359518)

How it was measured: `scripts/tests3d/phoneaudit.js` (`SMOKE3D_ONLY=phoneaudit PHONEAUDIT_PICS=<dir> PHONEAUDIT_OUT=<json>`)
opens the phone with a NEW save and a RICH one (every pinned row a feature can show forced on — 24 of them —, texts
from 14 senders, the top phone), upright 390×844 and sideways 844×390, screenshots every screen and counts.
Before pictures: `3d/docs/qa/phone-before-{new-up,rich-up,side,pins}-2026-12-21.png`.

### The numbers

| | new save | rich save |
|---|---|---|
| home icons | 7 (Friends, Map, Jobs, Messages, Contacts, Radio, Camera) — Apps is an 8th on a Kumquat 7+ | 7 + 2 notification cards |
| home scrolls? | no (upright 568 px, sideways 286 px) | no |
| 💬 Messages rows | 5 (Ima's list + a shelf of 4 tiles) | **39 rows, 691 nodes, scrolls 1,179 px upright / 1,215 px sideways** (14 threads, then a shelf of 24 tiles) |
| 🗺️ Map | 29 place rows, 1,039 nodes, **scrolls 2,713 px** upright | same |
| 💼 Jobs | 7 rows, scrolls 446 px upright / 376 sideways | same |
| 📞 Contacts | 9 rows (4 help + Ima + 4 contacts), scrolls 124 px | up to ~20 (mayor, captain, jet, driver, Zeitlin, the Fixer, 6 prison contacts…) |
| 📻 Radio | 7 stations, scrolls 207 px upright / **431 px sideways** | same |
| ✨ What's new (pin) | — | **68 buttons, scrolls 6,035 px** |
| time to open the phone | 8–10 ms | 8–10 ms |
| buttons under 44 px | 2 on every screen (‹ Back / ☰ Menu are 40 px tall) | same |

Taps to the five things that matter: **map** 2 (📱 → Map), **friends** 2, **what next** 2 (📱 → Messages → Ima's list
row is on top), **her money** 3–4 + scrolling (📱 → Messages → scroll past every thread → "Your stuff" shelf → 💳
Wallet / 📈 Stocks / 🥤 route…), **call for help** 3 (📱 → Contacts → Chaverim/Shomrim/911 → a reason).

The home screen is NOT the problem (7 icons). The clutter is **inside**: Messages is three things at once (texts, a
to-do, a drawer of 24 status tiles), the Map's list is a phone book, What's New is a magazine, and every feature
picked its own place.

### The table (every app / screen / row; "rich" = only shows for a player who has it)

Often: E every session · S sometimes · R almost never · N only as a notice. World: can she do it in the world?

| thing | owner | what for | often | world? | verdict |
|---|---|---|---|---|---|
| 👯 Friends app | friends | friends, join, invite | S | no (far away is the point) | **KEEP** (already simple: asks · friends · ➕ · ⚙️) |
| 🗺️ Map app + layers (cams / cops by model) | phone + pins + phonestore | where things are, ping a place | E | signs | **KEEP**; its list **FOLDS**: what matters now (home, her next stop, what she owns, the chips) + ONE "All places" row |
| 💼 Jobs app | phone + hustle + earn + playershops + onegame | take a side job / shift from afar | S | payphones, the shops' own doors | **KEEP**, list **FOLDS** (what she can take now first) |
| 💬 Messages app | phone/inbox | texts that need her | E | — | **KEEP — becomes the ONE inbox** (texts + notices, newest first, read+old fold away) |
| 📝 Ima's list row (top of Messages) | day | what to do next | E | Ima at home | **KEEP** (the "what next") |
| 🫳 On my screen / Put away (2nd + 3rd buttons on the list) | day + phone/onscreen | hide HUD lines | R | — | **MOVE** into the list's own page (already there) — the pin **MERGES** into ⚙️ Settings… kept as a tool row at the bottom of Mine |
| 📞 Contacts app (Chaverim · Hatzalah · Shomrim · 911 · Ima) | community | calling for help | S | the people on the street | **KEEP**; contacts list **FOLDS** (help first, then the people who need her, then "Everyone") |
| 📻 Radio app | phone + hustle | pick a station | R–S | no | **REMOVED — the owner, 2026-12-21** ("remove the radio app and have it work with the car switcher"): a 📻 switch beside the 📱 while she drives (tap = next station, the ticker says what's on; T / pad View still work; `phone/radio.js`); off the home screen by ONE line (`door.js › HOME_OFF`) |
| 📸 Camera app (hand-off to photo mode) | play | photo mode | R | — | **KEPT — the owner, 2026-12-21** ("remove the camera from the pause menu and instead keep it in the phone"): the ❚❚ "📸 Photo mode" row is GONE; the 📱 Camera is the one way in during a run (from the pause menu's 📱 it opens over the paused run and ○ comes back there); the title keeps its own row |
| 📲 Apps folder (7+) | apps | her apps + the Workshop | S | — | **KEEP** (roadmap 82's door) |
| 🗞️ Kvetch app / pin | town | gossip | — | the town's signs | **REMOVE** (dead: `visible: () => false` since ci/hud 3; the forced audit showed 11 more rows) — dead code only |
| 🎨 Paint & Pray | streets | nearest respray | R | the booths | KEEP as is (a row in Jobs only while wanted) |
| 📍 Nearby / owparty / tgmap | openworld / together | the party's own apps | party only | — | KEEP (only in a party) |
| home notification cards | phone/inbox | latest unread | N | — | **KEEP, one card max** |
| ✨ What's new (pin) | whatsnew | what changed in the game | N | ⚙️ More › What's new | **MERGE** into the inbox as ONE notice row that opens the What's-new card (not a 6,000 px page inside the phone) |
| 🙂 Someone wants a word (react) | react | a situation waiting | N | the person | **MERGE** into the inbox (a notice) |
| 🥯 group chat (reactChat) | react | town chatter | R | — | **MERGE** into the inbox as a thread (its 🔕 Mute stays inside) |
| 🗺️ Jerusalem: N of 7 | jerusalem | to-do abroad | S (abroad) | Moti, the guide | **MERGE** into the inbox (a notice while she's there) |
| 💳 Wallet | bank | money | S | the bank | **MOVE** to 🧾 **Mine** |
| 📈 Stocks | stocks | her shares | S | Gelt Street | **MOVE** to Mine |
| 🔔 Going public (ipo) | ipo | her listing | S | — | **MOVE** to Mine |
| 🥤 My route | route | her machines | S | Mottel / the spots | **MOVE** to Mine |
| 🎟️ Lotto tickets | lottery | tickets + the draw | R | the makolet | **MOVE** to Mine |
| 🐾 Pets | pets | her pets | S | at home | **MOVE** to Mine |
| ✨ Boosts (perks) | perks | timers on her boosts | R | — | **MOVE** to Mine (hidden when none) |
| ✈️ TKA / passport (abroad) | abroad | papers for a trip | R | City Hall, the airport | **MOVE** to Mine |
| 💊 In her pocket (buzz) | buzz | pills in her pocket | R | — | **MOVE** to Mine |
| 🕹️ Arcade card | arcade | credits + tickets | R | the counter | **MOVE** to Mine |
| 🪪 Driver's licence | dmv | points, status | R | the DMV | **MOVE** to Mine |
| 🧳 Suitcase | purpose | what she packed | R | at home | **MOVE** to Mine |
| 🎓 Sem year | purpose | her year | R | the sem | **MOVE** to Mine |
| 🎩 Who you are in town (power) | power | her standing | R | — | **MOVE** to Mine |
| 🤝 Who knows you (connect) | connect | people she knows | R | the people | **MOVE** to 📞 Contacts (it's people) |
| 🔐 Safes she's seen | homes | notes | R | — | **MOVE** to Mine |
| 🔦 What I've seen (secrets) | secrets | notes | R | — | **MOVE** to Mine |
| 🦹 Robbery heat | robbery | her heat / jobs | R | — | **MOVE** to Mine |
| 🚓 Report a noise (tamper) | tamper | a call | R | — | **MOVE** to 📞 Contacts (a call is a contact) |
| 🏠 My house | phone/inbox + decor | her things + sets | R | at home | **MOVE** to Mine |
| map cards (realestate homes, cars) | realestate, cars | go to her home / car | S | — | KEEP (cards on the Map) |
| job cards (earn shifts / odd jobs, playershops orders, onegame parking) | those features | shifts | S | the shops | KEEP, folded with the Jobs list |
| contacts added by ~10 features | cityhall, realestate, cars, power, highlife, fedprison, crime IA, buzz Fixer, world Family | call someone from afar | R–S | mostly | KEEP, **FOLDED** behind "Everyone" |
| ‹ Back / ☰ Menu bar | phone | back, pause | E | — | KEEP, made ≥ 44 px |
| "‹ All messages" buttons at the foot of each page | phone | back | — | — | **REMOVE** (a duplicate of ‹ Back; the back gesture / ‹ Back already does it) |

**The Mini shows less?** The Mini has every app except 📲 Apps; the 7 / Pro / Ultra add Map layers. Still makes sense —
the extra is in what the Map shows, not in more icons. Keep.

### REMOVE list
Mine to do at once (no player loses anything she can DO): the dead 🗞️ Kvetch app + pin; the "‹ All messages" /
"‹ Contacts" duplicate back buttons; empty states / one-row sections; the second home notification card.
**The owner's to decide** (a thing she can DO from the phone): 📸 Camera icon (photo mode stays in ❚❚); 📻 Radio as an
app (→ a station switch in the car). Both stay until he says.

## 2. The new shape

- **Home:** 👯 Friends · 🗺️ Map · 💬 Messages · 🔑 My stuff · 📞 Contacts · 💼 Jobs · 📻 Radio · 📸 Camera (+ 📲 Apps on a 7+).
  Mine is NEW but takes the 24-tile shelf OUT of Messages: each app has one job.
- **Messages = the inbox.** Ima's list on top (what next), then what's unread and new, newest first; read and old
  things fold behind ONE "Older (N)" row. Notices are rows like texts: one line, a tap opens the thing.
- **🔑 My stuff = what she owns and runs.** What needs her (a badge) first, then the rest; > 6 fold behind "Everything (N)".
- **Every list folds.** The phone itself folds any list of more than 6 rows into its first 5 + "Show all (N)" — the
  tidy shape is the only shape, whatever a feature renders.
- **ONE door:** `ctx.phone.add({ kind: "notice" | "owned" | "person" | "tool", id, … })`. The phone decides where it goes
  (notice → Messages, owned / tool → Mine, person → Contacts). The old `addPin` stays as an alias (a table in
  `features/phone/door.js` gives each existing pin its kind), `ctx.community.addContact` stays as the person door, so no
  feature file had to change.

## 3. What landed (2026-12-21) — slices 1–3 together

After pictures (re-shot on main's head with the SAME rich save as the before sheets, before ↔ after side by side): `3d/docs/qa/phone-after-{rich-up,rich-side,mine-contacts-whatsnew,driving-pause}-2026-12-21.png`.

| | before | after |
|---|---|---|
| rich 💬 Messages | 39 rows · 691 nodes · scrolls 1,179 px | **6 rows** (Ima's list + 4 + "Show all · 19") · 364 nodes · no scroll |
| her things | 24 tiles under the texts, 3–4 taps + scrolling | 🔑 My stuff, 2 taps, 5 rows + "Show all" |
| 🗺️ Map list | 29 rows · scrolls 2,713 px | 5 + "Show all" · scrolls 668 px (the map picture + chips) |
| 📞 Contacts (rich) | ~20 rows | help + Ima + "Show all" |
| ✨ What's new in 📱 | 68 buttons · 6,035 px | only what's NEW to her (the history stays in ⚙️ More) |
| ‹ Back / ☰ Menu | 40 px | 44 px |
| 320 px phone, either way up | home scrolled 10–30 px, icons cut | never scrolls (the clock gives way: `.tiny`) |
| time to open | 8–10 ms | 7–10 ms |

Files: `features/phone/` (door.js NEW, mine.js NEW, ui.js FOLD + tiny + the old-pin redirect, inbox.js the inbox, index.js
`ctx.phone.add` / `where`, style.js), `features/whatsnew/index.js` (the 📱 shows only unseen notes — 3 lines). No other
feature file changed: route / trade / fedprison / underworld / highlife / wallst untouched. Tests updated for the move
(rows that were in Messages now in My stuff): buzz, decor, hudaway, pets, petspics, qa26, phone, lookpass6phone,
lookpass7lp6. New: `phonesimple`, `phoneaudit`.

## 4. Left / next
1. **The owner's two calls — DONE** (2026-12-21): 📻 Radio app off the home screen → the car's 📻 switch; 📸 Photo mode
   out of ❚❚ → the 📱 Camera. Tests: `phone` (no Radio icon, the switch tunes + reaches 📴 off, Camera opens photo mode),
   `play` (no Photo mode row in ❚❚, the 📱 Camera opens it over the paused run and ○ comes back).
2. `store/RESUBMIT_18PLUS.md`: "Phone > Messages > Stocks" is now "Phone > My stuff > Stocks" (the coordinator edits it).
3. **DONE** 💼 Jobs opens ON the shifts she can take; the "why not" line + the strip of driving jobs are under them. First job
   row: 285 → 54 px from the top upright (207 → 52 sideways); the page's scroll 446 → 408 (it is the six shifts now).
4. **DONE** 🗺️ Map upright: the picture takes ≤ 40 % of the page; the list folds to 5 + "Show all". Scroll 2,713 → 611 px;
   the first place row on screen (tested in phonesimple, upright + sideways).
5. The Mini shows less: unchanged and still makes sense (the extra is in what the Map shows).
6. **DONE** 📞 Contacts that need her come first: `addContact({ need() })` (City Hall while a bill is owed; a person pin with a
   badge; a help line with a scene waiting) — tested: a bill → City Hall is the first contact.
