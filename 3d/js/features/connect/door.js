// features/connect/door.js — 🚪 SOMEBODY'S AT THE DOOR (ci/polish-connect part 8): in a home of her own, one evening visitor. Three knocks and
// a voice; ✋ opens the door; they come in, look round (at what she really has there), say why they came, she answers, they go. Who and why:
// guests.js (words, pure). Not opening is an answer too: they give up after a while and remember it. Nothing pays coins.
// Solo, never Shabbos / Yom Tov, not in Dina's mode, not while she's chased, not over anybody else's words. ?guests=0 off.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { ensureModels } from "../../models.js";
import { handOver } from "../../core/handover.js";
import { dissolve } from "../../core/transition.js";
import { Kit } from "../decor/props.js";
import { current } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { holyNow } from "../storefronts/hours.js";
import { CUR } from "../realestate/house.js";
import { dayKey } from "./index.js";
import { afterFloaters } from "./talk.js";
import { DOOR, guestById, whoComes } from "./guests.js";

export const S = store("guests", { v: 1, eve: 0, day: "", came: "", g: {}, flags: {}, marks: {}, call: null });
/** Seconds: she's in → the first knock · between two rounds of knocking · they give up · their step through the room */
export const TUNE = { first: [9, 15], again: 13, wait: 48, speed: 1.5, callDays: 2, from: 7, to: 22.5 };
const G = { st: "", rt: null, who: null, force: null, log: [] };
const OFF = /[?&]guests=0\b/.test(location.search);
const pick = a => a[Math.floor(Math.random() * a.length)];
const q = (f, or = null) => { try { const v = f(); return v == null ? or : v; } catch (e) { return or; } };
const KIT = () => q(() => ctx.purpose.debug.KITCHEN);
const hour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
const live = () => !OFF && !(ctx.G && ctx.G.mode === "dina") && !(ctx.party && ctx.party.active) && !(ctx.region && ctx.region.abroad) && !holyNow();
const mine = rt => rt && rt.def && rt.def.id === "realestateHouse" && CUR.mode === "owner" && CUR.rec && rt.data && rt.data.V && !rt.data.V.tenant;
const TAX = () => q(() => ctx.cityhall.tax);

/** What the visitor's words are about (guests.js › c). */
export function facts(rt) {
    const P = q(() => ctx.realestate.debug.S.decor[CUR.rec.id], {}), call = S.call && Date.now() - S.call.at < TUNE.callDays * 86400000 ? S.call : null;
    const has = slot => !!P[slot] && P[slot] !== "none";
    return { has, any: Object.keys(P).some(has), nights: S.eve, meals: q(() => KIT().meals(), 0) | 0, owed: q(() => TAX().owed(), 0) | 0, call, role: q(() => ["nurse", "cop"].find(r => ctx.careers.has(r)), ""),
        flag: id => !!S.flags[id], marked: S.marks[CUR.rec.id] === "crayon", tale: id => q(() => ctx.talk.has(id)) };
}
on("careers:call", e => { if (e && e.what && e.what.name && e.what.place && (e.q === "well" || e.q === "bad")) { S.call = { name: e.what.name, place: e.what.place, q: e.q, role: e.role, at: Date.now() }; saveSoon(); } });

// ── the evening ──
on("interior:enter", e => {
    G.st = "";
    const rt = current();
    if (!e || e.id !== "realestateHouse" || !mine(rt)) return;
    try { hang(rt); } catch (er) { console.error("[guests] drawing", er); }
    if (!live()) return;
    if (S.day !== dayKey()) { S.day = dayKey(); S.eve++; saveSoon(); }
    const h = hour();
    if (!G.force && (S.came === dayKey() || h < TUNE.from || h > TUNE.to)) return;
    const v = G.force ? Object.assign({ c: Object.assign({ warm: 0 }, facts(rt)) }, G.force) : whoComes(S.g, S.eve, facts(rt));
    if (!v) return;
    const secs = G.force ? 0.5 : TUNE.first[0] + Math.random() * (TUNE.first[1] - TUNE.first[0]);
    Promise.all([ensureModels(v.g.need || []), rt.wait(secs)]).then(() => afterFloaters(rt, () => knock(rt, v))).catch(er => console.warn("[guests]", er));
});
on("interior:exit", () => { if (G.st === "knock" && G.who) missed(G.who); G.st = ""; G.rt = null; });
const quiet = rt => !ctx.dialogOpen && !ctx.paused && !rt.busy && !rt.mode && !rt.active && !rt.leaving;
const gone = rt => rt.disposed || current() !== rt;
function missed(v) { const r = S.g[v.g.id] || (S.g[v.g.id] = { n: 0 }); r.missed = true; r.at = S.eve; S.came = dayKey(); saveSoon(); note("missed", v); }
function note(ev, v) { G.log.push({ ev, id: v.g.id, i: v.i }); if (G.log.length > 40) G.log.shift(); }

function knock(rt, v, t0 = rt.t) {
    if (gone(rt) || !live()) return;
    if (!quiet(rt)) return void rt.wait(1.2).then(() => knock(rt, v, t0));
    if (rt.t - t0 > 90 || q(() => ctx.law.chasing, false)) return;      // (she's been busy all this time: another evening)
    const door = rt.hots.find(h => h.id === "door"); if (!door) return;
    const D = { x: door.x, z: door.z };
    G.st = "knock"; G.rt = rt; G.who = v; note("knock", v);
    const at = new THREE.Object3D(); at.position.set(D.x, 1.9, D.z); at.userData.atHead = true; rt.add(at);
    // (while they stand there the door is theirs: opening it isn't leaving)
    if (!door.guest) { const was = door.enabled; door.guest = true; door.enabled = r => G.st !== "knock" && (!was || was(r)); }
    rt.hot({ id: "guestDoor", x: D.x, z: D.z - 0.6, r: 1.9, label: `🚪 ${DOOR.open}`, enabled: () => G.st === "knock", action: r => open(r, v, D) });
    const round = n => {
        if (gone(rt) || G.st !== "knock") return;
        if (!quiet(rt)) return void rt.wait(1).then(() => round(n));
        for (let k = 0; k < 3; k++) tone(170, 0.07, "triangle", 0.2, 0, k * 0.18);
        if (n * TUNE.again >= TUNE.wait) { G.st = ""; rt.bubble(pick(DOOR.gone), at, 3.2, { hold: true }); missed(v); return; }
        const say = n === 0 || n === 2 ? v.ch.knock : "";
        rt.wait(0.7).then(() => {
            if (gone(rt) || G.st !== "knock") return;
            if (say) rt.bubble(say, at, Math.max(3.6, say.length / 17), { hold: true }); else if (n === 1) rt.bubble(pick(DOOR.hers), rt.lulu.obj, 2.6);
        });
        rt.wait(TUNE.again).then(() => round(n + 1));
    };
    round(0);
}

/** Somebody walks (a straight line: the way in is kept clear by the house). */
function walk(rt, rec, x, z) {
    return new Promise(done => {
        const o = rec.p.obj, step = () => {
            if (gone(rt)) return done();
            const dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz), s = TUNE.speed * 0.033;
            if (d <= s) { rec.pose.walk = 0; rec.faceLulu = true; rec.home.x = x; rec.home.z = z; return done(); }
            rec.pose.walk = TUNE.speed; rec.faceLulu = false;
            o.position.x += dx / d * s; o.position.z += dz / d * s; o.rotation.y = Math.atan2(dx, dz);
            rt.wait(0.03).then(step);
        };
        step();
    });
}
const word = (x, c) => (typeof x === "function" ? x(c) : x);

async function open(rt, v, D) {
    if (G.st !== "knock") return;
    G.st = "in"; S.came = dayKey(); saveSoon();
    const g = v.g, c = v.c, name = g.named ? word(g.named, c) : g.name;
    rt.lock = true;
    let kid = null, me = null;
    try {
        tone(220, 0.2, "sawtooth", 0.03, 140);
        await Promise.resolve(rt.walkTo(D.x - 1.35, D.z - 1.25, 2));
        if (gone(rt)) return;
        me = rt.person("guest", g.key, { x: D.x, z: D.z - 0.15, ry: Math.PI }, { name, colors: g.colors || null, collide: false });
        if (g.with === "chani") kid = rt.person("guestKid", "homesBaby", { x: D.x + 0.5, z: D.z - 0.1, ry: Math.PI }, { name: "Chani", collide: false, faceLulu: false });
        const op = { emoji: g.emoji, person: me };
        await Promise.all([walk(rt, me, D.x + 0.05, D.z - 1.25), kid && walk(rt, kid, D.x + 0.5, D.z - 1.75)]);
        if (gone(rt)) return;
        rt.lulu.obj.rotation.y = Math.PI / 2;      // (side by side along the front of the room: nothing of the house stands between them and the lens, either way up)
        await rt.say(name, word(v.ch.look, c), op);
        if (gone(rt)) return;
        const opts = v.ch.opts.filter(o => !o.if || q(() => o.if(c), false));
        const i = await rt.choose(name, word(v.ch.say, c), opts.map(o => word(o.a, c)), op);
        if (gone(rt)) return;
        const o = opts[i], r = S.g[g.id] || (S.g[g.id] = { n: 0 });
        r.at = S.eve; delete r.missed;
        if (o) {
            const fx = o.fx || {};
            if (fx.pay === "tax" && !pay()) await rt.say(name, o.poor, op);
            else {
                if (fx.mark && kid) await scribble(rt, kid);
                if (fx.feathers) for (let k = 0; k < 3; k++) rt.burst({ x: rt.lulu.obj.position.x, y: 1.4 + k * 0.3, z: rt.lulu.obj.position.z + 0.5 }, ["#FFFFFF", "#FFF8E1", "#F5F5F5"], 26, 2.2, 0.07);
                const th = thing(rt, fx, v);
                if (th) handOver({ from: th.hers ? rt.lulu : me.p, to: th.hers ? me.p : rt.lulu, thing: th.o, then: th.eat ? "eat" : "pocket" });
                await rt.say(name, o.r, op);
                apply(fx, r, name);
            }
            if (!g.again) r.n = v.i + 1;
            if (g.id === "call") S.call = null;
        }
        saveSoon(); note("done", v);
        emit("guests:done", { id: g.id, i: v.i, how: i });
        if (gone(rt)) return;
        rt.lock = false;
        rt.bubble(g.again || g.id === "work" ? "Good night!" : pick(DOOR.bye), me.p.obj, 2.4);
        await Promise.all([walk(rt, me, D.x, D.z - 0.1), kid && walk(rt, kid, D.x + 0.3, D.z - 0.1)]);
    } catch (e) { console.error("[guests]", e); } finally {
        rt.lock = false; G.st = "";
        if (!gone(rt)) { drop(rt, me); drop(rt, kid); tone(140, 0.12, "triangle", 0.12); }
    }
}
function drop(rt, rec) { if (!rec) return; const i = rt.people.indexOf(rec); if (i >= 0) rt.people.splice(i, 1); delete rt.byId[rec.id]; rec.p.obj.removeFromParent(); }
/** The town's tax, all of it or nothing, out of her pocket at her own door. */
function pay() {
    const T = TAX(), qt = q(() => T.quote());
    if (!T || !qt || !qt.all) return false;
    const n = T.payNow("door"); if (!n) return false;
    H.toast(`🏛️ Property tax paid −${n} 💰`, "", { key: "guests:tax", prio: 3 });
    return true;
}
/** What goes from hand to hand while they answer: what they brought, or what she cooked. */
function thing(rt, fx, v) {
    const what = fx.meal ? "supper" : fx.give === "fed" ? v.ch.brings || "cake" : fx.hand || "";
    if (!what) return null;
    const k = new Kit();
    k.cyl(0.13, 0.1, 0.02, what === "pot" ? "#90A4AE" : "#E3F2FD", 0, 0, 0);
    if (what === "cake") { k.cyl(0.095, 0.1, 0.07, "#B5712F", 0, 0.045, 0); k.cyl(0.03, 0.03, 0.074, "#6D3F16", 0, 0.047, 0); }
    else if (what === "pot") { k.cyl(0.12, 0.11, 0.13, "#C62828", 0, 0.07, 0); k.cyl(0.125, 0.125, 0.015, "#B71C1C", 0, 0.14, 0); k.ball(0.02, "#ECEFF1", 0, 0.16, 0); }
    else if (what === "supper") { k.ball(0.05, "#FFB300", -0.04, 0.03, 0.01); k.ball(0.045, "#8D6E63", 0.05, 0.03, -0.02); k.ball(0.035, "#66BB6A", 0.01, 0.03, 0.06); }
    const o = k.build("GuestThing"); o.traverse(m => { if (m.isMesh) rt.own(m.geometry); });
    return { o, hers: !!fx.meal || fx.hand === "plate", eat: !!fx.meal };
}
function apply(fx, r, name) {
    if (fx.warm) r.warm = (r.warm | 0) + fx.warm;
    if (fx.flag) S.flags[fx.flag] = 1;
    if (fx.meal) q(() => KIT().host());
    if (fx.give) q(() => ctx.perks.give(fx.give, { from: name }));
    if (fx.tale) emit("guests:tale", { id: fx.tale });
}

// ── Chani's picture: on the wall of that house, until she washes it off ──
async function scribble(rt, kid) {
    const s = spotOf(rt); if (!s) return;
    // (the lens goes with her: the two of them stood talking by the door and the drawing happened somewhere behind them)
    const cam = rt.set.camera, lens = fn => dissolve(() => { rt.camFn = fn; if (!fn) rt.clearFades(); rt.updateCamera(0, true); }, { ms: 350 });
    lens(() => { const up = cam.aspect < 1; cam.position.set(s.x + (up ? 1.5 : 1.3), up ? 1.75 : 1.5, s.z + (up ? 3.2 : 1.9)); cam.lookAt(s.x + 0.1, up ? 0.7 : 0.75, s.z + 0.3); cam.updateMatrixWorld(); return true; });
    try {
        await walk(rt, kid, s.x - 0.45, s.z + 0.62);
        if (gone(rt)) return;
        kid.faceLulu = false; kid.p.obj.rotation.y = Math.PI - 0.7;
        for (let k = 0; k < 6; k++) { tone(500 + Math.random() * 300, 0.09, "sawtooth", 0.02, 420); await rt.wait(0.22); if (gone(rt)) return; }
        S.marks[CUR.rec.id] = "crayon"; S.flags.crayon = 1; saveSoon(); hang(rt);
        await rt.wait(1.6);
    } finally { if (gone(rt)) rt.camFn = null; else lens(null); }
}
const spotOf = rt => { const V = rt.data && rt.data.V; return V && V.bz != null ? { x: V.lx + 1.3, z: V.bz } : null; };
function hang(rt) {
    if (S.marks[CUR.rec.id] !== "crayon" || rt.data.crayon) return;
    const s = spotOf(rt); if (!s) return;
    const c = document.createElement("canvas"); c.width = 256; c.height = 224; const g = c.getContext("2d");
    g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#E91E63"; g.lineWidth = 7;
    const wob = pts => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x + Math.sin(i * 5) * 2, y + Math.cos(i * 7) * 2) : g.moveTo(x, y))); g.stroke(); };
    const ring = (x, y, r) => wob(Array.from({ length: 15 }, (_, i) => [x + Math.cos(i / 13 * 6.28) * r, y + Math.sin(i / 13 * 6.28) * r * 1.08]));
    ring(112, 58, 30); wob([[84, 44], [70, 70], [74, 104]]); wob([[138, 42], [156, 66], [150, 102]]);      // (a head, two bows of hair)
    ring(102, 54, 2); ring(122, 54, 2); wob([[98, 68], [110, 78], [126, 68]]);
    wob([[112, 90], [80, 170], [146, 170], [112, 90]]); wob([[100, 112], [58, 96]]); wob([[124, 112], [170, 92]]);      // (a skirt to the shoes)
    ring(78, 188, 17); ring(148, 188, 17);
    wob([[196, 30], [226, 52], [200, 66], [234, 80], [196, 96], [230, 112]]); for (let i = 0; i < 6; i++) wob([[22 + i * 5, 24], [30 + i * 5, 48]]);
    const tex = rt.own(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(0.86, 0.75)), rt.own(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })));
    m.position.set(s.x, 0.92, s.z + 0.03); rt.add(m); rt.data.crayon = m;
    rt.hot({ id: "crayon", x: s.x, z: s.z + 0.95, r: 0.8, label: "🧽 Wash the drawing off", enabled: () => !!rt.data.crayon && !G.st, action: async r => {
        const i = await r.choose("Lulu", "That's me. I think. The shoes are right.", ["Leave it there", "Wash it off"], { emoji: "🖍️" });
        if (i !== 1 || !rt.data.crayon) return;
        delete S.marks[CUR.rec.id]; saveSoon(); m.removeFromParent(); rt.data.crayon = null; tone(700, 0.2, "sine", 0.05, 300);
        r.bubble("Clean. …Too clean.", r.lulu.obj, 2.4);
    } });
}
ctx.guests = { debug: { S, G, TUNE, facts, whoComes, force: (id, i = 0) => { const g = guestById(id); G.force = g && { g, ch: g.chapters[i], i }; return !!g; }, reset() { Object.assign(S, { eve: 0, day: "", came: "", g: {}, flags: {}, marks: {}, call: null }); G.force = null; } } };
