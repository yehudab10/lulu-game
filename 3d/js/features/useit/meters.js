// features/useit — BATCH 3: 🪙 PARKING METERS on the towns' shopping streets (code-built, instanced: one post + one head
// mesh per town visit). Outside every other shop with a parking lane, at the kerb. ✋ FEED THE METER · 1 → a 1-coin SINK:
// she taps a coin in, the head flips green, and that stretch of kerb is paid for TUNE.secs (a "meter hour" — the game's
// days run on the atmos clock). Between two shopfronts (clear of the doors' ✋). Malka the meter maid reads it (crime/corrupt.js asks ctx.useit.meterPaid before she walks up).
// Nothing pays; the first coin is an earn "first".
import * as THREE from "three";
import { ctx, on, hook, emit, pick } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { addUse, facing, useAt } from "./index.js";

export const METER = { secs: 180, gap: 12, near: 7 };
const LFEED = ["One coin. An hour of peace. Malka, I'm LEGAL.", "Fed. Like a parking meter should be.", "The People's Meter thanks you.", "Paid. Look at me. A citizen."];
const LBROKE = ["Not even one coin. The meter judges me.", "Zero coins. I'll park on hope."];
const M = { town: null, list: [], post: null, head: null, paid: new Map() };
const GREY = new THREE.Color("#7D8790"), GREEN = new THREE.Color("#43A047");
let geo = null, mats = null;

/** The meters for the town she's in: one at the kerb outside every other shop on a street with a parking lane (world). */
function plan() {
    const out = [], road = ctx.world && ctx.world.road;
    if (!road || !road.nearest) return out;
    const stores = ctx.town.stores || [];
    stores.forEach((s, i) => {
        if (i % 2 || s.nx == null) return;
        let n;
        try { n = road.nearest(s.lotX, s.lotZ, null, {}); } catch (e) { return; }
        const st = n && n.street;
        if (!st || !st.parkLane || st.curb == null) return;
        const k = Math.abs(n.d) - st.curb - 0.4;
        if (!(k > 0.5 && k < 12)) return;
        // (between two shopfronts — clear of either door's ✋)
        const sh = s.ux != null && s.w ? s.w / 2 : 0, x = s.lotX + s.nx * k + (s.ux || 0) * sh, z = s.lotZ + s.nz * k + (s.uz || 0) * sh;
        try { const n2 = road.nearest(x, z, null, {}); if (!n2 || n2.street !== st || Math.abs(Math.abs(n2.d) - st.curb - 0.4) > 0.6) return; } catch (e) { return; }   // (still on that kerb: not round a corner)
        if (out.some(m => Math.hypot(m.x - x, m.z - z) < METER.gap)) return;
        out.push({ key: ctx.town.id + ":" + i, x, z, nx: s.nx, nz: s.nz, i: out.length });
    });
    return out;
}
function drop() {
    for (const o of [M.post, M.head]) if (o) { o.removeFromParent(); o.dispose(); }
    M.post = M.head = null; M.list = []; M.town = null;
}
function ensure() {
    const t = ctx.town && ctx.town.active && ctx.town.id;
    if (!t) { drop(); return false; }
    if (M.town === t && M.head) return true;
    drop();
    M.list = plan();
    M.town = t;
    if (!M.list.length) return true;
    geo = geo || { post: new THREE.CylinderGeometry(0.035, 0.045, 1.05, 6).translate(0, 0.525, 0), head: new THREE.BoxGeometry(0.2, 0.3, 0.14).translate(0, 1.2, 0) };
    mats = mats || { post: new THREE.MeshStandardMaterial({ color: "#5F6B73", metalness: 0.4, roughness: 0.6 }), head: new THREE.MeshStandardMaterial({ color: "#FFFFFF", metalness: 0.3, roughness: 0.5 }) };
    M.post = new THREE.InstancedMesh(geo.post, mats.post, M.list.length);
    M.head = new THREE.InstancedMesh(geo.head, mats.head, M.list.length);
    const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
    M.list.forEach((m, j) => {
        q.setFromAxisAngle(up, Math.atan2(-m.nx, -m.nz));          // (its face to the sidewalk)
        mx.compose(p.set(m.x, 0, m.z), q, one);
        M.post.setMatrixAt(j, mx); M.head.setMatrixAt(j, mx);
        M.head.setColorAt(j, paidNow(m.key) ? GREEN : GREY);
    });
    M.post.name = "useit_meters"; M.head.name = "useit_meter_heads";
    ctx.scene.add(M.post, M.head);
    return true;
}
on("town:enter", () => { if (ctx.enabled("useit")) ensure(); });
on("town:leave", drop);
const paidNow = key => (M.paid.get(key) || 0) > ctx.time;
function recolor() { if (!M.head) return; M.list.forEach((m, j) => M.head.setColorAt(j, paidNow(m.key) ? GREEN : GREY)); M.head.instanceColor.needsUpdate = true; }
let lastTick = 0;
hook("prerender", () => { if (M.head && ctx.time - lastTick > 2) { lastTick = ctx.time; recolor(); } });

/** Is there a paid meter within METER.near m of (x, z)? (crime's Malka asks before she walks up) */
export function meterPaid(x, z) {
    for (const m of M.list) if (paidNow(m.key) && Math.hypot(m.x - x, m.z - z) < METER.near) return true;
    return false;
}

function spot() {
    if (!ensure() || !M.list.length) return null;
    const P = ctx.foot.pos;
    let best = null, bd = 2.2;
    for (const m of M.list) {
        const sx = m.x - m.nx * 0.7, sz = m.z - m.nz * 0.7, d = Math.hypot(sx - P.x, sz - P.z);
        if (d >= bd || !facing(m.x, m.z, 0.3)) continue;
        bd = d; best = { x: sx, z: sz, px: m.x, pz: m.z, m };
    }
    return best;
}
addUse({ id: "meter", short: "METER", label: c => (paidNow(c.m.key) ? "🪙 TOP UP THE METER · 1 💰" : "🪙 FEED THE METER · 1 💰"), find: spot, act(c) {
    const F = ctx.foot.debug && ctx.foot.debug.F, o0 = F && F.lulu && F.lulu.obj;
    if (!wallet.spend || !wallet.spend(1)) { if (o0 && ctx.foot.say) ctx.foot.say(o0, pick(LBROKE), 2.2); return; }
    useAt(c, { g: "reach", at: 0.25, dur: 1.5, kind: "buy",
        beat(t) { if (t > 0.7 && !c.done) { c.done = true; const was = paidNow(c.m.key); M.paid.set(c.m.key, Math.max(ctx.time, M.paid.get(c.m.key) || 0) + METER.secs); recolor();
            // 🎞️ the head pops as the coin drops, its light easing grey → green (ci/animate)
            if (ctx.anim && ctx.anim.pulseAt && M.head) ctx.anim.pulseAt(M.head, M.list.indexOf(c.m), { amount: 0.22, dur: 0.34, from: was ? GREEN : GREY, to: GREEN }); } },
        end(o) {
            if (!o) return;
            if (Math.random() < 0.7 && ctx.foot.say) ctx.foot.say(o, pick(LFEED), 2.2);
            emit("useit:meter", { key: c.m.key });
            emit("stat", { id: "useitMeters", n: 1 });
            if (ctx.earn && ctx.earn.first) ctx.earn.first("meter", "Your first coin in a parking meter");
        } });
} });

if (ctx.useit) ctx.useit.meterPaid = meterPaid;
export const meterDebug = { M, METER, ensure, spot, meterPaid, plan };

/** For features/computer/nudnik.js: the meters of the town she's in ({ key, x, z, nx, nz }), and a coin in one of them. */
ctx.useit.meters = () => (ensure() ? M.list : []);
ctx.useit.payMeter = (key, secs = METER.secs) => { M.paid.set(key, Math.max(ctx.time, M.paid.get(key) || 0) + secs); recolor(); };
