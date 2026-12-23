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

## HAND-OVER (2026-12-23, second session) — start here
Built: steps 1–3 above (on main), then part 2: 22f00ce0 (with the coordinator) + 43601ce9 (the showrooms' ceiling + lens).

**Part 2, what was found**
- **The flat picture (`sweeproad3`)** was the FREIGHT TRAIN at the crossing, 4 of 4 recorded events: it bumps her, spins her car to face back
  down the road, the chase lens follows round to the tail: into a boxcar. Not a traffic car, so no camera knew it. `core/bigthings.js`, test
  `lensbig` (6 checks red before). The same for the tunnel's walls.
- **The camera jump (`qafriends`)**: 6 jumps of 12–14 m in 9 arrests on the old build, 0 on the new. All were at her getting INTO the friend's
  car: a glide that met a wall was CUT to its end (and declared, so the watchdog said nothing), or there was no glide. Neither build jumped at the
  let-out AFTER the arrest: if it shows there, it is still open. How it was traced: wrap `cam.snap` / `cam.blend` with a stack, log
  `ctx.cam.rig` a frame.
- **Wheels**: a borrowed ride tilted as one block: a bus's wheels 33 cm off the road on the brakes. `car.setRide`, test `wheelsroad`.
- **Looked at, nothing to change**: the steering (calculated with `car.step`, never a real pad or phone: 0.4 of the stick for 0.4 s at 65 mph = 1.9 m
  over, straight after; full stick 27°/s at 65, a 6.7 m circle at 20) · in / out of the car, sideways + upright · bus into a sedan (36 → 25 mph, no
  heart), her into a truck (36 → 12, one heart) · rain + snow (65 → 0 in 18 m, dry 15).
- **The dealers** (22f00ce0): MEDIUM Tushla 824 → 349, Mazelati 836 → 391; LOW 296 / 292. The target (300 / 200) is missed: the open road is 261 on
  LOW by itself. What's left there is the road and her own car (`onedraw`, waiting for the owner).

**Learnt the hard way**
- Whoever takes the wheel in a "controls" hook works in WHEEL ANGLES and must set `ctl.fine = false`; a tug on the wheel goes in
  `ctl.pull`. Forgetting it made the self-driving pilot, drifts and the test drivers wander wide (0 → 8 hard hits by traffic in
  ~580 simulated km; 0 again with the old steering). Checked in `roadfeel`.
- `ctx.enabled("law")` is false inside a town (TOWN_OFF): ask `ctx.enabledBase` for "is the feature on at all".
- `ctx.landmarks.busy(s0, s1)`: ask it before placing anything big on the lap by the clock.

**Open, heaviest first**
1. The lap by day + night: DONE. Over 20 s with nothing standing there, both times: 12 100–13 600 (52 s), 14 300–15 600 (45 s), 9 600–10 400 (28 s): each
   has its place now (`landmarks/quiet.js`). Still empty: 11 200–11 900 (24 s).
2. (Parking + the 6 cm dip into the seat: looked at, both fine; the attendant's words no longer run off an upright phone.)
3. `qafriends` "beside the host (≤ 30 m)": 55 m once, 19 m on the re-run.
4. Play a whole robbery → chase → cell → court → street by thumb; step 3 only did the end of it.
5. Never played: stealing a car, a real phone, a real controller. The sound was never listened to (engine voices, the tunnel's echo): numbers only.
6. Online the shared cars can't move over for her horn beyond a flinch.

## Decided
- Only a PERSON's steering uses the new curve (`ctl.fine`); bots, scenes and autopilots keep the old wheel angle they're tuned to.
- Online the shared cars keep to the world's clock (they can't wait for a blinker); they show lamps + blinkers all the same.
