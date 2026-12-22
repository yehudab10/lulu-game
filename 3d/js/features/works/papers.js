// features/works/papers.js — 📋 THE RED PAPER: building without asking, end to end (roadmap 88; the owner: "a really rich person can
// choose to defy laws and start building something without permits"). Nothing here decides anything: the argument about an idea is
// bigidea's, out of the row everybody shares (mood.js › paper / framed). What it looks like, on every screen the same:
//   somebody calls it in → the red paper on the hoarding or the gate, and Inspector Pinchas beside it with a clipboard
//   she answers him THERE (✋): shows him the plans, takes him for a ride (he loves rides), an envelope, does the papers after all,
//     stands very close to him — or carries on: the ribbon is cut with the paper on it, and that may cost her (TUNE.brave)
//   it ends: it stands → the paper in a gold frame ("grandfathered") · they win → it comes down with the street watching (fall)
import * as THREE from "three";
import { ctx, pick } from "../../core/ctx.js";
import { choose } from "../../core/dialog.js";
import * as K from "../coneypark/kit.js";
import { Bag, board, words } from "./parts.js";
import { free } from "./crowd.js";
import { PINCHAS, PAPER } from "./lines.js";

/** S: the plot's state · put(d, x, z, ry) → a person · at: where the paper hangs, by mode → { paper: [x, y, z], man: [x, z, ry] }
 *  → { tick(dt), up() → his name | "", talk(ride), spot() → [x, z] | null } */
export function papers(S, W, LOT, put, at) {
    const E = () => ctx.bigidea && ctx.bigidea.on && ctx.bigidea.fights ? ctx.bigidea : null;
    function hang(kind) {
        for (const o of S.sheet || []) { S.group.remove(o); free(o); } S.sheet = []; if (S.pin) { S.group.remove(S.pin.obj); S.spawned.splice(S.spawned.indexOf(S.pin), 1); S.pin = null; }
        S.sheetKey = kind; if (!kind) return; const A = at(), [x, y, z] = A.paper, k = new Bag(), stop = kind === "stop";
        if (stop) { k.box(1.9, 2.3, 0.04, "#C62828", 0, 0, 0); for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(0.5, 0.14, 0.05, "#FFF59D", s * 0.85, q * 1.08, 0.01, { rz: s * q * 0.7 }); } else { k.box(2.0, 1.6, 0.08, "#C9A227", 0, 0, 0); k.box(1.8, 1.4, 0.1, "#FFF8E7", 0, 0, 0); }
        const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = stop ? -0.05 : 0; g.add(K.matte(k.build("works_sheet"))); const b = board(stop ? 1.8 : 1.7, stop ? 2.2 : 1.3, 384, (c, w, h) => { c.fillStyle = stop ? "#C62828" : "#FFF8E7"; c.fillRect(0, 0, w, h); const [a, d, e] = stop ? PAPER.sheet : PAPER.frame; words(c, a, w / 2, h * 0.32, h * 0.26, stop ? "#FFFFFF" : "#7B1F24", w * 0.86); words(c, d, w / 2, h * 0.6, h * 0.12, stop ? "#FFE0E0" : "#2B1B2E", w * 0.88); words(c, e, w / 2, h * 0.8, h * 0.09, stop ? "#FFCDD2" : "#6D4C41", w * 0.88); }); b.position.z = stop ? 0.04 : 0.08; g.add(b); S.group.add(g); S.sheet.push(g);
        if (stop) { S.pin = put(PINCHAS, ...A.man); const cb = new Bag(); cb.box(0.26, 0.34, 0.03, "#8D5A33", 0, 0, 0); cb.box(0.22, 0.28, 0.04, "#FFFFFF", 0, -0.01, 0.005); const m = K.matte(cb.build("works_clip")); m.position.set(-0.24, 1.0, 0.24); m.rotation.x = -0.5; S.pin.obj.add(m); }
    }
    const up = () => (S.sheetKey === "stop" && !S.night ? S.paperBy || PINCHAS.name : "");          // (night: she told the crew to go on after dark: the paper hangs there, the ribbon can be cut)
    function tick(dt) { if ((S.paperT = (S.paperT ?? 0.5) - dt) > 0) return; S.paperT = 2.5; const M = S.row && S.mode !== "plan" && S.mode !== "empty" ? W.mood(LOT) : null, k = M && M.paper ? "stop" : M && M.framed && S.mode === "open" ? "gold" : ""; S.paperBy = M && M.paper ? M.paper.name : ""; S.night = !!(M && M.paper && M.paper.night); if (k !== (S.sheetKey || "")) { const was = S.sheetKey; hang(k); if (was === "stop" && !k && S.kit.dist < 40) K.sfxWin(false); } if (S.pin && S.kit.dist < 16 && !S.talking && (S.pinT = (S.pinT ?? 4) - 2.5) < 0) { S.pinT = 14; K.say(S.pin.obj, pick(PAPER.mutter), 3.4); } }
    /** ✋ the man with the clipboard. ride(): she takes him on it, → a promise of whether he came back. */
    async function talk(ride) {
        if (S.talking || !S.pin) return; if (W.mine(LOT) && ctx.bigidea && ctx.bigidea.on && ctx.bigidea.paper) { try { await ctx.bigidea.paper(W.keyOf(LOT), { ride: async () => (ride && (S.mode === "open" || S.mode === "ready") ? !!await ride() : null) }); } finally { S.paperT = 1; } return; }          // (the law's side, once it is there: ci/bigidea. Below: our own)
        const B = E(), key = W.keyOf(LOT), f = W.mine(LOT) && B ? B.fights(key).find(x => x.k === "stopwork") : null, say = t => { if (S.pin) K.say(S.pin.obj, t, 5); }; if (!f) return void say(pick(W.mine(LOT) ? PAPER.wait : PAPER.theirs)); S.talking = S.pin;
        try {
            const rides = !!ride && (S.mode === "open" || S.mode === "ready"), o = []; for (const a of f.acts) { if (a.id === "talk") o.push([rides ? PAPER.act.ride : PAPER.act.plans, rides ? "ride" : "talk"]); if (a.id === "pay") o.push([`${PAPER.act.pay} · ${a.cost} coins`, "pay"]); if (a.id === "change") { const i = a.options.findIndex(q => q[1] === "permit"); if (i >= 0) o.push([PAPER.act.permit, "change", i]); } if (a.id === "lean") o.push([PAPER.act.lean, "lean"]); }
            if (S.mode === "ready" && !W.brave(LOT)) o.push([PAPER.act.brave, "brave"]); o.push(["Not now", ""]);
            const c = await choose(PINCHAS.name, pick(PAPER.hello), o.map(q => q[0]), { emoji: "📋", person: S.pin }), a = c < 0 ? "" : o[c][1]; if (!a) return;
            if (a === "brave") { const n = W.brave(LOT, true); say(n > 0 ? PAPER.fine(n) : pick(PAPER.dared)); return; }
            if (a === "ride") { S.talking = null; if (!await ride()) return; if (!S.pin) return; }
            const r = B.answer(key, f.who, a === "ride" ? "talk" : a, a === "change" ? o[c][2] : 0); if (!r) return say(pick(PAPER.wait)); if (r.no) return say(r.no);
            say(a === "change" ? PAPER.did.change[0] : pick(PAPER.did[a][r.ok ? 0 : 1])); S.paperT = 3.5; if (r.ok) K.sfxWin(false);
        } finally { S.talking = null; }
    }
    return { tick, up, talk, spot: () => (S.pin ? [S.pin.home.x, S.pin.home.z + 1.2] : null), clear() { S.sheet = null; S.sheetKey = ""; S.pin = null; } };
}

/** It comes down: the ball swings, four knocks, the thing sinks into its dust, the people who came to watch. rise(k): what stands
 *  (1 → 0). → { tick(dt) → true while it lasts, group } */
export function fall(S, rise, tall, front) {
    const g = new THREE.Group(), k = new Bag(), b = new Bag(), h = Math.max(8, Math.min(20, tall + 3)); k.box(3.4, 1.1, 2.2, "#F2A33A", 9.5, 0.9, front - 3); k.box(1.4, 1.4, 1.4, "#F2C230", 8.6, 2.1, front - 3); k.box(3.8, 0.6, 2.6, "#37474F", 9.5, 0.3, front - 3); k.beam([9, 1.8, front - 3], [3.5, h, front - 4], 0.32, "#F2C230"); b.cyl(0.05, 0.05, h * 0.55, "#37474F", 0, -h * 0.275, 0, {}, 6); b.ball(0.95, "#455A64", 0, -h * 0.55 - 0.8, 0, {}, 14);
    const arm = K.matte(k.build("works_wreck")), ball = K.matte(b.build("works_ball")); ball.position.set(3.5, h, front - 4); g.add(arm, ball); S.group.add(g); let t = 0, hit = 0;
    const db = new Bag(), puffs = [...Array(20)].map(() => ({ t: 9, x: 0, y: 0, z: 0 })), _m = new THREE.Matrix4(); db.ball(1, "#D8CDB8", 0, 0, 0, {}, 8); const dust = db.build("works_dust").children.map(c => { const m = new THREE.InstancedMesh(c.geometry, K.matte(c).material, puffs.length); m.userData.ownGeometry = true; m.frustumCulled = false; m.name = "works_dust"; g.add(m); return m; });
    return { group: g, tick(dt) {
        t += dt; ball.rotation.x = Math.sin(t * 2.6) * 0.75; ball.rotation.z = Math.sin(t * 1.3) * 0.2; const n = Math.floor((t * 2.6 + Math.PI / 2) / (Math.PI * 2)) + (t > 0.6 ? 1 : 0); if (n > hit && hit < 5) { hit = n; K.noise(0.5, 0.22, 260); K.tone(70, 0.5, "sawtooth", 0.07, 40); for (let i = 0; i < 5; i++) { const p = puffs[(hit * 5 + i) % puffs.length]; p.t = 0; p.x = (Math.random() - 0.5) * 11; p.y = 0.6 + Math.random() * 2.6; p.z = (Math.random() - 0.5) * 5 - 1; } }
        puffs.forEach((p, i) => { p.t += dt / 1.7; const q = p.t < 1 ? Math.sin(p.t * Math.PI) * (1.3 + (i % 3) * 0.5) : 0.0001; _m.makeScale(q, q * 0.8, q).setPosition(p.x, p.y + p.t * 1.6, p.z); for (const m of dust) m.setMatrixAt(i, _m); }); for (const m of dust) m.instanceMatrix.needsUpdate = true;
        const u = Math.min(1, t / 7); rise(Math.max(0, 1 - u * 1.08 - (hit % 2) * 0.01)); return t < 8.6;
    } };
}
