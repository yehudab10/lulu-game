// features/earn/crewhand.js — 🔧 LENDING THE CREW A HAND, DONE WITH HER OWN HANDS (ci/seenplay): she takes the shovel by the hole and
// heaves with them: somebody shouts "And… HUP!", ✋ on the shout = a shovelful out of the way, off it = it lands on somebody's boots.
// B / walking off = she leaves (no pay; they'd still have her back). The pay is odd.js'. The lens stands across the hole from her.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import { tone, noise } from "../interiors/fx.js";
import { pick as shotOf } from "../foot/lockplay.js";
import { R as REP, phaseOf } from "../repairs/index.js";
import { CREW } from "./data.js";

/** Tests: auto (she never misses) · the hand that is being lent now. */
export const HAND = { on: null, auto: false };
addTouchButton({ id: "crewOff", emoji: "↩️", label: "WALK OFF", action: "back", visible: () => !!HAND.on && ctx.state === "footRun" && !ctx.dialogOpen });
const any = a => a[Math.floor(Math.random() * a.length)];

function shovel() {
    const g = new THREE.Group(), own = [], M = (geo, c) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }); own.push(geo, m); return new THREE.Mesh(geo, m); };
    const stick = M(new THREE.CylinderGeometry(0.02, 0.02, 0.95, 8), "#A9743F"), blade = M(new THREE.BoxGeometry(0.2, 0.26, 0.025), "#90A4AE"), dirt = M(new THREE.DodecahedronGeometry(0.1, 0), "#6D4C41");
    stick.position.y = -0.3; blade.position.y = -0.88; dirt.position.set(0, -0.86, 0.07); dirt.visible = false; g.add(stick, blade, dirt);
    return { g, dirt, off() { g.removeFromParent(); for (const x of own) x.dispose(); } };
}

/** c: { x, z } the worker she's beside. done({ done, hits, who }) once. → started? */
export function lendHand(c, done) {
    const sc = REP.scene;
    if (HAND.on || !sc || !ctx.foot || !ctx.foot.script) return false;
    const job = sc.spot, crew = sc.people.filter(m => m.p.obj.visible), lead = crew.find(m => m.role === "work") || crew[0], me0 = ctx.foot.pos;
    // she stands by the hole, on her own side of it, clear of the others
    let a = Math.atan2(me0.x - job.x, me0.z - job.z), best = 1e9, at = null;
    for (let k = 0; k < 12; k++) {
        const b = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5, x = job.x + Math.sin(b) * 1.05, z = job.z + Math.cos(b) * 1.05;
        const near = crew.reduce((q, m) => Math.min(q, Math.hypot(m.p.obj.position.x - x, m.p.obj.position.z - z)), 9), cost = Math.max(0, 1 - near) * 6 + Math.abs(k) * 0.1;
        if (cost < best) { best = cost; at = { x, z, b }; }
    }
    const L = HAND.on = { t: 0, n: 0, hits: 0, beat: -1, hit: -1, from: null, shot: null, port: null, ended: false }, S = shovel(), dirt = [];
    const n = { x: Math.sin(at.b), z: Math.cos(at.b) }, head = new THREE.Vector3(at.x, 1.5, at.z), hand = new THREE.Vector3(job.x + n.x * 0.4, 0.95, job.z + n.z * 0.4);
    const end = ok => { if (L.ended) return; L.ended = true; HAND.on = null; S.off(); for (const d of dirt) { d.m.removeFromParent(); d.m.geometry.dispose(); d.m.material.dispose(); } H.prompt(""); done({ done: ok, hits: L.hits, who: lead && lead.p.obj.visible ? lead.p.obj : null }); };
    const throwDirt = good => {
        const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), new THREE.MeshStandardMaterial({ color: "#6D4C41", roughness: 1 })), w = good ? null : any(crew);
        m.position.set(job.x + n.x * 0.3, 0.7, job.z + n.z * 0.3); ctx.scene.add(m);
        const to = w ? w.p.obj.position : { x: at.x + n.z * 1.6, z: at.z - n.x * 1.6 }, T = 0.55;
        dirt.push({ m, vx: (to.x - m.position.x) / T, vz: (to.z - m.position.z) / T, vy: 2.6, w });
    };
    const START = 1.0, ok = ctx.foot.script({
        tap: true, abort() { end(false); },
        update(dt, P, F) {
            L.t += dt; const me = F.lulu;
            if (!L.from) { L.from = { x: F.pos.x, z: F.pos.z }; const arm = me.limbs && me.limbs.Arm_R; if (arm) { S.g.position.set(0, -0.44, 0.05); S.g.rotation.x = 0.9; arm.add(S.g); } }
            const u = Math.min(1, L.t / 0.7), e = u * u * (3 - 2 * u);
            F.pos.set(L.from.x + (at.x - L.from.x) * e, F.pos.y, L.from.z + (at.z - L.from.z) * e); me.obj.position.set(F.pos.x, me.obj.position.y, F.pos.z);
            me.face(job.x, job.z, dt, 10); me.update(dt, { walk: u < 1 ? 1.8 : 0 });
            for (const d of dirt) { if (d.m.position.y <= 0.05) continue; d.vy -= 9 * dt; d.m.position.x += d.vx * dt; d.m.position.y = Math.max(0.05, d.m.position.y + d.vy * dt); d.m.position.z += d.vz * dt; if (d.w && d.m.position.y < 0.5 && d.vy < 0) { d.w.p.act("hop"); ctx.foot.say(d.w.p.obj, any(CREW.off), 1.8); d.w = null; } }
            L.push = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.7 && L.t > 0.8 ? (L.push || 0) + dt : 0;
            if ((P && P.back) || L.push > 0.35) { end(false); return false; }
            // (the crew packs up while she's at it: what she did counts)
            if (REP.scene !== sc || !["work"].includes(phaseOf(sc.rec))) { end(L.n > 1); return false; }
            const k = (L.t - START) / CREW.every, b = Math.floor(k), off = (k - b) * CREW.every;
            if (b >= CREW.beats) { if (off < 0.5) return true; end(true); return false; }
            if (k < 0) { H.prompt(`${glyph("interact")} ${CREW.ready}`); return true; }
            // the shout comes `win` s into the beat; the ✋ is good from just before it to `win` after
            const cue = CREW.every * 0.45, open = off >= cue - 0.12 && off <= cue + CREW.win;
            if (b !== L.beat) { L.beat = b; L.cued = false; S.dirt.visible = true; for (const m of crew) if (m.role === "work") m.p.act("dig", CREW.every); }
            if (!L.cued && off >= cue - 0.12) { L.cued = true; L.n++; ctx.foot.say(lead.p.obj, CREW.shout[Math.min(b, CREW.shout.length - 1)], 0.9, { own: true }); tone(330, 0.12, "triangle", 0.09, 495); }
            H.prompt(`${glyph("interact")} ${open ? CREW.word : CREW.ready}`);
            const press = (P && (P.interact || P.confirm)) || (HAND.auto && open);
            if (press && L.hit !== b) {
                L.hit = b; me.act("dig", 0.8); S.dirt.visible = false; throwDirt(open); noise(0.14, 0.1, open ? 900 : 400);
                if (open) { L.hits++; tone(620 + L.hits * 90, 0.08, "triangle", 0.08); rumble(0.3, 0.3, 90, true); } else rumble(0.5, 0.2, 140, true);
            }
            return true;
        },
        camera(dt) {
            const port = ctx.camera.aspect < 1;
            if (!L.shot || L.port !== port) { L.port = port; L.shot = shotOf({ x: at.x, z: at.z, nx: n.x, nz: n.z }, hand, head, 0, port ? 1 : 0, [140, -140, 120, -120, 160, -160, 95, -95, 70, -70], port ? 4.6 : 3.7, sc.people.map(m => m.p.obj), [1.6, 2.4]); }
            ctx.cam.cinematic(L.shot.from, L.shot.look, dt, 6, port ? 54 : 46, { see: head });
            return true;
        },
    });
    if (!ok) { HAND.on = null; S.off(); }
    return ok;
}
