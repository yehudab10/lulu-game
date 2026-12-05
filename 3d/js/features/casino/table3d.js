// features/casino/table3d.js — 🃏🎲 THE TABLES IN 3D (golden rule 12 + the coordinator's "immersion over cards"): the
// camera over the felt, real drawn cards dealt from the shoe and turned over, real dice thrown down the table that tumble
// and land on what was rolled, a chip stack on her spot; the controls are the same slim strip at the bottom as the slot
// machines (slots.js › `#screenCard.cz-strip`). Everything here is made when she sits down and taken away when she gets up:
// ≤ 12 card planes, 2 dice, 1 chip stack (a few draw calls, only while she plays).
import * as THREE from "three";
import { drawCard, drawDieFace } from "./art.js";

const V3 = new THREE.Vector3(), CL = new THREE.Vector3();
/** The camera over a table at (x, z): above her seat, looking down onto the felt. */
export function tableCam(rt, at, dt, snap, o = {}) {
    const cam = rt.set.camera;
    // (framed for a phone either way: the dealer's whole head, the cards / dice / wheel and her chips in shot)
    const up = window.innerHeight > window.innerWidth;
    if (up) {
        // (ci/artpass2) an upright phone: the table's width decides the distance (o.hw = the half-width that must stay in
        //  shot), seen from high and steep so the felt fills the middle of the tall screen instead of a thin band far away
        const f = cam.fov * Math.PI / 180, a = Math.max(0.3, window.innerWidth / Math.max(1, window.innerHeight));
        const dist = (o.hw || 1.1) / Math.tan(Math.atan(Math.tan(f / 2) * a)), p = o.upPitch || 0.95;
        CL.set(at.x + (o.dx || 0), 0.95, at.z + (o.lookZ != null ? o.lookZ : -0.35) - 0.45);
        V3.set(CL.x, CL.y + Math.sin(p) * dist, CL.z + Math.cos(p) * dist);
        CL.y += 0.12;
    } else {
        V3.set(at.x + (o.dx || 0), (o.y || 2.05) + 0.12, at.z + (o.back || 1.5) + 0.25); CL.set(at.x, (o.lookY || 1.0) + 0.16, at.z + (o.lookZ != null ? o.lookZ : -0.35));
    }
    // (never through the ceiling or out past the room's walls — the Hold'em table by the front wall showed a black screen)
    const ceil = (rt.def && rt.def.ceil) || 3.9, B = rt.bounds;
    if (V3.y > ceil - 0.3) V3.y = ceil - 0.3;
    if (B) { V3.x = Math.max(B.x0, Math.min(B.x1, V3.x)); V3.z = Math.max(B.z0, Math.min(B.z1 - 0.1, V3.z)); }
    const k = snap ? 1 : 1 - Math.exp(-dt * 4);
    cam.position.lerp(V3, k); rt.camLook.lerp(CL, k); cam.lookAt(rt.camLook);
}

// ── cards ──
const CARD_W = 0.26, CARD_H = 0.377, FELT_Y = 0.918;
/** A card on the table: deal(card | null, to {x, z}, from {x, z}) flies it in and turns it face up. */
export function cardKit(rt) {
    const geo = rt.own(new THREE.PlaneGeometry(CARD_W, CARD_H));
    const back = document.createElement("canvas"); back.width = 128; back.height = 186; drawCard(back.getContext("2d"), 128, 186, null);
    const backTex = rt.own(new THREE.CanvasTexture(back)); backTex.colorSpace = THREE.SRGBColorSpace;
    const backMat = rt.own(new THREE.MeshBasicMaterial({ map: backTex, toneMapped: false }));
    const list = [];
    const api = {
        list,
        deal(c, to, from, delay = 0) {
            const cv = document.createElement("canvas"); cv.width = 128; cv.height = 186; drawCard(cv.getContext("2d"), 128, 186, c);
            const tex = rt.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
            const face = rt.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
            // (two planes back to back: the face up top, the back underneath — it flips over as it lands)
            const g = new THREE.Group();
            const f = new THREE.Mesh(geo, face); f.rotation.x = -Math.PI / 2; g.add(f);
            const b = new THREE.Mesh(geo, backMat); b.rotation.x = Math.PI / 2; b.position.y = -0.001; g.add(b);
            g.position.set(from.x, FELT_Y + 0.1, from.z); g.rotation.z = Math.PI;      // (starts face down)
            rt.add(g);
            const e = { g, c, from, to, t: -delay, dur: 0.38, up: !!c };
            list.push(e);
            return e;
        },
        /** One frame: cards slide to their spot and turn over. → true while something moves. */
        tick(dt) {
            let moving = false;
            for (const e of list) {
                if (e.t >= e.dur) continue;
                e.t += dt; moving = true;
                const u = Math.max(0, Math.min(1, e.t / e.dur)), s = 1 - Math.pow(1 - u, 3);
                e.g.position.set(e.from.x + (e.to.x - e.from.x) * s, FELT_Y + 0.004 + Math.sin(u * Math.PI) * 0.12, e.from.z + (e.to.z - e.from.z) * s);
                e.g.rotation.z = e.up ? Math.PI * (1 - Math.min(1, u * 1.3)) : Math.PI;
                e.g.rotation.y = (1 - s) * 0.6;
            }
            return moving;
        },
        /** Turn a face-down card over where it lies (the dealer shows her hand). */
        turnUp(e, c) {
            const cv = document.createElement("canvas"); cv.width = 128; cv.height = 186; drawCard(cv.getContext("2d"), 128, 186, c);
            const tex = rt.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
            e.g.children[0].material = rt.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
            e.c = c; e.up = true; e.from = { x: e.to.x, z: e.to.z }; e.t = 0;
        },
        clear() { for (const e of list) e.g.removeFromParent(); list.length = 0; },
    };
    return api;
}

// ── chips: one stack on her betting spot ──
export function chipKit(rt, at, feltY = FELT_Y) {
    const mesh = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 20)), rt.own(new THREE.MeshStandardMaterial({ color: "#C62828", roughness: 0.5 })));
    const stack = new THREE.InstancedMesh(mesh.geometry, mesh.material, 12);
    stack.name = "casino_chips"; rt.add(stack);
    const M = new THREE.Matrix4(), C = new THREE.Color(), cols = ["#C62828", "#1565C0", "#2E7D32", "#212121", "#6A1B9A", "#F9A825"];
    return {
        stack,
        /** Show a stack for `bet` coins (one chip per step of the ladder, up to 12). */
        set(bet, i0 = 0) {
            const n = bet <= 0 ? 0 : Math.min(12, Math.max(1, Math.round(Math.log2(bet + 1) * 1.6)));
            for (let i = 0; i < 12; i++) {
                if (i < n) M.makeTranslation(at.x + (i % 2 ? 0.004 : -0.004), feltY + 0.007 + i * 0.012, at.z); else M.makeScale(0, 0, 0);
                stack.setMatrixAt(i, M); stack.setColorAt(i, C.set(cols[(i + i0) % cols.length]));
            }
            stack.count = 12; stack.instanceMatrix.needsUpdate = true; if (stack.instanceColor) stack.instanceColor.needsUpdate = true;
        },
        drop() { stack.removeFromParent(); },
    };
}

// ── dice ──
// the faces on a BoxGeometry's materials, in its order (+x, −x, +y, −y, +z, −z): 3, 4, 1, 6, 2, 5 (opposite sides add to 7)
const FACES = [3, 4, 1, 6, 2, 5];
/** The rotation that brings face n to the top. */
const UP = { 1: [0, 0, 0], 6: [Math.PI, 0, 0], 2: [-Math.PI / 2, 0, 0], 5: [Math.PI / 2, 0, 0], 3: [0, 0, Math.PI / 2], 4: [0, 0, -Math.PI / 2] };
export function diceKit(rt, feltY = FELT_Y) {
    const S = 0.11;
    const mats = FACES.map(n => {
        const cv = document.createElement("canvas"); cv.width = cv.height = 64; drawDieFace(cv.getContext("2d"), 64, n);
        const t = rt.own(new THREE.CanvasTexture(cv)); t.colorSpace = THREE.SRGBColorSpace;
        return rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 }));
    });
    const geo = rt.own(new THREE.BoxGeometry(S, S, S));
    const dice = [0, 1].map(() => { const m = new THREE.Mesh(geo, mats); m.castShadow = true; m.visible = false; rt.add(m); return m; });
    const qF = new THREE.Quaternion(), qY = new THREE.Quaternion(), E = new THREE.Euler(), Y = new THREE.Vector3(0, 1, 0);
    const T = { on: false, t: 0, dur: 0.95, from: null, to: [], end: [], spin: [] };
    return {
        dice,
        /** Throw both dice from `from` toward the far rail so they land showing a and b. */
        throw(a, b, from, farZ) {
            T.on = true; T.t = 0; T.from = from;
            T.to = [{ x: from.x - 0.18 + Math.random() * 0.12, z: farZ + Math.random() * 0.15 }, { x: from.x + 0.08 + Math.random() * 0.12, z: farZ + 0.05 + Math.random() * 0.15 }];
            T.end = [a, b].map(n => { qF.setFromEuler(E.set(...UP[n])); qY.setFromAxisAngle(Y, Math.random() * Math.PI * 2); return qY.clone().multiply(qF); });
            T.spin = [0, 1].map(() => new THREE.Vector3(8 + Math.random() * 6, 3 + Math.random() * 4, 6 + Math.random() * 6));
            dice.forEach(d => { d.visible = true; });
        },
        /** One frame. → true while they're in the air. */
        tick(dt) {
            if (!T.on) return false;
            T.t += dt;
            const u = Math.min(1, T.t / T.dur);
            dice.forEach((d, i) => {
                const to = T.to[i], s = 1 - Math.pow(1 - u, 2);
                d.position.set(T.from.x + (to.x - T.from.x) * s, feltY + S / 2 + Math.abs(Math.sin(u * Math.PI * 2.2)) * 0.22 * (1 - u), T.from.z + (to.z - T.from.z) * s);
                if (u < 0.8) d.rotation.set(T.t * T.spin[i].x, T.t * T.spin[i].y, T.t * T.spin[i].z);
                else d.quaternion.slerp(T.end[i], Math.min(1, (u - 0.8) / 0.2 + 0.25));
            });
            if (u >= 1) { T.on = false; dice.forEach((d, i) => d.quaternion.copy(T.end[i])); }
            return T.on;
        },
        get flying() { return T.on; },
        drop() { dice.forEach(d => d.removeFromParent()); },
    };
}
export { FELT_Y };

// ── a hand's total: a round chip-style badge lying on the felt beside the hand ──
export function badgeKit(rt, feltY = FELT_Y) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 128;
    const g = cv.getContext("2d");
    const tex = rt.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(rt.own(new THREE.CircleGeometry(0.075, 28)), rt.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true })));
    m.rotation.x = -Math.PI / 2; m.visible = false; rt.add(m);
    let shown = null;
    return {
        mesh: m,
        set(n, x, z, tone = "#2B1B2E") {
            m.position.set(x, feltY + 0.006, z);
            if (n == null) { m.visible = false; shown = null; return; }
            m.visible = true;
            const key = n + tone; if (key === shown) return; shown = key;
            g.clearRect(0, 0, 128, 128);
            g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fillStyle = tone; g.fill();
            g.lineWidth = 8; g.setLineDash([14, 10]); g.strokeStyle = "#FFFFFF"; g.stroke(); g.setLineDash([]);
            g.fillStyle = "#FFFFFF"; g.font = `900 ${String(n).length > 2 ? 44 : 60}px Fredoka, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), 64, 68);
            tex.needsUpdate = true;
        },
        drop() { m.removeFromParent(); },
    };
}
/** Slide a chip stack from where it is to (x, z) over `dur` s (the dealer rakes / pays / she pushes the bet out). */
export function slideStack(stack, from, to, t, dur = 0.45) {
    const u = Math.min(1, t / dur), e = 1 - Math.pow(1 - u, 3);
    stack.position.set((to.x - from.x) * e, 0, (to.z - from.z) * e);
    return u >= 1;
}
