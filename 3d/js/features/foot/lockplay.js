// features/foot/lockplay.js — 🔑 HER HAND ON A HANDLE, OUTDOORS (ci/seenplay): she steps up to a door, tries it, and when it's
// locked works it by feel: the lock glints when a pin is ready; ✋ then = click, ✋ early or late = a rattle somebody may hear.
// B / STEP BACK / walking off = she leaves it. The lens stands beside the door, on the side that can see her face AND her hand.
// Played inside somebody else's foot.script (homes' doorstep, storefronts' back way): they own what it means.
//   const L = makeLock({ x, z, y (where she stands), nx, nz (out of the door), locked, pins, words })
//   per frame: L.tick(dt, P, F) → true while it runs · L.camera(dt) → true · then L.res = { how: "open" | "back", rattles }
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import { tone, noise } from "../interiors/fx.js";
import { solidNear, rayLim } from "./doorcam.js";

export const LOCK = {
    cycle: 1.05, from: 0.55, to: 0.97,      // one try of the pin: `cycle` s; it's ready between these shares of it
    cool: 0.22, step: 0.55, handle: 0.75,   // s: between two tries · up to the door · turning the handle
    angles: [76, -76, 64, -64, 50, -50, 35, -35], dist: [2.5, 3.3], fov: [44, 52],
};
const WORDS = { feel: "Feel for the click", now: "NOW", back: "STEP BACK" };
let cur = null, texStar = null;
addTouchButton({ id: "lockBack", emoji: "↩️", label: WORDS.back, action: "back", visible: () => !!cur && ctx.state === "footRun" && !ctx.dialogOpen });

const star = () => {
    if (texStar) return texStar;
    const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); g.translate(32, 32);
    const G = g.createRadialGradient(0, 0, 1, 0, 0, 30); G.addColorStop(0, "rgba(255,255,255,1)"); G.addColorStop(0.3, "rgba(255,224,130,.7)"); G.addColorStop(1, "rgba(255,213,79,0)"); g.fillStyle = G; g.fillRect(-32, -32, 64, 64);
    g.fillStyle = "#fff"; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -30); g.lineTo(3, 0); g.lineTo(-3, 0); g.fill(); }
    return (texStar = new THREE.CanvasTexture(c));
};

export function makeLock(o) {
    const W = Object.assign({}, WORDS, o.words), pins = o.pins || 3, y0 = o.y || 0, scene = ctx.scene;
    const hand = new THREE.Vector3(o.x - o.nx * 0.52, y0 + 1.02, o.z - o.nz * 0.52), head = new THREE.Vector3(o.x, y0 + 1.5, o.z);
    const g = new THREE.Group(), own = [], M = (geo, mat) => { own.push(geo, mat); return new THREE.Mesh(geo, mat); };
    const plate = M(new THREE.BoxGeometry(0.1, 0.17, 0.025), new THREE.MeshStandardMaterial({ color: "#C9A227", metalness: 0.5, roughness: 0.35 }));
    const knob = M(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshStandardMaterial({ color: "#E6C35C", metalness: 0.6, roughness: 0.25 })); knob.scale.z = 0.8; knob.position.set(0, 0.03, 0.055);
    const hole = M(new THREE.CircleGeometry(0.014, 10), new THREE.MeshBasicMaterial({ color: "#1b1b1b" })); hole.position.set(0, -0.045, 0.0135);
    const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: star(), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0 })); own.push(glint.material); glint.position.set(0, -0.04, 0.09);
    g.add(plate, knob, hole, glint); g.position.copy(hand); g.rotation.y = Math.atan2(o.nx, o.nz); g.visible = false; scene.add(g);
    const S = { t: 0, st: 0, phase: "up", set: 0, rattles: 0, cool: 0, clock: 0, wasIn: false, from: null, shot: null, res: null, pause: false, glint, hand };
    const L = {
        S, get res() { return S.res; }, o,
        end(how) { if (S.res) return; S.res = { how, rattles: S.rattles }; cur = null; g.removeFromParent(); for (const x of own) x.dispose(); H.prompt(""); },
        /** Somebody spoke up: hold everything till she has answered. */
        pause(v) { S.pause = v; if (v) H.prompt(""); },
        tick(dt, P, F) {
            if (S.res) return false;
            cur = L; const me = F.lulu; S.t += dt; S.st += dt; S.cool = Math.max(0, S.cool - dt);
            if (!S.from) { S.from = { x: F.pos.x, z: F.pos.z, y: me.obj.position.y }; S.far = Math.hypot(o.x - F.pos.x, o.z - F.pos.z); }
            const u = Math.min(1, S.t / Math.max(LOCK.step, S.far / 3.2)), e = u * u * (3 - 2 * u);
            F.pos.set(S.from.x + (o.x - S.from.x) * e, F.pos.y, S.from.z + (o.z - S.from.z) * e);
            me.obj.position.set(F.pos.x, S.from.y + (y0 - S.from.y) * e, F.pos.z);
            me.face(hand.x, hand.z, dt, 10); me.update(dt, { walk: u < 1 ? (S.far > 2 ? 3 : 1.6) : 0 });
            if (S.phase === "up") { if (u >= 1) { S.phase = "try"; S.st = 0; me.act("reach", LOCK.handle * 1.5); tone(300, 0.08, "square", 0.06); tone(260, 0.08, "square", 0.06, 0, 0.12); g.visible = true; } return true; }
            if (S.pause) return true;
            // (stepping away: B / Backspace / the button, or simply walking off)
            S.push = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.7 ? (S.push || 0) + dt : 0;
            if ((P && P.back) || S.push > 0.3) { L.end("back"); return false; }
            if (S.phase === "try") {
                knob.rotation.z = Math.sin(S.st * 26) * 0.5;
                if (S.st < LOCK.handle) return true;
                if (!o.locked) { tone(1200, 0.05, "sine", 0.06); L.end("open"); return false; }
                S.phase = "work"; S.st = 0; S.clock = 0; noise(0.08, 0.06, 700); if (o.onLocked) o.onLocked();
                return true;
            }
            // the lock: round and round; the glint says when
            S.clock += dt; const k = (S.clock % LOCK.cycle) / LOCK.cycle, inn = k >= LOCK.from && k <= LOCK.to;
            if (inn && !S.wasIn) tone(980 + S.set * 140, 0.07, "sine", 0.035);
            S.wasIn = inn;
            glint.material.opacity = inn ? 1 : 0.12; const s = inn ? 0.3 + Math.sin((k - LOCK.from) * 14) * 0.05 : 0.08; glint.scale.set(s, s, 1);
            knob.rotation.z = Math.sin(S.clock * (inn ? 5 : 22)) * (inn ? 0.12 : 0.3);
            if (!me.acting) me.act("fiddle", 1.2);
            H.prompt(`${glyph("interact")} ${inn ? W.now : W.feel}`);
            if (P && (P.interact || P.confirm) && S.cool <= 0) {
                S.cool = LOCK.cool;
                if (inn) { S.set++; S.clock = 0; tone(1300 + S.set * 160, 0.05, "triangle", 0.09); rumble(0.15, 0.3, 60, true); if (S.set >= pins) { tone(1900, 0.09, "sine", 0.08); L.end("open"); return false; } }
                else { S.rattles++; noise(0.16, 0.14, 1100); rumble(0.5, 0.4, 140, true); me.act("flinch", 0.35); if (o.onRattle) o.onRattle(S.rattles, L); }
            }
            return !S.res;
        },
        camera(dt) {
            const cam = ctx.camera, port = cam.aspect < 1, i = port ? 1 : 0;
            if (!S.shot || S.port !== port) S.shot = pick(o, hand, head, y0, i), S.port = port;
            ctx.cam.cinematic(S.shot.from, S.shot.look, dt, 6, LOCK.fov[i], { see: head });
            return true;
        },
    };
    return L;
}
const SAY = { who: ["Who's THERE?", "Hello? Is somebody playing with the door?"], opts: ["Meow.", "Delivery!", "↩️ Step away"],
    yes: ["…That cat again. Go home, Pickles.", "Leave it on the step, thank you!"], no: ["We don't have a cat. Cats don't use hairpins.", "At this hour? I can see you, young lady."], dayNo: "A delivery of WHAT? I can see you, young lady." };
/** Two rattles: somebody asks. A cat is believed more often than not; a delivery only by day. `force` (tests). → carry on? */
export async function voice(who, { night = false, force = null } = {}) {
    tone(150, 0.1, "sine", 0.12); tone(140, 0.1, "sine", 0.12, 0, 0.2);
    const i = await choose(who, SAY.who[Math.random() < 0.5 ? 0 : 1], SAY.opts, { emoji: "🚪" });
    if (i !== 0 && i !== 1) return false;
    const ok = force != null ? force : Math.random() < (i === 0 ? 0.6 : night ? 0.2 : 0.65);
    await say(who, ok ? SAY.yes[i] : i === 1 && !night ? SAY.dayNo : SAY.no[i], { emoji: "🚪" });
    return ok;
}

/** Beside the door, a little out: the bearing from which nothing stands before her face or her hand. */
export function pick(o, hand, head, y0, i, angles = LOCK.angles, D = LOCK.dist[i], skip = [], ups = [1.55]) {
    const look = hand.clone().lerp(head, 0.55); look.y = y0 + (i ? 1.0 : 1.18);
    const me = ctx.foot && ctx.foot.obj, solids = solidNear(new THREE.Vector3(o.x, y0 + 1, o.z), D + 2.5, [me, ...skip]), d = new THREE.Vector3(), c = ctx.camera.position;
    let best = null;
    // (`skip`: people she's with, not walls: but a lens in somebody's back, or looking through him at her, costs)
    const between = f => skip.reduce((q, m) => { const x = m.position.x, z = m.position.z, hx = head.x - f.x, hz = head.z - f.z, L2 = hx * hx + hz * hz, t = Math.max(0, Math.min(1, ((x - f.x) * hx + (z - f.z) * hz) / L2)); return q + (Math.hypot(x - f.x, z - f.z) < 1.5 ? 6 : t < 0.85 && Math.hypot(x - f.x - hx * t, z - f.z - hz * t) < 0.5 ? 3 : 0); }, 0);
    ups.forEach((up, m) => angles.forEach((deg, n) => {
        const a = deg * Math.PI / 180, dx = o.nx * Math.cos(a) - o.nz * Math.sin(a), dz = o.nz * Math.cos(a) + o.nx * Math.sin(a), from = new THREE.Vector3(look.x + dx * D, y0 + up, look.z + dz * D);
        let lim = D; for (const p of [head, hand, look]) { d.subVectors(from, p); const l = d.length(); d.divideScalar(l); const r = rayLim(solids, p, d, l); if (r < l - 0.05) lim = Math.min(lim, r * D / l); }
        // (the street's own walls — trees, benches, a parked van — pull ctx.cam.cinematic's lens in: ask them too)
        try { const c2 = ctx.cam.clear(look, from), l2 = look.distanceTo(from); if (c2 < l2 - 0.05) lim = Math.min(lim, c2); } catch (e) { /* */ }
        const at = from.clone().sub(look).setLength(Math.max(1.2, Math.min(D, lim - 0.15))).add(look);
        const cost = (lim >= D - 0.05 ? 0 : 20 - lim * 4) + n * 0.12 + m * 0.8 + between(at) + Math.hypot(from.x - c.x, from.z - c.z) * 0.05;
        if (!best || cost < best.cost) best = { cost, from: at, look, deg, lim };
    }));
    return best;
}
export const lockDebug = { get cur() { return cur; } };
