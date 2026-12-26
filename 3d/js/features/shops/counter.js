// features/shops/counter.js — the shops you buy over a COUNTER (or out of a van): the same walk-up → ✋ → card →
// ask → buy as the dealership, for the garage catalogue's ITEMS.
//   🛒 the MAKOLET (grocery + pharmacy, one per town — town data `uses.makolet`): pepper spray, the bubble shield
//      ("bubble wrap for cars"), Distracted Mode ("the phone plan"); its keeper in the doorway
//   😈 SHMEREL'S VAN (the black market — Velvel's cousin): missiles, the Mega 5-Pack, pepper spray ("the label's in
//      Russian"); a dark van at the kerb by the construction site (Lakewood) / the car service (Midwood), the side door
//      open, Shmerel leaning on it. Cartoon: they're "fireworks". Spawned only while she's near.
// ci/shops3: EVERY good stands on a little table by the door / by the van's side door with its price tag (goods.js) —
// shown while she's near on foot; the card's good lifts and turns. The day's stock, the punch card, the hours and the
// keeper's reactions are the shared shop kit (kit.js). Buying = garage/buy.js (the shared save's missiles / pepperSpray /
// shields / distractedUnlocked — exactly what the old Shop wrote; the kit's goods through buyExtra + ctx.perks).
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { models, ensureModels, cloneWithColors } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { kerbAt } from "../places/out.js";
import { openCard, cardTick, cardOpen, closeCard, cardSay, repaint } from "./card.js";
import * as LF from "./lift.js";
import { ITEMS as ITEMS_ } from "../garage/data.js";
import { MAKOLET, BLACK, STOCK } from "./data.js";
import * as kit from "./kit.js";
import { shelf, serve } from "./goods.js";
import { solidProps, along } from "../town/props.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const inTown = () => !!(ctx.town && ctx.town.active);
const townId = () => (inTown() && ctx.town.id) || "lakewood";
const party = () => !!(ctx.party && ctx.party.active);
const roam = () => party() && !!(ctx.openworld && ctx.openworld.partyTowns && ctx.openworld.partyTowns());

/** On foot in a town, nothing urgent: counters are open. */
function canShop() {
    if (!inTown() || ctx.state !== "footRun" || !ctx.foot || !ctx.foot.pos) return false;
    if (party() && !roam()) return false;
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || ctx.foot.chasing) return false;
    if (ctx.heist && (ctx.heist.robbery || ctx.heist.snatcher || ctx.heist.thief)) return false;
    return true;
}

// ── where each counter stands (world coords, in the town she's in) ──────
/** The makolet's door spot (town data) | null. */
function makoletSpot() { return inTown() && ctx.town.spot ? ctx.town.spot("makolet") : null; }
/** Shmerel's van: at the kerb `ahead` m along from a town spot; → { x, z, h, sx, sz (where she stands), nx, nz, ux, uz } | null. */
const VAN = { at: null, town: null };
function vanSpot() {
    if (!inTown()) return null;
    const id = ctx.town.id;
    if (VAN.at && VAN.town === id) return VAN.at;
    const cfg = BLACK.spot[id], sp = cfg && ctx.town.spot(cfg.spot);
    if (!sp) return null;
    const kb = kerbAt(sp, cfg.ahead);
    VAN.at = { x: kb.x, z: kb.z, h: kb.h, nx: sp.nx, nz: sp.nz, ux: sp.ux, uz: sp.uz, sp };
    VAN.town = id;
    return VAN.at;
}

/** The van is SOLID while it's there (she walked straight through it — the owner's glitch list, 2026-12-04): two circles
 *  along its length like a town parked car (town/parked.js), added once per copy of the town she's in and switched off
 *  (c.off) while the van isn't drawn, so it's never an invisible wall. */
function vanSolid(v, on) {
    const T = ctx.town && ctx.town.debug && ctx.town.debug.S ? ctx.town.debug.S.T : null;
    if (on && v && T && (!VAN.cols || VAN.colT !== T) && ctx.town.addCollider) {
        const fx = Math.sin(v.h), fz = Math.cos(v.h);
        VAN.cols = [1.35, -1.35].map(o => ctx.town.addCollider({ x: v.x + fx * o, z: v.z + fz * o, r: 1.05, kind: "car" })).filter(Boolean);
        VAN.colT = T;
    }
    for (const c of VAN.cols || []) c.off = !on;
}

// ── the counters ─────────────────────────────────────────────────────────
const COUNTERS = {
    makolet: {
        place: "makolet", stock: MAKOLET.stock, names: MAKOLET.names,
        title: () => `🛒 ${(MAKOLET[townId()] || MAKOLET.lakewood).name}`,
        keeper: () => MAKOLET.keeper[townId()] || MAKOLET.keeper.lakewood,
        lines: MAKOLET,
        // where she stands (✋) · where the keeper stands · where the item stand is · what the camera frames
        frame() {
            const sp = makoletSpot();
            if (!sp) return null;
            return { me: { x: sp.x, z: sp.z, ux: sp.ux, uz: sp.uz, nx: sp.nx, nz: sp.nz }, keeper: { x: sp.x - sp.nx * 1.3 + sp.ux * 1.4, z: sp.z - sp.nz * 1.3 + sp.uz * 1.4, h: Math.atan2(sp.nx, sp.nz) },
                stand: { x: sp.x - sp.nx * 0.9 - sp.ux * 1.2, y: 1.05, z: sp.z - sp.nz * 0.9 - sp.uz * 1.2 }, n: [sp.nx, sp.nz], u: [sp.ux, sp.uz], look: { x: sp.x - sp.nx * 1.5, z: sp.z - sp.nz * 1.5 } };
        },
        label: () => `🛒 ${(MAKOLET[townId()] || MAKOLET.lakewood).name.toUpperCase()}`,
    },
    black: {
        place: "black", stock: BLACK.stock, names: BLACK.names,
        title: () => `😈 ${BLACK.name}`,
        keeper: () => BLACK.keeper,
        lines: BLACK,
        frame() {
            const v = vanSpot();
            if (!v) return null;
            const fx = Math.sin(v.h), fz = Math.cos(v.h);
            // the van's kerb-side door faces the sidewalk (toward the lot line: −n from the street)
            const door = { x: v.x + v.nx * 1.4, z: v.z + v.nz * 1.4 };
            return { me: { x: v.x + v.nx * 2.6, z: v.z + v.nz * 2.6 }, keeper: { x: door.x + fx * 1.9, z: door.z + fz * 1.9, h: Math.atan2(v.nx, v.nz) },
                stand: { x: door.x - fx * 0.2 + v.nx * 0.2, y: 1.1, z: door.z - fz * 0.2 + v.nz * 0.2 }, n: [v.nx, v.nz], u: [fx, fz], look: { x: v.x, z: v.z } };
        },
        label: () => "😈 SHMEREL'S VAN — PSST…",
    },
};

// ── the keepers (+ Shmerel's van): spawned when she's near ──────────────
const K = {};
function keeperTick(id, dt) {
    const C = COUNTERS[id], f = inTown() ? C.frame() : null;
    const p = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    // (the keeper only while she's ON FOOT close by — a person is ~15 draw calls, and the town's budget is measured
    //  driving down its busiest street; Shmerel's van shows from 70 m, driving too: it's how she spots it)
    const d2 = f && p ? (f.me.x - p.x) ** 2 + (f.me.z - p.z) ** 2 : 1e9;
    const walking = !!(ctx.foot && ctx.foot.active) && ctx.state === "footRun";
    const want = (id === "black" ? d2 < 70 * 70 : walking && d2 < 40 * 40) && kit.open(C.place);
    let k = K[id];
    if (!want) { if (k) dropKeeper(id); return; }
    const showMan = id !== "black" || (walking && d2 < 40 * 40);
    const kd = C.keeper();
    if (!k) {
        const need = [kd.key, ...(id === "black" ? ["town_minivan"] : [])];
        if (need.some(n => !models[n])) { ensureModels(need).catch(() => {}); return; }
        k = K[id] = { p: spawnPerson(kd.key, { colors: kd.colors }), said: false, van: null };
        k.p.obj.name = "ShopKeeper_" + id;
        ctx.scene.add(k.p.obj);
        k.p.obj.visible = showMan;
        if (id === "black") {
            const v = vanSpot();
            k.van = cloneWithColors(models.town_minivan, { Paint: "#2B2D31" });
            k.van.position.set(v.x, 0, v.z); k.van.rotation.y = v.h;
            k.van.name = "ShmerelsVan";
            ctx.scene.add(k.van);
            vanSolid(v, true);
        }
        k.p.obj.position.set(f.keeper.x, 0, f.keeper.z);
        k.p.obj.rotation.y = f.keeper.h;
    }
    k.p.obj.visible = showMan;
    if (!showMan) return;
    const fp = ctx.foot && ctx.foot.active ? ctx.foot.pos : null;
    const close = fp && (fp.x - k.p.obj.position.x) ** 2 + (fp.z - k.p.obj.position.z) ** 2 < 10 * 10;
    // (the keeper looks up when she comes close and follows her with his head; a wave on hello / goodbye)
    if (close) kit.watch(k.p, fp.x, fp.z, dt, 4);
    k.p.update(dt, { wave: (close && !k.said && id !== "black") || kit.waving(k.p), talk: cardOpen() && S.id === id });
    if (close && !k.said && ctx.state === "footRun") { k.said = true; keeperSay(id, LF.owesLine(C.place) || pick(C.lines.hello), 3.2); }
    // (the goods on their table — while she's near on foot, like the keeper)
    if (walking && d2 < 30 * 30) rackShow(id, f); else if (R.id === id && !cardOpen()) dropRack();
    if (R.rack) R.rack.tick(dt);
}
function dropKeeper(id) {
    if (R.id === id) dropRack();
    const k = K[id];
    if (!k) return;
    ctx.scene.remove(k.p.obj);
    if (k.van) { ctx.scene.remove(k.van); vanSolid(null, false); }
    delete K[id];
}
function keeperSay(id, text, sec = 2.8, opts = undefined) { const k = K[id]; if (k && ctx.foot && ctx.foot.say) ctx.foot.say(k.p.obj, text, sec, opts); }

// ── the goods on their table (goods.js) ──────────────────────────────────
const S = { id: null, cam: null };
const R = { id: null, rack: null, table: null, group: null };
const tableMat = { makolet: new THREE.MeshStandardMaterial({ color: "#ECEFF1", roughness: 0.6 }), black: new THREE.MeshStandardMaterial({ color: "#5D4037", roughness: 0.8 }) };
const rackSolid = solidProps();       // (the counter is solid: she walked straight through it)
const tableGeo = new THREE.BoxGeometry(1, 1, 1);
function rackShow(id, f) {
    if (R.id === id && R.group) return;
    dropRack();
    const ids = kit.stockToday(COUNTERS[id].place), gap = 0.42, w = ids.length * gap + 0.2;
    const g = new THREE.Group();
    g.name = "ShopsRack_" + id;
    const tb = new THREE.Mesh(tableGeo, tableMat[id] || tableMat.makolet);
    tb.scale.set(w, 0.8, 0.5); tb.position.y = 0.4;
    g.add(tb);
    const rack = shelf({ ids, place: COUNTERS[id].place, gap });
    rack.group.position.set(0, 0.8, -0.04);
    g.add(rack.group);
    g.position.set(f.stand.x, 0, f.stand.z);
    g.rotation.y = Math.atan2(f.n[0], f.n[1]);       // (the tags face the street, where she stands)
    ctx.scene.add(g);
    Object.assign(R, { id, rack, table: tb, group: g });
    rackSolid.set(id, along(f.stand.x, f.stand.z, f.n[1], -f.n[0], w, 0.25));
}
function dropRack() {
    if (R.group) ctx.scene.remove(R.group);
    if (R.rack) R.rack.dispose();
    rackSolid.clear();
    Object.assign(R, { id: null, rack: null, table: null, group: null });
}

// ── the card ─────────────────────────────────────────────────────────────
function tiles(id) {
    const C = COUNTERS[id];
    const react = ev => { const k = K[id]; kit.react(k && k.p, C.place, ev, t => keeperSay(id, t, 2.8), { buy: C.lines.bought, poor: C.lines.poor }); };
    return kit.goodsTiles(C.place, {
        names: C.names,
        act: (itId, why) => { if (why === "sold") react("sold"); else if (itId === "distracted") keeperSay(id, pick(MAKOLET.owned)); },
        onBuy: r => {
            const it = r.gd;
            H.toast(it.kind === "item" ? (ITEM_BOUGHT[it.id] || `${it.icon} ${it.name}`) : `${it.icon} ${it.name}${r.free ? " — FREE (punch card)" : ""}`, "gold", { prio: 3, key: "shopsBuy" });
            react(r.free ? "free" : "buy");
            { const k = K[id], F = ctx.foot.debug && ctx.foot.debug.F; if (k && F && F.lulu) serve(k.p, F.lulu, it.id, { step: 0.5 }); }
            if (R.rack) { R.rack.pop(it.id); R.rack.refresh(); }
        },
        onFail: r => { if (r.why === "poor") react("poor"); else if (r.why === "sold") react("sold"); else if (r.why === "owes") { const t = LF.owesLine(C.place); keeperSay(id, t, 3); cardSay(t); } },
    });
}

const ITEM_BOUGHT = Object.fromEntries(ITEMS_.map(i => [i.id, i.bought]));
/** The card's head: the punch card, today's special, today's hours. */
function head(id) {
    const C = COUNTERS[id], sp = kit.special(C.place, STOCK[C.place].special);
    const gd = sp && kit.goodOf(sp.id, C.names), o = gd && kit.offer(C.place, gd);
    const spl = gd && o && o.special ? `⭐ Today: <b>${gd.icon} ${gd.name} −${sp.pct}%</b>` : gd ? `⭐ Today's special (${gd.icon}) is gone — back tomorrow` : "";
    return `${kit.punchRow(C.place)}${spl ? `<span class="sp-today"> · ${spl}</span>` : ""} · <small>🕐 ${kit.todayLine(C.place)}</small>`;
}
export function openCounter(id) {
    const C = COUNTERS[id], f = C && canShop() && C.frame();
    if (!f || cardOpen() || !ctx.foot.script) return false;
    S.id = id;
    rackShow(id, f);
    const cam = ctx.camera;
    S.cam = { pos: cam.position.clone(), look: new THREE.Vector3() };
    cam.getWorldDirection(S.cam.look).multiplyScalar(6).add(cam.position);
    const ok = ctx.foot.script({
        update(dt, P, F) {
            if (F.lulu) { F.lulu.face(f.look.x, f.look.z, dt, 6); F.lulu.update(dt, { walk: 0 }); }
            const open = cardTick(P);
            if (!open) { if (R.rack) R.rack.focus(null); S.id = null; }
            return open;
        },
        camera: frameCam(f),
        abort() { if (cardOpen()) closeCard(true); if (R.rack) R.rack.focus(null); S.id = null; },
    });
    if (!ok) return false;
    return openCard_(id, f);
}
/** The shot on the table (the card's, and the 🤏 lift's after it). */
function frameCam(f) {
    const cam = ctx.camera;
    return dt => {
            const portrait = cam.aspect < 1, back = portrait ? 6.4 : 4.6;
            const st = f.stand;
            const tgt = new THREE.Vector3(st.x + f.n[0] * back + f.u[0] * 1.6, portrait ? 2.6 : 2.0, st.z + f.n[1] * back + f.u[1] * 1.6);
            const aim = new THREE.Vector3(st.x, portrait ? -0.5 : -0.1, st.z);
            const k = 1 - Math.exp(-dt * 3.5);
            S.cam.pos.lerp(tgt, k); S.cam.look.lerp(aim, k);
            cam.position.copy(S.cam.pos); cam.lookAt(S.cam.look);
            const fov = portrait ? 66 : 52;
            cam.fov += (fov - cam.fov) * k; cam.updateProjectionMatrix();
            if (ctx.cam && ctx.cam.state) ctx.cam.state.pos.copy(cam.position);
            return true;
    };
}
/** 🤏 She takes the focused good off the table (ci/freedom — lift.js stages it and the world answers). */
function startLift(id, gd) {
    const C = COUNTERS[id], f = C.frame(), k = K[id];
    if (!f) return;
    closeCard(true);
    if (R.rack) R.rack.focus(null);
    S.id = null;
    LF.lift({ place: C.place, gd, keeper: k && k.p, who: C.keeper().name, rack: R.rack, table: f.stand, camera: frameCam(f),
        say: (t, sec, o) => keeperSay(id, t, sec || 2.8, o), her: t => { if (ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, 1.6); } });
}
function openCard_(id, f) {
    const C = COUNTERS[id];
    const T = tiles(id), sp = kit.special(C.place, STOCK[C.place].special);
    const focus = sp && T.some(t => t.id === sp.id) ? sp.id : T[0].id;
    kit.bell();
    const buttons = LF.buttons({ place: C.place, names: C.names, start: gd => startLift(id, gd), say: t => { keeperSay(id, t, 3); cardSay(t); },
        refresh: () => { if (R.rack) R.rack.refresh(); repaint(); } });
    openCard({ title: C.title(), tiles: T, focus, head: () => head(id), buttons,
        onFocus: itId => { if (R.rack) { R.rack.focus(itId); R.rack.refresh(); } },
        onPoor: () => { const k = K[id]; kit.react(k && k.p, C.place, "poor", t => keeperSay(id, t, 2.6), C.lines); },
        onClose: bought => { const k = K[id]; kit.react(k && k.p, C.place, bought ? "bye" : "nothing", t => keeperSay(id, t, 2.8)); if (R.rack) R.rack.focus(null); } });
    { const k = K[id]; if (sp && focus === sp.id) kit.react(k && k.p, C.place, "special", t => keeperSay(id, t, 3)); }
    emit("stat", { id: "shopsVisits", n: 1 });
    emit("shops:open", { place: id, town: townId() });
    if (id === "makolet") emit("shops:makolet", { town: townId() });
    return true;
}

const CLOSED_LINES = ["Closed. The sign says so. The sign is very sure.", "Closed! …I'll come back. With exact change."];
// ── the ✋ spots ──────────────────────────────────────────────────────────
function counterSpot(id) {
    const C = COUNTERS[id];
    return {
        r: id === "black" ? 2.2 : 2.0, short: id === "black" ? "PSST" : "SHOP",
        door: true,         // (the makolet's front: the ✋ reaches across the shopfront — ci/doors; the van's spot has no axes → as before)
        pos() {
            if (!canShop() || cardOpen()) return null;
            const f = C.frame();
            if (!f) return null;
            const p = ctx.foot.pos;
            return (f.me.x - p.x) ** 2 + (f.me.z - p.z) ** 2 < 30 * 30 ? f.me : null;
        },
        label: () => (kit.open(C.place) ? C.label() : `${C.label().split(" — ")[0]} — ${kit.closedLine(C.place)}`),
        act: () => { if (!kit.open(C.place)) { if (ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, pick(CLOSED_LINES), 2.6); return false; } return openCounter(id); },
    };
}

on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    for (const id of Object.keys(COUNTERS)) ctx.foot.addSpot(counterSpot(id));
});
hook("hud", dt => { try { for (const id of Object.keys(COUNTERS)) keeperTick(id, dt); } catch (e) { console.error("[shops] counter", e); } });
const reset = () => { for (const id of Object.keys(K)) dropKeeper(id); dropRack(); VAN.at = null; VAN.town = null; };
on("town:leave", reset);
for (const e of ["town:enter", "town:leave"]) on(e, () => { VAN.at = null; VAN.town = null; VAN.cols = null; VAN.colT = null; });      // (…colT is the town itself: ~40 MB)
on("title", reset);

export const counterDebug = { COUNTERS, K, S, R, VAN, openCounter, vanSpot, makoletSpot };
