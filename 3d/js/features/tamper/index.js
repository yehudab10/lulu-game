// ─────────────────────────────────────────────────────────────────────────
//  features/tamper — 🔌 TAMPERING (roadmap 57, ci/tamper; the owner 2026-12-06: "if a player gets creative they can come
//  across some electrical wires and mess with it in a certain way if they wanna commit a crime more discreetly etc.").
//
//  Things that already stand in the street can be MESSED WITH, and the systems that already exist REACT. Not a menu, not
//  a mission list: she comes across a thing, its ✋ offers something odd, she HOLDS ✋ (a ring fills), and the block
//  changes for a few minutes. Every number is in data.js › THINGS; the pure rules in rules.js.
//
//    🔌 a junction box   → DARK   the block's lamps + lit windows go out, its cameras are blind, a house's cordless phone
//                                 is dead and the family notices her slower, cops see less far at night — but neighbours
//                                 come out with flashlights (eyes at the doors) and a crew comes to fix it
//    🚒 a fire hydrant   → FLOOD  every car in the water crawls (a chase too, both sides), kids play in it (cover); in
//                                 winter it freezes into an ice sheet + a frozen jet
//    🚦 a signal cabinet → JAM    the beacon goes all red: cars queue at the crossing (cops in it too, and her)
//    📸 a camera's lens  → BLIND  a pink spritz from her spray bottle: the camera tickets nobody until a worker cleans it
//
//  Service ctx.tamper: flag(id, x, z) → the live flag of that id covering world (x, z) | null · flags() · sites() ·
//  raise(siteId, opts) (the feature itself + tests; opts.via "phone" = features/phonestore's 📡 Remote) · check(siteId, opts) ·
//  traced(siteId) (the Remote was traced: the bill + one of the 3 a day) · on · debug. Hooks it READS through: law "copSight" / "copLook",
//  cameras "camBlind", homes "homesVisit"; ctx.town.built (lamps, windows), ctx.traffic (speeds), ctx.repairs (the crew),
//  ctx.cityhall.tax (the repair bill), ctx.law (the charge), ctx.mp notes (friends see the flag).
//  Off: Dina, abroad (ctx.region / an "il" town), Shabbos / Yom Tov / quiet days (seasons), the tutorial.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { input, rumble } from "../../input.js";
import * as A from "../../audio.js";
import { spawnPerson } from "../../core/people.js";
import { models } from "../../models.js";
import { toWorld, toLocal, PL, streetPoint, nodeAlong, LANE } from "../town/plan.js";
import { SWITCH, ID, THINGS, TUNE, CHARGES, LINES, CREWS } from "./data.js";
import * as R from "./rules.js";
import { planSites, bakeProps, BEACON, FACES } from "./sites.js";
import { C as CROWD } from "../homes/crowd.js";
import * as FX from "./fx.js";

// ── the switch (the abroad/region.js + bank/data.js way) ─────────────────
const Q = typeof location !== "undefined" ? location.search : "";
const QT = new URLSearchParams(Q).get("tamper");
if (QT === "1" || QT === "on") SWITCH.on = true;
if (QT === "0" || QT === "off") SWITCH.on = false;
if (ctx.TEST && QT == null) SWITCH.on = /[?&]enable=[^&]*\btamper\b/.test(Q);

const SV = store(ID, R.blank());
Object.assign(SV, R.sane(SV));
if (typeof SV.gossip !== "boolean") SV.gossip = false;

export const TM = {
    key: "", T: null, sites: [], lens: [], props: null, beacon: null, mat: null, darkMat: null,
    flags: [], fx: new Map(), near: null, nearW: { x: 0, z: 0 }, nearLabel: null, hold: null, t: 0, t5: 0,
    darkKey: "", bumpers: new Map(), noiseMsg: "", darkW: [], rip: new Map(), flick: [], porchBase: null, lampBase: null, haloBase: null, swapped: [], orphans: [], frizz: null, frizzT: 0, sparks: [], footT: 0,
    force: {}, clock: null, log: [],
};
const log = (ev, d = {}) => { TM.log.push(Object.assign({ ev, t: +ctx.time.toFixed(2) }, d)); if (TM.log.length > 80) TM.log.shift(); emit("tamper:" + ev, d); };
const now = () => (TM.clock ? TM.clock() : ctx.worldClock && ctx.worldClock.now ? ctx.worldClock.now() : Date.now());
const dayKey = () => { const d = TM.force.day ? new Date(TM.force.day) : new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const inTown = () => !!(ctx.town && ctx.town.active && ctx.town.built);
const onFoot = () => !!(ctx.foot && ctx.foot.active && ctx.state === "footRun");
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
const night = () => (TM.force.night != null ? TM.force.night : ctx.atmos && typeof ctx.atmos.night === "number" ? ctx.atmos.night : 0);
function holy() {
    if (TM.force.holy != null) return TM.force.holy;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov || d.quiet)); } catch (e) { return false; }
}
const abroad = () => !!(ctx.region && ctx.region.abroad) || !!(ctx.town && ctx.town.def && ctx.town.def.region && ctx.town.def.region !== "us");
/** The world reads flags (hers and friends'). */
export const on_ = () => SWITCH.on && !dina();
/** She can DO it. */
export const live = () => on_() && inTown() && !abroad() && !holy() && !(ctx.G && ctx.G.tutorial);
const townId = () => (ctx.town && ctx.town.id) || "";
const hasItem = id => { try { const b = ctx.houseitems && ctx.houseitems.bag; return !!(b && b.some(x => x.id === id)) || (ctx.houseitems && ctx.houseitems.hand === id); } catch (e) { return false; } };
const _l = {}, _w = {}, _v = new THREE.Vector3(), _c = new THREE.Color(), _Y = new THREE.Vector3(0, 1, 0);
/** The signal's lenses: dim (off) and lit, red · amber · green. */
const DIM = [0x3a0d0a, 0x3a2a08, 0x0b2a12], LIT = [0xff2a1a, 0xffb300, 0x2bd96b];
function herPos() { return onFoot() && ctx.foot.pos ? ctx.foot.pos : ctx.car.pos; }
function bubble(text, obj, dur = 2.6) {
    if (!text || !obj || ctx.skipping) return false;
    try {
        if (ctx.banter && ctx.banter.bubble && ctx.banter.bubble(text, obj, { dur, y: 2.1, cls: "nice" })) return true;
        if (ctx.foot && ctx.foot.say) return !!ctx.foot.say(obj, text, dur);
    } catch (e) { /* none */ }
    return false;
}
const lulu = text => { try { if (onFoot() && ctx.foot.obj) return ctx.foot.say(ctx.foot.obj, text, 2.6); if (ctx.banter && ctx.banter.say) return ctx.banter.say(text); } catch (e) { /* */ } return false; };
const sfx = (k, w = 0) => { try { if (!ctx.skipping) A.sfxFoley(k, w); } catch (e) { /* no audio */ } };

// ── the town's sites + props ─────────────────────────────────────────────
function dropTown() {
    for (const s of TM.bumpers.values()) s.pc = null;          // (a parked car hangs on its whole town: 59 MB of a Midwood long gone; bumperNear gives it the car that stands there now)
    for (const f of TM.flags) dropFx(f);
    restoreDark();
    if (TM.props) { TM.props.removeFromParent(); TM.props.geometry.dispose(); }
    if (TM.beacon) { TM.beacon.removeFromParent(); TM.beacon.geometry.dispose(); TM.beacon.material.dispose(); TM.beacon.dispose(); }
    if (TM.halo) { TM.halo.removeFromParent(); TM.halo.geometry.dispose(); TM.halo.material.dispose(); TM.halo = null; }
    TM.props = TM.beacon = null; TM.sites = []; TM.lens = []; TM.lensSrc = null; TM.T = null; TM.key = ""; TM.near = null; TM.lampBase = TM.haloBase = null; TM.darkKey = "";
}
function buildTown() {
    const T = ctx.town.built;
    if (!T || !T.root) return;
    const key = `${townId()}@${Math.round(PL.ORIGIN.x)},${Math.round(PL.ORIGIN.z)}`;
    if (TM.T === T && TM.key === key) return;
    dropTown();
    TM.T = T; TM.key = key;
    if (abroad()) return;            // (Israel's towns: later)
    TM.sites = planSites(townId(), PL, T.spots || {});
    if (!TM.mat) TM.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, metalness: 0.2 });
    TM.props = bakeProps(TM.sites, TM.mat);
    if (TM.props) T.root.add(TM.props);
    const cabs = TM.sites.filter(s => s.kind === "cabinet");
    if (cabs.length) {
        // the lenses: 4 faces × red / amber / green per crossing, ONE instanced mesh (a colour each: lit / dim)
        const geo = new THREE.CylinderGeometry(BEACON.lr, BEACON.lr, 0.05, 14); geo.rotateX(Math.PI / 2);
        const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: "#ffffff" }), cabs.length * 12);
        const M = new THREE.Matrix4(), q = new THREE.Quaternion(), s1 = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
        cabs.forEach((s, i) => {
            s.bi = i; s.st = "";
            FACES.forEach(([dx, dz], fi) => BEACON.lens.forEach((ly, li) => {
                q.setFromAxisAngle(_Y, Math.atan2(dx, dz));
                p.set(s.node.x + dx * (BEACON.half + 0.04), BEACON.y + ly, s.node.z + dz * (BEACON.half + 0.04));
                const k = i * 12 + fi * 3 + li;
                m.setMatrixAt(k, M.compose(p, q, s1)); m.setColorAt(k, _c.setHex(DIM[li]));
            }));
        });
        m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true;
        m.name = "tamperBeacons";
        T.root.add(m); TM.beacon = m;
        // its glow at night (one Points: a soft halo round each lamp, the lamp's colour)
        const pg = new THREE.BufferGeometry();
        pg.setAttribute("position", new THREE.Float32BufferAttribute(cabs.flatMap(s => [s.node.x, BEACON.y, s.node.z]), 3));
        pg.setAttribute("color", new THREE.Float32BufferAttribute(new Array(cabs.length * 3).fill(0), 3));
        const pm = new THREE.PointsMaterial({ map: FX.shared().glow, size: 3.6, sizeAttenuation: true, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
        TM.halo = new THREE.Points(pg, pm); TM.halo.name = "tamperBeaconGlow";
        T.root.add(TM.halo);
    }
    log("built", { town: townId(), n: TM.sites.length });
}
/** The speed cameras' poles in this town, as lens sites (cameras builds them a little after the town). */
function lensSites() {
    const cams = ctx.cameras && ctx.cameras.debug && ctx.cameras.debug.CM ? ctx.cameras.debug.CM.cams : [];
    if (TM.lensSrc === cams && TM.lensN === cams.length && TM.lensT === townId()) return;
    TM.lensSrc = cams; TM.lensN = cams.length; TM.lensT = townId();
    TM.lens = cams.filter(c => c.town === townId() && c.key !== "yeshiva").map(c => {
        const L = toLocal(c.x, c.z, {}), yaw = c.group ? c.group.rotation.y - PL.ROT : 0;
        return { id: `${townId()}:lens:${Math.round(L.x)}:${Math.round(L.z)}`, kind: "lens", lx: Math.round(L.x * 10) / 10, lz: Math.round(L.z * 10) / 10,
            nx: -Math.sin(yaw), nz: -Math.cos(yaw), yaw, street: c.where, cam: c };     // (n: her side — BEHIND the lens; the lens faces the street)
    });
}
const allSites = () => TM.sites.concat(TM.lens);
/** How far out from the thing she stands to work it (m). */
const standOff = s => (s.kind === "lens" ? 0.6 : s.kind === "alarm" ? 0 : 0.9);
const siteById = id => allSites().find(s => s.id === id) || TM.bumpers.get(id) || null;
/** Where a flag's middle is (town-local): the block round the box, the flood in the lane, the crossing, the lens. */
function centreOf(s) { return s.kind === "hydrant" ? { lx: s.fx, lz: s.fz } : s.kind === "cabinet" ? { lx: s.node.x, lz: s.node.z } : { lx: s.lx, lz: s.lz }; }

// ── finding it: ONE ✋ spot for the nearest thing (only close + standing still) ──
const SPOT = {
    r: TUNE.reach, ahead: false,
    // (standing still right at it: its ✋ wins over a parked car beside it. Only right AT it: from three metres off it won over the stairs
    //  to the Q, the lawyer, the goat's rope she stood at)
    get first() { const p = ctx.foot && ctx.foot.pos; return !!(TM.near && p && Math.hypot(TM.nearW.x - p.x, TM.nearW.z - p.z) <= 1.1); },
    pos() { return TM.near ? TM.nearW : null; },
    label() { return TM.near && !TM.hold ? TM.nearLabel : null; },
    act() { if (TM.near) begin(TM.near); },
};
function findNear() {
    TM.near = null;
    if (!live() || !onFoot() || ctx.foot.phase !== "walk" || TM.hold) return;
    const v = ctx.foot.vel;
    if (v && Math.hypot(v.x, v.z) > TUNE.stopped && !TM.force.anySpeed) return;
    const P = toLocal(ctx.foot.pos.x, ctx.foot.pos.z, _l);
    let best = null, bd = 3.2;
    for (const s of allSites()) {
        const o9 = standOff(s), sx = s.lx + s.nx * o9, sz = s.lz + s.nz * o9, d = Math.hypot(P.x - sx, P.z - sz);
        if (d < bd) { bd = d; best = s; }
    }
    const bp = bumperNear(P, bd);
    if (bp) best = bp;
    if (!best) return;
    const res = R.check(SV, best.kind, best.id, now(), dayKey(), TM.flags, hasItem);
    if (res === "live") return;           // (it's still messed with: nothing to do)
    TM.near = best;
    const ob = standOff(best), w = toWorld(best.lx + best.nx * ob, best.lz + best.nz * ob, {});
    TM.nearW.x = w.x; TM.nearW.z = w.z;
    TM.nearLabel = res === "" ? THINGS[best.kind].label : "✋ LOOK";
}

/** 🚗 Landing 2: a parked car's BUMPER end (the door side stays the hotwire's ✋). → a site, or null. */
function bumperNear(P, within) {
    const T = TM.T;
    if (!T || !T.pcars || (ctx.rob && ctx.rob.atGlove && ctx.rob.atGlove())) return null;      // (features/robbery: a glovebox is looked into from the back end)
    let best = null, bd = Math.min(within, THINGS.alarm.react.bump);
    for (const pc of T.pcars) {
        if (pc.gone || Math.abs(pc.x - P.x) > 6 || Math.abs(pc.z - P.z) > 6) continue;
        const fx = Math.sin(pc.rot), fz = Math.cos(pc.rot), e = (pc.off || 1.2) * 2 + 0.25;
        for (const k of [1, -1]) {
            const bx = pc.x + fx * e * k, bz = pc.z + fz * e * k, d = Math.hypot(P.x - bx, P.z - bz);
            if (d < bd) { bd = d; best = { pc, bx, bz, k, fx, fz }; }
        }
    }
    if (!best) return null;
    const pc = best.pc, id = `${townId()}:alarm:${Math.round(pc.x)}:${Math.round(pc.z)}`;
    let s = TM.bumpers.get(id);
    if (!s) {
        s = { kind: "alarm", id, pc, lx: best.bx, lz: best.bz, nx: best.fx * best.k, nz: best.fz * best.k, yaw: pc.rot, street: blockName(best.bx, best.bz), block: `${Math.round(pc.x / 60)}:${Math.round(pc.z / 60)}` };
        TM.bumpers.set(id, s);
        if (TM.bumpers.size > 40) TM.bumpers.delete(TM.bumpers.keys().next().value);
    }
    s.pc = pc;             // (the town may have been built anew since: this one's car)
    return s;
}
/** The street a town-local point is on (the nearest site's street — they're named from the plan). */
function blockName(lx, lz) {
    let b = null, bd = 1e9;
    for (const s of TM.sites) { const d = Math.hypot(s.lx - lx, s.lz - lz); if (d < bd && s.street) { bd = d; b = s.street; } }
    return b || "the block";
}

// ── doing it: a HOLD (a ring fills while she holds ✋; let go = she stops) ──
function begin(site) {
    const kind = site.kind, T = THINGS[kind];
    const res = R.check(SV, kind, site.id, now(), dayKey(), TM.flags, hasItem);
    if (res === "need") { lulu(LINES.need[T.need]); return false; }
    if (res === "cool") { lulu(LINES.cool[kind]); return false; }
    if (res === "edge") { lulu(pick(LINES.edge)); return false; }
    if (res) return false;
    const ring = FX.ring();
    ring.position.set(site.lx, kind === "lens" ? 3.3 : kind === "hydrant" || kind === "alarm" ? 1.5 : 2.35, site.lz);
    if (TM.T) TM.T.root.add(ring);
    // (the lens: was she in FRONT of it when she started? then it got her picture first)
    let front = false;
    if (kind === "lens") { const P = toLocal(ctx.foot.pos.x, ctx.foot.pos.z, _l); const dx = P.x - site.lx, dz = P.z - site.lz, d = Math.hypot(dx, dz) || 1; front = -(dx * site.nx + dz * site.nz) / d > T.react.front; }
    const h = TM.hold = { site, t: 0, rel: 0, ring, front, beat: 0 };
    try { ctx.foot.pose(12, { secs: 3 }); } catch (e) { /* */ }
    sfx("click");
    const ok = ctx.foot.script({
        update(dt, P, F) {
            if (TM.hold !== h) return false;
            if (!live()) { endHold(h); return false; }
            const held = input.interactHeld || TM.force.hold;
            if (held) { h.t += dt; h.rel = 0; } else if ((h.rel += dt) > 0.18) { endHold(h); lulu(LINES.stop); log("stop", { kind }); return false; }
            // face it, reach for it (the hydrant: both hands on the wheel)
            const w = toWorld(site.lx, site.lz, _w), o = F.lulu.obj;
            o.rotation.y = Math.atan2(w.x - o.position.x, w.z - o.position.z);
            F.lulu.update(dt, kind === "hydrant" ? { stop: true } : { point: true });
            if (kind === "hydrant" || kind === "box" || kind === "alarm") o.rotation.z = Math.sin(h.t * 18) * 0.03;
            const k = Math.min(1, h.t / T.hold);
            h.ring.userData.set(k);
            if (Math.floor(h.t / 0.45) !== h.beat) { h.beat = Math.floor(h.t / 0.45); sfx(kind === "box" ? "click" : kind === "hydrant" ? "squeak" : kind === "cabinet" ? "beep" : kind === "alarm" ? "thud" : "whoosh"); rumble(0.15, 0.2, 60); }
            if (k >= 1) { o.rotation.z = 0; endHold(h); finish(site, { front: h.front }); return false; }
            return true;
        },
        abort() { endHold(h); },
    });
    if (!ok) { endHold(h); return false; }
    log("begin", { kind, site: site.id });
    return true;
}
function endHold(h) {
    if (h.ring) h.ring.userData.drop();
    h.ring = null;
    if (TM.hold === h) TM.hold = null;
    try { ctx.foot.pose(0); } catch (e) { /* */ }
    if (ctx.foot && ctx.foot.obj) ctx.foot.obj.rotation.z = 0;
}

/** It's done: the flag, the crew, who saw, what went wrong. → flag */
function finish(site, o = {}) {
    const kind = site.kind, T = THINGS[kind], t = now();
    // (o.via "phone": features/phonestore's 📡 Remote, from across the street — nothing zaps / soaks her, nobody SAW her;
    //  the Remote's own risk is its trace bar → traced())
    const phone = o.via === "phone";
    const wrong = phone ? false : TM.force.wrong != null ? !!TM.force.wrong : R.goesWrong(kind, Math.random());
    const c = centreOf(site);
    const f = R.raise(SV, kind, site.id, t, dayKey(), { town: townId(), lx: c.lx, lz: c.lz, wrong });
    f.street = site.street;
    TM.flags.push(f);
    saveSoon();
    share(f);
    crew(f);
    emit("stat", { id: "tamperDone", n: 1 });
    if (!SV.found) SV.found = {};
    if (!SV.found[kind]) { SV.found[kind] = true; emit("stat", { id: "tamperFound", n: 1 }); }
    lulu(wrong ? pick(LINES.wrong[T.wrongKind]) : T.decoy ? pick(LINES[kind] || [""]) : pick(LINES.done[kind]));
    if (wrong) goneWrong(site, f);
    if (kind === "alarm") alarmGoes(site, f);
    // who SAW it: a cop → a chase with its charge; a camera (its front side) → her photo → identified
    const w = toWorld(site.lx, site.lz, {});
    const cop = phone ? null : copSaw(w.x, w.z);
    if (phone) f.via = "phone";
    else if (cop) {
        f.seen = true; f.by = "cop"; bill(f);
        let ok = false;
        try { ok = !!(ctx.foot && ctx.foot.startChase && ctx.foot.startChase({ x: cop.x, z: cop.z }, { charges: [T.charge] })); } catch (e) { console.error("[tamper] chase", e); }
        log("cop", { kind, chase: ok, charge: T.charge });
    } else if (!phone && ((kind === "lens" && o.front) || camSaw(site))) {
        f.seen = true; f.by = "camera"; bill(f);
        setTimeout(() => lulu(LINES.camPhoto), 1400);
        log("camera", { kind });
    }
    log("raise", { kind, site: site.id, id: f.id, wrong, a: f.a, b: f.b, seen: f.seen, via: f.via || "hand" });
    return f;
}
function copSaw(x, z) {
    if (TM.force.cop != null) return TM.force.cop ? { x: x + 15, z: z + 3 } : null;
    try { if (ctx.law && ctx.law.copSees && ctx.law.copSees(x, z, TUNE.copSight)) return { x, z }; } catch (e) { /* no law */ }
    const T = ctx.town, pat = T && T.debug && T.debug.C && T.debug.C.patrol;
    if (pat && !pat.hit && ctx.traffic.cars.includes(pat) && !patrolBusy(pat)) {
        const d = Math.hypot(pat.x - x, pat.z - z);
        if (d < TUNE.copSight && (d < 12 || !(T.blocksSight && T.blocksSight(pat.x, pat.z, x, z)))) return { x: pat.x, z: pat.z };
    }
    return null;
}
/** A speed camera (not blind, not the one she's covering) with her in front of it, close. */
function camSaw(site) {
    if (TM.force.cam != null) return TM.force.cam;
    if (!ctx.cameras || !ctx.cameras.debug) return false;
    const p = herPos();
    for (const L0 of TM.lens) {
        if (L0 === site || camBlindAt(L0.cam)) continue;
        const c = L0.cam, dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz);
        if (d > TUNE.camSee) continue;
        const yaw = c.group ? c.group.rotation.y : 0;
        if ((dx * Math.sin(yaw) + dz * Math.cos(yaw)) / (d || 1) > 0.3) return true;
    }
    return false;
}
/** The repair bill on City Hall's ledger (once a flag; a bill, never a block — golden rule 13). */
function bill(f) {
    if (f.billed || !f.mine) return;
    f.billed = true;
    const T = THINGS[f.kind];
    try {
        const X = ctx.cityhall && ctx.cityhall.tax;
        if (X && X.addLine) X.addLine("fee", T.billWhat(f.street || "your street"), T.bill, { tamper: f.kind });
        if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) ctx.phone.inbox.post({ from: "City Hall", emoji: "🏛️", color: "#455A64", msg: LINES.bill(T.name), thread: "City Hall", dur: 4 });
    } catch (e) { console.error("[tamper] bill", e); }
    log("bill", { kind: f.kind, amount: T.bill });
}

// ── going wrong (the fun half): cartoon, never graphic ───────────────────
function goneWrong(site, f) {
    const kind = site.kind;
    if (kind === "box") {
        const sp = FX.sparks(site.lx, 1.4, site.lz);
        if (TM.T) TM.T.root.add(sp.obj);
        TM.sparks.push(sp);
        sfx("crunch"); rumble(0.8, 0.9, 260);
        if (ctx.foot && ctx.foot.obj) {
            if (!TM.frizz) { TM.frizz = FX.frizz(); }
            ctx.foot.obj.add(TM.frizz);
            TM.frizzT = TUNE.frizz;
        }
        stagger(site, 0.6, 1.2);
    } else if (kind === "hydrant") {
        sfx("splash"); rumble(0.5, 0.5, 300);
        stagger(site, 0.8, 3.2);
    } else if (kind === "cabinet") {
        f.beep = true;
        sfx("beep");
    } else if (kind === "lens") {
        sfx("whoosh");
        stagger(site, 0.9, 0.4);
    } else if (kind === "alarm") {
        sfx("thud");
        stagger(site, 0.7, 0.6);
    }
    log("wrong", { kind });
}
/** She's knocked back from the thing (dist m over sec s) — a short scripted moment, then she's hers again. */
function stagger(site, sec, dist) {
    const w = toWorld(site.lx, site.lz, {});
    let t = 0;
    try {
        ctx.foot.script({ update(dt, P, F) {
            t += dt;
            const o = F.lulu.obj, dx = F.pos.x - w.x, dz = F.pos.z - w.z, d = Math.hypot(dx, dz) || 1;
            const k = Math.max(0, 1 - t / sec) * (dist / sec) * 1.6;
            F.pos.x += dx / d * k * dt; F.pos.z += dz / d * k * dt;
            o.position.x = F.pos.x; o.position.z = F.pos.z;
            o.rotation.z = Math.sin(t * 24) * 0.12 * (1 - t / sec);
            F.lulu.update(dt, { facepalm: t > sec * 0.4 });
            if (t >= sec) { o.rotation.z = 0; return false; }
            return true;
        }, abort() { if (ctx.foot.obj) ctx.foot.obj.rotation.z = 0; } });
    } catch (e) { /* not on foot */ }
}

// ── 🚗 the decoy: the alarm goes off — everyone in range looks THERE for its seconds ──
function alarmGoes(site, f) {
    f.works = R.alarmWorks(SV, site.block, dayKey());
    if (!f.works) f.dud = true;
    saveSoon();
    const pc = site.pc, fp = pc && pc.fp;
    const obj = fp && fp.obj;
    if (fp) fp.alarmT = 2.5;                       // (foot rocks it on its springs)
    try { if (obj) emit("town:parkedHit", { impact: 3, key: pc.shape ? "pk_" + pc.shape : pc.key, obj, alarm: true }); } catch (e) { console.error("[tamper] alarm", e); }
    if (!obj) sfx("honk");
    log("alarm", { site: site.id, works: f.works });
}
/** The owner (in a bathrobe, from the nearest door) + the street's people turning to look. */
function decoyFx(f, X) {
    if (X.ownerDone) return;
    X.ownerDone = true;
    const c = toWorld(f.lx, f.lz, {});
    let door = null, bd = 30;
    for (const h of (CROWD && CROWD.homes) || []) { if (!h.door) continue; const d = Math.hypot(h.door.x - c.x, h.door.z - c.z); if (d < bd) { bd = d; door = h; } }
    const p = person("npcWoman", { Shirt: "#EC407A", Pants: "#EC407A", Skirt: "#EC407A" });      // (the bathrobe: pink, head to toe)
    if (p) {
        const at = door ? { x: door.door.x + (door.nx || 0) * 1.2, z: door.door.z + (door.nz || 0) * 1.2 } : { x: c.x + 4, z: c.z + 3 };
        p.obj.position.set(at.x, 0, at.z);
        p.obj.rotation.y = Math.atan2(c.x - at.x, c.z - at.z);
        X.owner = p; X.ownerT = THINGS.alarm.react.owner;
        setTimeout(() => { if (X.owner === p) bubble(f.dud ? pick(LINES.again) : pick(LINES.owner), p.obj, 2.8); }, 900);
    }
}
function decoyTick(f, X, dt) {
    if (X.owner) {
        X.owner.update(dt, { point: !f.dud, facepalm: !!f.dud });
        if ((X.ownerT -= dt) <= 0) { X.owner.obj.removeFromParent(); X.owner = null; }
    }
    if (f.dud || (X.lookT = (X.lookT || 0) - dt) > 0) return;
    X.lookT = 0.5;
    const c = toWorld(f.lx, f.lz, {});
    let n = 0;
    // homes' crowd: everyone within its radius turns to look at the car
    for (const p of (CROWD && CROWD.peds) || []) {
        if (p.x == null || Math.hypot(p.x - c.x, p.z - c.z) > f.r) continue;
        p.lookAt = { x: c.x, z: c.z }; p.lookAtT = 1.2; n++;
        if (n === 1 && !X.said) { X.said = 1; if (p.obj) bubble(pick(LINES.lookThere), p.obj, 2); }
    }
    // a dark block's flashlights swing round to the car too
    for (const [g, Y] of TM.fx) if (g.id === "dark") for (const q of Y.people) {
        const o = q.obj.position;
        if (Math.hypot(o.x - c.x, o.z - c.z) <= f.r) { q.yaw0 = Math.atan2(c.x - o.x, c.z - o.z); n++; }
    }
    X.lookers = Math.max(X.lookers || 0, n);
}

// ── 📞 the noise complaint (📱 📞 Contacts › 🚓 Precinct: a row on a menu, never a pop-up) ──
function nextStreet() {
    const P = toLocal(herPos().x, herPos().z, _l);
    const mine = blockName(P.x, P.z);
    let b = null, bd = 1e9;
    for (const s of TM.sites) { if (!s.street || s.street === mine) continue; const d = Math.hypot(s.lx - P.x, s.lz - P.z); if (d < bd) { bd = d; b = s.street; } }
    return b || "the next block";
}
/** She calls it in. → "go" | "cop" | "deaf" | "busy" | "" (nothing: not here / not now) */
function callNoise() {
    if (!live()) return "";
    const site = `${townId()}:noise`, t = now();
    const res = R.check(SV, "noise", site, t, dayKey(), TM.flags, hasItem);
    if (res === "live" || res === "cool") { TM.noiseMsg = LINES.noiseRow.busy; return "busy"; }
    const out = R.callOutcome(SV, dayKey());
    saveSoon();
    const st = nextStreet();
    if (out === "go") {
        if (res === "edge") { TM.noiseMsg = LINES.calls.deaf; return "deaf"; }
        const P = toLocal(herPos().x, herPos().z, _l);
        const f = R.raise(SV, "noise", site, t, dayKey(), { town: townId(), lx: P.x, lz: P.z });
        f.street = st;
        TM.flags.push(f); saveSoon(); share(f);
        TM.noiseMsg = SV.calls >= THINGS.noise.react.believe ? LINES.calls.doubt : LINES.calls.go(st);
        // (the patrol car lights up and is off: patrolBlind says it sees nothing till it's back)
        const T = ctx.town, pat = T && T.debug && T.debug.C && T.debug.C.patrol;
        if (pat) pat.flash = 1;
        log("call", { out, street: st });
        return "go";
    }
    if (out === "cop") {
        TM.noiseMsg = LINES.calls.cop;
        const T = THINGS.noise, f = R.mkFlag("noise", site, t, t + 1000, { town: townId() }, true);
        f.street = st; f.seen = true; bill(f);
        const h = herPos();
        try {
            if (onFoot() && ctx.foot.startChase) ctx.foot.startChase({ x: h.x + 22, z: h.z + 8 }, { charges: [T.charge] });
            else if (ctx.law && ctx.law.startChase) ctx.law.startChase(T.charge, { msg: "🚓 THE PRECINCT CALLED BACK", heat: 1 });
        } catch (e) { console.error("[tamper] call cop", e); }
        log("call", { out });
        return "cop";
    }
    TM.noiseMsg = LINES.calls.deaf;
    log("call", { out });
    return "deaf";
}
function noisePin() {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        const esc = x => String(x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
        ctx.phone.addPin({
            id: "tamperNoise", order: 66, visible: () => live() && !(ctx.party && ctx.party.active),
            row: () => ({ icon: "🚓", color: "#1A3A6B", title: LINES.noiseRow.title, sub: LINES.noiseRow.sub(nextStreet()) }),
            render(el, api) {
                el.innerHTML = `<button class="btn lp-row" id="tpNoise"><span class="lp-av">📞</span><span class="lp-tx"><b>${esc(LINES.noiseRow.sub(nextStreet()))}</b><small>The non-emergency line</small></span></button>${TM.noiseMsg ? `<p class="lp-note">${esc(TM.noiseMsg)}</p>` : ""}`;
                const b = el.querySelector("#tpNoise");
                if (b) b.addEventListener("click", () => { callNoise(); if (api && api.refresh) api.refresh(); });
            },
        });
    } catch (e) { console.warn("[tamper] phone", e); }
}

// ── the crew (ctx.repairs: the van turns up at b − lead, the thing is fixed at b) ──
function registerCrews() {
    if (!ctx.repairs || !ctx.repairs.add) return;
    for (const [kind, T] of Object.entries(THINGS)) {
        const C = CREWS[T.crew];
        if (!C) continue;                    // (a decoy: nothing to fix)
        ctx.repairs.add("tamper_" + kind, {
            dur: T.flag.min * 60, lead: TUNE.lead,
            vehicle: { model: C.vehicle }, models: ["npcMan"],
            crew: () => [{ model: "npcMan", colors: C.colors, role: "work" }],
            lines: { arrive: C.arrive, work: C.work, again: C.again, done: C.done },
            fix: r => endSite(r.key),
        });
    }
}
function crew(f) {
    try {
        if (!ctx.repairs || !ctx.repairs.note || !ctx.enabled("repairs") || !THINGS[f.kind].crew) return;
        const s = siteById(f.site);
        ctx.repairs.note({ kind: "tamper_" + f.kind, key: f.site, since: f.a, until: f.b, at: { town: f.town, lx: s ? s.lx : f.lx, lz: s ? s.lz : f.lz, lh: s ? s.yaw : 0 } });
    } catch (e) { console.error("[tamper] crew", e); }
}
/** The crew's done (or tests): the flag at that site ends now. */
function endSite(site) {
    const t = now();
    for (const f of TM.flags) if (f.site === site && f.b > t) f.b = t;
    tickFlags(t);
}

// ── 🌍 multiplayer: a flag is world state — the relay's room notes (the streets' hydrant way; ≤ 3 a real day) ──
function share(f) {
    try {
        if (!ctx.mp || !ctx.mp.note || !ctx.mp.memoryOn || !ctx.mp.memoryOn()) return;
        const k = ctx.mp.memKey("tp", f.site);
        if (k) ctx.mp.note(k, R.toNote(f), f.b - now() + TUNE.mpTtl);
        log("share", { site: f.site });
    } catch (e) { console.error("[tamper] share", e); }
}
on("mp:note", ({ k, d, mine } = {}) => {
    if (mine || !d || d.tp !== 1 || !SWITCH.on) return;
    try { if (!ctx.mp || ctx.mp.memKey("tp", d.s) !== k) return; } catch (e) { return; }
    const f = R.fromNote(d, now());
    if (!f || TM.flags.some(x => x.site === f.site && x.b >= f.b - 500)) return;
    f.street = (siteById(f.site) || {}).street || "";
    TM.flags.push(f);
    crew(f);
    log("friend", { site: f.site, kind: f.kind });
});

// ── what the flags DO (the systems that already exist read them) ─────────
function flagAtW(id, x, z) {
    if (!on_() || !TM.flags.length || !inTown()) return null;
    const L = toLocal(x, z, _l);
    return R.flagAt(TM.flags, id, townId(), L.x, L.z, now());
}
function camBlindAt(cam) {
    if (!cam) return false;
    return !!(flagAtW("blind", cam.x, cam.z) || flagAtW("dark", cam.x, cam.z));
}
hook("camBlind", cam => camBlindAt(cam));
hook("copSight", (ax, az, bx, bz) => {
    if (night() < 0.4) return undefined;
    const f = flagAtW("dark", bx, bz);
    if (f && Math.hypot(ax - bx, az - bz) > THINGS.box.react.copSee) return false;
    return undefined;
});
/** A live decoy / call (not a dud) whose radius holds world (x, z). */
function lookingAway(x, z) {
    if (!on_() || !TM.flags.length || !inTown()) return null;
    const L = toLocal(x, z, _l), t = now();
    for (const f of TM.flags) {
        if ((f.id !== "decoy" && f.id !== "away") || f.dud || f.town !== townId() || !(f.b > t) || f.a > t) continue;
        if (Math.hypot(L.x - f.lx, L.z - f.lz) <= f.r) return f;
    }
    return null;
}
/** The town's patrol car: off to a noise call (the whole time) or looking at a car alarm near it. */
function patrolBusy(p) {
    const f = p && lookingAway(p.x, p.z);
    if (!f) return false;
    if (f.id === "away") return true;
    const h = herPos();
    return Math.hypot(p.x - h.x, p.z - h.z) > THINGS.alarm.react.her;
}
hook("patrolBlind", p => patrolBusy(p));
hook("copSight", (ax, az, bx, bz) => {
    // a car alarm: every cop near it is looking THERE (unless she's right by him)
    const f = lookingAway(ax, az);
    if (f && f.id === "decoy" && Math.hypot(ax - bx, az - bz) > THINGS.alarm.react.her) return false;
    return undefined;
});
hook("copLook", () => {
    if (!TM.flags.length || !inTown()) return 1;
    const p = herPos();
    let m = 1;
    if (night() >= 0.4 && flagAtW("dark", p.x, p.z)) m *= THINGS.box.react.copLook;
    if (flagAtW("flood", p.x, p.z)) m *= THINGS.hydrant.react.copLook;
    const j = flagAtW("jam", p.x, p.z);
    if (j && j.beep) m *= THINGS.cabinet.react.beepLook;
    return m;
});
hook("homesVisit", V => {
    try {
        const ap = V && V.home && V.home.ap;
        if (!ap || !flagAtW("dark", ap.x, ap.z)) return;
        V.noPhone = true;                                     // (the power's out: the cordless is dead)
        if (night() >= 0.4) V.hush = (V.hush || 1) * THINGS.box.react.hush;
        V.tamperDark = true;
        log("house", { key: V.home.key, hush: V.hush });
    } catch (e) { console.error("[tamper] house", e); }
});

// THE DARK BLOCK — everything that glows in it goes out: the street lamps (pools + halos + their globes), every lit window
// on every building that fronts it (a cluster counts if any of it is inside — no half-lit facades), the porch lights
// (homes' crowd), the shops' light on the pavement (storefronts' "shopDark" hook). It goes in a RIPPLE out from the box
// (TUNE.ripple s) and comes back with a FLICKER (TUNE.flicker s) when the crew's done.
function restoreDark() {
    const T = TM.T;
    if (T && TM.lampBase && T.pools) { T.pools.instanceMatrix.array.set(TM.lampBase); T.pools.instanceMatrix.needsUpdate = true; }
    if (T && TM.haloBase && T.halos) { T.halos.geometry.attributes.position.array.set(TM.haloBase); T.halos.geometry.attributes.position.needsUpdate = true; }
    for (const m of TM.swapped) if (m.userData.tampOrig) { m.material = m.userData.tampOrig; m.userData.tampOrig = null; }
    TM.swapped = [];
    const PB = TM.porchBase;
    if (PB && PB.obj && PB.off) { PB.obj.geometry.attributes.position.array.set(PB.arr); PB.obj.geometry.attributes.position.needsUpdate = true; PB.off = 0; }
    if (TM.darkW.length) { TM.darkW = []; relightShops(); }
}
function relightShops() { try { if (ctx.storefronts && ctx.storefronts.relight) ctx.storefronts.relight(); } catch (e) { /* no shops */ } }
/** World (x, z) inside the dark as it stands now (the ripple so far)? */
function inDarkW(x, z) { for (const d of TM.darkW) if (Math.hypot(x - d.x, z - d.z) <= d.reach) return true; return false; }
hook("shopDark", fa => !!(fa && TM.darkW.length && inDarkW(fa.x, fa.z)));
const _zero = new THREE.Matrix4().makeScale(0, 0, 0);
/** The dark flags now, each with how far its ripple has got (0…1) — + the ones flickering back on. */
function darkNow() {
    const t = now(), town = townId(), out = [];
    for (const f of TM.flags) {
        if (f.id !== "dark" || f.town !== town || !(f.b > t) || f.a > t) continue;
        let r0 = TM.rip.get(f);
        if (r0 == null) {
            // (seen fresh: the ripple + the pop; a flag that's long been on — a friend's, a reload — is simply dark)
            r0 = t - f.a > 4000 ? -99 : TM.t;
            TM.rip.set(f, r0);
            if (r0 > -99) popAt(f);
        }
        const p = TM.force.rip != null ? TM.force.rip : Math.min(1, (TM.t - r0) / TUNE.ripple);
        out.push({ f, p });
    }
    for (let i = TM.flick.length - 1; i >= 0; i--) {
        const k = TM.flick[i], e = TM.t - k.t0;
        if (e > TUNE.flicker || k.f.town !== town) { TM.flick.splice(i, 1); continue; }
        // (off · on · off · on · off · ON: the lamps stutter back)
        if (e < 0.12 || (e > 0.22 && e < 0.3) || (e > 0.42 && e < 0.62)) out.push({ f: k.f, p: 1 });
    }
    return out;
}
function popAt(f) {
    const s = siteById(f.site);
    sfx("pop"); sfx("crunch", 0.05); rumble(0.25, 0.3, 90);
    if (s && TM.T) { const sp = FX.sparks(s.lx, 1.4, s.lz); TM.T.root.add(sp.obj); TM.sparks.push(sp); }
    log("pop", { site: f.site });
}
function applyDark() {
    const T = TM.T;
    if (!T) return;
    const D = darkNow();
    const key = D.map(d => `${d.f.site}@${d.p.toFixed(2)}`).join("|");
    if (key === TM.darkKey) return;
    TM.darkKey = key;
    restoreDark();
    if (!D.length) { log("light"); return; }
    if (T.pools && !TM.lampBase) TM.lampBase = T.pools.instanceMatrix.array.slice();
    if (T.halos && !TM.haloBase) TM.haloBase = T.halos.geometry.attributes.position.array.slice();
    if (!TM.darkMat) TM.darkMat = new THREE.MeshStandardMaterial({ vertexColors: true, color: "#2c3440", roughness: 0.35, metalness: 0.1 });
    // how far out from each box it's dark right now (local + world)
    const reach = d => Math.min(d.f.r, d.p * (d.f.r + 14));
    const inL = (x, z) => D.some(d => Math.hypot(x - d.f.lx, z - d.f.lz) <= reach(d));
    TM.darkW = D.map(d => { const w = toWorld(d.f.lx, d.f.lz, {}); return { x: w.x, z: w.z, reach: reach(d) }; });
    let off = 0;
    (T.lamps || []).forEach((l, k) => {
        if (!inL(l.x, l.z)) return;
        off++;
        if (T.pools) T.pools.setMatrixAt(k, _zero);
        if (T.halos) T.halos.geometry.attributes.position.array[k * 3 + 1] = -200;
    });
    if (T.pools) T.pools.instanceMatrix.needsUpdate = true;
    if (T.halos) T.halos.geometry.attributes.position.needsUpdate = true;
    // every lit window / lamp globe of a cluster any of which is in the dark (its nearest point to the box)
    for (const m of T.clusters || []) {
        const lk = m.userData.townLook, c = m.userData.cell;
        if ((lk !== "lit" && lk !== "glow") || !c) continue;
        if (!D.some(d => { const nx = Math.max(c.x0, Math.min(c.x1, d.f.lx)), nz = Math.max(c.z0, Math.min(c.z1, d.f.lz)); return Math.hypot(nx - d.f.lx, nz - d.f.lz) <= reach(d); })) continue;
        m.userData.tampOrig = m.material; m.material = TM.darkMat; TM.swapped.push(m);
    }
    // the porch lights (homes' crowd: one Points, world space)
    const pl = CROWD && CROWD.lights;
    if (pl && pl.geometry) {
        if (!TM.porchBase || TM.porchBase.obj !== pl) TM.porchBase = { obj: pl, arr: pl.geometry.attributes.position.array.slice(), off: 0 };
        const A = pl.geometry.attributes.position.array;
        for (let i = 0; i < A.length; i += 3) if (inDarkW(A[i], A[i + 2])) { A[i + 1] = -200; TM.porchBase.off++; }
        if (TM.porchBase.off) pl.geometry.attributes.position.needsUpdate = true;
    }
    relightShops();
    TM.lampsOff = off;
    log("dark", { lamps: off, windows: TM.swapped.length, porches: TM.porchBase ? TM.porchBase.off : 0, p: +Math.min(...D.map(d => d.p)).toFixed(2) });
}

// ── each flag's look (built near her, dropped when it ends) ─────────────
function fxOf(f) {
    let X = TM.fx.get(f);
    if (X) return X;
    const s = siteById(f.site);
    if (!s || !TM.T) return null;
    X = { site: s, group: new THREE.Group(), people: [], pools: [], cars: [], t: 0, said: 0, pass: null, passT: 0, letT: 0 };
    TM.T.root.add(X.group);
    if (s.kind === "box" || s.kind === "cabinet") X.group.add(FX.openDoor(s));
    if (f.id === "dark") { X.shade = FX.shade(f.r); X.shade.position.x = f.lx; X.shade.position.z = f.lz; X.group.add(X.shade); X.candles = candles(f); }
    if (f.id === "flood") {
        X.frozen = TM.force.season ? TM.force.season === "winter" : R.season(new Date().getMonth()) === "winter";
        X.flood = FX.flood(s, X.frozen); X.group.add(X.flood);
        X.kidsN = THINGS.hydrant.react.kids[TM.force.season || R.season(new Date().getMonth())] || 0;
        sfx("splash");
    }
    if (f.id === "blind" && s.cam && s.cam.group) { X.smear = FX.smear(); s.cam.group.add(X.smear); }
    TM.fx.set(f, X);
    return X;
}
function dropFx(f) {
    const X = TM.fx.get(f);
    if (!X) return;
    TM.fx.delete(f);
    for (const p of X.people) { if (p.torch) p.torch.removeFromParent(); p.obj.removeFromParent(); }
    for (const pl of X.pools) pl.removeFromParent();
    if (X.smear) FX.dropGroup(X.smear);
    if (X.candles) { X.candles.removeFromParent(); X.candles.geometry.dispose(); X.candles.material.dispose(); }
    if (X.keeper) X.keeper.obj.removeFromParent();
    if (X.owner) X.owner.obj.removeFromParent();
    if (X.flood) FX.dropGroup(X.flood);
    X.group.removeFromParent();
    X.group.traverse(o => { if (o.isMesh && o.userData.own) o.geometry.dispose(); });
    for (const c of X.cars) TM.orphans.push(c);
}
function person(key, colors) { const k = models[key] ? key : models.npcMan ? "npcMan" : null; if (!k) return null; const p = spawnPerson(k, { colors }); ctx.scene.add(p.obj); return p; }

/** A neighbour or two found a candle: a warm flickering window inside the dark block (world space, one Points). */
function candles(f) {
    const H = (CROWD && CROWD.homes) || [], c = toWorld(f.lx, f.lz, {});
    const near = H.filter(h => h.door && Math.hypot(h.door.x - c.x, h.door.z - c.z) < f.r * 0.8)
        .sort((a, b) => Math.hypot(a.door.x - c.x, a.door.z - c.z) - Math.hypot(b.door.x - c.x, b.door.z - c.z)).slice(1, 1 + TUNE.candles);
    if (!near.length) return null;
    const pos = [];
    for (const h of near) { const nx = h.nx || 0, nz = h.nz || 0; pos.push(h.door.x - nz * 1.7 + nx * 0.18, 1.75, h.door.z + nx * 1.7 + nz * 0.18); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ map: FX.shared().glow, size: 1.3, color: "#ffb347", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
    const P = new THREE.Points(g, m); P.name = "tamperCandles"; P.frustumCulled = false;
    ctx.scene.add(P);
    return P;
}
/** By day the dark block is quiet — but the shop on it goes dead: its keeper steps out and looks up at the pole. */
function keeper(f, X) {
    if (X.keeperDone) return;
    X.keeperDone = true;
    const c = toWorld(f.lx, f.lz, {}), s = X.site, pole = toWorld(s.lx, s.lz, {});
    let at = null, bd = f.r;
    try { for (const fr of (ctx.storefronts && ctx.storefronts.fronts ? ctx.storefronts.fronts() : [])) { if (!fr.door || fr.landmark || !fr.facade) continue; const d = Math.hypot(fr.door.x - c.x, fr.door.z - c.z); if (d < bd) { bd = d; at = fr.door; } } } catch (e) { /* no shops */ }
    if (!at) for (const h of (CROWD && CROWD.homes) || []) { if (!h.door) continue; const d = Math.hypot(h.door.x - c.x, h.door.z - c.z); if (d < bd) { bd = d; at = { x: h.door.x + (h.nx || 0) * 1.5, z: h.door.z + (h.nz || 0) * 1.5 }; } }
    if (!at) at = toWorld(s.lx + s.nx * 3 + 2, s.lz + s.nz * 3, {});
    const p = person("npcMan", { Shirt: "#ECEFF1", Pants: "#455A64" });       // (a white apron)
    if (!p) return;
    const dx = pole.x - at.x, dz = pole.z - at.z, d = Math.hypot(dx, dz) || 1, k = Math.min(2.2, d * 0.4);
    p.obj.position.set(at.x + dx / d * k, 0, at.z + dz / d * k);
    p.obj.rotation.y = Math.atan2(dx, dz);
    X.keeper = p; X.keeperT = TUNE.keeper;
    setTimeout(() => { if (X.keeper === p) bubble(pick(LINES.keeper), p.obj, 3); }, 700);
    log("keeper", {});
}
/** Neighbours out on their porches with flashlights (night, the first minute): the doors nearest the box. */
function neighbours(f, X) {
    if (X.nbDone) return;
    X.nbDone = true;
    if (night() < 0.3 || now() - f.a > THINGS.box.react.nbSec * 1000) return;
    let doors = [];
    try { doors = ctx.homes && ctx.homes.homes ? ctx.homes.homes().map(h => h.ap) : []; } catch (e) { doors = []; }
    const c = toWorld(f.lx, f.lz, {});
    doors = doors.filter(a => a && Math.hypot(a.x - c.x, a.z - c.z) < f.r).sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z)).slice(0, THINGS.box.react.neighbours);
    if (!doors.length) {
        // (no lived-in doors in reach: they stand at the block's kerb near the box)
        const s = X.site;
        for (let i = 0; i < 2; i++) { const w = toWorld(s.lx + (i ? 9 : -9), s.lz + s.nz * 2.5, {}); doors.push(w); }
    }
    doors.forEach((a, i) => {
        const p = person(i % 2 ? "npcWoman" : "npcMan", i % 2 ? { Shirt: "#7E57C2" } : { Shirt: "#455A64" });
        if (!p) return;
        p.obj.position.set(a.x, 0, a.z);
        p.obj.rotation.y = Math.atan2(c.x - a.x, c.z - a.z);
        p.yaw0 = p.obj.rotation.y; p.ph = i * 1.7;
        const arm = p.limbs && (p.limbs.Arm_R || p.limbs.ArmR);
        if (arm) p.torch = FX.torch(arm);
        const pl = FX.pool(); ctx.scene.add(pl); X.pools.push(pl); p.pool = pl;
        X.people.push(p);
        setTimeout(() => { if (X.people.includes(p)) bubble(i === 0 && !X.ohh ? (X.ohh = 1, pick(LINES.ohh)) : LINES.neighbours[(i + Math.floor(f.a / 1000)) % LINES.neighbours.length], p.obj, 2.4); }, 650 + i * 1500);
    });
    log("neighbours", { n: X.people.length });
}
function kids(f, X) {
    if (X.kidsDone || X.frozen) return;
    X.kidsDone = true;
    const c = toWorld(f.lx, f.lz, {});
    for (let i = 0; i < X.kidsN; i++) {
        const p = person("npcKid", { Shirt: ["#FF7043", "#29B6F6", "#66BB6A", "#FFCA28"][i % 4] });
        if (!p) continue;
        p.ph = i * (Math.PI * 2 / Math.max(1, X.kidsN)); p.cx = c.x; p.cz = c.z; p.rr = 2.5 + (i % 2) * 2;
        p.obj.position.set(c.x + Math.sin(p.ph) * p.rr, 0, c.z + Math.cos(p.ph) * p.rr);
        X.people.push(p);
    }
    if (X.people.length) setTimeout(() => { if (X.people[0]) bubble(pick(LINES.kids), X.people[0].obj, 2.4); }, 900);
}
/** A jam you can SEE: a few more drivers piling up on the approaches (hers to remove — ctx.town.addDriver). */
function jamCars(f, X) {
    if (X.carsDone) return;
    X.carsDone = true;
    const n = X.site.node;
    if (!n || !ctx.town.addDriver) return;
    const S = PL.STREETS, sts = [S[n.ns], S[n.ew]].filter(Boolean);
    const want = TM.force.jamCars != null ? TM.force.jamCars : 2;
    for (const st of sts) for (const sg of [1, -1]) for (let k = 0; k < want; k++) {
        const along0 = nodeAlong(st, n), along = along0 + sg * (16 + k * 9), dir = -sg;
        if (along < st.a0 + 5 || along > st.a1 - 5 || (st.oneway && st.oneway !== dir)) continue;
        const p = streetPoint(st, along, dir * LANE, {}), w = toWorld(p.x, p.z, {});
        try { const c = ctx.town.addDriver("town_van", { at: { x: w.x, z: w.z, dir }, speed: 3 }); if (c) X.cars.push(c); } catch (e) { /* */ }
    }
    log("jamcars", { n: X.cars.length });
}

// ── the frame: flags end, the look follows them, the cars obey them ─────
function tickFlags(t) {
    R.expire(TM.flags, t, f => { dropFx(f); if (f.id === "dark" && TM.rip.has(f)) { TM.rip.delete(f); TM.flick.push({ f, t0: TM.t }); } log("end", { kind: f.kind, site: f.site }); });
    applyDark();
}
const _cl = {};
function frame(dt) {
    if (!SWITCH.on) return;
    TM.t += dt;
    if (!inTown()) { if (TM.T) dropTown(); return; }
    if (TM.T !== ctx.town.built) buildTown();
    findNear();                       // (every frame: she stops by the box → its ✋ is there at once, ≤ 30 sites)
    if ((TM.t5 += dt) >= 0.2) {
        TM.t5 = 0;
        lensSites();
        tickFlags(now());
        gossip();
        // orphaned jam drivers: gone once she's well away
        const hp = herPos();
        for (let i = TM.orphans.length - 1; i >= 0; i--) { const c = TM.orphans[i]; if (!ctx.traffic.cars.includes(c)) { TM.orphans.splice(i, 1); continue; } if (Math.hypot(c.x - hp.x, c.z - hp.z) > 70) { ctx.traffic.remove(c); TM.orphans.splice(i, 1); } }
    }
    // the ripple out / the flicker back: every frame while it's moving
    if (TM.flick.length || TM.force.rip != null) applyDark();
    else for (const r0 of TM.rip.values()) if (TM.t - r0 < TUNE.ripple + 0.05) { applyDark(); break; }
    const t = now(), nt = night(), hp = herPos();
    // the signal heads: amber blinking (a caution crossing) · STUCK: all four faces red, a slow blink
    if (TM.beacon) {
        let ch = false;
        for (const s of TM.sites) {
            if (s.kind !== "cabinet") continue;
            const jam = !!R.flagAt(TM.flags, "jam", townId(), s.node.x, s.node.z, t);
            const lit = jam ? (TM.t % 1.8) < 1.35 : (TM.t % 1.2) < 0.7;
            const st = (jam ? "r" : "a") + (lit ? 1 : 0);
            s.jam = jam;
            if (s.st === st) continue;
            s.st = st; ch = true;
            const on = jam ? 0 : 1;
            for (let fi = 0; fi < 4; fi++) for (let li = 0; li < 3; li++) TM.beacon.setColorAt(s.bi * 12 + fi * 3 + li, _c.setHex(lit && li === on ? LIT[li] : DIM[li]));
            if (TM.halo) { const a = TM.halo.geometry.attributes.color, k = lit ? 0.35 + 0.65 * Math.min(1, nt + 0.3) : 0; _c.setHex(LIT[on]); a.setXYZ(s.bi, _c.r * k, _c.g * k, _c.b * k); a.needsUpdate = true; }
        }
        if (ch) TM.beacon.instanceColor.needsUpdate = true;
    }
    // sparks, frizz
    for (let i = TM.sparks.length - 1; i >= 0; i--) if (!TM.sparks[i].tick(dt)) { const s = TM.sparks.splice(i, 1)[0]; s.obj.removeFromParent(); s.obj.geometry.dispose(); }
    if (TM.frizzT > 0 && (TM.frizzT -= dt) <= 0 && TM.frizz) TM.frizz.removeFromParent();
    if (!TM.flags.length) return;
    for (const f of TM.flags) {
        if (f.town !== townId() || f.a > t) continue;
        const cw = toWorld(f.lx, f.lz, _w), dHer = Math.hypot(cw.x - hp.x, cw.z - hp.z);
        const X = dHer < 170 ? fxOf(f) : TM.fx.get(f);
        if (!X && dHer >= 170) continue;
        if (!X) continue;
        X.t += dt;
        if (f.id === "dark") {
            if (X.shade) X.shade.material.opacity = 0.62 * nt;
            if (X.candles) X.candles.material.opacity = (TM.rip.get(f) == null || TM.t - TM.rip.get(f) > TUNE.ripple + 0.8 ? 1 : 0) * Math.min(1, nt * 1.4) * (0.72 + 0.28 * Math.sin(TM.t * 9 + Math.sin(TM.t * 23)));
            if (nt < 0.35 && t - f.a < TUNE.keeper * 1000) keeper(f, X);
            if (X.keeper) { X.keeper.update(dt, { point: true }); if ((X.keeperT -= dt) <= 0) { X.keeper.obj.removeFromParent(); X.keeper = null; } }
            neighbours(f, X);
            const nbLive = t - f.a < THINGS.box.react.nbSec * 1000;
            if (!nbLive && X.people.length) { for (const p of X.people) { if (p.torch) p.torch.removeFromParent(); p.obj.removeFromParent(); } for (const pl of X.pools) pl.removeFromParent(); X.people = []; X.pools = []; }
            for (const p of X.people) {
                p.obj.rotation.y = p.yaw0 + Math.sin(X.t * 0.7 + p.ph) * 0.55;
                p.update(dt, { point: true });
                const y = p.obj.rotation.y;
                if (p.pool) p.pool.position.set(p.obj.position.x + Math.sin(y) * 5, 0.07, p.obj.position.z + Math.cos(y) * 5);
                // a flashlight finds her → she's IDENTIFIED (they'll tell the crew)
                if (f.mine && !f.seen) {
                    const dx = hp.x - p.obj.position.x, dz = hp.z - p.obj.position.z, d = Math.hypot(dx, dz);
                    if (d < THINGS.box.react.nbSee && (dx * Math.sin(y) + dz * Math.cos(y)) / (d || 1) > 0.7) { f.seen = true; f.by = "neighbour"; bubble(pick(LINES.seenBy), p.obj, 2.6); log("seen", { by: "neighbour" }); }
                }
            }
            // the crew's here: whoever saw her tells them → the bill
            if (f.seen && !f.billed && t >= f.b - TUNE.lead * 1000) bill(f);
        } else if (f.id === "flood") {
            if (X.flood) FX.floodTick(X.flood, TM.t);
            if (dHer < 120) kids(f, X);
            for (const p of X.people) {
                p.ph += dt * 0.9;
                p.obj.position.set(p.cx + Math.sin(p.ph) * p.rr, Math.abs(Math.sin(X.t * 6 + p.rr)) * 0.25, p.cz + Math.cos(p.ph) * p.rr);
                p.obj.rotation.y = p.ph + Math.PI / 2;
                p.update(dt, { walk: 2.2, cheer: Math.sin(X.t * 1.3 + p.rr) > 0.4 });
            }
            if (X.people.length && (X.said += dt) > 7) { X.said = 0; bubble(pick(X.frozen ? LINES.ice : LINES.kids), pick(X.people).obj, 2.2); }
            if (f.seen && !f.billed && t >= f.b - TUNE.lead * 1000) bill(f);
        } else if (f.id === "decoy") {
            decoyFx(f, X);
            decoyTick(f, X, dt);
        } else if (f.id === "jam") {
            if (dHer < 150) jamCars(f, X);
            if (f.beep && dHer < 40 && Math.floor(X.t / 2) !== X.beepN) { X.beepN = Math.floor(X.t / 2); sfx("beep"); }
            if ((X.said += dt) > 6 && dHer < 60) { X.said = 0; const c = X.held && X.held.length ? pick(X.held) : null; if (c && c.obj) bubble(pick(LINES.honk), c.obj, 1.8); if (c) sfx("honk"); }
        }
    }
    clampCars(dt, t);
}
/** The water and the jam: every car in them (town drivers, cops, the highway's strays) and her own car obey them. */
function clampCars(dt, t) {
    const town = townId();
    const floods = [], jams = [];
    for (const f of TM.flags) { if (f.town !== town || f.a > t || !(f.b > t)) continue; if (f.id === "flood") floods.push(f); else if (f.id === "jam") jams.push(f); }
    if (!floods.length && !jams.length) return;
    for (const f of jams) {
        const X = TM.fx.get(f);
        if (!X) continue;
        if (!X.held) X.held = [];
        X.held.length = 0;
        X.letT += dt;
        if (X.pass && (X.passT += dt) > 5) X.pass = null;
    }
    const hc = THINGS.hydrant.react, jc = THINGS.cabinet.react;
    for (const c of ctx.traffic.cars) {
        if (c.hit) continue;
        const L = toLocal(c.x, c.z, _cl);
        for (const f of floods) {
            const d = Math.hypot(L.x - f.lx, L.z - f.lz);
            if (d > f.r) continue;
            const X = TM.fx.get(f), cap = X && X.frozen ? hc.iceMax : hc.carMax;
            if (c.speed > cap) c.speed = cap;
            if (X && X.frozen) c.h += Math.sin(TM.t * 2.3 + c.x) * 0.25 * dt;
        }
        for (const f of jams) {
            const X = TM.fx.get(f);
            if (!X) continue;
            const n = X.site.node, dx = n.x - L.x, dz = n.z - L.z, d = Math.hypot(dx, dz);
            if (d > f.r || d < n.r + 1 || c === X.pass) continue;
            const T = c.data && c.data.town;
            if (T && T.mode === "turn") continue;
            const fx = Math.sin(c.h - PL.ROT), fz = Math.cos(c.h - PL.ROT);
            if ((fx * dx + fz * dz) / d < 0.5) continue;              // (driving away from the crossing)
            X.held.push(c);
            const v = Math.max(0, (d - (n.r + 4)) * 0.6);
            if (c.speed > v) c.speed = v;
        }
    }
    // the first car of each queue honks once (it's been red FOREVER)
    for (const f of jams) {
        const X = TM.fx.get(f);
        if (!X || !X.held.length) continue;
        if (!X.honked) X.honked = new Set();
        const n = X.site.node;
        for (const c of X.held) {
            if (X.honked.has(c) || X.honked.size >= 4 || c.speed > 0.5) continue;
            const L = toLocal(c.x, c.z, _cl);
            if (Math.hypot(L.x - n.x, L.z - n.z) > n.r + 9) continue;
            X.honked.add(c); X.honks = (X.honks || 0) + 1;
            sfx("honk", X.honked.size * 0.15);
            if (c.obj) bubble(pick(LINES.honk), c.obj, 1.6);
        }
    }
    // one let through every letGo s (the nearest to the line)
    for (const f of jams) {
        const X = TM.fx.get(f);
        if (!X || !X.held.length || X.letT < jc.letGo) continue;
        X.letT = 0;
        const n = X.site.node;
        let best = null, bd = 1e9;
        for (const c of X.held) { const L = toLocal(c.x, c.z, _cl), d = Math.hypot(L.x - n.x, L.z - n.z); if (d < bd) { bd = d; best = c; } }
        X.pass = best; X.passT = 0;
    }
    // her own car
    if (ctx.state === "playing" && ctx.car && !(ctx.foot && ctx.foot.active)) {
        const L = toLocal(ctx.car.pos.x, ctx.car.pos.z, _cl), s = ctx.car.speed;
        let cap = Infinity;
        for (const f of floods) if (Math.hypot(L.x - f.lx, L.z - f.lz) < f.r) { const X = TM.fx.get(f); cap = Math.min(cap, X && X.frozen ? hc.iceMax : hc.herMax); }
        for (const f of jams) { const X = TM.fx.get(f); if (X && Math.hypot(L.x - X.site.node.x, L.z - X.site.node.z) < f.r * 0.75) cap = Math.min(cap, jc.herMax); }
        if (s > cap) ctx.car.speed = Math.max(cap, s - 26 * dt);      // (like a hard brake, not like a wall)
    }
}

// ── how she finds out: ONE quiet 📱 line from a neighbour, the first walk in a town with it on ──
function gossip() {
    if (SV.gossip || !live() || !onFoot()) return;
    TM.footT += 0.2;
    if (TM.footT < TUNE.gossipAfter) return;
    const box = TM.sites.find(s => s.kind === "box");
    if (!box) return;
    SV.gossip = true; saveSoon();
    try { if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) { const G0 = LINES.gossip; ctx.phone.inbox.post({ from: G0.from, emoji: G0.emoji, color: G0.color, msg: G0.msg(box.street), thread: G0.thread, dur: 4 }); } } catch (e) { /* no phone */ }
    log("gossip", { street: box.street });
}

// ── wiring ───────────────────────────────────────────────────────────────
hook("prerender", dt => { try { frame(Math.min(0.1, dt || 0)); } catch (e) { console.error("[tamper] frame", e); } });
on("town:leave", () => { if (TM.hold) endHold(TM.hold); dropTown(); });
on("title", () => { dropTown(); TM.flags.length = 0; });
on("boot", () => {
    try { if (ctx.law && ctx.law.addCharge) for (const c of CHARGES) ctx.law.addCharge(c); } catch (e) { /* no law */ }
    registerCrews();
    try { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(SPOT); } catch (e) { console.error("[tamper] spot", e); }
    noisePin();
});

ctx.tamper = {
    get on() { return SWITCH.on; },
    get live() { return live(); },
    /** The live flag of `id` (dark | flood | jam | blind) covering world (x, z) → { kind, id, site, a, b, r, seen, mine } | null. */
    flag: (id, x, z) => { const f = flagAtW(id, x, z); return f ? Object.assign({}, f) : null; },
    flags: () => TM.flags.map(f => Object.assign({}, f)),
    /** This town's things: [{ id, kind, x, z (world), street }] */
    sites: () => allSites().map(s => { const w = toWorld(s.lx, s.lz, {}); return { id: s.id, kind: s.kind, x: w.x, z: w.z, street: s.street, stand: toWorld(s.lx + s.nx * standOff(s), s.lz + s.nz * standOff(s), {}) }; }),
    /** Do it at a site now (the feature + tests): the same path the HOLD ends in. opts.force: skip the rules' check. → flag | reason */
    raise(siteId, opts = {}) {
        const s = siteById(siteId);
        if (!s) return "?";
        if (opts.via === "phone" && !live()) return "off";
        if (!opts.force) { const r = R.check(SV, s.kind, s.id, now(), dayKey(), TM.flags, opts.via === "phone" ? () => true : hasItem); if (r) return r; }
        return finish(s, opts);
    },
    /** Could it be done at a site now? → "" | "live" | "cool" | "edge" | "need" | "off" | "?" (opts.via "phone": nothing to
     *  carry — features/phonestore's 📡 Remote asks this for each row). */
    check(siteId, opts = {}) {
        const s = siteById(siteId);
        if (!s) return "?";
        if (!live()) return "off";
        return R.check(SV, s.kind, s.id, now(), dayKey(), TM.flags, opts.via === "phone" ? () => true : hasItem);
    },
    /** features/phonestore's 📡 Remote was TRACED at a site: the repair bill (she's identified), the site's cooldown and one
     *  of the 3 a day (a failed try isn't free) — no flag, no chase. → true | a reason ("" never) */
    traced(siteId) {
        const s = siteById(siteId);
        if (!s) return "?";
        if (!live()) return "off";
        const t = now(), r = R.check(SV, s.kind, s.id, t, dayKey(), TM.flags, () => true);
        if (r) return r;
        R.traced(SV, s.id, s.kind, t, dayKey());
        saveSoon();
        const f = R.mkFlag(s.kind, s.id, t, t + 1000, { town: townId() }, true);
        f.street = s.street; f.seen = true; f.by = "trace";
        bill(f);
        emit("stat", { id: "tamperTraced", n: 1 });
        log("traced", { kind: s.kind, site: s.id });
        return true;
    },
    turn(v = true) { SWITCH.on = !!v; },
    /** 📞 the noise complaint (the 📱 row does this). → "go" | "cop" | "deaf" | "busy" | "" */
    call: () => callNoise(),
    /** (tests) every flag over now. */
    endAll: () => { for (const f of [...TM.flags]) endSite(f.site); },
    debug: { TM, SV, R, SWITCH, begin, endSite, applyDark, buildTown, findNear, clampCars, bill, SPOT, bumperNear, patrolBusy, lookingAway,
        reset() { Object.assign(SV, R.blank()); SV.gossip = false; for (const f of TM.flags) dropFx(f); TM.flags.length = 0; applyDark(); TM.log.length = 0; saveSoon(); } },
};
