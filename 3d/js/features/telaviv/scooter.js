// features/telaviv/scooter.js — 🛴 the city's rentable e-scooters (ci/telaviv): a rack on Rothschild by the sherut stop, one on
// Dizengoff Square, one on the Tayelet. ✋ a rack → 🛴 RENT A SCOOTER (a small fee, a coin sink — never below 0) → she rides
// standing on the deck: her walk, about twice as fast (the same stick, the same walls — foot/jump.js collideAll after the
// extra stretch), a lean into turns, a bell for walkers ahead. ✋ again → 🛴 HOP OFF (she leaves it on the pavement, like
// everyone). She hops off by herself on the sand, in the sea, off foot, out of Tel Aviv.
// Cheap: the racks are one merged mesh (part of the city's build); the ridden scooter is ONE small mesh while she rides.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, emit, on, hook } from "../../core/ctx.js";
import { toWorld } from "../town/plan.js";
import { Parts, mats } from "../jerusalem/geo.js";
import { inTlv, herLocal } from "./index.js";
import { Boards } from "./signs.js";
import { boardAtlas, tmats } from "./streets.js";
import { BEACH, beachDebug } from "./beach.js";
import { collideAll } from "../foot/jump.js";
import { buyExtra } from "../garage/buy.js";
import { tone } from "../interiors/fx.js";
import { C as CROWD } from "../homes/crowd.js";

export const SC = { fee: 4, mul: 2.2, maxV: 9, deck: 0.16, bellCd: 3.5 };
/** The racks (LOCAL): where + which way the row runs. */
export const RACKS = [
    { id: "rothschild", x: -14.2, z: -309, ry: 0 },
    { id: "square", x: 9.4, z: -99.5, ry: Math.PI / 4 },
    { id: "tayelet", x: 22, z: 40.2, ry: Math.PI / 2 },
];
const SL = {
    on: ["Wheee. I'm a Tel Avivi now. Helmet? What helmet. (I'm wearing a helmet, Ima.)", "Scooter. Sea breeze. Nobody honking. Who AM I.",
        "Everyone here rides one of these. Even the grandmas. ESPECIALLY the grandmas."],
    off: ["Parked it on the sidewalk. Like a local.", "Done. My legs feel like they're still rolling."],
    sand: "Scooters don't do sand. Parked it at the edge. Like a local.",
    broke: "Four coins for a scooter and I don't have four coins. Walking it is.",
};
const pick = a => a[(Math.random() * a.length) | 0];
const R = { on: false, mesh: null, wrap: null, orig: null, lulu: null, bellT: 0, lean: 0, lastH: 0, rides: 0, dist: 0, last: null };
const F_ = () => ctx.foot && ctx.foot.debug && ctx.foot.debug.F;

// ── the racks (built with the city: TA's "scooters" piece) ──
function scooterParts(P, x, z, ry, hex) {
    const c = Math.cos(ry), s = Math.sin(ry), at = (dz, dy, w, h, d, col) => P.box(w, h, d, x + dz * s, dy, z + dz * c, col, { ry });
    at(0, 0.12, 0.17, 0.05, 0.78, "#263238");                      // the deck
    at(0.36, 0.6, 0.05, 1.0, 0.05, "#37474F");                     // the stem
    at(0.36, 1.1, 0.5, 0.04, 0.04, "#212121");                     // the bar
    at(0.36, 0.95, 0.06, 0.2, 0.07, hex);                          // the stem's colour band
    for (const dz of [-0.36, 0.38]) P.cyl(0.1, 0.1, 0.06, x + dz * s, 0.1, z + dz * c, "#111111", 10, { rz: Math.PI / 2, ry });
}
export function buildRacks(group) {
    const P = new Parts(), Bd = new Boards(boardAtlas());
    for (const r of RACKS) {
        const c = Math.cos(r.ry), s = Math.sin(r.ry);
        // (the row runs across: four scooters side by side, a little askew — one's always fallen over a bit)
        for (let i = 0; i < 4; i++) {
            const off = (i - 1.5) * 0.62, px = r.x + off * c, pz = r.z - off * s;
            scooterParts(P, px, pz, r.ry + (i === 3 ? 0.35 : 0), i % 2 ? "#00BFA5" : "#00897B");
        }
        // a painted bay + a post with the board
        P.box(3.2, 0.012, 1.3, r.x, 0.09, r.z, "#80CBC4", { ry: r.ry, look: "flat" });
        const bx = r.x + 1.9 * c, bz = r.z - 1.9 * s;
        P.box(0.1, 2.3, 0.1, bx, 1.15, bz, "#00BFA5");
        Bd.add("scooters", 1.6, 0.4, bx + 0.07 * s, 2.15, bz + 0.07 * c, r.ry);
        Bd.add("scooters", 1.6, 0.4, bx - 0.07 * s, 2.15, bz - 0.07 * c, r.ry + Math.PI);
    }

    const meshes = P.build(group, tmats());
    const boards = Bd.build(group);
    return { meshes, boards, tick: rideTick, dispose: () => hopOff("gone", true) };
}

// ── the ridden scooter: one small mesh under her (made once) ──
function rideMesh() {
    if (R.mesh) return R.mesh;
    const P = new Parts();
    scooterParts(P, 0, 0, 0, "#00BFA5");
    const lists = P.lists, geos = [];
    for (const k in lists) for (const g of lists[k]) geos.push(g);
    const g = mergeGeometries(geos, false);
    for (const x of geos) x.dispose();
    P.lists = {};
    const m = new THREE.Mesh(g, mats().solid);
    m.name = "Tlv_scooter"; m.castShadow = true;
    R.mesh = m;
    return m;
}

function nearRack(L, r = 3) {
    let best = null, bd = r;
    for (const k of RACKS) { const d = Math.hypot(L.x - k.x, L.z - k.z); if (d < bd) { bd = d; best = k; } }
    return best;
}
export function rent(rack = null) {
    if (R.on || !inTlv() || !ctx.foot || !ctx.foot.active) return false;
    if (ctx.soldiers && ctx.soldiers.refuse && ctx.soldiers.refuse("scooter")) return false;     // (🪖 a time-out: they're watching — features/soldiers)
    const r = buyExtra("telaviv", "scooter", SC.fee);
    const F = F_();
    if (!r.ok) { if (F && F.lulu && ctx.foot.say) ctx.foot.say(F.lulu.obj, SL.broke, 2.6); return false; }
    R.on = true; R.wait = false; R.rides++; R.dist = 0; R.bellT = 0; R.lean = 0;
    R.last = { rack: rack ? rack.id : "", t: Date.now() };
    const m = rideMesh();
    if (!m.parent) ctx.scene.add(m);
    m.visible = true;
    if (F) { wrapLulu(F); R.lastH = F.lulu.obj.rotation.y; if (ctx.foot.say) ctx.foot.say(F.lulu.obj, pick(SL.on), 2.6); }
    tone(1320, 0.08, "triangle", 0.08); setTimeout(() => tone(1760, 0.1, "triangle", 0.07), 90);
    emit("stat", { id: "tlvScooter", n: 1 });
    if (ctx.earn && ctx.earn.first) ctx.earn.first("tlvScooter", "Your first scooter in Tel Aviv");
    return true;
}
/** While she rides, her legs stand still on the deck: foot's own update call, with the walk set to 0. */
function wrapLulu(F) {
    const L1 = F.lulu;
    if (!L1 || (R.lulu === L1 && L1.update === R.wrap)) return;
    unwrapLulu();
    R.lulu = L1; R.orig = L1.update;
    const orig = R.orig;
    R.wrap = function (dt, o) { if (o && R.on) { o.walk = 0; o.sit = false; } return orig.call(this, dt, o); };
    L1.update = R.wrap;
}
function unwrapLulu() {
    if (R.lulu && R.lulu.update === R.wrap) R.lulu.update = R.orig;
    R.lulu = null; R.orig = null; R.wrap = null;
}
export function hopOff(why = "off", quiet = false) {
    if (!R.on) return false;
    R.on = R.wait = false;
    unwrapLulu();
    if (R.mesh) { R.mesh.visible = false; R.mesh.removeFromParent(); }
    const F = F_();
    if (F && F.lulu) { F.lulu.obj.rotation.z = 0; if (!quiet && ctx.foot.say) ctx.foot.say(F.lulu.obj, why === "sand" ? SL.sand : pick(SL.off), 2.4); }
    if (!quiet) tone(880, 0.06, "triangle", 0.06);
    emit("telaviv:scooter", { on: false, why, dist: Math.round(R.dist) });
    return true;
}

function rideTick(dt) {
    if (!R.on) return;
    const F = F_(), L = herLocal();
    if (!F || !L || !ctx.foot.active || ctx.state !== "footRun") return hopOff("gone", true);
    // (knocked over, or somebody stops her for a moment: it stands there until she's up again. The ride she had paid for was over, without a word)
    const wait = !!(F.phase && F.phase !== "walk");
    if (wait !== R.wait) { R.wait = wait; if (R.mesh) R.mesh.visible = !wait; if (wait) unwrapLulu(); else R.lastH = F.lulu.obj.rotation.y; }
    if (wait) return;
    const bd = beachDebug && beachDebug.B;
    if ((bd && bd.wet) || L.z > BEACH.PROM1 + 0.6) return hopOff("sand");
    wrapLulu(F);
    // the stretch: her walk × mul, capped; then the same walls she walks into
    const sp = Math.hypot(F.vel.x, F.vel.z);
    if (sp > 0.2 && !F.air) {
        const k = Math.max(0, Math.min(SC.mul - 1, (SC.maxV - sp) / sp));
        F.pos.x += F.vel.x * dt * k; F.pos.z += F.vel.z * dt * k;
        collideAll(F);
        R.dist += sp * (1 + k) * dt;
    }
    // standing on the deck, leaning into the turn
    const o = F.lulu.obj, h = o.rotation.y;
    let dh = h - R.lastH; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
    R.lastH = h;
    const want = Math.max(-0.28, Math.min(0.28, (dt > 0 ? -dh / dt : 0) * 0.07 * Math.min(1, sp / 3)));
    R.lean += (want - R.lean) * Math.min(1, dt * 6);
    o.position.set(F.pos.x, 0.05 + F.y + SC.deck, F.pos.z);
    o.rotation.x = 0; o.rotation.z = R.lean;
    const m = R.mesh;
    if (m) { m.position.set(F.pos.x, 0.05 + F.y, F.pos.z); m.rotation.set(0, h, R.lean * 0.8); }
    // a bell for walkers right ahead
    R.bellT -= dt;
    if (R.bellT <= 0 && sp > 2) {
        const fx = Math.sin(h), fz = Math.cos(h);
        for (const p of CROWD.peds) {
            const dx = p.x - F.pos.x, dz = p.z - F.pos.z, ahead = dx * fx + dz * fz;
            if (ahead > 0.5 && ahead < 5 && Math.abs(dx * fz - dz * fx) < 1.1) { tone(2093, 0.07, "triangle", 0.06); setTimeout(() => tone(2093, 0.09, "triangle", 0.05), 120); R.bellT = SC.bellCd; break; }
        }
        if (R.bellT <= 0) R.bellT = 0.4;
    }
}
on("town:leave", () => hopOff("gone", true));
on("title", () => hopOff("gone", true));

// ── the ✋ spots: rent at a rack · hop off anywhere ──
function rentSpot() {
    let cur = null;
    return {
        r: 2.4, short: "RENT",
        pos() {
            cur = null;
            if (R.on || !inTlv()) return null;
            const L = herLocal(); if (!L) return null;
            cur = nearRack(L); if (!cur) return null;
            const w = toWorld(cur.x, cur.z, {});
            return { x: w.x, z: w.z };
        },
        label: () => `🛴 RENT A SCOOTER · ${SC.fee} 💰`,
        act() { rent(cur); },
    };
}
function offSpot() {
    return {
        r: 3, short: "HOP OFF",
        pos() { if (!R.on || R.wait) return null; const F = F_(); return F ? { x: F.pos.x, z: F.pos.z } : null; },
        label: () => "🛴 HOP OFF",
        act() { hopOff("off"); },
    };
}
let spotsOn = false;
export function scooterSpots() {
    if (spotsOn || !ctx.foot || !ctx.foot.addSpot) return;
    spotsOn = true;
    ctx.foot.addSpot(rentSpot());
    ctx.foot.addSpot(offSpot());
}

// ── 👯 a friend on one: she stood on nothing, running at nine metres a second (d.x.sco = 1 on the snapshot she sends anyway) ──
const PAL = { on: new Map(), last: null, t: 0 };
function palOff(rc) { const m = PAL.on.get(rc); PAL.on.delete(rc); rc.deck = 0; if (m) m.removeFromParent(); }
function pals() {
    const P = ctx.party, live = !!(P && P.active), mine = live && R.on && !R.wait ? 1 : null;
    if (!live) PAL.last = null; else if (mine !== PAL.last) { PAL.last = mine; P.setX("sco", mine); }
    const seen = new Set();
    if (live && inTlv()) for (const u of P.members()) {
        const p = u !== P.uid && P.peer(u), rc = p && p.x && p.x.sco === 1 ? P.remoteCar(u) : null; if (!rc || !rc.shown || !rc.foot || !rc.walker) continue;
        seen.add(rc); let m = PAL.on.get(rc);
        if (!m) { const s = rideMesh(); m = new THREE.Mesh(s.geometry, s.material); m.name = "Tlv_scooter_pal"; m.castShadow = true; m.position.y = -SC.deck; PAL.on.set(rc, m); }
        rc.deck = SC.deck; if (m.parent !== rc.walker.obj) rc.walker.obj.add(m);
    }
    for (const rc of [...PAL.on.keys()]) if (!seen.has(rc)) palOff(rc);
}
on("party:status", () => { PAL.last = null; });          // (a new group hasn't heard)
hook("tick", dt => { if ((PAL.t += dt || 0) < 0.25) return; PAL.t = 0; if (PAL.on.size || PAL.last != null || (ctx.party && ctx.party.active && inTlv())) pals(); });
export const scooterDebug = { PAL, R, SC, RACKS, rent, hopOff };
