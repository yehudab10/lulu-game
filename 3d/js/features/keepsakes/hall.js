// features/keepsakes/hall.js — THE CITY HALL IN HER TOWN SINCE THEN (fetched only for whoever has something to remember: index.js)
//   outside  the sign over the door says another number, and the clock on the tower goes: the regular model has both painted on (one merged mesh, one sign sheet), so a new sign and a new dial hang a hand's breadth in front of the old ones
//   inside   the room itself is features/cityhall/lobby.js; it asks ctx.keepsakes.hall(town) for what's different: the number, who waits, what the dusty sign says, a line or two
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { hourNow } from "../../core/daytime.js";
import { models } from "../../models.js";
import { HALL_KEY } from "../cityhall/models.js";
import { TOWNS, WAITING, TICKET, PASS } from "../cityhall/data.js";
import { Atlas } from "../town/kit.js";

const TOWN = "midwood", NOW = 39, LATE = 9;          // (minutes the clock is behind)
export const HIS = "A man holding ticket 38";
const D = { how: "", obj: null, dial: null, hands: [], at: "", shown: null };

// ── inside ──
const others = WAITING.filter(w => w.name !== HIS), KNITS = "A lady knitting";
const pulls = TICKET.pulls.filter(l => !/38/.test(l));
const HERS = {
    now: NOW, tagline: `Now serving: ${NOW}`, back: "BACK",
    // (the lady who knits is always there now, on what he left her; beside her whoever else has all day)
    waiting: () => { const o = others.filter(w => w.name !== KNITS); return [o[Math.floor(Math.random() * o.length)], { ...others.find(w => w.name === KNITS), line: "He went. Just like that. He left me the cushion.", cushion: "#2f5a43" }]; },
    pulls: pulls.map(l => l.replace("37", NOW)),
    closed: ["The sign says BACK. Somebody wiped the rest off.", "BACK. That's all it says now. There's nobody there."],
    pass: PASS.map(l => (/ten to five/.test(l) ? "The clock on the tower is going. It's nine minutes wrong. But it's GOING." : l)),
};
/** Any other town's: as ever, only that he isn't sitting there */
const ELSE = { waiting: () => others.slice().sort(() => Math.random() - 0.5).slice(0, 2), pulls };
/** What's different in that town's city hall, or null: nothing */
ctx.keepsakes.hall = town => (D.how ? (town === TOWN ? HERS : ELSE) : null);

// ── outside ──
/** The middle of the dial and its front, in the model's own metres (cityhall/models.js: the drum's clock) */
const DIAL = { y: 10.2, z: 0.98, r: 1.25 };
function face() {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#FFFDF5"; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.fillStyle = "#2b1d14";
    for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 6 * Math.PI); g.fillRect(i % 3 ? -3 : -5, -116, i % 3 ? 6 : 10, 24); g.restore(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function build() {
    const g = D.obj = new THREE.Group(), T = TOWNS[TOWN]; g.name = "KeepHall"; const map = face(), disc = new THREE.CylinderGeometry(DIAL.r, DIAL.r, 0.12, 32).rotateX(Math.PI / 2);
    // (the round end that looks at the street carries the picture)
    const P = disc.attributes.position, U = disc.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, 0.5 + P.getX(i) / DIAL.r / 2, 0.5 + P.getY(i) / DIAL.r / 2);
    D.dial = new THREE.Mesh(disc, new THREE.MeshStandardMaterial({ map, roughness: 0.5, emissive: "#ffe2a8", emissiveMap: map, emissiveIntensity: 0 })); D.dial.position.set(0, DIAL.y, DIAL.z); g.add(D.dial);
    const ink = new THREE.MeshStandardMaterial({ color: "#1B1B1B", roughness: 0.75 }); D.hands = [[0.13, 0.76, 0.09], [0.085, 1.08, 0.12]].map(([w, l, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, l, 0.03).translate(0, l / 2 - 0.12, 0), ink); m.position.set(0, DIAL.y, DIAL.z + z); g.add(m); return m; });
    const A = models[HALL_KEY].getObjectByName("Anchor_sign").position, L = new Atlas(1024), S = [10.4, 1.05];
    L.quad(L.sign({ lines: [T.sign[0], T.sign[1].replace("37", NOW)], bg: T.signBg, fg: T.signFg, w: 1000, h: 188, radius: 20 }), A.x, A.y, A.z + 0.06, 0, ...S); const m = L.mesh(); m.name = "KeepSign"; g.add(m); g.visible = false; ctx.scene.add(g);
}
function outside() {
    const T = ctx.town, p = D.how && T && T.active && T.id === TOWN && T.spot ? T.spot("cityhall") : null, c = ctx.camera && ctx.camera.position, near = !!p && !!c && p.cx != null && Math.hypot(c.x - p.cx, c.z - p.cz) < 220;
    if (near && !D.obj) build(); if (!D.obj) return; D.obj.visible = near; if (!near) return;
    const at = `${p.cx.toFixed(2)} ${p.cz.toFixed(2)} ${p.rot.toFixed(3)}`; if (D.at !== at) { D.at = at; D.obj.position.set(p.cx, 0, p.cz); D.obj.rotation.y = p.rot; }
}

export function look(how) { D.how = how; outside(); }
export function tick() {
    if (!D.obj || !D.obj.visible) return; let h = hourNow(); if (h == null) { const d = new Date(); h = d.getHours() + d.getMinutes() / 60; } h -= LATE / 60; D.shown = (h + 24) % 24;
    D.hands[0].rotation.z = -h / 12 * Math.PI * 2; D.hands[1].rotation.z = -(h % 1) * Math.PI * 2; D.dial.material.emissiveIntensity = 0.06 + 0.7 * ((ctx.atmos && ctx.atmos.night) || 0);
}
export const debug = { D, HERS, ELSE, LATE };
