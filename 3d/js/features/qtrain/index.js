// features/qtrain — 🚇 THE Q TO MANHATTAN (roadmap 84, ci/qtrain; the owner, 2026-12-22: "the Q should now also go into Manhattan as
// well."): from Midwood's Avenue J over the bridge to the stairs on Broadway by Gelt Street, and home, free, every day.
//   engine.js     the ride itself, one engine for every line that leaves town (Coney Island's is features/coney/ride.js)
//   view.js       the painters the lines share · manhattan.js  this line's table, its window, its pins, ctx.qtrain
//   entrance.js   a stop's subway entrance · data.js  the switch, THE STOPS (one more = one more row), the words
import { ctx } from "../../core/ctx.js";
import "./manhattan.js";
import { ENTRANCES, entrance } from "./entrance.js";
Object.assign(ctx.qtrain.debug, { ENTRANCES, entrance, E: ENTRANCES.manhattan });
