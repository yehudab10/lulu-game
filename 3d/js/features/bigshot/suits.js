// features/bigshot/suits.js — ⚖️ SUING EVERYBODY (landing 4). Gimpel, Esq. stands by the courthouse steps with a sign: somebody did SOMETHING to you. She tells him
// who (a tree · a bird · two stars), pays him, and the case is on Courtroom 2B's docket (places/courts.js › addCase: played with cast, props and her answers).
// When all three have been heard, Everybody sues HER. What it leaves behind: the bench by the steps is the bird's (a sign, and the bird on it), Ima's stars.
//   S.suits = { tree | bird | review | all: { st: "filed" | "heard", good, paid } }
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { tone } from "../interiors/fx.js";
import { GIMPEL as G, FEE, CASES, RULING, IMA, BENCH, BIRD_SAYS, BIRD_LULU, TUNE } from "./suit-data.js";
import { S, live, holy, abroad, note, pick, fmt, herPos, react, pay, saveSoon, wallet } from "./state.js";
import { C, free } from "./crew.js";
import { hold } from "./koppel.js";
import { ima } from "./spoons.js";
import { prop } from "./props.js";

export const SU = { at: null, town: "", p: null, sign: null, bench: null, bird: null, t: 0, hailT: 0, added: new Set() };
const ORDER = ["tree", "bird", "review"], TOWNS = /^(midwood|lakewood)$/;
export const st = id => (S.suits[id] ? S.suits[id].st : "");
export const open = () => Object.keys(S.suits).find(id => st(id) === "filed") || "";
const allHeard = () => ORDER.every(id => st(id) === "heard");
const stage = () => (open() ? "filed" : st("all") === "heard" ? "done" : allHeard() ? "all" : S.suits.tree || S.suits.bird || S.suits.review ? "more" : "first");

// ── the tree, the bird, the bag: small, code-built, kept for next time ──
const K = new Map(); let MAT = null; const mat = () => MAT || (MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }));
function part(g, hex, x = 0, y = 0, z = 0) { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.deleteAttribute("uv"); g.translate(x, y, z); return g.index ? g.toNonIndexed() : g; }
const geo = (key, make) => { let g = K.get(key); if (!g) { g = mergeGeometries(make()); K.set(key, g); } return g; };
const ball = (r, c, x, y, z, k = 1) => part(new THREE.SphereGeometry(r, 12, 8).scale(1, k, 1), c, x, y, z), cyl = (a, b, h, c, x, y, z, s = 12) => part(new THREE.CylinderGeometry(a, b, h, s), c, x, y, z), box = (w, h, d, c, x, y, z) => part(new THREE.BoxGeometry(w, h, d), c, x, y, z);
/** The tree: potted for the occasion, in a tie. */
export function makeTree() {
    const o = new THREE.Group(), a = new THREE.Mesh(geo("pot", () => [cyl(0.34, 0.24, 0.42, "#B5623A", 0, 0.21, 0, 16), cyl(0.38, 0.38, 0.07, "#9A4F2C", 0, 0.43, 0, 16), cyl(0.075, 0.1, 0.85, "#6D4C33", 0, 0.86, 0, 9)]), mat()), top = new THREE.Group(), b = new THREE.Mesh(geo("crown", () => [ball(0.44, "#4F8A3A", 0, 0.28, 0), ball(0.32, "#5E9C44", 0.3, 0.12, 0.08), ball(0.32, "#44792F", -0.3, 0.14, -0.04), ball(0.3, "#6BAA4F", 0.05, 0.62, 0.03), ball(0.05, "#D84315", 0.3, 0.3, 0.32), ball(0.05, "#F9A825", -0.2, 0.42, 0.38)]), mat());
    const tie = new THREE.Mesh(geo("tie", () => [box(0.07, 0.07, 0.03, "#B71C1C", 0, 0, 0), box(0.075, 0.3, 0.02, "#C62828", 0, -0.19, 0)]), mat()); tie.position.set(0, 1.12, 0.095); top.position.y = 1.2; top.name = "Head"; top.add(b); o.add(a, top, tie);
    for (const m of [a, b, tie]) m.castShadow = true; let t = Math.random() * 9; return { obj: o, limbs: {}, top, update(dt, q = {}) { t += dt; const k = q.talk ? 1 : 0.18; top.rotation.z = Math.sin(t * (q.talk ? 9 : 1.4)) * 0.09 * k; top.rotation.x = Math.sin(t * (q.talk ? 7 : 1.1) + 1) * 0.06 * k; }, act() { } };
}
/** The bird: gray, round, sure of himself. */
export function makeBird(k = 1) {
    const o = new THREE.Group(), b = new THREE.Mesh(geo("bird", () => [ball(0.15, "#8D97A5", 0, 0.2, 0, 0.92), part(new THREE.ConeGeometry(0.1, 0.24, 8).rotateX(-Math.PI / 2.3), "#6B7482", 0, 0.2, -0.2), box(0.02, 0.09, 0.02, "#E57373", 0.045, 0.045, 0.02), box(0.02, 0.09, 0.02, "#E57373", -0.045, 0.045, 0.02), box(0.05, 0.012, 0.09, "#E57373", 0.045, 0.006, 0.04), box(0.05, 0.012, 0.09, "#E57373", -0.045, 0.006, 0.04), ball(0.115, "#5C6B8A", 0, 0.29, 0.07, 0.8)]), mat()), head = new THREE.Group(), h = new THREE.Mesh(geo("birdhead", () => [ball(0.085, "#4F7A6B", 0, 0, 0, 1.05), part(new THREE.ConeGeometry(0.026, 0.09, 7).rotateX(Math.PI / 2), "#F2A65A", 0, -0.01, 0.11), ball(0.022, "#FFFFFF", 0.062, 0.025, 0.045), ball(0.022, "#FFFFFF", -0.062, 0.025, 0.045), ball(0.013, "#111111", 0.075, 0.027, 0.055), ball(0.013, "#111111", -0.075, 0.027, 0.055)]), mat()); head.position.set(0, 0.42, 0.09); head.name = "Head"; head.add(h); o.add(b, head); o.scale.setScalar(k);
    for (const m of [b, h]) m.castShadow = true; let t = Math.random() * 9, bow = 0; return { obj: o, limbs: {}, head, bow() { bow = 1.2; }, update(dt, q = {}) { t += dt; bow = Math.max(0, bow - dt); head.position.z = 0.09 + Math.max(0, Math.sin(t * (q.talk ? 11 : 2.1))) * (q.talk ? 0.05 : 0.02); head.rotation.y = q.talk ? 0 : Math.sin(t * 0.7) > 0.4 ? 0.7 : Math.sin(t * 0.53) < -0.6 ? -0.7 : 0; o.rotation.x = bow > 0 ? Math.sin(bow / 1.2 * Math.PI) * 0.5 : 0; }, act() { } };
}
const bag = () => new THREE.Mesh(geo("bag", () => [box(0.56, 0.62, 0.5, "#C79A64", 0, 0, 0), box(0.09, 0.07, 0.01, "#1B1B1B", -0.12, 0.06, 0.252), box(0.09, 0.07, 0.01, "#1B1B1B", 0.12, 0.06, 0.252), box(0.3, 0.1, 0.01, "#F48FB1", 0, -0.18, 0.252)]), mat());

// ── the hearings ──
const CAST = {
    gimpel: { name: "GIMPEL, ESQ.", emoji: G.emoji, color: G.color, seat: "petCounsel", model: G.look.key, colors: G.look.colors },
    grossman: { name: "MR. GROSSMAN", emoji: "👴", color: "#5D4037", seat: [3.25, 0, -0.35, Math.PI], model: "npcMan", colors: { Top: "#8D6E63", Bottom: "#4E342E", Hair: "#E0E0E0" } },
    taub: { name: "MRS. TAUB, FOR THE BIRD", emoji: "🪶", color: "#00695C", seat: [3.25, 0, -0.35, Math.PI], model: "npcWoman", colors: { Top: "#00695C", Bottom: "#263238", Hair: "#212121" } },
    bag: { name: "THE BAG", emoji: "🛍️", color: "#8D6E63", seat: "respondent", model: "imaPerson", fallback: "npcWoman" },
    ima: { name: "IMA", emoji: "💜", color: "#7E57C2", seat: "respondent" }, tree: { name: "THE TREE", emoji: "🌳", color: "#33691E", seat: "respondent" }, bird: { name: "THE BIRD", emoji: "🐦", color: "#546E7A", seat: "respondent" },
};
const NEED = { tree: ["gimpel", "grossman", "tree"], bird: ["gimpel", "taub", "bird"], review: ["gimpel", "bag", "ima"], all: ["gimpel", "taub", "grossman", "tree", "bird", "ima"] };
function addAll() {
    const Co = ctx.civic && ctx.civic.courts; if (!Co || !Co.addCase) return;
    for (const [id, K0] of Object.entries(CASES)) {
        if (SU.added.has(id)) continue; SU.added.add(id); const cast = {}; for (const k of NEED[id]) cast[k] = Object.assign({}, CAST[k]);
        if (id === "all") { cast.grossman.seat = [5.0, 0, 0.55, Math.PI]; Object.assign(cast.ima, { model: "imaPerson", fallback: "npcWoman", seat: [0.6, 0, 0.9, Math.PI] }); }
        Co.addCase({ id: "bigshot:" + id, town: null, oneADay: false, solo: true, priority: 5, title: K0.title, label: K0.label, docket: () => K0.docket, available: () => live() && !holy() && st(id) === "filed", cast,
            setup(H, X) {
                H.good = 0; if (H.C && H.C.prosecutor) H.C.prosecutor.obj.visible = false;      // (his place is taken: Mr. Grossman had two heads)
                const put = (k, o, at) => { X.add(o); o.obj.position.set(at[0], at[1], at[2]); o.obj.rotation.y = at[3]; H.cast[k] = o; };
                if (NEED[id].includes("tree")) put("tree", makeTree(), id === "all" ? [2.35, 0, -0.35, Math.PI] : [1.95, 0, -0.35, Math.PI]);
                if (NEED[id].includes("bird")) { const s = new THREE.Mesh(geo("perch", () => [cyl(0.035, 0.035, 1.12, "#6D4C33", 0, 0.56, 0), box(0.5, 0.045, 0.06, "#8A6240", 0, 1.13, 0), cyl(0.2, 0.24, 0.05, "#4E342E", 0, 0.025, 0, 16)]), mat()), at = id === "all" ? [1.3, 0, -0.35] : [1.95, 0, -0.35]; X.add({ obj: s }); s.position.set(...at); put("bird", makeBird(1.7), [at[0], 1.15, at[2], Math.PI]); }
                if (id === "review") { const b = H.bagM = bag(); b.position.set(0, 1.62, 0.02); H.cast.bag.obj.add(b); H.cast.ima = null; H.faces = { ima: { obj: H.cast.bag.obj.children[0] } }; }      // (her own face in the box, not the bag's remembered one)
            },
            tick(H, dt) { if (H.bagM && H.bagUp > 0) { H.bagUp -= dt; H.bagM.position.y += dt * 1.6; H.bagM.position.x += dt * 0.9; H.bagM.rotation.z -= dt * 1.4; if (H.bagUp <= 0) H.bagM.visible = false; } if (id === "review" && H.bagM && !H.bagM.visible && H.speaker === "ima") H.cast.bag.update(0, { talk: true }); },
            shot(who, H) { if (who === "bird" && H.cast.bird) { const p = H.cast.bird.obj.position; return [[p.x - 0.55, 1.75, p.z - 1.7], [p.x, 1.52, p.z], 34]; } if (who === "tree" && H.cast.tree) { const p = H.cast.tree.obj.position; return [[p.x - 1.1, 1.75, p.z - 4.1], [p.x, 1.22, p.z], 40]; } if (who === "ima" && id === "all" && H.cast.ima) { const p = H.cast.ima.obj.position; return [[p.x - 0.7, 1.65, p.z - 2.1], [p.x, 1.3, p.z], 40]; } if (who === "taub" || who === "grossman" && id === "tree") return [[2.1, 1.75, -3.1], [3.25, 1.35, -0.35], 40]; if (who === "grossman") return [[3.9, 1.75, -2.2], [5.0, 1.35, 0.55], 40]; return null; },
            acts: { ruling: H => ruling(id, H), bow: H => { if (H.cast.bird && H.cast.bird.bow) H.cast.bird.bow(); }, unbag: H => { H.bagUp = 1.1; tone(300, 0.25, "triangle", 0.09, 900); return new Promise(r => setTimeout(r, 700)); } },
            hearings: [{ title: K0.title.toLowerCase(), steps: K0.steps }],
            done(H) { finish(id, H); } });
    }
}
/** How many of her answers were good ones (places/courts.js keeps the picks in order). */
export function goodOf(id, choices) { const Q = CASES[id].steps.filter(s => s && s.choose); return Q.reduce((n, s, i) => n + (choices[i] != null && s.choose.options[choices[i]] && s.choose.options[choices[i]].good ? 1 : 0), 0); }
/** What she pays: the judge's number, a quarter off for each good answer; never more than she has. */
export const costOf = (id, good, purse = Infinity) => Math.max(0, Math.min(Math.floor(purse), Math.round(CASES[id].pay * (1 - TUNE.late / 100 * good) / 10) * 10));
async function ruling(id, H) {
    const good = goodOf(id, H.choices || []), n = costOf(id, good, wallet.coins); if (n > 0) wallet.spend(n);
    const s = S.suits[id] || (S.suits[id] = {}); s.good = good; s.paid = n; saveSoon(); note("ruling", { id, n, good }); await say("THE JUDGE", n > 0 ? RULING[id](fmt(n)) : RULING.none, { emoji: "👨‍⚖️", color: "#7E57C2" });
}
function finish(id) {
    const s = S.suits[id] || (S.suits[id] = {}); s.st = "heard"; saveSoon(); SU.benchKey = "";
    react("suit:" + id, id === "review" ? { kind: 1 } : { wild: 1 }, ["gold", "kvetchman"]); emit("stat", { id: "bigshotSuits", n: 1 }); emit("bigshot:suit", { id, title: CASES[id].title, tale: CASES[id].tale, good: s.good | 0, paid: s.paid | 0 });
    if (IMA[id]) setTimeout(() => ima(IMA[id]), 7000); S.gimpel = id;
}

// ── Gimpel by the steps ──
let signM = null;
function board(lines, bg, fg, small = "#FFFFFF") { const c = document.createElement("canvas"); c.width = 256; c.height = 320; const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, 256, 320); g.strokeStyle = fg; g.lineWidth = 7; g.strokeRect(12, 12, 232, 296); g.textAlign = "center"; g.textBaseline = "middle"; const H = [54, 54, 30, 30], Y = [78, 134, 212, 250]; lines.forEach((t, i) => { g.fillStyle = i < 2 ? fg : small; g.font = `${i < 2 ? 900 : 600} ${H[i]}px Georgia, serif`; g.fillText(t, 128, Y[i], 214); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 }); }
const court = () => { const T = ctx.town; return T && T.active && T.spot && TOWNS.test(T.id) ? T.spot("court") : null; };
function place(b, us, ns) { for (const u of us) for (const n of ns) { const x = b.x + b.ux * u + b.nx * n, z = b.z + b.uz * u + b.nz * n; if (free(x, z) && free(x + b.nx * 1.4, z + b.nz * 1.4)) return { x, z, nx: b.nx, nz: b.nz, ux: b.ux, uz: b.uz }; } return null; }
function build() {
    const A = SU.at, g = SU.sign = new THREE.Group(); if (!signM) signM = board(G.sign, "#1A237E", "#FFD54F"); const own = g.userData.own = [new THREE.PlaneGeometry(0.86, 1.08), new THREE.BoxGeometry(0.94, 1.2, 0.03), new THREE.MeshStandardMaterial({ color: "#5D4037", roughness: 0.8 })];
    for (const s of [0, Math.PI]) { const w = new THREE.Group(), h = new THREE.Group(), b = new THREE.Mesh(own[1], own[2]), f = new THREE.Mesh(own[0], signM); w.rotation.y = s; h.rotation.x = -0.2; h.position.z = 0.24; b.position.y = 0.6; f.position.set(0, 0.62, 0.02); h.add(b, f); w.add(h); g.add(w); }
    g.position.set(A.x - A.ux * 1.15, 0.02, A.z - A.uz * 1.15); g.rotation.y = Math.atan2(A.nx, A.nz) - 0.5; ctx.scene.add(g); SU.holy = holy(); if (SU.holy) return;
    SU.p = spawnPerson(G.look.key, { colors: G.look.colors, scale: G.look.scale, role: "clerk" }); SU.p.obj.position.set(A.x, 0.02, A.z); SU.p.obj.rotation.y = Math.atan2(A.nx, A.nz); const L = SU.p.limbs; if (L.Arm_L) { const c = prop("clipboard"); c.position.set(-0.04, -0.62, 0.1); L.Arm_L.add(c); } ctx.scene.add(SU.p.obj);
}
export function clearSuits() { if (SU.sign) { SU.sign.removeFromParent(); for (const o of SU.sign.userData.own) o.dispose(); SU.sign = null; } if (SU.p) { SU.p.obj.removeFromParent(); SU.p = null; } if (SU.bench) { SU.bench.removeFromParent(); SU.bench = null; SU.bird = null; } SU.at = null; SU.town = ""; SU.benchKey = ""; }
const op = () => ({ emoji: G.emoji, color: G.color, person: SU.p });
async function talk() {
    if (!SU.p) return;
    await hold(SU.p, async sc => {
        const k = stage(); if (S.gimpel) { const id = S.gimpel; S.gimpel = ""; saveSoon(); await say(G.name, CASES[id].after.gimpel, op()); if (sc.done) return; }
        if (k === "filed") { await say(G.name, G.waiting, op()); return; }
        if (k === "done") { await say(G.name, pick(G.done), op()); return; }
        if (k === "all") { const i = await choose(G.name, G.all, G.allRows, op()); if (sc.done || i < 0) return; if (i === 1) { await say(G.name, G.allNo, op()); return; } return file("all", 0, sc); }
        const L = ORDER.filter(id => !S.suits[id]), i = await choose(G.name, S.gmet ? G.again : G.hello, L.map(id => G.rows[id](fmt(FEE[id]))).concat([G.bye]), op()); S.gmet = 1; saveSoon(); if (sc.done || i < 0) return;
        if (i >= L.length) { await say(G.name, G.fine, op()); return; }
        return file(L[i], FEE[L[i]], sc);
    });
}
async function file(id, fee, sc) {
    if (fee && !pay(fee)) { await say(G.name, G.broke, op()); return; }
    S.suits[id] = { st: "filed" }; saveSoon(); addAll(); note("filed", { id, fee }); emit("bigshot:filed", { id });
    if (G.takes[id]) { SU.p.act("point", 1.2); await say(G.name, G.takes[id], op()); if (sc.done) return; } SU.p.act("write", 1.2); await say(G.name, G.go, op());
}
/** The bird's bench: a real one, a sign on it, the bird on that. */
function bench() {
    const b = court(), key = b && st("bird") === "heard" ? `${ctx.town.id}@${Math.round(b.x)}` : ""; if (key === SU.benchKey) return; SU.benchKey = key; if (SU.bench) { SU.bench.removeFromParent(); SU.bench = null; SU.bird = null; } if (!key) return;
    const A = place(b, [3.8, 5.2, -3.8, 6.6, -5.2, 8], [1.5, 2.1, 1.0]); if (!A) return; const g = SU.bench = new THREE.Group(), m = new THREE.Mesh(geo("bench", () => [box(1.7, 0.07, 0.46, "#8A6240", 0, 0.46, 0), box(1.7, 0.4, 0.06, "#7A5334", 0, 0.8, -0.23), ...[-0.72, 0.72].map(x => box(0.08, 0.46, 0.42, "#37474F", x, 0.23, 0)), cyl(0.03, 0.03, 0.95, "#5D4037", 1.12, 0.48, 0.1)]), mat());
    if (!SU.benchM) SU.benchM = board(BENCH, "#F3E9D2", "#8E1E1E", "#3E2723"); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.78), SU.benchM); s.position.set(1.12, 1.25, 0.12); const B = SU.bird = makeBird(1.15); B.obj.position.set(-0.15, 0.5, 0.02); g.add(m, s, B.obj);
    g.position.set(A.x, 0.02, A.z); g.rotation.y = Math.atan2(A.nx, A.nz); SU.benchAt = { x: A.x + A.nx * 0.9, z: A.z + A.nz * 0.9 }; ctx.scene.add(g);
}
hook("tick", dt => {
    if (ctx.paused) return; const h = herPos();
    if (SU.p) { const o = SU.p.obj.position, d = h ? Math.hypot(h.x - o.x, h.z - o.z) : 99; if (d < 9 && h) SU.p.face(h.x, h.z, dt, 5); SU.p.update(dt, { walk: 0, wave: !C.busy && d > 3.4 && d < 12 && SU.hailT > 32, talk: C.busy && ctx.dialogOpen }); if ((SU.hailT -= dt) <= 0 && d < 9 && d > 2 && !C.busy && !ctx.dialogOpen) { SU.hailT = 38; ctx.foot.say(SU.p.obj, pick(G.hail[stage()]), 3.6, { own: !S.gmet }); } }
    if (SU.bird) SU.bird.update(dt, { talk: SU.birdT > 0 && (SU.birdT -= dt) > 0 });
    if ((SU.t -= dt) > 0) return; SU.t = 0.6; const b = live() && !abroad() ? court() : null;
    if (!b) { if (SU.at || SU.bench) clearSuits(); return; } if (!h) return; const db = Math.hypot(b.x - h.x, b.z - h.z);
    if (db > 95) { if (SU.at || SU.bench) clearSuits(); return; } if (db > 65) return; if (!models.npcMan) { ensureModels(["npcMan"]).catch(() => null); return; }
    if (SU.town !== ctx.town.id || (SU.at && SU.holy !== holy())) { clearSuits(); SU.town = ctx.town.id; } if (!SU.at) { SU.at = place(b, [-5.4, -7, 7, 9, -9, 11], [1.6, 2.2, 1.1]); if (!SU.at) { SU.t = 5; return; } build(); } bench();
});
export const spot = { r: 2.4, short: "TALK", pos() { return SU.p && !C.busy && herPos() ? SU.at : null; }, label: () => G.label, act: talk };
export const benchSpot = { r: 1.6, short: "BIRD", ambient: true, pos() { return SU.bird && !C.busy && herPos() ? SU.benchAt : null; }, label: () => "Say hello to the bird", act() { SU.birdT = 1.4; ctx.foot.say(ctx.foot.obj, pick(BIRD_LULU), 2.4, { own: true }); setTimeout(() => { if (SU.bird) ctx.foot.say(SU.bird.obj, pick(BIRD_SAYS), 2.2, { own: true }); }, 1700); } };
for (const e of ["town:leave", "run:start", "title"]) on(e, clearSuits);
on("boot", () => setTimeout(() => { try { addAll(); } catch (e) { console.warn("[bigshot] cases", e); } }, 0)); on("town:enter", () => { try { addAll(); } catch (e) { /* no court here */ } });
export { talk };
