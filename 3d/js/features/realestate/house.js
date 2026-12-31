// features/realestate/house.js — a home from the inside, two ways:
//   • a VIEWING (a house for sale): the sellers' things half packed in boxes, the realtor walks her through room by
//     room, overselling (a line per room), and closes the deal at the end (💰 buy it here, or 🚪 not today);
//   • HER OWN HOUSE (✋ 🔑 GO IN with her key — no knocking, no burglary): empty and echoing, a beanbag, a mattress, a
//     fridge with one pickle, boxes to unpack — decorating comes in stage 3 (features/decor's picker).
// Rooms: a "cozy" rowhouse / a townhouse = 2 (the living room IS the kitchen), a duplex half / a house = 3.
import { startAtFor } from "./goto.js";
import { friendDecor } from "./party.js";
import * as THREE from "three";
import { ctx, emit, on } from "../../core/ctx.js";
import { saveSoon, save3d } from "../../core/save.js";
import { defineInterior, pick, pool } from "../interiors/engine.js";
import { rooms, movingBoxes, W, D } from "./rooms.js";
import { VIEWING, MINE, PATTER, TENANTS, does } from "./data.js";
import { realtorOf } from "./office.js";
import { TYPES as HOUSE_TYPES } from "../homes/types.js";
import { S } from "./registry.js";
import { slotById, optOf, PLAY } from "../decor/data.js";
import { showPlay, playCorner, picture } from "./playcorner.js";
import { disposeObj } from "../decor/props.js";
import { furnish } from "./furnish.js";
import { shell, fill, stuffOf, stuffHome, gaze } from "../apartments/flat.js";
import { CHOSEN, PULLS } from "../apartments/stuff.js";
import { gift } from "../fivemin/door.js";
import { tone } from "../interiors/fx.js";
import { isApt } from "../apartments/data.js";
import { YARD_SLOTS } from "./yard.js";
import { openPicker, pickerTick, pickerOpen, closePicker } from "../decor/picker.js";
import { HOUSE_SPOTS } from "../decor/house.js";
import { COLORS as WRECK_COLORS } from "../wrecks/data.js";

PLAY.build = picture;
let API = null;                 // index.js: { buy(rec, opts), valueOf(rec), pitch(rec), townId(), afterBuy }
export function bindHouse(api) { API = api; }
/** Who's going in and why: { rec, mode: "viewing" | "owner" } (set right before the handoff). */
export const CUR = { rec: null, mode: null, bought: false, rt: null };
const patter = pool(PATTER);
const fmt = n => Math.round(n).toLocaleString("en-US");

export const HOUSE_DEF = defineInterior({
    id: "realestateHouse", name: "the house", short: "the house", emoji: "🏠",
    title: "🏠 A HOUSE FOR SALE", tagline: "",
    model: "homesKit", models: ["npcWoman", "npcMan"], music: "../story-relax.mp3",
    light: "indoor", cam: { dist: 7.0, height: 5.4, lookY: 0.8, clampX: 2.4, open: { z1: 1.0 } }, walkSpeed: 3.5,      // (open: as at Ima's — ci/lookpass3)
    build, tick, dispose,
});
/** Title + tagline for what she's walking into. */
export function nameHouse(rec, mode, owner = null) {
    CUR.rec = rec; CUR.mode = mode; CUR.bought = false; CUR.owner = owner;
    HOUSE_DEF.name = rec ? rec.address : "the house";
    const place = rec && isApt(rec.id) ? "apartment" : "house";
    HOUSE_DEF.short = mode === "owner" ? "your " + place : mode === "visit" ? `${owner}'s ${place}` : "the " + place;
    HOUSE_DEF.title = mode === "owner" ? `🔑 ${rec.address.toUpperCase()} — YOURS` : mode === "visit" ? `🏠 ${String(owner).toUpperCase()}'S PLACE` : `🪧 FOR SALE — ${rec.address.toUpperCase()}`;
    HOUSE_DEF.tagline = mode === "owner" ? (place === "apartment" ? "your key, your door, everybody's elevator" : "home sweet (empty) home") : mode === "visit" ? `${rec.address} · friends over 👯` : `${rec.label} · ${fmt(API ? API.valueOf(rec) : rec.price)} 💰`;
    const r = mode === "owner" && rec && S.rent[rec.id], tn = r && r.tenant != null ? TENANTS[r.tenant % TENANTS.length] : null;
    if (tn) { HOUSE_DEF.title = `🔑 ${rec.address.toUpperCase()}`; HOUSE_DEF.tagline = `${tn.name.replace(/ \(.*/, "")} ${does(tn, "lives", "live")} here`; HOUSE_DEF.short = "your tenant's house"; }
    if (ctx.interiors.realestateHouse) ctx.interiors.realestateHouse.name = HOUSE_DEF.name;
}

const LOOK = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const ROOMS = { 2: ["living", "bedroom"], 3: ["kitchen", "living", "bedroom"] };
function build(rt) {
    const rec = CUR.rec, mode = CUR.mode || "viewing";
    CUR.rt = rt;
    rt.root.visible = false;
    const n = rec && rec.rooms === 3 ? 3 : 2;
    const kinds = ROOMS[n];
    const li = kinds.indexOf("living");
    const visit = mode === "visit";
    const owner = mode === "owner" || visit;          // (a visit: a friend's home, looked at, not redecorated)
    const wallM = rt.own(new THREE.MeshStandardMaterial({ color: owner ? "#FAFAFA" : "#DCE8E0", roughness: 0.9 }));
    rt.data.wallM = wallM;
    // (a viewing: the sellers' house still looks like its TYPE — Bubbe's mauve carpet, the new-build's white oak — homes/types.js)
    const flat = !!(rec && isApt(rec.id));
    const ty = !owner && !flat && rec && ctx.homes && ctx.homes.typeOf ? ctx.homes.typeOf(rec.id) : null, TT = ty && ty.id !== "classic" ? HOUSE_TYPES[ty.id] : null;
    const tf = k => { const f = TT && TT.floors && TT.floors[k === "bedroom" ? "living" : k]; return f ? (f.tile ? f.tile[0] : f.c) : null; };
    if (TT && TT.palette) wallM.color.set(TT.palette[0][1]);
    // (a wreck she fixed and kept — features/wrecks: the colors she painted, the floor she polished)
    const LK = owner && !visit && rec && (S.owned[rec.id] || {}).look, lkc = i => (LK && LK[i] && WRECK_COLORS[LK[i]] ? WRECK_COLORS[LK[i]].c : null);
    if (lkc(1)) wallM.color.set(lkc(1));
    const F = flat ? shell(rt, { id: rec.id, wallM, hour: skyHour(), has: hasIn(rec, mode) }) : null;          // (an apartment: its own rooms, with the window — features/apartments/flat.js, which Story Mode's page builds too)
    if (F && rt.set.hemi) { rt.set.hemi.intensity *= 1.8; if (rt.set.sun) rt.set.sun.intensity *= 1.15; }          // (a wall of window)
    const B = F ? F.B : rooms(rt, n, {
        floors: TT ? kinds.map(k => tf(k) || "#B58457") : n === 3 ? ["#ECEFF1", "#B58457", "#C79A6A"] : ["#B58457", "#C79A6A"],
        walls: owner ? (!visit && rec && S.rent[rec.id] && S.rent[rec.id].tenant != null ? [wallM] : n === 3 ? ["#FAFAFA", "#FAFAFA", wallM] : ["#FAFAFA", wallM]) : TT && TT.palette ? (n === 3 ? [TT.palette[0][0], TT.palette[0][0], wallM] : [TT.palette[0][0], wallM]) : n === 3 ? ["#FFF1D6", "#E8DCC6", wallM] : ["#E8DCC6", wallM],
        door: li, doorDx: 1.3,
    });
    if (LK) B.look(li, lkc(0), LK[2] === "wood" ? "#A8713C" : null);
    const V = rt.data.V = { kinds, cx: B.cx, room: -1, said: new Set(), lastLine: 0, owner, target: null, type: ty ? ty.id : null, wallM, flat: F };
    const bz = -D / 2;
    // ── the kitchen corner (its own room in a big house; the living room's back wall in a cozy one) ──
    const kx = n === 3 ? B.cx[0] : B.cx[li] - 1.4;
    if (F) { if (n === 3 && !owner) { B.put("KitchenTable", kx, 0.9, 0, 1.2, 1.2); B.put("Chair", kx, 1.75, Math.PI); } }
    else { B.put("Counter", kx - 0.5, bz + 0.35, 0, 1.9, 0.66);
    B.put("Fridge", kx + 1.0, bz + 0.4, 0, 0.82, 0.74);
    if (n === 3) { B.put("Stove", kx - 2.0, bz + 0.38, 0, 0.8, 0.7); if (!owner) { B.put("KitchenTable", kx, 0.9, 0, 1.2, 1.2); B.put("Chair", kx, 1.75, Math.PI); } } }
    // ── the living room ──
    const lx = B.cx[li];
    const bx = B.cx[n - 1];
    if (owner) {
        const tn = !visit && rec && S.rent[rec.id] && S.rent[rec.id].tenant != null ? TENANTS[S.rent[rec.id].tenant % TENANTS.length] : null;
        V.tenant = tn; V.bx = bx; V.cache = {}; V.objs = {}; V.B = B; V.lx = lx; V.bz = bz; if (F) { V.couchX = F.couchX; V.wallC = F.wallC; V.plan = F.plan; V.stove = F.stove; }
        if (!F) B.put("Rug", lx + 0.2, 0.3);
        if (!tn && !F) B.put("BeanBag", lx + 0.6, -0.8, 0.4, 0.8, 0.8);
        if (!F) B.put("FloorLamp", lx + 2.2, bz + 0.45, 0, 0.3, 0.3);
        if (!tn && !F) movingBoxes(B, lx - 0.6, 0.9, 3, 2);
        // somebody LIVES here (ci/polish-connect): their couch, table and beds, not her mattress and her boxes
        if (tn) {
            const sofa = n === 3 ? lx - 0.9 : lx + 1.25;      // (two rooms: the kitchen is the living room's left half)
            B.put("Couch", sofa, bz + 0.75, 0, 2.2, 0.9); B.put("TV", lx + 2.5, 0.2, -Math.PI / 2, 1.4, 0.45);
            B.put("BunkBed", bx - 1.6, bz + 0.6, 0, 2.0, 1.0); B.put("Bookcase", bx + 1.8, bz + 0.3, 0, 1.0, 0.45);
            const pc = B.put("Picture", sofa + 0.2, bz + 0.02, 0); pc.position.y = 1.8;
        }
        // her room: a mattress on the floor where the bed goes (until she places a bed), the shelf / nightstand spots
        if (!tn && !F) {
            V.mattress = [B.box(1.1, 0.22, 2.0, "#ECEFF1", bx - 1.7, 0.11, -1.75), B.box(0.6, 0.12, 0.34, "#F8BBD0", bx - 1.7, 0.28, -2.45)];
            B.col("bed", bx - 2.32, bx - 1.08, -2.8, -0.62);
        }
        if (!tn && !F) movingBoxes(B, bx + 1.2, 0.9, 2, 5);
        // her FIRST own home: the pieces she'd picked at Ima's go up here by themselves, free (ci/moveout — roadmap 23)
        if (!visit && !tn && rec && !S.decor[rec.id] && ctx.moveout && ctx.moveout.seed && ctx.moveout.seed(rec.id, S.decor)) saveSoon();
        // decorations she placed here (features/decor's catalogue + props; the room is decor's size)
        // (a friend visiting sees HER decorations here — what her client publishes for this home, party.js d.x.rdc)
        const fdc = visit && rec ? friendDecor(rec.id) : null;
        // (in an apartment every thing stands where she put it: features/apartments/stand.js)
        if (F) { const D = {}; for (const id of DSLOTS.concat(["couch"])) { const o = visit ? fdc && fdc[id] : placedHere(id); if (o) D[id] = o; } V.onStuff = () => settled(rt); fill(rt, V, { decor: D, ...(visit || tn ? {} : thingsIn(rec.id)), bare: !tn, ok: () => !rt.disposed }); if (!visit && !tn) rt.hot({ id: "pull", x: 0, z: 0, r: 0.95, label: "💡 Pull the cord", enabled: () => !!(V.stuff && V.stuff.items.has("pull")), action: pull }); settled(rt); }
        else for (const id of DSLOTS.concat(["couch"])) { const o = visit ? fdc && fdc[id] : placedHere(id); if (o) show(rt, id, o); }
        // 🕹️ (features/arcade) the mini cabinet she won for her shelf PLAYS — its ✋ and its little screen are the arcade's
        if (!visit && !tn && placedHere("shelf") === "arcade_minicab" && ctx.arcade && ctx.arcade.miniCab) {
            try { V.mini = { x: bx + 2.4, z: -1.75, screen: { x: bx + 2.4, y: 0.87, z: -2.41 } }; ctx.arcade.miniCab(rt, V.mini); if (V.stuff) settled(rt); } catch (e) { console.warn("[realestate] mini cabinet", e); }
        }
        if (!tn && rec) {
            // 🎹 the corner with something to play (playcorner.js): hers, or her friend's
            try { showPlay(rt, visit ? fdc && fdc.play : placedHere("play")); playCorner(rt, { key: rec.id, change: visit || (ctx.party && ctx.party.active) ? null : (r, sp) => pickHere(r, "play", sp) }); } catch (e) { console.error("[realestate] the play corner", e); }
        }
        if (tn) {
            // a tenant lives here: their stuff everywhere, no redecorating (that's their home now)
            try {
                rt.person("tenant", tn.key, { x: lx - 0.8, z: -0.4, ry: 0.4 }, { name: tn.name, colors: tn.colors, pose: {} });
                rt.hot({ id: "tenant", who: "tenant", track: true, r: 1.5, label: () => `💬 ${tn.name.replace(/ \(.*/, "")}`, action: r => r.say(tn.name, pick(tn.lines), { emoji: tn.emoji, person: r.byId.tenant }) });
                // (what is going on with them: features/landlady stages it here and answers its ✋s)
                if (ctx.landlady && ctx.landlady.room) ctx.landlady.room(rt, { id: rec.id, tenant: S.rent[rec.id].tenant % TENANTS.length, lx, bx, bz, kx, doorX: B.doorX, z1: D / 2, wallM, B });
            } catch (e) { console.error("[realestate] tenant", e); }
        } else if (!visit && !(ctx.party && ctx.party.active)) {     // (decorating is solo — like features/decor)
            for (const id of DSLOTS) {
                const sp = spotOf(id, bx), slot = slotById(id);
                if (!sp || !slot) continue;
                rt.hot({ id: "slot:" + id, x: sp.x, z: sp.z, r: sp.r, label: () => `${slot.icon} ${slot.name} — decorate`, action: r => pickHere(r, id) });
            }
            // (roadmap 23 d2: the other things she may have bought for Ima's house — the couch here, and the outside of the
            //  house: the door's paint, the porch, the mailbox, the front yard — yard.js draws those on the street)
            const cs = couchSpot(V), cslot = slotById("couch");
            if (cslot) rt.hot({ id: "slot:couch", x: cs.x, z: cs.z, r: cs.r, label: () => `${cslot.icon} Couch — decorate`, action: r => pickHere(r, "couch", cs) });
            rt.hot({ id: "slot:outside", x: flat ? lx - 0.1 : lx - 1.7, z: flat ? 2.1 : 1.5, r: 1.0, label: flat ? "🚪 Do up your front door" : "🏡 Decorate the outside", action: r => pickOutside(r) });
        }
        // her closet in her room (features/clothes) — the front corner, clear of the decorating spots and the boxes
        if (!visit && !tn) { try { if (ctx.clothes && ctx.clothes.placeCloset) ctx.clothes.placeCloset(rt, { x: bx + W / 2 - 0.33, z: 2.05, ry: -Math.PI / 2, col: B.col, where: "home" }); } catch (e) { console.error("[realestate] closet", e); } }
        // a welcome card on the wall (hers: not over a tenant's couch)
        if (!tn && !flat) {          // (upstairs the window says it)
            const c = document.createElement("canvas"); c.width = 512; c.height = 160; const g = c.getContext("2d");
            g.fillStyle = "#FFF3F8"; g.fillRect(0, 0, 512, 160); g.fillStyle = "#AD1457"; g.font = "700 52px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
            g.fillText("LULU'S PLACE ♥", 256, 62); g.font = "600 26px Fredoka, sans-serif"; g.fillStyle = "#6D4C41"; g.fillText(rec ? rec.address : "", 256, 122);
            const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace;
            const p = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(1.6, 0.5)), rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })));
            p.position.set(lx - 0.2, 1.68, bz + 0.01); rt.add(p);      // (under the wall clock, which hung over her name; the clock itself stays: moved, it stood where pictures hang)
        }
    } else {
        // the sellers' things, half packed
        const sx = F ? F.couchX : lx - 0.6;
        B.put("Couch", sx, bz + 0.75, 0, 2.2, 0.9);
        B.put("CoffeeTable", sx, 0.35, 0, 1.1, 0.6);
        B.put("TV", lx + 2.3, -0.3, -Math.PI / 2, 1.4, 0.45);
        movingBoxes(B, lx + 1.6, 1.2, 4, 3);
        B.put("BunkBed", bx - 1.6, bz + 0.6, 0, 2.0, 1.0);
        B.put("Bookcase", bx + 1.8, bz + 0.3, 0, 1.0, 0.45);
        movingBoxes(B, bx + 0.9, 0.9, 2, 7);
        if (!F) { const pc = B.put("Picture", lx - 0.6, bz + 0.02, 0); pc.position.y = 1.7; }
    }
    // ── hotspots ──
    rt.hot({ id: "fridge", x: F ? F.fridge.x : kx + 1.0, z: F ? F.fridge.z : bz + 1.2, r: 1.0, label: "🧊 Look in the fridge", action: r => r.say("Lulu", owner ? pick(["One pickle. My pickle. In MY fridge.", "Empty! Like my bank account. But in a fun way.", "It hums. We're friends now."]) : pick(["The sellers left a kugel. Is that… a sign? It's a sign.", "Seltzer, ketchup and one mysterious jar. A classic."]), { emoji: "🧊" }) });
    rt.hot({ id: "window", x: F ? F.win.x + F.win.w / 2 - 0.7 : lx - 2.2, z: bz + 0.9, r: 1.0, label: "🪟 Look out the window", action: r => F ? gaze(r, F) : r.say("Lulu", pick(["The neighbors are watching me look at them. Mutual. Healthy.", "A view of the street! And a man walking a very small dog. Charming.", rec && rec.nbLine ? "I can see the neighbors from here. Oh. OH. That's what she meant." : "Trees! A tree. One tree. Love it."]), { emoji: "🪟" }) });
    // ci/hometown's home start: "start my day here" (opt-in; the family house stays the default — dinner is at Ima's)
    if (owner && !visit && !V.tenant && rec && ctx.home && ctx.home.setStartAt) {
        const isBase = () => { const st = ctx.home.startAt; return !!(st && st.key === rec.id); };
        rt.hot({ id: "homebase", x: lx - 0.2, z: bz + 0.9, r: 1.1, label: () => (isBase() ? "🏠 Start my days at Ima's again" : "🏠 Start my days here"), action: async r => {
            if (isBase()) { ctx.home.setStartAt(null); await r.say("Lulu", "Back to Ima's in the mornings. The coffee's better there anyway. ☕", { emoji: "🏠" }); return; }
            ctx.home.setStartAt(startAtFor(rec));
            await r.say("Lulu", `My days start at ${rec.address} now! (Dinner's still at Ima's. Obviously.)`, { emoji: "🏠" });
        } });
    }
    if (mode === "owner" && rec && ctx.insure && ctx.insure.spotIn) { try { ctx.insure.spotIn(rt, { id: rec.id, x: lx + 1.75, z: -0.95 }); } catch (e) { console.error("[realestate] the spot", e); } }          // 💧 (features/insure: a drip, two days before it's a pipe)
    if (owner && !V.tenant) {
        rt.hot({ id: "boxes", x: lx - 0.6, z: 1.8, r: 1.1, label: "📦 Unpack a box", action: r => r.say("Lulu", pick(["Box 1: socks. Box 2: more socks. Box 3: ONE fork.", "I packed a lamp, a scarf and a single sock-puppet. Priorities.", "Unpacking is just Pesach cleaning in reverse."]), { emoji: "📦" }) });

    }
    // ── the realtor (a viewing) ──
    if (!owner) {
        const R = realtorOf(rec ? rec.town : "lakewood");
        try {
            rt.person("realtor", R.name === "Mendel Brick" ? "npcMan" : "npcWoman", { x: B.doorX - 1.2, z: D / 2 - 1.3, ry: Math.PI }, { name: R.name, colors: R.colors, pose: {}, collide: false });
            rt.hot({ id: "realtor", who: "realtor", track: true, r: 1.5, label: () => `💬 ${R.name.split(" ")[0]} — make an offer`, action: talkDeal });
            const tl = ty && TYPE_PITCH[ty.id];
            if (tl) rt.wait(1.4).then(() => { if (!rt.disposed && rt.byId.realtor) rt.bubble(tl, rt.byId.realtor.p.obj, 3.4); });
        } catch (e) { console.warn("[realestate] viewing realtor", e); }
    }
    if (owner && !visit && !V.tenant && ctx.chopper && ctx.chopper.gold) try { rt.data.goldTick = ctx.chopper.gold.house(rt, { x: lx - 2.1, z: 2.02, ry: Math.PI - 0.3 }); } catch (e) { console.warn("[realestate] gold", e); }          // (ci/chopper: the toilet that knows her name. Beside the kitchen's doorway, not in it)
    if (V.stuff) settled(rt);
    rt.lulu.obj.position.set(B.doorX, 0, D / 2 - 0.9);
    rt.lulu.obj.rotation.y = Math.PI;
    rt.wait(0.8).then(() => { if (!rt.disposed && owner && !V.tenant) rt.bubble(visit ? pick([`${CUR.owner}'s place! Nice echo. 👯`, `Okay, ${CUR.owner}, where's the snack cabinet?`]) : pick(flat ? (V.stuff && V.stuff.got.length ? MINE.flat.slice(1) : MINE.flat) : MINE.inside), rt.lulu.obj, 2.8); });
}

/** The realtor's first line in a viewing, by the house's type (homes/types.js — what it was like when a family lived here). */
const TYPE_PITCH = {
    bubbe: "A Bubbe's house! The plastic covers come off. Eventually. The smell of chicken soup is permanent.",
    starter: "A starter! Cozy. Intimate. You can reach the fridge from the couch. That's a FEATURE.",
    bigfamily: "A big-family house! Room for everyone. The crayon on the walls is a mural. It stays.",
    basement: "A garden-level gem! Garden-level means basement. The pipes are vintage.",
    newbuild: "Brand-new build! Open plan — no walls, no secrets. The island is marble. MARBLE.",
    twofamily: "A classic two-family! The porch, the radiators, the high ceilings. The upstairs tenant is... a personality.",
};
/** Which room she's in (index) from her x. */
const roomAt = (V, x) => { let best = 0; V.cx.forEach((c, i) => { if (Math.abs(x - c) < Math.abs(x - V.cx[best])) best = i; }); return best; };

function tick(rt, dt) {
    if (rt.data.spotTick) rt.data.spotTick(dt);
    if (rt.data.goldTick) rt.data.goldTick(dt);
    if (rt.data.V && rt.data.V.stuff) { const L = rt.lulu.obj.position, T = rt.data.V.stuff, f = T.places.fish; T.tick(rt.t, dt, f ? { fish: { look: LOOK.set(L.x - f.x, 0, L.z - f.z).applyAxisAngle(UP, -f.ry * Math.PI / 180) } } : {}); }
    if (rt.data.V && rt.data.V.flat) { const v = rt.data.V.flat.view; v.update(dt, rt.set.camera); const P = rt.data.pull; if (P) { if (P.k < 1) { P.k = Math.min(1, P.k + dt / 1.6); const k = P.k * P.k * (3 - 2 * P.k); v.set((P.from + P.by * k) % 24); if (P.k === 1 && P.n === PULLS.length - 1) rt.data.pull = null; } } else if ((rt.data.skyT = (rt.data.skyT || 0) - dt) <= 0) { rt.data.skyT = 5; v.set(skyHour()); } }
    const V = rt.data.V, rel = rt.byId.realtor;
    if (!V || V.owner || !rel) return;
    // the realtor keeps up with her (walks to the room she's in, a step behind) and says a line per room
    const L = rt.lulu.obj.position, i = roomAt(V, L.x);
    if (i !== V.room) {
        V.room = i;
        V.target = { x: V.cx[i] + (L.x < V.cx[i] ? 1.3 : -1.3), z: 1.4 };
        const kind = V.kinds[i];
        if (!V.said.has(kind) && rt.t > 1.0) { V.said.add(kind); V.sayAt = rt.t + 0.9; V.sayKind = kind; }
    }
    if (V.target) {
        const o = rel.p.obj, dx = V.target.x - o.position.x, dz = V.target.z - o.position.z, d = Math.hypot(dx, dz);
        if (d > 0.15) { const sp = Math.min(2.6, d * 2.2); o.position.x += dx / d * sp * dt; o.position.z += dz / d * sp * dt; rel.pose.walk = sp; rel.p.face(V.target.x, V.target.z, dt, 8); }
        else { rel.pose.walk = 0; V.target = null; }
    }
    if (V.sayAt && rt.t >= V.sayAt && !ctx.dialogOpen) {
        V.sayAt = 0;
        const lines = VIEWING[V.sayKind] || PATTER;
        rt.bubble(Math.random() < 0.8 ? pick(lines) : patter(), rel.p.obj, 3.4);
    }
}

async function talkDeal(rt) {
    const rec = CUR.rec, who = rt.byId.realtor;
    if (!rec || !API) return;
    const R = realtorOf(rec.town);
    if (CUR.bought) { await rt.say(R.name, "It's YOURS now, sweetheart. Go on — explore! I'll show myself out. (I'll be at the office. Selling.)", { emoji: R.emoji, person: who }); return; }
    const price = API.valueOf(rec);
    await rt.say(R.name, pick(VIEWING.close), { emoji: R.emoji, person: who });
    const i = await rt.choose(R.name, `${rec.address} — ${fmt(price)} coins.${ctx.perks && ctx.perks.homeLine ? " " + ctx.perks.homeLine() : ""}`, [`💰 Buy it — ${fmt(price)} 💰`, "🏦 What about a mortgage?", "🚪 Not today — let's go out"], { emoji: R.emoji, person: who });
    if (i === 0) { const ok = await API.buy(rec, { rt, who, realtor: R }); if (ok) { CUR.bought = true; } }
    else if (i === 1) await rt.say(R.name, API.mortgageLine ? API.mortgageLine(rec) : "The bank's on the high street — they LOVE paperwork. Talk to them!", { emoji: R.emoji, person: who });
    else if (i === 2) rt.leave();
}
// ── decorating her own house (features/decor's catalogue, picker and props) ──
const DSLOTS = ["bed", "lamp", "art", "shelf", "rug", "wallpaper"];
const DRCX = 6.2;                 // decor's own room centre (HOUSE_SPOTS are around it)
function spotOf(id, bx) { const sp = HOUSE_SPOTS[id]; return sp ? { x: sp.x - DRCX + bx, z: sp.z, r: sp.r, look: [sp.look[0] - DRCX + bx, sp.look[1], sp.look[2]] } : null; }
/** What's placed in THIS house (null = nothing yet). */
function placedHere(slot) { const id = CUR.rec && CUR.rec.id, P = id && S.decor[id]; const o = P && P[slot]; const sl = slotById(slot); return o && sl && optOf(sl, o) && ctx.decor && ctx.decor.owns(slot, o) ? o : null; }
function placeHere(slot, opt) {
    const id = CUR.rec && CUR.rec.id;
    if (!id || !ctx.decor || !ctx.decor.owns(slot, opt)) return false;
    (S.decor[id] = S.decor[id] || {})[slot] = opt;
    saveSoon();
    show(CUR.rt, slot, opt);
    return true;
}
export const pickerApi = () => ({
    owns: (s, o) => !!(ctx.decor && ctx.decor.owns(s, o)),
    placed: s => placedHere(s) || (s === "play" ? "none" : null),
    place: (s, o) => placeHere(s, o),
    preview: (s, o) => show(CUR.rt, s, o == null ? placedHere(s) : o),
    // a NEW thing is bought through features/decor (the same catalogue, prices, wallet, toasts) — then it goes HERE; her
    // family house keeps what it had
    buy(s, o) {
        if (!ctx.decor) return { ok: false, why: "bad" };
        if (ctx.decor.owns(s, o)) { placeHere(s, o); return { ok: true, why: "owned" }; }
        const prev = ctx.decor.placed(s);
        const r = ctx.decor.buy(s, o);
        if (r.ok) { if (prev && prev !== o) ctx.decor.place(s, prev); placeHere(s, o); emit("stat", { id: "reDecor", n: 1 }); }
        return r;
    },
});
function show(rt, slot, opt) {
    const V = rt && !rt.disposed && rt.data.V;
    if (!V || !V.cache) return;
    const sl = slotById(slot);
    if (!sl) return;
    if (YARD_SLOTS.includes(slot)) {          // (outside: a preview on the street — the real thing is placed with placeHere)
        if (CUR.rec) emit("realestate:yardPreview", { id: CUR.rec.id, slot, opt: opt || null });
        return;
    }
    if (slot === "play") return showPlay(rt, opt);
    if (V.stuff && CHOSEN[slot]) { V.stuff.choose(slot, opt); V.stuff.settle(); return settled(rt); }
    furnish(rt, V, slot, opt);
}
/** (an apartment) Its things have found their places: nobody walks through them, and one changes a thing from in front of it, wherever it stands. */
function settled(rt) {
    const T = rt.data.V && rt.data.V.stuff; if (!T || rt.disposed) return; rt.cols = rt.cols.filter(c => !c.stuff).concat(T.cols()); const at = (id, k, far, beside) => { const h = rt.hots.find(h => h.id === id), q = h && T.front(k, far, beside); if (q) { h.x = q.x; h.z = q.z; h.look = q.look; } };
    for (const k of Object.keys(CHOSEN)) at("slot:" + k, k); at("pull", "pull", 0.45); at("boxes", "boxes", 0.5); const b = T.bed(); if (b) { at("perks:bed", b.key, 0.4, true); at("slot:bed", b.key); }
    // (her little machine's screen is on the shelf, wherever that stands; one plays it from in front)
    const M = rt.data.V.mini, S = M && T.places.shelf; if (S) { const a = S.ry * Math.PI / 180, d = T.items.get("shelf"), w = d && d.obj.userData.was; if (w) { const u = 2.4 - w.x, v = -2.41 - w.z; Object.assign(M.screen, { x: S.x + u * Math.cos(a) + v * Math.sin(a), z: S.z - u * Math.sin(a) + v * Math.cos(a), ry: a }); at("minicab", "shelf"); if (rt.data.miniCab) rt.data.miniCab.place(); } }
}
const hasIn = (rec, mode) => ({ play: mode === "owner" && !!((S.decor[rec.id] || {}).play && S.decor[rec.id].play !== "none"), gold: mode === "owner" && !!(save3d.f && save3d.f.chopper && save3d.f.chopper.toilet) });
/** What stands in this apartment of hers: what she brought home, and the lamp with the cord, if that's hers. */
function thingsIn(id) { const X = stuffOf(S, id); if (gift("lamp") && stuffHome(S) === id) X.got = X.got.concat("pull"); return X; }
/** ✋ The cord: outside THIS window it's another hour, and only to look at (view.js draws it from a number). The town, its clock, its shops and its jobs never hear of it, and when she comes in next it's the real hour again. */
function pull(rt) {
    const V = rt.data.V, v = V.flat.view, it = V.stuff.items.get("pull"), was = rt.data.pull, n = ((was ? was.n : -1) + 1) % PULLS.length, from = v.hour, to = PULLS[n] == null ? skyHour() : PULLS[n];
    if (it && it.piece) it.piece.act(); tone(880, 0.05, "square", 0.05); rt.lulu.act("reach"); rt.data.pull = { n, from, by: ((to - from) % 24 + 24) % 24, k: 0 }; rt.bubble(PULLED[n], rt.lulu.obj, 2);
}
const PULLED = ["It's evening. I did that.", "Good morning!", "Seven o'clock. Something smells like supper.", "And now it's now."];
/** Story Mode has put something somewhere (features/apartments › stuff): if she's standing in there, she sees it. */
on("apartments:stuff", ({ id }) => { const rt = CUR.rt, V = rt && !rt.disposed && rt.data.V; if (!V || !V.stuff || CUR.mode !== "owner" || !CUR.rec || CUR.rec.id !== id || V.tenant) return; const X = thingsIn(id); V.stuff.bare(!X.moved); for (const k of Object.keys(CHOSEN)) V.stuff.choose(k, placedHere(k)); V.stuff.settle(X.at); settled(rt); V.stuff.bring(X.got, () => !rt.disposed).then(() => { if (!rt.disposed) { V.stuff.settle(X.at); settled(rt); } }).catch(e => console.error("[realestate] her things", e)); });
function trim(rt, slot) {
    const V = rt && rt.data.V, cache = V && V.cache && V.cache[slot]; if (V && V.stuff && CHOSEN[slot]) return show(rt, slot, placedHere(slot));
    if (!cache) return;
    const keep = placedHere(slot);
    for (const k of Object.keys(cache)) if (k !== keep) { disposeObj(cache[k]); delete cache[k]; }
    show(rt, slot, keep);
}
const couchSpot = V => { const x = V.couchX != null ? V.couchX : V.lx - 0.6; return { x, z: V.bz + 1.65, r: 1.2, look: [x, 0.55, V.bz + 0.75] }; };
/** The hour outside (a quarter of an hour at a time: the sky in a flat's window). */
const skyHour = () => { let h = null; try { h = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; } catch (e) { /* */ } return Math.round((h == null ? new Date().getHours() : h) * 4) / 4; };
/** By an apartment's door: what goes on a porch, in the hallway's words. */
const HALLWAY = { porch: { name: "By your door", verb: "Something by your door", icon: "🧺" } };
/** 🏡 The outside of the house: which part → decor's picker (previews show on the street — yard.js). */
async function pickOutside(rt) {
    const flat = CUR.rec && isApt(CUR.rec.id), nm = id => (flat && HALLWAY[id]) || slotById(id);
    const ids = YARD_SLOTS.filter(id => slotById(id) && (!flat || id === "door" || id === "porch"));          // (no yard and no mailbox of its own up here; what she has stays hers)
    const i = await rt.choose("Lulu", flat ? "What should the neighbors see?" : "What should I fix up outside?", ids.map(id => `${nm(id).icon} ${nm(id).name}`).concat(["‹ Never mind"]), { emoji: "🏡" });
    if (i < 0 || i >= ids.length || rt.disposed) return;
    const V = rt.data.V;
    return pickHere(rt, ids[i], { x: V.lx - 1.7, z: 1.5, r: 1.0, look: [V.lx - 1.7, 1.2, 2.8] });
}
function pickHere(rt, id, spot = null) {
    const slot = CUR.rec && isApt(CUR.rec.id) && HALLWAY[id] ? Object.assign({}, slotById(id), HALLWAY[id]) : slotById(id), T = rt.data.V.stuff, sp = (T && CHOSEN[id] && T.front(id)) || spot || spotOf(id, rt.data.V.bx);
    if (!slot || !sp) return;
    rt.focusAt = new THREE.Vector3(sp.look[0], sp.look[1] - 1.3, sp.look[2]);
    rt.faceTo = { x: sp.look[0], z: sp.look[2] };
    return rt.runMode({
        start() { openPicker(slot, pickerApi(), null); },
        update(r, dt, P) { return !pickerTick(P); },
        stop() { if (pickerOpen()) closePicker(true); rt.focusAt = null; trim(rt, id); if (YARD_SLOTS.includes(id)) emit("realestate:yardPreview", null); },
    });
}
function dispose(rt) {
    if (pickerOpen()) closePicker(true);
    const V = rt && rt.data.V;
    if (V && V.cache) for (const c of Object.values(V.cache)) for (const o of Object.values(c)) if (o) o.traverse(m => { if (m.isMesh && m.userData.ownMaterial) m.material.dispose(); });
    if (CUR.rt === rt) CUR.rt = null;
}
export const HOUSE_SLOTS = DSLOTS;
export { W };
