// features/animals/stray.js — 🐐 THE LOOSE ONE: now and then a goat stands on the avenue with its rope trailing, eating its own LOST poster:
// the same goat at the same shop at the same time for every player (a slot of the world clock; 0 messages). ✋ TAKE THE ROPE → it's
// the goat at her side (index.js › take). Who took it first has it: one note in the room, so it's gone from everybody's street.
import { ctx, on, emit } from "../../core/ctx.js";
import { isRest } from "../farm/live.js";
import { voice } from "../farm/voices.js";
import { floater } from "../foot/bubbles.js";
import { STRAY, GOATS, L } from "./data.js";
import * as PAPER from "./paper.js";
import { climbErrand, eatErrand, carNear, herSay, M } from "./mind.js";
import { Companion } from "../pets/companion.js";

const pickOf = a => a[Math.floor(Math.random() * a.length)];
export const ST = { comp: null, key: "", name: "", home: null, taken: new Map(), errand: null, t: 0, meh: 6, force: null, busy: false };
const h01 = (a, b) => { let h = Math.imul((a | 0) ^ 0x2545F491, 0x9E3779B1) ^ Math.imul((b | 0) + 0x6C8E9CF5, 0x85EBCA77); h ^= h >>> 15; h = Math.imul(h, 0xC2B2AE3D); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
/** The shared clock (s): the world's online, else her device's (the same rhythm alone). */
const now = () => { try { if (ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on()) return ctx.worldClock.now() / 1000; } catch (e) { /* alone */ } return Date.now() / 1000; };
/** Which goat is loose in this town right now, and by which poster (pure in the clock + the town's own walls): { key, name, i } | null. */
export function slot(T = now(), town = ctx.town && ctx.town.id, n = PAPER.posters().length) {
    if (ST.force) return ST.force; if (!STRAY.towns.includes(town) || !n) return null;
    const k = Math.floor(T / STRAY.every), tn = town.length * 31 + town.charCodeAt(0); if (T - k * STRAY.every > STRAY.live) return null;
    const names = Object.keys(GOATS);
    return { key: `goat:${town}:${k}`, name: names[Math.floor(h01(k, tn) * names.length)], i: Math.floor(h01(k, tn + 7) * n) };
}
function clear() { if (ST.errand && ST.errand.stop) ST.errand.stop(ST.comp); ST.errand = null; if (ST.comp) ST.comp.dispose(); ST.comp = null; ST.key = ""; ST.name = ""; ST.home = null; }
export function strayTick(dt) {
    const F = ctx.foot, me = ctx.state === "footRun" && F && F.active ? F.pos : ctx.state === "playing" && ctx.car ? ctx.car.pos : null;
    if (!me || !ctx.town || !ctx.town.active) { if (ST.comp && ctx.state !== "interior") clear(); return; }
    const s = slot(), a = s && PAPER.posters()[s.i], ok = s && a && !ST.taken.has(s.key) && !(isRest() && !ST.force) && !(ctx.animals.along() && ctx.animals.along().name === s.name);
    if (!ok || (ST.comp && ST.key !== s.key)) { if (ST.comp && !ST.busy) clear(); if (!ok) return; }
    const hx = a.x + a.nx * 1.7, hz = a.z + a.nz * 1.7, d = Math.hypot(hx - me.x, hz - me.z);
    if (!ST.comp) {
        if (d > STRAY.near) return;
        ST.key = s.key; ST.name = s.name; ST.home = { x: hx, z: hz };
        ST.comp = new Companion({ sp: "goat", look: GOATS[s.name].look }, {}); ST.comp.place(hx, hz, Math.atan2(a.nx, a.nz) + 1.2); ctx.scene.add(ST.comp.group); ST.comp.group.scale.setScalar(ST.comp.animal.scale);
        ST.t = 0; ST.act = 1.5; emit("animals:stray", { name: s.name }); return;
    }
    if (d > STRAY.drop) return clear();
    // what it does all day: the wall, the car, a few steps, the wall
    const c = ST.comp; ST.t += dt;
    const her = { x: me.x, z: me.z, speed: 1, h: 0 };
    if (ST.errand) { if (!ST.errand.step(dt, her, c, null)) ST.errand = null; c.finish(dt); return; }
    if (c.busy) { c.busyT -= dt; if (c.busyT <= 0) c.busy = null; c.finish(dt); return; }
    if ((ST.meh -= dt) <= 0) { ST.meh = 7 + Math.random() * 9; if (d < 30) { voice("meh", c.group); c.act("speak", 0.9); floater(c.group, pickOf(L.meh), "#FFF3D6", 1.4, 1.5); } }
    if ((ST.act -= dt) <= 0 && d < 45) {
        ST.act = 7 + Math.random() * 8;
        const p = PAPER.near(c.x, c.z, 6), K = !p || Math.random() < 0.5 ? carNear(c.x, c.z, 9) : null;
        if (K) { ST.errand = climbErrand(K, { forever: true }); setTimeout(() => { if (ST.errand) ST.errand.down = true; }, 26000); }
        else if (p) ST.errand = eatErrand({ x: p.x + p.nx, z: p.z + p.nz }, p, { onOff: () => PAPER.eat(p) });
        else { const q = Math.random() * 6.28; ST.goto = { x: ST.home.x + Math.sin(q) * 1.6, z: ST.home.z + Math.cos(q) * 1.6 }; }
    }
    if (ST.goto) { const r = c.goto(ST.goto.x, ST.goto.z, 1.3, dt, 0.2); c.animal.move(c.v); if (r < 0.3) { ST.goto = null; } }
    else { c.v = 0; c.animal.set(Math.floor(ST.t / 5) % 2 ? "eat" : "idle"); c.animal.lookAt(null); }
    c.finish(dt);
}
const spot = {
    r: 2.9, short: "ROPE", get first() { return !!(ST.comp && ST.comp.up); },      // (up on a car: the goat, not HOTWIRE)
    pos() { const c = ST.comp; return c && !ST.busy && ctx.state === "footRun" && ctx.animals.on ? { x: c.x, z: c.z } : null; },
    label() { return ST.comp ? "🐐 TAKE THE ROPE" : null; },
    act: async () => {
        const c = ST.comp, key = ST.key, name = ST.name; if (!c || ST.busy) return;
        ST.busy = true;
        try {
            let r = null; const k = ctx.mp && ctx.mp.memKey ? ctx.mp.memKey("goat", key) : "";
            if (k && ctx.mp.claim) try { r = await Promise.race([ctx.mp.claim(k, "take", { ttl: 60000 }), new Promise(q => setTimeout(() => q(null), 1200))]); } catch (e) { r = null; }
            ST.taken.set(key, 1);
            if (r && r.ok === false) { herSay(L.taken); return; }
            if (r) try { ctx.mp.note(k, { g: key }, STRAY.every * 1000); } catch (e) { /* only here */ }
            const at = { x: c.x, z: c.z, h: c.h }; if (ST.comp === c) clear();
            ctx.animals.take(name, "street", at); M.climbCd = 14; herSay(pickOf(L.take), 3);
            if (ctx.earn && ctx.earn.first) try { ctx.earn.first("animals.goat", "Your first goat on a rope"); } catch (e) { /* earn's own rules */ }
        } finally { ST.busy = false; }
    },
};
on("mp:note", e => { if (e && e.d && typeof e.d.g === "string" && e.d.g.startsWith("goat:")) { ST.taken.set(e.d.g, 1); if (ST.key === e.d.g && !ST.busy) clear(); } });
const add = () => ctx.foot.addSpot(spot); if (ctx.foot && ctx.foot.addSpot) add(); else on("boot", add);
on("run:start", clear); on("title", clear);
