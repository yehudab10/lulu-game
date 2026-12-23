# ci/polish-road — cars, the highway, the law and crime (roadmap 92)

Played 2026-12-23: the whole 16 km lap by day + night, phone sideways + upright, a crash, a chase, rain.

## What holds this part back, best first
1. **The stick did nothing past a fifth of its reach** (measured: 1.38 g at 20 % and at 100 %, at 67 mph) — steering on a phone
   was on / off. → step 1
2. **The car had no weight**: no dive, no settle; every crash made the whole car VANISH 6 times a second for 2 s. → step 1
3. **Traffic says nothing**: no brake lamps, no blinkers, cars slide sideways at one speed; nobody minds her crawling. → step 1
4. **In a chase the camera is squashed onto the back of her head** by the cruiser on her bumper. → step 1
5. **The road never changes**: 16 km of the same flat strip; nothing to look forward to, nothing you'd remember. → step 2:
   places ON the road (a tunnel, a river bridge, a railway bridge with its train, a rock cut, a wood, roadside giants)
6. Rain was only a picture. Every car (a bus, an electric one) had the same engine sound. → step 1
7. The chain robbery → arrest → jail → court → what people say after: to be played. → step 3
8. The camera jump after an arrest (`qafriends`): 9 arrests in a row green on 2026-12-23; read the glide's code. → step 3

## Step 1 — driving, traffic, the chase lens (built)
`car.js` (steerCurve, WET, SPRING, jolt), `audio.js` (gearbox, setEngineVoice / voiceFor), `traffic.js` (DRIVER, dress),
`atmos/lights.js` (trafficLamps), `core/camera.js` (OVER_MAX), test `roadfeel`.

## Step 2 — places on the highway (built): `features/landmarks/`, test `landmarks`. ARCHITECTURE › Places on the highway.
## Step 3 — what people say after court (built): `features/law/aftermath.js`, test `aftermath`.

## The camera jump after an arrest (`qafriends`) — still not caught
9 arrests in a row, green, 2026-12-23. Read: `openworld/ride.js › outCam` + `stopRide`, `core/camera.js › startBlend / applyBlend / snap`.
By reading, the let-out glides, and so does a teleport under 70 m. Two places still CUT by design while a glide runs, and
either could show as a 6–22 m step (suspects, not proven): (a) `applyBlend` ends the glide with a cut when a wall stands on the
line (declared: `cam.cutFrame`), (b) `foot/index.js` ~508, getting in: `cam.snap()` when the door shot's line is blocked. To
catch it: log `cam.cutFrame` + the caller of `snap` in the test's RIDELOG, then `QAF_ARRESTS=9` a few times.

## Next, best first
- Play a whole robbery → chase → cell → court → street on foot, by thumb, and judge the joins (step 3 only did the end of it).
- Getting out of her way: online the shared cars can't move over for her horn beyond a flinch.
- A rock cut or a covered bridge on the quiet stretch 9 100–10 000; a lighthouse on the coast.
- Rides (bus, ice-cream truck) on the new springs: look at them.

## Decided
- Only a PERSON's steering uses the new curve (`ctl.fine`); bots, scenes and autopilots keep the old wheel angle they're tuned to.
- Online the shared cars keep to the world's clock (they can't wait for a blinker); they show lamps + blinkers all the same.
