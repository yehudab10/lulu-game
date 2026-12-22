// features/animals/goose.js — 🪿 MRS. GANZ (roadmap 89 ③). She comes along because she wants to (Yankel's row; a GUEST in the pets' one slot,
// no rope) and guards on principle: she sees neighbours off the sidewalk, a pickpocket, a moped, a car thief. ✋ → "Stay here and guard": she stands
// where she's put (on the hood of her parked car, by a vending machine of hers, by a shop, on the pavement) till ✋ COME, or the next real day.
// She doesn't know friend from foe: by a machine nobody touches the box, and one customer in six walks on by (route/index.js › settleAll).
// Nobody is hurt: they back off. On Shabbos she rests where she stands. Other players: at her side = the pet's bytes; left on guard = ONE note the
// room keeps (memory.js), renewed every 20 minutes while she's in town. A place in a town is kept in its nearest storefront's own frame (lap-free).
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { choose } from "../../core/dialog.js";
import { W, worldApi } from "../pets/world.js";
import { Companion } from "../pets/companion.js";
import { isRest } from "../farm/live.js";
import { voice } from "../farm/voices.js";
import { floater } from "../foot/bubbles.js";
import { carNear, herSay } from "./mind.js";
import { runAt } from "./jobs.js";
import { HZ } from "./hazards.js";
import { LS, dayNo } from "./loose.js";
import { GOOSE as T } from "./jobs-data.js";

const pickOf = a => a[Math.floor(Math.random() * a.length)], rnd = ([a, b]) => a + Math.random() * (b - a);
export const GS = { shooT: 5, hunted: null, body: null, others: new Map(), noteAt: -1e9, key: "", shoos: 0, log: [], carT: 0 };
const note = (ev, o = {}) => { GS.log.push(Object.assign({ ev }, o)); if (GS.log.length > 40) GS.log.shift(); };
const honk = (c, k = 1) => { voice("honk", c.group, k); };
const store = () => LS.store || {};
export const post = () => { const P = store().post; return P && typeof P === "object" ? P : null; };

// ── at her side ──
/** What she's thinking (index.js's W.mind asks). */
export function gooseMind(dt, her, c, p, rt) {
    if (rt) return null;
    const th = ctx.underworld && ctx.underworld.thief, sn = ctx.heist && ctx.heist.snatcher;
    // (somebody after her bag: this is what she was born for)
    if (th && GS.hunted !== th.obj && (th.phase === "approach" || th.phase === "reach" || (th.phase === "run" && th.runT > 0.7)) && Math.hypot(th.x - c.x, th.z - c.z) < T.thiefR) {
        GS.hunted = th.obj; honk(c, 1.2); note("thief", { phase: th.phase });
        return charge(() => { const q = ctx.underworld.thief; return q && ["approach", "reach", "run"].includes(q.phase) ? q : null; }, () => { const q = ctx.underworld.thief; if (!q) return; if (q.phase === "run") q.tackle("goose"); else q.foil("goose"); emit("animals:job", { job: "thief", sp: "goose" }); });
    }
    if (sn && sn.mode === "foot" && GS.hunted !== sn && (sn.phase === "warn" || sn.phase === "flee")) {
        GS.hunted = sn; honk(c, 1.2); note("moped");
        return charge(() => { const q = ctx.heist.snatcher; return q === sn && (q.phase === "warn" || q.phase === "flee") ? q : null; }, () => { ctx.heist.animalStops(T.name); emit("animals:job", { job: "thief", sp: "goose" }); });
    }
    if ((GS.shooT -= dt) <= 0) {
        GS.shooT = 1; const q = ctx.homes && ctx.homes.pedNear && !(ctx.engaged && ctx.engaged()) && ctx.homes.pedNear(c.x, c.z, T.shooR, q => q.kind === "walker" && q.type !== "dog" && q.look !== "kid");
        if (q) { GS.shooT = rnd(T.shooGap); return charge(() => ({ x: q.x, z: q.z }), () => { shoo(c, q); if (Math.random() < 0.5) setTimeout(() => herSay(pickOf(T.her), 2.4), 1500); }, 5); }
    }
    return null;
}
/** Neck out, wings out, at them; stops a step short, says it again, and strolls back as if nothing happened. */
const charge = (at, hit, v = T.speed) => runAt(at, { v, reach: 1.45, clip: "charge", kind: "charge", max: 7, onHit: c => { c.v = 0; honk(c); hit(c); return true; },
    after(dt, t, c) { c.v = 0; if (t < 1.7) { const q = at(c); if (q) c.face(q.x, q.z, dt, 8); c.animal.set("hiss"); return true; } c.animal.set("idle"); return t < 2.2; } });
function shoo(c, q) {
    GS.shoos++; note("shoo"); floater(c.group, pickOf(T.shoo), "#FFFFFF", 1.4, 1.5);
    q.flee(c.x, c.z, 3.2, 0.5); q.face(c.x, c.z, 2); q.say(pickOf(T.flee), 2.6);
    const kid = ctx.homes.pedNear(c.x, c.z, 9, k => k.look === "kid"); if (kid && Math.random() < 0.6) { kid.face(c.x, c.z, 3); kid.say(pickOf(T.kid), 2.4); }
}

// ── ✋ : stay here and guard ──
export async function gooseMenu(p, c) {
    const i = await choose(T.name, pickOf(T.menuSay), T.menu, { emoji: "🪿", portrait: false });
    if (!W.comp || W.comp !== c || !ctx.animals.along()) return;
    if (i === 0) { worldApi.doPet(p); honk(c, 0.7); }
    else if (i === 1) guard();
    else if (i === 2) { const n = T.name; herSay(`Home, ${n}. Please.`); ctx.animals.home(true); }
}
const stores = () => (ctx.town && ctx.town.active && ctx.town.stores) || [];
function frameNear(x, z) { let b = null, bd = 1e9; for (const s of stores()) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; b = s; } } return b; }
const toFrame = (s, x, z, h) => { const dx = x - s.x, dz = z - s.z, l = Math.hypot(s.nx, s.nz) || 1, nx = s.nx / l, nz = s.nz / l; return { a: +(dx * nz - dz * nx).toFixed(2), b: +(dx * nx + dz * nz).toFixed(2), h: +(h - Math.atan2(nx, nz)).toFixed(2) }; };
const fromFrame = (s, q) => { const l = Math.hypot(s.nx, s.nz) || 1, nx = s.nx / l, nz = s.nz / l; return { x: s.x + nz * q.a + nx * q.b, z: s.z - nx * q.a + nz * q.b, h: q.h + Math.atan2(nx, nz) }; };
/** She stays here. → what she's guarding: "car" | "machine" | "shop" | "spot" | null. */
export function guard() {
    const c = W.comp, a = ctx.animals.along(); if (!c || !a || a.species !== "goose" || W.where !== "foot") return null;
    const x = c.x, z = c.z, h = c.h, town = ctx.town && ctx.town.active ? ctx.town.id : "", P = { what: "spot", id: "", town, day: dayNo(), y: 0 };
    const K = carNear(x, z, T.standR + 2.4);
    const ms = ctx.route && ctx.route.thieves && ctx.route.thieves.machines ? ctx.route.thieves.machines() : [], m = ms.map(m => ({ id: m.id, d: Math.hypot(m.x - x, m.z - z) })).sort((a, b) => a.d - b.d)[0];
    const PS = ctx.playershops, shop = PS && PS.fronts ? PS.fronts().find(f => PS.mine().some(s => s.id === f.id) && Math.hypot((f.ap || f.door).x - x, (f.ap || f.door).z - z) < T.shopR) : null;
    let at = { x, z, h };
    if (K && K.hers) { const fx = Math.sin(K.h), fz = Math.cos(K.h); P.what = "car"; P.y = K.hood; at = { x: K.x + fx * 1.35, z: K.z + fz * 1.35, h: K.h + 0.5 }; }
    else if (m && m.d < T.machineR) { ctx.route.thieves.settle(); P.what = "machine"; P.id = m.id; }
    else if (shop) { P.what = "shop"; P.id = shop.id; }
    const s = town && frameNear(x, z); if (s) Object.assign(P, { s: [s.lx, s.lz] }, toFrame(s, at.x, at.z, at.h)); else Object.assign(P, { x: at.x, z: at.z, h: at.h });
    store().post = P; store().g = null; saveSoon(); worldApi.endErrand(); ctx.pets.setGuest(null); GS.noteAt = -1e9;
    herSay(pickOf(T.post[P.what]), 3.2); emit("animals:guard", { what: P.what }); note("guard", { what: P.what });
    return P.what;
}
/** Is she guarding this? (route asks for a machine; heist's car thief is seen to below) */
export const guards = (what, id = "") => { const P = post(); return !!P && P.what === what && P.day === dayNo() && (!id || P.id === id) && ctx.animals.on; };
/** She comes along again (from where she stands). */
export function call(quiet = false) {
    const P = post(); if (!P) return false; const at = GS.body ? { x: GS.body.x, z: GS.body.z, h: GS.body.h } : null;
    leave(); ctx.animals.take(T.name, "yankel", at); if (!quiet) { honk(W.comp || { group: ctx.foot.obj }); note("call"); }
    return true;
}
const unpost = (key, n = 0) => { try { ctx.mp.unnote(key).then(r => { if (!(r && r.ok) && n < 3) setTimeout(() => unpost(key, n + 1), 15000); }).catch(() => {}); } catch (e) { /* only here */ } };
function leave() {
    const P = post(); if (P && P.what === "machine" && ctx.route && ctx.route.thieves && ctx.route.thieves.settle) ctx.route.thieves.settle();
    store().post = null; saveSoon(); if (GS.body) { GS.body.dispose(); GS.body = null; }
    if (GS.key && ctx.mp && ctx.mp.unnote) unpost(GS.key); GS.key = "";
}
const where = P => { if (P.s) { const s = stores().find(s => Math.abs(s.lx - P.s[0]) < 0.6 && Math.abs(s.lz - P.s[1]) < 0.6); return s ? fromFrame(s, P) : null; } return ctx.town && ctx.town.active && !P.town ? null : { x: P.x, z: P.z, h: P.h }; };
const body = (q, y) => { const c = new Companion({ sp: "goose", look: "white" }, {}); c.y = y || 0; c.place(q.x, q.z, q.h); ctx.scene.add(c.group); c.group.scale.setScalar(c.animal.scale); return c; };
/** One goose on guard, one frame: she looks about, turns to whoever comes, sees them off. */
function stand(c, q, y, dt, me, mine) {
    c.t = (c.t || 0) + dt; c.hT = (c.hT == null ? 3 : c.hT) - dt; const An = c.animal, d = Math.hypot(me.x - c.x, me.z - c.z);
    if (isRest()) { An.lookAt(null); An.set("sleep"); c.finish(dt); return; }
    if (c.act2 > 0) { c.act2 -= dt; if (c.foe) c.face(c.foe.x, c.foe.z, dt, 8); An.set("hiss"); if (c.act2 <= 0) c.foe = null; }
    else {
        c.h += Math.atan2(Math.sin(q.h + Math.sin(c.t * 0.35) * 0.9 - c.h), Math.cos(q.h + Math.sin(c.t * 0.35) * 0.9 - c.h)) * Math.min(1, dt * 2); An.set("idle"); An.lookAt(null);
        if (c.hT <= 0) {
            c.hT = 0.8; let p = d < 40 && ctx.homes && ctx.homes.pedNear ? ctx.homes.pedNear(c.x, c.z, T.shooR + (y ? 1 : 0), p => p.kind === "walker" && p.type !== "dog" && p.look !== "kid") : null;
            if (p) { c.foe = { x: p.x, z: p.z }; c.act2 = 1.9; c.hT = rnd(T.shooGap); honk(c); shoo(c, p); }
            else if (!mine && d < 2.6 && ctx.state === "footRun") { c.foe = { x: me.x, z: me.z }; c.act2 = 1.8; c.hT = 9; honk(c); floater(c.group, pickOf(T.others), "#FFFFFF", 1.4, 1.5); }
        }
    }
    c.finish(dt);
}
export function gooseTick(dt, live) {
    const P = live ? post() : null, me = ctx.state === "footRun" && ctx.foot && ctx.foot.pos ? ctx.foot.pos : ctx.state === "playing" && ctx.car ? ctx.car.pos : null;
    if (!me) { if (ctx.state !== "interior") clear(); return; }
    if (P && P.day !== dayNo()) { leave(); return; }                                   // (home by herself in the night)
    if (P) {
        const q = where(P), d = q ? Math.hypot(q.x - me.x, q.z - me.z) : 1e9;
        if (P.what === "car") {                                                         // (she guards the car: wherever it goes, she goes)
            if (ctx.state === "playing") { if ((GS.carT += dt) > 0.4) { GS.carT = 0; call(true); return; } } else GS.carT = 0;
            const th = ctx.heist && ctx.heist.thief; if (th && th.phase === "sneak" && th.t > 1.6 && ctx.heist.gooseGuards()) { if (GS.body) { honk(GS.body, 1.3); GS.body.act2 = 2.4; GS.body.foe = { x: th.p.obj.position.x, z: th.p.obj.position.z }; } note("carthief"); emit("animals:job", { job: "car", sp: "goose" }); }
        }
        if (d < T.near && !GS.body) GS.body = body(q, P.y); else if (GS.body && d > T.near + 25) { GS.body.dispose(); GS.body = null; }
        if (GS.body) { if (q) { GS.body.x = q.x; GS.body.z = q.z; } stand(GS.body, q || GS.body, P.y, dt, me, true); if (!P.y) HZ.list.push({ x: GS.body.x, z: GS.body.z, r: 0.35, what: "goose" }); }
        if (P.s && ctx.town && ctx.town.active && ctx.town.id === P.town && (ctx.time || 0) - GS.noteAt > 1200 && ctx.mp && ctx.mp.note && ctx.mp.memKey && ctx.mp.connected) { GS.noteAt = ctx.time || 0; try { GS.key = GS.key || ctx.mp.memKey("goose", Math.random().toString(36).slice(2, 10)); const key = GS.key; ctx.mp.note(GS.key, { gs: [P.town, P.s[0], P.s[1], P.a, P.b, P.h, P.y ? +P.y.toFixed(2) : 0] }, 30 * 60000).then(r => { if (!(r && r.ok) && GS.key === key) GS.noteAt = (ctx.time || 0) - 1185; }).catch(() => {});      // (the relay was busy with her: again in a quarter of a minute)
            } catch (e) { /* only here */ } }
    } else if (GS.body) { GS.body.dispose(); GS.body = null; }
    // the ones other players left on guard
    for (const [k, o] of GS.others) {
        const q = live && ctx.town && ctx.town.active && ctx.town.id === o.town ? where(o) : null, d = q ? Math.hypot(q.x - me.x, q.z - me.z) : 1e9;
        if (d > T.near) { if (o.body) { o.body.dispose(); o.body = null; } continue; }
        if (!o.body) { if ([...GS.others.values()].filter(x => x.body).length >= T.max) continue; o.body = body(q, o.y); }
        o.body.x = q.x; o.body.z = q.z; stand(o.body, q, o.y, dt, me, false); if (!o.y) HZ.list.push({ x: q.x, z: q.z, r: 0.35, what: "goose" }); void k;
    }
}
function clear() { if (GS.body) { GS.body.dispose(); GS.body = null; } for (const o of GS.others.values()) if (o.body) { o.body.dispose(); o.body = null; } }
on("title", clear); on("run:start", () => { clear(); GS.noteAt = -1e9; }); on("town:leave", clear);
const num = v => typeof v === "number" && Number.isFinite(v);
on("mp:note", e => {
    if (!e || typeof e.k !== "string" || !e.k.startsWith("goose:") || e.mine) return;
    const o = GS.others.get(e.k); if (o && o.body) o.body.dispose(); GS.others.delete(e.k);
    const g = e.d && e.d.gs; if (!Array.isArray(g) || g.length !== 7 || typeof g[0] !== "string" || !g.slice(1).every(num) || Math.abs(g[3]) > 90 || Math.abs(g[4]) > 60 || g[6] < 0 || g[6] > 2 || GS.others.size > 12) return;
    GS.others.set(e.k, { town: g[0].slice(0, 16), s: [g[1], g[2]], a: g[3], b: g[4], h: g[5], y: g[6], body: null });
});

// ── ✋ the goose on guard ──
const spot = {
    r: 2.5, short: "COME", first: true,
    pos() { const c = GS.body; return c && ctx.state === "footRun" && ctx.animals.on ? { x: c.x, z: c.z } : null; },
    label: () => T.come, act: () => { call(); },
};
const add = () => ctx.foot.addSpot(spot); if (ctx.foot && ctx.foot.addSpot) add(); else on("boot", add);
