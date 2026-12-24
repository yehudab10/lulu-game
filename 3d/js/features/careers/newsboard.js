// features/careers/newsboard.js — 📰 THE SHMOOZE ON THE STREET (plan §6.11's "a column where people read it"; ci/careers-world).
// A sandwich board out front of the Midwood Shmooze's newsroom (the front fronts.js claims for the paper — reporter.js):
// today's front page, DRAWN (a canvas: the masthead, the date, the headline, a little drawing, the column rules). The
// headline is her latest story when she filed one in the last week (reporter.js › f.careers.news — "by Lulu"; from
// Columnist up it says COLUMN), else the paper's own headline of the day (seeded by the world's date: the same board on
// every screen — golden rule 11 (a), 0 messages). Built within 120 m of the door, dropped behind her. Pays nothing.
// Two faces (an A-frame), turned half to the street and half along the walk.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { S, live, now, rank } from "./engine.js";
import { reporterDebug } from "./reporter.js";

/** The paper's own headlines (one a day, by the world's date). */
export const STOCK = [
    "PIGEON ELECTED HONORARY CROSSING GUARD",
    "KUGEL CONTEST ENDS IN A TIE. AGAIN.",
    "MAN PARKS PERFECTLY. NEIGHBORS SUSPICIOUS.",
    "AVENUE J BAKERY RUNS OUT OF RUGELACH BY 9",
    "LOCAL BUBBE SAYS EAT. EVERYONE EATS.",
    "MYSTERY HONKING ON OCEAN PARKWAY: IT WAS A GOOSE",
    "CITY HALL STAMP REPLACED. NOBODY NOTICES.",
];
const NEAR = 120, WEEK = 7 * 864e5;
export const NB = { obj: null, key: "", tex: null, at: null, stats: { built: 0, drawn: 0 } };
const dayKey = () => { const d = ctx.worldDate ? ctx.worldDate() : new Date(); return d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate(); };
/** Other features' front pages (ci/scandal, roadmap 67: a story that's running takes page one): fn() → { head, by, column } | null.
 *  Asked after her own byline, before the paper's own headline of the day. */
export const FRONT = [];
/** What the board says now: { head, by, column }. */
export function page() {
    const n = live("reporter") ? S().news : null, last = Array.isArray(n) && n.length ? n[n.length - 1] : null;
    if (last && now() - (last.at || 0) < WEEK) return { head: String(last.text).toUpperCase(), by: "by Lulu", column: rank("reporter") >= 3 };
    for (const fn of FRONT) { let p = null; try { p = fn(); } catch (e) { p = null; } if (p && p.head) return { head: String(p.head).toUpperCase(), by: p.by || "by Yenta Kvetchman", column: !!p.column, pic: p.pic || null }; }
    return { head: STOCK[dayKey() % STOCK.length], by: "by Yenta Kvetchman", column: false };
}
const DAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SHABBOS"];
function wrap(g, text, w) {
    const out = []; let line = "";
    for (const word of text.split(/\s+/)) { const t = line ? line + " " + word : word; if (g.measureText(t).width > w && line) { out.push(line); line = word; } else line = t; }
    if (line) out.push(line);
    return out;
}
function draw(c, p) {
    const g = c.getContext("2d"), W = c.width, H = c.height;
    g.fillStyle = "#F4EFE2"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#1B1B1B";
    g.textAlign = "center";
    g.font = "900 54px Georgia, 'Times New Roman', serif";
    g.fillText("THE MIDWOOD", W / 2, 66);
    g.fillText("SHMOOZE", W / 2, 122);
    g.fillRect(24, 138, W - 48, 4); g.fillRect(24, 146, W - 48, 1.5);
    const d = ctx.worldDate ? ctx.worldDate() : new Date();
    g.font = "700 17px Georgia, serif";
    g.fillText(`${DAYS[d.getDay()]} · ALL THE NEWS THAT FITS · 25¢`, W / 2, 168);
    g.fillRect(24, 178, W - 48, 1.5);
    if (p.column) { g.fillStyle = "#C62828"; g.fillRect(W / 2 - 70, 190, 140, 30); g.fillStyle = "#FFF"; g.font = "900 20px Georgia, serif"; g.fillText("COLUMN", W / 2, 212); g.fillStyle = "#1B1B1B"; }
    g.font = "900 40px Georgia, serif";
    const lines = wrap(g, p.head, W - 60).slice(0, 5);
    let y = p.column ? 262 : 232;
    for (const l of lines) { g.fillText(l, W / 2, y); y += 44; }
    g.font = "italic 700 20px Georgia, serif";
    g.fillText(p.by, W / 2, y + 2);
    y += 22;
    // the picture: a pigeon on a kerb (a few shapes, the paper's own little drawing)
    const px = 40, py = y, pw = W / 2 - 50, ph = Math.max(110, H - py - 34);
    // (a real picture of the day: features/hands)
    if (p.pic) { g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip(); const k = Math.max(pw / p.pic.width, ph / p.pic.height); g.filter = "grayscale(0.55) contrast(1.05)"; g.drawImage(p.pic, px + (pw - p.pic.width * k) / 2, py + (ph - p.pic.height * k) / 2, p.pic.width * k, p.pic.height * k); g.restore(); }
    else {
    g.fillStyle = "#D9D2C0"; g.fillRect(px, py, pw, ph);
    g.fillStyle = "#8E8E8E"; g.fillRect(px, py + ph * 0.78, pw, ph * 0.22);
    g.fillStyle = "#6E7B8B"; g.beginPath(); g.ellipse(px + pw * 0.5, py + ph * 0.6, pw * 0.22, ph * 0.17, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(px + pw * 0.68, py + ph * 0.42, ph * 0.1, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#E0A030"; g.beginPath(); g.moveTo(px + pw * 0.76, py + ph * 0.42); g.lineTo(px + pw * 0.84, py + ph * 0.45); g.lineTo(px + pw * 0.76, py + ph * 0.47); g.fill();
    g.fillStyle = "#1B1B1B"; g.beginPath(); g.arc(px + pw * 0.7, py + ph * 0.4, 3, 0, Math.PI * 2); g.fill();
    }
    // the columns of text: grey rules
    g.fillStyle = "#9A9486";
    for (let k = 0; k < 2; k++) {
        const cx = W / 2 + 10 + k * ((W / 2 - 50) / 2 + 6), cw = (W / 2 - 50) / 2 - 6;
        for (let yy = py + 4; yy < py + ph; yy += 13) g.fillRect(cx, yy, cw * (yy % 5 === 0 ? 0.7 : 1), 5);
    }
    g.fillStyle = "#1B1B1B"; g.fillRect(24, H - 22, W - 48, 3);
}
const MATS = {};
const mat = hex => MATS[hex] || (MATS[hex] = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.75 }));
/** The sandwich board: two leaning boards, a green frame, the front page on both faces. */
function build(at) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 700;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const g = new THREE.Group(); g.name = "ShmoozeBoard";
    const pageM = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
    const lean = 0.2, h = 1.25, w = 0.84;
    for (const s of [1, -1]) {
        const side = new THREE.Group();
        side.rotation.x = -s * lean; side.position.z = s * Math.sin(lean) * (h + 0.1);      // (an A: feet apart, the tops meet)
        const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.035), mat("#1E5631"));
        frame.position.y = h / 2 + 0.03; frame.castShadow = true; side.add(frame);
        const pg = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.04, (w - 0.04) * 700 / 512), pageM);
        pg.position.set(0, h / 2 + 0.03, s * 0.019); if (s < 0) pg.rotation.y = Math.PI; side.add(pg);
        g.add(side);
    }
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, w + 0.1, 8), mat("#C9A227"));
    top.rotation.z = Math.PI / 2; top.position.y = h + 0.08; g.add(top);
    g.position.set(at.x, 0, at.z); g.rotation.y = at.h;
    ctx.scene.add(g);
    NB.obj = g; NB.tex = tex; NB.canvas = c; NB.at = at; NB.key = "";
    NB.stats.built++;
}
function drop() { if (NB.obj) { NB.obj.removeFromParent(); NB.obj = null; } if (NB.tex) { NB.tex.dispose(); NB.tex = null; } }
/** Where it stands: out on the walk beside the newsroom's door. */
export function spot() {
    const FR = reporterDebug.FR, SF = ctx.storefronts;
    if (!FR || !FR.claimed || !SF || !SF.fronts) return null;
    const f = SF.fronts().find(x => x.id === FR.claimed);
    if (!f || !f.door) return null;
    const n = Math.hypot(f.nx || 0, f.nz || 0) || 1, nx = (f.nx || 0) / n, nz = (f.nz || 0) / n, ux = nz, uz = -nx;
    // (its faces half to the street, half along the walk: read from a car going by and by people walking up)
    return { x: f.door.x + nx * 1.6 + ux * 1.9, z: f.door.z + nz * 1.6 + uz * 1.9, h: Math.atan2(nx, nz) + Math.PI / 4, nx, nz, ux, uz };
}
let tickT = 0;
hook("hud", dt => {
    if ((tickT -= dt) > 0) return;
    tickT = 0.5;
    const p = ctx.state === "footRun" && ctx.foot && ctx.foot.active ? ctx.foot.pos : ctx.state === "playing" && ctx.car ? ctx.car.pos : null;
    const at = live("reporter") && ctx.town && ctx.town.active && ctx.town.id === "midwood" ? spot() : null;
    if (!at || !p || Math.hypot(at.x - p.x, at.z - p.z) > NEAR + (NB.obj ? 30 : 0)) { if (NB.obj) drop(); return; }
    if (!NB.obj) build(at);
    const pg = page(), key = JSON.stringify(pg) + dayKey() + (pg.pic ? pg.pic.src.length : "");
    if (key !== NB.key) { NB.key = key; draw(NB.canvas, pg); NB.tex.needsUpdate = true; NB.stats.drawn++; }
});
on("town:leave", drop);
on("careers:news", () => { NB.key = ""; });

export const newsboardDebug = { NB, page, spot, STOCK, drop };
