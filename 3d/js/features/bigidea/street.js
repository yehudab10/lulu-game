// features/bigidea/street.js — 👀 PEOPLE ACT IT OUT (roadmap 88, step 2: "npcs would need to notice it"). Round the board of an idea
// (signs.js) stand the people who care: they stop, point, film it, argue, hold signs, walk a picket line, bring barrels, strollers,
// a petition, four hundred herring; a parade really walks by. scenes.js decides what (pure), homes' own crowd draws them
// (crowd.js › crowdGather: the same faces and legs as everybody on the street), props.js is what they brought.
//   ✋ on them: whoever's fighting it says why, and she answers right there: talk · pay · meet halfway · lean · see them in court
//   (engine.js › answerFight — the same as on her phone). Passers-by turn their heads (crowdNotice).
//   They come walking, they leave walking; as people get used to it fewer stand there. Nobody at all on Shabbos and Yom Tov.
// Cost: nothing without an idea; at most TUNE.sites scenes near her, ≤ 12 people each, one mesh of props, ≤ 5 small draws of signs.
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { save3d } from "../../core/save.js";
import { choose, say } from "../../core/dialog.js";
import { crowdGather, crowdNotice, crowdSay } from "../homes/crowd.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import * as I from "./ideas.js";
import * as N from "./notice.js";
import * as E from "./engine.js";
import { SG } from "./signs.js";
import { scene, dayOn } from "./scenes.js";
import { build as propGeo } from "./props.js";
import { LUCK, UI, OTHERS } from "./data.js";
import { vote, voted, report, join as joinIn, help, helpsOf } from "./relay.js";
import { faceSvg } from "./faces.js";

export const TUNE = { near: 62, far: 82, sites: 2, seen: 40, walk: 1.35, talk: 5.5, hear: 12, spot: 4.6, notice: 7 };
export const ST = { scenes: [], leaving: [], turn: 0, sayT: 2, stats: { built: 0, answered: 0, noticed: 0 } };
const low = () => ((save3d.settings && save3d.settings.quality) || "auto") === "low";
const me = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos) || null;
const onFoot = () => !!(ctx.foot && ctx.foot.active && ctx.foot.pos && ctx.state === "footRun");
const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

// ── the signs they hold: one canvas of four slogans, one draw for each that's up; the sticks and the phones one each ──
const G = {};
const geo = () => (G.stick ? G : Object.assign(G, { stick: new THREE.BoxGeometry(0.035, 0.85, 0.035), phone: new THREE.BoxGeometry(0.16, 0.09, 0.02), cell: [0, 1, 2, 3].map(k => { const g = new THREE.BoxGeometry(0.78, 0.5, 0.025), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5 + (k % 2) * 0.5, uv.getY(i) * 0.5 + (k < 2 ? 0.5 : 0)); return g; }), wood: new THREE.MeshStandardMaterial({ color: "#A1887F", roughness: 0.9 }), dark: new THREE.MeshStandardMaterial({ color: "#263238", roughness: 0.4 }), paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }) }));
function slogans(list) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 328; const g = c.getContext("2d");
    list.slice(0, 4).forEach((t, k) => {
        const x = (k % 2) * 256, y = k < 2 ? 0 : 164, yes = k === 3;
        g.fillStyle = yes ? "#E8F5E9" : ["#FFFDE7", "#FFFFFF", "#FFF3E0"][k]; g.fillRect(x, y, 256, 164); g.strokeStyle = g.fillStyle = yes ? "#1B5E20" : ["#C62828", "#1A237E", "#BF360C"][k]; g.lineWidth = 7; g.strokeRect(x + 7, y + 7, 242, 150);
        g.textAlign = "center"; g.textBaseline = "middle"; const w = t.split(" ");
        for (let s = 58; s >= 18; s -= 3) { g.font = `700 ${s}px Fredoka, Arial, sans-serif`; const rows = []; let r = ""; for (const q of w) { const z = r ? r + " " + q : q; if (g.measureText(z).width > 222 && r) { rows.push(r); r = q; } else r = z; } rows.push(r); if (rows.length * s < 138 && rows.every(q => g.measureText(q).width <= 226)) { rows.forEach((q, i) => g.fillText(q, x + 128, y + 84 + (i - (rows.length - 1) / 2) * s)); break; } }
    });
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.15 });
}
const YES = i => ["YES!", "LET HER", "MORE OF THIS", "I'M FOR IT"][i.seed % 4];

// ── putting a scene there ──
/** A board's own frame: u along the street, d in from the road → world. */
const at = (s, u, d) => ({ x: s.x - s.nz * u - s.nx * d, z: s.z + s.nx * u - s.nz * d });
const road = s => Math.atan2(s.nx, s.nz);
function put(site, k, run) {
    const world = E.worldOf(run), S = scene(run, world, k, low() ? 0.7 : 1);
    if (!S.people.length && !S.loop && !S.props.length) return null;
    const p0 = me(), seen = p0 && Math.hypot(p0.x - site.x, p0.z - site.z) < TUNE.seen, list = [], Q = [];
    const mind = q => { const v = N.person(run, world, { town: SG.town, street: site.street }, q); return v ? v.say : ""; };
    for (const [q, o] of S.people.entries()) {
        const t = at(site, o.u, o.d), from = seen ? at(site, o.u + (o.u < 0 ? -1 : 1) * (8 + (q % 4) * 2.2), 2 + (q % 3) * 0.3) : t, own = o.who && S.fight ? (I.voices(run.idea, world).find(v => v.who === o.who) || {}).say : "";
        const line = own || mind(q + k * 7);
        list.push({ x: from.x, z: from.z, h: road(site), look: o.look, top: o.top, sit: seen ? false : o.sit, pose: seen ? "" : o.pose, chat: seen ? false : o.chat, lines: line ? [line] : null, y: o.y || 0 });
        Q.push(Object.assign({}, o, { x: t.x, z: t.z, line, there: !seen }));
    }
    const L = S.loop, per0 = L ? 4 * L.a + 2 * Math.PI * L.b : 1; if (L) for (let q = 0; q < L.n; q++) { list.push({ x: site.x, z: site.z, h: 0, look: ["woman", "man"][q % 2], pose: "", top: L.band ? ["#E53935", "#FDD835", "#1E88E5", "#8E24AA"][(q >> 1) % 4] : undefined }); Q.push({ loop: L.band ? -(q >> 1) * 1.25 / per0 : q / L.n, lane: L.band ? (q % 2 ? 0.36 : -0.36) : 0, first: L.band && q < 2, drum: L.band && q === 2, hold: !(L.band && q < 3) && I.roll(run.id, "h", q) < L.hold, cheer: L.cheer && q % 2, side: S.day ? 1 : -1, there: true }); }
    const C = crowdGather(list); if (!C) return null;
    const g = new THREE.Group(); g.name = "BigIdeaScene"; g.position.set(site.x, 0, site.z); g.rotation.y = Math.atan2(-site.nx, -site.nz);      // (local z = in from the road; x = along it)
    const pg = propGeo(S.props); if (pg) { const m = new THREE.Mesh(pg, geo().paint); m.castShadow = !low(); g.add(m); }
    const held = Q.filter(o => o.hold || o.pose === "hold").length, shot = Q.filter(o => o.pose === "photo").length, X = { boards: [], sticks: null, phones: null, mat: null };
    if (held) {
        X.mat = slogans([...S.signs.slice(0, 3), YES(run.idea)]);
        for (const gm of geo().cell) { const im = new THREE.InstancedMesh(gm, X.mat, held); im.count = 0; im.frustumCulled = false; ctx.scene.add(im); X.boards.push(im); }
        X.sticks = new THREE.InstancedMesh(G.stick, G.wood, held); X.sticks.frustumCulled = false; ctx.scene.add(X.sticks);
    }
    if (shot) { X.phones = new THREE.InstancedMesh(geo().phone, G.dark, shot); X.phones.frustumCulled = false; ctx.scene.add(X.phones); }
    if (S.loop && S.loop.band) {      // (the banner the first two carry — both sides say it — and the drum behind them)
        const c = document.createElement("canvas"); c.width = 512; c.height = 168; const q = c.getContext("2d"); q.fillStyle = "#E91E63"; q.fillRect(0, 0, 512, 168); q.fillStyle = "#FFF8E1"; q.fillRect(9, 9, 494, 150); q.fillStyle = "#AD1457"; q.textAlign = "center"; q.textBaseline = "middle"; const T = I.WHAT[run.idea.what].card.replace(/^(A|An|The) /, "").toUpperCase().split(" FOR "); q.font = "700 62px Fredoka, Arial, sans-serif"; q.fillText(T[0], 256, 56, 470); q.font = "700 46px Fredoka, Arial, sans-serif"; if (T[1]) q.fillText("FOR " + T[1], 256, 116, 470);
        const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.15 }); X.banner = new THREE.Group();
        for (const r of [0, Math.PI]) { const f = new THREE.Mesh(G.cloth || (G.cloth = new THREE.PlaneGeometry(1.7, 0.56).translate(0, 0, 0.012)), m); f.rotation.y = r; X.banner.add(f); } X.banner.userData.tex = tex; ctx.scene.add(X.banner);
        X.drum = new THREE.Mesh(G.drum || (G.drum = new THREE.CylinderGeometry(0.3, 0.3, 0.3, 14).rotateX(Math.PI / 2)), G.drumM || (G.drumM = [new THREE.MeshStandardMaterial({ color: "#D32F2F" }), new THREE.MeshStandardMaterial({ color: "#FFF8E1" }), new THREE.MeshStandardMaterial({ color: "#FFF8E1" })])); ctx.scene.add(X.drum);
    }
    ctx.scene.add(g); ST.stats.built++;
    return { key: site.key, site, k, run: run.id, S, C, Q, g, X, t: 0, gone: 0 };
}
function free(A) {
    A.C.drop(); A.g.removeFromParent();
    for (const im of [...A.X.boards, A.X.sticks, A.X.phones]) if (im) { im.removeFromParent(); im.dispose(); }
    if (A.X.banner) { A.X.banner.removeFromParent(); A.X.banner.userData.tex.dispose(); A.X.banner.children[0].material.dispose(); } if (A.X.drum) A.X.drum.removeFromParent();
    if (A.X.mat) { A.X.mat.map.dispose(); A.X.mat.dispose(); }
}
/** They've had enough: each walks off his own way; the barrels go with them. */
function leave(A) {
    const p0 = me();
    if (!p0 || Math.hypot(p0.x - A.site.x, p0.z - A.site.z) > TUNE.seen || !A.C.alive()) { free(A); return; }
    A.gone = 0.01; A.g.removeFromParent(); if (A.X.banner) A.X.banner.visible = A.X.drum.visible = false; ST.leaving.push(A);
}
const keyOf = (run, s, k) => `${run.id}|${k}|${Math.round(s.x)},${Math.round(s.z)}|${run.st}|${N.phase(run)}|${N.loud(run, E.worldOf(run))}|${dayOn(run) ? 1 : 0}|` + run.fights.filter(f => f.on && f.left).map(f => f.who + f.k).join();
let lookT = 0;
function tend() {
    const p0 = me(), quiet = E.holy() || !E.live(), want = [];
    if (p0 && !quiet && (onFoot() || ctx.state === "playing")) for (const id of new Set(SG.sites.map(s => s.run))) {
        const run = E.runOf(id); if (!run || (N.phase(run) === "" && !dayOn(run))) continue;
        SG.sites.filter(s => s.run === id).forEach((s, k) => { const d = Math.hypot(s.x - p0.x, s.z - p0.z); if (d < TUNE.far) want.push({ s, k, run, d, key: keyOf(run, s, k) }); });
    }
    want.sort((a, b) => a.d - b.d); want.length = Math.min(want.length, TUNE.sites);
    for (const A of ST.scenes.slice()) if (!A.C.alive() || !want.some(w => w.key === A.key)) { ST.scenes.splice(ST.scenes.indexOf(A), 1); if (A.C.alive()) leave(A); else free(A); }
    for (const w of want) if (w.d < TUNE.near && !ST.scenes.some(A => A.key === w.key)) { const A = put(Object.assign({}, w.s, { key: w.key }), w.k, w.run); if (A) { A.key = w.key; ST.scenes.push(A); } else break; }
    // (whoever walks past turns his head: more of them the louder it is)
    for (const A of ST.scenes) { const run = E.runOf(A.run); if (!run || run.st === "over") continue; const n = N.loud(run, E.worldOf(run)), used = N.phase(run) === "used" || N.phase(run) === "always"; if (!used) ST.stats.noticed += crowdNotice(A.site.x, A.site.z, TUNE.notice, A.run + N.phase(run), p => (I.roll(p.id, A.run) < n * 0.17 ? (p.id % 3 ? "point" : "photo") : "")); }
}

// ── every frame: they walk to their places, stand, march; the signs follow their hands ──
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _y = new THREE.Vector3(0, 1, 0), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
const loopAt = (L, f) => {      // (a long thin loop: along, round, back, round) → [u, d, heading along (+1 / −1)]
    const w = Math.PI * L.b, per = 4 * L.a + 2 * w; let k = (((f % 1) + 1) % 1) * per;
    if (k < 2 * L.a) return [-L.a + k, -L.b, 0]; k -= 2 * L.a;
    if (k < w) { const t = k / L.b; return [L.a + Math.sin(t) * L.b, -Math.cos(t) * L.b, t]; } k -= w;
    if (k < 2 * L.a) return [L.a - k, L.b, Math.PI]; k -= 2 * L.a;
    const t = k / L.b; return [-L.a - Math.sin(t) * L.b, Math.cos(t) * L.b, Math.PI + t];
};
function move(A, dt) {
    const s = A.site, L = A.S.loop, p0 = me(), base = Math.atan2(-s.nz, s.nx); A.t += dt;      // (base: the heading of +u)
    const per = L ? 4 * L.a + 2 * Math.PI * L.b : 1; let hb = [0, 0, 0, 0], st = 0, ph = 0;
    A.C.peds.forEach((p, q) => {
        const o = A.Q[q]; if (p.stunt) return;      // (features/ruckus has him for a moment)
        if (A.gone) { const dir = (q % 2 ? 1 : -1) * (o.loop != null ? 1 : Math.sign(o.u || 1)), h = dir > 0 ? base : base + Math.PI; p.pose = ""; p.sit = p.chat = false; p.y = 0; p.go = TUNE.walk; p.h += wrap(h - p.h) * Math.min(1, dt * 5); p.x += Math.sin(p.h) * TUNE.walk * dt; p.z += Math.cos(p.h) * TUNE.walk * dt; return; }
        if (o.loop != null) {
            const [u, d0, a] = loopAt(L, o.loop + A.t * (A.S.day ? 0.95 : 0.85) / per), d = d0 + (o.lane || 0), w = at(s, u, 1.75 + d); p.x = w.x; p.z = w.z; p.h = base - a; p.go = 0.9; p.pose = o.hold ? "hold" : ""; p.lookAtT = 0; if (o.cheer) p.hopT = Math.sin(A.t * 2 + q) > 0.2 ? 0.1 : 0;
        } else if (!o.there) {
            const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz), v = TUNE.walk * (d > 5 ? 1.25 : 1);
            if (d < 0.08) { o.there = true; p.x = o.x; p.z = o.z; p.go = 0; p.pose = o.pose; p.sit = o.sit; p.chat = o.chat; } else { p.go = v; p.h += wrap(Math.atan2(dx, dz) - p.h) * Math.min(1, dt * 8); const k = Math.min(d, v * dt) / d; p.x += dx * k; p.z += dz * k; }
        } else {
            const mate = o.argue ? A.C.peds[q + 1] : null, f = o.face === "her" && p0 && Math.hypot(p0.x - p.x, p0.z - p.z) < 9 ? Math.atan2(p0.x - p.x, p0.z - p.z) : mate ? Math.atan2(mate.x - p.x, mate.z - p.z) : o.face === "prop" ? (() => { const c = at(s, 3.1, 2.2); return Math.atan2(c.x - p.x, c.z - p.z); })() : typeof o.face === "number" ? road(s) + o.face : Math.atan2(s.x - p.x, s.z - p.z);
            p.h += wrap(f - p.h) * Math.min(1, dt * 4);
            if (o.point && Math.sin(A.t * 0.7 + q * 2) > 0.55) p.pointT = 0.2;
            if (o.cheer) p.hopT = Math.sin(A.t * 1.6 + q * 1.9) > 0.35 ? 0.1 : 0;
        }
        if (o.first && q === 0) A.lead = p; if (o.first && q === 1 && A.X.banner && A.lead) { const b = A.X.banner, m = A.lead; b.position.set((m.x + p.x) / 2 + Math.sin(p.h) * 0.3, 1.02 + Math.abs(Math.sin(A.t * 3)) * 0.04, (m.z + p.z) / 2 + Math.cos(p.h) * 0.3); b.rotation.y = p.h; }
        if (o.drum && A.X.drum) { A.X.drum.position.set(p.x + Math.sin(p.h) * 0.36, 0.98 + Math.abs(Math.sin(A.t * 3)) * 0.03, p.z + Math.cos(p.h) * 0.36); A.X.drum.rotation.y = p.h; }
        const small = p.look === "kid" ? 0.72 : 1, fx = Math.sin(p.h), fz = Math.cos(p.h);
        if (p.pose === "hold" && A.X.sticks) {
            const cell = o.side > 0 ? 3 : q % 3, x = p.x + fz * 0.28 * small + fx * 0.12, z = p.z - fx * 0.28 * small + fz * 0.12, y = 2.02 * small + Math.abs(Math.sin(A.t * 3 + q)) * 0.05, h = o.loop != null ? road(s) + Math.sin(A.t * 1.6 + q) * 0.15 : p.h;
            const im = A.X.boards[cell]; im.setMatrixAt(hb[cell]++, _m.compose(_p.set(x, y, z), _q.setFromAxisAngle(_y, h), _s)); A.X.sticks.setMatrixAt(st++, _m.compose(_p.set(x, y - 0.5, z), _q, _s));
        }
        if (p.pose === "photo" && A.X.phones) A.X.phones.setMatrixAt(ph++, _m.compose(_p.set(p.x + fx * 0.44 * small, 1.42 * small, p.z + fz * 0.44 * small), _q.setFromAxisAngle(_y, p.h), _s));
    });
    A.X.boards.forEach((im, k) => { im.count = hb[k]; im.visible = hb[k] > 0; im.instanceMatrix.needsUpdate = true; });
    if (A.X.sticks) { A.X.sticks.count = st; A.X.sticks.instanceMatrix.needsUpdate = true; } if (A.X.phones) { A.X.phones.count = ph; A.X.phones.instanceMatrix.needsUpdate = true; }
}
hook("hud", dt => {
    if (!E.all().length && !ST.scenes.length && !ST.leaving.length) return;
    if (ctx.paused) return;
    if ((lookT -= dt) <= 0) { lookT = 0.6; tend(); }
    for (const A of ST.scenes) if (A.C.alive()) move(A, dt);
    for (const A of ST.leaving.slice()) { A.gone += dt; if (A.gone > 7 || !A.C.alive()) { free(A); ST.leaving.splice(ST.leaving.indexOf(A), 1); } else move(A, dt); }
    chatter(dt); join(dt);
});
const clear = () => { for (const A of ST.scenes.concat(ST.leaving)) free(A); ST.scenes = []; ST.leaving = []; };
on("town:leave", clear); on("title", clear);

// ── walking along with the parade: she's in it now; the drum ──
const IN = ["You're in it now. Wave! No, bigger. You're waving at a bus.", "Lulu's in the parade! What's it for? Nobody tell her, she's happy.", "Left, right. Left, right. You're doing the other one."];
function join(dt) {
    const A = ST.scenes.find(x => x.S.loop && x.S.loop.band), p0 = me(); if (!A || !p0) return;
    const D = A.C.peds.filter((p, q) => A.Q[q].drum)[0], d = D ? Math.hypot(D.x - p0.x, D.z - p0.z) : 99, b = Math.floor(A.t * 1.9);
    if (d < 26 && b !== A.beat) { A.beat = b; if (b % 4 !== 3) tone(b % 4 === 0 ? 74 : 96, 0.16, "sine", 0.13 * (1 - d / 30), 48); }
    if (!onFoot() || A.joined) return;
    A.inT = A.C.peds.some((p, q) => A.Q[q].loop != null && Math.hypot(p.x - p0.x, p.z - p0.z) < 1.7) ? (A.inT || 0) + dt : 0;
    if (A.inT > 2.5) { A.joined = true; const p = A.C.peds.find((x, q) => A.Q[q].loop != null && Math.hypot(x.x - p0.x, x.z - p0.z) < 2.5); if (p) crowdSay(p, IN[ST.turn++ % IN.length], 3.6); for (const x of A.C.peds) x.hopT = 1.6; emit("stat", { id: "bigideaParades", n: 1 }); emit("bigidea:joined", { id: A.run }); }
}

// ── what they say as she comes near: one at a time, each his own mind ──
function chatter(dt) {
    const p0 = me(); if (!p0 || !onFoot() || ctx.dialogOpen || (ST.sayT -= dt) > 0) return;
    const A = ST.scenes.find(x => Math.hypot(x.site.x - p0.x, x.site.z - p0.z) < TUNE.hear); if (!A) return;
    const L = A.C.peds.map((p, q) => [p, A.Q[q]]).filter(([p, o]) => (o.line || o.loop != null) && p.out && Math.hypot(p.x - p0.x, p.z - p0.z) < TUNE.hear); if (!L.length) return;
    const [p, o] = L[ST.turn++ % L.length], T = N.topicOf((E.runOf(A.run) || {}).idea || { do: "ban", what: "pigeons", where: "midwood", how: "own" }), text = o.loop != null && !A.S.day ? T.chant[ST.turn % T.chant.length] : o.line || "";
    ST.sayT = 1.2; if (!text || !H.bubbleOk(2.8, { who: p, text })) return;
    ST.sayT = TUNE.talk; crowdSay(p, text, 2.8);
}

// ── ✋ talk to them ──
const nearScene = () => { const p0 = me(); if (!onFoot() || !p0 || ctx.dialogOpen) return null; let b = null, bd = TUNE.spot; for (const A of ST.scenes) { const q = A.Q.findIndex(o => o.who), p = q >= 0 ? A.C.peds[q] : A.C.peds[0]; if (!p) continue; const d = Math.min(Math.hypot(p.x - p0.x, p.z - p0.z), Math.hypot(A.site.x - p0.x, A.site.z - p0.z)); if (d < bd) { bd = d; b = { A, p, o: A.Q[Math.max(0, q)] }; } } return b; };
let cur = null;
const spot = {
    r: TUNE.spot, short: "TALK",
    pos() { cur = nearScene(); return cur ? { x: cur.p.x, z: cur.p.z } : null; },
    label() { if (!cur) return ""; const f = cur.A.S.fight, r = E.runOf(cur.A.run); return r && r.part ? (f ? `💬 TALK TO ${f.name.toUpperCase()}` : `📐 YOURS AND ${r.name.toUpperCase()}'S`) : r && r.foreign ? `🗳️ ${r.name.toUpperCase()}'S IDEA: YES OR NO?` : r && r.by && !cur.A.S.day ? `💬 TALK TO ${r.name.toUpperCase()}` : f ? `💬 TALK TO ${f.name.toUpperCase()}` : cur.A.S.day ? "👋 WHAT'S GOING ON?" : "👀 WHAT'S EVERYBODY LOOKING AT?"; },
    act() { if (cur) talk(cur.A, cur.p); },
};
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });
export const spotForTest = spot;
const luck = p => LUCK.find(l => p >= l[0])[1];
/** What she'd say to them, as a row. */
export function rows(run, f) {
    const W = E.worldOf(run);
    return I.acts(run, f.who, W).map(a => ({ a, label: a.id === "change" ? `🤝 ${a.label}: ${I.gist(I.change(run.idea, f.who, W)[0])}, ${I.WHERE[I.change(run.idea, f.who, W)[0].where].say}` : a.id === "court" ? "⚖️ See them in Courtroom 2B" : `${{ talk: "💬", pay: "💰", lean: "😠" }[a.id]} ${a.label}${a.cost ? ` · ${a.cost} 💰` : ""} · ${luck(a.p)}` }));
}
const EATS = { feast: "Sit. Not there, that's Zev's, he's been in the bathroom since the soup. Eat. More. That wasn't eating, that was looking.", cookoff: "This one's mine, this one's hers. You like mine. Say it louder, she's right there.", picklefest: "Bite it. Hear that? That's a GOOD pickle. If it doesn't make a noise, it's a cucumber with problems." };
let busy = false;
/** "I have a better idea": the sentence opens with the opposite in it, once nobody's talking any more. */
const against = (run, n = 0) => setTimeout(() => { if (n > 40) return; if (ctx.dialogOpen || ctx.paused || !ctx.bigidea.open({ vs: run.id })) against(run, n + 1); }, 200);
export async function talk(A, p) {
    const run = E.runOf(A.run), f = A.S.fight && run && run.fights.find(x => x.who === A.S.fight.who && x.on && x.left); if (!run || busy) return;
    busy = true;
    const W = E.worldOf(run), face = f ? { face: faceSvg(f.who, f.name), emoji: I.INTERESTS[f.who].icon, color: "#6D4C41" } : { emoji: "👀", color: "#1565C0" };
    if (ctx.talkcam && p) try { ctx.talkcam.beat({ spot: true, get x() { return p.x; }, get z() { return p.z; }, hh: p.look === "kid" ? 1.15 : 1.62, face: () => {} }, 3); } catch (e) { /* no two-shot */ }
    try {
        const hear = async () => { for (let k = 0, said = 0; k < 6 && said < 2; k++) { const v = N.person(run, W, { town: SG.town }, ST.turn++); if (v) { said++; await say(v.name || "Somebody", v.say, { face: v.who ? faceSvg(v.who, v.name) : undefined, emoji: v.who ? I.INTERESTS[v.who].icon : "🧍", color: v.side < 0 ? "#B3261E" : "#1F7A45" }); } } };
        if (run.part && f) {      // (she's a partner in it: her own feet, her own coins; it counts on the next beat)
            const L = helpsOf(run, f.who), clip = { emoji: "📋", color: "#6D4C41" }, v = I.voices(run.idea, W).find(x => x.who === f.who);
            if (!L.length) { await say("The man with the clipboard", OTHERS.sentOnce, clip); return; }
            const i = await choose(f.name, (v && v.say) || I.FIGHTS[f.k].starts.split("{name}").join(f.name), L.map(a => `${{ talk: "💬", pay: "💰", lean: "😠" }[a.id]} ${a.label}${a.cost ? ` · ${a.cost} 💰` : ""} · ${luck(a.p)}`).concat(["‹ Not now"]), face); if (i < 0 || i >= L.length) return;
            const q = await help(run, f.who, L[i].id); ST.stats.answered++; await say("The man with the clipboard", q.say, clip); return;
        }
        if (run.foreign) {      // (another player's: everybody here lives with it, and says yes or no once)
            const done = voted(run) || run.part, V = done ? [] : [["👍 I'm for it", "yes"], ["👎 I'm against it", "no"]], clip = { emoji: "📋", color: "#6D4C41" };
            if (run.st === "on" && !run.pn && !run.asked && !run.part) V.push([`🤝 ${OTHERS.join}`, "join"]); if (!run.part && E.countersOf(run).length) V.push([`💡 ${OTHERS.vsLabel}`, "vs"]); const L = V.map(x => x[0]);
            const i = await choose(run.pn ? `${run.name} and ${run.pn}'s idea` : `${run.name}'s idea`, `${I.cap(I.gist(run.idea))}. ${I.cap(I.WHERE[run.idea.where].say)}. ${run.yes | 0} for, ${run.no | 0} against.${done ? " You've said your piece." : ""}`, L.concat(["💬 Ask what people think", "🚩 Report it", "‹ Walk on"]), { emoji: "🗳️", color: "#1565C0" });
            const j = i - L.length; if (i < 0 || j === 2) return;
            if (j < 0 && V[i][1] === "vs") { against(run); return; } if (j < 0) { const q = V[i][1] === "join" ? await joinIn(run) : await vote(run, i === 0); if (p) { if (V[i][1] !== "no") p.waveT = 1.6; else p.pointT = 1.2; } await say("The man with the clipboard", q.say, clip); }
            else if (j === 1) { await report(run); await say("The man with the clipboard", OTHERS.reported, clip); } else await hear();
            return;
        }
        if (run.by && !(f && A.S.day)) {      // (somebody else's idea: he's the one standing here, and she's for it or against it)
            const own = I.voices(run.idea, W).find(v => v.who === run.by) || {}, his = { face: faceSvg(run.by, run.name), emoji: I.INTERESTS[run.by].icon, color: "#1F7A45" }, L = I.sides_(run, E.world(run.town)), vs = E.countersOf(run).length > 0, lab = { yes: "👍", coins: "💰", sign: "✍️", argue: "💬", drop: "💰", lean: "😠" };
            const i = await choose(run.name, `${own.say || "It's a good idea."} So? Are you with me?`, L.map(a => `${lab[a.id]} ${a.label}${a.cost ? ` · ${a.cost} 💰` : ""}${a.p < 1 ? ` · ${luck(a.p)}` : ""}`).concat(vs ? [`💡 ${OTHERS.vsLabel}`] : [], ["‹ I'm only looking"]), his);
            if (vs && i === L.length) { against(run); return; } if (i < 0 || i >= L.length) return;
            const q = E.answerTheirs(run, L[i].id); ST.stats.answered++; if (p) { if (L[i].side > 0) p.waveT = 1.6; else p.pointT = 1.2; }
            await say(run.name, q.no != null ? "That's not enough. I counted it. It didn't take long." : q.say, his); return;
        }
        if (f) {
            const v = I.voices(run.idea, W).find(x => x.who === f.who), R = rows(run, f);
            const i = await choose(f.name, (v && v.say) || I.FIGHTS[f.k].starts.split("{name}").join(f.name), R.map(r => r.label).concat(["‹ Not now"]), face);
            if (i < 0 || i >= R.length) return;
            const a = R[i].a; if (a.id === "court") { try { ctx.pins.pingKind("court"); } catch (e) { /* no map */ } return; }
            const q = E.answerFight(run, f.who, a.id); ST.stats.answered++; emit("bigidea:face", { id: run.id, who: f.who, act: a.id, ok: q.ok });
            if (q.no) { await say(f.name, q.no === UI.broke ? "That's not enough. I counted it. It didn't take long." : q.no, face); return; }
            if (q.ok && p) p.waveT = 1.6; else if (p) p.pointT = 1.2;
            await say(f.name, q.say || (q.ok ? "Fine." : "No."), face);
            return;
        }
        const eat = ["feast", "cookoff", "picklefest"].includes(A.S.day) && !A.ate, o = [A.S.day ? "🎉 Ask whose idea it was" : "💬 Ask what they think", "🪧 Read all about it"].concat(eat ? ["🍽️ Have some"] : [], ["‹ Walk on"]), T = N.topicOf(run.idea);
        const i = await choose(A.S.day ? I.cap(I.gist(run.idea)) : T.signs[0], T.about, o, face);
        if (i === 0) await hear();
        if (eat && i === 2) { A.ate = true; try { ctx.perks && ctx.perks.give && ctx.perks.give("fed", { mins: 15, from: "bigidea" }); } catch (e) { /* no perks */ } await say("A lady with a spoon", EATS[A.S.day], { emoji: "🥄", color: "#2E7D32" }); }
        if (i === 1 && ctx.bigidea) ctx.bigidea.open({ run: run.id });
    } finally { busy = false; }
}
