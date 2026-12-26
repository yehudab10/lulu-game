// features/iltrouble/scrub.js — 🧽 THE CRATES: an honest morning behind the shuk. A crate on two bricks, forty years of tomatoes on it, a brush that goes where her finger /
// stick / mouse goes, a bucket. The brush dries out: ✋ dips it. Shimon has an opinion of every crate. She can walk off; then they come asking.
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { input, glyph, addTouchButton } from "../../input.js";
import { Kit, disposeObj } from "../decor/props.js";
import { spawnPerson } from "../../core/people.js";
import { models, ensureModels } from "../../models.js";
import { tone, noise } from "../interiors/fx.js";
import { SCRUB, MIZ, WAYS } from "./data.js";
import { S, V, save, log, pick, fill, inJlm, free, herSay, tire, text, floor, answerLater } from "./state.js";
import { spotWorld } from "./go.js";

const CW = 1.05, CH = 0.62, GX = 21, GY = 12;
const CRATES = [["#D64541", "#6B2A1C"], ["#2E8B57", "#5A3B1E"], ["#3B78C2", "#7A4A16"], ["#E0A030", "#4A3322"], ["#8E5AB5", "#5E4A12"], ["#D9D4C5", "#45503A"], ["#D64541", "#3E3A34"]];
export const G = { sc: null, stand: null, man: null, key: "" };
addTouchButton({ id: "scrubOff", emoji: "↩️", label: "LATER", action: "back", visible: () => !!G.sc && ctx.state === "footRun" && !ctx.dialogOpen });
const need = () => !!(S.case && S.case.phase === "scrub" && S.case.left > 0);

/** The grime: blotches, a leaf, a label nobody got off. Erased where she scrubs. */
function grime(seed, col) {
    const c = document.createElement("canvas"); c.width = 336; c.height = 192; const g = c.getContext("2d"); let r = seed * 97 + 13; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; const base = new THREE.Color(col);
    g.fillStyle = col; g.globalAlpha = 0.93; g.fillRect(0, 0, 336, 192); g.globalAlpha = 1;
    for (let i = 0; i < 60; i++) { const q = base.clone().offsetHSL((R() - 0.5) * 0.05, 0, (R() - 0.5) * 0.16); g.fillStyle = "#" + q.getHexString(); g.beginPath(); g.ellipse(R() * 336, R() * 192, 6 + R() * 30, 4 + R() * 18, R() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 5; i++) { g.fillStyle = "#5C7A2E"; g.beginPath(); g.ellipse(R() * 336, R() * 192, 14, 5, R() * 3, 0, 7); g.fill(); }
    g.save(); g.translate(230, 60); g.rotate(-0.12); g.fillStyle = "#EFE3C2"; g.fillRect(-36, -18, 72, 36); g.fillStyle = "#8D3B2E"; g.font = "700 15px Fredoka, Arial"; g.textAlign = "center"; g.fillText("SHIMON", 0, -1); g.fillText("19" + (80 + seed % 9), 0, 14); g.restore(); return c;
}
/** The crate she's on: slats, and over them a skin of dirt. */
function crate(i) {
    const [col, dirt] = CRATES[i % CRATES.length], k = new Kit(), g = new THREE.Group(), dark = "#" + new THREE.Color(col).offsetHSL(0, 0, -0.1).getHexString();
    for (let j = 0; j < 5; j++) k.box(CW, 0.1, 0.03, j % 2 ? col : dark, 0, -CH / 2 + 0.06 + j * 0.125, 0); for (const s of [-1, 1]) { k.box(0.05, CH, 0.3, dark, s * CW / 2, 0, -0.14); } k.box(CW, 0.04, 0.3, dark, 0, -CH / 2, -0.14); k.box(CW, 0.04, 0.3, col, 0, CH / 2, -0.14); g.add(k.build("Crate", { shadow: true }));
    const c = grime(i + S.n * 3, dirt), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.95, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.3 })); m.position.z = 0.022; m.name = "Grime"; g.add(m); g.userData = { c, t, m, grid: new Uint8Array(GX * GY), n: 0 }; return g;
}
const freeCrate = g => { g.removeFromParent(); g.traverse(o => { if (!o.isMesh) return; if (o.name === "Grime") { o.geometry.dispose(); o.material.map.dispose(); o.material.dispose(); } else if (o.userData.ownGeometry) o.geometry.dispose(); }); };

// ── Shimon's corner: a stack of dirty ones, a stack of clean ones, a bucket. There while she owes him. ──
function stand() {
    const p = need() && inJlm() ? spotWorld() : null, me = p && ctx.foot && ctx.foot.pos, near = me && Math.hypot(me.x - p.x, me.z - p.z) < 70, key = near ? "on" + S.case.left : "";
    if (key === G.key) return; G.key = key; if (G.stand) { disposeObj(G.stand); G.stand = null; } if (!key) { if (G.man) { G.man.obj.removeFromParent(); G.man = null; } return; }
    const k = new Kit(), C = S.case, pile = (x, n, dirty) => { for (let i = 0; i < n; i++) { const [c, d] = CRATES[(i + (dirty ? C.all - C.left + 1 : 0)) % CRATES.length], y = 0.16 + (i % 4) * 0.31, xx = x + Math.floor(i / 4) * (x > 0 ? 0.95 : -0.95); k.box(0.86, 0.29, 0.52, dirty ? d : c, xx, y, -0.75, { ry: ((i * 7) % 5 - 2) * 0.04 }); k.box(0.78, 0.05, 0.54, dirty ? c : "#FFFFFF", xx, y + 0.06, -0.75, { ry: ((i * 7) % 5 - 2) * 0.04 }); } };
    pile(1.35, Math.max(0, C.left - 1), true); pile(-1.35, C.all - C.left, false); for (const s of [-0.34, 0.34]) k.box(0.24, 0.24, 0.42, "#B5653A", s, 0.12, 0); k.cyl(0.19, 0.15, 0.3, "#78909C", 0.86, 0.15, 0.22); k.cyl(0.17, 0.17, 0.02, "#81D4FA", 0.86, 0.29, 0.22);
    G.stand = k.build("IlCrates", { shadow: true }); G.stand.position.set(p.x, 0.05, p.z); G.stand.rotation.y = p.yaw; ctx.scene.add(G.stand);
    if (!G.man) ensureModels(["npcMan"]).then(() => { if (!G.stand || G.man || !models.npcMan) return; const m = G.man = spawnPerson("npcMan", { colors: { Shirt: "#ECE6D8", Top: "#ECE6D8", Pants: "#37474F", Bottom: "#37474F", Hair: "#BDBDBD" } }); m.obj.position.set(p.x - Math.cos(p.yaw) * 2.3 + p.nx * 0.3, 0.05, p.z + Math.sin(p.yaw) * 2.3 + p.nz * 0.3); m.obj.rotation.y = p.yaw + 0.5; ctx.scene.add(m.obj); }).catch(() => { });
}
const talk = (t, s = 3.4) => { if (!G.man) return; floor(s); ctx.foot.say(G.man.obj, t, s, { own: true }); };

export function start() {
    if (!need() || G.sc || !free()) return false; const p = spotWorld(), C = S.case, sc = G.sc = { i: C.all - C.left, wet: 1, cur: { x: 0.5, y: 0.5 }, down: false, dip: 0, done: 0, t: 0, off: 0, hint: 0, total: 0 };
    const root = new THREE.Group(); root.name = "IlScrub"; root.position.set(p.x, 0.05, p.z); root.rotation.y = p.yaw; ctx.scene.add(root); let cr = null;
    const bk = new Kit(); bk.box(0.2, 0.045, 0.09, "#C49A6C", 0, 0.03, 0); bk.box(0.18, 0.035, 0.08, "#FFF8E1", 0, -0.005, 0); const brush = bk.build("Brush", { shadow: true }); brush.rotation.order = "YXZ"; root.add(brush);
    const put = () => { if (cr) freeCrate(cr); cr = crate(sc.i); cr.position.set(0, 0.62, 0.05); cr.rotation.x = -0.5; root.add(cr); sc.done = 0; sc.slide = 1; if (sc.i % 5 === 4) talk(SCRUB.fish, 3.4); };
    put(); talk(S.n > 1 ? SCRUB.hello[1] : SCRUB.hello[0], 4.4); if (ctx.cam.blend) ctx.cam.blend(0.5);
    const from = new THREE.Vector3(), look = new THREE.Vector3(), v = new THREE.Vector3(), ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), st = { x: p.x - p.nx * 0.78, z: p.z - p.nz * 0.78 };
    const wipe = (x, y) => {
        const u = cr.userData, g = u.c.getContext("2d"), r = 30 * (0.35 + 0.65 * sc.wet), lx = sc.lx == null ? x : sc.lx, ly = sc.ly == null ? y : sc.ly, len = Math.hypot((x - lx) * 1.7, y - ly); if (len < 0.012 && sc.lx != null) return; sc.lx = x; sc.ly = y; sc.total += len; sc.wet = Math.max(0, sc.wet - len * 0.085);
        g.globalCompositeOperation = "destination-out"; g.globalAlpha = 0.45 + sc.wet * 0.5; g.lineCap = "round"; g.lineWidth = r * 2; g.beginPath(); g.moveTo(lx * 336, ly * 192); g.lineTo(x * 336 + 0.01, y * 192); g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; u.t.needsUpdate = true;
        const n = Math.max(1, Math.ceil(len / 0.06)), rx = r / 336 * GX, ry = r / 192 * GY; for (let q = 0; q <= n; q++) { const cx = (lx + (x - lx) * q / n) * GX, cy = (ly + (y - ly) * q / n) * GY; for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) if (i >= 0 && j >= 0 && i < GX && j < GY && ((i + 0.5 - cx) / rx) ** 2 + ((j + 0.5 - cy) / ry) ** 2 < 1.15 && !u.grid[j * GX + i]) { u.grid[j * GX + i] = 1; u.n++; } }
        if (Math.random() < 0.3) noise(0.07, 0.035, 2600);
    };
    const hit = e => { v2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(v2, ctx.camera); const h = cr && ray.intersectObject(cr.userData.m, false)[0]; return h && h.uv ? { x: h.uv.x, y: 1 - h.uv.y } : null; };
    const pd = e => { if (e.target && e.target.closest && e.target.closest("button, .btn, #stickZone") || ctx.paused || ctx.dialogOpen) return; const h = hit(e); if (!h) return; sc.down = true; sc.lx = null; sc.cur = h; wipe(h.x, h.y); e.preventDefault(); e.stopPropagation(); }, pm = e => { if (!sc.down) return; const h = hit(e); if (h) { sc.cur = h; if (!sc.slide) wipe(h.x, h.y); } e.stopPropagation(); }, pu = () => { sc.down = false; sc.lx = null; };
    const EV = [["pointerdown", pd], ["pointermove", pm], ["pointerup", pu], ["pointercancel", pu]]; for (const [n, f] of EV) addEventListener(n, f, true);
    const quit = why => { for (const [n, f] of EV) removeEventListener(n, f, true); if (cr) freeCrate(cr); disposeObj(brush); root.removeFromParent(); G.sc = null; G.key = ""; H.prompt(""); log("scrubbed", { why, left: S.case ? S.case.left : 0 }); if (why === "left" && need()) { talk(fill(SCRUB.left, { n: S.case.left }), 4); } };
    const ok = ctx.foot.script({
        hand: true, finger: true, handWord: "DIP",      // (a finger scrubs the crate itself; the brush is dipped with the ✋)
        update(dt, P, F) {
            sc.t += dt; F.pos.x = st.x; F.pos.z = st.z; F.vel.set(0, 0, 0); sc.dip = Math.max(0, sc.dip - dt); sc.slide = Math.max(0, (sc.slide || 0) - dt * 3.2);
            const mx = input.moveX || 0, my = input.moveY || 0, mag = Math.hypot(mx, my); const u = cr.userData;
            if (sc.done) { if ((sc.done -= dt) <= 0) { S.case.left--; save(); sc.i++; if (S.case.left <= 0) { quit("done"); finish(); return false; } put(); } }
            else if (sc.dip <= 0 && !sc.slide) {
                if (!sc.down && mag > 0.15) { sc.cur.x = Math.max(0.02, Math.min(0.98, sc.cur.x + mx * dt * 1.15)); sc.cur.y = Math.max(0.04, Math.min(0.96, sc.cur.y + my * dt * 1.7)); wipe(sc.cur.x, sc.cur.y); } else if (!sc.down) sc.lx = null;
                if (sc.t > 0.4 && (P.interact || P.confirm)) { sc.dip = 0.42; sc.wet = 1; sc.lx = null; noise(0.25, 0.09, 900); tone(420, 0.12, "sine", 0.06, 240); }
                if (u.n / u.grid.length > 0.93) { sc.done = 1.15; u.m.visible = false; tone(660, 0.1, "triangle", 0.1); tone(990, 0.2, "triangle", 0.1, 0, 0.1); if (F.lulu && F.lulu.act) F.lulu.act("show", 0.9); if (sc.i % 2 === 0 || S.case.left === 1) talk(pick(SCRUB.clean), 3); }
            }
            const w = Math.sin(sc.t * 17) * 0.02 * (sc.down || mag > 0.15 ? 1 : 0.1), dipK = Math.sin(Math.min(1, sc.dip / 0.42) * Math.PI);
            cr.position.x = -sc.slide * 1.4; v.set((sc.cur.x - 0.5) * CW + w, (0.5 - sc.cur.y) * CH, 0.07).applyEuler(cr.rotation).add(cr.position); brush.position.set(v.x + (0.86 - v.x) * dipK, v.y + (0.4 - v.y) * dipK, v.z + (0.22 - v.z) * dipK); brush.rotation.set(-0.5 + Math.PI / 2, 0, w * 3); brush.visible = !sc.done;
            if (F.lulu) { F.lulu.obj.position.set(st.x, 0.05, st.z); F.lulu.obj.rotation.y = p.yaw; F.lulu.update(dt, { walk: 0 }); if (!sc.done && F.lulu.act && sc.t > (sc.act || 0)) { sc.act = sc.t + 1.05; F.lulu.act("sweep", 1.1); } }
            H.prompt(sc.done || sc.slide ? "" : sc.wet < 0.3 ? `${glyph("interact")} Dip the brush` : sc.i === 0 && sc.total < 1.2 && S.n < 3 ? (input.device === "touch" ? "Scrub it with your finger" : `${glyph("move")} Scrub`) : "");
            if (P.back && sc.t > 0.5) { quit("left"); return false; } return true;
        },
        camera(dt) { const tall = ctx.camera.aspect < 1, b = tall ? 3.1 : 2.3; from.set(p.x + p.nx * b, tall ? 1.95 : 1.6, p.z + p.nz * b); look.set(p.x, tall ? 0.62 : 0.86, p.z); ctx.cam.cinematic(from, look, dt, 5, 54); return true; },          // (sideways too: she's in it to the top of her hair, it ended at her eyes)
        abort() { if (G.sc) quit("abort"); },
    });
    if (!ok) quit("no"); return ok;
}
function finish() {
    const C = S.case; S.case = null; tire("scrubbed"); log("free", { how: "scrubbed" }); talk(pick(SCRUB.done), 5); answerLater(pick(SCRUB.hers), 3.4, 5.2); H.toast("🧽 The crates are done", "gold", { key: "iltrouble" }); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, "triangle", 0.1, 0, i * 0.1));
    emit("iltrouble:free", { how: "scrubbed", kind: C.kind, cost: C.cost }); emit("stat", { id: "ilStationOut", n: 1 }); G.key = "?";
}
const spot = { r: 2.6, first: true, short: "SCRUB", pos: () => (need() && inJlm() && !G.sc && free() ? spotWorld() : null), label: () => `🧽 SCRUB THE CRATES · ${S.case.left} left`, act: () => start() };
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });
let t = 0; hook("hud", dt => { if (G.man && G.man.update) G.man.update(dt, {}); if ((t -= dt) > 0) return; t = 0.5; try { stand(); } catch (e) { console.error("[iltrouble] crates", e); } });
on("town:leave", () => { G.key = "gone"; if (G.stand) { disposeObj(G.stand); G.stand = null; } if (G.man) { G.man.obj.removeFromParent(); G.man = null; } });
export const debug = { G, start, spot, need, wipeAll() { return G.sc; } };
void V; void MIZ; void WAYS; void text;
