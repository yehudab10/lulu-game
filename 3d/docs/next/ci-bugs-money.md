# ci/bugs-money: bug hunter 7 of 7 (money, saves and reloads, the phone, her computers, court and prison)

Started 2026-12-25 21:01 UTC, until 2026-12-26 21:00 UTC. Fixes only.

How I look: (1) reading for holes, then playing each suspicion; (2) **the reload sweep**: while the existing test files play, the save is
copied in the middle of every new state; each copy is then opened as a real reload on a phone (390x844), PLAY is tapped, and she must be able to
walk or drive, with the same coins, no error and no broken word; (3) the phone, every row by real taps.

## Fixed
1. **A bank loan's court date was gone after a reload.** The letter said "Courtroom 2B", the docket had nothing. It is put back at boot (`bank/loans.js`).
2. **A second hearing of the same kind never came** (behind on the same loan again; an appeal filed anew after losing; the Ordinance when the
   Council couldn't be reached: the home stayed taken). A case heard once is heard again when there is something to hear (`places/courts.js`).
3. **A fine could be paid twice.** The judge took it, and the case was closed only after the captions: the app closed in those seconds
   brought her back to the cell, to be tried, fined and given a strike again. Closed at the verdict now; a jail sentence is kept the same way (`law/court.js`).
   Check for 1 to 3: `scripts/tests3d/moneyreload.js`.
4. **Rent left in the mailbox was gone** when a new tenant was found before she had been there (`realestate/rent.js`; check in `realestate`).
5. **The phone's Map with a few cars of her own:** Shops, Town and Help showed only names of towns, no place (her cars used up the five rows a
   folded list shows); a car's picture stood on a line of its own above its words.
6. **Contacts › the realtor with a home of her own:** the "Go there" buttons covered the addresses.
7. **An answer nobody saw:** a phone page that said no ("Lose the cops first!") said it behind the open phone. It's on the handset now, for every page (`hud.js › setMenuToast`).
8. **Stocks:** half the company names stood 30 px further right, and "Call Mendy" lay on his words.
9. **Tuvia's Towing** said "All your cars are home or with you" right above the car of hers in the impound (`cars/index.js`).
10. **A ship called "The Wet Mistake"** was "The The Wet Mistake" on the bills, at the broker's and on the helipad (`yacht/data.js › bare`).
11. **Notes about a house were cut in the middle of a word**, the last number of a safe's code gone with it; and the cut note never matched
    itself, so it stood there several times and pushed other clues out (`homes/safes.js › note`).
12. **My stuff › Trade** was squeezed into columns a word wide; **Pets:** the "at home" tag was a big empty blob.
   Check for 5 to 12: `phonerich`.
13. **Settings:** the rows other features add had their names in the middle and their explanations in a third column (`core/screens.js › settingRow`; check in `phonerich`).
    **What's new** ended in half a sentence. **Garage** said "You have 7 cars. to switch." on a phone.
14. **With fingers, a page whose only button is Back opened scrolled to its end** (Side Jobs, sideways). A new screen starts at its top (`hud.js › showScreen`).

## Looked at, not a bug
- "seat null" on a cinema ticket in the scrapbook: only a test's made-up visit; the cinema always gives a seat.
- Shomrim "the geese are after me" closes the phone at once when help is already on the way: the line about it is said right after.
- The reload sweep so far: 108 saves from the middle of 28 test files opened again; nobody stuck, no coin lost or doubled (one difference was my own tester paying bail).

## Open / for others

## Every feature
"reload" = went through the reload sweep; "taps" = played by hand with real taps; "read" = code only so far.

| feature | how, when | found |
|---|---|---|
| abroad | | |
| accounts | | |
| adspend | | |
| airport | | |
| alive | | |
| animals | | |
| apps | | |
| appschool | | |
| arcade | | |
| arrivals | | |
| artblock | | |
| atmos | | |
| bank | | |
| banter | | |
| bigidea | | |
| bigjobs | | |
| bigshot | | |
| bossnap | | |
| broadway | | |
| bugreport | | |
| bunker | | |
| buzz | | |
| calm | | |
| cameos | | |
| cameras | | |
| campus | | |
| carcare | | |
| cardoors | | |
| careers | | |
| cars | | |
| casino | | |
| chopper | | |
| cinema | | |
| cityhall | | |
| clothes | | |
| coach | | |
| comedy | | |
| community | | |
| computer | | |
| coney | | |
| coneypark | | |
| connect | | |
| corporate | | |
| crime | | |
| deadsea | | |
| dealers | | |
| decor | | |
| dina | | |
| dinner | | |
| dmv | | |
| drlulu | | |
| dualsense | | |
| earn | | |
| estate | | |
| evil | | |
| exits | | |
| family | | |
| farm | | |
| fedprison | | |
| feds | | |
| feel | | |
| finance | | |
| foot | | |
| fresh | | |
| friends | | |
| fuel | | |
| gala | | |
| gallery | | |
| garage | | |
| gone | | |
| goodfor | | |
| guys | | |
| hands | | |
| heist | | |
| highlife | | |
| highwaylook | | |
| homes | | |
| horizon | | |
| hotel | | |
| houseitems | | |
| hungry | | |
| hustle | | |
| ilbeach | | |
| ilhotel | | |
| ilstreet | | |
| iltrouble | | |
| impound | | |
| install | | |
| insure | | |
| interiors | | |
| ipo | | |
| jerusalem | | |
| jewels | | |
| journey | | |
| km101 | | |
| kugel | | |
| landlady | | |
| landmarks | | |
| lanes | | |
| latelulu | | |
| law | | |
| life | | |
| looktest | | |
| lottery | | |
| lulu | | |
| manhattan | | |
| market | | |
| memory | | |
| meta | | |
| misrad | | |
| missing | | |
| moves | | |
| multiplayer | | |
| native | | |
| netping | | |
| nozoom | | |
| onegame | | |
| oneinch | | |
| onpaper | | |
| openworld | | |
| outwork | | |
| parking | | |
| partners | | |
| party | | |
| perks | | |
| pets | | |
| phone | | |
| phonestore | | |
| pins | | |
| places | | |
| play | | |
| playershops | | |
| power | | |
| props | | |
| purpose | | |
| qtrain | | |
| react | | |
| realestate | | |
| regulars | | |
| rental | | |
| repairs | | |
| richcrime | | |
| rides | | |
| roadevents | | |
| roadster | | |
| robbery | | |
| roll | | |
| route | | |
| ruckus | | |
| scandal | | |
| seasons | | |
| secretary | | |
| secrets | | |
| sem | | |
| shabbos | | |
| sherut | | |
| shops | | |
| shul | | |
| soldiers | | |
| stocks | | |
| storefronts | | |
| streets | | |
| subway | | |
| tamper | | |
| telaviv | | |
| timessq | | |
| together | | |
| town | | |
| trade | | |
| underworld | | |
| unstuck | | |
| usables | | |
| useit | | |
| vanish | | |
| wallst | | |
| weave | | |
| whatsnew | | |
| works | | |
| world | | |
| wrecks | | |
| yacht | | |
| yeshiva | | |
