// features/hotel/posters.js — 🖼️ THE LOBBY'S WALLS (ci/polish-away): the long walls by the doors were bare plaster from floor to vault.
// TKA's own travel posters from 1962 (six destinations, one joke each) in brass frames: ONE canvas, ONE mesh, one draw.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { canvasPlane } from "../interiors/fx.js";

const PW = 1.5, PH = 2.2;
/** sky, ground, the picture, the name, the small line. */
const ART = [
    { sky: ["#0E5A7A", "#F2A65A"], name: "MIAMI", line: "See everyone you left at home", draw: palm },
    { sky: ["#2F6B57", "#F3E3B3"], name: "THE CATSKILLS", line: "Two hours. Bring a sweater.", draw: hills },
    { sky: ["#8E2B3A", "#F6C66B"], name: "BORO PARK", line: "By jet! (There is no parking)", draw: rows },
    { sky: ["#3B3F7A", "#F0A6A0"], name: "PARIS", line: "The tuna sandwich is from home", draw: tower },
    { sky: ["#1D6E8C", "#FCE7B2"], name: "JERUSALEM", line: "Your cousin will pick you up", draw: walls },
    { sky: ["#C4532D", "#FFE3A1"], name: "BUBBE'S HOUSE", line: "Non-stop. She already cooked.", draw: house },
];
function poly(g, c, ...p) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }
function disc(g, c, x, y, r) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function palm(g) {
    g.fillStyle = "#1B8A9A"; g.fillRect(0, 230, 256, 60); g.fillStyle = "#F7DFA4"; g.fillRect(0, 262, 256, 60);
    for (const [x, y, s] of [[76, 292, 1], [196, 276, 0.7]]) {
        g.strokeStyle = "#5A3A28"; g.lineWidth = 11 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6 * s, y - 80 * s, x + 28 * s, y - 140 * s); g.stroke();
        g.strokeStyle = "#1F5C42"; g.lineWidth = 9 * s; for (const [dx, dy] of [[-62, 8], [-44, -34], [2, -52], [48, -32], [62, 12]]) { g.beginPath(); g.moveTo(x + 28 * s, y - 140 * s); g.quadraticCurveTo(x + (28 + dx * 0.6) * s, y - (150 - dy * 0.9 + 14) * s, x + (28 + dx) * s, y - (140 - dy - 8) * s); g.stroke(); }
    }
}
function hills(g) {
    poly(g, "#5E8F6B", 0, 240, 70, 150, 140, 230, 210, 160, 256, 210, 256, 330, 0, 330); poly(g, "#2E6349", 0, 270, 60, 232, 130, 280, 200, 236, 256, 268, 256, 330, 0, 330);
    for (const x of [30, 58, 196, 226]) poly(g, "#1C4634", x, 210, x + 17, 290, x - 17, 290);
    g.fillStyle = "#F7F1DE"; g.fillRect(104, 246, 50, 38); poly(g, "#A8362B", 96, 248, 129, 218, 162, 248);
}
function rows(g) {
    const c = ["#7A2E2A", "#B0563F", "#8C3D33", "#C98B5A"];
    for (let i = 0; i < 4; i++) { const x = 6 + i * 62, h = 130 + (i % 2) * 26; g.fillStyle = c[i]; g.fillRect(x, 300 - h, 58, h); g.fillStyle = "#FFE9A8"; for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) g.fillRect(x + 10 + k * 24, 314 - h + r * 38, 14, 20); }
    g.fillStyle = "#3A3A44"; g.fillRect(0, 298, 256, 30); for (const x of [16, 84, 152, 206]) { g.fillStyle = "#F4F0E6"; g.fillRect(x, 288, 42, 15); g.fillRect(x + 8, 278, 26, 12); disc(g, "#17171B", x + 9, 304, 5); disc(g, "#17171B", x + 33, 304, 5); }
}
function tower(g) {
    g.strokeStyle = "#2A2340"; g.lineWidth = 9; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 58, 306); g.quadraticCurveTo(128 + s * 18, 230, 128 + s * 3, 92); g.stroke(); }
    g.fillStyle = "#2A2340"; g.fillRect(88, 246, 80, 9); g.fillRect(106, 188, 44, 8); g.fillRect(124, 70, 8, 30); g.fillStyle = "#6C5B8E"; g.fillRect(0, 300, 256, 30);
}
function walls(g) {
    g.fillStyle = "#D9B77A"; g.fillRect(0, 226, 256, 104); for (let x = 0; x < 256; x += 32) g.fillRect(x, 212, 20, 16);
    g.fillStyle = "#B8935A"; for (let r = 0; r < 4; r++) for (let x = (r % 2) * 22; x < 256; x += 44) g.fillRect(x, 246 + r * 20, 40, 2);
    g.fillStyle = "#6E4E2C"; g.beginPath(); g.arc(128, 286, 24, Math.PI, 0); g.lineTo(152, 330); g.lineTo(104, 330); g.fill(); g.fillStyle = "#EBD3A0"; g.fillRect(186, 150, 34, 76); g.fillRect(180, 142, 46, 10);
}
function house(g) {
    g.fillStyle = "#6B8F4E"; g.fillRect(0, 288, 256, 44); g.fillStyle = "#F8EBD0"; g.fillRect(66, 200, 124, 92); poly(g, "#8E2F24", 52, 204, 128, 142, 204, 204);
    g.fillStyle = "#6D4C41"; g.fillRect(114, 240, 28, 52); g.fillStyle = "#FFD36B"; g.fillRect(78, 222, 26, 24); g.fillRect(152, 222, 26, 24); g.fillStyle = "#7A4A3A"; g.fillRect(164, 134, 15, 36);
    g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 6; g.beginPath(); g.moveTo(171, 128); g.bezierCurveTo(158, 112, 190, 100, 172, 80); g.stroke();
}
function sheet(g, w, h) {
    const cw = w / ART.length;
    ART.forEach((a, i) => {
        g.save(); g.translate(i * cw, 0); g.scale(cw / 256, h / 376); g.beginPath(); g.rect(0, 0, 256, 376); g.clip();
        const s = g.createLinearGradient(0, 0, 0, 300); s.addColorStop(0, a.sky[0]); s.addColorStop(1, a.sky[1]); g.fillStyle = s; g.fillRect(0, 0, 256, 376);
        disc(g, "rgba(255,244,214,.9)", 196, 84, 25); a.draw(g);
        // (the airline's jet, climbing out of the corner of every one)
        g.save(); g.translate(66, 62); g.rotate(-0.32); g.fillStyle = "#FFFDF6"; g.beginPath(); g.ellipse(0, 0, 40, 7, 0, 0, 7); g.fill(); poly(g, "#FFFDF6", -4, 0, -24, 25, -12, 25, 14, 0); poly(g, "#C62828", -38, -2, -46, -20, -35, -20, -24, -3); g.restore();
        g.fillStyle = "#FBF4E2"; g.fillRect(0, 312, 256, 64); g.fillStyle = "#C62828"; g.fillRect(0, 308, 256, 5);
        g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#2B1B2E"; g.font = "700 27px Fredoka, Arial, sans-serif"; g.fillText(a.name, 128, 335, 236); g.font = "600 14.5px Fredoka, Arial, sans-serif"; g.fillStyle = "#7A3B2E"; g.fillText(a.line, 128, 360, 240);
        // (its brass frame, drawn: a box each was 144 triangles of the lobby's budget)
        g.strokeStyle = "#8A6A2E"; g.lineWidth = 16; g.strokeRect(0, 0, 256, 376); g.strokeStyle = "#D9B65E"; g.lineWidth = 11; g.strokeRect(0, 0, 256, 376);
        g.restore();
    });
}
/** places: [x, z, ry] of each poster on a wall; y: their middle's height. */
export function posters(rt, places, y = 2.15) {
    const pl = canvasPlane(rt.set, 1, 1, () => { }, { px: 8, lit: true }), list = [];
    pl.canvas.width = 1536; pl.canvas.height = 376; sheet(pl.g, 1536, 376); pl.mesh.material.map.needsUpdate = true;
    places.forEach(([x, z, ry], n) => {
        const i = n % ART.length, g = new THREE.PlaneGeometry(PW, PH), uv = g.attributes.uv, nx = Math.sin(ry), nz = Math.cos(ry);
        for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / ART.length);
        g.rotateY(ry); g.translate(x + nx * 0.05, y, z + nz * 0.05); list.push(g);
    });
    pl.mesh.geometry = rt.own(mergeGeometries(list, false)); for (const g of list) g.dispose();
    pl.mesh.name = "hotel_posters"; rt.add(pl.mesh);
    return pl.mesh;
}
