// features/finance/stage.js — 🎬 staging a Gelt Street job in ANY room (golden rule 12: staged, not a menu). A room-agnostic
// kit: a code-built desk + two chairs at a spot map, people who walk in from the door and sit down, her seat, and THE SHEET —
// a drawn paper beside the talk (the order ticket, the tape, the books) redrawn as she fills it. When ci/wallst's rooms land
// (`ctx.wallst.room(id)` → spots) the same kit stages there: only the spot map changes (desk.js › spots()).
import * as THREE from "three";
import { css, on } from "../../core/ctx.js";
import { ensureModels } from "../../models.js";
import * as H from "../../hud.js";

export const STG = { fast: false };
const MODEL = { woman: "npcWoman", man: "npcMan", bubbe: "npcWoman" };
const SEAT_Y = 0.02;
/** Built for this visit: gone with the room (30 meshes and a sign stayed on the graphics card after every visit). */
const add = (rt, g) => { rt.add(g); g.traverse(o => { if (o.isMesh) { rt.own(o.geometry, o.material); if (o.material.map) rt.own(o.material.map); } }); };

/** The desk: a wooden table, a green blotter, a brass lamp, a mug, a little ticker screen; two chairs (hers + the client's).
 *  Built once a visit (rt.data.finDesk). Returns the group. */
export function buildDesk(rt, S, opts = {}) {
    if (rt.data.finDesk) return rt.data.finDesk;
    const g = new THREE.Group(), box = (w, h, d, color, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color })); m.position.set(x, y, z); g.add(m); return m; };
    const { desk, her, client } = S;
    g.position.set(desk.x, 0, desk.z); g.rotation.y = desk.ry || 0;
    // (the table: top + legs; the blotter; the lamp; the mug; the screen with a green line)
    box(1.5, 0.06, 0.8, "#5D4037", 0, 0.76, 0);
    for (const sx of [-0.68, 0.68]) for (const sz of [-0.34, 0.34]) box(0.06, 0.74, 0.06, "#4E342E", sx, 0.37, sz);
    box(0.7, 0.012, 0.42, "#1B5E20", -0.1, 0.795, 0);
    box(0.04, 0.32, 0.04, "#C9A646", 0.58, 0.95, 0.2); box(0.22, 0.08, 0.14, "#1B5E20", 0.58, 1.12, 0.17);
    box(0.08, 0.1, 0.08, "#FAFAFA", 0.48, 0.84, -0.22);
    box(0.42, 0.28, 0.04, "#263238", 0.42, 0.98, -0.3); box(0.36, 0.2, 0.01, "#0B3D1E", 0.42, 0.98, -0.277);
    box(0.3, 0.012, 0.01, "#69F0AE", 0.42, 0.98, -0.27);
    add(rt, g);
    const chair = (p, back) => {
        const c = new THREE.Group();
        c.position.set(p.x, 0, p.z); c.rotation.y = p.ry || 0;
        const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), new THREE.MeshLambertMaterial({ color: back }));
        m1.position.y = 0.45; c.add(m1);
        const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.5, 0.06), new THREE.MeshLambertMaterial({ color: back }));
        m2.position.set(0, 0.72, -0.22); c.add(m2);
        for (const sx of [-0.19, 0.19]) for (const sz of [-0.19, 0.19]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 0.04), new THREE.MeshLambertMaterial({ color: "#3E2723" })); l.position.set(sx, 0.22, sz); c.add(l); }
        add(rt, c);
        return c;
    };
    rt.data.finChairs = [chair(her, "#2E5E3A"), chair(client, "#6D4C41")];
    if (opts.sign && S.door) rt.data.finSign = deskSign(rt, S, opts.sign);
    rt.data.finDesk = g;
    return g;
}

/** THE SIGN that reads from the door: a placard on a brass pole at the desk's door-side corner, turned to face the door.
 *  sign = { title, sub, color }. */
export function deskSign(rt, S, sign) {
    const { desk, door } = S;
    const dx = door.x - desk.x, dz = door.z - desk.z, m = Math.hypot(dx, dz) || 1;
    // (beside the desk, a step toward the door and to the side of her chair, so it never hides the client)
    const sx = -dz / m, sz = dx / m, side = (S.her.x - desk.x) * sx + (S.her.z - desk.z) * sz > 0 ? -1 : 1;
    const x = desk.x + dx / m * 0.75 + sx * side * 0.55, z = desk.z + dz / m * 0.75 + sz * side * 0.55;
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
    const c = cv.getContext("2d"), col = sign.color || "#1B5E20";
    c.fillStyle = col; c.fillRect(0, 0, 512, 256);
    c.strokeStyle = "#C9A646"; c.lineWidth = 14; c.strokeRect(7, 7, 498, 242);
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#FFD54F";
    let fs = 68; c.font = `900 ${fs}px Fredoka, Arial, sans-serif`;
    while (c.measureText(sign.title).width > 470 && fs > 30) { fs -= 4; c.font = `900 ${fs}px Fredoka, Arial, sans-serif`; }
    c.fillText(sign.title, 256, sign.sub ? 100 : 128);
    if (sign.sub) { c.fillStyle = "#FFFFFF"; let f2 = 34; c.font = `700 ${f2}px Fredoka, Arial, sans-serif`; while (c.measureText(sign.sub).width > 470 && f2 > 18) { f2 -= 2; c.font = `700 ${f2}px Fredoka, Arial, sans-serif`; } c.fillText(sign.sub, 256, 178); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = Math.atan2(dx, dz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.55, 8), new THREE.MeshLambertMaterial({ color: "#C9A646" })); pole.position.y = 0.775; grp.add(pole);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 16), new THREE.MeshLambertMaterial({ color: "#3E2723" })); foot.position.y = 0.02; grp.add(foot);
    // (two faces back to back: it reads right from the door AND from her chair — never mirrored)
    for (const r of [0, Math.PI]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({ map: tex })); b.position.y = 1.8; b.rotation.y = r; grp.add(b); }
    add(rt, grp);
    return grp;
}
/** Walk a room person to a point (their own `post`). */
export function walk(rt, rec, x, z, speed = 1.4) {
    if (STG.fast) { rec.p.obj.position.x = x; rec.p.obj.position.z = z; return Promise.resolve(); }
    return new Promise(res => {
        let t = 0; const keep = rec.post;
        rec.post = (p, dt) => {
            t += dt;
            const q = p.obj.position, dx = x - q.x, dz = z - q.z, m = Math.hypot(dx, dz);
            if (m < 0.06 || t > 9 || rt.disposed) { rec.pose = {}; rec.post = keep; res(); return; }
            const v = Math.min(m, speed * dt); q.x += dx / m * v; q.z += dz / m * v; q.y = 0;
            rec.pose = { walk: speed }; p.face(q.x + dx, q.z + dz, dt, 9);
        };
    });
}
/** Seat / stand a person at a spot. */
export function setAt(rec, sp, sit = true) { const o = rec.p.obj; o.position.set(sp.x, sit ? SEAT_Y : 0, sp.z); o.rotation.y = sp.ry || 0; rec.pose = sit ? { sit: true } : {}; }
/** Sit her in her chair. */
export function seatHer(rt, sp) {
    const me = rt.lulu.obj;
    me.position.set(sp.x, 0.07, sp.z); me.rotation.y = sp.ry || 0;
    rt.luluPose = { sit: true };
}
export function standHer(rt) { rt.luluPose = null; if (rt.lulu && rt.lulu.obj) rt.lulu.obj.position.y = 0; }
/** A visitor walks in from the door to the chair and sits. → the person's rec. */
export async function walkIn(rt, id, cast, name, colors, S) {
    try { await ensureModels([MODEL[cast] || "npcMan"]); } catch (e) { /* */ }
    if (rt.disposed) return null;
    const rec = rt.person(id, MODEL[cast] || "npcMan", { x: S.door.x, z: S.door.z, ry: 0 }, { name, colors, collide: false, faceLulu: false });
    // (from the door to just in front of the chair, then down)
    await walk(rt, rec, S.client.x + Math.sin(S.client.ry || 0) * 0.5, S.client.z + Math.cos(S.client.ry || 0) * 0.5, 1.5);
    if (rt.disposed) return rec;
    setAt(rec, S.client, true);
    return rec;
}
/** Out of the chair, back to the door, gone. */
export function walkOut(rt, rec, S) {
    if (!rec) return Promise.resolve();
    rec.pose = {}; rec.p.obj.position.y = 0;
    const gone = () => { try { rec.p.obj.removeFromParent(); } catch (e) { /* */ } const i = rt.people.indexOf(rec); if (i >= 0) rt.people.splice(i, 1); if (rt.byId[rec.id] === rec) delete rt.byId[rec.id]; };
    if (STG.fast || rt.disposed) { gone(); return Promise.resolve(); }
    return walk(rt, rec, S.door.x, S.door.z, 1.7).then(gone);
}
export const act = (rec, g) => { try { if (rec && rec.p && rec.p.act) rec.p.act(g); else if (rec && rec.act) rec.act(g); } catch (e) { /* */ } };

// ── THE SHEET: a drawn paper beside the talk (the ticket / the tape / the books), redrawn as she fills it ──
css("finSheet", `
#finSheet { position: fixed; right: max(14px, env(safe-area-inset-right)); top: 16%; width: 190px; z-index: 29; pointer-events: none;
  opacity: 0; transform: translateY(-12px) rotate(3deg); transition: opacity .25s ease, transform .25s ease; filter: drop-shadow(0 6px 10px rgba(0,0,0,.35)); }
#finSheet.on { opacity: 1; transform: translateY(0) rotate(1.5deg); }
#finSheet img { width: 100%; display: block; border-radius: 6px; }
@media (max-aspect-ratio: 1/1) { #finSheet { width: 150px; top: 10%; } }
@media (max-height: 500px) and (min-aspect-ratio: 1/1) { #finSheet { width: 150px; top: 64px; } }
`);
/** Show / redraw the sheet: draw(g, w, h) paints a 256 × 340 paper. */
export function sheet(draw) {
    try { H.dropToast("earn:first"); H.dropToast("careers:radio"); H.dropToast("careers"); } catch (e) { /* */ }      // (the clock-in / clock-out line never floats over the sheet)
    let el = document.getElementById("finSheet");
    if (!el) { el = document.createElement("div"); el.id = "finSheet"; el.innerHTML = "<img alt=''>"; document.body.appendChild(el); }
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 340;
    try { draw(cv.getContext("2d"), 256, 340); } catch (e) { console.error("[finance] sheet", e); }
    el.querySelector("img").src = cv.toDataURL();
    el._want = true;
    requestAnimationFrame(() => { if (el._want) el.classList.add("on"); });
    return el;
}
export function hideSheet() { const el = document.getElementById("finSheet"); if (el) { el._want = false; el.classList.remove("on"); } }
export const sheetOn = () => { const el = document.getElementById("finSheet"); return !!(el && el.classList.contains("on")); };

/** Paper helpers. */
export function paper(g, w, h, head, color = "#1B5E20") {
    g.fillStyle = "#FFFDF4"; g.fillRect(0, 0, w, h);
    g.fillStyle = color; g.fillRect(0, 0, w, 44);
    g.fillStyle = "#FFFFFF"; g.font = "800 19px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(head, w / 2, 23);
    g.strokeStyle = "#D7CCC8"; g.lineWidth = 1;
    for (let y = 70; y < h - 10; y += 30) { g.beginPath(); g.moveTo(12, y); g.lineTo(w - 12, y); g.stroke(); }
}
export function line(g, label, value, y, w, { color = "#263238", hand = false } = {}) {
    g.textAlign = "left"; g.textBaseline = "alphabetic";
    g.fillStyle = "#8D6E63"; g.font = "700 12px Fredoka, Arial, sans-serif"; g.fillText(label, 14, y);
    const room = w - 14 - 14 - g.measureText(label).width - 8;      // (what's written stays beside its label: "Bubbe Raizy (Mr. Feivish's cousin)" ran over CLIENT and off the ticket)
    g.fillStyle = color; g.font = hand ? "700 17px 'Comic Sans MS', 'Fredoka', cursive" : "800 16px Fredoka, Arial, sans-serif";
    g.textAlign = "right"; g.fillText(value || "—", w - 14, y, room);
}
export function stamp(g, text, x, y, color = "#C62828", rot = -0.22) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.strokeStyle = color; g.lineWidth = 4; g.strokeRect(-70, -20, 140, 40);
    g.fillStyle = color; g.font = "900 22px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, 0, 1); g.restore();
}
// (she was taken out in the middle of a shift: the sheet and the trader's SHOUT! button come off her screen with the room)
on("interior:leave", () => { hideSheet(); const b = document.getElementById("finShout"); if (b) b.classList.remove("on", "hit"); });
