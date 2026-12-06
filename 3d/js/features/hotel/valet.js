// features/hotel/valet.js — 🚗 GETTING TO THE TKA (a running joke, like the real one's roads — never a wall): the hotel's OWN
// things on free ground of the landside (nothing of the airport's roads is edited):
//   • the signs — drawn boards on posts that are cheerfully unhelpful ("TKA HOTEL ← YOU JUST PASSED IT", "→ GO ROUND AGAIN");
//     the 📱 Map's ping still leads straight there (pins: `jfk:hotel`);
//   • the VALET at the front: a podium + a valet in red by the kerb lane — on foot by her car, ✋ Valet my car (PARK.valet,
//     free on a comped stay): he drives it off to the back of the self-park lot (her car really is there — the parked car is
//     moved, never deleted); ✋ Get my car back at the podium and he brings it round to the kerb;
//   • the cheaper SELF-PARK lot in the landside's north-west corner (a walk): asphalt, stall lines, a pay machine
//     (✋ Pay for parking · PARK.self — a coin sink; the "shuttle every 2 hours" is a sign, not a service).
// One atlas canvas for every sign (one mesh), the lot + the podium in one vertex-coloured mesh: 2 draw calls + the valet.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, emit } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { models } from "../../models.js";
import * as H from "../../hud.js";
import { PARK } from "./data.js";
import { choose } from "../../core/dialog.js";

const C = new THREE.Color();
function col(g, hex) {
    if (g.index) { const n = g.toNonIndexed(); g.dispose(); g = n; }
    g.deleteAttribute("uv");
    C.set(hex); const n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; }
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    return g;
}
const box = (w, h, d, hex, x, y, z, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); return col(g, hex); };

/** The signs' atlas: one canvas, a cell per sign (a white board, a red border, the line + the joke). */
function signAtlas() {
    const n = PARK.signs.length, cw = 512, ch = 192, c = document.createElement("canvas");
    c.width = cw; c.height = ch * n;
    const g = c.getContext("2d");
    PARK.signs.forEach(([, , , big, sub], i) => {
        const y = i * ch;
        g.fillStyle = "#FBF8F1"; g.fillRect(0, y, cw, ch);
        g.fillStyle = "#C62828"; g.fillRect(0, y, cw, 10); g.fillRect(0, y + ch - 10, cw, 10);
        g.textAlign = "center"; g.textBaseline = "middle";
        g.fillStyle = "#C62828"; g.font = `italic 900 72px Georgia, "Times New Roman", serif`; g.fillText(big, cw / 2, y + 74, cw - 30);
        g.fillStyle = "#37474F"; g.font = `700 34px Fredoka, "Arial Rounded MT Bold", Arial, sans-serif`; g.fillText(sub, cw / 2, y + 142, cw - 30);
    });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return { tex: t, n };
}

/** Build the valet stand, the lot and the signs (hotel-local, into the hotel's frame) → { group, mats, cols: [[x, z, r]] } */
export function buildValet() {
    const parts = [], cols = [];
    // the self-park lot: asphalt, the white stall lines, a kerb round it, the pay machine, a little shuttle shelter
    const L = PARK.lot, lw = L.x1 - L.x0, ld = L.z1 - L.z0, lx = (L.x0 + L.x1) / 2, lz = (L.z0 + L.z1) / 2;
    parts.push(box(lw, 0.05, ld, "#4A4F55", lx, 0.035, lz));
    for (let z = L.z0 + 2; z < L.z1 - 1; z += 2.8) { parts.push(box(4.6, 0.012, 0.12, "#F5F5F5", L.x0 + 2.6, 0.065, z)); parts.push(box(4.6, 0.012, 0.12, "#F5F5F5", L.x1 - 2.6, 0.065, z)); }
    for (const [x0, z0, x1, z1] of [[L.x0, L.z0, L.x1, L.z0], [L.x0, L.z0, L.x0, L.z1]]) parts.push(box(Math.max(0.25, x1 - x0), 0.15, Math.max(0.25, z1 - z0), "#BDBDBD", (x0 + x1) / 2, 0.075, (z0 + z1) / 2));
    const P = PARK.pay;
    parts.push(box(0.55, 1.3, 0.45, "#C62828", P.x, 0.65, P.z), box(0.4, 0.3, 0.05, "#212121", P.x, 1.0, P.z - 0.24), box(0.12, 0.06, 0.05, "#FFD54F", P.x, 0.75, P.z - 0.24));
    cols.push([P.x, P.z, 0.45]);
    parts.push(box(2.6, 0.12, 1.4, "#ECEFF1", L.x0 + 3, 2.4, L.z1 - 2), box(0.08, 2.4, 0.08, "#B0BEC5", L.x0 + 1.8, 1.2, L.z1 - 2.5), box(0.08, 2.4, 0.08, "#B0BEC5", L.x0 + 4.2, 1.2, L.z1 - 2.5), box(2.2, 0.4, 0.4, "#5D4037", L.x0 + 3, 0.45, L.z1 - 2.3));
    // the valet podium (walnut, a red top, a brass key board)
    const V = PARK.podium;
    parts.push(box(0.8, 1.1, 0.55, "#5D4037", V.x, 0.55, V.z), box(0.9, 0.06, 0.65, "#C62828", V.x, 1.13, V.z), box(0.5, 0.35, 0.04, "#FFB300", V.x, 1.4, V.z + 0.25));
    cols.push([V.x, V.z, 0.6]);
    // the signs' posts (two white posts each) + their boards (one atlas)
    const A = signAtlas(), quads = [];
    PARK.signs.forEach(([x, z, yaw], i) => {
        const cx = Math.cos(yaw), sx = Math.sin(yaw);
        for (const s of [-1.3, 1.3]) parts.push(box(0.14, 2.5, 0.14, "#F6F3EC", x + cx * s, 1.25, z - sx * s));
        cols.push([x, z, 0.35]);
        parts.push(box(3.1, 1.22, 0.06, "#ECEFF1", x + sx * 0.0, 2.2, z + cx * 0.0, yaw));      // (the board's plain back)
        const q = new THREE.PlaneGeometry(3.0, 1.12);
        const uv = q.attributes.uv;
        for (let k = 0; k < uv.count; k++) uv.setY(k, (A.n - 1 - i + uv.getY(k)) / A.n);
        q.rotateY(yaw + Math.PI); q.translate(x - sx * 0.04, 2.2, z - cx * 0.04);
        quads.push(q);
    });
    const group = new THREE.Group(); group.name = "TKAHotelValet";
    const solid = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
    const m1 = new THREE.Mesh(mergeGeometries(parts, false), solid); m1.name = "TKAValet_solid"; m1.receiveShadow = true;
    for (const g of parts) g.dispose();
    const sm = new THREE.MeshBasicMaterial({ map: A.tex, toneMapped: false });
    const m2 = new THREE.Mesh(mergeGeometries(quads, false), sm); m2.name = "TKAValet_signs";
    for (const g of quads) g.dispose();
    group.add(m1, m2);
    return { group, mats: { solid, signs: sm }, cols };
}

// ── the valet, the ✋, moving her parked car ──
export function makeValet(H_, world, enabledFn) {
    const V = { person: null, state: "", keyT: 0, paidSelf: false };
    const stub = () => { const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F; return F && F.car && F.car.drivable && F.car.stub ? F.car.stub : null; };
    const move = (c, x, z, h) => { c.x = x; c.z = z; c.h = h; try { ctx.traffic.place(c, 0); } catch (e) { /* */ } };
    const yawF = () => H_.F.yaw(1, 0);
    function person() {
        if (V.person || !models.npcMan || !H_.group) return;
        V.person = spawnPerson("npcMan", { colors: { Shirt: "#C62828", Top: "#C62828", Pants: "#1A237E", Bottom: "#1A237E", Hair: "#212121" } });
        V.person.obj.name = "TKAValetGuy";
        // (as tall as she is on foot: the stock rig came out a head shorter than Lulu beside her car)
        try {
            const F = ctx.foot && ctx.foot.obj, b = new THREE.Box3();
            const hp = b.setFromObject(V.person.obj).max.y - b.min.y, hl = F ? (b.setFromObject(F).max.y - b.min.y) : 0;
            if (hp > 0.3 && hl > 0.3) V.person.obj.scale.setScalar(Math.max(0.8, Math.min(1.6, hl * 1.04 / hp)));
        } catch (e) { /* */ }
        ctx.scene.add(V.person.obj);
    }
    function dropPerson() { if (V.person) { V.person.obj.removeFromParent(); V.person = null; } }
    function tick(dt) {
        if (!H_.group || !enabledFn()) { dropPerson(); return; }
        const me = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
        const at = world(PARK.podium.x + 0.9, PARK.podium.z - 0.2);
        // (only on foot and close: a whole person is ~17 draw calls — from the kerb road in the car he'd break JFK's budget)
        if (!me || !(ctx.foot && ctx.foot.active) || Math.hypot(me.x - at.x, me.z - at.z) > 40) { dropPerson(); return; }
        person();
        if (!V.person) return;
        V.person.obj.position.set(at.x, 0, at.z);
        V.person.face(me.x, me.z, dt, 3);
        V.person.update(dt, { wave: V.state === "hi" ? true : Math.sin(ctx.time * 0.8) > 0.97, talk: V.keyT > 0 });
        if (V.keyT > 0) V.keyT -= dt;
    }
    /** ✋ spots (foot): valet my car (her car by the kerb) · get it back (at the podium) · pay at the self-park machine. */
    function spots() {
        const near = (p, r) => { const q = ctx.foot && ctx.foot.pos; return !!q && Math.hypot(q.x - p.x, q.z - p.z) < r; };
        const ok = () => !!H_.group && enabledFn() && ctx.state === "footRun" && !(ctx.law && (ctx.law.chasing || ctx.law.fugitive));
        return [
            { pos: () => { if (!ok()) return null; const c = stub(), p = world(PARK.podium.x, PARK.podium.z - 0.9); if (!c || H_.valeted) return null; if (Math.hypot(c.x - p.x, c.z - p.z) > 16 || !near(p, 3.2)) return null; return { x: p.x, z: p.z }; },
                r: 2.6, short: "VALET", label: () => (comped() ? "VALET MY CAR · FREE (YOUR COMP)" : `VALET MY CAR · ${PARK.valet}`), act: () => valet() },
            { pos: () => { if (!ok() || !H_.valeted) return null; const p = world(PARK.podium.x, PARK.podium.z - 0.9); return near(p, 3.2) ? { x: p.x, z: p.z } : null; },
                r: 2.6, short: "CAR", label: () => "GET MY CAR BACK", act: () => fetch() },
            // 🔑 a guest's other cars: the valet fetches any car she owns that's parked in a town / at Ima's (ci/hotel2)
            // (also while her own car is valeted: the brought car parks further up the kerb — nothing stands in the way)
            { pos: () => { if (!ok() || !guest()) return null; const p = world(PARK.podium.x + 1.6, PARK.podium.z - 0.9); return near(p, 2.2) ? { x: p.x, z: p.z } : null; },
                r: 1.8, short: "CARS", label: () => "BRING ONE OF MY CARS (GUESTS)", act: () => { bring(); return true; } },
            { pos: () => { if (!ok() || V.paidSelf) return null; const c = stub(), L = PARK.lot, p = world(PARK.pay.x - 0.7, PARK.pay.z); if (!c) return null; const q = H_.F.local(c.x, c.z, {}), lx = q.f - H_.AT.f, lz = q.r - H_.AT.r; if (lx < L.x0 || lx > L.x1 || lz < L.z0 || lz > L.z1) return null; return near(p, 2.6) ? { x: p.x, z: p.z } : null; },
                r: 2.2, short: "PAY", label: () => `PAY FOR PARKING · ${PARK.self}`, act: () => paySelf() },
        ];
    }
    const guest = () => !!(ctx.hotel && ctx.hotel.stay && ctx.hotel.stay());
    const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
    /** The cars she could have brought round: parked in a town (left) or at home — not the one she's using, not impounded. */
    function bringable() { try { return (ctx.cars && ctx.cars.list ? ctx.cars.list() : []).filter(c => c.kind === "left" || c.kind === "home"); } catch (e) { return []; } }
    /** 🔑 → a car of hers parked at the kerb by the carpet (left there — a real parked car she can ✋ get in; never towed:
     *  safeSpot below). PARK.bringMax a real day; free (a guest perk). → the key, or null. */
    async function bring(pick = null) {
        const S = ctx.hotel && ctx.hotel.debug && ctx.hotel.debug.SAVE;
        if (!S) return null;
        if (!S.bring || S.bring.day !== today()) S.bring = { day: today(), n: 0 };
        if (S.bring.n >= PARK.bringMax) { say(PARK.lines.bringMax); return null; }
        const list = bringable();
        if (!list.length) { say(PARK.lines.bringNone); return null; }
        let c = pick ? list.find(x => x.key === pick) : null;
        if (!c) {
            const i = await choose("The valet", PARK.lines.bringAsk, [...list.slice(0, 5).map(x => `${x.name} <small>${x.where || ""}</small>`), "Never mind"], { emoji: "🔑" });
            c = list[i];
            if (!c) return null;
        }
        const n = S.bring.n, d = world(PARK.drop.x - 7 - n * 6.5, PARK.drop.z);
        if (!ctx.cars.leaveAt(c.key, { kind: "left", x: d.x, z: d.z, h: yawF(), valet: "tka" })) return null;
        S.bring.n++;
        saveSoonH();
        V.keyT = 2;
        say(PARK.lines.bring(c.name));
        emit("hotel:valetBring", { key: c.key, from: c.kind });
        return c.key;
    }
    const saveSoonH = () => { if (ctx.hotel && ctx.hotel.saveSoon) ctx.hotel.saveSoon(); };
    const comped = () => { const s = ctx.hotel && ctx.hotel.stay && ctx.hotel.stay(); return !!(s && s.from !== "paid"); };
    function say(text, who) { try { if (ctx.foot && ctx.foot.say) ctx.foot.say(who || (V.person ? V.person.obj : ctx.foot.obj), text, 2.8); } catch (e) { /* */ } }
    function valet() {
        const c = stub();
        if (!c) return false;
        if (!comped() && !wallet.spend(PARK.valet)) { say(PARK.lines.valetPoor); return false; }
        if (!comped()) H.toast(`−${PARK.valet} 💰`, "red");
        const b = world(PARK.valetBay.x, PARK.valetBay.z);
        move(c, b.x, b.z, yawF() + Math.PI / 2);
        H_.valeted = true; V.keyT = 2; V.state = "hi";
        say(PARK.lines.valetHi[Math.floor(Math.random() * PARK.lines.valetHi.length)]);
        emit("hotel:valet", { paid: comped() ? 0 : PARK.valet });
        return true;
    }
    function fetch() {
        const c = stub();
        if (!c) { H_.valeted = false; return false; }
        const d = world(PARK.drop.x, PARK.drop.z);
        move(c, d.x, d.z, yawF());
        H_.valeted = false; V.keyT = 2;
        say(PARK.lines.valetBack[Math.floor(Math.random() * PARK.lines.valetBack.length)]);
        emit("hotel:valetBack", {});
        return true;
    }
    function paySelf() {
        if (!wallet.spend(PARK.self)) return false;
        H.toast(`−${PARK.self} 💰`, "red");
        V.paidSelf = true;
        say(PARK.lines.selfPaid, ctx.foot.obj);
        emit("hotel:selfPark", { paid: PARK.self });
        return true;
    }
    return { tick, spots, valet, fetch, paySelf, bring, bringable, V, dropPerson };
}
