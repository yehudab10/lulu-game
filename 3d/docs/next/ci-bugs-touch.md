# ci/bugs-touch: bug hunter 1 of 7 (phones, touch, every way out)

How it is played: a live game in a phone's size with real fingers (two at once too), every room walked into and every ✋ in it pressed, a finger that
presses anything at the wrong moment, and the game's own test stories played again with a player's interruptions put between their steps
(the app put away and back, the phone turned, the 📱 opened and shut).

## Fixed
1. A thumb on the stick or on GAS: every button that waits for a click (📱, ❚❚, a chip, an answer) was dead, because a browser makes no click of a tap that has company. The second finger's tap counts now (`input.js › bindSecondFinger`; check in `movetouch`).
2. The app put away with a thumb on the glass: she could walk on, the car could stay on the gas, a button stay down. All let go now (`input.js › letGo`; `movetouch`).
3. The dance at the bar ran on the sound's clock: with the sound asleep (a call, a phone that hasn't let the page sing yet) it never ended, and it had no way out. It counts game time then, and has ENOUGH; the darts too (`interiors/bar.js`, `perks/bar.js`).
4. The black card between two places (the hotel's elevator, the plane, the Q) had no way out if the line stalled: after 12 s a ❚❚ is there and 🆘 takes her out (`unstuck › BETWEEN`; test `unstuckbetween`).
5. Leaving a hearing in the middle of a sentence was an error in the console (`places/courts.js`).
6. The pause menu wiped the card it opened over: the app put away (or ☰) at a casino table, and the table was gone, a blackjack hand played out without her; a shop's shelf shut. The card is back after ▶ Resume (`hud.js › stashScreen`; check in `casinobj`).
7. Esc on an open card in a room opened the pause menu, though its button says Back: it is Back now; a pad's ☰ still pauses (`app.js › step`).
8. A tap that hurries somebody's words along could land on an answer that came up under the finger that moment: 0.3 s after they come up a finger doesn't answer yet (`core/dialog.js`; `movetouch`).
9. WALK / STEER was written across the stick on a phone with a home bar: under it now (`style3d.css`).

10. On the coach nobody ever whispered about a real safe: it asked homes by a name homes never had (found by hunter 3 reading; `coach › gossip`; check in `coachride`).

11. **Thrown out of her game:** Back tapped twice in a page of the pause menu (Quests, Scrapbook, Settings, Where to shop): the menu came up with "Title screen" under the finger, and the second tap took it. Right after a card comes up a tap on another button than the one just tapped doesn't count (`hud.js › cameUp`; new test `doubletap`).
    Only in the same spot (within 40 px): a quick tap somewhere else on a card that has just opened still counts.
12. **A dead phone over a frozen game:** the pause menu's 📱, then 📸 Camera, while somebody was talking to her: the camera said no, the phone had already closed itself, and its picture stayed: Back, Menu and Esc did nothing, only a reload helped. The phone is still in her hand now (`phone/ui.js › handOff`; new test `phonecamera`).
13. After the pause menu a room's name plate came up over what somebody was saying (`interiors/engine.js › signFree`; `roomuse`).
14. Fabio's salon: once in the chair there was no way out without a new style and color, and her own hair was gone for good. "Not today" (and Back) lets her out with the hair she came with (`cameos/salon.js`; `cameos`).

## Seen, not a bug / not reproduced
- Sideways, a question with five answers shows four and an arrow down: that is how the box scrolls.
- Kilometer 101, LEAVE does nothing: only when a test puts her there from a street at home (the van asks "Where to?" by `ctx.abroad.at`). A real visit always has it.
- `houseitems` "twice quickly", `bossnaptwo`: red only because the interruption fell between two quick presses / paused one of two friends. The boss's scene goes on alone after 5 s.
- `km101` "no bubble on the belt" (measured in the frames right after the phone was turned), `misradarrive` (the test holds a key the whole way; it's let go when the app is put away): the interruption, not the game.

## Every feature: played how, when, what was found
(filled from the runs; an empty row is not played yet)
