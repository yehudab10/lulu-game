// features/missing/townboard.js — 📌 THE TOWN'S ONE BIG BOARD (on ctx.hands, features/hands: friends and strangers, one alone can always finish). On the days the avenue is at its loudest (step 4 and 5) it stands
// on the south sidewalk with everything anybody ever suspected pinned on it: a couch, a sandwich, a curtain, an elevator. THINGS only: never a face, never a name (DARK.md). Whoever is there holds a pin and passes the
// red string on; when it's all pulled tight it has drawn an elevator. Naturally. Whoever really helped finds one true thing stuck behind it (quiet.js's clues). A turn is a day: "missing:board:<the world's day>".
// Without ctx.hands there is no board, and nothing else needs it. No coins.
import * as THREE from "three";
import { on, hook } from "../../core/ctx.js";
import { Kit, disposeObj } from "../decor/props.js";
import { TB } from "./data.js";
import { ctx, emit, saveSoon, R, S, fill, note, oops, out, inTown, me, dist, at, bubble, town, who, wday } from "./state.js";

export const U = { h: null, day: null, o: null, tex: null, segs: [], ball: null, late: false, err: "" };
const loud = () => out() && inTown() && town() >= 4 && !!(ctx.hands && ctx.hands.on), done = () => S.board === wday();
/** Where the string goes (metres on the board, from its middle): an elevator, and the arrow that says it goes up. */
const PATH = [[-0.62, -0.62], [-0.62, 0.62], [0.62, 0.62], [0.62, -0.62], [-0.62, -0.62], [0, -0.62], [0, 0.62], [0.95, 0.62], [1.12, 0.1], [1.25, 0.42], [1.38, 0.1], [1.12, 0.1]], Y0 = 1.42, FACE = -0.05;
const LEN = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])), ALL = LEN.reduce((a, b) => a + b, 0);
function paint() {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d"), T = (t, x, y, s, col = "#3E2723", w = 800) => { g.fillStyle = col; g.font = `${w} ${s}px Fredoka, Arial`; g.textAlign = "center"; g.fillText(t, x, y); }; g.fillStyle = "#D2A56D"; g.fillRect(0, 0, 1024, 512); g.fillStyle = "#BE9058"; for (let i = 0; i < 260; i++) g.fillRect((i * 197) % 1024, (i * 131) % 512, 3, 3);
    TB.cards.forEach(([t, col, x, y, r], i) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(-74, -50, 154, 108); g.fillStyle = "#FFFDF4"; g.fillRect(-78, -54, 154, 108); g.fillStyle = col; const D = [() => { g.fillRect(-46, -20, 92, 32); g.fillRect(-56, -34, 16, 50); g.fillRect(40, -34, 16, 50); }, () => { g.beginPath(); g.moveTo(-44, 14); g.lineTo(0, -38); g.lineTo(44, 14); g.fill(); }, () => { for (let k = 0; k < 6; k++) g.fillRect(-46 + k * 16, -40, 10, 56); }, () => { g.beginPath(); g.ellipse(0, -10, 44, 17, -0.3, 0, 7); g.fill(); }, () => g.fillRect(-46, -26, 92, 38), () => { g.beginPath(); g.arc(0, -12, 24, 0, 7); g.fill(); }]; D[i % 6](); T(t, 0, 42, 20); g.restore(); });
    g.fillStyle = "#FFF176"; g.fillRect(430, 14, 164, 52); T("WHERE?", 512, 54, 40, "#5D4037"); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function build() {
    const k = new Kit(), wood = "#7A5230"; k.box(3.3, 0.09, 0.09, wood, 0, Y0 + 0.86, 0); k.box(3.3, 0.09, 0.09, wood, 0, Y0 - 0.86, 0); for (const x of [-1.62, 1.62]) { k.box(0.09, 1.8, 0.09, wood, x, Y0, 0); k.box(0.08, Y0 - 0.86, 0.08, wood, x, (Y0 - 0.86) / 2, 0); k.box(0.08, 0.06, 0.8, wood, x, 0.05, 0); for (const z of [-0.36, 0.36]) k.ball(0.06, "#37474F", x, 0.05, z); } k.box(3.2, 1.7, 0.04, "#B98850", 0, Y0, 0.01);
    for (const [x, y] of PATH) k.ball(0.035, "#FDD835", x, Y0 + y, FACE - 0.03); const G = new THREE.Group(); G.name = "Missing_townboard"; G.add(k.build("Missing_townboard_wood")); U.tex = paint(); const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.18, 1.62), new THREE.MeshStandardMaterial({ map: U.tex, roughness: 0.9 })); pl.position.set(0, Y0, FACE + 0.035); pl.rotation.y = Math.PI; G.add(pl);
    const red = new THREE.MeshStandardMaterial({ color: "#C62828", roughness: 0.7 }), geo = new THREE.BoxGeometry(1, 0.028, 0.02); U.segs = LEN.map((_, i) => { const m = new THREE.Mesh(geo, red); m.visible = false; const a = PATH[i], b = PATH[i + 1]; m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); G.add(m); return m; }); U.ball = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), red); G.add(U.ball); U.free = () => { geo.dispose(); red.dispose(); U.ball.geometry.dispose(); pl.geometry.dispose(); pl.material.dispose(); U.tex.dispose(); };
    const w = at(TB.at); G.position.set(w.x, 0.03, w.z); G.rotation.y = w.h; ctx.scene.add(G); U.o = G; string(done() ? 1 : 0);
}
/** The string, p of the way along. */
function string(p) { let left = p * ALL; U.segs.forEach((m, i) => { const l = Math.max(0, Math.min(LEN[i], left)), a = PATH[i], b = PATH[i + 1], q = l / LEN[i]; left -= l; m.visible = l > 0.01; if (!m.visible) return; m.scale.x = l; m.position.set(a[0] + (b[0] - a[0]) * q / 2, Y0 + a[1] + (b[1] - a[1]) * q / 2, FACE - 0.03); if (q < 1 || left <= 0) U.ball.position.set(a[0] + (b[0] - a[0]) * q, Y0 + a[1] + (b[1] - a[1]) * q, FACE - 0.07); }); U.ball.visible = p < 1; }
export function clear() { if (U.h) U.h.close(); U.h = null; U.day = null; if (U.o) { U.o.removeFromParent(); const k = U.o.children[0]; if (k) disposeObj(k); U.free(); U.o = null; U.segs = []; } }
function open() {
    const w = at(TB.at), day = wday(); U.day = day; build(); if (done()) return;
    U.h = ctx.hands.open({ id: "missing:board:" + day, kind: "chain", need: 40, label: TB.label, word: TB.word, how: TB.how, at: { x: w.x, z: w.z, h: w.h }, grips: [-1.2, -0.4, 0.4, 1.2].map(x => ({ x, z: -0.72, h: 0, high: 1.35 })), can: () => out() && !ctx.dialogOpen,
        draw(s) { if (U.o) string(s.over ? 1 : s.p); }, done(r) { try { finish(r, day); } catch (e) { U.err = String((e && e.stack) || e).slice(0, 300); oops("board", e); } } });
}
function finish(r, day) {
    S.board = day; const f = who(); let k = ""; if (r.mine && !r.late) { k = ["mail", "order", "spot", "kalman"].find(x => R.theCase(S, f) && !S.truth.have.includes(x)) || ""; if (k) R.learn(S, k, f); R.calm(S, "", 1); S.news = { how: "board", of: { name: f.name, lady: f.lady, t: f.t }, d: S.day }; }
    saveSoon(); note("board", { mine: !!r.mine, late: !!r.late, n: r.n, k }); emit("missing:board", { mine: !!r.mine, n: r.n }); if (r.late || !me()) return; bubble(ctx.foot.obj, fill(r.mine ? (k ? TB.found : TB.drawn) : TB.saw, f), 6, true);
}
let t0 = 0;
hook("tick", dt => { if (ctx.paused || (t0 -= dt || 0.016) > 0) return; t0 = 0.5; try { const m = me() && loud() ? me() : null, d = m ? dist(m, at(TB.at)) : 1e9; if (U.o && (d > 74 || U.day !== wday())) { if (!(U.h && U.h.mine)) clear(); } else if (!U.o && d < 60) open(); } catch (e) { U.err = U.err || String((e && e.stack) || e).slice(0, 300); oops("board", e); } });
on("town:leave", clear); on("title", clear);
on("boot", () => { Object.assign(ctx.missing.debug, { U, board: { clear, string, PATH } }); });
