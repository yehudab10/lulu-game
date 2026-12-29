# Words — how the game's interface talks

The owner (2026-11-22): a lot of the menu text "sounds like AI slop — too short and to the point, or a lot of word
salad… too much going on." This page is the fix. **Write every new menu, button, hint, card and toast this way.**
Write it for a ten-year-old and their parent, as if one friendly person wrote the whole game.

## What this covers, and what it doesn't

- **Interface** (follow this page): menus, buttons and their sub-lines, settings, the 📱 phone's apps (headings, empty
  states, buttons), ✋ prompts, hints and coach lines, cards you buy or decide on, results boards, system toasts.
- **Voice** (leave it alone): anything a character *says* (Lulu, Ima, Bubbe, Dina, shopkeepers, cops, the judge, DJs,
  townspeople, households), signs, storefronts and billboards, radio ads and call-ins, group-chat gossip, charge names,
  badge names, song titles, jokes. The owner likes these. Fix only real typos there.
- Not sure which one a line is? Leave it.

## The rules

1. **One idea per line.** A short whole sentence beats fragments glued with " · " or " — ".
   ✗ `you head out · send the link · they pop up right next to you` → ✓ `Send a link. They'll show up next to you.`
2. **No icon chains.** ✗ `📍 Nearby › a driver › ➕` → ✓ `Tap a driver in Nearby to add them.`
3. **Everyday words.** Don't use words the player never picked: *ghost, rider name, EVERYONE, Free Roam party, hub,
   lobby, opt in, session, cosmetic, toggle*. Say what they see: "other players", "your name", "friends".
4. **One name per thing, everywhere** (see the list below).
5. **Buttons start with a verb and say what happens:** "Play with a friend", "Join with a code", "Buy for 150 coins".
   Add a sub-line only if it answers a question the button leaves open. Most buttons don't need one.
6. **Not too clipped either.** "Seat's taken." is fine. "Asp." is not. If a label only makes sense once you know the
   game, add the two words that make it clear.
7. **Emoji: at most one per line, at the start,** and only where it helps you find the thing. Never use one in place of
   a word or as punctuation.
8. **Sentence case and normal punctuation.** ALL CAPS only where the game shouts on purpose: BUSTED, WRECKED!, MAZEL TOV,
   ▶ PLAY.
9. **Numbers one way:** "150 coins" in a sentence; "150 💰" only on a price tag, the number first (never "💰150"). On a
   ✋ line or an answer the price is the last thing after a dot: `A knish · 4 💰` (`core/labels.js` draws it as a coin + 4;
   a bare `· 4` is read as a price too, so a COUNT goes in brackets: `Tops + coats (5)`). "On" / "Off" for settings.
10. **Fewer words on screen.** If three lines explain one button, cut to one line or none. Never add a pop-up to explain.
11. **Plain, not flat.** The game is warm and silly, and its menus can smile too. Keep a joke that already reads well.
12. **American spelling,** in the characters' mouths too: neighbor, color, favor, honor, license, center, curb, tire,
    sidewalk, elevator, parking lot. (Ids, save fields and events keep the spelling they have.)
    `scripts/guard.js` stops a landing on a British one; `node scripts/american.js --fix` rewrites them.
13. **Somebody's ✋ says "Talk to …":** write the label `💬 Mordy` and the line reads "Talk to Mordy".
    **A thing's ✋ says what happens:** "Read the notice board", "Look out the window", never "The window". Goods with a price
    keep their name: `A knish · 4 💰`. (`talkrules` stops the plain ones.)
14. **The way back is ‹:** "‹ Back", "‹ Not now". Never ◀, ⬅ or ←.
15. **Read it aloud like a ten-year-old would.** If it sounds like a manual or a telegram, rewrite it.

## One name per thing

| Say | Not |
|---|---|
| **Friends** (the 👯 screen and the phone app) | party, crew, group, lobby, hub |
| **Play with a friend** (inviting) | host, Free Roam party, invite session |
| **other players** / **other drivers** (strangers online) | ghosts, riders, EVERYONE |
| **Play online** (the setting) | online mode, shared road |
| **your name** | rider name, handle |
| **Phone** (📱) · **Map** · **Messages** · **Nearby** · **Jobs** · **Radio** · **Camera** | the 📱, apps menu |
| **PLAY** (the big title button) | Cruise, Free Roam (to the player) |
| **coins** · **hearts** · **stars** | 💰 alone in a sentence |
| **Garage** · **Scrapbook** · **More** (the title's drawers) | |
| **Settings** | options, config |
| **I'm stuck** (the rescue) | unstuck |
| **City Hall** (both towns, the sign too) | Borough Hall |
| **your Map** (the app; "I put it on your Map") | the map, 📍 pinned |
| **JFK** (the airport) · **TKA** (the airline + its hotel) | the airport hotel |
| a place is called what its sign says, or by the plain word: **Glatt Mahal** / the supermarket, **Gold Star** / the office | a third name |

| **the police / the cops lost you** · **lose the cops** | the heat, shake the heat, heat's off, line of sight, laid low |
| **JUMP OUT** (of a moving car) · **bail** (only the money that gets you out of a cell) | BAIL for both |
| **hire** a lawyer · **found guilty** · **your fault / not your fault** | retain, conviction, AT FAULT, deductible |
| **get your car back** (from the impound) | the release, spring it |
| **bill** (what the bank wants every 7 days you play) · **you pay now** | statement, down payment, financed |
| **sign with me** (Bubbe, for a loan) | cosign, cosigner |
| **share** · **the buyers** · **off the board** (a shop on Gelt Street) | listing, the funds' bid, delisted, escrow |
| **a list of trades** · **the price** | the tape |
| **YOU'RE ACCUSED OF** · **strike 1 of 3** (guilty in court; the third is jail) · **a deal** (plea bargain: pay, no strike) | charge sheet, prior, conviction, counsel |
| **your cases** · **court cases waiting** (a lawyer's, a judge's) | docket |
| **1 in 4 you get caught** (the risk on a crooked choice) · **a bribe of 120** | it comes out, an envelope |
| **every day you play** | a played day |
| **you keep N of every 100** · **N times in 100** (a cut, a chance) | N on the hundred, N in a hundred, N % risk |
| **look around first** (before a robbery) · **hot money** (stolen, has to be washed) | case it, N hot |
| **the price on the car** | the sticker |
| **steal** (a car, a bus) | jack, carjack (the charge in court stays CARJACKING) |
| **called for help / called the police** | called it in |
| **bump it** · **block it in** (a car you're after) | ram, PIT, box in |
| **vote the mayor out** | recall |
| **fast** (a passport) · **standby: wait for an empty seat** | expedited |
| **block fights** (friends' families) | turf |
| **in a row** ("6 close calls in a row") | chain, bank, rack up |

## Understood after one reading (owner 2026-12-29: "just to fix the texts that are maybe too hard to understand")

- The question: does a 12-year-old who never saw this feature know after ONE reading what is meant, and what to do?
  Yes → leave it, however you'd have written it yourself. It's about understanding, not taste.
- A hint read while driving or running is ONE thing, in ≤ ~45 characters: "Hide, or switch cars".
- Say which button by its name, not as a path: "Pause and pick Cruise", never `❚❚ › Cruise`.
- A law or money word stays only if the sentence explains it ("so the bank put a LIEN on it: you can't sell until …").
- In court every step says what she's accused of, what can happen, and what each answer costs (0 coins = "free to try").
- Somebody who explains a rule or a price says it plainly first; the joke comes after. Pure jokes stay as they are.
- A ✨ note says what the thing IS and where it is, before the joke. A mystery may stay one ("People go in and don't come out"), but the
  reader has to know that it's a place they can walk into. Don't start every note with a question.

## Checklist before you push text

- Grep the tests for the old words; many tests match visible text with regexes. Update them in the same commit.
- Never change an id, a class, a data-attribute, a save field or an event while you're rewording.
- If the new line is longer, check it on a phone in portrait (`hudfit`, `ux`).
