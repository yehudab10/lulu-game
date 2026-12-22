// features/timessq/agent.js — 👮 OFFICER TUCHMAN, TRAFFIC. He stands on a drum at the tip of the plaza and conducts the light. A car that stands still in the
// crossing (the hatched BOX) gets the whistle, then him, walking over with his pad: he writes for WRITE s, and it's a line on City Hall's ledger.
// She can drive off any time before he's done; if he had most of the plate already, it may come in the mail anyway. None on Shabbos.
//   AGENT = { mode: "post" | "walk" | "write" | "back", x, z, boxT, tickets, k } · event timessq:ticket { amount, late }
import * as THREE from "three";
import { Geo } from "../farm/geo.js";
import { ctx, on, emit } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { store, saveSoon } from "../../core/save.js";
import { sayAt } from "../world/places.js";
import { addPiece, secs, T } from "./state.js";
import { BX, SEC, aveX, CURB_M } from "./layout.js";
import { lightAt } from "./flow.js";
import { TRAFFIC } from "./traffic.js";
import { L } from "./data.js";
import { sfx } from "./sfx.js";

export const RULE = { warn: 2.2, go: 4, run: 3.3, write: 4.2, fine: 20, grow: 1.5, mail: 0.55 };
const S = store("timessq", { day: "", n: 0, tickets: 0 });
export const AGENT = { mode: "post", x: 0, z: 0, h: 0, boxT: 0, k: 0, tickets: 0, last: null };
export const POST = { x: -86.5, z: 305.2, h: 0.1, up: 0.34 };      // (on his drum at the very tip of the plaza, where everybody sees him)
/** Is (x, z) in the box, where Broadway and the avenue lie on top of each other? (town-local) */
export const inBox = (x, z) => Math.abs(x - BX) < CURB_M && Math.abs(x - aveX(z)) < CURB_M * SEC;

/** The ticket: each one a day costs more than the one before. */
function ticket(late) {
    const d = new Date().toDateString(); if (S.day !== d) { S.day = d; S.n = 0; }
    const star = !late && ctx.broadway && ctx.broadway.fine ? ctx.broadway.fine() : null, amount = Math.round(RULE.fine * Math.pow(RULE.grow, S.n) * (star ? star.by : 1)), tax = ctx.cityhall && ctx.cityhall.tax; S.n++; S.tickets++; AGENT.tickets++; AGENT.last = { amount, late }; saveSoon();
    if (tax && tax.addLine) tax.addLine("fine", L.traffic.ticket + (late ? " (by mail)" : ""), amount);
    emit("timessq:ticket", { amount, late, star: star && star.k }); return star;
}

addPiece("agent", root => {
    try { ensureModels(["copPerson"]); } catch (e) { /* the tick waits */ }
    let p = null, line = 0, honked = 0, walk = 0, pad = null; const A = AGENT, g = new THREE.Group(); g.name = "TimesSqAgent"; root.add(g); Object.assign(A, { mode: "post", x: POST.x, z: POST.z, h: POST.h, boxT: 0, k: 0 });
    const drum = new Geo(6); for (let i = 0; i < 3; i++) drum.prim("cyl12", POST.x, 0.05 + i * 0.095, POST.z, 0, 0.52, 0.1, 0.52, i % 2 ? "#F5F5F5" : "#D32F2F"); for (const [x, z] of [[-85.6, 307.7], [-74.4, 352.3]]) drum.prim("cyl12", x, 0, z, 0, 1.2, 0.1, 1.2, "#D8D2C6");      // (the kerbs' two sharp tips, rounded off)
    const dm = new THREE.Mesh(drum.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true })); dm.name = "TimesSqAgent_drum"; root.add(dm);
    const own = [], say = (list, dur = 2.4) => { if (!p) return; p.obj.updateMatrixWorld(true); sayAt(list[Math.floor(Math.random() * list.length)], p.obj, { y: 2.15, dur, cls: A.mode === "write" ? "angry" : undefined }); };
    function make() {
        if (!models.copPerson) return false;
        A.say = say; p = spawnPerson("copPerson", { colors: { Top: "#1A2A4A" } }); g.add(p.obj);
        // his vest, his gloves, his pad
        const part = (geo, color, on, x, y, z) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color })); m.position.set(x, y, z); on.add(m); own.push(m); return m; };
        const find = re => { let o = null; p.obj.traverse(q => { if (!o && re.test(q.name)) o = q; }); return o; }, body = find(/^Body/), arm = find(/^Arm_R/);
        if (body) { const inv = new THREE.Matrix4(); p.obj.updateMatrixWorld(true); inv.copy(body.matrixWorld).invert(); const v = part(new THREE.CylinderGeometry(0.262, 0.285, 0.42, 14, 1, true), "#C6FF00", body, 0, 0, 0), at = new THREE.Vector3(0, 1.02, 0).applyMatrix4(p.obj.matrixWorld).applyMatrix4(inv); v.position.copy(at); v.material.side = THREE.DoubleSide; const s = part(new THREE.CylinderGeometry(0.277, 0.281, 0.07, 14, 1, true), "#F5F5F5", body, at.x, at.y - 0.03, at.z); s.material.side = THREE.DoubleSide; }
        if (arm) { pad = part(new THREE.BoxGeometry(0.17, 0.23, 0.03), "#FFF59D", arm, 0, -0.55, 0.1); pad.visible = false; }
        return true;
    }
    const go = (x, z, dt, v) => { const dx = x - A.x, dz = z - A.z, d = Math.hypot(dx, dz); if (d < 0.15) return true; const s = Math.min(d, v * dt); A.x += dx / d * s; A.z += dz / d * s; A.h = Math.atan2(dx, dz); walk = v; return d - s < 0.2; };
    const offHonk = on("honk", () => { if (g.visible && A.mode !== "post" && honked <= 0) { honked = 8; say(L.traffic.agent.honk); } });
    return {
        tick(dt, _t, her) {
            const near = her && her.z > 150 && !T.holy; if (!near) { g.visible = false; A.boxT = 0; if (A.mode !== "post") Object.assign(A, { mode: "post", x: POST.x, z: POST.z, k: 0 }); return; }
            if (!p && !make()) return; g.visible = true; walk = 0; line -= dt; honked -= dt;
            const car = !(ctx.foot && ctx.foot.active) && ctx.car, sp = car ? Math.hypot(car.vx || 0, car.vz || 0) : 9, stuck = !!car && ctx.state === "playing" && inBox(her.x, her.z);
            A.boxT = stuck && sp < 1 ? A.boxT + dt : stuck && sp < 3.5 ? A.boxT : 0;
            // (beside her door, on the side he comes from)
            const h = car ? car.h : 0, sd = car && (A.x - her.x) * Math.cos(h) - (A.z - her.z) * Math.sin(h) < 0 ? -1 : 1, px = her.x + Math.cos(h) * sd * 1.75, pz = her.z - Math.sin(h) * sd * 1.75;
            if (A.mode === "post") {
                const LT = lightAt(secs()), k = Math.floor(secs() / 1.6) % 4;
                A.x = POST.x; A.z = POST.z; A.h = LT.broadway === "green" ? 2.9 : LT.avenue === "green" ? 0.55 : Math.PI + 0.4;
                p.update(dt, LT.broadway === "red" && LT.avenue === "red" ? { stop: true } : k === 0 ? { point: true } : k === 2 ? { wave: true } : {});
                if (A.boxT > RULE.warn && line <= 0) { line = 7; sfx.whistle(); say(L.traffic.agent.warn); }
                if (A.boxT > RULE.go) A.mode = "walk";
            } else if (A.mode === "walk") {
                if (!A.boxT) { A.mode = "back"; say(L.traffic.agent.away); }
                else if (go(px, pz, dt, RULE.run)) { A.mode = "write"; A.k = 0; line = 3; say(L.traffic.agent.write); }
                p.update(dt, { walk });
            } else if (A.mode === "write") {
                A.h = Math.atan2(her.x - A.x, her.z - A.z);
                if (!A.boxT) { if (A.k > RULE.mail && Math.random() < 0.5) { ticket(true); say(["Got your plate! Check your MAIL!"]); } else say(L.traffic.agent.away); A.mode = "back"; }
                else if ((A.k += dt / RULE.write) >= 1) { const star = ticket(false); if (p.act) p.act("give"); say(star ? [star.line] : L.traffic.agent.done, star ? 4 : 3); if (ctx.banter && ctx.banter.say) { const s = L.traffic.lulu[S.n % L.traffic.lulu.length]; setTimeout(() => { try { ctx.banter.say(s); } catch (e) { /* quiet */ } }, 1500); } A.mode = "back"; A.boxT = -14; }
                p.update(dt, {}); if (A.mode === "write" && p.act && !p.acting) p.act("reach", 1.1);
            } else { if (go(POST.x, POST.z, dt, 1.7)) A.mode = "post"; p.update(dt, { walk }); if (A.boxT > RULE.go) A.mode = "walk"; }
            if (pad) pad.visible = A.mode === "write" || A.mode === "walk";
            // (nobody walks through a car, and no car through him)
            const push = (x, z, hh, hl, hw) => { const dx = A.x - x, dz = A.z - z, s = Math.sin(hh), c = Math.cos(hh), f = dx * s + dz * c, l = dx * c - dz * s; if (Math.abs(f) < hl && Math.abs(l) < hw) { const q = (l >= 0 ? hw : -hw) - l; A.x += c * q; A.z -= s * q; } };
            if (car) push(her.x, her.z, car.h, 2.6, 1.45); for (const Q of TRAFFIC.cars) if (!Q.gone && Math.abs(Q.x - A.x) < 8 && Math.abs(Q.z - A.z) < 8) push(Q.x, Q.z, Q.h, Q.half + 0.4, 1.45);
            p.obj.position.set(A.x, A.mode === "post" ? POST.up : onKerb(A.x, A.z) ? 0.08 : 0.02, A.z); let d = A.h - p.obj.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.obj.rotation.y += d * Math.min(1, dt * 8);
            TRAFFIC.agent = A.mode === "post" ? null : A;
        },
        dispose() { offHonk(); dm.geometry.dispose(); dm.material.dispose(); dm.removeFromParent(); TRAFFIC.agent = null; for (const m of own) { m.geometry.dispose(); m.material.dispose(); } if (p) p.obj.removeFromParent(); g.removeFromParent(); },
    };
});
const onKerb = (x, z) => Math.abs(x - BX) > CURB_M && Math.abs(x - aveX(z)) > CURB_M * SEC;
