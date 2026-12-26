// features/yacht/pad.js — 🚁 the H on the roof, for whoever flies (features/chopper: ctx.chopper.addPad). The same place on all three ships; she
// walks to it through the gap in the glass by the wheel. Only her own ship, moored: sailing, towed or somebody else's, there is no pad.
//
//   ctx.yacht.pad = { id, town, name,
//     at()       { x, y, z, h, r } in the world: where the skids stand, the nose to the bow, r = how much flat there is · null: no pad now
//     open()     false on Shabbos / Yom Tov and in Dina's mode (at() is null then too)
//     off()      { x, y, z, h }: where she stands when she has climbed out, clear of the blades, facing the wheel
//     arrive()   puts her there (Coney Island has to be up: go there first); the captain has something to say about it. → true / false
//   }
// Everything is known without the ship being built: the berth never moves.
import { ctx, on, emit } from "../../core/ctx.js";
import { ORIGIN } from "../coney/layout.js";
import { BERTH, L, bare } from "./data.js";
import { PAD, Y } from "./decks.js";
import { B, put } from "./berth.js";
import { S, live, mine, shut, next } from "./index.js";
import { SL } from "./sail.js";
import { PP } from "./people.js";

const X = ORIGIN.x + BERTH.x, Z = ORIGIN.z + BERTH.z, OFF = { u: 38.4, v: 2.3 };
const here = () => live() && mine() && !S.towed && !SL.on && !B.away && !shut();
export const pad = {
    id: "yacht", town: "coney", get name() { return S.name ? `the ${bare(S.name)}` : "the yacht"; },
    open: here,
    at: () => (here() ? { x: X + PAD.u, y: PAD.y, z: Z + PAD.v, h: Math.PI / 2, r: PAD.r } : null),
    off: () => (here() ? { x: X + OFF.u, y: Y.fly, z: Z + OFF.v, h: -Math.PI / 2 } : null),
    arrive() {
        if (!here() || !B.ship || !B.who || B.who.kind !== "mine" || !put(OFF.u, OFF.v, Y.fly, -Math.PI / 2)) return false;
        const c = PP.list.captain && PP.list.captain.p; if (c && !S.crewGone && ctx.foot.say) ctx.foot.say(c.obj, next("landed", L.landed), 4.2);
        emit("yacht:landed", {}); return true;
    },
};
ctx.yacht.pad = pad;
on("boot", () => { if (ctx.chopper && ctx.chopper.addPad) ctx.chopper.addPad(pad); });
