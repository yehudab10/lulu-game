// features/subway — 🚇 THE SUBWAY IS A PLACE (roadmap 87, ci/subway; plan 3d/docs/next/ci-subway.md): the inside of the car on every ride,
// the real Midwood in its windows (step 1); stations, the fare, the characters follow.
//   data.js  the switch, every number + line · car.js  the car, its riders, its lens · window.js  the living town behind the windows
//   ride.js  the ride between Midwood's stations
import { ctx } from "../../core/ctx.js";
import { SWITCH, CAR, OUTSIDE, CROWD } from "./data.js";
import { hall, board, flip, enabled, RIDING, S3, stand, sit } from "./ride.js";
import { debug as station } from "./station.js";
import { UP } from "./platform.js";
ctx.subway = { get on() { return enabled(); }, look: flip, get riding() { return !!RIDING.now; }, debug: { hall, station, UP, SWITCH, CAR, OUTSIDE, CROWD, board, flip, RIDING, S3, stand, sit } };
