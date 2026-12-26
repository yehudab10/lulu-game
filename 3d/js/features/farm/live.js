// features/farm/live.js — 🐐 what's ALIVE at the farm while she's near it: the herd (herd.js), Farmer Yankel, her pen's
// animals + the eggs in the nests, the little effects — and everything she can do there with the ✋ she already knows:
// pet an animal, take a handful of feed (1 coin), brush the cow, collect her eggs, talk to Yankel.
// Built when she comes within NEAR m of a copy of the farm, dropped when she's FAR from it (nothing lives on the open road).
//
// Other players (golden rule 11): the herd is the world clock's (0 messages); her gestures ride on her own update (useit's
// poses); one small "farm" event tells the players near her what she just did (a pat / a handful / the brush — at most one
// per ZOO.shareEvery s) and what's in her pen (once when she arrives, once more when another player comes into view).
import * as THREE from "three";
import { ctx, on, hook, emit, pick } from "../../core/ctx.js";
import { wallet, store, saveSoon } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { say, choose } from "../../core/dialog.js";
import * as A from "../../audio.js";
import { useAt, footF } from "../useit/index.js";
import { local } from "../world/places.js";
import { SWITCH, ZOO, PEN, FEED, STAND, CHAIR, YARDS, POND } from "./data.js";
import { BEHAVE } from "./herd-data.js";
import { makeHerd, disposeHerd, tickHerd, nearestAnimal } from "./herd.js";
import { makeFx } from "./fx.js";
import { farmSwitch } from "./switch.js";
import { hold, letGo } from "./hold.js";
import { voice } from "./voices.js";
import { P as PENS, publish, fetchPens } from "./pens.js";
import { NEIGH } from "./data.js";
import * as R from "./rules.js";
import { YANKEL, HELLO, GAP, FIRST, OPINIONS, SHOP, LULU, GOOSE, DOG_TOLD, SHEEP_HERDED, PETTED } from "./lines.js";

const NEAR = 170, FAR = 230;
export const S = R.mend(store("farm", R.blank()));
/** The live farm (one at a time: the copy she's near). */
export const L = { spot: null, herd: null, pen: null, penKey: "", fx: null, yankel: null, eggs: null, plate: null,
    feedT: 0, brushT: 0, busy: false, shareAt: -99, penSentAt: -99, feeders: [], guests: new Map(), me: { x: 0, z: 0, speed: 0, foot: false, feed: false, me: true },
    last: null, hello: false, onGrounds: false, scatterAt: -99, dogAt: -99, force: {} };
const now = () => ctx.time || 0;
const today = () => (L.force.day != null ? L.force.day : R.dayNo(ctx.worldDate ? ctx.worldDate() : new Date()));
/** Shabbos / Yom Tov (her own calendar day — never the shared clock's): nothing needs doing, the stand is shut. */
export function isRest() {
    if (L.force.rest != null) return !!L.force.rest;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); if (d) return !!(d.shabbos || d.yomtov); } catch (e) { /* no calendar */ }
    return new Date().getDay() === 6;
}
const rest = () => isRest();
const dina = () => !!(ctx.G && ctx.G.mode === "dina");
const onFoot = () => ctx.state === "footRun" && !!ctx.foot && !!ctx.foot.pos && (!ctx.foot.phase || ctx.foot.phase === "walk") && !L.busy && !ctx.dialogOpen;
const herObj = () => { const F = footF(); return F && F.lulu ? F.lulu.obj : null; };
const herSay = (text, sec = 2.4) => { const o = herObj(); if (o && text && ctx.foot.say) try { ctx.foot.say(o, text, sec); } catch (e) { /* no bubbles */ } };
const sayOver = (obj, text, y, sec = 2.2) => { if (obj && text && ctx.foot && ctx.foot.say) try { ctx.foot.say(obj, text, sec, { y }); } catch (e) { /* no bubbles */ } };
const toLocal = (sp, x, z, out = {}) => { const c = Math.cos(sp.rot), s = Math.sin(sp.rot), dx = x - sp.x, dz = z - sp.z; out.x = dx * c - dz * s; out.z = dx * s + dz * c; return out; };
const W = (x, z) => local(L.spot, x, z, {});
const fmt = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => (o[k] != null ? o[k] : ""));

// ── her pen: who's in it (hers + a visiting player's), drawn by the same herd engine ─────────────────────────────
const SPECIES_OF = { chick: "chick", hen: "chicken", kid: "goat", goat: "goat" };
function penDefs() {
    const out = [], t = today();
    S.list.forEach((a, i) => { const st = R.stage(a, t); out.push({ id: "mine" + i, species: SPECIES_OF[st.kind], name: R.nameOf(a), yard: "pen", kid: st.kind === "kid", mine: true }); });
    for (const [key, G] of L.guests) G.list.forEach((a, i) => out.push({ id: key + ":" + i, species: SPECIES_OF[a.kind], name: PEN.names[a.k][a.n], yard: "pen", kid: a.kind === "kid", guest: G.name }));
    return out;
}
const penOwners = () => { const n = []; if (S.list.length) n.push((ctx.player && ctx.player.name && ctx.player.name()) || "Lulu"); for (const G of L.guests.values()) if (G.list.length) n.push(G.name); return n.slice(0, 2); };
function syncPen() {
    if (!L.spot) return;
    const defs = penDefs(), key = defs.map(d => d.id + d.species).join("|") + "#" + penOwners().join("+");
    if (key === L.penKey) return;
    L.penKey = key;
    disposeHerd(L.pen);
    const tier = (ctx.gfx && ctx.gfx.tier) || "medium";
    L.pen = defs.length ? makeHerd(L.spot.obj, { defs, k0: 100, name: "FarmPen", tier, low: tier === "low" }) : null;
    drawPlate();
}
/** The board on her pen's gate: whose animals these are (a canvas of its own over the "THIS PEN: FREE" board). */
function drawPlate() {
    const names = penOwners(), P = (ctx.farm.debug.built() || {}).penPlate;
    if (!P || !L.spot) return;
    if (!names.length) { if (L.plate) L.plate.visible = L.plate2.visible = false; return; }
    if (!L.plate) {
        const cv = document.createElement("canvas"); cv.width = 512; cv.height = 170;
        const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
        L.plate = new THREE.Mesh(new THREE.PlaneGeometry(P.w, P.h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
        L.plate.position.set(P.x, P.y, P.z + 0.02); L.plate.userData.cv = cv; L.plate.name = "FarmPenPlate";
        L.spot.obj.add(L.plate);
        // …and the same board over the hutch's door: the coop reads as hers too
        L.plate2 = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.62), L.plate.material); L.plate2.position.set(NEST.x, 1.62, NEST.z - 0.36); L.plate2.name = "FarmHutchPlate"; L.spot.obj.add(L.plate2);
    }
    const cv = L.plate.userData.cv, g = cv.getContext("2d");
    g.fillStyle = "#fbf3dc"; g.fillRect(0, 0, 512, 170);
    g.strokeStyle = "#7a5230"; g.lineWidth = 9; g.strokeRect(5, 5, 502, 160);
    g.fillStyle = "#5a2a16"; g.textAlign = "center"; g.textBaseline = "middle";
    const title = names.map(n => String(n).toUpperCase()).join(" + ") + (names.length > 1 ? "" : "’S PEN");
    let px = 58; g.font = `900 ${px}px Fredoka, 'Trebuchet MS', Arial, sans-serif`;
    while (g.measureText(title).width > 460 && px > 22) { px -= 3; g.font = `900 ${px}px Fredoka, 'Trebuchet MS', Arial, sans-serif`; }
    g.fillText(title, 256, 68);
    g.fillStyle = "#6b5a3a"; g.font = "700 22px Fredoka, 'Trebuchet MS', Arial, sans-serif";
    const who = penDefs().map(d => d.name).slice(0, 6).join(" · ");
    g.fillText(who.length > 44 ? who.slice(0, 42) + "…" : who, 256, 126);
    L.plate.material.map.needsUpdate = true; L.plate.visible = L.plate2.visible = true;
}
// ── THE NEIGHBOURS' PENS: other players' pens from the relay (pens.js), each in one of the six small pens, her animals
//    on the same herd engine, her username hand-painted on the board. Looking + petting only. ──
const NB = { key: null, slots: [], dress: [] };
function nbBoard(i, u, names) {
    const B = (ctx.farm.debug.built() || {}).nbPlates, at = B && B[i];
    if (!at) return null;
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 162;
    const g = cv.getContext("2d"), free = u == null;
    g.fillStyle = free ? "#e9dcc0" : "#fbf3dc"; g.fillRect(0, 0, 512, 162);
    for (let k = 0; k < 2; k++) { g.fillStyle = k ? "rgba(120,80,30,0.07)" : "rgba(255,255,255,0.06)"; g.fillRect(0, 81 * k, 512, 81); }
    g.strokeStyle = "#7a5230"; g.lineWidth = 9; g.strokeRect(5, 5, 502, 152);
    g.fillStyle = "#5d4630"; for (const [x, y] of [[20, 20], [492, 20], [20, 142], [492, 142]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#5a2a16";
    const title = free ? "Free pen" : u + "\u2019s pen";
    if (free) { names = ["waiting for a neighbor"]; g.fillStyle = "#7a6a4c"; }
    let px = 62; const font = p => `900 ${p}px Fredoka, 'Trebuchet MS', Arial, sans-serif`;
    g.font = font(px); while (g.measureText(title).width > 452 && px > 24) { px -= 3; g.font = font(px); }
    g.save(); g.translate(256, 64); g.rotate(-0.012); g.fillText(title, 0, 0); g.restore();
    g.fillStyle = "#6b5a3a"; const who = names.join(" \u00b7 ");
    let p2 = 26; const f2 = p => `700 ${p}px Fredoka, 'Trebuchet MS', Arial, sans-serif`;
    g.font = f2(p2); while (g.measureText(who).width > 456 && p2 > 15) { p2 -= 1; g.font = f2(p2); }
    g.fillText(who, 256, 122);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(at.w, at.h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    m.position.set(at.x, at.y, at.z); m.name = "FarmNeighbourBoard";
    L.spot.obj.add(m);
    return m;
}
const _bye = m => { if (!m) return; m.removeFromParent(); m.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); };
function dropNeighbours() {
    for (const s of NB.slots) { disposeHerd(s.herd); _bye(s.board); }
    for (const m of NB.dress) _bye(m);
    NB.slots = []; NB.dress = []; NB.key = null;
}
const _mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 });
/** What makes a pen read as KEPT (somebody's: pecked earth, straw by the hutch, feed in the tray, the hutch door open)
 *  or as FREE on purpose (grass, the hutch shut, a "Free pen" board in the same hand). */
function dressPen(i, kept) {
    const [x0, x1] = NEIGH.pens[i], cx = (x0 + x1) / 2, hz = NEIGH.z0 + 1.25, G = new THREE.Group(); G.name = "FarmNeighbourDress";
    const flat = (x, z, rx, rz, c, y) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 12), _mat(c)); m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.position.set(x, y, z); m.receiveShadow = true; G.add(m); };
    if (kept) {
        flat(cx + 0.4, NEIGH.z1 - 2.1, 2.3, 1.7, "#a98a62", 0.03); flat(cx - 0.9, NEIGH.z1 - 1.2, 0.9, 0.7, "#b3946b", 0.034);
        flat(cx, hz + 1.9, 0.95, 0.6, "#d9b24a", 0.04); flat(cx + 1.3, hz + 1.5, 0.5, 0.36, "#e3c160", 0.042);
        const feed = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.05, 0.28), _mat("#e0b94e")); feed.position.set(x1 - 1.25, 0.215, NEIGH.z1 - 1.3); G.add(feed);
        for (let k = 0; k < 7; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.05), _mat("#e6c765")); s.position.set(x1 - 1.9 + ((k * 37) % 13) / 10, 0.045, NEIGH.z1 - 0.95 + ((k * 53) % 7) / 14); G.add(s); }
    } else {
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.04), _mat("#b08a5c")); door.position.set(cx, 0.6, hz + 0.68); G.add(door);
        for (const y of [0.42, 0.78]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.02), _mat("#7a5c3c")); bar.position.set(cx, y, hz + 0.71); G.add(bar); }
        const b = nbBoard(i, null, []); if (b) { b.removeFromParent(); G.add(b); }
    }
    L.spot.obj.add(G); NB.dress.push(G);
}
/** Draw what the relay last said (never a player who is here live: her animals are in the big pen already). */
export function syncNeighbours() {
    if (!L.spot) return;
    const tier = (ctx.gfx && ctx.gfx.tier) || "medium", low = tier === "low", t = today();
    const skip = [...L.guests.values()].flatMap(G => [G.name, G.peer && G.peer.name]).filter(Boolean); try { const me = ctx.player && ctx.player.name && ctx.player.name(); if (me) skip.push(me); } catch (e) { /* no name */ }
    const rows = R.pickPens(L.force.pens || PENS.pens, t, { max: low ? NEIGH.low : NEIGH.max, skip });
    const key = L.spot.key + "#" + rows.map(r => r.u + ":" + r.list.map(a => a.kind + a.n).join("")).join("|");
    if (key === NB.key) return;
    dropNeighbours(); NB.key = key;
    NEIGH.pens.forEach((_, i) => dressPen(i, i < rows.length));
    rows.forEach((r, i) => {
        const defs = r.list.map((a, j) => ({ id: "nb" + i + ":" + j, species: SPECIES_OF[a.kind], name: a.name, yard: "nb" + i, kid: a.kind === "kid", guest: r.u }));
        NB.slots.push({ u: r.u, herd: makeHerd(L.spot.obj, { defs, k0: 200 + i * 10, name: "FarmNeighbour" + i, tier, low }), board: nbBoard(i, r.u, r.list.map(a => a.name)) });
    });
    emit("farm:neighbours", { n: rows.length });
}
/** She's at the farm: say what's in her pen (when it changed / once a day), ask who else keeps one here. */
async function askRelay() {
    if (!farmSwitch() || dina()) return;
    try { await publish(S, today()); } catch (e) { /* later */ }
    try { if (await fetchPens()) syncNeighbours(); else if (!NB.slots.length) syncNeighbours(); } catch (e) { /* only the live pens, as before */ }
}

/** The eggs waiting in the nests: real eggs on the straw by the hutch's door (show, don't write). */
const NEST = { x: YARDS.pen.x1 - 4, z: YARDS.pen.z0 + 3.4 + 1.9, stand: { x: YARDS.pen.x1 - 4, z: YARDS.pen.z0 + 3.4 + 3.3 } };
function syncEggs() {
    if (!L.spot) return;
    const n = R.waiting(S, today(), rest);
    if (!L.eggs) {
        L.eggs = new THREE.Group(); L.eggs.name = "FarmEggs";
        const geo = new THREE.SphereGeometry(0.075, 8, 6).scale(1, 1.3, 1), mat = new THREE.MeshStandardMaterial({ color: "#f3e9d2", roughness: 0.6 });
        for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(geo, mat); m.position.set(NEST.x - 0.3 + (i % 3) * 0.3, 0.42 + (i > 2 ? 0.0 : 0.02), NEST.z - 0.25 + Math.floor(i / 3) * 0.2); m.rotation.z = 0.4 + i; L.eggs.add(m); }
        L.spot.obj.add(L.eggs);
    }
    L.eggs.children.forEach((m, i) => { m.visible = i < n; });
}

/** 🥚 Yankel's own hens lay too: somebody in town asked her for a few (connect › favors "eggs"), so there are three in the coop's nest
 *  boxes, and she reaches in. They go to him, never into her basket: nothing to sell. (Her own hens take real days to grow up.) */
const BOXES = { x: 22.5, y: 1.08, z: -7.8, stand: { x: 22.5, z: -6.5 } };
const errand = () => { try { return ctx.talk.carrying().some(x => x.f.id === "eggs" && !x.did); } catch (e) { return false; } };
function syncErrand() {
    const n = errand() && !rest() ? 3 : 0;
    if (!n && !L.asked) return;
    if (!L.asked && L.spot) {
        L.asked = new THREE.Group(); L.asked.name = "FarmErrandEggs";
        const geo = new THREE.SphereGeometry(0.075, 8, 6).scale(1, 1.3, 1), mat = new THREE.MeshStandardMaterial({ color: "#f3e9d2", roughness: 0.6 });
        for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(geo, mat); m.position.set(BOXES.x + (i - 1) * 0.93, BOXES.y, BOXES.z + 0.12); m.rotation.z = 0.5 + i; L.asked.add(m); }
        L.spot.obj.add(L.asked);
    }
    if (L.asked) L.asked.visible = n > 0 && !L.picking;
}
function pickErrand() {
    if (L.busy || !L.spot) return;
    const P = ctx.foot.pos, w = W(BOXES.x, BOXES.z), h = toLocal(L.spot, P.x, P.z);
    L.busy = "eggs"; let up = false;
    const done = o => { L.busy = false; L.picking = false; if (!o) return; emit("farm:eggs", { n: 3, for: "errand" }); syncErrand(); herSay(pick(LULU.underHer), 3); };
    const ok = useAt({ x: P.x, z: P.z, px: w.x, pz: w.z }, { g: "rub", at: 0.2, dur: 1.5,
        beat() { if (up) return; up = true; L.picking = true; syncErrand(); for (let i = 0; i < 3; i++) { L.fx.egg(BOXES.x + (i - 1) * 0.93, BOXES.y, BOXES.z + 0.12, h.x, 1.0, h.z, 0.1 + i * 0.25); A.sfxPop(0.5); } },
        end: done });
    if (!ok) done(true);
}

// ── building / dropping the live farm ────────────────────────────────────────────────────────────────────────────
function build(sp) {
    drop();
    L.spot = sp;
    const tier = (ctx.gfx && ctx.gfx.tier) || "medium", low = tier === "low";
    L.herd = makeHerd(sp.obj, { low, tier });
    L.fx = makeFx(sp.obj);
    L.penKey = ""; syncPen(); syncEggs(); syncNeighbours();
    L.hello = false; L.onGrounds = false; L.last = null;
    emit("farm:live", { s: sp.s });
}
function drop() {
    if (!L.spot) return;
    letGo();
    disposeHerd(L.herd); disposeHerd(L.pen); dropNeighbours();
    if (L.fx) L.fx.dispose();
    if (L.yankel) { L.yankel.obj.removeFromParent(); L.yankel = null; }
    if (L.eggs) { L.eggs.removeFromParent(); L.eggs = null; }
    if (L.asked) { L.asked.removeFromParent(); L.asked = null; } L.picking = false;
    if (L.plate2) { L.plate2.removeFromParent(); L.plate2.geometry.dispose(); L.plate2 = null; }
    if (L.plate) { L.plate.removeFromParent(); L.plate.material.map.dispose(); L.plate.material.dispose(); L.plate.geometry.dispose(); L.plate = null; }
    L.spot = null; L.herd = null; L.pen = null; L.fx = null; L.feeders = []; L.guests.clear(); L.feedT = 0; L.brushT = 0; L.penDue = false; L.peerN = 0;
}
on("run:start", drop);
on("chunk:dispose", ({ chunk }) => { if (L.spot && L.spot.chunk === chunk) drop(); });

// ── Farmer Yankel ────────────────────────────────────────────────────────────────────────────────────────────────
function yankelAt() {
    const night = ((ctx.atmos && ctx.atmos.night) || 0) > 0.55;
    return night ? { x: CHAIR.x, z: CHAIR.z, talk: { x: CHAIR.x - 0.2, z: CHAIR.z + 1.7 }, night } : { x: STAND.yankel.x, z: STAND.yankel.z, talk: STAND.talk, night };
}
function tickYankel(dt, me) {
    if (rest()) { if (L.yankel) { L.yankel.obj.removeFromParent(); L.yankel = null; } return; }      // (Shabbos / Yom Tov: he's home; the stand is shut)
    if (!L.yankel) {
        if (!models.npcMan) { ensureModels(["npcMan"]).catch(() => {}); return; }
        L.yankel = spawnPerson("npcMan", { colors: YANKEL.colors });
        L.yankel.obj.name = "FarmerYankel";
        ctx.scene.add(L.yankel.obj);
        L.yAt = null;
    }
    const at = yankelAt(), w = W(at.x, at.z), o = L.yankel.obj;
    if (!L.yAt || L.yAt.night !== at.night) { o.position.set(w.x, 0, w.z); L.yAt = at; }
    else { o.position.x += (w.x - o.position.x) * Math.min(1, dt * 2); o.position.z += (w.z - o.position.z) * Math.min(1, dt * 2); }
    const hx = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    if (hx) L.yankel.face(hx.x, hx.z, dt, 3);
    const d = hx ? Math.hypot(hx.x - o.position.x, hx.z - o.position.z) : 99;
    L.yankel.update(dt, { talk: L.busy === "yankel", wave: !L.busy && d < 16 && d > 5 && Math.sin(now() * 0.9) > 0.94 });
    // his hello, once a visit, when she walks up
    if (!L.hello && me.foot && d < 9 && !ctx.dialogOpen) {
        L.hello = true;
        const gap = R.visit(S, today()); saveSoon();
        const g = gap < 0 ? FIRST : (GAP.find(([n]) => gap >= n) || [0, pick(HELLO)])[1];
        sayOver(o, g, 2.25, 3.4);
        if (ctx.earn && ctx.earn.first) try { ctx.earn.first("farm", "Your first visit to Kugel Acres"); } catch (e) { /* earn's own rules */ }
        emit("stat", { id: "farmVisits", n: 1 });
    }
}
const PHASE_HOUR = { dawn: 6, morning: 8, noon: 13, afternoon: 15, golden: 18, sunset: 19, dusk: 20, night: 23 };
/** What Yankel can see right now (for his opinions). */
export function context() {
    const at = ctx.atmos, info = at && at.info ? at.info() : {}, t = today();
    let season = null, erev = false;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); if (d) { season = d.main || (d.chanukah ? "chanukah" : null); erev = !!d.erev; } } catch (e) { /* no calendar */ }
    let pet = null, petName = "";
    try { const p = ctx.pets && ctx.pets.active && ctx.pets.active(); if (p) { pet = p.species; petName = p.name; } } catch (e) { /* no pets */ }
    return { hour: PHASE_HOUR[info.phase] != null ? PHASE_HOUR[info.phase] : 13, night: ((at && at.night) || 0) > 0.55, rain: !!(at && at.weather === "rain"), snow: !!(at && at.weather === "snow"),
        season, erev, pet, petName, hens: R.hens(S, t).length, chicks: S.list.length - R.hens(S, t).length, rest: rest() };
}
export function opinion(c = context(), all = false) {
    const fits = OPINIONS.filter(([when]) => { try { return when(c); } catch (e) { return false; } });
    if (all) return fits.flatMap(f => f[1]);
    // (the more particular the moment, the likelier he talks about it: the first two that fit, else his standing stock)
    const from = fits.length > 1 && Math.random() < 0.7 ? fits[Math.floor(Math.random() * Math.min(2, fits.length - 1))] : fits[fits.length - 1];
    return pick(from[1]);
}
const YO = { emoji: YANKEL.emoji, color: YANKEL.color };
/** MORE BUSINESS AT THE STAND (golden rule 13: one person, one menu): another feature adds rows to Yankel's menu —
 *  fn({ yankel: the Person, say(line) }) → [{ label, run: async () => a line for him to say | null }] (the farmer career:
 *  features/careers/farmwork.js — renting beds, selling her crates). Shown above "What do you think, Yankel?". */
export const YANKEL_ROWS = [];
/** ✋ at Yankel: he ASKS what she needs (golden rule 13) — her eggs, a chick, a goat kid, the kitten, or just his opinion. */
async function talk() {
    if (L.busy) return;
    L.busy = "yankel";
    try {
        for (let k = 0; k < 8; k++) {
            const t = today(), q = R.quote(S, t, rest), ops = [];
            if (S.basket > 0) ops.push([q.eggs ? `🥚 Sell my eggs · ${q.eggs} for ${q.coins}` : "🥚 Sell my eggs", "sell"]);
            const cc = R.canAdd(S, "chick", wallet.coins), ck = R.canAdd(S, "kid", wallet.coins);
            if (cc.why !== "full" && cc.why !== "kind") ops.push([`🐥 A chick for my pen · ${PEN.kinds.chick.price}`, "chick"]);
            if (ck.why !== "full" && ck.why !== "kind") ops.push([`🐐 A goat kid for my pen · ${PEN.kinds.kid.price}`, "kid"]);
            if (!S.cat && ctx.pets && ctx.pets.on && ctx.pets.on()) ops.push(["🐈 That kitten keeps following me", "cat"]);
            for (const fn of YANKEL_ROWS) { try { for (const row of fn({ yankel: L.yankel }) || []) if (row && row.label && row.run) ops.push([row.label, row]); } catch (e) { console.error("[farm] menu row", e); } }
            ops.push(["💬 What do you think, Yankel?", "think"], ["✖ Just looking", "bye"]);
            const i = await choose(YANKEL.name, k ? "Anything else?" : SHOP.ask, ops.map(o => o[0]), YO);
            const a = i >= 0 && ops[i] ? ops[i][1] : "bye";
            if (a === "bye") { await say(YANKEL.name, pick(SHOP.bye), YO); return; }
            if (a && typeof a === "object") { let line = null; try { line = await a.run(); } catch (e) { console.error("[farm] menu row", e); } if (line) await say(YANKEL.name, line, YO); continue; }
            if (a === "think") { await say(YANKEL.name, opinion(), YO); continue; }
            if (a === "sell") {
                const r = sellEggs();
                await say(YANKEL.name, r.coins ? (S.basket > 0 ? fmt(SHOP.capPart, { n: r.eggs, c: r.coins }) : r.half ? fmt(SHOP.half, { n: r.eggs, c: r.coins }) : fmt(pick(SHOP.sold), { n: r.eggs, c: r.coins }).replace(/\b1 eggs/, "One egg").replace(/\b1 coins/, "1 coin")) : r.why === "rest" ? SHOP.rest : r.why === "cap" ? SHOP.cap : SHOP.empty, YO);
                continue;
            }
            if (a === "chick" || a === "kid") {
                const r = buyAnimal(a);
                await say(YANKEL.name, r.ok ? fmt(pick(SHOP[a]), { name: r.name }) : r.why === "poor" ? fmt(SHOP.poor, { c: r.price }) : r.why === "kind" ? SHOP.oneKid : r.why === "rest" ? SHOP.rest : SHOP.full, YO);
                continue;
            }
            if (a === "cat") {
                let r = null;
                try { r = ctx.pets.adopt("cat", { free: true }); } catch (e) { r = null; }
                if (r && r.ok) { S.cat = true; saveSoon(); A.sfxFanfare(); emit("farm:cat", { pet: r.pet }); }
                await say(YANKEL.name, r && r.ok ? pick(SHOP.cat) : SHOP.catNo, YO);
            }
        }
    } finally { L.busy = false; }
}
/** Sell her basket at the stand (the rules' hard daily cap). → { eggs, coins, why } */
export function sellEggs() {
    const r = R.sell(S, today(), rest);
    if (r.coins > 0) { addCoins(r.coins, "farm eggs"); A.sfxCoin(); saveSoon(); emit("farm:sold", { eggs: r.eggs, coins: r.coins, today: R.soldToday(S, today()) }); }
    return r;
}
/** A chick / a goat kid from Yankel (her coins) or from the pet store (`free`: the store took its own price). */
export function buyAnimal(k, { free = false, from = "yankel" } = {}) {
    if (!farmSwitch() || dina()) return { ok: false, why: "off", price: 0 };
    if (!free && rest()) return { ok: false, why: "rest", price: PEN.kinds[k] ? PEN.kinds[k].price : 0 };
    const c = R.canAdd(S, k, wallet.coins, free);
    if (!c.ok) return c;
    if (c.price > 0 && !wallet.spend(c.price)) return { ok: false, why: "poor", price: c.price };
    const a = R.add(S, k, today(), from);
    saveSoon(); L.penKey = ""; syncPen(); sharePen(true); publish(S, today(), { force: true }).catch(() => {});
    emit("farm:animal", { kind: k, name: R.nameOf(a), from });
    return { ok: true, price: c.price, name: R.nameOf(a), kind: k };
}

// ── what she does with her hands ─────────────────────────────────────────────────────────────────────────────────
function share(a, i) {
    if (now() - L.shareAt < ZOO.shareEvery || !ctx.mp || !ctx.mp.event || !ctx.mp.connected) return false;
    L.shareAt = now();
    try { ctx.mp.event("farm", { a, i }); L.sent = (L.sent || 0) + 1; } catch (e) { /* offline */ }
    return true;
}
function sharePen(force = false) {
    if (!ctx.mp || !ctx.mp.event || !ctx.mp.connected || !S.list.length) return;
    if (!force && now() - L.penSentAt < 60) return;
    L.penSentAt = now();
    try { ctx.mp.event("farm", { a: "n", w: R.toWire(S, today()) }); L.sent = (L.sent || 0) + 1; } catch (e) { /* offline */ }
}
on("mp:event", e => {
    if (!e || e.k !== "farm" || !e.d || !L.spot || !farmSwitch()) return;
    const d = e.d, p = e.peer;
    if (d.a === "n" && p) {
        const key = String(e.from).slice(0, 24), list = R.fromWire(d.w);
        if (list.length) L.guests.set(key, { name: String(p.name || "A friend").slice(0, 18), list, peer: p, at: now() }); else L.guests.delete(key);
        syncNeighbours();
        L.penKey = ""; syncPen();
        if (!e.late) sharePen();              // (she just arrived: she should see mine too — at most one a minute)
        return;
    }
    if (e.late) return;
    if (d.a === "f" && p) { L.feeders.push({ peer: p, until: now() + ZOO.feedSecs }); return; }
    const a = L.herd && L.herd.list[d.i | 0];
    if (a && (d.a === "p" || d.a === "b")) { a.petT = d.a === "b" ? 3.2 : 2; if (L.fx) L.fx.hearts(a.cur.x, a.cur.y + a.B.tall, a.cur.z, 3); }
});
/** Where she stands to put a hand on it: at its shoulder, on whichever side of it she is (never at its nose or inside it). */
export function shoulder(a, P = ctx.foot.pos) {
    const c = a.cur, me = toLocal(L.spot, P.x, P.z), fx = Math.sin(c.h), fz = Math.cos(c.h), rx = Math.cos(c.h), rz = -Math.sin(c.h);
    const side = ((me.x - c.x) * rx + (me.z - c.z) * rz) < 0 ? -1 : 1, out = a.B.r * 0.42 + 0.5, fwd = a.B.r * 0.3;
    const at = W(c.x + fx * fwd + rx * side * out, c.z + fz * fwd + rz * side * out), to = W(c.x + fx * fwd * 1.6, c.z + fz * fwd * 1.6);
    return { x: at.x, z: at.z, px: to.x, pz: to.z };
}
function petIt(a, brush = false) {
    const F = footF();
    if (!F || !L.spot) return;
    const P = ctx.foot.pos, sh = shoulder(a, P);
    const feeding = L.feedT > 0 && !brush;
    L.busy = "pet";
    let did = false;
    a.petT = 0.6;           // (it stops for her as she steps up)
    const low = Math.max(0, Math.min(1, (1.05 - a.B.tall) / 0.6));          // (a hen, a chick, a lamb: down to it)
    const ok = useAt(sh, { g: feeding ? "toss" : low > 0.05 ? "stroke" : "rub", at: low > 0.05 ? 0.12 : 0.25, low, free: !brush,          // (the stick ends a pat; brushing is a job)
        dur: brush ? 2.6 : low > 0.05 ? 1.75 : 1.5,
        beat(t) {
            if (did || t < 0.35) return;
            did = true;
            a.petT = brush ? 3.4 : 2.2;
            L.fx.hearts(a.cur.x, a.cur.y + a.B.tall, a.cur.z, brush ? 6 : 4);
            if (feeding) { const h = toLocal(L.spot, P.x, P.z); L.fx.feed(h.x, 1.1, h.z, a.cur.x, a.cur.z, 8); A.sfxFoley("crunch"); L.feedT = Math.min(L.feedT, 2.5); }
            else A.sfxPop(0.6);
            if (a.view) voice(a.B.voice, a.view.group);
            if (a.view) sayOver(a.view.group, pick(a.B.pet), a.B.tall + 0.55, 2);
            emit("stat", { id: "farmPets", n: 1 });
            emit("farm:pet", { id: a.def.id, species: a.def.species, brush, feed: feeding });
            if (a.def.mine == null && !a.def.guest) share(brush ? "b" : "p", a.k);
        },
        end(o) {
            L.busy = false;
            if (!o) return;
            if (brush) { herSay(pick(LULU.brush)); L.brushT = 0; }
            else if (Math.random() < 0.34 && PETTED[a.def.species]) herSay(pick(PETTED[a.def.species]));
        } });
    if (!ok) L.busy = false;
}
function takeFeed() {
    if (L.busy) return;
    if (!wallet.spend || !wallet.spend(ZOO.feedPrice)) { herSay(pick(LULU.noCoin)); A.sfxFoley("click"); return; }
    const w = W(FEED.x, FEED.z), P = ctx.foot.pos;
    L.busy = "feed";
    const ok = useAt({ x: P.x, z: P.z, px: w.x, pz: w.z }, { g: "tap", at: 0.2, dur: 1.0, end() { L.busy = false; if (L.feedT > 0 && !L.herd.list.some(a => a.eatT > 0)) herSay(pick(LULU.gotFeed)); } });
    if (!ok) L.busy = false;
    A.sfxFoley("clink"); A.sfxFoley("crunch", 0.25);
    L.feedT = ZOO.feedSecs;
    emit("stat", { id: "farmFeeds", n: 1 }); emit("farm:feed", { price: ZOO.feedPrice });
    share("f", 0);
}
const BRUSH = { x: YARDS.cow.x0 + 0.5, z: YARDS.cow.gate[1] - 3.4 };
function takeBrush() { L.brushT = 120; A.sfxFoley("click"); herSay(pick(LULU.gotBrush)); emit("farm:brush", {}); }
function collectEggs() {
    if (L.busy || !L.spot) return;
    const t = today();
    if (rest()) { herSay(pick(LULU.restEggs)); return; }
    const w = R.waiting(S, t, rest);
    if (!w) { herSay(pick(LULU.noEggs)); return; }
    if (S.basket >= PEN.basket) { herSay(pick(LULU.basketFull)); return; }
    const n = R.collect(S, t, rest), P = ctx.foot.pos, nw = W(NEST.x, NEST.z), h = toLocal(L.spot, P.x, P.z);
    saveSoon();
    L.busy = "eggs";
    const ok = useAt({ x: P.x, z: P.z, px: nw.x, pz: nw.z }, { g: "rub", at: 0.2, dur: 0.9 + n * 0.18,
        beat(tt) { if (L.eggT == null) { L.eggT = 0; for (let i = 0; i < n; i++) { L.fx.egg(NEST.x - 0.3 + (i % 3) * 0.3, 0.45, NEST.z, h.x, 1.0, h.z, 0.25 + i * 0.18); A.sfxPop(0.5); } syncEggs(); } },
        end(o) { L.busy = false; L.eggT = null; if (o) herSay(pick(LULU.eggs)); } });
    if (!ok) { L.busy = false; L.eggT = null; }
    syncEggs();
    emit("farm:eggs", { n, basket: S.basket });
}

// ── the ✋ spots (foot's): one each — the nearest animal, the dispenser, the brush, the nests, Yankel ──────────────
let curA = null;
const here = () => farmSwitch() && !dina() && !!L.spot && onFoot();
const SPOTS = [
    { r: 2.2, short: "PET",
        pos() {
            curA = null;
            if (!here() || !L.herd) return null;
            const p = toLocal(L.spot, ctx.foot.pos.x, ctx.foot.pos.z);
            curA = nearestAnimal(L.herd, p.x, p.z, ZOO.petReach) || (L.pen && nearestAnimal(L.pen, p.x, p.z, ZOO.petReach));
            if (!curA) for (const s of NB.slots) { curA = nearestAnimal(s.herd, p.x, p.z, ZOO.petReach); if (curA) break; }
            return curA ? W(curA.cur.x, curA.cur.z) : null;
        },
        label() { if (!curA) return null; const n = curA.def.name.toUpperCase(); return L.brushT > 0 && curA.def.species === "cow" ? `🪮 BRUSH ${n}` : L.feedT > 0 ? `🌾 FEED ${n}` : curA.inside && curA.pose === "sleep" ? `🤫 PET ${n}` : `✋ PET ${n}`; },
        act() { if (curA) petIt(curA, L.brushT > 0 && curA.def.species === "cow"); } },
    { r: 2.0, short: "FEED", pos() { return here() && !rest() && L.feedT <= 0 ? W(FEED.x, FEED.z + 0.8) : null; }, label: () => `🌾 FEED · ${ZOO.feedPrice} 💰`, act: takeFeed },
    { r: 1.9, short: "BRUSH", pos() { return here() && L.brushT <= 0 ? W(BRUSH.x - 1.1, BRUSH.z) : null; }, label: () => "🪮 TAKE THE BRUSH", act: takeBrush },
    { r: 2.0, short: "EGGS", pos() { return here() && R.hens(S, today()).length ? W(NEST.stand.x, NEST.stand.z) : null; },
        label() { const n = R.waiting(S, today(), rest); return n ? `🥚 COLLECT ${n} EGG${n > 1 ? "S" : ""}` : "🥚 THE NESTS"; }, act: collectEggs },
    { r: 1.9, short: "EGGS", pos() { if (!here()) return null; syncErrand(); return L.asked && L.asked.visible ? W(BOXES.stand.x, BOXES.stand.z) : null; }, label: () => "🥚 REACH UNDER THE HEN", act: pickErrand },
    { r: 2.4, short: "YANKEL", pos() { if (!here() || !L.yankel) return null; const t = yankelAt().talk; return W(t.x, t.z); }, label: () => "👨‍🌾 TALK TO FARMER YANKEL", act: () => { talk(); } },
];
on("boot", () => { if (farmSwitch() && ctx.foot && ctx.foot.addSpot) for (const s of SPOTS) ctx.foot.addSpot(s); });
// 🎬 in her own pen the camera comes in: her, her hens and the coop in one close picture (foot's place framing)
const _from = new THREE.Vector3(), _lookV = new THREE.Vector3(), PEN_FOCUS = { x: YARDS.pen.x1 - 5.5, z: YARDS.pen.z0 + 6 };
on("boot", () => {
    if (!farmSwitch() || !ctx.foot || !ctx.foot.addFrame) return;
    ctx.foot.addFrame(F => {
        if (!L.spot || !L.pen || !farmSwitch() || L.busy === "yankel") return null;
        const me = toLocal(L.spot, F.pos.x, F.pos.z), Y = YARDS.pen;
        if (me.x < Y.x0 + 0.4 || me.x > Y.x1 - 0.4 || me.z < Y.z0 + 0.4 || me.z > Y.z1 - 0.6) return null;
        // (behind her, looking past her toward the coop: 4.4 m back, 2.3 m up)
        let dx = me.x - PEN_FOCUS.x, dz = me.z - PEN_FOCUS.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
        const a = W(me.x + dx * 4.4, me.z + dz * 4.4), b = W(me.x - dx * 1.6, me.z - dz * 1.6);
        _from.set(a.x, 2.3, a.z); _lookV.set(b.x, 0.8, b.z);
        return { from: _from, look: _lookV, fov: 52, rate: 2.4 };
    });
    // …and at a neighbour's rail it comes in and down: her at the rail, the animals coming over, the name on the board
    ctx.foot.addFrame(F => {
        if (!L.spot || !NB.dress.length || !farmSwitch() || L.busy === "yankel") return null;
        const me = toLocal(L.spot, F.pos.x, F.pos.z);
        if (me.z < NEIGH.z0 || me.z > NEIGH.z1 + 2.6) return null;
        if (!NEIGH.pens.some(([x0, x1]) => me.x >= x0 && me.x < x1)) return null;
        // (she stands at the left of the picture, the pen and its board open to her right; a phone held upright is a
        //  narrow window: from further back and higher, over her head)
        const tall = window.innerHeight > window.innerWidth * 1.15, inPen = me.z < NEIGH.z1, back = (tall ? 3.4 : 3.0) + (inPen ? 0.6 : 0);
        const a = W(me.x + (tall ? 0.75 : 0.95), me.z + back), b = W(me.x + (tall ? 1.2 : 1.15), Math.min(me.z - 1.2, NEIGH.z1 - (tall ? 3.6 : 1.3)));
        _from.set(a.x, tall ? 4.2 : 1.8, a.z); _lookV.set(b.x, tall ? 0.3 : 0.8, b.z);
        return { from: _from, look: _lookV, fov: tall ? 70 : 46, rate: 2.6 };
    });
});

// ── every frame while a copy is near ─────────────────────────────────────────────────────────────────────────────
const _peers = [], _pl = [], _eye = {};
export function tick(dt, nearSpot) {
    if (!farmSwitch() || dina()) { drop(); return; }
    const sp = nearSpot(L.spot ? FAR : NEAR);
    if (sp !== L.spot) { if (sp) build(sp); else drop(); }
    if (!L.spot) return;
    // who's here: her (in the farm's metres, with her speed) + the other players this screen draws
    const foot = !!(ctx.foot && ctx.foot.active && ctx.foot.pos), hp = foot ? ctx.foot.pos : ctx.car && ctx.car.pos, me = L.me;
    if (hp) {
        const p = toLocal(L.spot, hp.x, hp.z);
        me.speed = L.last && dt > 0 ? Math.min(40, Math.hypot(p.x - L.last.x, p.z - L.last.z) / dt) : 0;
        me.x = p.x; me.z = p.z; me.foot = foot; me.feed = L.feedT > 0; me.wx = hp.x; me.wz = hp.z;
        L.last = { x: p.x, z: p.z };
    }
    _pl.length = 0; _pl.push(me);
    if (ctx.mp && ctx.mp.drawnPeers) {
        _peers.length = 0; ctx.mp.drawnPeers(_peers);
        for (const q of _peers) { const p = toLocal(L.spot, q.x, q.z); _pl.push({ x: p.x, z: p.z, speed: q.mps || 0, foot: q.foot, feed: false, me: false }); }
    }
    for (let i = L.feeders.length - 1; i >= 0; i--) {
        const f = L.feeders[i];
        if (now() > f.until || !Number.isFinite(f.peer.drawnX)) { L.feeders.splice(i, 1); continue; }
        const p = toLocal(L.spot, f.peer.drawnX, f.peer.drawnZ); _pl.push({ x: p.x, z: p.z, speed: 0, foot: true, feed: true, me: false });
    }
    const cp = ctx.camera && ctx.camera.position, eye = cp ? toLocal(L.spot, cp.x, cp.z, _eye) : null;
    tickHerd(L.herd, dt, _pl, eye);
    if (L.pen) tickHerd(L.pen, dt, _pl, eye);
    for (const s of NB.slots) tickHerd(s.herd, dt, _pl, eye);
    if (L.onGrounds && (L.pubT = (L.pubT || 0) + dt) > 20) { L.pubT = 0; publish(S, today()).catch(() => {}); }      // (a "wait" from the relay: said again later)
    L.fx.update(dt);
    tickYankel(dt, me);
    if (L.feedT > 0) {
        L.feedT -= dt;
        // (the handful trickles out of her hand while somebody's eating)
        if ((L.feedDrip = (L.feedDrip || 0) - dt) <= 0) { L.feedDrip = 1.1; const e = L.herd.list.find(a => a.eatT > 0); if (e) { L.fx.feed(me.x, 1.0, me.z, e.cur.x, e.cur.z, 4); A.sfxFoley("crunch"); if (Math.random() < 0.3) herSay(pick(LULU.feed)); } }
        for (const a of L.herd.list) if (a.eatT > 0) a.eatT -= dt;
        if (L.feedT <= 0) { A.sfxFoley("crunch"); if (Math.abs(me.x) < 60 && me.z > -46 && me.z < 37) herSay(pick(LULU.feedGone)); }
    }
    if (L.brushT > 0) L.brushT -= dt;
    { const f = footF(), out = Math.abs(me.x) > 62 || me.z < -48 || me.z > 39; if (out && L.brushT > 0) L.brushT = 0;       // (the brush stays at the farm)
      hold(dt, foot && f && f.lulu && !out && ctx.state === "footRun" ? (L.brushT > 0 ? "brush" : L.feedT > 0 ? "feed" : S.basket > 0 && L.onGrounds && !L.busy ? "eggs" : null) : null, f && f.lulu, L.feedT / ZOO.feedSecs, !L.busy && f && f.phase === "walk"); }
    // on the grounds: her pen goes out to the players near her, once
    const inside = Math.abs(me.x) < 60 && me.z > -46 && me.z < 37;
    if (inside && !L.onGrounds) { askRelay(); L.penDue = true; if ((L.eggCheck = today()) !== L.eggDay) { L.eggDay = L.eggCheck; syncEggs(); syncPen(); } }
    L.onGrounds = inside;
    // (…and again whenever another player comes into view while she's here — she should see it too; never more than one a quarter minute)
    if (inside && _peers.length > (L.peerN || 0)) L.penDue = true;
    L.peerN = _peers.length;
    if (L.penDue && inside && now() - L.penSentAt > 15 && ctx.mp && ctx.mp.connected) { L.penDue = false; sharePen(true); }
    // the hens she ran through, the goat on her sleeve — she says so (now and then)
    for (const a of L.herd.list) {
        if (a.nib) { a.nib = false; herSay(pick(LULU.nibble)); A.sfxFoley("crunch"); emit("farm:nibble", { id: a.def.id }); }
        if (a.fright > 1.25 && now() - L.scatterAt > 9 && me.foot && me.speed > ZOO.scatterSpeed) { L.scatterAt = now(); herSay(pick(LULU.scatter)); A.sfxFoley("squeak"); emit("farm:scatter", {}); }
    }
    // the yard's murmur: now and then somebody near her says something (her screen only; quiet at night)
    if ((L.murmur = (L.murmur == null ? 4 : L.murmur) - dt) <= 0 && inside && !ctx.skipping) {
        L.murmur = 6 + Math.random() * 8;
        const near = L.herd.list.filter(a => !a.inside && a.petT <= 0 && Math.hypot(a.cur.x - me.x, a.cur.z - me.z) < 24);
        if (near.length && !ctx.skipping) { const a = pick(near); if (a.view) voice(a.B.voice, a.view.group, 0.8); }
    }
    dogAndGoose(dt, me);
    // guests who left: their animals go with them
    for (const [key, G] of L.guests) if (now() - G.at > 20 && !(G.peer && G.peer.onScreen && !G.peer.left && !G.peer.dropping)) { L.guests.delete(key); L.penKey = ""; syncPen(); syncNeighbours(); }
}
/** Her own dog herds the sheep — and gets told off by the goose. Comedy, no harm: the sheep bunch up, Mrs. Ganz honks. */
function dogAndGoose(dt, me) {
    let dog = null;
    try { const p = ctx.pets && ctx.pets.active && ctx.pets.active(); if (p && p.species === "dog") dog = p; } catch (e) { dog = null; }
    if (L.force.dog) dog = L.force.dog;
    if (!dog || !me.foot || now() - L.dogAt < 55) return;
    const Y = YARDS.sheep, near = me.x > Y.x0 - 3 && me.x < Y.x1 + 3 && me.z > Y.z0 - 3 && me.z < Y.z1 + 3;
    const pond = Math.hypot(me.x - POND.x, me.z - POND.z) < POND.rx + 7;
    if (near) {
        L.dogAt = now();
        for (const a of L.herd.list) if (a.B.flock) { const d = Math.hypot(a.cur.x - me.x, a.cur.z - me.z) || 1; a.fright = 2.2; a.fx = (a.cur.x - me.x) / d; a.fz = (a.cur.z - me.z) / d; }
        herSay(pick(SHEEP_HERDED)); emit("farm:herded", { dog: dog.name });
    } else if (pond) {
        L.dogAt = now();
        const g = L.herd.list.find(a => a.def.species === "goose");
        if (g && !g.inside) { g.way = [[me.x + 1.2, me.z + 0.6, 0]]; g.wi = 0; if (g.view) { sayOver(g.view.group, pick(GOOSE), 1.6, 2.4); voice("honk", g.view.group, 1.2); } }
        setTimeout(() => herSay(fmt(pick(DOG_TOLD), { dog: dog.name || "The dog" }), 3), 1400);
        emit("farm:goose", { dog: dog.name });
    }
}
export const liveDebug = { NB, PENS, syncNeighbours, askRelay, publish: () => publish(S, today(), { force: true }), shoulder, L, S, R, SPOTS, NEST, BRUSH, context, opinion, petIt, takeFeed, takeBrush, collectEggs, talk, sellEggs, buyAnimal, syncPen, syncEggs, isRest, today, penDefs };
