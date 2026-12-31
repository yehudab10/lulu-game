// features/athome/platzdrive.js — THE GRAY CAR (season 2, chapter 4: 4.2; docs/next/home/platz.md), place "platzdrive": the town's own Midwood in the afternoon, Lulu at the wheel, Platz beside her with a notebook. By itself: storymode.html?storymode=1&try=platz
import { ctx } from "../../core/ctx.js";
import * as HUD from "../../hud.js";
import * as stage from "../fivemin/stage.js";
import * as talk from "../fivemin/talk.js";
import * as FOLK from "../fivemin/people.js";
import { lulu } from "../fivemin/neighbors.js";
import { platz, readyPlatz } from "../fivemin/platz.js";
import { platzDoes } from "../fivemin/platzacts.js";
import { readyCar } from "../fivemin/platzcar.js";
import { OnWheels } from "./graywheel.js";
/** from: [street, along, across, speed, direction] · time: a quarter past four */
export const PD = { from: ["Avenue K", 20, 1.75, 0, 1], time: 0.30 };
let N = null; export const now = () => N;
export const need = () => Promise.all([ctx.town.load("midwood"), FOLK.ready("lulu"), readyPlatz("all"), readyCar()]);
class Drive {
    constructor(W, o) {
        this.o = o; const a = ctx.atmos.debug; a.time(PD.time); a.weather("clear", 1); a.settle(); W.night = false; const D = ctx.town.debug, home = ctx.town.home, pl = ctx.town.placement("midwood", home.exitS); ctx.town.warp({ town: "midwood", exitS: home.exitS, at: { x: pl.x, z: pl.z, h: 0 }, speed: 0, quiet: true });
        const T = this.town = D.S.T; D.place(...PD.from); if (ctx.cam) ctx.cam.snap(); T.coinMesh.visible = false; for (const c of T.coins) c.taken = true; if (ctx.foot) ctx.foot.stay = true; ctx.atmos.headlights(0);
        this.L = lulu(); this.p = platz(); this.D = platzDoes(this.p); this.G = new OnWheels(this.L, this.p); this.p.holds({ book: "open", pen: "open" }); this.p.pose("carwrite", 0); this.p.feel("write"); this.t = 0;
    }
    tick(dt) { this.t += dt; const c = ctx.car, s = talk.speaking(); this.G.brakes = this.brakes; this.G.tick(dt); this.L.steer = -(c.steerVal || 0); this.L.update(dt, { sit: true, talk: s === "lulu" }); this.D.update(dt, { sit: true, talk: s === "platz" }); }
    controls(ctl) { ctl.boost = false; this.brakes = ctl.brake > 0.1 && ctx.car.vF > 0.3; }
    dispose() { this.G.free(); for (const f of [this.L, this.p]) { f.obj.removeFromParent(); if (f.own) f.own.dispose(); } if (ctx.foot) ctx.foot.stay = false; this.town.coinMesh.visible = true; ctx.car.showDriver(true); HUD.prompt(""); }
}
export const PLACES = { platzdrive: { need, make(W) { N = new Drive(W, make.o || {}); return { T: N, tick: dt => N && N.tick(dt), controls: (ctl, dt) => N && N.controls(ctl, dt), dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } }, make = { o: {} };
export const opens = (o = {}) => { make.o = o; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "platzdrive", mirel: "none" }); ctx.platzdrive = { get now() { return N; } }; }
