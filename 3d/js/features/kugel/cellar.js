// features/kugel/cellar.js — 🧽 THE BASEMENT: what's in the kugel is upstairs, and it's potatoes. Down here is everybody who couldn't pay: a sink as long as a bus, hammocks made of dish towels, a union
// and a newsletter. The door is a PULL. She can pay for one, wash for one (wash.js), keep quiet, or leave with the truth in her mouth.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { models } from "../../models.js";
import { defineInterior, sliced } from "../interiors/engine.js";
import { tone, noise } from "../interiors/fx.js";
import { Film } from "../interiors/filmcam.js";
import { Bag, Sheet, words, TAU } from "../bunker/kit.js";
import { put, shell } from "../bunker/walls.js";
import { board } from "../works/parts.js";
import { CELLAR, CREW, L, HER, ZIL, FR } from "./data.js";
import { S, R, pick, fmt, fill, spend, did, seen, wallet, saveSoon } from "./state.js";
import { walk } from "./room.js";
import { wash } from "./wash.js";
import * as Fr from "./friends.js";
import * as Lift from "./lift.js";

export const W = 4.6, D = 4.5, H = 2.75, SINK = { x0: -3.9, x1: 2.7, z: -D + 0.42 };
const P2 = Math.PI / 2, WHITE = "#EFEAE0";
models.kugel_cellarkit = (() => { const g = new THREE.Group(); g.name = "KugelCellarKit"; for (const [n, z] of [["Spot_door", D - 0.45], ["Spot_lulu", D - 1.0]]) { const o = new THREE.Object3D(); o.name = n; o.position.set(0, 0, z); o.rotation.y = Math.PI; g.add(o); } return g; })();
/** Where everybody is: at the sink, at a crate, in the middle of an argument. Nobody stands like anybody else. (GUESTS: whoever ctx.gone sends) */
const AT = { bluma: { x: -0.5, z: -1.55, ry: -2.5 }, vogel: { x: -2.25, z: -3.2, ry: Math.PI + 0.2 }, krepl: { x: 2.35, z: -1.35, ry: 2.3 }, pinkas: { x: 1.75, z: -2.75, ry: -1.9 }, zlatkin: { x: -3.35, z: -2.75, ry: 2.2 }, zlatkin2: { x: -3.75, z: -1.75, ry: 0.5 }, hersh: { x: -0.15, z: -3.2, ry: Math.PI, y: 0.3 } }, GUESTS = [[3.95, -0.55, -2.4, "dots"], [-2.6, 2.3, 1.2, "ducks"], [1.6, 2.6, Math.PI, "frill"]];
/** People who vanished somewhere else and turned up here (features/gone, if it's there). */
export function goneHere() { try { const G = ctx.gone; if (!G || !G.at) return []; return (G.at("kugel-basement") || []).slice(0, 3); } catch (e) { return []; } }

function tex(rt, w, h, draw, rx, ry) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; }
const brick = (g, w, h) => { g.fillStyle = "#6B5346"; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { g.fillStyle = ["#A5745A", "#97684F", "#AE7F63", "#8E5F49"][(i * 3 + j * 5 + 8) % 4]; g.fillRect((i + (j % 2) / 2) * w / 4 + 2, j * h / 8 + 2, w / 4 - 4, h / 8 - 4); } };
const stone = (g, w, h) => { g.fillStyle = "#6F6A62"; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i * 3 + j) % 4 ? "#8B857A" : "#7F786D"; g.fillRect(i * w / 4 + 2, j * h / 4 + 2, w / 4 - 4, h / 4 - 4); } };
const paperBg = (g, w, h, c = "#F4EBD3") => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
/** Plates, stacked: clean ones lean, dirty ones don't care. */
function plates(b, x, y, z, n, dirty) { for (let i = 0; i < n; i++) { const o = Math.sin(i * 2.3 + x) * 0.02; b.cyl(0.155, 0.1, 0.022, dirty && i % 2 ? "#DCC79A" : "#F7F5EE", x + o, y + i * 0.026, z + Math.cos(i * 1.7) * 0.015, {}, 14); } }

function* build(rt) {
    if (ctx.G) ctx.G.hint = null; rt.cols.length = 0; const X = rt.data, sheet = X.sheet = new Sheet(1024, 1024); X.help = Fr.helping(); X.first = !S.down && !X.help; X.film = new Film(rt, { ceil: H - 0.12, pad: 0.05 }); X.crew = {};
    const plane = (w, h, x, y, z, ry, t, rx = 0) => { const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }))); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, "YXZ"); return shell(rt, m, "KugelCellarWall"); };
    plane(W * 2, D * 2, 0, 0, 0, 0, tex(rt, 256, 256, stone, 4, 4), -P2); plane(W * 2, H, 0, H / 2, -D, 0, tex(rt, 256, 256, brick, 5, 2)); for (const s of [-1, 1]) plane(D * 2, H, s * W, H / 2, 0, -s * P2, tex(rt, 256, 256, brick, 5, 2));
    const f = new Bag(); f.box(W * 2, 0.1, D * 2, "#4A3A30", 0, H + 0.03, 0); for (let i = 0; i < 5; i++) f.box(0.16, 0.18, D * 2, "#5B4636", -3.6 + i * 1.8, H - 0.08, 0); f.cyl(0.05, 0.05, D * 2, "#6E7F78", W - 0.2, H - 0.3, 0, { rx: P2 }, 8);
    // the stairs she came by, and the door at the top that is a PULL
    for (let i = 0; i < 5; i++) f.box(1.5, 0.2, 0.32, "#6B4A34", 0, 0.1 + i * 0.2, D - 0.12 + i * 0.3); for (const s of [-1, 1]) { f.box(W - 0.8, 0.5, 0.14, "#8E5F49", s * (W + 0.8) / 2, 0.25, D); f.box(0.07, 1.1, 0.07, "#4A3226", s * 0.78, 0.7, D - 0.1); } put(rt, f, "KugelCellarShell", "shell");
    yield "shell";
    // the sink: steel, long, never empty
    const k = new Bag(), mx = (SINK.x0 + SINK.x1) / 2, sw = SINK.x1 - SINK.x0; k.box(sw, 0.1, 0.74, "#9AA6A8", mx, 0.9, SINK.z); k.box(sw - 0.1, 0.62, 0.66, "#5C6668", mx, 0.56, SINK.z); for (let i = 0; i < 3; i++) { const x = SINK.x0 + 1.05 + i * 2.2; k.box(1.5, 0.03, 0.5, "#CFE8F2", x, 0.945, SINK.z + 0.03); for (let j = 0; j < 9; j++) k.ball(0.06 + (j % 3) * 0.025, "#FFFFFF", x - 0.6 + j * 0.15, 0.965, SINK.z + Math.sin(j * 2.1) * 0.15, { sy: 0.6 }, 7); k.cyl(0.025, 0.025, 0.34, "#C3CED0", x, 1.12, SINK.z - 0.3, {}, 8); k.beam([x, 1.28, SINK.z - 0.3], [x, 1.22, SINK.z - 0.06], 0.04, "#C3CED0"); } for (const [x, n, dy] of [[-3.72, 24, 1], [-3.1, 15, 0], [1.62, 28, 1], [2.52, 19, 0], [-3.42, 11, 1]]) plates(k, x, 0.96, SINK.z + 0.05, n, dy); put(rt, k, "KugelSink"); rt.cols.push({ id: "sink", x0: SINK.x0, x1: SINK.x1, z0: -D, z1: SINK.z + 0.42, on: true });
    // the little lift the dishes come down by
    const u = new Bag(); u.box(1.1, 1.5, 0.1, "#5B4636", 3.55, 1.45, -D + 0.05); u.box(0.9, 1.0, 0.06, "#17110E", 3.55, 1.45, -D + 0.12); u.box(0.9, 0.05, 0.36, "#8E6B45", 3.55, 0.98, -D + 0.24); u.cyl(0.02, 0.02, 1.0, "#C9B68C", 3.35, 1.5, -D + 0.2, {}, 6); put(rt, u, "KugelLift"); const up = new Bag(); plates(up, 0, 0, 0, 9, 1); plates(up, 0.26, 0, 0.04, 6, 1); X.lift = put(rt, up, "KugelLiftPlates", "other"); X.lift.position.set(3.45, 1.02, -D + 0.24); X.liftT = 0; Lift.build(rt);
    // hammocks, every which way: nine dish towels and a rope each, from a hook to a post to whatever was there. One by the pipe, one over the sink
    const TOWEL = ["#E4679A", "#F2C94C", "#5F8A9C", "#FBF4DE", "#7FA66A", "#D6483B", "#C9A06A", "#8E6BA8", "#FFFFFF"], hm = new Bag(), hang_ = (a, c, sag, k0) => { const n = 9, at_ = u => [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (c[2] - a[2]) * u], dx = c[0] - a[0], dz = c[2] - a[2], len = Math.hypot(dx, dz), ry = Math.atan2(dx, dz); hm.beam(a, at_(0.14), 0.025, "#D9CDB4"); hm.beam(at_(0.86), c, 0.025, "#D9CDB4"); for (let i = 0; i < n; i++) { const u = 0.14 + (i + 0.5) * 0.72 / n, p = at_(u), s0 = at_(u - 0.04), s1 = at_(u + 0.04), rx = -Math.atan2(s1[1] - s0[1], len * 0.08); hm.sub(k => { k.box(0.78, 0.03, len * 0.72 / n + 0.03, TOWEL[(i + k0) % 9], 0, 0, 0); for (const q of [-1, 1]) k.box(0.06, 0.12, len * 0.72 / n + 0.02, TOWEL[(i + k0) % 9], q * 0.39, 0.05, 0, { rz: q * -0.5 }); if ((i + k0) % 3 === 0) for (const q of [-0.18, 0.18]) k.box(0.05, 0.034, len * 0.72 / n + 0.03, "#FFF6E0", q, 0.001, 0); }, ...p, { ry, rx }); } };
    const post = (x, z) => { hm.cyl(0.05, 0.07, H, "#8A6242", x, H / 2, z, {}, 9); hm.torus(0.07, 0.02, "#D9CDB4", x, 1.4, z, { rx: P2 }, TAU, 12); rt.cols.push({ id: "post" + x, x0: x - 0.07, x1: x + 0.07, z0: z - 0.07, z1: z + 0.07, on: true }); }; post(2.95, 0.35); post(3.05, 3.05); post(-2.75, 3.95);
    hang_([W - 0.08, 1.75, 3.35], [2.95, 1.6, 0.35], 0.42, 0); hang_([W - 0.08, 1.2, 0.1], [3.05, 1.15, 3.05], 0.34, 4); hang_([-W + 0.08, 1.55, 1.75], [-2.75, 1.45, 3.95], 0.45, 2); hang_([2.75, 2.45, -D + 0.12], [W - 0.08, 2.35, -2.5], 0.3, 6); hm.box(0.44, 0.13, 0.3, "#FFFFFF", 3.55, 1.27, 1.5, { ry: 0.6 }); put(rt, hm, "KugelHammocks"); rt.cols.push({ id: "hammocks", x0: 3.1, x1: W, z0: 0.35, z1: 3.1, on: true }, { id: "hammock3", x0: -W, x1: -3.1, z0: 2.0, z1: 3.9, on: true });
    // crates, one of them for standing on
    const cb = new Bag(), crate = (x, z, h) => { cb.box(0.52, h, 0.42, "#B98B5A", x, h / 2, z); for (let k = 0; k < 2; k++) cb.box(0.54, 0.04, 0.44, "#8C6A42", x, h * (0.3 + k * 0.45), z); }; crate(AT.hersh.x, AT.hersh.z + 0.02, 0.3); crate(2.15, -2.35, 0.36); crate(-3.2, -0.6, 0.4); for (const [x, z] of [[2.15, -2.35], [-3.2, -0.6]]) rt.cols.push({ id: "crate" + x, x0: x - 0.26, x1: x + 0.26, z0: z - 0.21, z1: z + 0.21, on: true }); cb.cyl(0.2, 0.17, 0.24, "#C65B5B", 2.15, 0.48, -2.35, {}, 16); cb.box(0.3, 0.2, 0.19, "#C3CED0", -3.2, 0.5, -0.6); cb.box(0.2, 0.05, 0.03, "#1A1210", -3.2, 0.61, -0.6); cb.box(0.13, 0.13, 0.02, "#C98A2E", -3.2, 0.64, -0.58); for (let k = 0; k < 7; k++) cb.ball(0.055, k % 2 ? "#F2DE5A" : "#F2C94C", 1.0 + (k % 3) * 0.1 - 0.05, 0.99 + Math.floor(k / 3) * 0.08, SINK.z + 0.24 - (k % 2) * 0.07, { sx: 1.3 }, 8); put(rt, cb, "KugelCrates");
    yield "hammocks";
    // the table where Local 12 meets, a samovar, a rug somebody made out of aprons
    const t = new Bag(), tx = -1.55, tz = 0.75; t.cyl(1.5, 1.5, 0.02, "#8C4A45", tx, 0.012, tz, {}, 28); t.cyl(1.25, 1.25, 0.022, "#D9C79A", tx, 0.014, tz, {}, 28); t.cyl(1.12, 1.12, 0.024, "#5F7A86", tx, 0.016, tz, {}, 28); put(rt, t, "KugelRug", "other", false); const q = new Bag(); q.box(1.5, 0.07, 0.85, "#8A6242", tx, 0.74, tz); for (const a of [-0.64, 0.64]) for (const c of [-0.33, 0.33]) q.box(0.07, 0.72, 0.07, "#6B4A34", tx + a, 0.36, tz + c); for (const s of [-1, 1]) { q.box(1.4, 0.06, 0.28, "#7A563A", tx, 0.45, tz + s * 0.78); for (const a of [-0.55, 0.55]) q.box(0.06, 0.44, 0.24, "#5B4030", tx + a, 0.22, tz + s * 0.78); }
    q.cyl(0.13, 0.16, 0.3, "#C99A3B", tx - 0.45, 0.94, tz, {}, 16); q.ball(0.13, "#C99A3B", tx - 0.45, 1.1, tz, { sy: 0.6 }, 12); q.cyl(0.05, 0.06, 0.09, "#F7F5EE", tx - 0.45, 1.21, tz, {}, 10); q.cone(0.025, 0.1, "#C99A3B", tx - 0.3, 0.9, tz, { rz: -P2 }, 8); for (let i = 0; i < 4; i++) q.cyl(0.04, 0.032, 0.09, "#E3EFF2", tx - 0.05 + i * 0.16, 0.82, tz + (i % 2 ? 0.2 : -0.22), { m: "glass" }, 10); q.box(0.16, 0.06, 0.1, "#5B3A26", tx + 0.52, 0.81, tz + 0.1); q.cyl(0.03, 0.03, 0.22, "#5B3A26", tx + 0.6, 0.86, tz + 0.1, { rz: P2 - 0.4 }, 8); put(rt, q, "KugelTable"); rt.cols.push({ id: "utable", x0: tx - 0.8, x1: tx + 0.8, z0: tz - 0.95, z1: tz + 0.95, on: true });
    // the banner, the paper, the picture of a window
    sheet.add(4.6, 0.62, -0.6, 2.18, -D + 0.05, 0, (g, w, h) => { g.fillStyle = "#8C2F2A"; g.fillRect(0, 0, w, h); g.strokeStyle = "#F2C14E"; g.lineWidth = h * 0.05; g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h * 0.88); words(g, "LOCAL 12", w / 2, h * 0.34, h * 0.4, "#F7E7B8", w * 0.9); words(g, "WASHERS · SCRAPERS · DRYERS", w / 2, h * 0.72, h * 0.25, "#F2C14E", w * 0.92); }, { px: 150, name: "banner" });
    sheet.add(0.74, 1.0, -W + 0.05, 1.55, 0.7, P2, (g, w, h) => { paperBg(g, w, h); const N = L.news[(S.down + S.washed) % L.news.length], M = L.news[(S.down + S.washed + 2) % L.news.length]; g.fillStyle = "#3A2A22"; g.fillRect(0, h * 0.19, w, 2); words(g, L.paper[0], w / 2, h * 0.08, h * 0.105, "#5A1F1A"); words(g, L.paper[1], w / 2, h * 0.155, h * 0.04, "#3A2A22"); let y = 0.26; for (const [a, b] of [N, M]) { words(g, a, w / 2, h * y, h * 0.062, "#A8261C", w * 0.9); y += 0.07; const ws = b.split(" "); let l = ""; for (const q of [...ws, null]) { if (q === null || (l + q).length > 26) { words(g, l, w / 2, h * y, h * 0.045, "#3A2A22", w * 0.92); y += 0.052; l = ""; } if (q) l += (l ? " " : "") + q; } y += 0.055; } words(g, "NAPPER OF THE MONTH: VOGEL (again)", w / 2, h * 0.94, h * 0.038, "#6B5346", w * 0.9); }, { px: 330, name: "paper" });
    sheet.add(1.0, 0.76, W - 0.05, 1.7, -1.55, -P2, (g, w, h) => { g.fillStyle = "#8A6242"; g.fillRect(0, 0, w, h); const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#7CC4EE"); s.addColorStop(1, "#DDF3FA"); g.fillStyle = s; g.fillRect(w * 0.06, h * 0.08, w * 0.88, h * 0.84); g.fillStyle = "#8CC06A"; g.fillRect(w * 0.06, h * 0.7, w * 0.88, h * 0.22); g.fillStyle = "#FFE066"; g.beginPath(); g.arc(w * 0.74, h * 0.28, h * 0.1, 0, TAU); g.fill(); g.fillStyle = "#8A6242"; g.fillRect(w * 0.485, 0, w * 0.03, h); g.fillRect(0, h * 0.48, w, h * 0.035); words(g, "(a window)", w * 0.27, h * 0.83, h * 0.07, "#3A5A2A"); }, { px: 170 });
    sheet.add(0.9, 0.52, W - 0.05, 1.95, -3.1, -P2, (g, w, h) => { paperBg(g, w, h, "#22302A"); words(g, "DAYS SINCE", w / 2, h * 0.2, h * 0.15, "#DDE9DC"); words(g, "SOMEBODY DROPPED ONE", w / 2, h * 0.38, h * 0.12, "#DDE9DC", w * 0.9); words(g, "0", w / 2, h * 0.72, h * 0.42, "#F2B84B"); }, { px: 170 });
    const b = new Bag(); for (const [x, z] of [[-1.4, 0.75], [0.9, -2.9], [-2.9, -2.9]]) { b.cyl(0.01, 0.01, 0.5, "#1A1210", x, H - 0.25, z, {}, 5); b.cone(0.22, 0.13, "#4E6B3A", x, H - 0.52, z, {}, 16); b.ball(0.07, "#FFE6AE", x, H - 0.6, z, { m: "glow" }, 9); } X.bulbs = put(rt, b, "KugelBulbs", "other", false);
    const ln = new Bag(); ln.beam([-W + 0.1, 2.36, -1.1], [-2.3, 2.3, -1.1], 0.012, "#D9CDB4"); for (let i = 0; i < 3; i++) { ln.box(0.42, 0.55, 0.015, ["#E4679A", "#7FA66A", "#F2C94C"][i % 3], -W + 0.55 + i * 0.62, 1.98, -1.1, { rz: (i % 2 ? 1 : -1) * 0.03 }); ln.box(0.02, 0.07, 0.03, "#C9A06A", -W + 0.4 + i * 0.62, 2.27, -1.1); } X.line = put(rt, ln, "KugelAprons");
    X.lamps = [["la", -1.4, 0.75, 9], ["lb", 0.9, -2.7, 9], ["lc", -2.9, -2.7, 7]].map(([n, x, z, i], j) => { const l = rt.pointLight(n, "#FFDDA2", i, 7.5, 1.5, j === 2); l.position.set(x, H - 0.75, z); l.userData.i = i; return l; }); X.water = rt.pointLight("w", "#9CCBE8", 0, 6, 1.5); X.water.position.set(-0.6, 1.5, -3.2);
    rt.add(sheet.mesh(0.12)); sheet.m.name = "KugelPaperAndClock"; sheet.m.userData.fadeOk = false; rt.own(sheet.m.geometry, sheet.m.material, sheet.tex); yield "paper";
    people(rt); hots(rt); const st = rt.set; X.base = [st.hemi.intensity * 0.72, st.sun.intensity * 0.5, st.keyLevel, st.fill ? st.fill.intensity : 0]; X.lit = X.first ? 0 : 1; light(rt);
    if (X.first) rt.timers.push({ once: true, t: 0.05, gate: false, fn: () => { reveal(rt).catch(e => console.error("[kugel] reveal", e)); } });
    else if (X.help) rt.timers.push({ once: true, t: 1.4, gate: false, fn: () => { const p = rt.people.find(q => q.wash); if (!rt.disposed && p) rt.bubble(FR.hi.replace("{who}", X.help.name), p.p.obj, 4, { hold: true }); } });
    else { const w = S.end === "own" ? L.own : S.end === "told" ? L.told : null; rt.timers.push({ once: true, t: 1.6, gate: false, fn: () => { if (!rt.disposed && !rt.busy) rt.bubble(w ? pick(w) : HER.back[0], w && rt.people.length ? rt.people[0].p.obj : rt.lulu.obj, 3); } }); S.down++; saveSoon(); }
    rt.every(6, 11, r => { const live = r.people.filter(p => p.wash); if (!r.busy && !r.mode && live.length) { const p = pick(live), c = CREW.find(q => q.id === p.id); if (c) r.bubble(S.end === "own" ? pick(L.own) : pick(c.hi), p.p.obj, 3.6); } }, { first: 9 });
}
/** The lights: 0 = one blue gleam off the water, 1 = home. */
function light(rt) { const X = rt.data, u = X.lit, st = rt.set, B = X.base; st.hemi.intensity = B[0] * (0.16 + 0.84 * u); st.sun.intensity = B[1] * (0.1 + 0.9 * u); st.keyLevel = B[2] * (0.12 + 0.88 * u); if (st.fill) st.fill.intensity = B[3] * (0.2 + 0.8 * u); for (const l of X.lamps) l.intensity = l.userData.i * u; X.water.intensity = 5 * (1 - u); X.bulbs.visible = u > 0.05; }
function people(rt) {
    const X = rt.data, T = X.help ? Fr.theirs() : null, list = T ? (T.low.length ? T.low : CREW.slice(0, 1)) : S.end === "told" ? CREW.filter(c => c.id === "bluma" || c.id === "zlatkin") : S.end === "own" ? CREW.filter(c => c.id !== "krepl" && c.id !== "hersh") : R.below(Object.assign({}, S, { down: 1 }));
    for (const c of list) {
        const add = (id, key, look, name, kind) => { const at_ = AT[id], p = rt.person(id, key, { x: at_.x, z: at_.z, ry: at_.ry }, { name, colors: look, faceLulu: true, r: 0.3, y: at_.y || 0 }); apron(rt, p, kind); p.wash = 1; p.post = (q, dt) => { if (!p.wash || X.hush) return; if (!q.acting && Math.random() < dt * (0.5 + (id.length % 3) * 0.5)) q.act(pick(id === "bluma" ? ["point", "write", "gab"] : ["stir", "stir", "sigh", "nod"])); if (!X.stare && !(rt.active && rt.active.who === id) && rt.talker !== p) q.obj.rotation.y += wrap(at_.ry - q.obj.rotation.y) * Math.min(1, dt * 4); }; X.crew[id] = p; return p; };
        add(c.id, c.key, c.look, c.name, c.apron); if (c.two) add(c.id + "2", c.key, Object.assign({}, c.look, { Hair: "#4A3A32", Top: "#4E9086", Shirt: "#4E9086" }), "The other Zlatkin", "dots");
    }
    if (!X.help) goneHere().forEach((g, i) => { const q = GUESTS[i], nm = g.found ? g.newName : "Somebody new", p = rt.person("gone" + i, g.key && models[g.key] ? g.key : g.lady ? "npcWoman" : "npcMan", { x: q[0], z: q[1], ry: q[2] }, { name: nm, colors: g.colors || null, r: 0.3 }); apron(rt, p, q[3]); rt.hot({ id: "kc_gone" + i, x: q[0], z: q[1], r: 1.3, who: "gone" + i, label: () => `💬 ${(ctx.gone.get && (ctx.gone.get(g.id) || {}).found ? g.newName : "Somebody at the end of the sink")}`, action: async () => { try { await ctx.gone.talk(g.id, { person: p.p, say: (w, t, o) => rt.say(w, t, Object.assign({}, o, { person: p })), choose: (w, t, a, o) => rt.choose(w, t, a, Object.assign({}, o, { person: p })) }); } catch (e) { console.error("[kugel] gone", e); } } }); });
}
const wrap = d => { while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
/** Everybody brought their own: frills, ducks, dots, KISS THE COOK, checks, a bib with a potato on it. */
const APRON = { frill: "#F6C3D3", ducks: "#9FD3E6", dots: "#F2C94C", cook: "#D6483B", map: "#FBF4DE", bib: "#7FA66A" };
function apron(rt, rec, kind = "ducks") {
    const b = new Bag(), c = APRON[kind] || APRON.ducks, z = 0.185; b.box(0.42, kind === "bib" ? 0.4 : 0.62, 0.03, c, 0, kind === "bib" ? 1.02 : 0.88, 0.165); b.box(0.46, 0.045, 0.37, c, 0, 1.0, 0);
    if (kind === "frill") for (let i = 0; i < 9; i++) { b.ball(0.045, "#FFFFFF", -0.21 + i * 0.0525, 0.57, 0.17, {}, 7); if (i < 7) for (const q of [-1, 1]) b.ball(0.036, "#FFFFFF", q * 0.215, 0.64 + i * 0.09, 0.17, {}, 7); }
    if (kind === "ducks") for (const [x, y] of [[-0.11, 1.06], [0.1, 0.94], [-0.1, 0.8], [0.11, 0.68]]) { b.ball(0.045, "#F2C94C", x, y, z, { sx: 1.25, sz: 0.4 }, 8); b.ball(0.028, "#F2C94C", x + 0.045, y + 0.045, z, { sz: 0.5 }, 7); b.box(0.025, 0.012, 0.02, "#E07A2E", x + 0.08, y + 0.045, z); }
    if (kind === "dots") for (let i = 0; i < 11; i++) b.ball(0.03, i % 2 ? "#FFFFFF" : "#5F8A9C", -0.15 + (i * 0.115) % 0.33, 0.63 + (i * 0.17) % 0.52, z - 0.005, { sz: 0.25 }, 8);
    if (kind === "map") for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) b.box(0.1, 0.1, 0.008, "#C65B5B", -0.155 + i * 0.103, 0.63 + j * 0.1, z);
    if (kind === "bib") { b.ball(0.1, "#B98A5C", 0, 1.03, z, { sx: 1.25, sz: 0.3 }, 10); for (const q of [-1, 1]) b.ball(0.014, "#2A1A14", q * 0.04, 1.05, z + 0.03, {}, 6); }
    const g = put(rt, b, "Apron", "other", false); g.removeFromParent(); rec.p.obj.add(g); if (/woman/i.test(rec.p.obj.userData.personKey || "")) { g.rotation.x = -0.1; g.position.z = 0.115; }      /* (it hangs over a skirt that widens: the skirt came through it) */ if (kind === "cook") { const m = board(0.36, 0.3, 200, (q, w, h) => { q.fillStyle = "#D6483B"; q.fillRect(0, 0, w, h); words(q, "KISS", w / 2, h * 0.3, h * 0.34, "#FFF6E0", w * 0.9); words(q, "THE COOK", w / 2, h * 0.7, h * 0.26, "#FFF6E0", w * 0.92); }); rt.own(m.geometry, m.material, m.material.map); m.position.set(0, 0.92, 0.183); g.add(m); } return g;
}
const O = (c, p) => ({ emoji: "🧽", color: "#5F8A9C", person: p });
const speak = (rt, id, t) => { const c = CREW.find(q => q.id === id.replace(/2$/, "")), p = rt.byId[id]; return rt.say(c.short ? "Mr. Zlatkin" : c.name, t, O(c, p)); };

/** 🎬 The first time. People, in the dark, in the middle of something. Nobody says a word. And then somebody finds the light. */
export async function reveal(rt) {
    const X = rt.data, o = rt.lulu.obj; X.lit = 0; X.hush = true; light(rt); rt.lock = true; rt.busy = true; const steward = rt.byId.bluma ? "bluma" : rt.people[0] && rt.people[0].id; for (const p of rt.people) { p.p.obj.rotation.y = p.home.ry; p.p.action = null; p.p.idleA = null; p.p.idleOn = false; }          // (hands down, busy with nothing: nobody holds anything up in the dark)
    try {
        X.film.shot((r, tall) => ({ eye: [tall ? 0.42 : 0.85, 2.05, D - 0.1], look: [-0.35, 1.0, -2.6], fov: tall ? 66 : 52 }), { hard: true }); for (let i = 0; i < 4; i++) rt.wait(0.3 + i * 0.7).then(() => { if (!rt.disposed) { tone(1050 + Math.random() * 300, 0.07, "sine", 0.06, 620); if (i < 3) tone(88, 0.12, "triangle", 0.09, 70); } });
        o.position.set(0, 0, D - 0.7); await rt.walkTo(0, 1.5, 4); if (rt.disposed) return; rt.bubble(HER.down[0], o, 2); await rt.wait(1.6); if (rt.disposed) return;
        X.film.shot((r, tall) => ({ eye: [tall ? 0.9 : 1.5, 1.45, 0.9], look: [-1.15, 1.28, -3.3], fov: tall ? 60 : 44 }), { rate: 1.1 }); noise(1.4, 0.035, 700); await rt.wait(1.9); if (rt.disposed) return;
        // one head turns. Then all of them
        X.hush = false; X.stare = true; const L0 = rt.people.filter(p => p.wash); for (let i = 0; i < L0.length; i++) rt.wait(i * 0.12).then(() => { L0[i].turnTo = 1; }); tone(62, 1.4, "sine", 0.13, 55); await rt.wait(1.7); if (rt.disposed) return;
        X.want = 1; tone(1900, 0.03, "square", 0.09, 900); await rt.wait(0.7); if (rt.disposed) return; noise(0.25, 0.1, 2600); tone(1500, 0.12, "triangle", 0.07, 900);
        X.film.shot((r, tall) => ({ eye: [tall ? 0.75 : 1.15, 1.55, 0.55], look: [-0.9, 1.22, -3.3], fov: tall ? 64 : 48 }), { rate: 2 }); S.down++; did("down", { n: S.down }); const others = R.below(S).map(c => c.id).filter(id => id !== "bluma" && rt.byId[id]);
        await speak(rt, others[0] || steward, L.reveal[0]); if (rt.disposed) return; await speak(rt, others[1] || steward, L.reveal[1]); if (rt.disposed) return; await speak(rt, steward, L.reveal[2]); if (rt.disposed) return;
        for (const [id, l] of [[steward, L.truth[0]], [others[0] || steward, L.truth[1]], [others[2] || steward, L.truth[2]], [steward, L.truth[3]]]) { await speak(rt, id, l); if (rt.disposed) return; }
        const i = await rt.choose("Bluma Tepper", L.ask, L.askMenu, O(null, rt.byId[steward])); if (rt.disposed) return; if (i === 0 && !S.end) seen("promised"); await speak(rt, steward, L.askR[Math.max(0, i)]); if (rt.disposed) return; X.stare = false; for (const p of L0) p.turnTo = 0;
        if (i === 2) { X.film.cut(); rt.busy = false; rt.lock = false; return washFor(rt, others.find(id => R.owes(S, id)) || steward); }
    } finally { if (!rt.disposed) { X.stare = false; X.hush = false; X.want = 1; for (const p of rt.people) p.p.idleOn = undefined; X.film.cut(); rt.lock = false; rt.busy = false; } }
}
/** Six plates off somebody's bill, with her own two hands. */
async function washFor(rt, id) {
    const c = CREW.find(q => q.id === id); if (!c) return; const p = rt.byId[id]; let n = 0; rt.lock = true; const move = p ? { x: p.home.x } : null; void move;
    try { Fr.wash(id); n = await wash(rt, { x: 0.65, z: SINK.z, plates: 6, onPlate: () => { const left = R.plate(S, id); did("plate", { id, left }); return left > 0; } }); } finally { Fr.wash(""); if (!rt.disposed) rt.lock = false; }
    if (rt.disposed || !n) return; if (R.owes(S, id) <= 0) return leaves(rt, c, true); await speak(rt, id, fill(n === 1 ? L.washed[0].replace("{n} plates", "one plate") : L.washed[0], { n, m: n * 5 }));
}
/** Somebody's bill says zero. */
export async function leaves(rt, c, washed) {
    const p = rt.byId[c.id], q = rt.byId[c.id + "2"], X = rt.data; if (!p) return; did("freed", { id: c.id, name: c.name, washed: !!washed }); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, "triangle", 0.07, 0, i * 0.1)); if (washed) { await speak(rt, c.id, L.gone0[0]); if (rt.disposed) return; } p.wash = 0; p.p.obj.position.y = 0; p.p.act("cheer"); p.p.act("hop"); await speak(rt, c.id, c.out); if (rt.disposed) return;
    for (const r of rt.people) if (r !== p && r !== q) r.p.act("clap"); noise(0.8, 0.05, 1800); rt.hots = rt.hots.filter(h => h.who !== c.id); X.film.shot((r, tall) => ({ eye: [tall ? -1.2 : -2.0, 1.7, -1.6], look: [0.1, 1.0, D - 0.6], fov: tall ? 64 : 52 }), { secs: 3 }); if (q) { q.wash = 0; walk(rt, q, [[q.home.x, -2.2], [-0.4, -0.6], [0.35, D - 1.2], [0.35, D - 0.4]], 1.9).then(() => { q.p.obj.visible = false; }); } await walk(rt, p, [[p.home.x, -2.3], [0.2, -0.8], [0, D - 1.2], [0, D - 0.4]], 1.9); p.p.obj.visible = false; rt.people = rt.people.filter(r => r !== p && r !== q);
}
function hots(rt) {
    const X = rt.data; if (X.help) {          // (a friend's basement: a sponge, and nothing of her own story)
        for (const c of CREW) { const p = X.crew[c.id]; if (p) rt.hot({ id: "kc_" + c.id, x: p.home.x, z: p.home.z, r: 1.35, who: c.id, label: `💬 ${c.name}`, action: () => speak(rt, c.id, pick(FR.crew)) }); }
        rt.hot({ id: "kc_help", x: -1.55, z: SINK.z + 0.95, r: 0.95, pull: 0.3, label: "🧽 Wash beside her", action: async () => { rt.lock = true; try { await wash(rt, { x: -1.55, z: SINK.z, plates: 99, onPlate: () => { Fr.plate(); return true; } }); } finally { if (!rt.disposed) rt.lock = false; } } }); return;
    }
    for (const c of CREW) { const p = X.crew[c.id]; if (!p) continue; rt.hot({ id: "kc_" + c.id, x: p.home.x, z: p.home.z, r: 1.35, who: c.id, label: `💬 ${c.name}`, action: () => person(rt, c) }); }
    if (S.end !== "own" && S.end !== "told") rt.hot({ id: "kc_wash", x: 0.65, z: SINK.z + 0.95, r: 0.8, label: "🧽 Wash a few", action: async () => { const id = ["pinkas", "krepl", "vogel", "hersh", "zlatkin", "bluma"].find(k => R.owes(S, k) && rt.byId[k]); if (id) return washFor(rt, id); rt.bubble("There's nobody left to wash for. I washed myself out of a job.", rt.lulu.obj, 3); } });
    if (ctx.party && ctx.party.active && S.end !== "own" && S.end !== "told") rt.hot({ id: "kc_ask", x: 2.45, z: SINK.z + 0.85, r: 0.7, label: FR.ask, action: () => { let why = "Nobody's around."; try { why = ctx.group.offer("kugel.dishes"); } catch (e) { /* alone */ } rt.bubble(why || FR.asked, rt.lulu.obj, 3); } });
    rt.hot({ id: "kc_paper", x: -W + 0.85, z: 0.7, r: 0.85, label: "📰 Read THE DRAIN", action: async () => { X.film.shot((r, tall) => ({ eye: [-W + (tall ? 2.0 : 1.45), tall ? 1.55 : 1.44, 0.72], look: [-W, tall ? 1.52 : 1.41, 0.7], fov: tall ? 50 : 52 })); rt.lulu.obj.position.z = 1.35; await rt.wait(1.0); if (rt.disposed) return; await rt.runMode({ tap: true, up: "PUT IT DOWN", prompt: () => "Enough news", update(r, dt, P) { this.t = (this.t || 0) + dt; return this.t > 0.4 && !!(P.back || P.interact || P.confirm); } }); if (!rt.disposed) { X.film.cut(); did("read", {}); } } });
    rt.hot({ id: "kc_bed", x: 2.45, z: 1.7, r: 0.95, label: "🪢 Try a hammock", action: async () => { noise(0.2, 0.06, 420); rt.lulu.act("flop"); await rt.wait(1); if (!rt.disposed) rt.bubble(L.bed, rt.lulu.obj, 2.8); } });
}
async function person(rt, c) {
    const free = S.end === "own" || S.end === "told"; if (free) return speak(rt, c.id, pick(L[S.end])); const n = R.owes(S, c.id), k = seen("hi_" + c.id); await speak(rt, c.id, k ? c.hi[(k - 1) % c.hi.length] : c.how); if (rt.disposed) return;
    for (; ;) { const i = await rt.choose(c.short ? "Mr. Zlatkin" : c.name, `In for ${c.since}.`, L.talkMenu.map(x => fill(x, { n: fmt(n) })), O(c, rt.byId[c.id])); if (rt.disposed) return;
        if (i === 0) { await speak(rt, c.id, fill(L.owes[0], { n: fmt(n), m: Math.max(5, Math.round(n * 0.3 / 5) * 5) })); continue; }
        if (i === 1) { const p = R.settle(S, c.id, wallet.coins); if (p < 0) { await speak(rt, c.id, L.poor); return; } spend(p); return leaves(rt, c, false); }
        if (i === 2) return washFor(rt, c.id); return; }
}
function tick(rt, dt) {
    const X = rt.data; if (!X.base) return; if (X.want && X.lit < 1) { X.lit = Math.min(1, X.lit + dt * 2.2); light(rt); if (X.lit < 0.8 && Math.random() < dt * 14) { for (const l of X.lamps) l.intensity *= 0.35; } }
    for (const p of rt.people) if (X.stare && p.turnTo) p.p.obj.rotation.y += wrap(Math.atan2(rt.lulu.obj.position.x - p.p.obj.position.x, rt.lulu.obj.position.z - p.p.obj.position.z) - p.p.obj.rotation.y) * Math.min(1, dt * 6);
    if (X.freed && !rt.busy && !rt.mode && !rt.lock) { const c = CREW.find(q => q.id === X.freed); X.freed = ""; if (c && rt.byId[c.id]) { rt.busy = true; leaves(rt, c, true).finally(() => { rt.busy = false; }); } }          // (a friend's plate was the last one)
    if (Lift.tick(rt, dt, X.liftT % 9)) return; X.liftT += dt; const u = X.liftT % 9; X.lift.position.y = 1.02 + (u < 1.2 ? (1.2 - u) * 0.75 : 0); X.lift.visible = u < 7.6; if (u < 1.2 && u - dt <= 0) tone(240, 0.6, "triangle", 0.03, 150); if (u >= 1.2 && u - dt < 1.2) { noise(0.08, 0.07, 2300); tone(1250, 0.05, "triangle", 0.04, 900); } if (Math.random() < dt * 0.9) tone(900 + Math.random() * 900, 0.04, "triangle", 0.018, 700);
}
export const DEF = defineInterior({
    id: CELLAR, name: "Under Tunkel's", short: "the basement", emoji: "🧽", title: "🧽 UNDER TUNKEL'S", tagline: () => (S.down ? (S.end === "own" ? "the staff room" : "Local 12") : ""), model: "kugel_cellarkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#1b1512", ceil: H - 0.12, sharedLife: false,
    bounds: { x0: -W + 0.35, x1: W - 0.35, z0: -D + 0.4, z1: D - 0.3 }, cam: { dist: 5, height: 3 }, build: sliced(build), tick, dispose(rt) { if (rt.data.film) rt.data.film.drop(); },
});
export const debug = { Lift, reveal, washFor, leaves, person, goneHere }; void ZIL;
