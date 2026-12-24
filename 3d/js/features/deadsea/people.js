// features/deadsea/people.js — 🥴 the four who float here every day (ci/il-sea): real bodies on the same physics, tied to their own
// piece of sea by habit; a chapter a day each, and Mrs. Bluma's crossword, one clue a day. Nothing here pays coins.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { freeSkeleton } from "../lulu/person.js";
import { say as dsay, choose } from "../../core/dialog.js";
import { tone } from "../interiors/fx.js";
import { FLOATERS, CLUES, CLUE } from "./data.js";
import { S, addPiece, pick, today, shut } from "./index.js";
import { toWorld } from "./layout.js";
import * as PH from "./physics.js";
import { lay } from "./pose.js";
import { rip } from "./water.js";

const L = { list: [], busy: false };
export const floaters = () => L.list;
export function nearFloater(x, z, r) { let b = null, bd = r; for (const f of L.list) { const d = Math.hypot(f.B.x - x, f.B.z - z); if (d < bd) { bd = d; b = f; } } return b; }
export const speak = (f, text, sec = 3) => { if (ctx.foot.say) ctx.foot.say(f.p.obj, text, sec); };
export function bumpLine(f) { if (f.sayT > 0) return; f.sayT = 5; speak(f, f.def.bump[f.n++ % f.def.bump.length], 2.6); f.B.vr += 1.2; }
/** Her line for today: a chapter each day she comes, then round again. */
function chapter(f) { const m = S.met[f.def.id] || (S.met[f.def.id] = { n: 0, day: "" }), d = today(); if (m.day !== d) { m.day = d; m.n++; saveSoon(); } return f.def.day[(m.n - 1) % f.def.day.length]; }
export async function talkTo(f) {
    if (L.busy) return; L.busy = true;
    try {
        const o = { emoji: "🧂", color: "#00838F", person: f.p };
        if (f.def.id !== "bluma" || S.clue >= CLUES.length) { await dsay(f.def.name, f.def.id === "bluma" && Math.random() < 0.5 ? CLUE.all : chapter(f), o); return; }
        const c = CLUES[S.clue], i = await choose(f.def.name, chapter(f), [CLUE.ask, CLUE.talk], o);
        if (i !== 0) return;
        if (S.clueDay === today()) { await dsay(f.def.name, CLUE.done, o); return; }
        const a = await choose(f.def.name, c.q, c.o, o); if (a < 0) return;
        S.clueDay = today();
        if (a === c.a) { S.clue++; tone(880, 0.12, "sine", 0.06, 1320); }
        saveSoon(); emit("deadsea:clue", { ok: a === c.a, n: S.clue });
        await dsay(f.def.name, a === c.a ? c.ok : c.no, o);
        if (S.clue >= CLUES.length && a === c.a) {
            let ok = false; try { const s = ctx.purpose && ctx.purpose.suitcase; ok = !!(s && s.add && (s.add("il_mud") || {}).ok); } catch (e) { /* full */ }
            if (ok) await dsay(f.def.name, CLUE.prize, o);
        }
    } finally { L.busy = false; }
}
let tex = null;
/** A newspaper, held open: two pages bent at the fold, print on both sides. */
export function paperMesh(own) {
    if (!tex) {
        const c = document.createElement("canvas"); c.width = 256; c.height = 160; const g = c.getContext("2d"); g.fillStyle = "#F4EFE2"; g.fillRect(0, 0, 256, 160); g.fillStyle = "#2B2620"; g.font = "900 20px Georgia, serif"; g.textAlign = "center"; g.fillText("THE DAILY SCHVITZ", 128, 20); g.fillRect(8, 26, 240, 2);
        for (let k = 0; k < 6; k++) { const x = 10 + k * 40; g.fillStyle = "#3a342c"; g.fillRect(x, 32, 34, 5); g.fillStyle = "rgba(60,54,46,.55)"; for (let y = 42; y < 154; y += 4) if (!((k === 1 || k === 4) && y < 88)) g.fillRect(x, y, 30 + (y * 7 + k) % 5, 1.6); }
        g.fillStyle = "#8FB9C4"; g.fillRect(50, 42, 34, 40); g.fillStyle = "#C9A27A"; g.fillRect(170, 42, 34, 40); g.fillStyle = "#fff"; g.fillRect(58, 60, 18, 5);
        tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    }
    const g = new THREE.PlaneGeometry(0.72, 0.46, 6, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * 0.36 - 0.02);
    g.rotateY(Math.PI); g.rotateX(0.25); g.computeVertexNormals(); const m = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.95 }); own.push(g, m);
    const mesh = new THREE.Mesh(g, m); mesh.name = "DeadSea_paper"; return mesh;
}
export function register() {
    addPiece("floaters", () => {
        const own = []; L.list = [];
        if (shut()) return {};
        for (const def of FLOATERS) {
            let p = null; try { p = spawnPerson(def.key, { colors: def.colors }); } catch (e) { continue; } if (!p) continue;
            p.idleOn = false; p.obj.traverse(o => { if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; } });
            const B = PH.make(def.at[0], def.at[1], (def.at[0] * 7) % 6); B.tilt = 1.2; B.t = def.at[0];
            if (def.hat) { const g = new THREE.CylinderGeometry(0.13, 0.15, 0.14, 12), b = new THREE.CylinderGeometry(0.27, 0.27, 0.025, 16), m = new THREE.MeshStandardMaterial({ color: def.hat, roughness: 0.9 }); own.push(g, b, m); for (const [q, y] of [[g, 1.76], [b, 1.69]]) { const h = new THREE.Mesh(q, m); h.position.set(0, y, 0); p.obj.add(h); } }
            if (def.paper) { const m = paperMesh(own); m.position.set(0, 1.19, 0.47); p.obj.add(m); }
            ctx.scene.add(p.obj); L.list.push({ def, p, B, home: def.at, n: 0, sayT: 0, ripT: 2 });
        }
        return { tick(dt, t, her) {
            for (let i = 0; i < L.list.length; i++) {
                const f = L.list[i], B = f.B; f.sayT -= dt;
                const dx = f.home[0] + Math.sin(t * 0.07 + i * 2) * 3 - B.x, dz = f.home[1] + Math.cos(t * 0.05 + i) * 2 - B.z; B.vx += dx * 0.02 * dt; B.vz += dz * 0.02 * dt; B.vh += Math.sin(t * 0.11 + i * 1.7) * 0.02 * dt;
                PH.step(B, dt); B.vx *= 1 - 0.05 * dt;
                for (let k = i + 1; k < L.list.length; k++) PH.bump(B, L.list[k].B, 1.2);
                const w = toWorld(B.x, B.z); if (her && Math.hypot(her.x - B.x, her.z - B.z) > 90) { f.p.obj.visible = false; continue; } f.p.obj.visible = true;
                f.p.update(dt, { walk: 0, idle: false }); lay(f.p, w.x, w.z, B, { read: f.def.paper ? 1 : 0, t: B.t });
                if ((f.ripT -= dt * (0.3 + Math.hypot(B.vx, B.vz) * 2)) < 0) { f.ripT = 1.6; if (her && Math.hypot(her.x - B.x, her.z - B.z) < 22) rip(w.x, w.z, 0.35); }
            }
        }, dispose() { for (const f of L.list) { f.p.obj.removeFromParent(); try { freeSkeleton(f.p.obj); } catch (e) { /* */ } } L.list = []; for (const o of own) o.dispose(); } };
    });
}
export const peopleDebug = { L, chapter };
void pick;
