// features/appschool/room.js — 🌱 THE GREENHOUSE at Kumquat Park (roadmap 82): one glass room on the interiors engine, built from boxes like the
// park's other rooms (campus/rooms.js lends its kit), walked into from its own door on the plaza (campus/doors.js › DOORS).
//   Mrs. Kern at the potting table (she ASKS: a lesson, one again, what is a pip…) · Yanky the intern, who waters everything ·
//   HER SHELF: a pot for every lesson, with what grew in it and her app's name on the stake
// After a lesson the phone goes down and Yanky tries the app she just made; its pip comes up on the table between them.
// Open whenever it isn't Shabbos / Yom Tov (plants keep no office hours). Everybody in the park shares the room; the shelf is her own.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { defineInterior, current } from "../interiors/engine.js";
import { canvasPlane, drawLines, roundRect, tone, sfx } from "../interiors/fx.js";
import { bakeGroup } from "../interiors/dress.js";
import { kit, shell, sign } from "../campus/rooms.js";
import { DOORS } from "../campus/doors.js";
import { GREEN } from "../campus/data.js";
import { isShut } from "../campus/life.js";
import { SHARED } from "../together/rooms.js";
import { COACH } from "../apps/workshop.js";
import { ROOM, L, PLACE } from "./data.js";
import { LESSONS, lesson, KERN, YANKY } from "./lessons.js";
import { next, coachDebug } from "./coach.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const W = 11, D = 9.5, H = 4.4, LEAF = ["#4caf50", "#43a047", "#66bb6a", "#388e3c"];
const S = () => coachDebug.S;
SHARED[ROOM] = () => "kumquat";
kit("appschool_greenkit", D);

// ── plants ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const G = {};
const geo = () => { if (!G.pot) { G.pot = new THREE.CylinderGeometry(0.15, 0.11, 0.24, 12); G.rim = new THREE.CylinderGeometry(0.17, 0.17, 0.06, 12); G.soil = new THREE.CylinderGeometry(0.145, 0.145, 0.02, 12); G.leaf = new THREE.IcosahedronGeometry(1, 0); G.ball = new THREE.IcosahedronGeometry(1, 1); G.stem = new THREE.CylinderGeometry(0.012, 0.018, 1, 6); } return G; };
/** A pot with what grew in it. stage 0 soil · 0.5 a sprout · 1 grown, with a kumquat. → { g, plant } (the plant scales up from the soil) */
function potted(St, stage = 0, s = 1, clay = "#c96f3b") {
    const g = new THREE.Group(), plant = new THREE.Group(), q = geo(), add = (to, ge, c, x, y, z, sx = 1, sy = 1, sz = 1, rz = 0, ry = 0) => { const m = new THREE.Mesh(ge, St.M(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(0, ry, rz); m.castShadow = true; to.add(m); return m; };
    add(g, q.pot, clay, 0, 0.12, 0); add(g, q.rim, "#d98452", 0, 0.24, 0); add(g, q.soil, "#4e3626", 0, 0.262, 0);
    plant.position.y = 0.26;
    if (stage > 0) {
        const h = stage >= 1 ? 0.52 : 0.2, pairs = stage >= 1 ? 4 : 1;
        add(plant, q.stem, "#4e8a3a", 0, h / 2, 0, 1.2, h, 1.2);
        for (let i = 0; i < pairs; i++) { const y = h * (0.35 + 0.65 * (i + 1) / pairs), a = i * 1.35, r = 0.1 - i * 0.012; for (const k of [0, Math.PI]) add(plant, q.leaf, LEAF[(i + (k ? 1 : 0)) % 4], Math.cos(a + k) * r, y, Math.sin(a + k) * r, 0.11 - i * 0.012, 0.028, 0.055, 0.35, -(a + k)); }
        if (stage >= 1) for (const [x, y, z] of [[0.13, 0.3, 0.07], [-0.12, 0.42, 0.05], [0.03, 0.5, -0.11]]) add(plant, q.ball, "#ff8a3d", x, y, z, 0.05, 0.055, 0.05);
    }
    g.add(plant); g.scale.setScalar(s);
    return { g, plant };
}
/** The little sign in a pot: her app's color + its name. */
function stake(rt, name, colour) {
    const p = canvasPlane(rt.set, 0.34, 0.2, (g, w, h) => { g.fillStyle = colour || "#7A6FD6"; roundRect(g, 0, 0, w, h, h * 0.18); g.fill(); drawLines(g, String(name || "").slice(0, 20), w / 2, h / 2, h * 0.3, "#ffffff", { maxW: w * 0.9 }); }, { px: 256, lit: true, double: true });
    p.mesh.material.transparent = true; return p.mesh;
}
/** Which app grew from a lesson (it may be gone, or renamed since). */
function appOf(id) { try { const d = ctx.apps.debug.WS.byId(S().apps[id]); return d ? { name: d.name, colour: d.colour } : null; } catch (e) { return null; } }

/** Her shelf: one pot a lesson; drawn again when one has grown. */
function fillShelf(rt) {
    const St = rt.data.St, old = rt.data.shelf; if (old) old.removeFromParent();
    const g = new THREE.Group(); LESSONS.forEach((l, i) => {
        const done = !!S().done[l.id], P = potted(St, done ? 1 : 0, 1.15), z = -0.9 + i * 0.9; P.g.position.set(0, 0, z); g.add(P.g);
        const a = appOf(l.id); if (done) { const st = stake(rt, a ? a.name : l.name, a && a.colour); st.position.set(-0.24, 0.2, z); st.rotation.y = -Math.PI / 2; g.add(st); }
    });
    g.position.set(W / 2 - 0.55, 1.06, 0.6); rt.set.add(g); rt.data.shelf = g;
}

// ── the room ────────────────────────────────────────────────────────────────────────────────────────────────────────
function outside(g, w, h, k) {
    // the park through the panes: sky, the Rind's roofline, trees; white frames
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#8fcbe8"); sky.addColorStop(0.65, "#dff2f7"); sky.addColorStop(1, "#cfe6b8"); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = "#eee9df"; g.fillRect(0, h * 0.5, w, h * 0.12); g.fillStyle = "#9fd3ea"; for (let x = w * 0.01; x < w; x += w * 0.045) g.fillRect(x, h * 0.525, w * 0.032, h * 0.07);
    for (let i = 0; i < 16; i++) { const x = w * ((i * 0.137 + k * 0.21) % 1), r = h * (0.07 + (i % 4) * 0.022); g.fillStyle = ["#5da14c", "#74b85c", "#4d8f45"][i % 3]; g.beginPath(); g.arc(x, h * 0.68 - r * 0.2, r, 0, 7); g.fill(); }
    g.fillStyle = "#86c05a"; g.fillRect(0, h * 0.7, w, h * 0.14); g.fillStyle = "#b5654a"; g.fillRect(0, h * 0.84, w, h * 0.16); g.strokeStyle = "rgba(0,0,0,.12)"; g.lineWidth = 2; for (let y = h * 0.84; y < h; y += h * 0.04) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = "#ffffff"; const n = Math.round(w / h * 3); for (let i = 0; i <= n; i++) g.fillRect(i * (w / n) - 6, 0, 12, h * 0.85); g.fillRect(0, h * 0.4, w, 9); g.fillRect(0, h * 0.82, w, 16);
}
function build(rt) {
    const St = shell(rt, { W, D, H, floor: ["#c98d6b", "#b57a5a"], wall: "#e9f4ec", side: "#e9f4ec", strips: false, shine: false }), { box, group, col, M } = St;
    rt.data.St = St;
    sign(rt, W - 0.1, H - 0.05, 0, H / 2, D / 2 - 0.03, Math.PI, (g, w, h) => outside(g, w, h, 0), false);
    sign(rt, D - 0.1, H - 0.05, -W / 2 + 0.03, H / 2, 0, Math.PI / 2, (g, w, h) => outside(g, w, h, 1), false);
    sign(rt, D - 0.1, H - 0.05, W / 2 - 0.03, H / 2, 0, -Math.PI / 2, (g, w, h) => outside(g, w, h, 2), false);
    sign(rt, W - 0.1, H - 0.05, 0, H / 2, -D / 2 - 0.35, 0, (g, w, h) => outside(g, w, h, 3), false);
    // ribs of the glass roof
    group("ribs"); for (let z = -D / 2 + 1.2; z < D / 2; z += 1.9) box("#ffffff", -W / 2, W / 2, H - 0.1, H, z - 0.05, z + 0.05);
    for (const x of [-2.6, 2.6]) box("#ffffff", x - 0.05, x + 0.05, H - 0.16, H - 0.06, -D / 2, D / 2);
    // the potting table in the middle back: Mrs. Kern stands behind it
    group("table"); box("#a9784f", -1.7, 1.7, 0.84, 0.92, 1.35, 2.35); box("#8d6040", -1.6, 1.6, 0.2, 0.26, 1.45, 2.25);
    for (const x of [-1.6, 1.6]) for (const z of [1.45, 2.25]) box("#8d6040", x - 0.05, x + 0.05, 0, 0.84, z - 0.05, z + 0.05);
    col("table", -1.75, 1.75, 1.3, 2.4);
    box("#4e3626", -1.45, -0.75, 0.92, 1.0, 1.55, 2.05); box("#cfd8dc", -1.5, -0.7, 0.92, 0.98, 1.5, 2.1);          // a tray of soil
    // (the tin of cookies: hers. nobody has seen it open)
    box("#5c6bc0", 1.15, 1.5, 0.92, 1.1, 1.75, 2.1); box("#c5cae9", 1.13, 1.52, 1.1, 1.13, 1.73, 2.12);
    // the long bench on the left: rows of seedlings
    group("bench"); box("#a9784f", -W / 2 + 0.3, -W / 2 + 1.2, 0.8, 0.88, -2.6, 3.4); for (const z of [-2.4, 0.4, 3.2]) box("#8d6040", -W / 2 + 0.4, -W / 2 + 1.1, 0, 0.8, z - 0.06, z + 0.06); col("bench", -W / 2, -W / 2 + 1.3, -2.7, 3.5);
    // her shelf on the right
    group("shelf"); box("#a9784f", W / 2 - 0.9, W / 2 - 0.15, 0.98, 1.05, -0.85, 2.1); for (const z of [-0.7, 1.95]) box("#8d6040", W / 2 - 0.8, W / 2 - 0.25, 0, 0.98, z - 0.05, z + 0.05); box("#a9784f", W / 2 - 0.8, W / 2 - 0.25, 0.35, 0.4, -0.8, 2.05);
    col("shelf", W / 2 - 1, W / 2, -0.95, 2.2);
    sign(rt, 1.9, 0.42, W / 2 - 0.1, 2.35, 0.6, -Math.PI / 2, (g, w, h) => { g.fillStyle = "#2f5d3a"; roundRect(g, 0, 0, w, h, 20); g.fill(); drawLines(g, "LULU'S SHELF", w / 2, h * 0.54, h * 0.5, "#fffbf2"); });
    // stools, sacks of soil, the hose reel
    group("bits"); for (const [x, z] of [[-2.3, 1.9], [2.3, 1.8]]) { box("#ff8a3d", x - 0.2, x + 0.2, 0.46, 0.52, z - 0.2, z + 0.2); for (const [a, b] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) box("#8d6040", x + a - 0.02, x + a + 0.02, 0, 0.46, z + b - 0.02, z + b + 0.02); }
    col("st1", -2.5, -2.1, 1.7, 2.1); col("st2", 2.1, 2.5, 1.6, 2);
    for (const [x, z, y] of [[3.9, 3.9, 0], [4.5, 3.7, 0], [4.2, 3.85, 0.3]]) box("#d7c29a", x - 0.35, x + 0.35, y, y + 0.3, z - 0.25, z + 0.25); col("sacks", 3.4, 5.2, 3.3, 4.6);
    // the recipe on the back wall: where Pip was written
    sign(rt, 2.5, 1.75, 0, 2.55, D / 2 - 0.08, Math.PI, (g, w, h) => {
        g.fillStyle = "#8d6040"; g.fillRect(0, 0, w, h); g.fillStyle = "#fffaf0"; g.fillRect(w * 0.03, h * 0.045, w * 0.94, h * 0.91);
        g.fillStyle = "rgba(196,140,60,.28)"; g.beginPath(); g.arc(w * 0.82, h * 0.74, h * 0.13, 0, 7); g.fill();
        drawLines(g, "NOODLE KUGEL (8 people)", w / 2, h * 0.17, h * 0.1, "#5d4037");
        const st = ["1 lb noodles", "4 eggs", "Heshy? 6 eggs"]; st.forEach((t, i) => { g.textAlign = "left"; g.font = `600 ${h * 0.075}px Fredoka, Arial`; g.fillStyle = "#6d5a4a"; g.fillText(t, w * 0.08, h * (0.33 + i * 0.105)); });
        g.font = `700 ${h * 0.085}px Fredoka, Arial`; g.fillStyle = "#2f7d4a"; ["button \"More\" do", "  kugel = kugel + 1", "end"].forEach((t, i) => g.fillText(t, w * 0.3, h * (0.66 + i * 0.115)));
        g.textAlign = "center";
    });
    rt.pointLight("green", "#fff6df", 8, 15).position.set(0, H - 0.9, -0.6); rt.pointLight("green2", "#eaffdf", 4, 8).position.set(0, H - 1.4, 2.6);
    St.bake();
    // seedlings on the bench, bushes in the corners, baskets overhead (one mesh each group)
    const many = new THREE.Group(), put = (o, x, y, z, ry = 0) => { o.updateMatrixWorld(true); o.traverse(m => { if (m.isMesh) { const c = new THREE.Mesh(m.geometry, m.material); c.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z).multiply(m.matrixWorld)); many.add(c); } }); };
    for (let i = 0; i < 9; i++) for (const k of [0, 1]) { if ((i * 3 + k) % 7 === 6) continue; put(potted(St, (i * 5 + k * 3) % 4 === 0 ? 1 : (i + k) % 3 ? 0.5 : 0, 0.8 + ((i * 3 + k) % 3) * 0.12, k ? "#b5654a" : "#c96f3b").g, -W / 2 + 0.52 + k * 0.42, 0.88, -2.35 + i * 0.68, i); }
    const bush = (x, z, s) => { const o = new THREE.Group(), q = geo(); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.32 + (i % 3) * 0.12, m = new THREE.Mesh(q.leaf, M(LEAF[i % 4])); m.position.set(Math.cos(a) * r, 0.7 + (i % 5) * 0.24, Math.sin(a) * r); m.scale.set(0.34, 0.2, 0.26); m.rotation.set(0.3, a, 0.5); o.add(m); } const p = new THREE.Mesh(q.pot, M("#5f8f6b")); p.scale.set(2.6, 2.4, 2.6); p.position.y = 0.29; o.add(p); o.position.set(x, 0, z); o.scale.setScalar(s); bakeGroup(rt, o); rt.add(o); };          // (each corner bush by itself: baked in with all the plants it was too big a thing to fade, and stood across whoever spoke)
    bush(-4.6, 4.0, 1.25); bush(-4.5, -3.9, 1); bush(4.6, -3.7, 1.15); bush(2.9, 4.2, 0.9); col("b1", -5.4, -4, 3.5, 4.7); col("b2", -5.4, -4, -4.6, -3.4); col("b3", 4, 5.4, -4.6, -3.2); col("b4", 2.5, 3.3, 3.8, 4.6);
    for (const [x, z] of [[-3.7, 3.7], [3.5, 3.9], [4.3, -1.9]]) { const q = geo(), o = new THREE.Group(); for (let i = 0; i < 8; i++) { const a = i * 0.785, m = new THREE.Mesh(q.leaf, M(LEAF[i % 4])); m.position.set(Math.cos(a) * 0.24, -0.02 - (i % 3) * 0.13, Math.sin(a) * 0.24); m.scale.set(0.15, 0.17, 0.1); m.rotation.y = -a; o.add(m); } const b = new THREE.Mesh(q.pot, M("#a9784f")); b.scale.set(1.7, 0.9, 1.7); o.add(b); const c = new THREE.Mesh(q.stem, M("#8d7a6a")); c.scale.set(0.6, 1.1, 0.6); c.position.y = 0.6; o.add(c); put(o, x, 3.05, z); }
    bakeGroup(rt, many); rt.set.add(many);
    fillShelf(rt);
    // the pot on the table: what she is growing now
    const T = potted(St, 0, 1.25); T.g.position.set(0.15, 0.92, 1.6); rt.set.add(T.g); rt.data.table = T; rt.data.grow = 0;

    rt.person("kern", "homesBubbe", { x: 0.1, z: 2.95, ry: Math.PI }, { name: KERN, colors: { Top: "#4f8a4c", Bottom: "#3e4a3a", Hair: "#cfc9d6" } });
    { const hd = rt.byId.kern.p.limbs.Head || rt.byId.kern.p.obj, pc = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 6)), M("#ff8a3d")); pc.rotation.set(0, 0, 1.15); pc.position.set(0, rt.byId.kern.p.limbs.Head ? 0.36 : 1.5, -0.1); hd.add(pc); }          // (a pencil through the bun)
    const y = rt.person("yanky", "npcMan", { x: -3.55, z: 0.9, ry: -Math.PI / 2 }, { name: YANKY, colors: { Top: "#f4f1ea", Bottom: "#37474f" }, faceLulu: false, scale: 0.94 });
    // (his watering can)
    const can = new THREE.Group(), cb = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.09, 0.1, 0.18, 10)), M("#4a90d9")), sp = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.015, 0.03, 0.24, 6)), M("#4a90d9")); sp.position.set(0, 0.04, 0.16); sp.rotation.x = 0.9; can.add(cb, sp); rt.hold(y.p, can, { y: -0.5, z: 0.06 }); rt.data.can = can;
    rt.data.homeY = { x: -3.55, z: 0.9, ry: -Math.PI / 2 };
    rt.every(9, 15, r => { const s = r.byId.yanky; if (s && !r.busy && !r.data.trying) r.bubble(pick(L.yankyIdle), s.p.obj, 2.6); });
    rt.every(16, 24, r => { const s = r.byId.kern; if (s && !r.busy && !r.data.trying) r.bubble(pick(L.kernIdle), s.p.obj, 2.2); });
    rt.hot({ id: "kern", x: 0.1, z: 0.55, r: 1.5, who: "kern", label: "🌱 Talk to Mrs. Kern", enabled: () => !rt.data.opening, action: r => talk(r) });
    rt.hot({ id: "yanky", x: -3.0, z: 0.2, r: 1.2, who: "yanky", label: "💬 Yanky", action: r => r.say(YANKY, pick(L.yanky), { emoji: "🧑", color: "#FF8A3D", person: r.byId.yanky }) });
    rt.hot({ id: "shelf", x: W / 2 - 1.5, z: 0.6, r: 1.2, label: "Look at your shelf", action: r => { const n = Object.keys(S().done).length; return r.say("", n ? `${n === 1 ? "One pot" : n === 2 ? "Two pots" : "Three pots"} on your shelf: ${LESSONS.filter(l => S().done[l.id]).map(l => (appOf(l.id) || l).name).filter((x, i, a) => a.indexOf(x) === i).map(x => "“" + x + "”").join(", ")}.${n < LESSONS.length ? " The rest is still soil." : " Every one of them came up."}` : L.shelf0, { emoji: "🌱", color: "#2F7D4A" }); } });
    COACH.room = done;
}

// ── Mrs. Kern asks ──────────────────────────────────────────────────────────────────────────────────────────────────
const who = rt => ({ emoji: "👵", color: "#2F7D4A", person: rt.byId.kern });
/** Does she hold a phone that runs apps? (else the classroom's comes along) */
const needsPhone = () => !ctx.apps || ctx.apps.tier() < 1;
async function talk(rt) {
    const o = who(rt), s = S(), first = !s.met;
    if (first) { for (const t of L.meet) await rt.say(KERN, t, o); s.met = 1; saveSoon(); emit("stat", { id: "metKern", n: 1 }); }
    for (let n = 0; n < 6 && !rt.disposed; n++) {
        const at = s.at && lesson(s.at.les), nx = next(), done = Object.keys(s.done).length, rows = [];
        if (at) rows.push(["go", `Go on: ${at.name}`]); else if (nx) rows.push(["go", done ? `Next: ${nx.name}` : "Make an app (3 minutes)"]);
        if (done) rows.push(["again", "Do one again"]);
        if (!done) rows.push(["pip", "What's a pip?"]);
        if (!s.whoY) rows.push(["yanky", "Who's that with the watering can?"]);
        rows.push(["no", "Not now"]);
        const i = await rt.choose(KERN, first && !n ? L.askNew : n ? "What else?" : pick(L.ask), rows.map(r => r[1]), o), w = (rows[i] || ["no"])[0];
        if (w === "no") { if (done) await rt.say(KERN, L.back[0], o); return; }
        if (w === "pip") { await rt.say(KERN, L.whatPip, o); continue; }
        if (w === "yanky") { s.whoY = 1; saveSoon(); await rt.say(KERN, L.whoYanky, o); continue; }
        if (PLACE.desk) { if (needsPhone() && !s.loan && !s.told) { s.told = 1; saveSoon(); await rt.say(KERN, L.noPhone, o); } }          // (features/computer: the lesson is at the classroom's computer)
        else if (needsPhone() && !s.loan) { for (const t of L.loan) await rt.say(KERN, t, o); s.loan = 1; saveSoon(); sfx.coin && tone(660, 0.08, "triangle", 0.08, 880); }
        if (w === "again") return openSoon(rt, "page");
        const l = at || nx; if (!at) for (const t of l.hello) await rt.say(KERN, t, o);
        return openSoon(rt, l.id);
    }
}
/** The phone comes up the moment the talk is over (it can't open while somebody is speaking). */
function openSoon(rt, id) {
    let n = 0; rt.data.opening = true;          // (…and doesn't start the talk again)
    const go = () => { if (rt.disposed || current() !== rt || n++ > 80) { rt.data.opening = false; return; } if (!PLACE.open(ctx, { school: { id, spoken: true } })) setTimeout(go, 60); else rt.data.opening = false; };
    setTimeout(go, 380);          // (the press that ended the talk must not land on the phone)
}

// ── a lesson is done: Yanky tries it ────────────────────────────────────────────────────────────────────────────────
function done(fin) {
    const rt = current(); if (!rt || rt.def.id !== ROOM || rt.disposed || !ctx.phone) return false;
    // (behind the phone he has come over; the pot on the table is hers)
    const y = rt.byId.yanky, Lu = rt.lulu.obj.position; rt.data.trying = true; if (PLACE.desk) PLACE.close(ctx);          // (she is up, beside the classroom's computer: he comes to look over her shoulder)
    const side = Lu.x > 0.4 ? -1 : 1; if (PLACE.desk) y.p.obj.position.set(Lu.x - 0.25, 0, Lu.z - 1.2); else y.p.obj.position.set(Lu.x + side * 1.15, 0, Math.min(Lu.z + 0.25, 0.95)); y.p.obj.rotation.y = Math.atan2(Lu.x - y.p.obj.position.x, Lu.z - y.p.obj.position.z);
    if (rt.data.can) rt.data.can.visible = false;
    if (!PLACE.desk) PLACE.close(ctx);
    let n = 0; const go = () => { if (rt.disposed) return; if (ctx.paused || ctx.dialogOpen) { if (n++ < 60) setTimeout(go, 60); return; } tried(rt, fin).catch(e => console.error("[appschool] tried", e)).then(() => { rt.data.trying = false; rt.data.goY = rt.data.homeY; if (rt.data.can) rt.data.can.visible = true; }); };
    setTimeout(go, 60);
    return true;
}
async function tried(rt, fin) {
    const o = who(rt), oy = { emoji: "🧑", color: "#FF8A3D", person: rt.byId.yanky };
    // the pip comes up
    const T = rt.data.table, P = potted(rt.data.St, 1, 1.25); P.g.position.copy(T.g.position); T.g.removeFromParent(); rt.set.add(P.g); rt.data.table = P; P.plant.scale.setScalar(0.01); rt.data.grow = 0.01;
    const st = stake(rt, fin.app, fin.colour); st.position.set(0.02, 0.33, -0.2); st.rotation.y = Math.PI; P.g.add(st);
    tone(523, 0.1, "triangle", 0.1); tone(659, 0.1, "triangle", 0.1, 0, 0.12); tone(784, 0.18, "triangle", 0.1, 0, 0.24);
    rt.burst(new THREE.Vector3(P.g.position.x, 1.5, P.g.position.z), ["#ff8a3d", "#66bb6a", "#ffd54f"], 16, 1.8, 0.05);
    fillShelf(rt);
    for (const [w, t] of fin.lines) await rt.say(w === "kern" ? KERN : YANKY, t, w === "kern" ? o : oy);
    if (rt.disposed) return;
    const nx = next();
    if (!nx) return void await rt.say(KERN, lesson(fin.les).after || L.back[0], o);
    const i = await rt.choose(KERN, "Another one? The next one goes on from there.", [`Next: ${nx.name}`, "That's enough for today"], o);
    if (i === 0) { for (const t of nx.hello) await rt.say(KERN, t, o); openSoon(rt, nx.id); } else await rt.say(KERN, L.back[0], o);
}
function tick(rt, dt) {
    const T = rt.data.table; if (T && rt.data.grow > 0 && rt.data.grow < 1) { rt.data.grow = Math.min(1, rt.data.grow + dt / 1.1); const u = rt.data.grow, k = 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2); T.plant.scale.setScalar(Math.max(0.01, k)); }
    // Yanky walks back to his bench (and tips the can over whatever is nearest)
    const y = rt.byId.yanky, g = rt.data.goY; if (!y) return;
    if (g) {
        const p = y.p.obj.position, dx = g.x - p.x, dz = g.z - p.z, d = Math.hypot(dx, dz);
        if (d < 0.08) { rt.data.goY = null; y.pose.walk = 0; y.p.obj.rotation.y = g.ry; } else { const v = Math.min(d, 1.2 * dt); p.x += dx / d * v; p.z += dz / d * v; y.pose.walk = 1.2; y.p.obj.rotation.y = Math.atan2(dx, dz); }
    }
}
defineInterior({
    id: ROOM, name: "the greenhouse", short: "the greenhouse", emoji: "🌱", title: "🌱 THE GREENHOUSE", tagline: "apps grown here",
    model: "appschool_greenkit", models: ["npcMan", "homesBubbe"], music: "../story-relax.mp3", light: "indoor", sky: "#cfe9f4", ceil: H - 0.3,
    bounds: { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 }, cam: { dist: 6.2, height: 3.6, lookY: 0.4 },
    build, tick,
});
/** Its door on the plaza (index.js: only while the lessons are on — else the greenhouse stands there locked, without a door to try). */
export function openDoor() { if (!DOORS.some(x => x.id === "green")) DOORS.push({ id: "green", room: ROOM, x: GREEN.door.x, z: GREEN.door.z, nx: 0, nz: 1, name: "the Greenhouse", open: () => !isShut(), shut: () => L.shut }); }
export const roomDebug = { talk, done, fillShelf, openSoon };
