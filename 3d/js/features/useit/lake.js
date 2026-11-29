// features/useit — 🪨 SKIP A STONE at a town's lake (Lakewood's): on the sand at the water's edge, facing the water,
// ✋ SKIP A STONE → she picks one up, a side-arm throw, and the stone skips 1–6 times across the water (each hop shorter
// and lower, a ripple ring where it touches), then sinks. Her best is kept (a stat); the first is an earn "first".
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { toLocal, toWorld, wH } from "../town/plan.js";
import { addUse, facing, footF, U, pose, cue } from "./index.js";

const SAVE = store("useit", { best: 0, skips: 0 });
const LINES = { 1: ["Plop.", "That was a throw. Technically."], 3: ["Three! Respectable.", "Not bad, not bad."], 5: ["FIVE! Did anyone SEE that?!", "I've still got it."], 6: ["SIX. I should go pro.", "Somebody film this next time."] };
const _l = {}, _w = {};

/** The edge of the lake she's standing at, facing the water → { x, z (world, where the ✋ sits), W, lz } | null. */
function lakeEdge() {
    const def = ctx.town && ctx.town.active && ctx.town.def;
    if (!def || !def.water || !def.water.length) return null;
    const P = ctx.foot.pos;
    toLocal(P.x, P.z, _l);
    for (const W of def.water) {
        // (the sand runs x0 − 4 … x0 + 6; the water begins past x0 + 4 — she throws toward +x)
        if (_l.x < W.x0 - 3 || _l.x > W.x0 + 4.5 || _l.z < W.z0 + 6 || _l.z > W.z1 - 4) continue;
        toWorld(W.x0 + 2.6, _l.z, _w);
        const out = toWorld(W.x0 + 12, _l.z, {});
        if (!facing(out.x, out.z, 0.3)) continue;
        return { x: _w.x, z: _w.z, W, lz: _l.z };
    }
    return null;
}

let stoneGeo = null, stoneMat = null, ringGeo = null;
function skip(c) {
    const F = footF(), L = F && F.lulu;
    if (!L) return;
    U.busy = true;
    // how many: a little skill (seeded by nothing but luck) — mostly 2–4, sometimes 6, sometimes a plop
    const r = Math.random(), n = r < 0.12 ? 1 : r < 0.4 ? 2 : r < 0.68 ? 3 : r < 0.86 ? 4 : r < 0.96 ? 5 : 6;
    stoneGeo = stoneGeo || new THREE.SphereGeometry(0.07, 8, 6);
    stoneMat = stoneMat || new THREE.MeshStandardMaterial({ color: "#8D8D8D", roughness: 0.9 });
    ringGeo = ringGeo || new THREE.RingGeometry(0.85, 1, 24).rotateX(-Math.PI / 2);
    const stone = new THREE.Mesh(stoneGeo, stoneMat); stone.visible = false; ctx.scene.add(stone);
    const rings = [];
    // the hops, in town-local x along the lake (from her hand at x0 + 2.6 + 0.4)
    const hops = []; let x = c.W.x0 + 3.0, len = 5.5, ht = 1.4, dur = 0.55;
    hops.push({ x0: x, x1: x + 4.5, h: 0.9, y0: 1.2, dur: 0.45 }); x += 4.5;
    for (let k = 1; k < n; k++) { hops.push({ x0: x, x1: x + len, h: ht * 0.5, y0: 0, dur }); x += len; len *= 0.72; ht *= 0.68; dur *= 0.82; }
    const throwAt = 0.55, lz = c.lz;
    let t = 0, said = false, splashed = 0;
    const face = wH(Math.PI / 2);          // (+x local: out over the water)
    ctx.foot.script({
        update(dt) {
            t += dt;
            const o = L.obj;
            o.position.x += (c.x - o.position.x) * Math.min(1, dt * 6); o.position.z += (c.z - o.position.z) * Math.min(1, dt * 6);
            let dy = face - o.rotation.y; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
            o.rotation.y += dy * Math.min(1, dt * 8);
            if (t < 0.3) L.update(dt, { stop: true });
            else if (t < throwAt) { if (!L._tossed) { L._tossed = true; if (L.act) L.act("toss", 0.5); pose(13); } L.update(dt, {}); }
            else L.update(dt, { cheer: said && n >= 5, point: t > throwAt + 0.3 && t < throwAt + 1.4 });
            // the stone along its hops
            let tt = t - throwAt;
            if (tt >= 0) {
                let k = 0;
                while (k < hops.length && tt > hops[k].dur) { tt -= hops[k].dur; k++; }
                if (k < hops.length) {
                    const hp = hops[k], f = tt / hp.dur, lx = hp.x0 + (hp.x1 - hp.x0) * f;
                    const y = (hp.y0 * (1 - f)) + 4 * hp.h * f * (1 - f) + 0.03;
                    toWorld(lx, lz, _w); stone.position.set(_w.x, y, _w.z); stone.visible = true;
                    if (k > 0 && k >= splashed) { splashed = k + 1; ring(hops[k].x0); cue("plop"); }        // (a ripple at each touch)
                } else if (stone.visible) { stone.visible = false; ring(hops[hops.length - 1].x1, true); }
            }
            for (const R of rings) { R.t += dt; const s = 0.3 + R.t * (R.big ? 1.6 : 1.1); R.m.scale.set(s, 1, s); R.m.material.opacity = Math.max(0, 0.7 - R.t * 0.55); }
            if (!said && tt > 0 && !stone.visible && t > throwAt + 0.5) {
                said = true;
                const pool = LINES[n] || LINES[n >= 5 ? 5 : n >= 3 ? 3 : 1];
                if (ctx.foot.say) ctx.foot.say(o, pool[Math.floor(Math.random() * pool.length)], 2.2);
            }
            F.pos.set(o.position.x, 0, o.position.z);
            const done = t > throwAt + hops.reduce((a, h) => a + h.dur, 0) + 1.6;
            if (!done) return true;
            for (const R of rings) { R.m.removeFromParent(); R.m.material.dispose(); }
            stone.removeFromParent();
            L._tossed = false; U.busy = false;
            return false;
        },
        abort() { stone.removeFromParent(); for (const R of rings) { R.m.removeFromParent(); R.m.material.dispose(); } U.busy = false; L._tossed = false; },
    });
    function ring(lx, big = false) {
        toWorld(lx, lz, _w);
        const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.7, depthWrite: false }));
        m.position.set(_w.x, 0.05, _w.z);
        ctx.scene.add(m);
        rings.push({ m, t: 0, big });
    }
    SAVE.skips++; if (n > SAVE.best) SAVE.best = n; saveSoon();
    emit("useit:skip", { n });
    emit("stat", { id: "stoneSkips", n: 1 });
    if (ctx.earn && ctx.earn.first) ctx.earn.first("stoneSkip", "Your first stone skipped across the lake");
    return n;
}

addUse({ id: "stoneSkip", short: "SKIP", label: "🪨 SKIP A STONE", r: 2.4, find: lakeEdge, act: skip });
export const lakeDebug = { SAVE, lakeEdge, skip };
