// features/connect/door.js — 🚪 SOMEBODY'S AT THE DOOR (ci/polish-connect part 8): in a home of her own, one evening visitor. Three knocks and
// a voice; ✋ opens the door; they come in, look round (at what she really has there), say why they came, she answers, they go. Who and why:
// guests.js (words, pure). Not opening is an answer too: they give up after a while and remember it. Nothing pays coins.
// Solo, never Shabbos / Yom Tov, not in Dina's mode, not while she's chased, not over anybody else's words. ?guests=0 off.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { ensureModels } from "../../models.js";
import { handOver } from "../../core/handover.js";
import { dissolve } from "../../core/transition.js";
import { Kit } from "../decor/props.js";
import { current } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { holyNow } from "../storefronts/hours.js";
import { CUR } from "../realestate/house.js";
import { wantedFee, clearCharges } from "../interiors/police.js";
import { dayKey } from "./index.js";
import { afterFloaters } from "./talk.js";
import { DOOR, MORNING, PARTY, guestById, whoComes } from "./guests.js";

export const S = store("guests", { v: 1, eve: 0, day: "", came: "", g: {}, flags: {}, marks: {}, call: null, law: null, last: null, plate: {}, morning: "" });
if (!S.plate) S.plate = {};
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
    const P0 = q(() => ctx.pets.live() && ctx.pets.mine().find(x => x && x.name));
    return { town: q(() => CUR.rec.town, ""), wanted: wanted(), behind: behind(), pet: P0 ? { name: P0.name } : null, has, any: Object.keys(P).some(has), nights: S.eve, meals: q(() => KIT().meals(), 0) | 0, owed: q(() => TAX().owed(), 0) | 0, call, role: q(() => ["nurse", "cop"].find(r => ctx.careers.has(r)), ""),
        law: S.law && { n: S.law.n, hot: !S.law.told && Date.now() - S.law.at < TUNE.callDays * 86400000, clean: S.law.clean ? 0 : S.eve - S.law.eve }, shop: shop(), news: q(() => ctx.talk.gossip("door")), eve: S.eve, met: id => { const r = S.g[id]; return !!r && r.at != null && !r.missed && (r.warm | 0) >= 0; },
        flag: id => !!S.flags[id], marked: S.marks[CUR.rec.id] === "crayon", tale: id => q(() => ctx.talk.has(id)) };
}
/** An open warrant, as the precinct's own window has it (interiors/police.js: the same price, the same clean slate). */
export const wanted = () => { const l = q(() => ctx.law.warrants, []) || [], n = q(() => wantedFee(), 0) | 0; return l.length && n ? { n, what: String(l[0]).toLowerCase().replace(/^./, x => x.toUpperCase()).slice(0, 46) } : null; };
/** A payment on a loan that didn't come: { n: due now, label } | null. */
export const behind = () => { const L = (q(() => ctx.bank.loans(), []) || []).find(l => l && l.missed > 0 && l.due > 0), n = L ? q(() => ctx.bank.due, 0) | 0 : 0; return L && n > 0 ? { n, label: L.kind === "car" ? "the car" : L.kind === "home" ? "the house" : "the shop" } : null; };
/** Her shop, as a customer sees it. */
function shop() { const L = q(() => ctx.playershops.mine(), []).filter(s => !s.pending && Date.now() - (s.since || 0) > 1.5 * 86400000); if (!L.length) return null; const e = L.find(s => !(s.shelf || []).some(Boolean)); return { all: L.map(s => s.name || "the store"), name: (e || L[0]).name || "your store", empty: !!e }; }
/** Her record, for Officer Knish: how often, when, and how many evenings it's been quiet since. */
on("law:arrest", () => { S.law = { n: ((S.law && S.law.n) | 0) + 1, at: Date.now(), eve: S.eve }; saveSoon(); });
on("careers:call", e => { if (e && e.what && e.what.name && e.what.place && (e.q === "well" || e.q === "bad")) { S.call = { name: e.what.name, place: e.what.place, q: e.q, role: e.role, at: Date.now() }; saveSoon(); } });

// ── the evening ──
on("interior:enter", e => {
    G.st = "";
    const rt = current();
    if (!e || e.id !== "realestateHouse" || !mine(rt)) return;
    try { hang(rt); hangPlate(rt); } catch (er) { console.error("[guests] drawing", er); }
    if (!live()) return;
    if (S.day !== dayKey()) { S.day = dayKey(); S.eve++; saveSoon(); }
    const h = hour();
    if (!G.force && (S.came === dayKey() || h < TUNE.from || h > TUNE.to)) return;
    const v = G.force ? Object.assign({ c: Object.assign({ warm: 0 }, facts(rt)) }, G.force) : whoComes(S.g, S.eve, facts(rt));
    if (!v) return;
    const secs = G.force ? 0.5 : TUNE.first[0] + Math.random() * (TUNE.first[1] - TUNE.first[0]);
    Promise.all([ensureModels(v.g.id === "party" ? ["imaPerson", "dinaPerson", "homesMom", "homesBaby", "copPerson"] : v.g.need || []), rt.wait(secs)]).then(() => afterFloaters(rt, () => knock(rt, v))).catch(er => console.warn("[guests]", er));
});
on("interior:exit", () => { if (G.st === "knock" && G.who) missed(G.who); G.st = ""; G.rt = null; });
const quiet = rt => !ctx.dialogOpen && !ctx.paused && !rt.busy && !rt.mode && !rt.active && !rt.leaving;
const gone = rt => rt.disposed || current() !== rt;
function missed(v) { const r = S.g[v.g.id] || (S.g[v.g.id] = { n: 0 }); r.missed = true; r.at = S.eve; S.came = dayKey(); S.last = { id: "missed", day: dayKey() }; saveSoon(); note("missed", v); }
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
        const say = n === 0 || n === 2 ? word(v.ch.knock, v.c) : "";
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
    const g = Object.assign({}, v.g, v.ch.as || {}), c = v.c, name = g.named ? word(g.named, c) : g.name;
    if (v.ch.solo) g.with = "";
    rt.lock = true;
    let kid = null, me = null, all = [];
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
        if (v.g.id === "party") {
            all = await everybody(rt, D, c); if (gone(rt)) return;
            // (a face in the box is that face: with seven people on one rug somebody's back was always in front of it)
            const who = [me].concat(all.map(x => x.me)); for (const x of who) Object.defineProperty(x.p.obj.userData, "portraitHide", { configurable: true, get: () => [rt.lulu.obj].concat(who.filter(y => y !== x).map(y => y.p.obj)) });
        }
        if (gone(rt)) return;
        await rt.say(name, word(v.ch.look, c), op);
        if (rt.camFn && all.length) { dissolve(() => { if (rt.wide) rt.wide(); rt.camFn = null; rt.clearFades(); rt.updateCamera(0, true); }, { ms: 350 }); await rt.wait(0.4); if (gone(rt)) return; }
        if (gone(rt)) return;
        const opts = v.ch.opts.filter(o => !o.if || q(() => o.if(c), false));
        const i = await rt.choose(name, word(v.ch.say, c), opts.map(o => word(o.a, c)), op);
        if (gone(rt)) return;
        const o = opts[i], r = S.g[g.id] || (S.g[g.id] = { n: 0 });
        r.at = S.eve; delete r.missed;
        if (o) {
            const fx = o.fx || {};
            if (fx.pay && !pay(fx.pay)) await rt.say(name, o.poor, op);
            else {
                if (fx.mark && kid) await scribble(rt, kid);
                if (fx.feathers) for (let k = 0; k < 3; k++) rt.burst({ x: rt.lulu.obj.position.x, y: 1.4 + k * 0.3, z: rt.lulu.obj.position.z + 0.5 }, ["#FFFFFF", "#FFF8E1", "#F5F5F5"], 26, 2.2, 0.07);
                const th = thing(rt, fx, v);
                if (th) handOver({ from: th.hers ? rt.lulu : me.p, to: th.hers ? me.p : rt.lulu, thing: th.o, then: th.eat ? "eat" : "pocket" });
                await rt.say(name, word(o.r, c), op);
                apply(fx, r, name);
                for (const x of fx.crowd ? all : []) { if (gone(rt)) return; if (x.line) { faceShot(rt, x.me, [me].concat(all.map(y => y.me))); await rt.say(x.name, x.line, { emoji: x.emoji, person: x.me }); } }
                if (fx.crowd && !gone(rt)) dissolve(() => { rt.camFn = null; rt.clearFades(); rt.updateCamera(0, true); }, { ms: 300 });
                if (fx.plate && !gone(rt)) { hangPlate(rt); rt.bubble("They all have keys now. I didn't give anybody a key.", rt.lulu.obj, 3.4, { hold: true }); await rt.wait(3); }
            }
            if (!g.again) r.n = v.i + 1;
            if (g.id === "call") S.call = null;
            if (g.id === "knish" && S.law) S.law.told = 1;
            S.last = { id: g.id, day: dayKey() };
        }
        saveSoon(); note("done", v);
        emit("guests:done", { id: g.id, i: v.i, how: i });
        if (gone(rt)) return;
        rt.lock = false;
        rt.bubble(g.again || g.id === "work" ? "Good night!" : pick(DOOR.bye), me.p.obj, 2.4);
        await Promise.all([walk(rt, me, D.x, D.z - 0.1), kid && walk(rt, kid, D.x + 0.3, D.z - 0.1), ...all.map((x, i) => rt.wait(0.5 + i * 0.45).then(() => walk(rt, x.me, D.x, D.z - 0.1)).then(() => gone(rt) || drop(rt, x.me)))]);
    } catch (e) { console.error("[guests]", e); } finally {
        rt.lock = false; G.st = "";
        if (!gone(rt)) { drop(rt, me); drop(rt, kid); for (const x of all) drop(rt, x.me); tone(140, 0.12, "triangle", 0.12); }
    }
}
function drop(rt, rec) { if (!rec || !rt.people.includes(rec)) return; const i = rt.people.indexOf(rec); if (i >= 0) rt.people.splice(i, 1); delete rt.byId[rec.id]; rec.p.obj.removeFromParent(); }
/** The town's tax / her fine / what the bank is waiting for: all of it or nothing, at her own door. */
function pay(what = "tax") {
    if (what === "fine") {
        const w = wanted(); if (!w || !wallet.spend(w.n)) return false;
        clearCharges(); H.toast(`🧾 Charges settled −${w.n} 💰`, "", { key: "guests:fine", prio: 3 }); return true;
    }
    if (what === "loan") {
        const b = behind(); if (!b || (wallet.coins + (q(() => ctx.bank.balance, 0) | 0)) < b.n) return false;
        if (wallet.coins >= b.n) q(() => ctx.bank.deposit(b.n));      // (into his hand: out of her pocket, not quietly off her account)
        const n = q(() => ctx.bank.payDue(), 0) | 0; if (n) H.toast(`🏦 Paid the bank −${n} 💰`, "", { key: "guests:loan", prio: 3 }); return n > 0;
    }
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
    if (fx.unflag) delete S.flags[fx.unflag];
    if (fx.clean && S.law) S.law.clean = 1;
    if (fx.heard) q(() => ctx.talk.gossip("door", true));
    if (fx.plate) S.plate[CUR.rec.id] = Date.now();
    if (fx.meal) q(() => KIT().host());
    if (fx.give) q(() => ctx.perks.give(fx.give, { from: name }));
    if (fx.tale) emit("guests:tale", { id: fx.tale });
}

// ── 🎉 the housewarming: everybody she has opened her door to comes in behind Mrs. Fefferkorn, each with a word about what was between them ──
async function everybody(rt, D, c) {
    const L = PARTY.filter(p => c.met(p.id) || (p.alt && c.met(p.alt))).slice(0, 5), out = [], taken = [{ x: D.x - 1.35, z: D.z - 1.25 }, { x: D.x + 0.05, z: D.z - 1.25 }];
    const free = () => {      // (a free bit of floor in front of the furniture, near the two of them, nobody on anybody's shoes)
        for (const [dx, dz] of [[-2.3, -1.6], [0.95, -1.7], [-0.7, -2.4], [-1.7, -2.55], [0.35, -2.5], [-3.1, -1.2], [1.8, -1.3], [-2.7, -2.5], [1.3, -2.6]]) {
            const p = { x: D.x + dx, z: D.z + dz }, o = Object.assign({}, p); rt.collide(p, 0.3); rt.collide(p, 0.3);
            if (Math.hypot(p.x - o.x, p.z - o.z) < 0.45 && taken.every(q => Math.hypot(q.x - p.x, q.z - p.z) > 0.7)) { taken.push(p); return p; }
        }
        return null;
    };
    for (const p of L) {
        const g = guestById(p.id), at = free(); if (!at) break;
        const me = rt.person("party-" + p.id, g.key, { x: D.x, z: D.z - 0.15, ry: Math.PI }, { name: g.name, colors: g.colors || null, collide: false });
        out.push({ me, name: g.name, emoji: g.emoji, line: word(p.say, c), at });
        if (g.with === "chani") { const k = free(); if (k) out.push({ me: rt.person("party-kid", "homesBaby", { x: D.x + 0.4, z: D.z - 0.1, ry: Math.PI }, { name: "Chani", collide: false }), name: "Chani", emoji: "🖍️", line: "", at: k }); }
    }
    decorate(rt, free(), D); const t0 = rt.t;
    // (the whole room in one picture, from the inside looking at her door; an upright screen is too narrow for seven: it looks round, slowly)
    const cam = rt.set.camera, V = rt.data.V, back = Math.max(V.bz + 0.5, D.z - (cam.aspect < 1 ? 6.6 : 5.2)), mid = { x: D.x - 0.75, z: D.z - 1.7 };
    dissolve(() => { const fov = cam.fov; rt.wide = () => { cam.fov = fov; cam.updateProjectionMatrix(); rt.wide = null; }; if (cam.aspect < 1) { cam.fov = 78; cam.updateProjectionMatrix(); } rt.camFn = () => { cam.position.set(mid.x - 0.5, cam.aspect < 1 ? 2.5 : 2.1, back); cam.lookAt(mid.x + (cam.aspect < 1 ? Math.sin((rt.t - t0) * 0.55) * 1.25 : 0), cam.aspect < 1 ? 0.55 : 0.85, mid.z); cam.updateMatrixWorld(); return true; }; rt.updateCamera(0, true); }, { ms: 350 });
    await Promise.all(out.map((x, i) => rt.wait(i * 0.35).then(() => walk(rt, x.me, x.at.x, x.at.z))));
    if (gone(rt)) return out;
    const l = rt.lulu.obj.position;
    for (let k = 0; k < 4; k++) rt.burst({ x: l.x + (k % 2 ? 0.7 : -0.7), y: 1.9 + k * 0.15, z: l.z - 0.3 }, ["#F06292", "#FFD54F", "#4FC3F7", "#81C784", "#BA68C8"], 30, 2.6, 0.06);
    for (const f of [523, 659, 784]) tone(f, 0.18, "triangle", 0.12, 0, (f - 523) / 1400);
    return out;
}
/** One of them talks: the lens goes to their face, from whichever side nobody stands in the way (Lulu stood in front of her own mother). */
function faceShot(rt, who, people) {
    const cam = rt.set.camera, p = who.p.obj.position, l = rt.lulu.obj.position, to = Math.atan2(l.x - p.x, l.z - p.z), d = cam.aspect < 1 ? 2.1 : 1.8, tall = who.p.obj.userData.personKey === "dinaPerson" ? 0.98 : 1.32;
    const others = [l].concat(people.filter(x => x !== who).map(x => x.p.obj.position));
    let best = null, bs = -1;
    for (const a of [0.45, -0.45, 0.8, -0.8, 1.15, -1.15]) {
        const c = { x: p.x + Math.sin(to + a) * d, z: p.z + Math.cos(to + a) * d }, q2 = { x: c.x, z: c.z }; rt.collide(q2, 0.2); if (Math.hypot(q2.x - c.x, q2.z - c.z) > 0.3) continue;
        // (how much air there is between the line to the face and the nearest shoulder)
        const air = Math.min(...others.map(o => { const k = Math.max(0, Math.min(1, ((o.x - c.x) * (p.x - c.x) + (o.z - c.z) * (p.z - c.z)) / (d * d))); return Math.hypot(o.x - c.x - (p.x - c.x) * k, o.z - c.z - (p.z - c.z) * k); }), 0.7) - Math.abs(a) * 0.05;
        if (air > bs) { bs = air; best = c; }
    }
    if (!best) return;
    dissolve(() => { if (gone(rt)) return; rt.camFn = () => { cam.position.set(best.x, tall + 0.22, best.z); cam.lookAt(p.x, tall - (cam.aspect < 1 ? 0.28 : 0.12), p.z); cam.updateMatrixWorld(); return true; }; rt.clearFades(); q(() => rt.fadePeople(0, true)); rt.updateCamera(0, true); }, { ms: 250 });
}
/** What they carried in behind their backs: balloons, and a cake on Mrs. Fefferkorn's folding table. There until she goes out. */
function decorate(rt, at, D) {
    const own = o => { o.traverse(m => { if (m.isMesh) rt.own(m.geometry); }); rt.add(o); return o; }, tint = ["#F06292", "#FFD54F", "#4FC3F7", "#81C784", "#BA68C8"];
    const bunch = (x, z, n) => { const k = new Kit(); for (let i = 0; i < n; i++) { const a = i * 2.2, bx = Math.cos(a) * 0.2, bz = Math.sin(a) * 0.16, y = 1.75 + (i % 3) * 0.24; k.ball(0.16, tint[(i + n) % 5], bx, y, bz); k.cyl(0.005, 0.005, y - 0.12, "#ECEFF1", bx * 0.5, (y - 0.12) / 2, bz * 0.5); } k.cyl(0.05, 0.06, 0.08, "#C2185B", 0, 0.04, 0); own(k.build("Balloons")).position.set(x, 0, z); };
    bunch(D.x + 1.15, D.z - 0.35, 5); bunch(D.x - 1.25, D.z - 0.35, 4);
    if (!at) return;
    const k = new Kit(); k.cyl(0.36, 0.36, 0.03, "#FAFAFA", 0, 0.7, 0); k.cyl(0.03, 0.03, 0.7, "#90A4AE", 0, 0.35, 0); k.cyl(0.2, 0.24, 0.03, "#78909C", 0, 0.015, 0);
    k.cyl(0.2, 0.2, 0.13, "#F8BBD0", 0, 0.78, 0); k.cyl(0.14, 0.14, 0.11, "#FFF8E1", 0.02, 0.9, 0); k.cyl(0.09, 0.09, 0.09, "#F8BBD0", 0.045, 1.0, 0); k.ball(0.03, "#C62828", 0.05, 1.06, 0);      // (it's leaning)
    own(k.build("PartyCake")).position.set(at.x, 0, at.z);
}
/** The plate with the blue flowers: hers now, on the wall of the house it was given in. */
function hangPlate(rt) {
    if (!S.plate[CUR.rec.id] || rt.data.plate) return;
    const s = spotOf(rt); if (!s) return;
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), disc = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    disc(128, 128, 126, "#CFD8DC"); disc(128, 128, 120, "#FAFAFA"); disc(128, 128, 78, "#ECEFF1"); disc(128, 128, 73, "#FFFFFF");
    const flower = (x, y, r) => { for (let i = 0; i < 5; i++) disc(x + Math.cos(i * 1.257) * r, y + Math.sin(i * 1.257) * r, r * 0.72, i % 2 ? "#3F6FC4" : "#5C8BE0"); disc(x, y, r * 0.55, "#FFD54F"); };
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; flower(128 + Math.cos(a) * 99, 128 + Math.sin(a) * 99, 9); disc(128 + Math.cos(a + 0.39) * 99, 128 + Math.sin(a + 0.39) * 99, 4, "#66A56A"); }
    flower(128, 128, 22);
    const tex = rt.own(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.21, 0.15, 0.035, 28)), [rt.own(new THREE.MeshStandardMaterial({ color: "#CFD8DC", roughness: 0.5 })), rt.own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 })), rt.own(new THREE.MeshBasicMaterial({ color: "#90A4AE" }))]);
    m.rotation.x = Math.PI / 2; m.rotation.order = "XYZ"; m.position.set(s.x, 1.72, s.z + 0.05); rt.add(m); rt.data.plate = m;
    rt.hot({ id: "plate", x: s.x - 0.35, z: s.z + 0.95, r: 0.7, label: "👀 Look at the plate", enabled: () => !G.st, action: async r => {
        const n = PARTY.filter(p => S.g[p.id] && S.g[p.id].at != null).length;
        const cam = r.set.camera, lens = fn => dissolve(() => { if (gone(r)) return; r.camFn = fn; if (!fn) r.clearFades(); r.updateCamera(0, true); }, { ms: 300 });
        lens(() => { const up = cam.aspect < 1; cam.position.set(s.x + 0.75, 1.75, s.z + (up ? 2.7 : 1.9)); cam.lookAt(s.x - 0.12, up ? 1.35 : 1.45, s.z + 0.2); cam.updateMatrixWorld(); return true; });
        r.bubble(pick(["The whole street stood in here. On my floor. For ME.", `${n} people and one cake, and this was under it. Now it only has to look nice.`, "I washed it. Twice. Even though it's mine now."]), r.lulu.obj, 3.6);
        await r.wait(3.7); lens(null);
    } });
}

// (her second car: gone in the night, or back. The bank wrote about it; she stands right where it stood)
on("bank:loan", e => { if (e && (e.phase === "repo" || e.phase === "repoBack")) { S.car = e.phase === "repo" ? "towed" : "back"; saveSoon(); } });

// ── the morning after, at her own door: one line to herself, about last night if there was one ──
on("world:homeStart", e => {
    if (!e || e.via !== "startAt" || !live() || S.morning === dayKey()) return;
    const h = hour(); if (h < 5 || h > 13) return;
    const t0 = ctx.time, go = () => {
        if (ctx.time - t0 > 25 || ctx.state !== "footRun" || !ctx.foot || !ctx.foot.obj) return;
        if (ctx.time - t0 < 2.2 || ctx.dialogOpen || ctx.paused) return void setTimeout(go, 300);
        const last = S.last && S.last.day !== dayKey() && !S.last.used && MORNING[S.last.id], d = new Date();
        const car = S.car && MORNING.car[S.car]; S.car = "";
        const text = car || last || MORNING.days[(Math.floor(d.getTime() / 86400000)) % MORNING.days.length];
        S.morning = dayKey(); if (S.last) S.last.used = 1; saveSoon(); note("morning", { g: { id: S.last ? S.last.id : "" } });
        ctx.foot.say(ctx.foot.obj, text, Math.max(3, text.length / 16), { own: true });
    };
    setTimeout(go, 300);
});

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
ctx.guests = { debug: { S, G, TUNE, facts, whoComes, force: (id, i = 0) => { const g = guestById(id); G.force = g && { g, ch: g.chapters[i], i }; return !!g; }, reset() { Object.assign(S, { eve: 0, day: "", came: "", g: {}, flags: {}, marks: {}, call: null, law: null, last: null, plate: {}, morning: "" }); G.force = null; } } };
