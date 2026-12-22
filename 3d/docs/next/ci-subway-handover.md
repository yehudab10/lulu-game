# 🚇 The subway is a place (`ci/subway`, roadmap 87) — hand-over

All four steps of the plan are built and ON (2026-12-22): inside the car, every station, the people, things to do. Plan `ci-subway.md` · what it is:
FEATURES.md › subway · how: ARCHITECTURE › The subway is a place. Switch `features/subway/data.js` (`?subway=0` off).
Look: `SW_SHOTS=1 [SW_UPRIGHT=1] [SW_ONLY=<regex>] [SW_DIR=…] SMOKE3D_ONLY=subwaylook | subwayfarlook | subwayactslook (SW_TALK=1) | subwaythings(far)`.
Speed: `SUBWAY_PERF=1 SW_TIER=low|medium SMOKE3D_ONLY=subwayperf`, alone on the machine.

## Decided
- The car is a room with the living town drawn behind its windows: one car, one look, one set of tools for every ride and scene.
- A train standing in the station: ✋ RIDE stays the quick way. No train there: ✋ GO IN. Past Midwood a train comes each way every 40 s on the world's
  clock; at a stop with two ways ✋ asks which, with INTO THE STATION beside them.
- Getting off past Midwood is still straight up to the street: nobody has to walk through a hall to arrive.
- 2 coins on every ride; with none she always rides and owes it. Who sees her is where people look, never a dice roll. The first sorry works, once.
- A person on the train never opens a dialog by themselves: ✋ is hers. A question open at her stop doesn't throw her off.
- No hat of her own on the platform (the plan's busking idea): coin sources from standing still were taken out of the game before.
- Nothing down here pays: two small one-time firsts (the first bag, the first station) and the usual first-visit coins.

## Good to know before building on it
- A new room of ours: its id goes in `heist/bank.js › TOWN_INTERIORS` and in `together/rooms.js › SHARED`.
- Tests: `scripts/lib/subway.js` (`gap`, `train`, `at(u)`, `far`, `farTrain`, `answer(rx)`); knobs: `station.debug.DBG` (`cop`, who looks),
  `acts.DBG.act` (who's on: an id, null = nobody), `acts.DBGM.m` (which small thing), `things.all` (busker + stick whatever the hour).
- Riders never sit or stand between the seated lens and her (`car.js › SEATS / STANDS`): a coat filled the whole picture before.
