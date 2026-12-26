// features/wallst/boiler.js — 📞 SHTICK & SONS SECURITIES: the boiler room (roadmap 77 B, the culture as a parody: a rented
// second floor above Nickel & Dime, up a side door on Gelt St). Rows of cheap desks + phones, THE SCRIPT on the wall, the
// sales board, a brass bell on a post (it swings when somebody closes one), the boss's glass office. ci/finance stages the job
// here (its calls, the morning speech, the bonus envelope): `ctx.wallst.room("boiler")`, `spots("boiler")`, addDesk /
// addRoomHook("boiler", …), and `ctx.wallst.boiler.board(rows)` writes the sales board. Cartoon; NPC marks only; nothing here
// is advice (the script says so, in very small letters).
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { defineInterior, pool } from "../interiors/engine.js";
import { drawLines, tone } from "../interiors/fx.js";
import { SHARED } from "../together/rooms.js";
import { kit, shell, sign, redraw } from "./kit.js";
import { ROOMS } from "./data.js";
import { runHooks, SPOTS } from "./hooks.js";
import { lineFor } from "./who.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
export const BOIL = { W: 14, D: 11, H: 3.6 };
ROOMS.boiler = "wallstBoiler";
SHARED[ROOMS.boiler] = () => "wallst";
kit("wallst_boilerkit", BOIL.D);
/** The desks: 3 rows × 4, each { x, z } = the chair (she / a caller sits facing +z, the phone in front). */
const DESKS = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) DESKS.push({ x: -4.8 + c * 2.2, z: -2.6 + r * 2.0, ry: 0, row: r, col: c });
SPOTS.boiler = { desks: DESKS.map(d => Object.assign({}, d)), desk: { x: DESKS[5].x, z: DESKS[5].z, ry: 0, hz: -0.9 }, bell: { x: 5.2, z: -2.4 }, board: { x: 0, z: 4.4 },
    speech: { x: 0, z: 4.0, ry: Math.PI }, office: { x: 4.9, z: 3.7, ry: Math.PI }, door: { x: 0, z: -BOIL.D / 2 + 0.6 } };
/** The sales board's rows: ci/finance writes them (ctx.wallst.boiler.board(rows)); until then, the floor's own names. */
const B = { rows: [["MOTTY", 41], ["SHMULY", 33], ["DOVID G.", 28], ["YOSSI B.", 19], ["THE NEW KID", 2]], room: null };
function boardArt(g, w, h, rows) {
    g.fillStyle = "#fdfcf7"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1565c0"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
    drawLines(g, "SALES BOARD — TODAY", w / 2, h * 0.12, h * 0.09, "#1565c0");
    const top = Math.max(1, ...rows.map(r => r[1] || 0));
    rows.slice(0, 6).forEach(([name, n], i) => { const y = h * (0.26 + i * 0.12); g.font = `700 ${h * 0.07}px "Comic Sans MS", Fredoka, Arial`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#263238"; g.fillText(String(name).slice(0, 12), w * 0.06, y);
        g.fillStyle = i === 0 ? "#e53935" : "#43a047"; g.fillRect(w * 0.42, y - h * 0.03, w * 0.42 * (n || 0) / top, h * 0.06); g.fillStyle = "#263238"; g.textAlign = "right"; g.fillText(String(n || 0), w * 0.95, y); });
}
const SCRIPT = ["THE SCRIPT", "1. SMILE WHILE YOU DIAL", "2. NEVER SAY \"NO\" — SAY \"NOT YET\"", "3. ASK ABOUT THEIR MOTHER", "4. URGENCY! (BUT POLITE)", "5. CLOSE. CLOSE. CLOSE.", "(nothing in this script is advice.)"];
const CALLS = ["Mr. Feinberg! Do you like money? Me too! Here's the thing…", "No no, it's not a pyramid, it's a… trapezoid of opportunity.", "Is your mother home? Even better — is your UNCLE home?", "Ten shares, twenty, who's counting? I'm counting. Twenty.", "I'm not shouting, this is my phone voice!", "Sir, I would never rush you. You have until the beep. *beep*"];
function buildBoiler(rt) {
    const { W, D, H } = BOIL, S = shell(rt, { W, D, H, floor: ["#9e8f78", "#8c7e69"], wall: "#e8e1cf", side: "#ddd5c0", front: "#cfc6b0", frontGlass: false, shine: false, tileM: 1.0 });
    S.group("desks");
    for (const d of DESKS) {
        S.box("#a1887f", d.x - 0.85, d.x + 0.85, 0.72, 0.76, d.z + 0.35, d.z + 1.05); S.box("#6d4c41", d.x - 0.8, d.x - 0.74, 0, 0.72, d.z + 0.4, d.z + 1.0); S.box("#6d4c41", d.x + 0.74, d.x + 0.8, 0, 0.72, d.z + 0.4, d.z + 1.0);
        S.box("#212121", d.x - 0.18, d.x + 0.18, 0.76, 0.84, d.z + 0.55, d.z + 0.8); S.box("#424242", d.x - 0.2, d.x + 0.05, 0.84, 0.88, d.z + 0.6, d.z + 0.7);     // the phone
        S.box("#fafafa", d.x + 0.3, d.x + 0.62, 0.76, 0.8 + ((d.row + d.col) % 3) * 0.03, d.z + 0.5, d.z + 0.9);                                           // the lead sheets
        S.box("#455a64", d.x - 0.22, d.x + 0.22, 0.42, 0.47, d.z - 0.22, d.z + 0.22); S.box("#455a64", d.x - 0.22, d.x + 0.22, 0.47, 0.9, d.z - 0.28, d.z - 0.22); S.box("#616161", d.x - 0.03, d.x + 0.03, 0, 0.42, d.z - 0.03, d.z + 0.03); S.box("#616161", d.x - 0.18, d.x + 0.18, 0, 0.03, d.z - 0.18, d.z + 0.18);      // (on its foot)
        S.col("d" + d.x + d.z, d.x - 0.85, d.x + 0.85, d.z + 0.35, d.z + 1.05);
    }
    // the boss's glass office (back right) + its desk; the bell on its brass post
    S.group("office");
    S.box("#5d4037", 4.0, 5.8, 0, 0.76, 4.0, 4.8); S.box("#3e2723", 3.95, 5.85, 0.76, 0.8, 3.95, 4.85);
    const glass = rt.own(new THREE.MeshStandardMaterial({ color: "#d7eef7", transparent: true, opacity: 0.28, depthWrite: false, roughness: 0.1 }));
    S.box(glass, 2.8, 2.86, 0, H - 0.2, 2.6, D / 2); S.box(glass, 2.8, W / 2, 0, H - 0.2, 2.56, 2.62);
    S.box("#90a4ae", 2.76, 2.9, 0, H - 0.2, 2.56, 2.7);
    S.col("officeDesk", 3.95, 5.85, 3.95, 4.85); S.col("officeA", 2.7, 2.95, 2.6, D / 2); S.col("officeB", 2.7, W / 2, 2.5, 2.7);
    S.box("#c9a227", 5.15, 5.25, 0, 1.9, -2.45, -2.35); S.box("#c9a227", 4.9, 5.5, 0, 0.06, -2.7, -2.1); S.col("bell", 4.9, 5.5, -2.7, -2.1);
    rt.pointLight("boiler", "#fff4dd", 6, 13).position.set(0, H - 0.6, 0);
    S.bake();
    { const g = new THREE.Group(); g.position.set(5.2, 1.95, -2.4); const m = S.M("#c9a227", { metalness: 0.7, roughness: 0.3 });
      const cup = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.1, 0.22, 0.26, 14, 1, true)), m); cup.material.side = THREE.DoubleSide; cup.position.y = -0.15; g.add(cup);
      g.name = "BoilerBell"; rt.add(g); rt.data.bell = g; rt.data.swing = 0; }
    // the ceiling fans (the room's always-moving thing) — two, slow
    rt.data.fans = [];
    for (const x of [-3, 2]) { const g = new THREE.Group(); g.position.set(x, H - 0.25, 0); for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(rt.own(new THREE.BoxGeometry(1.0, 0.03, 0.16)), S.M("#6d4c41")); b.position.set(Math.cos(k * Math.PI / 2) * 0.55, 0, Math.sin(k * Math.PI / 2) * 0.55); b.rotation.y = -k * Math.PI / 2; g.add(b); } g.name = "BoilerFan"; rt.add(g); rt.data.fans.push(g); }
    rt.data.board = sign(rt, 4.6, 2.0, -1.2, 2.0, D / 2 - 0.07, Math.PI, (g, w, h) => boardArt(g, w, h, B.rows));
    sign(rt, 2.2, 2.4, -W / 2 + 0.07, 1.9, 1.0, Math.PI / 2, (g, w, h) => { g.fillStyle = "#fff8e1"; g.fillRect(0, 0, w, h); SCRIPT.forEach((l, i) => drawLines(g, l, w / 2, h * (0.1 + i * 0.13), h * (i === 0 ? 0.09 : i === SCRIPT.length - 1 ? 0.035 : 0.05), i === 0 ? "#b71c1c" : "#263238", { maxW: w * 0.92 })); });
    sign(rt, 5.4, 0.45, -1.2, 3.25, D / 2 - 0.07, Math.PI, (g, w, h) => { g.fillStyle = "#e53935"; g.fillRect(0, 0, w, h); drawLines(g, "DIAL LIKE YOUR BUBBE IS WATCHING", w / 2, h / 2, h * 0.5, "#ffffff"); });
    sign(rt, 2.6, 0.5, 4.9, 3.0, D / 2 - 0.07, Math.PI, (g, w, h) => { g.fillStyle = "#212121"; g.fillRect(0, 0, w, h); drawLines(g, "MR. SHTICK — KNOCK FIRST", w / 2, h / 2, h * 0.45, "#ffd54f"); });
    sign(rt, 3.4, 0.6, 0, 3.0, -D / 2 + 0.08, 0, (g, w, h) => { g.fillStyle = "#1a237e"; g.fillRect(0, 0, w, h); drawLines(g, "SHTICK & SONS SECURITIES", w / 2, h / 2, h * 0.42, "#ffffff"); }, false);
    // the callers (three at their phones) + Mr. Shtick in his office
    const callers = [[0, "npcMan", "#eceff1"], [6, "npcWoman", "#90caf9"], [10, "npcMan", "#ffcc80"]];
    for (const [i, key, top] of callers) { const d = DESKS[i]; rt.person("caller" + i, key, { x: d.x, z: d.z, ry: 0 }, { name: "a caller on the phones", pose: { sit: true }, y: 0.02, faceLulu: false, collide: false, colors: { Top: top, Bottom: "#263238" } }); }
    rt.person("shtick", "npcMan", { x: 4.9, z: 5.1, ry: Math.PI }, { name: "Mr. Shtick (the boss)", colors: { Top: "#4e342e", Bottom: "#212121", Hair: "#212121" } });
    rt.every(7, 12, r2 => { const s = r2.byId["caller" + pick([0, 6, 10])]; if (s && !r2.busy) r2.bubble(pick(CALLS), s.p.obj, 2.6); });
    rt.every(20, 35, r2 => { if (r2.busy || !r2.data.bell) return; r2.data.swing = 2.5; tone(1180, 0.4, "sine", 0.06); const s = r2.byId.caller6; if (s) r2.bubble(pick(["CLOSED ONE! Ring it!", "DING! Another happy customer! I think he's happy. He hung up.", "Bell! BELL! Somebody ring the bell for me!"]), s.p.obj, 2.4); });
    rt.hot({ id: "script", x: -W / 2 + 1.1, z: 1.0, r: 1.1, label: "📜 Read the script", action: r2 => r2.say("", "THE SCRIPT. Rule 3: ask about their mother. Underneath, in very small letters: nothing in this script is advice.", { emoji: "📜", color: "#b71c1c" }) });
    rt.hot({ id: "salesboard", x: -1.2, z: 3.8, r: 1.3, label: "📊 Read the sales board", action: r2 => r2.say("", `The sales board. ${B.rows[0][0]} is on top with ${B.rows[0][1]}. THE NEW KID has ${B.rows[B.rows.length - 1][1]}. Somebody's drawn a little sad face next to him.`, { emoji: "📊", color: "#1565c0" }) });
    rt.hot({ id: "shtick", x: 4.9, z: 3.2, r: 1.2, who: "shtick", label: "🚪 Knock on the glass", action: r2 => r2.say("Mr. Shtick (the boss)", lineFor({ mayor: ["The MAYOR! In my humble shop! Sit, sit. Not there. That chair is for closers."], ceo: ["A real CEO! Tell your friends. Tell your RICH friends."], crook: ["I don't know you. I never met you. Close the door on your way out. Gently."], any: ["You want a job? Everybody wants a job. Can you talk? Can you talk FAST?", "Knock first. You knocked? Then come in. Then go out. I'm on a call."] }), { emoji: "🚪", color: "#4e342e", person: r2.byId.shtick }) });
    runHooks("boiler", rt);
    B.room = rt;
}
defineInterior({
    id: ROOMS.boiler, name: "Shtick & Sons Securities", short: "Shtick & Sons", emoji: "📞", title: "📞 SHTICK & SONS SECURITIES", tagline: "2nd floor · phones · a bell · a script",
    model: "wallst_boilerkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#e8e1cf", ceil: BOIL.H - 0.4,
    bounds: { x0: -BOIL.W / 2 + 0.35, x1: BOIL.W / 2 - 0.35, z0: -BOIL.D / 2 + 0.4, z1: BOIL.D / 2 - 0.35 },
    cam: { dist: 6.2, height: 3.4, lookY: 0.4 },
    build(rt) { buildBoiler(rt); },
    tick(rt, dt) {
        for (const f of rt.data.fans || []) f.rotation.y += dt * 1.8;
        if (rt.data.bell) { rt.data.swing = Math.max(0, (rt.data.swing || 0) - dt); rt.data.bell.rotation.z = rt.data.swing > 0 ? Math.sin((rt.t || 0) * 10) * 0.4 * Math.min(1, rt.data.swing) : 0; }
    },
    dispose() { B.room = null; },
});
/** ctx.wallst.boiler: the sales board (ci/finance's numbers) + ring the bell. */
export const boilerApi = {
    /** rows: [[name, number], …] (top first) — the board redraws if the room is open. */
    board(rows) { if (Array.isArray(rows) && rows.length) { B.rows = rows.map(r => [String(r[0]), +r[1] || 0]); if (B.room && B.room.data.board) redraw(B.room.data.board, (g, w, h) => boardArt(g, w, h, B.rows)); } return B.rows.slice(); },
    ring() { if (B.room) { B.room.data.swing = 2.5; tone(1180, 0.4, "sine", 0.06); emit("wallst:boilerbell", {}); return true; } return false; },
};
