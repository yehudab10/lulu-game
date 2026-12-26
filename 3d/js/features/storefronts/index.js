// ─────────────────────────────────────────────────────────────────────────
//  features/storefronts — 🏪 EVERY SHOPFRONT HAS A STATE (owner, 2026-11-27: "I want to eventually fill every building and
//  property with something … I want most places to have some sort of use and I don't necessarily want a bunch of stores
//  repeating themselves. I also am aware that this could clutter the map and any guides so this would have to be done
//  smartly.")
//
//  The towns' storefronts (features/town: town_shop / town_mw_store) get their state as the town builds (assign.js via
//  town/fronts.js' namer — a street never repeats a name). Here, out in the town:
//   • OPEN, ONE JOKE: ✋ at the door / walk through it (ci/doors) → the one shared shop room (room.js), dressed as that shop
//   • CLOSED NOW: real hours (hours.js) — a red CLOSED card on the door, ✋ reads its joke + when it opens
//   • COMING SOON: papered windows + the week's sign · FOR LEASE: a card in the window (ctx.storefronts.claim — playershops)
//   • saved for another feature (ci/cars' car-care row): "BACK IN 5"; offices / a dentist upstairs; closed for good
//   • a 🗺️ STREET DIRECTORY board on each shopping street: ✋ → its shops + today's hours; tap one → 📍 ping it
//  One-joke shops never get a Map pin of their own (their awning is the ad); the directory pings them through hidden pins.
//  Visuals: ONE merged mesh per town (a tiny 4-cell texture) for every door card + window paper; the room is one set.
//
//  ctx.storefronts = { fronts() (the town's fronts + live state), stateOf(f), enter(f), directory(list),
//    leasable() (FOR LEASE, not kept for a feature), reservedFor(tag), claim(id, spec), release(id), debug }
// ─────────────────────────────────────────────────────────────────────────
import { readBoth } from "../../core/twoway.js";
import { soon, gone } from "../../core/soon.js";
import * as THREE from "three";
import { ctx, on, emit, hook, setState, claimHooks } from "../../core/ctx.js";
import { setFrontNamer } from "../town/fronts.js";
import { nameFront, soonLines } from "./assign.js";
import { SHOPS, NAMED, STREETS, LULU_AT, titleCase } from "./data.js";
import { openAt, nextOpen, todayText, holyNow } from "./hours.js";
import { dress, ROOM_ID } from "./room.js";
import * as RG from "./refuge.js";
import * as AH from "./afterhours.js";
import * as BD from "./backdoor.js";
import { ring, bellTick, BELL, TENANTS, tenantOf } from "./bell.js";
import { openCard, cardTick, cardOpen, closeCard } from "../shops/card.js";
import { canvasTex } from "../../world.js";
import { keep, freeTree } from "../../core/kept.js";
import { solidProps, along } from "../town/props.js";

setFrontNamer(nameFront);

const F = { town: null, list: [], boards: [], claims: new Map(), near: null, nearT: 0, group: null, tex: null, look: 0, dir: null };
const pick = a => a[Math.floor(Math.random() * a.length)];
const key = f => `${F.town}:${f.i}`;
const title = titleCase;

/** The data row behind a front (a one-joke shop's, a named non-shop's) or null. */
export function rowOf(f) {
    const st = f && f.st;
    if (!st) return null;
    return st.shop ? SHOPS[st.shop] || null : st.named ? NAMED[st.named] || null : null;
}
/** How many fronts features have taken: changes when stateOf's answer for one may have (homes/avenue.js keeps its answers by it). */
export const claimCount = () => F.claims.size;
/** A front's live state: open | closed | soon | lease | use | office | dentist | gone | claimed. */
export function stateOf(f, date) {
    const st = f && f.st;
    if (!st) return "use";
    if (F.claims.has(f.id || key(f))) return "claimed";
    if (st.state === "open") return openAt(rowOf(f).hours, date) ? "open" : "closed";
    return st.state;
}

// ── the town's fronts (world coords), refreshed on the way in ───────────
function refresh(later = false) {
    gone("storefronts");
    clearLook();
    const T = ctx.town;
    if (!T || !T.active || !T.fronts) { F.town = null; F.list = []; return; }
    F.town = T.id;
    F.list = T.fronts.map(f => Object.assign(f, { id: `${T.id}:${f.i}` }));
    // (a landmark's own door — Brooklyn Kollege's registrar: the same one-joke room, through the quad's front)
    for (const name of Object.keys(SHOPS)) {
        const R = SHOPS[name], sp = R.landmark && T.spot ? T.spot(R.landmark) : null;
        if (!sp) continue;
        // (ci/polish4: a landmark with a door of its own — `<landmark>Door`, the Kollege's library — is walked into THERE;
        //  its own spot (the gate on the avenue) stays a ✋-only way in, for whoever presses)
        const dr = T.spot(R.landmark + "Door");
        const at = dr || sp;
        F.list.push({ id: `${T.id}:${R.landmark}`, i: -1, list: "landmark", name, sub: "", st: { state: "open", shop: name }, door: { x: at.x, z: at.z },
            nx: at.nx, nz: at.nz, ux: at.ux, uz: at.uz, w: dr ? 2.4 : 8, facade: null, landmark: R.landmark,
            gate: dr ? { x: sp.x, z: sp.z, nx: sp.nx, nz: sp.nz, ux: sp.ux, uz: sp.uz } : null });
    }
    const look = () => { buildLook(); buildBoards(); hiddenPins(); };
    if (later) soon("storefronts", look); else look();
}
on("town:enter", e => refresh(!!(e && e.drove)));
on("town:built", e => { if (ctx.town && ctx.town.active && e && e.town === ctx.town.id) refresh(); });
on("town:leave", () => { clearLook(); F.town = null; F.list = []; F.near = null; });
on("title", () => { clearLook(); F.town = null; F.list = []; });

// ── the door spot: ONE foot spot that is always the nearest front's door ──
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || null;
function nearFront() {
    if (ctx.time < F.nearT) return F.near;
    F.nearT = ctx.time + 0.2;
    const p = herPos();
    F.near = null;
    if (!p || !F.list.length) return null;
    let bd = 7;
    F.nearGate = false;
    for (const f of F.list) {
        const d = f.door ? Math.hypot(f.door.x - p.x, f.door.z - p.z) : 1e9;
        if (d < bd) { bd = d; F.near = f; F.nearGate = false; }
        const g = f.gate ? Math.hypot(f.gate.x - p.x, f.gate.z - p.z) : 1e9;
        if (g < bd) { bd = g; F.near = f; F.nearGate = true; }
    }
    // (walking up to an open shop: its room starts loading now, so the step through is short)
    if (F.near && stateOf(F.near) === "open") { const reg = ctx.interiors && ctx.interiors[ROOM_ID]; if (reg && reg.warm) reg.warm(); }
    else if (F.near && stateOf(F.near) === "claimed") { const w = claimWalkIn(F.near), reg = w && ctx.interiors && ctx.interiors[w.id]; if (reg && reg.warm) reg.warm(); }
    return F.near;
}
const doorOf = f => !f || !f.door ? null : F.nearGate && f.gate ? Object.assign({ len: 8 }, f.gate)
    : { x: f.door.x, z: f.door.z, nx: f.nx, nz: f.nz, ux: f.ux, uz: f.uz, len: f.w };
function label(f) {
    if (!f) return "";
    const s = stateOf(f), R = rowOf(f), name = title(f.name);
    if (s === "open" && hunted()) return RG.offerLabel(f) || `${R.emoji || "🏪"} ${name.toUpperCase()} — DUCK IN?`;
    if (s === "open") return `${R.emoji || "🏪"} ${name.toUpperCase()} — WALK IN`;
    if (s === "closed") { const k = AH.label(f, name.toUpperCase()); if (k) return k; const n = nextOpen(R.hours); return `🕐 ${name.toUpperCase()}: CLOSED${n ? " · " + n : ""}`; }
    if (s === "claimed") { const c = F.claims.get(f.id); return (c && c.label) || `🏪 ${name.toUpperCase()}`; }
    if (f.st && f.st.bowling) return "🎳 COMING SOON: EAST MIDWOOD LANES";
    return { soon: "🚧 COMING SOON", lease: "🏷️ FOR LEASE", use: `🔧 ${name.toUpperCase()}: BACK IN 5`, office: "🔔 RING · 2ND FLOOR", dentist: "🔔 RING · DENTIST", gone: "🪧 CLOSED FOR GOOD" }[s] || "🏪";
}
const hunted = () => !!((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing));
function say(text) { const o = ctx.foot && ctx.foot.obj; if (o && ctx.foot.say) ctx.foot.say(o, text, 3.4); }
function act(f) {
    if (!f) return false;
    const s = stateOf(f), R = rowOf(f);
    // (ci/freedom: a cop on her tail — she can try an open shop: its owner comes to the door and decides, refuge.js.
    //  A player's claimed shop is another player's: its door stays shut to a chase, in her own words.)
    if (s === "open" && hunted()) return RG.refuge(f, R.who || { key: "npcMan", name: "the owner" }, { enter, rattle: x => { if (x.door && ctx.doors) ctx.doors.rattle(x.door.x, x.door.z); } });
    if (s === "claimed" && hunted()) { say("Not with the police right behind her!"); return true; }
    if (s === "open") return enter(f);
    if (s === "claimed") { const c = F.claims.get(f.id); try { return c && c.enter ? c.enter(f) : false; } catch (e) { console.error("[storefronts] claim", e); return false; } }
    // (🚪 its door rattles, stays shut — then ci/freedom's knock: the owner upstairs may come down, for a fee; afterhours.js)
    const sign = () => { say(`"${R.shut || "CLOSED"}"${nextOpen(R.hours) ? " — " + nextOpen(R.hours) : ""}`); if (f.door && ctx.doors) ctx.doors.rattle(f.door.x, f.door.z); };
    if (s === "closed") { if (!AH.knock(f, { sign, enter })) sign(); return true; }
    if (s === "soon") { say(f.st.bowling ? "East Midwood Lanes! Bowling! In MIDWOOD! …'Strike while the iron is hot.' They're very proud of that one." : `"COMING SOON: ${soonLines()[1]}." ${pick(LULU_AT.soon)}`); return true; }
    if (s === "use" && R && R.shut) { say(`"${R.shut}" — ${pick(LULU_AT.use)}`); return true; }
    // (features/bigidea: an empty store, and what she'd put in it)
    if (s === "lease" || s === "gone") for (const fn of LEASE_ACT) { try { if (fn(f)) return true; } catch (e) { console.error("[storefronts] lease", e); } }
    if (s === "office" || s === "dentist") return ring(f, F.list);           // (🔔 whoever has the second floor answers — bell.js)
    say(pick(LULU_AT[s] || LULU_AT.lease));
    return true;
}
/** What else an empty front's (FOR LEASE, closed for good) ✋ does: fns (front) → true if it took the press. */
export const LEASE_ACT = [];
/** Walk into an open front's shop (the one shared room, dressed as it). */
export function enter(f, opts = {}) {
    const R = rowOf(f), reg = ctx.interiors && ctx.interiors[ROOM_ID];
    if (!R || !reg || !(stateOf(f) === "open" || (opts.after && stateOf(f) === "closed"))) return false;     // (after: the owner came down)
    return walkInto(f, f.st.shop, R, [f.name, f.sub], opts);
}
/** The one shared room, dressed as `row` (data.js › SHOPS' shape), behind front f's door — also for a claimed front (features/bigidea:
 *  the shop she paid for). */
export function walkInto(f, shop, row, sign, opts = {}) {
    const reg = ctx.interiors && ctx.interiors[ROOM_ID];
    if (!reg || !f || !f.door) return false;
    dress(shop, row, sign, { dark: !!opts.dark });
    const dr = f.door, n = ctx.world.road.nearest(dr.x, dr.z, ctx.car.s, {});
    const ref = { id: "storefront:" + f.id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    emit("stat", { id: "storefrontVisits", n: 1 });
    emit("stat", { id: "footInteriors", n: 1 });       // (walked into a shop, like every other door: ci/sweep-logic2)
    emit("storefronts:enter", { id: f.id, shop, town: F.town });
    const exit = () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: ref }); };
    return reg.enter({ exit, door: ROOM_ID, from: "foot" });
}
// (a claimed front whose claim names its room — `claim(id, { walkIn: { id } })`, e.g. the Kollege's hall — is walked into
//  like an open shop: no ✋ needed; a claim without one keeps the ✋ only)
function claimWalkIn(f) { const c = f && F.claims.get(f.id); return c && c.walkIn && c.walkIn.id ? c.walkIn : null; }
// 🚪 ci/freedom: the back way into a CLOSED shop (backdoor.js) — a ✋ beside the front, never on Shabbos / Yom Tov
function nearBack() {
    const p = herPos();
    if (!p || !F.list.length || BD.BI.inside || holyNow()) return null;
    let best = null, bd = 2.6;
    for (const f of F.list) {
        if (stateOf(f) !== "closed") continue;
        const b = BD.backAt(f);
        if (!b) continue;
        const d = Math.hypot(b.x - p.x, b.z - p.z);
        if (d < bd) { bd = d; best = { f, b }; }
    }
    return best;
}
const backSpot = {
    r: 2.4, short: "BACK",
    pos() { if (hunted()) return null; const n = nearBack(); return n ? n.b : null; },
    label() { const n = nearBack(); return n ? BD.BACK.label(title(n.f.name).toUpperCase()) : null; },
    act() { const n = nearBack(); if (n) BD.tryBack(n.f, { enter }); return true; },
};
const doorSpot = {
    r: 2.6, short: "SHOP",
    pos() { const f = nearFront(); return f ? doorOf(f) : null; },
    get door() { const f = F.near, s = f && stateOf(f); return !!f && !F.nearGate && (s === "open" || (s === "claimed" && !!claimWalkIn(f))); },
    get walkIn() {
        const f = F.near, s = f && stateOf(f);
        if (!f || hunted() || F.nearGate) return null;          // (a landmark's gate: ✋ only — its door is walked into)
        if (s === "open") return { id: ROOM_ID };
        return s === "claimed" ? claimWalkIn(f) : null;
    },
    label: () => label(F.near),
    act: () => act(F.near),
};

// ── how a front looks: a door card (OPEN / CLOSED), papered windows, a FOR LEASE card — ONE mesh per town ──
const CELLS = ["open", "closed", "paper", "lease", "shutter"], CN = CELLS.length;
function texture() {
    if (F.tex) return F.tex;
    const cv = document.createElement("canvas"); cv.width = 128 * CN; cv.height = 128;
    const g = cv.getContext("2d"), cell = (i, bg, fg, text, sub) => {
        const x = i * 128;
        g.fillStyle = bg; g.fillRect(x + 2, 2, 124, 124);
        g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
        g.font = "bold 26px system-ui, sans-serif"; g.fillText(text, x + 64, sub ? 52 : 64);
        if (sub) { g.font = "bold 15px system-ui, sans-serif"; g.fillText(sub, x + 64, 84); }
    };
    cell(0, "#2e7d32", "#ffffff", "OPEN", "come in!");
    cell(1, "#c62828", "#ffffff", "CLOSED", "see hours");
    // brown paper with a taped COMING SOON
    g.fillStyle = "#c8a97e"; g.fillRect(258, 2, 124, 124);
    g.strokeStyle = "rgba(90,60,30,.25)"; for (let y = 8; y < 126; y += 9) { g.beginPath(); g.moveTo(258, y); g.lineTo(382, y + 3); g.stroke(); }
    g.fillStyle = "#fff8e1"; g.fillRect(272, 44, 96, 40); g.fillStyle = "#bf360c"; g.textAlign = "center"; g.font = "bold 15px system-ui, sans-serif"; g.fillText("COMING", 320, 58); g.fillText("SOON", 320, 74);
    cell(3, "#fffde7", "#b71c1c", "FOR", "LEASE");
    // 🌙 a roll-down shutter (ci/nightlife): ribbed grey steel, a bottom bar + a padlock — a closed shop at night
    { const x = 512; g.fillStyle = "#8e9499"; g.fillRect(x, 0, 128, 128);
      for (let y = 0; y < 128; y += 8) { g.fillStyle = "#a9afb4"; g.fillRect(x, y, 128, 3); g.fillStyle = "#6f757a"; g.fillRect(x, y + 6, 128, 2); }
      g.fillStyle = "#4b5054"; g.fillRect(x, 116, 128, 12); g.fillStyle = "#c9a227"; g.fillRect(x + 58, 104, 12, 12); g.fillStyle = "#4b5054"; g.fillRect(x + 61, 99, 6, 6); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2;
    return (F.tex = keep(t, "shared"));
}
function clearLook() {
    if (F.glow) { F.glow.im.removeFromParent(); F.glow.im.geometry.dispose(); F.glow.im.material.dispose(); F.glow.im.dispose(); F.glow = null; }
    freeTree(F.group); F.group = null;
    for (const b of F.boards) freeTree(b.obj);
    boardSolid.clear();
    F.boards = [];
}
function buildLook() {
    const pos = [], uv = [], idx = [];
    const quad = (cx, cy, cz, ux, uz, nx, nz, w, h, cellI) => {
        const b = pos.length / 3, u0 = cellI / CN + 0.004, u1 = (cellI + 1) / CN - 0.004;
        for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            // (left to right as somebody on the street reads it, whichever way this row's u runs: half the rows had their words mirrored)
            pos.push(cx + nz * a * w / 2 + nx * 0.03, cy + c * h / 2, cz - nx * a * w / 2 + nz * 0.03);
        }
        uv.push(u0, 0, u1, 0, u1, 1, u0, 1);
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    };
    F.look = 0;
    for (const f of F.list) {
        const fa = f.facade;
        if (!fa) continue;
        const s = f.st ? f.st.state : "use";
        if (s === "open") {
            quad(fa.x + f.ux * 0.95, 1.55, fa.z + f.uz * 0.95, f.ux, f.uz, f.nx, f.nz, 0.5, 0.5, 0); f.card = pos.length / 3 - 4;
            // 🌙 its windows' roll-down shutters (ci/nightlife): down while it's closed (shutter() below), else rolled up out of sight
            f.shut = [];
            for (const o of [-2.5, 2.5]) { quad(fa.x + f.ux * o + f.nx * 0.03, SHUT.y, fa.z + f.uz * o + f.nz * 0.03, f.ux, f.uz, f.nx, f.nz, SHUT.w, SHUT.h, 4); f.shut.push(pos.length / 3 - 4); }
        }
        // (the bowling alley's run: no COMING SOON paper once features/lanes is open)
        else if (s === "soon" && !(f.st.bowling && ctx.lanes)) for (const o of [-2.5, 2.5]) quad(fa.x + f.ux * o, 1.45, fa.z + f.uz * o, f.ux, f.uz, f.nx, f.nz, 2.1, 1.7, 2);
        else if (s === "lease") quad(fa.x + f.ux * 2.4, 1.5, fa.z + f.uz * 2.4, f.ux, f.uz, f.nx, f.nz, 0.8, 0.8, 3);
        else continue;
        F.look++;
    }
    if (!idx.length) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: texture(), side: THREE.DoubleSide, toneMapped: false }));
    m.name = "storefronts"; m.frustumCulled = false;
    F.group = new THREE.Group(); F.group.add(m);
    buildGlow();
    ctx.scene.add(F.group);
    F.uvT = 0; cardUVs(true); shutters(true);
}

// ── 🌙 THE SHUTTERS (ci/nightlife — the owner: "make the towns feel different after dark"): a shop with hours rolls its
// window shutters DOWN when it closes and UP when it opens — the same moment on every screen (its hours on the world's
// clock, hours.js). Part of the ONE storefronts mesh (no draw call of its own): a shutter that's up is folded away into
// its roller box (zero height); one closing near her rolls down over ~1 s, else it just is. Late places (the pizza
// shop's hours, a 24-hour place) stay lit — their windows are the town's own night glow.
const SHUT = { y: 1.45, w: 2.2, h: 1.8, roll: 1.1, near: 45 };
function shutPut(m, i, k) {
    // k: 0 = rolled up (folded into the top edge), 1 = all the way down
    const P = m.geometry.attributes.position, top = SHUT.y + SHUT.h / 2, bot = top - SHUT.h * k;
    P.setY(i, bot); P.setY(i + 1, bot); P.setY(i + 2, top); P.setY(i + 3, top);
    P.needsUpdate = true;
}
function shutters(force = false) {
    const m = F.group && F.group.children[0];
    if (!m) return;
    const cam = ctx.camera && ctx.camera.position;
    for (const f of F.list) {
        if (!f.shut) continue;
        const down = stateOf(f) !== "open";
        if (!force && f.shutDown === down) continue;
        const was = f.shutDown;
        f.shutDown = down;
        F.glowDirty = true;
        const fa = f.facade, near = !force && cam && fa && Math.hypot(fa.x - cam.x, fa.z - cam.z) < SHUT.near && ctx.anim && ctx.anim.to;
        if (!near) { for (const i of f.shut) shutPut(m, i, down ? 1 : 0); continue; }
        const st = { k: was ? 1 : 0 };
        ctx.anim.to(st, { k: down ? 1 : 0 }, { dur: SHUT.roll, ease: down ? "out" : "inOut", key: "shut" + f.i,
            onUpdate: () => { for (const i of f.shut) shutPut(m, i, st.k); }, onDone: () => { for (const i of f.shut) shutPut(m, i, down ? 1 : 0); } });
    }
}
// ── 🌙 THE WINDOWS' LIGHT ON THE PAVEMENT (ci/nightlight): an open shop's lit windows throw a warm patch onto the
// sidewalk in front of it at night — ONE additive instanced decal for the whole town (1 draw call, only after dark;
// no real lights). A shop whose shutters are down throws none. Fades in with atmos' night.
const GLOW = { w: 7.4, d: 3.4, out: 0.3, y: 0.075, max: 0.75, col: "#ffc98a" };
let glowTex = null;
function buildGlow() {
    const L = F.list.filter(f => f.shut && f.facade);
    if (!L.length) return;
    if (!glowTex) glowTex = canvasTex(64, 64, (g, w, h) => {
        // brightest along the window line (the top edge), falling off out over the pavement and at the sides
        g.clearRect(0, 0, w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const u = (x + 0.5) / w * 2 - 1, v = (y + 0.5) / h;
            const a = Math.pow(1 - v, 1.6) * Math.max(0, 1 - Math.pow(Math.abs(u), 2.4));
            g.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; g.fillRect(x, y, 1, 1);
        }
    }, false);
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({ map: glowTex, color: GLOW.col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    mat.name = "ShopGlow";
    const im = new THREE.InstancedMesh(geo, mat, L.length);
    im.name = "shopGlow"; im.frustumCulled = false; im.castShadow = im.receiveShadow = false; im.renderOrder = 2; im.visible = false;
    F.glow = { im, list: L };
    ctx.scene.add(im);          // (its own object beside F.group: the door cards stay ONE merged mesh)
    packGlow();
}
const _gm = new THREE.Matrix4(), _gx = new THREE.Vector3(), _gy = new THREE.Vector3(0, 0, 1), _gz = new THREE.Vector3();
function packGlow() {
    const G = F.glow;
    if (!G) return;
    G.list.forEach((f, k) => {
        const fa = f.facade, on = !f.shutDown && !claimHooks("shopDark", fa);        // (shopDark: features/tamper's dark block)
        // the plane's x → along the shop front, its y → out over the pavement (lying flat)
        _gx.set(f.ux, 0, f.uz).multiplyScalar(on ? GLOW.w : 0);
        _gz.set(-f.nx, 0, -f.nz).multiplyScalar(on ? GLOW.d : 0);
        // (PlaneGeometry lies in x / y facing +z: x → along the front, y → the texture's bright top edge toward the
        //  windows, z → up)
        _gm.makeBasis(_gx, _gz, _gy);
        _gm.setPosition(fa.x + f.nx * (GLOW.out + GLOW.d / 2), GLOW.y, fa.z + f.nz * (GLOW.out + GLOW.d / 2));
        G.im.setMatrixAt(k, _gm);
    });
    G.im.instanceMatrix.needsUpdate = true;
}
function tickGlow() {
    const G = F.glow;
    if (!G) return;
    const n = ctx.atmos && typeof ctx.atmos.night === "number" ? ctx.atmos.night : 0;
    const k = Math.min(1, Math.max(0, (n - 0.2) / 0.6));
    G.im.visible = k > 0.01;
    G.im.material.opacity = k * GLOW.max;
}

/** OPEN ↔ CLOSED on the door cards, as the hours turn (checked twice a minute). */
function cardUVs(force = false) {
    const m = F.group && F.group.children[0];
    if (!m) return;
    const uvA = m.geometry.attributes.uv;
    let dirty = false;
    for (const f of F.list) {
        if (f.card == null) continue;
        const open = stateOf(f) === "open", c = open ? 0 : 1;
        if (!force && f.cardOpen === open) continue;
        f.cardOpen = open; dirty = true;
        const setUV = () => { const u0 = c / CN + 0.004, u1 = (c + 1) / CN - 0.004;
            uvA.setXY(f.card, u0, 0); uvA.setXY(f.card + 1, u1, 0); uvA.setXY(f.card + 2, u1, 1); uvA.setXY(f.card + 3, u0, 1); uvA.needsUpdate = true; };
        if (force || !flipCard(m, f, setUV)) setUV();
    }
    if (dirty) uvA.needsUpdate = true;
}
/** 🎞️ the card on the door FLIPS round as the shop opens / closes (ci/animate — it used to swap in one frame): narrowed to
 *  nothing about its middle, the other side swapped in half-way, opened back out — 0.32 s. Near + within the level's
 *  budget only (else the plain swap). → false = not animated. */
const _cc = new THREE.Vector3();
function flipCard(m, f, swap) {
    if (!ctx.anim || !ctx.camera) return false;
    const P = m.geometry.attributes.position, i = f.card;
    const base = f.cardPos || (f.cardPos = [0, 1, 2, 3].map(k => [P.getX(i + k), P.getY(i + k), P.getZ(i + k)]));
    _cc.set((base[0][0] + base[2][0]) / 2, (base[0][1] + base[2][1]) / 2, (base[0][2] + base[2][2]) / 2);
    const L = ctx.anim.LEVEL[ctx.gfx && ctx.gfx.tier] || ctx.anim.LEVEL.medium;
    if (_cc.distanceTo(ctx.camera.position) > Math.min(40, L.far)) return false;
    const st = { k: 0 }, cx = _cc.x, cz = _cc.z;
    let swapped = false;
    const put = () => {
        const w = Math.abs(Math.cos(Math.PI * st.k));
        if (!swapped && st.k >= 0.5) { swapped = true; swap(); }
        for (let k = 0; k < 4; k++) P.setXYZ(i + k, cx + (base[k][0] - cx) * w, base[k][1], cz + (base[k][2] - cz) * w);
        P.needsUpdate = true;
    };
    ctx.anim.to(st, { k: 1 }, { dur: 0.32, ease: "inOut", key: "card" + i, onUpdate: put, onDone: () => { st.k = 1; put(); if (!swapped) swap(); } });
    return true;
}
hook("tick", bellTick);
hook("hud", dt => {
    try { RG.tick(dt); BD.tick(dt); } catch (e) { console.error("[storefronts] refuge", e); }
    if (!F.group) return;
    if ((F.uvT = (F.uvT || 0) + (dt || 0)) > 30) { F.uvT = 0; cardUVs(); shutters(); }
    if (F.glowDirty) { F.glowDirty = false; packGlow(); }
    tickGlow();
});

// ── the street directory: one board per shopping street ──────────────────
function boardTex(street) {
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 192;
    const g = cv.getContext("2d");
    g.fillStyle = "#1b3a2b"; g.fillRect(0, 0, 256, 192);
    g.strokeStyle = "#e8c766"; g.lineWidth = 6; g.strokeRect(6, 6, 244, 180);
    g.fillStyle = "#e8c766"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 22px system-ui, sans-serif"; g.fillText(street, 128, 52);
    g.font = "bold 18px system-ui, sans-serif"; g.fillText("STREET DIRECTORY", 128, 92);
    g.font = "15px system-ui, sans-serif"; g.fillStyle = "#f5f1e6"; g.fillText("shops · hours · ✋", 128, 134);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
const boardSolid = solidProps();
function buildBoards() {
    const names = STREETS[F.town] || {};
    for (const list of Object.keys(names)) {
        const first = F.list.find(f => f.list === list && f.door);
        if (!first) continue;
        // (on the sidewalk at the street's first shop, beside its door: between it and the next one)
        const x = first.lotX + first.nx * 1.6 + first.ux * (first.w / 2), z = first.lotZ + first.nz * 1.6 + first.uz * (first.w / 2);
        const obj = new THREE.Group();
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.12), new THREE.MeshStandardMaterial({ color: "#263238" }));
        post.position.set(0, 0.6, 0); obj.add(post);
        const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), readBoth(new THREE.MeshBasicMaterial({ map: boardTex(names[list]), side: THREE.DoubleSide, toneMapped: false })));
        panel.position.set(0, 1.55, 0); obj.add(panel);
        obj.position.set(x, 0, z); obj.rotation.y = Math.atan2(first.nx, first.nz);
        ctx.scene.add(obj);
        F.boards.push({ list, name: names[list], x, z, nx: first.nx, nz: first.nz, ux: first.ux, uz: first.uz, obj });
    }
    boardSolid.set("boards", F.boards.flatMap(b => along(b.x, b.z, b.ux, b.uz, 1.2, 0.12)));
}
function nearBoard() {
    const p = herPos();
    if (!p) return null;
    let best = null, bd = 2.4;
    for (const b of F.boards) { const d = Math.hypot(b.x + b.nx * 0.8 - p.x, b.z + b.nz * 0.8 - p.z); if (d < bd) { bd = d; best = b; } }
    return best;
}
/** The shops of a street (open + closed-by-hours ones, with today's hours) + a count of everything else. */
export function directory(list) {
    const shops = [], other = {};
    for (const f of F.list) {
        if (f.list !== list) continue;
        const s = stateOf(f), R = rowOf(f);
        if ((s === "open" || s === "closed") && R && R.hours) shops.push({ id: f.id, name: title(f.name), emoji: R.emoji || "🏪", open: s === "open", hours: todayText(R.hours) });
        else other[s] = (other[s] || 0) + 1;
    }
    return { shops, other };
}
function openDirectory(b) {
    if (!b || cardOpen() || !ctx.foot || !ctx.foot.script) return false;
    const D = directory(b.list);
    const rest = Object.entries(D.other).map(([k, n]) => `${n} ${{ soon: "coming soon", lease: "for lease", office: "offices", dentist: "upstairs", gone: "closed for good", use: "back in 5", claimed: "new" }[k] || k}`).join(" · ");
    const ok = ctx.foot.script({
        update(dt, P, Fo) { if (Fo && Fo.lulu) Fo.lulu.update(dt, { walk: 0 }); return cardTick(P); },
        abort() { if (cardOpen()) closeCard(true); },
    });
    if (!ok) return false;
    F.dir = b.list;
    openCard({
        title: `🗺️ ${b.name} — street directory`,
        head: () => `Today's hours. Tap a shop to 📍 ping it.${rest ? `<br><small>Also on ${b.name}: ${rest}.</small>` : ""}`,
        tiles: D.shops.map(s => ({ id: s.id, icon: s.emoji, name: s.name, desc: s.hours, tag: () => (s.open ? "OPEN" : "CLOSED"),
            act: () => { if (ctx.pins && ctx.pins.ping) ctx.pins.ping("shop:" + s.id, { from: "directory" }); closeCard(); } })),
        focus: D.shops[0] && D.shops[0].id,
        onClose: () => { F.dir = null; },
    });
    emit("storefronts:directory", { town: F.town, list: b.list });
    return true;
}
const boardSpot = {
    r: 2.2, short: "DIRECTORY",
    pos() { const b = nearBoard(); return b ? { x: b.x + b.nx * 0.8, z: b.z + b.nz * 0.8 } : null; },
    label: () => { const b = nearBoard(); return b ? `🗺️ ${b.name} — STREET DIRECTORY` : ""; },
    act: () => openDirectory(nearBoard()),
};
/** The directory's pings: each shop a HIDDEN pin (never listed on the Map — the awning is the ad — but pingable). */
function hiddenPins() {
    const P = ctx.pins;
    if (!P || !P.add) return;
    for (const f of F.list) {
        if (!(f.st && f.st.state === "open") || f.dlx == null) continue;
        const R = rowOf(f);
        P.add({ id: "shop:" + f.id, name: title(f.name), icon: R.emoji || "🏪", cat: "shops", town: F.town, local: [f.dlx, f.dlz], sub: f.sub, hidden: () => true });
    }
}

// ── for ci/playershops: a FOR LEASE front can be claimed (like realestate claims doors) ──
/** The FOR LEASE fronts of the town she's in: [{ id, name, x, z }]. */
export function leasable() { return F.list.filter(f => f.st && f.st.state === "lease" && !f.st.reserved && !F.claims.has(f.id)).map(f => ({ id: f.id, list: f.list, x: f.door.x, z: f.door.z })); }
/** The fronts kept for a feature in the town she's in: reservedFor("carcare") (ci/carcare: the four named Coney Island Ave
 *  shops + both Minivan Washes) · reservedFor("lanes") (ci/lanes: East Midwood Lanes' Avenue M run). → [{ id, name, state, x, z }] */
export function reservedFor(tag) { return F.list.filter(f => f.st && f.st.reserved === tag).map(f => ({ id: f.id, name: f.name, state: stateOf(f), x: f.door.x, z: f.door.z })); }
/** Claim a front: spec { label?, enter?(front) } — its ✋ is the claimer's from then on. */
export function claim(id, spec = {}) { if (!id) return false; F.claims.set(id, spec); return true; }
export function release(id) { return F.claims.delete(id); }

on("boot", () => {
    // (the town stays where it is while she's in a shop: she walks back out onto the same sidewalk)
    if (ctx.town && ctx.town.allowState) ctx.town.allowState("interior");
    if (ctx.foot && ctx.foot.addSpot) { ctx.foot.addSpot(doorSpot); ctx.foot.addSpot(boardSpot); ctx.foot.addSpot(backSpot); }
});

ctx.storefronts = {
    /** 🚪 ci/freedom: the after-hours break-in (backdoor.js) — inside() · onEnter(fn(rt, info)) · alarm(why); ci/robbery builds on it. */
    breakIn: BD.API,
    /** The town's fronts: [{ id, i, list, name, sub, st, state (live), x, z, door }] (world). */
    fronts: () => F.list.map(f => ({ id: f.id, i: f.i, list: f.list, name: f.name, sub: f.sub, st: f.st, state: stateOf(f), door: f.door ? { x: f.door.x, z: f.door.z } : null, nx: f.nx, nz: f.nz, facade: !!f.facade, landmark: f.landmark || null })),
    stateOf: f => stateOf(typeof f === "string" ? F.list.find(x => x.id === f) : f),
    enter: f => enter(typeof f === "string" ? F.list.find(x => x.id === f) : f),
    directory, leasable, reservedFor, claim, release,
    /** Re-lay the windows' light on the pavement (features/tamper: a block went dark / came back). */
    relight: () => packGlow(),
    debug: { BELL, TENANTS, tenantOf: f => tenantOf(f, F.list), F, SHUT, GLOW, RF: RG.RF, REFUGE: RG.REFUGE, KN: AH.KN, KNOCK: AH.KNOCK, BI: BD.BI, BACK: BD.BACK, backSpot, shutters, packGlow, row: rowOf, nearFront, nearBoard, openDirectory, label: f => label(typeof f === "string" ? F.list.find(x => x.id === f) : f), act: f => act(typeof f === "string" ? F.list.find(x => x.id === f) : f), refresh },
};
