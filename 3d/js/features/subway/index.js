// features/subway — 🚇 THE SUBWAY IS A PLACE (roadmap 87, ci/subway; plan 3d/docs/next/ci-subway.md): the inside of the car on every ride,
// the real Midwood in its windows (step 1); stations, the fare, the characters follow.
//   data.js  the switch, every number + line · car.js  the car, its riders, its lens · window.js  the living town behind the windows
//   ride.js  the ride between Midwood's stations · station.js the hall · platform.js Midwood's real platforms · fare.js the rules
//   far.js  the stations past Midwood (Broadway, Times Square-ish, Coney) · track.js their platforms · dress.js what stands in them
import { ctx } from "../../core/ctx.js";
import { SWITCH, CAR, OUTSIDE, CROWD } from "./data.js";
import { hall, board, flip, enabled, RIDING, S3, stand, sit } from "./ride.js";
import { debug as station } from "./station.js";
import { UP } from "./platform.js";
import { far, farAt, farHall } from "./far.js";
import { ROOM } from "./track.js";
import { DBGT } from "./things.js";
import { HERE as OLD } from "./old.js";
import { DBG as ACT, castOf, momentOf, DBGM } from "./acts.js";
import { ACTS, RARITY } from "./acts-data.js";
ctx.subway = { get on() { return enabled(); }, look: flip, far, get riding() { return !!RIDING.now; }, debug: { acts: { DBG: ACT, castOf, ACTS, RARITY, momentOf, DBGM }, things: DBGT, old: OLD, hall, farHall, farAt, TRACK: ROOM, station, UP, SWITCH, CAR, OUTSIDE, CROWD, board, flip, RIDING, S3, stand, sit } };
