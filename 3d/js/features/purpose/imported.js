// features/purpose/imported.js — 🏷️ THE IMPORTED SHELF (stage 3c part 2c; numbers + lines: data.js › IMPORTED).
// The spare packs on her "from Israel" shelf at home → ✋ the shelf: a paper tote, each pack hops in → she owns a shop: a
// little IMPORTED stand stands on its floor → ✋ she puts them out by hand, pack by pack → neighbours walk in, take one,
// pay at her counter. One client, no server: nothing new on the wire.
//   • COINS: a pack sells for what she PAID for it there (kept on the pack; 0 when unknown — never more) + a markup, and
//     the markup is profit booked through playershops' orders ledger (`orders.bookProfit` — the SAME 450-a-day cap as her
//     orders; this file never writes playershops' state). The day's room is 0 → the packs WAIT (no neighbour comes).
//   • WHILE SHE'S OUT: one pack every IMPORTED.awayMin real minutes, settled when she next walks into the shop, against
//     that day's room only (no back-pay for days she didn't play beyond it).
//   • A FRIEND IN THE ROOM sees the stand stocked while she is there: one room bit (IMPORTED.bit) on together's pose
//     byte — their copy shows IMPORTED.demo on it. When she's away her shop is as it was; players can't buy from it.
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import { ROOM, SHOP_DEF } from "../playershops/room.js";
import { D as ROOM_D } from "../realestate/rooms.js";
import { current } from "../interiors/engine.js";
import { S as CASE_S, suitcase, attach, tw, stageShot, unstage, staged, itemMesh, beep, SHELF_HOOKS } from "./suitcase.js";
import { IL_GOODS, IMPORTED } from "./data.js";

const T = IMPORTED.T;
/** bag / shelf: [{ id, paid }] · paid: id → [prices she paid there, not yet matched to a bagged pack] · shop: the shop the
 *  stand stands in · last: the last sale / stocking (ms) · sold: packs sold, ever. */
const I = store("purposeImported", { bag: [], shelf: [], paid: {}, shop: "", last: 0, sold: 0 });
/** Test knobs: slow (scenes at their real pace), noAuto (no neighbours on their own), now (ms). */
const X = { live: () => false, busy: false, cust: false, n: 0, slow: false, noAuto: false, now: 0, log: [] };
const now = () => X.now || Date.now();
const pick = a => a[Math.floor(Math.random() * a.length)];
const orders = () => { try { return ctx.playershops && ctx.playershops.orders; } catch (e) { return null; } };
const ownsShop = () => { try { return !!(ctx.playershops && ctx.playershops.mine && ctx.playershops.mine().length); } catch (e) { return false; } };
const room = () => { const o = orders(); try { return o && o.profitRoom ? o.profitRoom() : 0; } catch (e) { return 0; } };
const heal = () => {
    for (const k of ["bag", "shelf"]) I[k] = (Array.isArray(I[k]) ? I[k] : []).filter(x => x && IL_GOODS[x.id]).map(x => ({ id: x.id, paid: Math.max(0, Math.min(IL_GOODS[x.id].price, x.paid | 0)) }));
    I.bag.length = Math.min(I.bag.length, IMPORTED.bag); I.shelf.length = Math.min(I.shelf.length, IMPORTED.shelf);
    if (!I.paid || typeof I.paid !== "object") I.paid = {};
};
/** The spare packs on her shelf at home (only what's sold in Israel: a neighbour's parcel is nobody's stock). */
const spare = () => { const out = []; for (const [id, n] of Object.entries(CASE_S.home || {})) if (IL_GOODS[id]) for (let i = 0; i < n; i++) out.push(id); return out; };
/** What she paid for one pack of `id`: the LOWEST price on record, used once (0 when there's none). */
function paidFor(id) { const a = I.paid[id]; if (!a || !a.length) return 0; a.sort((p, q) => p - q); return Math.max(0, Math.min(IL_GOODS[id].price, a.shift() | 0)); }
export const markup = id => IMPORTED.markup(IL_GOODS[id].price);

/** One pack off the stand, sold → coins paid (0 = it waits: the day's room is full, or there's none).
 *  The cost part is what she paid (never more); the profit is whatever the orders' ledger let in. */
function sell(i = 0) {
    const it = I.shelf[i], o = orders();
    if (!it || !o || !o.bookProfit || room() <= 0) return 0;
    const fit = o.bookProfit(markup(it.id));
    if (fit <= 0) return 0;
    const pay = Math.max(0, it.paid | 0) + fit;
    I.shelf.splice(i, 1); I.sold = (I.sold | 0) + 1; I.last = now();
    saveSoon();
    addCoins(pay, "purpose:imported");
    X.log.push({ id: it.id, pay, profit: fit }); if (X.log.length > 40) X.log.shift();
    emit("purpose:imported", { id: it.id, pay, profit: fit });
    return pay;
}

// ── the models ───────────────────────────────────────────────────────────────────────────────────────────────────
function boardTex(own) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 176;
    const g = c.getContext("2d");
    g.fillStyle = "#12355B"; g.fillRect(0, 0, 512, 176);
    g.strokeStyle = "#F6C445"; g.lineWidth = 8; g.strokeRect(10, 10, 492, 156);
    g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "900 84px 'Fredoka', 'Arial Black', sans-serif"; g.fillText("IMPORTED", 256, 74, 440);
    g.fillStyle = "#F6C445"; g.font = "700 30px 'Fredoka', Arial, sans-serif"; g.fillText("STRAIGHT FROM THE SHUK", 256, 136, 420);
    const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
}
/** The IMPORTED stand: a stepped display (two tiers, three packs each) under a painted header board. Faces +z. */
function makeStand(rt, own, x, z) {
    const g = new THREE.Group(); g.name = "ImportedStand"; g.position.set(x, 0, z);
    const navy = own(new THREE.MeshStandardMaterial({ color: "#12355B", roughness: 0.6 })), cream = own(new THREE.MeshStandardMaterial({ color: "#F6EFDF", roughness: 0.75 })),
        gold = own(new THREE.MeshStandardMaterial({ color: "#F6C445", roughness: 0.45, metalness: 0.25 }));
    const b = (w, h, dp, m, px, py, pz) => { const o = new THREE.Mesh(own(new THREE.BoxGeometry(w, h, dp)), m); o.position.set(px, py, pz); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
    b(0.96, 0.5, 0.26, navy, 0, 0.25, 0.14); b(0.9, 0.04, 0.3, cream, 0, 0.52, 0.14);                 // the front tier
    b(0.96, 0.92, 0.24, navy, 0, 0.46, -0.11); b(0.9, 0.04, 0.26, cream, 0, 0.94, -0.11);             // the back tier
    b(0.98, 0.03, 0.03, gold, 0, 0.5, 0.275); b(0.98, 0.03, 0.03, gold, 0, 0.92, 0.015);              // their brass lips
    for (const sx of [-0.44, 0.44]) b(0.035, 0.74, 0.035, gold, sx, 1.31, -0.2);                      // the posts
    b(0.98, 0.34, 0.03, navy, 0, 1.6, -0.2);
    const sign = new THREE.Mesh(own(new THREE.PlaneGeometry(0.94, 0.32)), own(new THREE.MeshBasicMaterial({ map: boardTex(own), toneMapped: false })));
    sign.position.set(0, 1.6, -0.183); g.add(sign);
    const items = new THREE.Group(); g.add(items);
    rt.add(g);
    const st = { obj: g, items, slots: [], x, z };
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) st.slots.push({ x: -0.29 + c * 0.29, y: r ? 0.96 : 0.54, z: r ? -0.11 : 0.14 });
    st.fill = ids => {
        while (items.children.length) items.remove(items.children[0]);
        ids.slice(0, st.slots.length).forEach((id, i) => { const s = st.slots[i], w = new THREE.Group(); w.position.set(s.x, s.y + 0.125, s.z); w.scale.setScalar(0.25); w.rotation.y = (i % 2 ? -1 : 1) * 0.1; w.add(itemMesh(id, own)); items.add(w); });
    };
    return st;
}
/** The paper tote she carries them over in (kraft, two rope handles, a navy stripe). */
function makeTote(own) {
    const g = new THREE.Group(); g.name = "ImportedTote";
    const kraft = own(new THREE.MeshStandardMaterial({ color: "#C9A46A", roughness: 0.9 })), navy = own(new THREE.MeshStandardMaterial({ color: "#12355B", roughness: 0.7 })), rope = own(new THREE.MeshStandardMaterial({ color: "#F6EFDF", roughness: 0.9 }));
    const body = new THREE.Mesh(own(new THREE.BoxGeometry(0.46, 0.44, 0.22)), kraft); body.position.y = 0.22; body.castShadow = true; g.add(body);
    const band = new THREE.Mesh(own(new THREE.BoxGeometry(0.47, 0.09, 0.23)), navy); band.position.y = 0.24; g.add(band);
    for (const sz of [-0.09, 0.09]) { const h = new THREE.Mesh(own(new THREE.TorusGeometry(0.1, 0.012, 6, 14, Math.PI)), rope); h.position.set(0, 0.44, sz); g.add(h); }
    return g;
}

// ── at home: the spares go in the tote ───────────────────────────────────────────────────────────────────────────
async function bagScene(rt, d) {
    if (X.busy) return;
    const ids = spare().slice(0, IMPORTED.bag - I.bag.length);
    const i = await rt.choose("Lulu", T.ask(ids.length), [T.yes(ids.length), T.no], { emoji: "💁‍♀️" });
    if (i !== 0 || rt.disposed || d.gone) return;
    X.busy = true; rt.busy = true; rt.onGone(() => { X.busy = false; });          // (thrown out of the room in the middle — an arrest, the title: what she waits for never comes)
    try {
        const o = rt.lulu.obj, shp = d.shelf.obj.position;
        const at = d.at || { x: shp.x, z: shp.z + 1.05 }, st = d.stand || { x: at.x + 0.9, z: at.z - 0.15 };
        await rt.walkTo(st.x, st.z, 3);
        if (rt.disposed || d.gone) return;
        const tote = makeTote(d.own); tote.position.set(at.x, 0, at.z); tote.rotation.y = -0.3; tote.scale.setScalar(0.001); rt.add(tote);
        stageShot(rt, at, { x: shp.x, z: shp.z }, { secs: 20, dist: 2.3, height: 1.55, lookY: 0.65, lean: 0.55, from: 0, land: 0.64, avoid: [{ x: o.position.x, z: o.position.z }] });
        d.face = Math.atan2(at.x - o.position.x, at.z - o.position.z);
        await tw(d, 0.3, k => tote.scale.setScalar(Math.max(0.001, k)));
        for (let n = 0; n < ids.length && !rt.disposed && !d.gone; n++) {
            const id = ids[n], slot = d.shelf.slots[Math.min(7, Math.max(0, spare().indexOf(id)))];
            const from = d.shelf.obj.localToWorld(new THREE.Vector3(slot.x, slot.y + 0.11, slot.z)), to = new THREE.Vector3(at.x, 0.42, at.z);
            // (the record moves pack by pack, off the shelf + into the tote in one step: leaving mid-scene loses nothing)
            if (!suitcase.take(id)) break;
            I.bag.push({ id, paid: paidFor(id) }); saveSoon();
            const fl = new THREE.Group(); fl.scale.setScalar(0.2); fl.add(itemMesh(id, d.own)); fl.position.copy(from); rt.add(fl);
            beep(780 + n * 50, 0.06);
            await tw(d, 0.4, k => { fl.position.set(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k + Math.sin(k * Math.PI) * 0.4, from.z + (to.z - from.z) * k); fl.rotation.y = k * Math.PI * 2; fl.scale.setScalar(0.2 - 0.06 * k); d.lift = 0.5 * Math.sin(k * Math.PI); });
            fl.removeFromParent(); d.lift = 0;
        }
        if (rt.disposed || d.gone) return;
        await rt.wait(ctx.TEST && !X.slow ? 0.1 : 0.7);
        // (up it goes — into her hands, and out of the picture)
        await tw(d, 0.4, k => { tote.position.y = 0.6 * k; tote.scale.setScalar(Math.max(0.001, 1 - k)); });
        tote.removeFromParent();
        unstage(); d.face = null;
        if (!rt.disposed && d.back) await rt.walkTo(d.back.x, d.back.z, 3);
        if (!rt.disposed) rt.bubble(T.bagged, o, 3.2);
    } finally { X.busy = false; rt.busy = false; d.face = null; }
}

// ── in her shop ──────────────────────────────────────────────────────────────────────────────────────────────────
const SPOT = rt => { const V = rt.data.V, SF = V && V.SF != null ? V.SF : 0; return { SF, x: SF + IMPORTED.at.x, z: IMPORTED.at.z, doorX: V && V.B ? V.B.doorX : SF + 1.6 }; };
const shelfIds = () => I.shelf.map(x => x.id);
// (the lens stands OUTSIDE the cut-away front wall, like the room's own camera: the whole stand + whoever is at it, head to
//  toe. ci/polish1: higher and looking down a little — upright the low front wall was an empty beige third under the scene (now nearer, and centred above the scene: the line has the room over their heads);
//  and the open front door's leaf, which stood across the right third of a sideways phone, steps out of the picture
//  for as long as the shot is up, like the wall it hangs in.)
const lens = (rt, st, who, secs) => {
    const ok = stageShot(rt, { x: st.x, z: st.z }, who, { secs, height: 1.9, lookY: 0.95, lookYUp: 1.45, lean: 0.2, land: 1.0, at: { x: st.x - 0.7, z: st.z + 3.6 } });
    const B = rt.data.V && rt.data.V.B;
    if (ok && B && B.door && !rt.data.impDoor) {
        const door = rt.data.impDoor = B.door; door.visible = false;
        (async () => { while (!rt.disposed && staged()) await rt.wait(0.2); door.visible = true; rt.data.impDoor = null; })();
    }
    return ok;
};

function shopRoom(rt) {
    const c = ROOM.cur;
    if (!c || c.mode !== "owner" || rt.data.pimp) return;
    heal();
    if (!(I.bag.length || I.shelf.length)) return;
    // (the stand stands in ONE of her shops: where she first put a pack out — a shop she gave up frees it)
    let mineIds = []; try { mineIds = ctx.playershops.mine().map(x => x.id); } catch (e) { /* */ }
    if (!I.shop || !mineIds.includes(I.shop) || !I.shelf.length) I.shop = c.id;
    if (I.shop !== c.id) return;
    const d = attach(rt), P = SPOT(rt);
    const st = rt.data.pimp = makeStand(rt, d.own, P.x, P.z);
    rt.cols.push({ id: "pimp", x0: P.x - 0.5, x1: P.x + 0.5, z0: P.z - 0.26, z1: P.z + 0.3, on: true });
    // (what went while she was out — against today's room only)
    let went = 0;
    if (I.shelf.length && I.last) { const due = Math.min(I.shelf.length, Math.floor((now() - I.last) / (IMPORTED.awayMin * 60000))); for (let k = 0; k < due; k++) { if (!sell(0)) break; went++; } }
    if (I.shelf.length) I.last = now();
    saveSoon();
    st.fill(shelfIds());
    const canPut = () => I.bag.length > 0 && I.shelf.length < IMPORTED.shelf;
    rt.hot({ id: "pimp", x: P.x, z: P.z + 0.85, r: 0.9, enabled: () => !X.busy,
        label: () => (canPut() ? T.putLabel(Math.min(I.bag.length, IMPORTED.shelf - I.shelf.length)) : T.lookLabel(I.shelf.length)),
        action: r => (canPut() ? placeScene(r, d, st) : r.bubble(I.bag.length ? T.more : !I.shelf.length ? T.empty : room() <= 0 ? T.full : T.waiting, r.lulu.obj, 3)) });
    if (went) rt.wait(1.2).then(() => { if (!rt.disposed) rt.bubble(T.away(went), rt.lulu.obj, 3.4); });
    // the neighbours: the first a few seconds after there's something on it, then one now and then
    X.cust = false;
    let wait = IMPORTED.first;
    rt.every(1, 1, () => {
        if (X.noAuto || X.cust || X.busy || rt.busy || ctx.dialogOpen || !I.shelf.length || room() <= 0) return;
        if ((wait -= 1) > 0) return;
        wait = IMPORTED.gap[0] + Math.random() * (IMPORTED.gap[1] - IMPORTED.gap[0]);
        customer(rt, d, st);
    }, { gate: false });
}

/** ✋ the stand: out of the tote, in her hands, onto its place — pack by pack. */
async function placeScene(rt, d, st) {
    if (X.busy || X.cust) return;
    X.busy = true; rt.busy = true; rt.onGone(() => { X.busy = false; });
    try {
        const o = rt.lulu.obj, me = { x: st.x + 0.78, z: st.z + 0.28 };
        await rt.walkTo(me.x, me.z, 3);
        if (rt.disposed || d.gone) return;
        lens(rt, st, me, 30);
        d.face = Math.atan2(st.x - o.position.x, st.z - 0.05 - o.position.z);
        await tw(d, 0.3, () => { });
        let n = 0;
        while (I.bag.length && I.shelf.length < IMPORTED.shelf && !rt.disposed && !d.gone) {
            const it = I.bag[0], slot = st.slots[I.shelf.length];
            const g = new THREE.Group(); g.name = "ImportedInHand"; g.scale.setScalar(0.27); g.add(itemMesh(it.id, d.own)); rt.add(g);
            d.carry = g; d.carryY = 1.02;
            X.inHand = true;
            await tw(d, 0.45, () => { });
            while (X.holdHand && !rt.disposed) await rt.wait(0.1);          // (a picture test holds her with the pack in her hands)
            d.carry = null; d.carryY = 0; X.inHand = false;
            const from = g.position.clone(), to = st.obj.localToWorld(new THREE.Vector3(slot.x, slot.y + 0.125, slot.z));
            beep(880 + n * 60, 0.06);
            await tw(d, 0.4, k => { g.position.set(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k + Math.sin(k * Math.PI) * 0.16, from.z + (to.z - from.z) * k); g.scale.setScalar(0.27 - 0.02 * k); g.rotation.y = o.rotation.y * (1 - k); d.lift = 0.7 * Math.sin(k * Math.PI); });
            g.removeFromParent(); d.lift = 0;
            // (the record moves as the pack lands)
            I.bag.shift(); I.shelf.push(it); I.last = now(); saveSoon();
            st.fill(shelfIds());
            n++;
        }
        if (rt.disposed || d.gone) return;
        emit("purpose:imported", { placed: n });
        await rt.wait(ctx.TEST && !X.slow ? 0.2 : 1.4);
        unstage(); d.face = null;
        rt.bubble(pick(T.placed), o, 3.2);
    } finally { X.busy = false; rt.busy = false; d.carry = null; d.carryY = 0; d.face = null; d.lift = 0; }
}

/** A neighbour comes in for one: to the stand, a pack in their hands, to her counter, a coin on it, out. */
async function customer(rt, d, st) {
    if (X.cust || !I.shelf.length || room() <= 0) return false;
    X.cust = true;
    const P = SPOT(rt), B = IMPORTED.buyers[X.n++ % IMPORTED.buyers.length], gone = () => rt.disposed || d.gone;
    let rec = null, pk = null;
    const go = async (x, z, speed = 1.5) => {
        const o = rec.p.obj, x0 = o.position.x, z0 = o.position.z, dist = Math.hypot(x - x0, z - z0);
        if (dist < 0.05 || gone()) return;
        o.rotation.y = Math.atan2(x - x0, z - z0); rec.pose.walk = 1;
        await tw(d, dist / speed, k => { o.position.x = x0 + (x - x0) * k; o.position.z = z0 + (z - z0) * k; }, k => k);
        rec.pose.walk = 0; rec.home.x = x; rec.home.z = z; rec.home.ry = o.rotation.y;
    };
    try {
        rec = rt.person("imp" + X.n, B.key, { x: P.doorX, z: ROOM_D / 2 - 0.35, ry: Math.PI }, { faceLulu: false, collide: false, name: B.name, colors: B.colors });
        const o = rec.p.obj, side = { x: st.x - 0.8, z: st.z + 0.3 };
        await go(P.doorX - 0.5, st.z + 0.95);
        await go(side.x, side.z);
        if (gone() || !I.shelf.length) return false;
        // (turned to the stand AND a little to the front: her face in the picture, not the back of her sheitel; ci/polish1)
        o.rotation.y = rec.home.ry = Math.atan2(st.x - 0.2 - side.x, st.z + 1.6 - side.z);
        if (!X.shown && !X.busy && !rt.busy) { X.shown = true; lens(rt, st, side, 8); }          // (the first one of a visit gets the picture)
        try { if (rec.p.act) rec.p.act("reach"); } catch (e) { /* */ }
        await tw(d, 0.4, () => { });
        // (the pack leaves the stand for their hands — the SALE is the coin on the counter, below)
        const i = Math.floor(Math.random() * I.shelf.length), id = I.shelf[i].id, slot = st.slots[i];
        const from = st.obj.localToWorld(new THREE.Vector3(slot.x, slot.y + 0.125, slot.z));
        const kid = st.items.children[i]; if (kid) kid.visible = false;
        pk = new THREE.Group(); pk.name = "ImportedBought"; pk.scale.setScalar(0.25); pk.add(itemMesh(id, d.own)); pk.position.copy(from); rt.add(pk);
        const hand = () => new THREE.Vector3(o.position.x + Math.sin(o.rotation.y) * 0.32, 1.0, o.position.z + Math.cos(o.rotation.y) * 0.32);
        const h0 = hand();
        beep(700, 0.06);
        await tw(d, 0.4, k => pk.position.set(from.x + (h0.x - from.x) * k, from.y + (h0.y - from.y) * k + Math.sin(k * Math.PI) * 0.12, from.z + (h0.z - from.z) * k));
        if (gone()) return false;
        X.holding = true;
        rt.bubble(pick(T.buy), o, 3);
        while (X.holdBuy && !rt.disposed) await rt.wait(0.1);          // (a picture test holds the moment)
        await rt.wait(ctx.TEST && !X.slow ? 0.1 : 1.6);
        X.holding = false;
        o.attach(pk);
        unstage();
        await go(P.doorX - 0.5, st.z + 0.95);
        await go(P.SF + 1.6, 1.05);
        if (gone()) return false;
        o.rotation.y = rec.home.ry = Math.PI;
        // the coin on her counter → the sale (the pack is theirs only now: she left mid-way = nothing happened)
        const at = I.shelf.findIndex(x => x.id === id);
        const pay = at >= 0 ? sell(at) : 0;
        st.fill(shelfIds());
        if (!pay) { pk.removeFromParent(); pk = null; }
        else {
            const coin = new THREE.Mesh(d.own(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 14)), d.own(new THREE.MeshStandardMaterial({ color: "#F6C445", metalness: 0.6, roughness: 0.3 })));
            const c0 = new THREE.Vector3(o.position.x, 1.05, o.position.z - 0.3), c1 = new THREE.Vector3(P.SF + 1.6, 0.98, 0.3);
            coin.position.copy(c0); rt.add(coin);
            await tw(d, 0.4, k => { coin.position.set(c0.x + (c1.x - c0.x) * k, c0.y + (c1.y - c0.y) * k + Math.sin(k * Math.PI) * 0.3, c0.z + (c1.z - c0.z) * k); coin.rotation.x = k * Math.PI * 4; });
            beep(1320, 0.1);
            try { if (ctx.playershops.look && ctx.playershops.look.till) ctx.playershops.look.till(); } catch (e) { /* */ }
            if (!gone() && !rt.busy && !ctx.dialogOpen) rt.bubble(T.thanks, rt.lulu.obj, 2.6);
            await rt.wait(ctx.TEST && !X.slow ? 0.1 : 0.9);
            coin.removeFromParent();
        }
        await go(P.doorX, ROOM_D / 2 - 0.3);
        return pay > 0;
    } catch (e) { console.error("[purpose] imported customer", e); return false; }
    finally {
        X.holding = false; X.cust = false;
        try { if (rec) { rec.p.obj.visible = false; rec.home.x = rec.p.obj.position.x = -999; } if (pk) pk.removeFromParent(); if (!gone()) st.fill(shelfIds()); } catch (e) { /* */ }
    }
}

// ── a friend looking round her shop while she's in it ────────────────────────────────────────────────────────────
function friendSees(rt, bits) {
    const c = ROOM.cur;
    if (!c || c.mode === "owner") return;
    let f = rt.data.pimpSeen;
    if (bits & IMPORTED.bit) {
        if (!f) { const P = SPOT(rt); f = rt.data.pimpSeen = { st: makeStand(rt, o => rt.own(o), P.x, P.z), t: 0 }; f.st.fill(IMPORTED.demo); }
        f.t = performance.now(); f.st.obj.visible = true;
    } else if (f && performance.now() - f.t > 2500) f.st.obj.visible = false;
}

export function initImported(live) {
    X.live = live;
    heal();
    // (what she paid for each pack there: the kit's own event carries the price)
    on("shops:good", e => { if (!e || !IL_GOODS[e.id] || !live()) return; const a = I.paid[e.id] || (I.paid[e.id] = []); a.push(e.free ? 0 : Math.max(0, Math.min(IL_GOODS[e.id].price, e.price | 0))); if (a.length > 16) a.shift(); saveSoon(); });
    SHELF_HOOKS.push((rt, d) => {
        if (!live() || !ownsShop() || !d.shelf || !spare().length || I.bag.length >= IMPORTED.bag) return false;
        bagScene(rt, d);
        return true;
    });
    on("interior:enter", e => {
        if (!e || e.id !== "playershop" || !live()) return;
        try { const rt = current(); X.shown = false; if (rt) shopRoom(rt); } catch (err) { console.error("[purpose] imported", err); }
    });
    // the one room bit: "her Imported stand is stocked" (together's pose byte; the shop's own def, wrapped here)
    const sb = SHOP_DEF.shareBits, mt = SHOP_DEF.mate;
    SHOP_DEF.shareBits = rt => ((sb ? sb(rt) | 0 : 0) | (live() && rt.data.pimp && I.shelf.length ? IMPORTED.bit : 0));
    SHOP_DEF.mate = (rt, person, bits, dt) => { if (mt) mt(rt, person, bits, dt); try { if (live()) friendSees(rt, bits); } catch (e) { /* never breaks a friend */ } };
}
export const importedApi = { get bag() { return I.bag.length; }, get shelf() { return I.shelf.length; }, get sold() { return I.sold | 0; } };
export const IMPORTED_DBG = { I, X, sell, markup, paidFor, spare, heal, room, customer: () => { const rt = current(), st = rt && rt.data.pimp; return st ? customer(rt, rt.data.pcase, st) : Promise.resolve(false); }, friendSees };
