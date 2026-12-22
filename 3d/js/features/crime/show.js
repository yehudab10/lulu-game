// features/crime — 👀 HER CRIME, SHOWN (ci/crimefix; the coordinator, 2026-11-29: town crimes run with friends around —
// each crime is the business of the player who started it). What moves in one of her crimes rides along so the players
// near her see it, as scenery — nothing to earn, nothing to steer, nobody else charged:
//
//   the 🛒 cart she's riding (cart.js)  ·  the 📦 porch pirate running off with a box near her (porch.js)
//
//   strangers (EVERYONE)  ctx.mp.showMine("crime_cart" / "crime_pirate") — on her update as d.ec (net.js), drawn by
//                         ghosts.js like the other encounter puppets
//   a 🎉 party            the party draws friends itself (no d.ec in a party), so: d.x.cs = ≤ 3 × [code, x×10, z×10,
//                         h×100] (code 1 cart · 2 pirate) and each friend in the same town draws them here
// ci/crime-friends (the owner 2026-12-16: "a friend along doesn't see it happen"): what happens TO her is shown too —
//   the cop on foot running after her   d.x.cf = [dx×10, dz×10, h×100] FROM HER while he's on her (her own screen's cop:
//                                       friends draw a running copPerson that far from where they draw her; strangers get
//                                       the "crime_footcop" puppet)
//   the moment itself                   d.x.cm = [code, seq] for a few seconds: 1 a cop saw that · 2 RUN (a chase) ·
//                                       3 got away with it (paid) · 5 her lookout whistled (features/partners/lookout.js)
//                                       → a bubble over her on every friend's screen in the same town (never a toast)
// Pay, caps and charges stay each player's own (common.js payCapped / footCrime on HER screen): a friend who watches
// earns nothing and is never charged — unless she joins in through a crime for two (features/partners).
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { models, cloneWithColors, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { CART, makeCart } from "./cart.js";
import { PORCH } from "./porch.js";
import { bubble } from "./common.js";

const CODE = { cart: 1, pirate: 2 }, MODEL = { 1: "crimeCart", 2: "uw_pickpocket" };
/** The procedural cart as a model entry (once; its own geometry — never the town's cart's), so puppets can clone it. */
function cartModel() { if (!models.crimeCart) models.crimeCart = makeCart([]); return models.crimeCart; }

/** What of her crimes is moving right now: [{ code, x, z, h }]. */
export function mine() {
    const out = [];
    const o = CART.obj;
    if (o && CART.ride) out.push({ code: CODE.cart, x: o.position.x, z: o.position.z, h: o.rotation.y });
    const E = PORCH.E, p = E && E.p;
    if (p && p.obj && p.obj.parent && E.phase !== "dropped") out.push({ code: CODE.pirate, x: p.obj.position.x, z: p.obj.position.z, h: p.obj.rotation.y });
    return out;
}

// ── strangers: the encounter puppets (net.js) ──
on("boot", () => {
    const mp = ctx.mp;
    if (!mp || !mp.showMine) return;
    cartModel();
    mp.showMine("crime_cart", { model: "crimeCart", source: () => { const l = mine().filter(e => e.code === CODE.cart); return l.length ? l : null; } });
    mp.showMine("crime_pirate", { model: "uw_pickpocket", source: () => { const l = mine().filter(e => e.code === CODE.pirate); return l.length ? l : null; } });
    mp.showMine("crime_footcop", { model: "copPerson", source: () => { const c = footCop(); return c && ctx.town && ctx.town.active ? [c] : null; } });
});
/** The cop on foot after her right now: { x, z, h } | null (foot/index.js's chaser). */
export function footCop() {
    const o = ctx.foot && ctx.foot.chasing ? ctx.foot.chaser : null;
    return o && Number.isFinite(o.position.x) && Number.isFinite(o.position.z) ? { x: o.position.x, z: o.position.z, h: o.rotation.y || 0 } : null;
}
// ── the moment (d.x.cm): what just happened to her, for friends' bubbles ──
export const MOMENT = { WARN: 1, CHASE: 2, PAID: 3, WHISTLE: 5 };
const MO = { code: 0, seq: 0, until: 0 };
/** Say "this just happened to me" to the friends in my town for a few seconds (crime's own log + the lookout). */
export function moment(code) { MO.code = code | 0; MO.seq = (MO.seq % 90) + 1; MO.until = 0; MO.f0 = 0; SH.sent = "~"; }     // (its 4 s start when it first goes out: publish)
on("crime:warn", () => moment(MOMENT.WARN));
on("crime:chase", e => { if (e && e.ok) moment(MOMENT.CHASE); });
on("crime:pay", e => { if (e && e.paid > 0) moment(MOMENT.PAID); });
on("partners:lookoutCover", () => moment(MOMENT.WHISTLE));
const SAY = { 1: ["😬 A cop saw that!", "😬 Uh-oh. A cop's looking."], 2: ["🚨 RUN!", "🚨 He's after me — RUN!"], 3: ["😎 Got away with it!", "😎 Nobody saw a thing."] };      // (5, the lookout's whistle: features/partners/lookout.js says it over the LOOKOUT)
const sayFor = code => { const l = SAY[code]; return l ? l[Math.floor(Math.random() * l.length)] : ""; };
/** A friend's figure on my screen (the party's remote walker / car) — or null. */
export function friendObj(uid) {
    const rc = ctx.party && ctx.party.remoteCar ? ctx.party.remoteCar(uid) : null;
    if (!rc || !rc.shown) return null;
    return (rc.walker && rc.walker.obj) || (rc.v && rc.v.root) || null;
}

// ── a 🎉 party: publish mine, draw my friends' ──
const SH = { sendT: 0, sent: "", pup: new Map(), cops: new Map(), seen: new Map() };
const party = () => (ctx.party && ctx.party.active ? ctx.party : null);
const zone = () => (ctx.town && ctx.town.active ? ctx.town.id || "" : "");
function publish(dt) {
    const pt = party();
    if (!pt) { SH.sent = ""; MO.code = 0; return; }
    if ((SH.sendT += dt) < 0.2) return;
    SH.sendT = 0;
    const l = zone() ? mine().slice(0, 3) : [];
    const ang = h => Math.round(((h % 6.2832) + 6.2832) % 6.2832 * 100);
    const a = l.length ? l.flatMap(e => [e.code, Math.round(e.x * 10), Math.round(e.z * 10), ang(e.h)]) : null;
    // (the cop's place FROM HER: a friend's copy of the town can be another lap's — her figure on his screen is placed by
    //  her street coordinates, so the cop goes where she's drawn, plus this)
    const fc = zone() ? footCop() : null, me0 = ctx.foot && ctx.foot.pos;
    const cf = fc && me0 && Math.hypot(fc.x - me0.x, fc.z - me0.z) < 300 ? [Math.round((fc.x - me0.x) * 10), Math.round((fc.z - me0.z) * 10), ang(fc.h)] : null;
    // (a moment is up 4 s AND 24 frames from its first sending: on a slow phone the 4 s could pass between two sendings and
    //  her friends never saw it)
    if (zone() && MO.code && !MO.until) { MO.until = performance.now() + 4000; MO.f0 = ctx.frames; }
    const cm = zone() && MO.code && (performance.now() < MO.until || ctx.frames - MO.f0 < 24) ? [MO.code, MO.seq] : null;
    if (!cm) MO.code = 0;
    const k = (a ? a.join(",") : "") + "|" + (cf ? cf.join(",") : "") + "|" + (cm ? cm.join(",") : "");
    if (k !== SH.sent) { SH.sent = k; try { pt.setX("cs", a); pt.setX("cf", cf); pt.setX("cm", cm); } catch (e) { /* left */ } }
}
function puppet(code) {
    const mk = MODEL[code];
    if (code === CODE.cart) cartModel();
    if (!models[mk]) { ensureModels([mk]).catch(() => { }); return null; }
    const obj = cloneWithColors(models[mk]);
    obj.userData.crimeShow = true;
    ctx.scene.add(obj);
    return { obj, code, placed: false };
}
function draw(dt) {
    const want = new Map(), pt = party(), z = zone();
    if (pt && z) {
        for (const u of pt.members()) {
            if (u === pt.uid) continue;
            const p = pt.peer(u);
            if (!p || !pt.fresh(p, 6000) || !p.x || p.x.z !== z || !Array.isArray(p.x.cs)) continue;
            const a = p.x.cs;
            for (let i = 0; i + 3 < a.length && i < 12; i += 4) if (MODEL[a[i]] && [a[i + 1], a[i + 2], a[i + 3]].every(Number.isFinite)) want.set(`${u}:${i / 4}`, a.slice(i, i + 4));
        }
    }
    const cops = new Map();
    if (pt && z) {
        for (const u of pt.members()) {
            if (u === pt.uid) continue;
            const p = pt.peer(u);
            if (!p || !pt.fresh(p, 6000) || !p.x || p.x.z !== z) continue;
            const f = p.x.cf, rc = pt.remoteCar ? pt.remoteCar(u) : null;
            if (rc && rc.shown && Array.isArray(f) && f.length >= 3 && f.slice(0, 3).every(Number.isFinite)) cops.set(u, [rc.x * 10 + f[0], rc.z * 10 + f[1], f[2]]);
            // the moment: a bubble over her (once per seq)
            const m = p.x.cm, key = Array.isArray(m) ? (m[0] | 0) + ":" + (m[1] | 0) : "";
            if (key && SH.seen.get(u) !== key) {
                SH.seen.set(u, key);
                const obj = friendObj(u), text = sayFor(m[0] | 0);
                if (obj && text) bubble(text, obj, { dur: 2.4, y: 2.2, cls: (m[0] | 0) === MOMENT.CHASE ? "angry" : "nice" });
                emit("crime:friendMoment", { uid: u, code: m[0] | 0, shown: !!obj });
            } else if (!key) SH.seen.delete(u);
        }
    }
    copsTick(cops, dt);
    for (const [k, P] of SH.pup) if (!want.has(k) || want.get(k)[0] !== P.code) { P.obj.removeFromParent(); SH.pup.delete(k); }
    for (const [k, a] of want) {
        let P = SH.pup.get(k);
        if (!P) { P = puppet(a[0]); if (!P) continue; SH.pup.set(k, P); }
        const o = P.obj, tx = a[1] / 10, tz = a[2] / 10, h = a[3] / 100, s = P.placed ? Math.min(1, dt * 8) : 1;
        o.position.x += (tx - o.position.x) * s; o.position.z += (tz - o.position.z) * s; o.position.y = 0;
        const dh = ((h - o.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        o.rotation.y += P.placed ? dh * Math.min(1, dt * 6) : dh;
        P.placed = true;
    }
}
// 🚓 a friend's foot cop: a running cop on my screen where hers is
function copsTick(want, dt) {
    for (const [u, C] of SH.cops) if (!want.has(u)) { C.p.obj.removeFromParent(); SH.cops.delete(u); }
    if (!want.size) return;
    if (!models.copPerson) { ensureModels(["copPerson"]).catch(() => { }); return; }
    for (const [u, f] of want) {
        let C = SH.cops.get(u);
        if (!C) { const p = spawnPerson("copPerson"); p.obj.userData.crimeShow = true; ctx.scene.add(p.obj); C = { p, placed: false }; SH.cops.set(u, C); }
        const o = C.p.obj, tx = f[0] / 10, tz = f[1] / 10, h = f[2] / 100;
        const k = C.placed ? Math.min(1, dt * 8) : 1, ox = o.position.x, oz = o.position.z;
        o.position.x += (tx - ox) * k; o.position.z += (tz - oz) * k; o.position.y = 0.05;
        const dh = ((h - o.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        o.rotation.y += C.placed ? dh * Math.min(1, dt * 6) : dh;
        const sp = C.placed && dt > 0 ? Math.hypot(o.position.x - ox, o.position.z - oz) / dt : 0;
        C.placed = true;
        C.p.update(dt, { walk: sp > 0.3 ? Math.min(3, sp / 2) : 0, point: Math.sin(ctx.time * 3) > 0.3 });
    }
}
function clear() { for (const P of SH.pup.values()) P.obj.removeFromParent(); SH.pup.clear(); for (const C of SH.cops.values()) C.p.obj.removeFromParent(); SH.cops.clear(); }
hook("hud", dt => {
    if (ctx.state !== "playing" && ctx.state !== "footRun") { if (SH.pup.size) clear(); return; }
    try { publish(dt || 0); draw(dt || 0); } catch (e) { console.error("[crime show]", e); }
});
on("town:leave", clear);
on("state", ({ to }) => { if (to !== "playing" && to !== "footRun" && SH.pup.size) clear(); });
on("title", clear);
export const showDebug = { SH, MO, mine, footCop, moment, cops: () => [...SH.cops.entries()].map(([u, C]) => { const rc = ctx.party.remoteCar(u); return { uid: u, x: +C.p.obj.position.x.toFixed(1), z: +C.p.obj.position.z.toFixed(1), dx: rc ? +(C.p.obj.position.x - rc.x).toFixed(1) : null, dz: rc ? +(C.p.obj.position.z - rc.z).toFixed(1) : null }; }), puppets: () => [...SH.pup.entries()].map(([k, P]) => ({ key: k, code: P.code, x: +P.obj.position.x.toFixed(1), z: +P.obj.position.z.toFixed(1) })) };
