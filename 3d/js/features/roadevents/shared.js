// features/roadevents — 🛣️ THE ROAD'S OWN VEHICLES ON THE SHARED HIGHWAY (ci/sharedhighway, shared everything step A).
//
// Online on the shared highway the road's moving vehicles are part of the WORLD's traffic (party/traffic.js extra kinds —
// a hash of the slot, the same car at the same lap metre on every screen, zero messages) instead of being spawned at
// random on one screen: 🚌 school buses, 🚑 ambulances (siren + lights), 🚧 steamrollers crawling along (the cars behind
// merge round them — traffic.js moverF) and 🍺 drunk drivers (a weave that's a pure function of the clock). The scheduler
// stands its own copies down online (index.js WORLD_OWN). What a vehicle asks of HER stays hers: the ambulance coming up
// behind her ("pull aside") and its +50 for clearing the way (capped: AMB_CAP an hour).
import { ctx, on, hook } from "../../core/ctx.js";
import { addScore } from "../../core/driving.js";
import { spawnPerson } from "../../core/people.js";
import { registerKind } from "../../traffic.js";
import * as H from "../../hud.js";
import { K, need, sfx, stat, findNodes, models } from "./common.js";

/** Online on the shared highway (party's world road) — the world's traffic carries the road's vehicles. */
const worldOn = () => !!(ctx.party && ctx.party.worldRoad && ctx.party.worldRoad()) && ctx.enabled("roadevents");
registerKind("roadevents_drunk", { len: 4.4, halfW: 0.9, circles: [1.3, -1.3], r: 0.95, mass: 1.2, model: "sedan", paint: false });

/** The kinds this module puts in the world's traffic (also: index.js stands their random spawns down online). */
export const WORLD_KINDS = {
    // (shares of all the lap's ~200 cars: ~4 buses, ~2 ambulances, ~2 steamrollers in the lanes going up the lap, ~3 drunks)
    roadevents_bus: { w: 0.02 },
    roadevents_ambulance: { w: 0.012 },
    roadevents_roller: { w: 0.02, v: 4.5, dir: 1 },
    roadevents_drunk: { w: 0.015, weave: { amp: 0.9, w: 1.3 } },
};
on("boot", () => {
    if (!ctx.party || !ctx.party.addTrafficKind) return;
    for (const [kind, o] of Object.entries(WORLD_KINDS)) ctx.party.addTrafficKind(kind, o.w, worldOn, o);
});

// ── per screen: what each one looks / sounds like, and what it asks of HER ──
const AMB_CAP = 5;                                  // (the +50s an hour — the ambulances are everyone's, the reward is hers)
const A = { seen: new Map(), paid: [], lights: new WeakMap(), seated: new WeakSet() };
function ambLights(c) {
    let L = A.lights.get(c.obj);
    if (!L) {
        L = [];
        c.obj.traverse(o => { if (o.isMesh && o.material && /LightRed|LightBlue/.test(o.material.name)) { o.material = o.material.clone(); L.push(o.material); } });
        A.lights.set(c.obj, L);
    }
    return L;
}
function ambulance(dt, c) {
    const car = ctx.car, key = c.data.party;
    let E = A.seen.get(key);
    if (!E) { E = { sirenT: 0, blockT: 0, honked: false, thanked: false, passed: false, t: Math.random() * 6 }; A.seen.set(key, E); }
    E.t += dt;
    const blink = Math.sin(E.t * 12) > 0;
    ambLights(c).forEach((m, i) => { m.emissiveIntensity = (i % 2 ? !blink : blink) ? 5 : 0.3; });
    const near = Math.abs(c.s - car.s) < 180;
    E.sirenT -= dt;
    if (E.sirenT <= 0 && near) { E.sirenT = 0.8; sfx.ambulance(c.obj); }
    // coming up behind HER in her lane (the shared car holds back behind her — traffic.js): ask her to pull aside, once
    if (c.dir > 0 && ctx.state === "playing" && !(ctx.foot && ctx.foot.active)) {
        const gap = car.s - c.s;
        const blocking = gap > 0 && gap < 28 && Math.abs(car.d - c.d) < 2.4;
        if (blocking) {
            E.blockT += dt;
            if (E.blockT > 1.5 && !E.honked) { E.honked = true; sfx.honk(c.obj); H.toast("🚑 Pull aside for the ambulance!", "red"); }
        } else if (E.honked && !E.thanked && gap < -2) {
            E.thanked = true;
            const now = Date.now();
            while (A.paid.length && now - A.paid[0] > 3600000) A.paid.shift();
            if (A.paid.length < AMB_CAP) { A.paid.push(now); addScore(50, "ambulance"); H.toast("🚑 Good citizen! +50", "gold"); stat("ambulancesCleared", 1); }
        }
    }
}
function seatDriver(c) {
    if (A.seated.has(c.obj)) return;
    if (!models[K("worker")]) { need(["roadevents_worker"]).catch(() => {}); return; }
    A.seated.add(c.obj);
    const drv = spawnPerson(K("worker"));
    const seat = findNodes(c.obj, "Anchor_seat")[0];
    (seat || c.obj).add(drv.obj);
    drv.obj.position.set(0, -0.36, 0);
    drv.update(0, { sit: true });
}
hook("update", dt => {
    if (!ctx.traffic || !worldOn()) return;
    for (const c of ctx.traffic.cars) {
        if (!c.data || !c.data.party) continue;
        if (c.kind === "roadevents_ambulance") ambulance(dt, c);
        else if (c.kind === "roadevents_roller") seatDriver(c);
    }
    if (A.seen.size > 40) A.seen.clear();
});
on("run:start", () => { A.seen.clear(); });

export const sharedDebug = { A, worldOn };
