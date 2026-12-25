// features/space/ways: 🎟️ how she gets a seat: the job, the money, the favor, the crooked ways. Whoever has a seat for her calls ctx.space.ride.go({ way, role, … }) and hears how it ended.
import { ctx, on, emit } from "../../../core/ctx.js";
import { X } from "./stage.js";
import * as Floor from "./floor.js";
import * as Ground from "./ground.js";
import * as Train from "./training.js";
import { PLACES } from "./ways-data.js";

/** offers(at: "gate" | "control" | "hangar" | "zev" | "tower"): what the person there has for her [{ id, label, act }] · add(fn): one more offer from another feature (golden rule 13: they ask, she picks) · rank: 0 none … 5 */
export const api = { offers: () => [], add: () => () => {}, rank: 0, ticket: null };
export function init() {}

/** Every played scene by name (the pictures and the tests run them one by one). */
export const SCENES = { sweep: Floor.sweep, pane: Floor.pane, cow: Floor.cow, hoses: Ground.hoses, check: Ground.check, count: Ground.count, spin: Train.spin, soup: Train.soup, wall: Train.wall, suit: Train.suit, screw: () => Floor.sweep({ screw: true }) };
export const debug = {
    X, SCENES, PLACES, run: (id, arg) => Promise.resolve(SCENES[id](arg)),
    /** She stands on the site, on foot (tests, pictures). */
    stand(x = 0, z = 60) { const f = ctx.space.frame(10305), p = f.w(x, 0, z); if (ctx.state !== "footRun") ctx.foot.start("parked", { noIntro: true, at: { x: p.x, z: p.z } }); const F = ctx.foot.debug.F; F.pos.set(p.x, 0, p.z); F.lulu.obj.position.set(p.x, 0.02, p.z); return true; },
};
void on; void emit;
