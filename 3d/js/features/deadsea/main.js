// features/deadsea/main.js — the pieces, plugged in (they import index.js, so index.js can't import them).
import { on } from "../../core/ctx.js";
import { ctx } from "../../core/ctx.js";
import { SWITCH } from "./data.js";
import { register as shore } from "./shore.js";
import { register as people, peopleDebug } from "./people.js";
import { register as float, FL, start, guard } from "./float.js";
import { register as eyes, E, sting, way, call } from "./eyes.js";
import { register as mud, M, boo, rinse, start as mudStart, stiff } from "./mud.js";
import { register as kiosk, open as openKiosk } from "./kiosk.js";
import * as PH from "./physics.js";
import { SEATS, S as SH, BUMPS } from "./shore.js";
import { here } from "./index.js";
on("boot", () => {
    if (!SWITCH.on) return;
    shore(); people(); float(); eyes(); mud(); kiosk();
    if (ctx.useit && ctx.useit.seats) ctx.useit.seats(() => (here() ? SEATS : []));
    if (ctx.atmos && ctx.atmos.addLamps) ctx.atmos.addLamps(() => (here() ? SH.lamps : null));
});
Object.assign(ctx.deadsea.debug, { FL, start, guard, E, sting, way, call, PH, SH, SEATS, BUMPS, M, boo, rinse, mudStart, stiff, openKiosk, people: peopleDebug });
