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

## HAND-OVER (2026-12-23) — start here
Built: steps 1–3 above. Pictures: `3d/docs/qa/polish-road-*-2026-12-23.jpg` (chase-before / -after = the lens in a pursuit).

**Learnt the hard way**
- Whoever takes the wheel in a "controls" hook works in WHEEL ANGLES and must set `ctl.fine = false`; a tug on the wheel goes in
  `ctl.pull`. Forgetting it made the self-driving pilot, drifts and the test drivers wander wide (0 → 8 hard hits by traffic in
  ~580 simulated km; 0 again with the old steering). Checked in `roadfeel`.
- `ctx.enabled("law")` is false inside a town (TOWN_OFF): ask `ctx.enabledBase` for "is the feature on at all".
- `ctx.landmarks.busy(s0, s1)`: ask it before placing anything big on the lap by the clock.

**Open, heaviest first**
1. The car dealers' draws (the coordinator: a Tushla showroom at 968) — not looked at by this session.
2. `sweeproad3`'s flat picture: rare, NOT solved. Seen 3 times in 6 long drives after the steering fix (once in the 4 with the last camera
   code; main's one run was clean): the back of a truck / a van fills the picture, the lens at its usual 2.7 m, always looking back
   DOWN the road. One way to it is fixed + checked (`roadfeel`: a truck knocked sideways right in front of the lens, `TV_CLOSE`), but the
   last one came after that. The next time it fails, `qawatch` prints where her car and the vehicles near the lens stood: start there.
3. The camera jump after an arrest (above).
4. Play a whole robbery → chase → cell → court → street by thumb; step 3 only did the end of it.
5. Never played in this session: getting in / out, parking, stealing a car, the rides (bus, ice-cream truck) on the new springs,
   a real phone, a real controller. The sound was never listened to (engine voices, the tunnel's echo): numbers only.
6. Online the shared cars can't move over for her horn beyond a flinch.
7. A quiet stretch left at 9 100–10 000; a lighthouse on the coast.

## Decided
- Only a PERSON's steering uses the new curve (`ctl.fine`); bots, scenes and autopilots keep the old wheel angle they're tuned to.
- Online the shared cars keep to the world's clock (they can't wait for a blinker); they show lamps + blinkers all the same.
