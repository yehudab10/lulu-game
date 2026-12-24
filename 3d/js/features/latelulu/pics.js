// features/latelulu/pics.js — 🖼️ A PICTURE OF WHAT SHE'S LOSING, for the card on the stage: the real thing where there is a model of it (the car in its paint, the ship, the helicopter, the jewel), drawn by hand where there isn't.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { thumbUrl } from "../../core/thumbs.js";
import { cloneWithColors, findNodes, models } from "../../models.js";
import { SKINS, wearBody } from "../../car.js";
import { buildShip } from "../yacht/hull.js";
import { SHIPS } from "../yacht/decks.js";
import { buildHeli } from "../chopper/model.js";
import { paint } from "../chopper/own.js";
import { S } from "./index.js";

/** Her car in its paint, standing, nobody in it. */
export function carCopy(key) { const sk = SKINS[key] || SKINS.pink, o = cloneWithColors(models.lulu, { Body: sk.body, BodyLight: sk.light, BodyDark: sk.dark }); for (const n of findNodes(o, "Driver").concat(findNodes(o, "Hair_"))) n.visible = false; try { wearBody(o, key); } catch (e) { /* a plain one */ } return o; }
const free = o => o.traverse(m => { if (m.geometry) m.geometry.dispose(); });
const was = (k, f) => { const s = S.snap && S.snap.f && S.snap.f[k]; return s ? s[f] : null; };
/** The model's picture for a lot → url or "" (then `ready` is called when it is drawn). */
export function photo(id, ready) {
    const [k, f, ...r] = id.split(":"), sub = r.join(":");
    try {
        if (k === "2d" && f === "ownedSkins" && models.lulu) return thumbUrl("late:car:" + sub, () => carCopy(sub), { px: 384, yaw: 0.75, elev: 0.3 }, ready);
        if (k === "yacht") { const t = was("yacht", "own") | 0; return thumbUrl("late:ship:" + t, () => buildShip(SHIPS[t], { paint: "lulu", name: was("yacht", "name") || "" }), { px: 384, yaw: 2.2, elev: 0.25, dispose: free }, ready); }
        if (k === "chopper") { const gilt = was("chopper", "gilt") ? 1 : 0; return thumbUrl("late:heli" + gilt, () => { const h = buildHeli(); h.paint(...paint({ mine: 1, gilt })); return h.obj; }, { px: 384, yaw: 0.8, elev: 0.25 }, ready); }
        if (k === "jewels" && ctx.jewels && ctx.jewels.picture) return ctx.jewels.picture(sub, ready) || "";
    } catch (e) { console.warn("[late] picture", id, e); } return "";
}
/** The part of a picture that has something in it → a canvas (a thumbnail leaves a lot of air round a long ship and a thin necklace). */
export function crop(m) { const c = document.createElement("canvas"), w = c.width = m.width, h = c.height = m.height, g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(m, 0, 0); let x0 = w, y0 = h, x1 = 0, y1 = 0; const d = g.getImageData(0, 0, w, h).data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 <= x0 || y1 <= y0) return m; const o = document.createElement("canvas"); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext("2d").drawImage(m, x0, y0, o.width, o.height, 0, 0, o.width, o.height); return o; }
/** What it lies on: velvet for a jewel, a bit of sky for the rest. */
export function ground(g, id, x, y, w, h) { const s = g.createLinearGradient(0, y, 0, y + h); for (const [k, c] of id.startsWith("jewels") ? [[0, "#3A2350"], [1, "#24143A"]] : [[0, "#A9D8F2"], [0.72, "#E4F4FB"], [0.73, "#CDB98F"], [1, "#BFA878"]]) s.addColorStop(k, c); g.fillStyle = s; g.beginPath(); g.roundRect(x, y, w, h, h * 0.06); g.fill(); }
const box = (g, c, x, y, w, h, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
/** By hand, in a 100 × 70 box: a house, a paper with a stamp, a shop, a machine, a picture, a jet, a box with a bow. */
export function sketch(g, id, x, y, w, h) {
    const k = id.split(":")[0]; g.save(); g.translate(x, y); g.scale(w / 100, h / 70); g.lineJoin = "round";
    if (k === "realestate" || k === "wrecks" || k === "works") { box(g, "#C8E6C9", 4, 58, 92, 8, 4); box(g, k === "wrecks" ? "#BCAAA4" : "#FFE0B2", 24, 28, 52, 32); g.fillStyle = k === "wrecks" ? "#6D4C41" : "#C62828"; g.beginPath(); g.moveTo(17, 30); g.lineTo(50, 6); g.lineTo(83, 30); g.fill(); box(g, "#6D4C41", 45, 41, 11, 19, 2); box(g, "#81D4FA", 30, 36, 10, 10, 1); box(g, "#81D4FA", 61, 36, 10, 10, 1); }
    else if (k === "playershops" || k === "bigshot" || k === "evil") { box(g, "#EFEBE9", 18, 18, 64, 44, 2); for (let i = 0; i < 8; i++) box(g, i % 2 ? "#FFFFFF" : "#E91E63", 16 + i * 8.5, 14, 8.5, 13, 3); box(g, "#81D4FA", 24, 32, 30, 20, 2); box(g, "#6D4C41", 61, 32, 14, 30, 2); }
    else if (k === "stocks" || k === "highlife" || k === "bank") { box(g, "#E8F5E9", 14, 10, 72, 50, 3); g.strokeStyle = "#2E7D32"; g.lineWidth = 2; g.strokeRect(19, 15, 62, 40); g.beginPath(); g.moveTo(26, 44); g.lineTo(38, 34); g.lineTo(48, 39); g.lineTo(66, 22); g.stroke(); g.fillStyle = "#C62828"; g.beginPath(); g.arc(70, 46, 6, 0, 7); g.fill(); }
    else if (k === "route") { box(g, "#C62828", 32, 6, 36, 56, 4); box(g, "#B3E5FC", 37, 12, 19, 34, 2); for (let i = 0; i < 9; i++) box(g, ["#FDD835", "#43A047", "#FB8C00"][i % 3], 39 + (i % 3) * 5.4, 15 + Math.floor(i / 3) * 10, 4, 7, 1); box(g, "#212121", 59, 18, 5, 12, 1); box(g, "#212121", 38, 50, 24, 7, 1); }
    else if (k === "power") { g.fillStyle = "#ECEFF1"; g.beginPath(); g.ellipse(50, 36, 40, 7, -0.12, 0, 7); g.fill(); g.fillStyle = "#1A237E"; g.beginPath(); g.moveTo(46, 38); g.lineTo(30, 60); g.lineTo(38, 60); g.lineTo(60, 37); g.fill(); g.beginPath(); g.moveTo(15, 38); g.lineTo(8, 20); g.lineTo(15, 20); g.lineTo(26, 36); g.fill(); }
    else if (k === "gallery") { box(g, "#C9A24A", 22, 8, 56, 52, 2); box(g, "#FFFDE7", 28, 14, 44, 40); g.fillStyle = "#F9A825"; g.beginPath(); g.ellipse(50, 34, 13, 5, 0.6, 0, 7); g.fill(); g.fillStyle = "#1565C0"; g.fillRect(34, 44, 26, 4); }
    else { box(g, "#8D6E63", 26, 26, 48, 34, 3); box(g, "#FFCC80", 45, 26, 10, 34); box(g, "#A1887F", 22, 18, 56, 11, 3); }
    g.restore();
}
