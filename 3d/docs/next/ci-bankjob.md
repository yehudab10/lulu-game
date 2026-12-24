# ci/bankjob: the bank job, played

The owner (2026-12-24): "as of now to rob a bank Lulu isn't seen inside the bank by the camera. What if it was more interactive with
more choices about what to do?"

## Played by hand before (2026-12-24, phone upright)

- ✋ at the vault: two random lines, then a LIST of three plans with stars and multipliers. That was the whole of the thinking.
- Then out, into the car, pull up: a closed bank door for six seconds. Lulu walks in, the door shuts, four captions play over a wall
  (the teller, the guard, the confetti: all said, none seen), a cut to the car's bonnet, ★★★.
- Nothing she saw on a visit mattered. Every job was the same job. The number of stars was picked from the list, not earned.
- The room is good (a teller, a line, a guard asleep, a round vault door that turns) and the job never used it.

## What it is now

One room, everybody in it can see, and what they are looking at is the game (`playrules.js`): teller, camera, two in line, the guard if he's up.
Dealing with somebody = giving them something else to do. The eye at the top right opens as they notice; full = somebody presses the button,
and a policeman walks in when he gets there. Never an ending from nowhere.

| | what she can do | what it changes |
|---|---|---|
| Before | founder's portrait · the vault · the guard's sleep talk: a number of the dial each; the camera; the back door | numbers marked on the dial, a silent way out |
| In as | herself · the cleaner (mop + apron, and somebody looks at her shoes) · the inspector (clipboard, wants a jacket) · round the back at night | how much people notice, what they do for her |
| The room | long question · let a customer go first · a note · balloon / mop on the camera · hum to the guard · wheel him to the wall | who is looking, who hears |
| The vault | turn the dial and listen, pull the door only while he snores, take 1, 2 or 3 bags | time, noise, speed, what people see |
| Who turns up | Ima · a school friend is the teller · another robber | one a job, never the same twice running |
| It goes wrong | talk · hide · run · give it back · blame the machine | |
| Out | front, walking or running · among the customers · back door · Shmulik at the wheel | nobody knows / one cruiser / everything |

**Money** (`rules.js`, one truth): 1 / 2 / 3 bags = the old quiet / classic / loud take; the stars come from the room. A second job soon finds a half
empty vault and a guard who is up (no more "one a run" and 20 minutes for the solo job). The sim plays the three players.

## Slices

1. One bank, alone, start to finish. 2. The other bank's own character; two players (one talks, one at the vault) on the messages there are.

## Decided

- Pulling up out front with the job on: she gets out and walks in herself. No cutscene left.
- Nobody is ever threatened. The note says rugelach. No child is in the bank. Nothing about who banks: the joke is the bank, the line, the paper.
- After hours needs the back door she found on a visit; the front stays open for ordinary business as always.
- The room camera is `interiors/filmcam.js` (any room may use it).

## Played with the stick only (2026-12-24, tests bankwalk + bankwalk2)

A whole job from the street to the drive away: about 110 to 120 s for a bot that never reads or gets lost; think 3 to 5 minutes for a person.
Every ✋ is reachable. What it found, fixed: a gentle push of the stick didn't turn the dial · with bags she was too slow to walk out of the door
· distractions were over before a slow dial was · Shmulik parked across the street behind a row of cars (now double-parked where she comes
out) · nobody told a first-timer why the eye opens (her first three jobs she says it herself). Not tried: a real person.
