// features/wallst/outside.js — 💹 Gelt Street's street, wired: on `manhattan:built` (she drove in) the buildings go up on
// ctx.manhattan.root() (street.js), their colliders into the town, the ✋ doors (walked into while open), the carts' ✋ (a
// knish, a coffee, a shine, the Shmooze — coin SINKS through the shop kit's buy), the vendors, the people by the hour; all
// of it goes on `manhattan:gone`. Shabbos / Yom Tov: the doors say so, the carts are packed away, the street is nearly empty.
import { restWord } from "../seasons/restword.js";
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { freeMaterial } from "../../core/kept.js";
import { spawnPerson } from "../../core/people.js";
import { choose, say } from "../../core/dialog.js";
import { buyExtra } from "../garage/buy.js";
import { sayAt } from "../world/places.js";
import { bell, board, busy, isShut, hourNow } from "./clock.js";
import { ROOMS, NAMES, CARTS, MKT, L } from "./data.js";
import { buildStreet, walkerAt, STREET } from "./street.js";
import { crowd, standPose } from "./kit.js";
import { askGate } from "./hooks.js";
import { whoIs, GREET, lineFor } from "./who.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
export const OUT = { S: null, spots: [], rigs: null, ws: null, vendors: [], said: 0, err: null, force: {} };
const M = () => ctx.manhattan;
const there = () => !!(M() && M().in && M().in() && ctx.wallst && ctx.wallst.on);
const W = (x, z) => (M() && M().toWorld ? M().toWorld(x, z) : { x, z });
/** The rooms' doors are open 7 am – 9 pm on the world's hour, never on Shabbos / Yom Tov. */
export function doorsOpen() {
    if (OUT.force.open != null) return !!OUT.force.open;
    if (isShut()) return false;
    const h = hourNow(); return h >= MKT.lights[0] && h < MKT.lights[1];
}
const VENDOR = { knish: "Moe (knishes)", coffee: "Esti (coffee + pretzels)", shine: "Shloimy (shoe shine)", news: "Faigy (the newsstand)" };
const roadDoor = (x, z, id) => { try { const n = ctx.world.road.nearest(x, z, ctx.car.s, {}); return { id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; } catch (e) { return null; } };

function build(root) {
    if (OUT.S || !root || !ctx.wallst || !ctx.wallst.on) return;
    const S = OUT.S = buildStreet(root);
    // the colliders (world circles) into the town she's in
    if (ctx.town && ctx.town.addCollider) for (const [x, z, r] of S.cols) { const p = W(x, z); ctx.town.addCollider({ x: p.x, z: p.z, r, kind: "house" }); }
    // (the vendors + the crowd need the people's models: loaded now, made on the first frame they're there)
    try { ensureModels(["npcMan", "npcWoman"]); } catch (e) { /* the tick waits */ }
    // the people by the hour: the skinned crowd (+ its thin far figure), in the root
    OUT.ws = STREET.walkers();
    OUT.rigs = { root, sets: null };
    emit("wallst:street", { built: true, tris: S.tris });
}
function drop() {
    if (!OUT.S) return;
    for (const v of OUT.vendors.concat(OUT.doormen || [])) if (v.p.obj.parent) v.p.obj.parent.remove(v.p.obj);
    OUT.vendors = []; OUT.doormen = null;
    if (OUT.rigs && OUT.rigs.sets) for (const R of Object.values(OUT.rigs.sets)) R.dispose();
    // (its three meshes are made anew each visit: freed here, or every trip leaves a street on the graphics card; the signs' picture is kept)
    for (const m of OUT.S.group.children) if (/^Gelt/.test(m.name)) { m.geometry.dispose(); freeMaterial(m.material); }
    OUT.rigs = null; OUT.S = null; OUT.ws = null;
    emit("wallst:street", { built: false });
}
on("manhattan:built", e => { try { build(e && e.root); } catch (err) { OUT.err = String(err && err.stack || err).slice(0, 400); console.error("[wallst] street", err); } });
on("manhattan:gone", () => drop());

// ── the doors + the carts: ✋ spots (positions only while she's in Manhattan) ──
/** A home's door (the residences) is open at any hour, Shabbos too — the doorman decides (gate("<room>Door")). */
const openFor = D => !!(D && D.home) || doorsOpen();
function enterDoor(D) {
    if (D.home) {
        const go = () => { const p = W(D.x, D.z); return ctx.wallst.enter(D.room, roadDoor(p.x, p.z, ROOMS[D.room])); };
        const g = askGate(D.room + "Door", null);
        if (g && typeof g.act === "function") return g.act(go);
        return go();
    }
    if (!doorsOpen()) {
        const o = ctx.foot && ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.lulu && ctx.foot.debug.F.lulu.obj;
        if (o && ctx.foot.say && ctx.time > OUT.said) { OUT.said = ctx.time + 3; ctx.foot.say(o, isShut() ? L.shut : L.night, 2.6); }
        return;
    }
    const p = W(D.x, D.z);
    ctx.wallst.enter(D.room, roadDoor(p.x, p.z, ROOMS[D.room]));
}
async function buyAt(c) {
    const who = VENDOR[c.kind], items = CARTS.filter(m => m.stand === c.kind), b = bell();
    if (isShut()) return say(who, restWord("Packed up for Shabbos. Come back after — the knishes will still be round."), { emoji: "🛒" });
    const hi = lineFor({ mayor: ["Madam Mayor! On the house? No. Nothing's on the house. But I'll smile."], ceo: ["A CEO at my cart! You want the executive knish? Same knish. Costs more."], crook: ["Cash only. And I count it twice. In front of you."], any: [b.phase === "lunch" ? "Lunch rush! Quick, quick — what'll it be?" : "What'll it be, sweetheart?", "Hot and fresh, like the gossip.", "Best on Gelt Street. Also the only one on this corner."] });
    const i = await choose(who, hi, [...items.map(m => `${m.label} · ${m.price} 💰`), "Not now"], { emoji: "🛒" });
    const m = items[i];
    if (!m) return null;
    const r = buyExtra("food", "wallst:" + m.id, m.price);
    if (!r.ok) return say(who, "Short a coin? The pigeons pay more than that. Come back.", { emoji: "🛒" });
    if (m.perk && ctx.perks && ctx.perks.give) ctx.perks.give(m.perk, { from: "wallst" });
    emit("wallst:buy", { id: m.id, price: m.price }); emit("stat", { id: "wallstBuys", n: 1 });
    if (m.id === "paper") return say(who, paperLine(), { emoji: "🗞️" });
    return say(who, m.line, { emoji: "🛒" });
}
/** The Shmooze's market page: the board's biggest mover, in the paper's voice (never advice). */
export function paperLine() {
    const B = board(), top = B.rows.slice().sort((a, c) => Math.abs(c.chg) - Math.abs(a.chg))[0];
    if (!top) return "THE SHMOOZE: 'MARKET DOES THINGS.' The whole article is one sentence. It's a good sentence.";
    return `THE SHMOOZE, the market page: "${top.name.toUpperCase()} ${top.chg >= 0 ? "UP" : "DOWN"} ${Math.abs(top.chg).toFixed(1)}%! Experts say: 'huh.'" Small print: not advice.`;
}
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    for (const key of ["exchange", "brokerage", "fund", "regulator", "bank", "boiler", "grill", "goat", "penthouse", "resShaft", "resLoft", "resCrown"]) {
        const spot = {
            r: 2.8, door: true, short: "ENTER",
            pos: () => { const D = OUT.S && there() && OUT.S.doors.find(d => d.id === key); if (!D) return null; const p = W(D.x, D.z); return { x: p.x, z: p.z, nx: D.fx, nz: D.fz }; },
            label: () => { const D = OUT.S && OUT.S.doors.find(d => d.id === key); const n = D ? D.name : key; return openFor(D) ? `🚪 ${n}` : `🔒 ${n} — closed`; },
            act: () => { const D = OUT.S && OUT.S.doors.find(d => d.id === key); if (D) enterDoor(D); },
        };
        Object.defineProperty(spot, "walkIn", { get: () => { const D = OUT.S && OUT.S.doors.find(d => d.id === key); return D && doorsOpen() && !D.home ? { id: ROOMS[D.room] } : null; } });
        ctx.foot.addSpot(spot);
    }
    for (const id of ["gelt1", "gelt2", "gelt3", "bway1", "broke1", "plaza1"]) ctx.foot.addSpot({
        r: 2.4, short: "BUY",
        pos: () => { const c = OUT.S && there() && OUT.S.carts.find(k => k.id === id); if (!c) return null; const p = W(c.x + c.fx * 1.3, c.z + c.fz * 1.3); return { x: p.x, z: p.z }; },
        label: () => { const c = OUT.S && OUT.S.carts.find(k => k.id === id); return c ? ({ knish: "🥔 Order at the knish cart", coffee: "☕ Order at the coffee cart", shine: "👞 Get a shoe shine", news: "🗞️ Buy at the newsstand" })[c.kind] : ""; },
        act: () => { const c = OUT.S && OUT.S.carts.find(k => k.id === id); if (c) buyAt(c); },
    });
    ctx.foot.addSpot({
        r: 3.2, short: "LOOK",
        pos: () => { const g = OUT.S && there() && OUT.S.goat; if (!g) return null; const p = W(g.x, g.z); return { x: p.x, z: p.z }; },
        label: () => "🐐 Look at the Stubborn Goat",
        act: () => say("", pick(["THE STUBBORN GOAT. Tourists rub its horns for luck. The horns are very shiny. The luck is unconfirmed.", "A plaque: 'It doesn't go up. It doesn't go down. It just stands there and eats your portfolio.'", "Someone's tied a little sign to its tie: NOT ADVICE."]), { emoji: "🐐" }),
    });
});

// ── the street by the hour (the crowd, the vendors, the glow, the greetings) ──
let tAcc = 0;
hook("hud", dt => {
    if (!OUT.S) return;
    try { tick(dt || 1 / 60); } catch (e) { if (!OUT.err) { OUT.err = String((e && e.stack) || e).slice(0, 400); console.error("[wallst] street tick", e); } }
});
const _look = new THREE.Vector3(), SEEN = 170;
function tick(dt) {
    const b = bell(), t = (ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on() && ctx.worldClock) ? ctx.worldClock.now() / 1000 : (ctx.time || 0);
    // the windows glow at night (warm; on Shabbos only a little)
    const night = (ctx.atmos && ctx.atmos.night) || 0;
    if (OUT.S.glass) OUT.S.glass.material.emissiveIntensity = night * (isShut() ? 0.2 : 0.8);
    if (OUT.S.signs) OUT.S.signs.material.emissiveIntensity = night * 0.5;
    // vendors (Persons: she talks to them), made once the models are in; out in the light hours, packed away on Shabbos / at night
    if (!OUT.vendors.length && models.npcMan && models.npcWoman && OUT.rigs) for (const c of OUT.S.carts) {
        const p = spawnPerson(c.kind === "coffee" || c.kind === "news" ? "npcWoman" : "npcMan", { colors: { Top: { knish: "#c62828", coffee: "#6d4c41", shine: "#37474f", news: "#1a237e" }[c.kind], Bottom: "#263238" } });
        p.obj.position.set(c.vx, 0, c.vz); p.obj.rotation.y = c.ry; OUT.rigs.root.add(p.obj); OUT.vendors.push({ c, p });
    }
    if (!OUT.doormen && models.npcMan && OUT.rigs) OUT.doormen = OUT.S.doors.filter(d => d.man).map(d => { const p = spawnPerson("npcMan", { colors: d.man.colors }); p.obj.position.set(d.man.x, 0, d.man.z); p.obj.rotation.y = d.man.ry; p.obj.name = "Doorman"; OUT.rigs.root.add(p.obj); return { d, p }; });
    if (OUT.doormen) for (const m of OUT.doormen) m.p.update(dt, {});
    const carts = !isShut() && b.phase !== "night";
    for (const v of OUT.vendors) { v.p.obj.visible = carts; if (carts) v.p.update(dt, { talk: b.phase === "lunch" }); }
    // the crowd (lazy: the first frame with the models)
    const R = OUT.rigs;
    if (R && !R.sets && models.npcMan) { R.sets = crowd({ add: o => R.root.add(o), set: { camera: ctx.camera } }, STREET.WALK.n + 8, "wallst-street"); }
    if (R && R.sets) {
        for (const X of Object.values(R.sets)) X.begin();
        const cam = ctx.camera && ctx.camera.position, O = M() && M().origin ? M().origin : { x: 0, z: 0 };
        if (cam) ctx.camera.getWorldDirection(_look);
        for (const w of OUT.ws) {
            const p = walkerAt(w, t, b); if (!p) continue;
            const X = R.sets[w.look] || R.sets.man; if (!X) continue;
            const dx = O.x + p.x - (cam ? cam.x : 0), dz = O.z + p.z - (cam ? cam.z : 0), dd = Math.hypot(dx, dz), far = cam ? dd > 22 : true;
            // (nobody she can't see: they walked on in full, 118,000 triangles a frame, behind her back up in Times Square-ish)
            if (cam && (dd > SEEN || (dd > 10 && dx * _look.x + dz * _look.z < dd * 0.1))) continue;
            standPose(X, w, w.cols, p.x, p.z, p.ry, 0, t * w.speed + w.i, p.walk, far);
        }
        // the lunch line: a few waiting at the knish cart — along the kerb, so the walk stays free
        if (b.phase === "lunch" && carts) { const c = OUT.S.carts.find(k => k.kind === "knish"); if (c) for (let k = 0; k < 4; k++) { const w = OUT.ws[k]; const X = R.sets[w.look] || R.sets.man; if (X) { const ux = -c.fz, uz = c.fx, qx = c.x + c.fx * 0.9 + ux * (1.5 + k * 0.75), qz = c.z + c.fz * 0.9 + uz * (1.5 + k * 0.75); standPose(X, { lunch: k }, w.cols, qx, qz, Math.atan2(c.x - qx, c.z - qz), 0, t + k, 0, false); } } }
        for (const X of Object.values(R.sets)) X.end();
    }
    // a passer-by greets who she is (now and then, near her)
    tAcc += dt;
    if (tAcc > 1 && ctx.foot && ctx.foot.active && ctx.foot.pos && OUT.ws) {
        tAcc = 0;
        if (ctx.time > OUT.said && b.phase !== "shut" && b.phase !== "night") {
            const me = ctx.foot.pos, O = M().origin;
            for (const w of OUT.ws) { const p = walkerAt(w, t, b); if (!p) continue; if (Math.hypot(O.x + p.x - me.x, O.z + p.z - me.z) < 5) { OUT.said = ctx.time + 25; const a = new THREE.Object3D(); a.position.set(p.x, 0, p.z); R.root.add(a); sayAt(lineFor(GREET, whoIs()), a, { y: 2.1 }); setTimeout(() => a.parent && a.parent.remove(a), 4000); break; } }
        }
    }
}
export const outsideDebug = { OUT, build, drop, doorsOpen, buyAt, paperLine, enterDoor };
