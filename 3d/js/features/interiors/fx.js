// interiors/fx.js — the little effects every interior shares: confetti-style
// particles, floating speech bubbles (world-space sprites), canvas-painted
// signs/screens, and a tiny WebAudio synth for the 2D game's blips and the
// jukebox's klezmer loop.
import { stage } from "../../core/showit.js";
import { setGroove } from "../../beats.js";
import { BODY } from "../../core/bodysound.js";
import * as THREE from "three";
import { save3d } from "../../core/save.js";
import { ctx as game, hook } from "../../core/ctx.js";
import { hudRects } from "../../hud.js";
import { audio as coreAudio, sharedAudio, sharedOut } from "../../audio.js";

// ── particles ────────────────────────────────────────────────────────────
const MAXP = 240;
export class Particles {
    constructor(set) {
        const geo = set.own(new THREE.IcosahedronGeometry(1, 0));
        const mat = set.own(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false }));
        this.mesh = new THREE.InstancedMesh(geo, mat, MAXP);
        this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.mesh.frustumCulled = false;
        this.mesh.renderOrder = 5;
        this.list = [];
        this.m = new THREE.Matrix4();
        this.q = new THREE.Quaternion();
        this.c = new THREE.Color();
        this.zero = new THREE.Matrix4().makeScale(0, 0, 0);
        for (let i = 0; i < MAXP; i++) { this.mesh.setMatrixAt(i, this.zero); this.mesh.setColorAt(i, this.c.set(0xffffff)); }
        set.add(this.mesh);
    }
    /** emit(x, y, z, vx, vy, vz, size, life, color, gravity) */
    emit(x, y, z, vx, vy, vz, size, life, color, gravity = 9) {
        if (this.list.length >= MAXP) this.list.shift();
        this.list.push({ x, y, z, vx, vy, vz, size, life, max: life, color: new THREE.Color(color), g: gravity, spin: Math.random() * 6 });
    }
    burst(pos, colors, n = 14, speed = 2.6, size = 0.06, life = 0.9, up = 2.2, gravity = 7) {
        for (let i = 0; i < n; i++) {
            const a = Math.random() * Math.PI * 2, s = speed * (0.4 + Math.random() * 0.8);
            this.emit(pos.x, pos.y, pos.z, Math.cos(a) * s, up + Math.random() * up, Math.sin(a) * s,
                size * (0.6 + Math.random() * 0.8), life * (0.7 + Math.random() * 0.6), colors[i % colors.length], gravity);
        }
    }
    update(dt) {
        const L = this.list;
        for (let i = L.length - 1; i >= 0; i--) {
            const p = L[i];
            p.life -= dt;
            if (p.life <= 0) { L.splice(i, 1); continue; }
            p.vy -= p.g * dt;
            p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
            if (p.y < 0.02) { p.y = 0.02; p.vy *= -0.3; p.vx *= 0.6; p.vz *= 0.6; }
            p.spin += dt * 5;
        }
        for (let i = 0; i < MAXP; i++) {
            const p = L[i];
            if (!p) { this.mesh.setMatrixAt(i, this.zero); continue; }
            const s = p.size * Math.min(1, p.life / (p.max * 0.35));
            this.q.setFromAxisAngle(AX, p.spin);
            this.m.compose(TMP.set(p.x, p.y, p.z), this.q, SC.set(s, s, s));
            this.mesh.setMatrixAt(i, this.m);
            this.mesh.setColorAt(i, p.color);
        }
        this.mesh.instanceMatrix.needsUpdate = true;
        if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    }
}
const AX = new THREE.Vector3(0.3, 1, 0.2).normalize();
const TMP = new THREE.Vector3(), SC = new THREE.Vector3(), FWD = new THREE.Vector3(), UP = new THREE.Vector3();
/** The edges a room bubble never crosses, in screen units (−1…1): its whole box — the tail included — inside them every frame. */
export const EDGE_Y = 0.97, EDGE_X = 0.98;
/** ci/lookpass3 — a room PERSON's line is shown only while they're in her picture: farther than `far` m from the lens, or
 *  their head off screen (by `out`; back once it's `back` inside — no flicker at the edge), their bubble isn't drawn at all
 *  (the lobby's chatter up in her hotel room, the bank guard's zzZ from off screen, slid onto the edge). Her own lines,
 *  and a bubble pinned to a spot rather than a person, always show. */
export const SPEAKER = { far: 16, out: 1.08, back: 1.0, head: 1.6 };
// the corner HUD (the hearts / coins pills, ❚❚, 📱) a room's bubble must never sit on (the owner: no clutter) — its boxes in
// view coordinates (−1..1), read at most every 0.4 s
// (the list itself — and the one safe-area rule every world bubble keeps to — is hud.js › hudRects / bubbleSpot; ci/polish1)
let hudAt = -1e9, hudBoxes = [];
function hudCorners() {
    const now = performance.now();
    if (now - hudAt < 400) return hudBoxes;
    hudAt = now; hudBoxes = [];
    if (typeof document === "undefined") return hudBoxes;
    const W = innerWidth || 1, H = innerHeight || 1;
    const rs = hudRects().slice();
    // (ci/lookpass3: and a toast — "First time here +25" printed over the rebbetzin's line in the shul)
    for (const e of document.querySelectorAll("#toasts .toast")) { const q = e.getBoundingClientRect(); if (q.width && q.height && +getComputedStyle(e).opacity > 0.05) { q.news = true; rs.push(q); } }
    for (const r of rs) hudBoxes.push({ x0: r.left / W * 2 - 1 - 0.02, x1: r.right / W * 2 - 1 + 0.02, y0: 1 - r.bottom / H * 2 - 0.03, y1: 1 - r.top / H * 2 + 0.02, news: r.news });
    return hudBoxes;
}

// ci/lookpass7-clerk — an OPEN CARD (a rack's / a shelf's buy card, a menu: #screenCard) is what she's reading: no room
// bubble may cover it (the clerk's hello was drawn over the rack card). Its box in view coordinates (−1..1), read at most
// every 0.25 s; null while no card is up.
let cardAt = -1e9, cardBox = null;
export function cardRect() {
    const now = performance.now();
    if (now - cardAt < 250) return cardBox;
    cardAt = now; cardBox = null;
    if (typeof document === "undefined") return null;
    const sc = document.getElementById("screenCard"), scr = document.getElementById("screen");
    if (!sc || !sc.offsetParent || (scr && scr.classList.contains("hidden"))) return null;
    const q = sc.getBoundingClientRect();
    if (q.width < 20 || q.height < 20) return null;
    const W = innerWidth || 1, H = innerHeight || 1;
    cardBox = { x0: q.left / W * 2 - 1 - 0.02, x1: q.right / W * 2 - 1 + 0.02, y0: 1 - q.bottom / H * 2 - 0.02, y1: 1 - q.top / H * 2 + 0.03 };
    return cardBox;
}

// ── canvas-painted planes (signs, TV screens, posters, chalkboards) ──────
/**
 * canvasPlane(set, w, h, draw(g, W, H, t), { px: 512, lit: false, emissive })
 * → { mesh, redraw(t) }. lit=false uses an unlit material (screens/neon);
 *   lit=true a standard material (paper posters that should take the room light).
 */
export function canvasPlane(set, w, h, draw, { px = 512, lit = false, double = false } = {}) {
    const c = document.createElement("canvas");
    c.width = px; c.height = Math.max(8, Math.round(px * h / w));
    const g = c.getContext("2d");
    const tex = set.own(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const mat = set.own(lit ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })
        : new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    if (double) mat.side = THREE.DoubleSide;
    const mesh = new THREE.Mesh(set.own(new THREE.PlaneGeometry(w, h)), mat);
    mesh.userData.keepClear = true;      // (a sign / menu board / poster / screen: speech bubbles slide off it — Bubbles.layout)
    const api = {
        mesh, canvas: c, g,
        redraw(t = 0) { g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height, t); tex.needsUpdate = true; },
    };
    api.redraw(0);
    return api;
}

/** Text with an outline, centred; handles "\n". */
export function drawLines(g, text, x, y, size, fill, { stroke = null, lw = 0, font = "Fredoka, Arial, sans-serif", weight = 700, lh = 1.15, maxW = 0 } = {}) {
    const lines = String(text).split("\n");
    g.font = `${weight} ${size}px ${font}`;
    g.textAlign = "center"; g.textBaseline = "middle";
    const y0 = y - (lines.length - 1) * size * lh / 2;
    // (no width asked for: never wider than the sign itself. "(the oven, not the pizza)" and four more ran off both edges)
    const T = !maxW && g.canvas && g.getTransform ? g.getTransform() : null, room = T && T.a === 1 && !T.b && !T.e && x > 0 && x < g.canvas.width ? 2 * Math.min(x, g.canvas.width - x) - 10 : 0;
    lines.forEach((l, i) => {
        const yy = y0 + i * size * lh;
        if (room > 20) { g.font = `${weight} ${size}px ${font}`; const w = g.measureText(l).width + lw; if (w > room) g.font = `${weight} ${size * room / w}px ${font}`; }
        if (stroke && lw) { g.lineJoin = "round"; g.strokeStyle = stroke; g.lineWidth = lw; g.strokeText(l, x, yy, maxW || undefined); }
        g.fillStyle = fill; g.fillText(l, x, yy, maxW || undefined);
    });
}

export function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

/** Two little drawn quavers (a sung line's bubble, core/showit.js) at x, y on a bubble canvas. */
function drawNotes(g, x, y) {
    g.save(); g.fillStyle = "#8E5CC2"; g.strokeStyle = "#2b1b2e"; g.lineWidth = 2.5;
    for (const [dx, dy, s] of [[-34, 10, 1], [0, 0, 0.85]]) {
        g.beginPath(); g.ellipse(x + dx, y + dy + 26 * s, 9 * s, 6.5 * s, -0.35, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillRect(x + dx + 6 * s, y + dy - 4, 4 * s, 30 * s); g.strokeRect(x + dx + 6 * s, y + dy - 4, 4 * s, 30 * s);
    }
    g.restore();
}
// ── speech bubbles (sprites that float above someone's head) ─────────────
// the game's own lettering on the canvas: Fredoka (shipped in vendor/fonts) is asked for up front; a bubble drawn before
// it's ready is drawn again the moment it arrives (a canvas never re-renders by itself — rooms' lines came out in Arial)
const BFONTS = ["700 44px Fredoka", "600 38px Fredoka", "700 52px Fredoka"];
let fontsReady = false;
const fontWaiters = new Set();
try {
    if (typeof document !== "undefined" && document.fonts && document.fonts.load) {
        Promise.all(BFONTS.map(f => document.fonts.load(f))).then(() => { fontsReady = true; for (const fn of fontWaiters) { try { fn(); } catch (e) { /* gone */ } } fontWaiters.clear(); }, () => { fontsReady = true; });
    } else fontsReady = true;
} catch (e) { fontsReady = true; }
// (the rooms with a bubble up: placed once more right before the draw — Bubbles.late)
const LIVE = new Set();
hook("prerenderView", (dt, cam) => { for (const B of LIVE) { if (B.set.camera === cam) { try { B.late(); } catch (e) { console.error("[bubbles late]", e); } } } });
export class Bubbles {
    constructor(set) { this.set = set; this.list = []; }
    /** say(text, anchorObj | Vector3, secs, {color, bg, yOff}) */
    say(text, at, secs = 2.6, { color = "#2b1b2e", bg = "#ffffff", yOff = 2.1, size = 1, cap = false, hideOff = false, answer = false } = {}) {
        // 🎬 its *stage directions* are played on the speaker (a gesture, a sound + a drawn burst), never written —
        // a whisper is a smaller italic bubble with a dashed edge, a yell a bigger one, a song gets notes (core/showit.js)
        const raw = String(text), st = stage(raw, at, { lulu: !!cap });
        text = st.text;
        // (ci/artpass: no emoji painted into a room's bubble — the canvas draws them as the system's emoji font; a line that
        //  is ONLY emoji keeps them)
        { const t2 = String(text).replace(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*\uFE0F?/gu, "").replace(/[ \t]{2,}/g, " ").replace(/ +([,!?]|\.(?!\.)|…(?!\S))/g, "$1").trim(); if (/\p{L}/u.test(t2)) text = t2; }
        if (st.hide) { for (const b of this.list) if (b.at === at) b.t = Math.min(b.t, 0.15); return; }    // (a noise / a gesture alone: no bubble)
        // one bubble per anchor
        for (const b of this.list) if (b.at === at) b.t = Math.min(b.t, 0.15);
        // (a long line gets a wider bubble — ≤ ~3 lines instead of 4–5 stacked over the speaker; ci/artpass)
        const cam0 = this.set.camera, W = String(text).length > 80 && cam0 && cam0.aspect < 1 ? 860 : 640, fs = st.manner === "whisper" ? 38 : st.manner === "yell" ? 52 : 44;
        const font = `${st.manner === "whisper" ? "italic 600" : st.manner === "yell" ? "700" : "700"} ${fs}px Fredoka, "Arial Rounded MT Bold", ui-rounded, Arial, sans-serif`;
        const c = document.createElement("canvas");
        c.width = W;
        const g = c.getContext("2d");
        const body = text;
        // (tf: where the tail sits across the canvas, 0…1 — 0.5 = the middle; layout() moves it toward the speaker)
        const paint = (tf = 0.5) => {
        text = body;
        g.font = font;
        // (a long line wraps — squeezed onto one line it came out as a thin unreadable strip across a phone)
        const lines = [];
        for (const para of String(text).split("\n")) {
            let cur = "";
            for (const w of para.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && g.measureText(t).width > W - 96) { lines.push(cur); cur = w; } else cur = t; }
            lines.push(cur);
        }
        text = lines.join("\n");
        const H = Math.round(fs * 1.25 * lines.length + 52);
        c.height = H + 26;
        g.font = font;
        const tw = Math.min(W - 20, Math.max(...lines.map(l => g.measureText(l).width)) + 56);
        const x0 = (W - tw) / 2;
        g.fillStyle = "rgba(0,0,0,0.18)"; roundRect(g, x0 + 4, 8, tw, H - 4, 30); g.fill();
        g.fillStyle = bg; roundRect(g, x0, 2, tw, H - 6, 30); g.fill();
        const want = W * tf, tx = Math.max(x0 + 36, Math.min(x0 + tw - 36, want)), tip = tx + Math.max(-26, Math.min(26, want - tx)) + 4;
        g.beginPath(); g.moveTo(tx - 18, H - 6); g.lineTo(tip, H + 22); g.lineTo(tx + 18, H - 6); g.closePath(); g.fill();
        if (st.manner === "whisper") { g.save(); g.setLineDash([14, 10]); g.lineWidth = 4; g.strokeStyle = "rgba(43,27,46,.45)"; roundRect(g, x0 + 7, 9, tw - 14, H - 20, 24); g.stroke(); g.restore(); }
        // (the on-foot bubble's look: a thin ink edge round the white, the same soft drop)
        g.save(); g.lineWidth = 3; g.strokeStyle = "rgba(43,27,46,.16)"; roundRect(g, x0 + 1.5, 3.5, tw - 3, H - 9, 29); g.stroke(); g.restore();
        drawLines(g, text, W / 2, (H - 4) / 2 + 2, fs, color, { maxW: tw - 30, weight: st.manner === "whisper" ? "italic 600" : 700, font: 'Fredoka, "Arial Rounded MT Bold", ui-rounded, Arial, sans-serif' });
        if (st.manner === "sing") drawNotes(g, x0 + tw - 10, 26);
        return tw;
        };
        const tw = paint();
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        const mat = new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, toneMapped: false });
        const sp = new THREE.Sprite(mat);
        const sw = 2.6 * size * W / 640;
        sp.scale.set(sw, sw * c.height / W, 1);
        sp.renderOrder = 10;
        this.set.add(sp);
        const b = { sp, mat, tex, at, t: secs, yOff, life: secs, w: sw, h: sw * c.height / W, fill: tw / W, cap, hideOff, answer, text: raw.slice(0, 80), shown: String(text).slice(0, 80), tailF: 0.5 };
        b.repaint = tf => { paint(tf); tex.needsUpdate = true; b.tailF = tf; };
        this.list.push(b);
        if (!fontsReady) fontWaiters.add(() => {
            if (!this.list.includes(b)) return;
            const w2 = paint();
            b.h = b.w * c.height / W; b.fill = w2 / W;
            tex.needsUpdate = true;
            this.fit(b);
        });
        const p = at.isVector3 ? at : at.position;
        sp.position.set(p.x, p.y + yOff, p.z);
        this.fit(b);
    }
    /** (the on-foot camera indoors sits close to the walls — ci/doors — and a phone held upright sees a narrow slice: a
     *  bubble near the lens filled the screen in giant letters. Never wider than ~90 % of the view / taller than a third
     *  of it at its distance: the same readable size it has across the room.) */
    fit(b) {
        const cam = this.set.camera;
        if (!cam || !cam.isPerspectiveCamera) return;
        cam.updateMatrixWorld();      // (this frame's camera — the last render's can be frames old)
        const tn = Math.tan(cam.fov * Math.PI / 360), P = b.sp.position;
        const FW = FWD.setFromMatrixColumn(cam.matrixWorld, 2).negate();
        let k = 1, vh = 1;
        const size = () => {
            // (its DEPTH in front of the lens, not the straight-line distance: off to a side the distance is longer than
            //  the depth, so "90 % of the view" came out wider than the screen there and no slide could fit it — sweepphone2
            //  "Who put a SPOON down here?" −0.67..1.13; sweep-health2)
            const dz = (P.x - cam.position.x) * FW.x + (P.y - cam.position.y) * FW.y + (P.z - cam.position.z) * FW.z;
            const d = Math.max(0.3, dz > 0.3 ? dz : cam.position.distanceTo(P));
            vh = 2 * d * tn;
            // (her own line — b.cap — at most its normal size: ~60 % of a landscape view's width, a quarter of its height;
            //  ci/roomcam)
            // (everyone else's — the room's people — smaller still: never more than ~a quarter of the view; the owner: clutter)
            const wk = b.cap && cam.aspect >= 1 ? 0.6 : 0.7, hk = b.cap ? 0.25 : 0.24;
            const kMax = Math.min((vh * cam.aspect * wk) / (b.w * b.fill), (vh * hk) / b.h);
            k = Math.min(1, kMax);
            // (and never too small to read: someone across the room still talks in letters a phone can read — at least
            //  ~7 % of the view's height a bubble line, within the caps above; ci/icons)
            k = Math.max(k, Math.min(kMax, (vh * 0.07 * Math.max(1, b.h / (b.w * 0.2))) / b.h));
            b.sp.scale.set(b.w * k, b.h * k, 1);
        };
        size();
        // (a marker over someone else — hideOff, together/rooms.js' 💬 — is hidden while they're off screen, never dragged
        //  into a corner of the view)
        if (b.hideOff) {
            TMP.copy(P).project(cam);
            b.off = !(TMP.z < 1 && Math.abs(TMP.x) < 1 && TMP.y > -1 && TMP.y < 1);
            if (b.off) return;
        }
        // (…and never off the top of the screen: a bubble over someone near the lens rose past the edge, its first lines
        //  cut — it comes down until its top is on screen)
        TMP.set(P.x, P.y + b.h * k / 2, P.z).project(cam);
        let moved = false;
        if (TMP.z < 1 && TMP.y > 0.9) { P.y -= (TMP.y - 0.9) * vh / 2; moved = true; }
        // (…nor off a side: someone at the edge of a phone held upright had the start of their line cut — it slides in
        //  along the camera's right until both ends are on screen; ci/sweep-phone)
        SC.setFromMatrixColumn(cam.matrixWorld, 0);
        const side = () => {
            const rx = P.x - cam.position.x, ry = P.y - cam.position.y, rz = P.z - cam.position.z;
            const z = rx * FW.x + ry * FW.y + rz * FW.z;
            if (z <= 0.3) return false;
            const hw = z * tn * cam.aspect, cx = (rx * SC.x + ry * SC.y + rz * SC.z) / hw, half = (b.w * b.fill * k / 2) / hw;
            const over = cx - half < -0.96 ? -0.96 - (cx - half) : cx + half > 0.96 ? 0.96 - (cx + half) : 0;
            if (over) P.addScaledVector(SC, over * hw);
            return !!over;
        };
        if (side()) moved = true;
        if (moved) { size(); side(); }      // (moved = a new depth: sized again, and its ends checked again at that size)
        this.clearHud(b, k, cam, tn, FW);
    }
    /** The bubble's box on the picture (view coordinates −1..1) — null when it's behind the lens. */
    box(b, cam) {
        if (!cam || !cam.isPerspectiveCamera) return null;
        const P = b.sp.position, tn = Math.tan(cam.fov * Math.PI / 360);
        SC.setFromMatrixColumn(cam.matrixWorld, 0); UP.setFromMatrixColumn(cam.matrixWorld, 1); cam.getWorldDirection(FWD);
        const rx = P.x - cam.position.x, ry = P.y - cam.position.y, rz = P.z - cam.position.z;
        const z = rx * FWD.x + ry * FWD.y + rz * FWD.z;
        if (z <= 0.3) return null;
        const hh = z * tn, hw = hh * cam.aspect;
        const cx = (rx * SC.x + ry * SC.y + rz * SC.z) / hw, cy = (rx * UP.x + ry * UP.y + rz * UP.z) / hh;
        const halfW = (b.sp.scale.x * (b.fill || 1) / 2) / hw, halfH = (b.sp.scale.y / 2) / hh;
        return { x0: cx - halfW, x1: cx + halfW, y0: cy - halfH, y1: cy + halfH, cy, hh };
    }
    /** ci/lookpass7-clerk — never over an open card: a bubble that would overlap it slides UP to just above the card (if
     *  it fits there under the screen's top and off the corner HUD); no room → it isn't drawn while the card is up.
     *  → true = hide it this frame. */
    offCard(b, cam) {
        const c = cardRect();
        if (!c) return false;
        const q = this.box(b, cam);
        if (!q || q.x1 < c.x0 || q.x0 > c.x1 || q.y1 < c.y0 || q.y0 > c.y1) return false;
        const half = (q.y1 - q.y0) / 2, want = c.y1 + half + 0.02;
        const hit = (y) => hudCorners().some(r => q.x1 > r.x0 && q.x0 < r.x1 && y + half > r.y0 && y - half < r.y1);
        if (want + half > EDGE_Y || hit(want)) return true;
        UP.setFromMatrixColumn(cam.matrixWorld, 1);
        b.sp.position.addScaledVector(UP, (want - q.cy) * q.hh);
        return false;
    }
    /** Never on the corner HUD (the pills, ❚❚, 📱): a bubble that would overlap one slides down below it; if there's no room
     *  below, it shrinks (≥ half its size) until it clears. */
    clearHud(b, k, cam, tn, FW) {
        const boxes = hudCorners().filter(r => !r.news);      // (a passing toast: layout() rests the words on top of it — under it they lay on her coat)
        if (!boxes.length) return;
        const P = b.sp.position;
        SC.setFromMatrixColumn(cam.matrixWorld, 0); UP.setFromMatrixColumn(cam.matrixWorld, 1);
        for (let pass = 0; pass < 3; pass++) {
            const rx = P.x - cam.position.x, ry = P.y - cam.position.y, rz = P.z - cam.position.z;
            const z = rx * FW.x + ry * FW.y + rz * FW.z;
            if (z <= 0.3) return;
            const hh = z * tn, hw = hh * cam.aspect;
            const cx = (rx * SC.x + ry * SC.y + rz * SC.z) / hw, cy = (rx * UP.x + ry * UP.y + rz * UP.z) / hh;
            const halfW = (b.sp.scale.x * b.fill / 2) / hw, halfH = (b.sp.scale.y / 2) / hh;
            const hit = boxes.find(r => cx + halfW > r.x0 && cx - halfW < r.x1 && cy + halfH > r.y0 && cy - halfH < r.y1);
            if (!hit) return;
            const want = hit.y0 - halfH - 0.02;                    // (its top just under the HUD item)
            if (want - halfH > -0.95) { P.addScaledVector(UP, (want - cy) * hh); continue; }
            // (no room below: smaller, then try again)
            const s = Math.max(0.5, (hit.y0 + 0.95) / (2 * halfH + 0.04));
            b.sp.scale.multiplyScalar(s);
            if (s <= 0.5) return;
        }
    }
    /** ci/artpass — a bubble never lands on a sign / menu board / poster (canvasPlane meshes: userData.keepClear), on
     *  SOMEONE ELSE's head, or on another bubble: on screen, it slides (up first, then sideways — ≤ about a bubble's width,
     *  so its tail still reads as theirs) to the nearest clear place; eased, re-aimed 5× a second. `this.heads()` (set by
     *  the engine) → the room's people objects. */
    obstacles() {
        const cam = this.set.camera, now = performance.now();
        if (this._obsT && now - this._obsT < 200 && this._obsCam === cam) return this._obs;
        this._obsT = now; this._obsCam = cam;
        const out = { signs: [], heads: [] };
        if (!cam || !cam.isPerspectiveCamera) return (this._obs = out);
        cam.updateMatrixWorld();
        // the signs: found once (a room's signs don't come and go), projected each refresh
        if (!this._signs || now - (this._signsT || 0) > 3000) {
            this._signsT = now; this._signs = [];
            const root = this.set.scene || this.set;
            if (root && root.traverse) root.traverse(o => { if (o.isMesh && o.userData && o.userData.keepClear && o.geometry && o.geometry.parameters && o.geometry.parameters.width) this._signs.push(o); });
        }
        const R = (pts) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9, front = 0; for (const p of pts) { TMP.copy(p).project(cam); if (TMP.z < 1 && TMP.z > -1) front++; x0 = Math.min(x0, TMP.x); x1 = Math.max(x1, TMP.x); y0 = Math.min(y0, TMP.y); y1 = Math.max(y1, TMP.y); } return front === pts.length ? { x0, x1, y0, y1 } : null; };
        const C = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
        for (const o of this._signs) {
            if (!o.visible || !o.parent) continue;
            let vis = true; for (let p = o.parent; p; p = p.parent) if (!p.visible) { vis = false; break; }
            if (!vis) continue;
            o.updateWorldMatrix(true, false);
            const { width: w, height: h } = o.geometry.parameters;
            C[0].set(-w / 2, -h / 2, 0); C[1].set(w / 2, -h / 2, 0); C[2].set(w / 2, h / 2, 0); C[3].set(-w / 2, h / 2, 0);
            for (const c of C) c.applyMatrix4(o.matrixWorld);
            const r = R(C); if (r && r.x1 > -1 && r.x0 < 1 && r.y1 > -1 && r.y0 < 1) out.signs.push(r);
        }
        const heads = this.heads ? this.heads() : [];
        for (const h of heads) {
            if (!h || !h.visible) continue;
            h.getWorldPosition(TMP);
            const y = TMP.y;
            C[0].set(TMP.x, y + 1.35, TMP.z); C[1].set(TMP.x, y + 1.95, TMP.z); C[2].set(TMP.x, y + 0.05, TMP.z);
            const a = R([C[0]]), b = R([C[1]]);
            if (!a || !b) continue;
            const hw = Math.abs(a.y0 - b.y0) * 0.45; const f = R([C[2]]);
            out.heads.push({ o: h, x0: b.x0 - hw, x1: b.x0 + hw, y0: a.y0, y1: b.y0, yf: f ? f.y0 : a.y0 });
        }
        return (this._obs = out);
    }
    layout(b, i, dt) {
        const cam = this.set.camera;
        if (!cam || !cam.isPerspectiveCamera || b.off) return;
        if (b.gone) { b.rect = null; return; }
        const P = b.sp.position, tn = Math.tan(cam.fov * Math.PI / 360);
        FWD.setFromMatrixColumn(cam.matrixWorld, 2).negate(); SC.setFromMatrixColumn(cam.matrixWorld, 0); UP.setFromMatrixColumn(cam.matrixWorld, 1);
        const rx = P.x - cam.position.x, ry = P.y - cam.position.y, rz = P.z - cam.position.z;
        const z = rx * FWD.x + ry * FWD.y + rz * FWD.z;
        if (z <= 0.3) return;
        const hh = z * tn, hw = hh * cam.aspect;
        const cx = (rx * SC.x + ry * SC.y + rz * SC.z) / hw, cy = (rx * UP.x + ry * UP.y + rz * UP.z) / hh;
        let halfW = (b.sp.scale.x * (b.fill || 1) / 2) / hw, halfH = (b.sp.scale.y / 2) / hh;
        // (ci/artpass: little room between the speaker's head and the HUD above him — the pizza man under the coin pill, the
        //  desk cop under the objective chip: the bubble gets SMALLER to fit that gap, on top of his head, instead of sliding
        //  away (a wrong tail) or down onto him. b.shrink is re-aimed with the rest, applied every frame.)
        if (b.shrink && b.shrink < 1) { b.sp.scale.multiplyScalar(b.shrink); halfW *= b.shrink; halfH *= b.shrink; }
        b.rect = null;
        b.reT = (b.reT || 0) - dt;
        if (b.reT <= 0) {
            b.reT = 0.2;
            const ob = this.obstacles(), own = b.at;
            const owner = h => h === own || (own && own.parent === h) || (own && h.parent === own);
            // what it must keep off, by how much it matters: the HUD never (it's read every second), an older bubble, someone
            // else's face, then a sign — a sign LOSES to a bubble that stays by its speaker (the coordinator's rule)
            // (ci/artpass: and never on its OWN speaker — head + shoulders — or he hides behind his own words: weight 20)
            const mine = ob.heads.filter(h => owner(h.o)).map(h => ({ x0: h.x0 - (h.x1 - h.x0) * 0.4, x1: h.x1 + (h.x1 - h.x0) * 0.4, y0: h.y0 - (h.y1 - h.y0) * 0.9, y1: h.y1 - (h.y1 - h.y0) * 0.25 }));
            // the head's top on screen + the ceiling above it (the HUD over him, else the screen's top)
            const head = ob.heads.find(h => owner(h.o));
            const mx0 = Math.min(halfW * 0.5, 0.5 / hw);
            let base = 0, baseX = 0;
            if (head) {
                const top = head.y1, full = halfH / (b.shrink || 1), fullW = halfW / (b.shrink || 1);
                // (a passing toast is no ceiling: it made the words small and pushed them down over her; they rest on top of it, below)
                // the ceiling over him for a bubble at dx (the HUD over it, else the screen's top) — pick the dx (≤ 0.5 m) with the most room
                const ceilAt = dx => { let c = 0.97; for (const r of hudCorners()) if (!r.news && r.x1 > cx + dx - fullW && r.x0 < cx + dx + fullW && r.y0 > top - 0.02) c = Math.min(c, r.y0); return c; };
                let ceil = -9;
                for (const dx of [0, mx0, -mx0]) { const c = ceilAt(dx); if (c > ceil + 0.01) { ceil = c; baseX = dx; } }
                const room = ceil - top - 0.015;
                // (ci/polish3: down to 0.6 — a close upright shot has little room over his head, and the bubble went on his face)
                // (…and never under ~20 px a line, its air and tail included = letters of 8 px: far away already, "No dogs! Health department!" came out 6 px tall on a phone; it goes beside him instead)
                const line = full * (typeof innerHeight === "number" ? innerHeight : 800) / Math.max(1, b.h / (b.w * 0.2)), least = Math.max(0.6, Math.min(1, 20 / Math.max(1, line)));
                const k = Math.min(b.tight ? Math.max(b.tight, least) : 1, room > 0 && room < 2 * full ? Math.max(least, room / (2 * full)) : 1);
                if (Math.abs(k - (b.shrink || 1)) > 0.03) { b.sp.scale.multiplyScalar(k / (b.shrink || 1)); halfW *= k / (b.shrink || 1); halfH *= k / (b.shrink || 1); b.shrink = k; }
                // (its tail on the top of his head: never lower than that, never above the ceiling)
                if (cy - halfH < top) base = Math.min(top + halfH - cy, Math.max(0, ceil - halfH - cy));
            }
            // (ci/polish3: his OWN face weighs nearly what the HUD does — a close room shot put "Kids? Is someone up?" right over
            //  the speaker's face: over his chest or beside him reads, over his face never does)
            // (and the rest of him costs more than a face behind him: with a toast over Lulu's head and somebody further back, her words lay on her own coat)
            const body = ob.heads.filter(h => owner(h.o)).map(h => ({ x0: h.x0 - (h.x1 - h.x0) * 0.4, x1: h.x1 + (h.x1 - h.x0) * 0.4, y0: h.yf, y1: h.y0 - (h.y1 - h.y0) * 0.9 })).filter(r => r.y1 > r.y0);
            const groups = [[hudCorners(), 30], [mine, 24], [body, 14], [ob.heads.filter(h => !owner(h.o)), 3], [ob.signs, 1]];
            const olds = []; for (let k = 0; k < i; k++) { const q = this.list[k]; if (q.rect && q !== b && q.at !== own) olds.push(q.rect); }
            groups.push([olds, 6]);
            const cost = (ax, ay) => { let c = 0; for (const [boxes, w] of groups) for (const r of boxes) { const ox = Math.min(ax + halfW, r.x1) - Math.max(ax - halfW, r.x0), oy = Math.min(ay + halfH, r.y1) - Math.max(ay - halfH, r.y0); if (ox > 0 && oy > 0) c += w * ox * oy / (4 * halfW * halfH) + (w >= 30 && ox > 0.015 && oy > 0.015 ? 50 : 0); }
                // (rule 1, before everything: the whole bubble on screen — a speaker high in the frame never pushes it off the top)
                if (ax - halfW < -0.98 || ax + halfW > 0.98 || ay + halfH > 0.97 || ay - halfH < -0.97) c += 1000;
                return c; };      // (any HUD overlap at all: out — the boxes carry a margin of 0.02: that may touch)
            // stays BY its speaker: sideways ≤ 0.5 m (its tail still on them), up ≤ one bubble height, down a little
            const mx = Math.min(halfW * 0.5, 0.5 / hw);
            let best = { dx: baseX, dy: base, cost: cost(cx + baseX, cy + base) };
            {      // (always searched: the start spot may break rule 1)
                // (beside him when there's no room above: a full bubble-width over, the tail still at his shoulder)
                const side = mine.length ? (halfW + (mine[0].x1 - mine[0].x0) / 2) / Math.max(1e-6, mx) : 0;
                const fxs = side ? [0, -0.5, 0.5, -1, 1, -side, side] : [0, -0.5, 0.5, -1, 1];
                for (const fy of [0, 0.5, 1, -0.35, -0.7, -1.2, -1.6]) for (const fx of fxs) {
                    const dx = baseX + fx * mx, dy = base + fy * halfH * 2, ax = cx + dx, ay = cy + dy;
                    const c = cost(ax, ay) + Math.min(1, Math.abs(fx)) * 0.25 + (Math.abs(fx) > 1 ? 2 : 0) + Math.abs(fy) * 0.3;
                    if (c < best.cost) best = { dx, dy, cost: c };
                }
                // (…and the exact places just clear of what's in the way — resting on top of a toast that clips its corner, or
                //  just past its side: between the steps above, so the casino greeter's words hopped down beside him, 2 m from
                //  his head, for a toast a few pixels into the bubble; the same reach: ≤ 0.5 m sideways, ≤ a height up)
                //  (both at once too: over the toast AND just past WANTED)
                const hud = hudCorners(), xs = [cx + baseX]; for (const q of hud) xs.push(q.x1 + halfW + 0.01, q.x0 - halfW - 0.01);
                if (best.cost > 0.5) for (const [boxes, w] of groups) if (w >= 6) for (const r of boxes) for (const [ax, ay] of [...xs.filter(x => Math.abs(x - cx - baseX) <= mx).map(x => [x, r.y1 + halfH + 0.01]), [r.x1 + halfW + 0.01, cy + base], [r.x0 - halfW - 0.01, cy + base]]) {
                    const dx = ax - cx, dy = ay - cy, fx = Math.abs(dx - baseX) / Math.max(1e-6, mx), fy = (dy - base) / (2 * halfH);
                    if (fx > 1 || fy < 0 || fy > 1) continue;
                    const c = cost(ax, ay) + fx * 0.25 + fy * 0.3;
                    if (c < best.cost) best = { dx, dy, cost: c };
                }
            }
            // (nowhere clear while a toast is up: a fifth smaller for as long as it's said — a wide line missed the gap over the toast by a few pixels and lay on her)
            if (best.cost > 1.5 && head && !b.tight && hudCorners().some(r => r.news)) { b.tight = 0.78; b.reT = 0; }
            b.tx = best.dx; b.ty = best.dy;
        }
        const k = b.nx == null ? 1 : Math.min(1, dt * 7);          // (a new line comes up in its free place: it came up on the one before, "...hello?" across the owner's words, and slid off it)
        b.nx = (b.nx || 0) + ((b.tx || 0) - (b.nx || 0)) * k;
        b.ny = (b.ny || 0) + ((b.ty || 0) - (b.ny || 0)) * k;
        // (ci/lookpass3 — THE HARD RULE, LAST: whatever the search aimed for and however far the easing has got, the whole
        //  bubble is on screen THIS frame. The search runs 5× a second against the lens it saw; when the lens jumps — she
        //  stepped to the Lakewood pizza place's gumball machine — the old aim is wrong for a few frames, and a long line in
        //  the line eased in from above the top edge: sweepplaces2 measured its top at 1.03.)
        if (halfH < EDGE_Y) b.ny = Math.max(-EDGE_Y + halfH - cy, Math.min(EDGE_Y - halfH - cy, b.ny));
        if (halfW < EDGE_X) b.nx = Math.max(-EDGE_X + halfW - cx, Math.min(EDGE_X - halfW - cx, b.nx));
        if (Math.abs(b.nx) > 1e-4 || Math.abs(b.ny) > 1e-4) { P.addScaledVector(SC, b.nx * hw); P.addScaledVector(UP, b.ny * hh); }
        const fx = cx + b.nx, fy = cy + b.ny;
        b.rect = { x0: fx - halfW, x1: fx + halfW, y0: fy - halfH, y1: fy + halfH };
        // (the tail points at its speaker: a bubble kept on screen / off the HUD sits beside him — its tail slides along its
        //  bottom edge toward him, repainted at most 4× a second; ci/artpass, the casino greeter at the screen's edge)
        if (b.repaint && !b.at.isVector3 && b.at.getWorldPosition) {
            b.at.getWorldPosition(TMP); TMP.y += 1.75; TMP.project(cam);
            const off = Math.max(-1, Math.min(1, (TMP.x - fx) / Math.max(1e-6, halfW)));
            const tf = 0.5 + off * 0.5 * (b.fill || 1);
            b.tailT = (b.tailT || 0) - dt;
            if (Math.abs(tf - b.tailF) > 0.04 && b.tailT <= 0) { b.tailT = 0.25; b.repaint(tf); }
            b.rect.tx = fx + (b.tailF - 0.5) * 2 * halfW / (b.fill || 1);
        }
    }
    update(dt) {
        const cam = this.set.camera;
        if (cam && this.list.length) { (this._cp || (this._cp = new THREE.Vector3())).copy(cam.position); (this._cq || (this._cq = new THREE.Quaternion())).copy(cam.quaternion); this._ca = cam.aspect; LIVE.add(this); }
        else LIVE.delete(this);
        for (let i = this.list.length - 1; i >= 0; i--) {
            const b = this.list[i];
            b.t -= dt;
            const p = b.at.isVector3 ? b.at : b.at.position;
            const rise = Math.min(1, (b.life - b.t) * 6);
            b.gone = this.away(b, cam);
            if (!this.aside(b, cam)) b.sp.position.set(p.x, p.y + b.yOff + rise * 0.15, p.z);
            this.fit(b);
            this.layout(b, i, dt);
            b.card = this.offCard(b, cam);
            // (🎥 a dialogue box is up: the pair's own bubbles are hidden — the box says it; core/talkcam.js)
            const hush = game.dialogOpen && game.talkcam && game.talkcam.hush && game.talkcam.hush(p);
            b.mat.opacity = b.off || b.gone || b.card || hush ? 0 : Math.min(1, b.t * 4) * Math.min(1, rise * 1.5);
            if (b.t <= 0) { this.set.scene.remove(b.sp); b.mat.dispose(); b.tex.dispose(); this.list.splice(i, 1); }
        }
    }
    /** ci/polish1 — THE LAST WORD ON WHERE A BUBBLE SITS. update() runs with the room's own rig; a staged shot or the
     *  talk camera (core/talkcam.js, purpose's stageShot — post-steps over the rig) then moves the lens, and a bubble fitted
     *  to the rig's view came out off the left edge / under the objective chip of the picture actually drawn (the Imported
     *  stand's neighbour: "Real halva. From there…"). So right before the draw, if the lens is not where update() saw it,
     *  every bubble is sized, kept on screen and aimed again against the camera that draws. Nothing to do otherwise. */
    late() {
        const cam = this.set.camera, L = this.list;
        if (!L.length || !cam || !cam.isPerspectiveCamera || !this._cp) return;
        cam.updateMatrixWorld();
        const same = this._cp.distanceToSquared(cam.position) < 1e-8 && Math.abs(this._cq.dot(cam.quaternion)) > 1 - 1e-9 && this._ca === cam.aspect;
        if (same) return;
        const now = performance.now();
        if (now - (this._obsLate || 0) > 200) { this._obsLate = now; this._obsT = 0; }      // (the signs / heads as THIS lens sees them)
        for (let i = L.length - 1; i >= 0; i--) {
            const b = L[i], p = b.at.isVector3 ? b.at : b.at.position;
            const rise = Math.min(1, (b.life - b.t) * 6);
            b.gone = this.away(b, cam);
            const place = () => { if (!this.aside(b, cam)) b.sp.position.set(p.x, p.y + b.yOff + rise * 0.15, p.z); this.fit(b); this.layout(b, i, 0); };
            b.reT = 0;                                   // (aimed against the lens that draws; update() eases toward it)
            place();
            // (the first frame under a moved lens: straight to its place — no slide across the picture; eased from then on)
            if (!b.lateOn) { b.lateOn = true; b.nx = b.tx || 0; b.ny = b.ty || 0; place(); }
            b.card = this.offCard(b, cam);
            if (b.off || b.gone || b.card) b.mat.opacity = 0;
        }
    }
    /** The ANSWER to what she just did (b.answer: engine.js › bubble) comes even when whoever gives it is out of the picture: at the edge on their side.
     *  (No credits at an arcade machine: Dovid said so behind her back, and the ✋ looked dead.) → true = placed; the line is drawn. */
    aside(b, cam) {
        if (!b.answer || !b.gone || !cam || !cam.isPerspectiveCamera) return false;
        b.at.getWorldPosition(TMP).sub(cam.position); SC.setFromMatrixColumn(cam.matrixWorld, 0); UP.setFromMatrixColumn(cam.matrixWorld, 1); cam.getWorldDirection(FWD);
        const d = 4, hh = d * Math.tan(cam.fov * Math.PI / 360), to = TMP.dot(SC) < 0 ? -1 : 1;
        b.sp.position.copy(cam.position).addScaledVector(FWD, d).addScaledVector(SC, to * hh * cam.aspect * 0.9).addScaledVector(UP, hh * 0.34);
        b.gone = false; return true;
    }
    /** Is this bubble's speaker out of her picture (SPEAKER)? → true = don't draw it. */
    away(b, cam) {
        if (b.cap || !b.at || b.at.isVector3 || !b.at.getWorldPosition || !cam || !cam.isPerspectiveCamera) return false;
        b.at.getWorldPosition(TMP);
        if (TMP.distanceTo(cam.position) > SPEAKER.far) return true;
        TMP.y += SPEAKER.head; TMP.project(cam);
        const m = b.gone ? SPEAKER.back : SPEAKER.out;
        return !(TMP.z < 1 && Math.abs(TMP.x) < m && TMP.y > -m && TMP.y < m + 0.12);
    }
    clear() { LIVE.delete(this); for (const b of this.list) { this.set.scene.remove(b.sp); b.mat.dispose(); b.tex.dispose(); } this.list.length = 0; }
}

// ── a tiny synth (the 2D game's playTone, plus a klezmer jukebox loop) ───
let ac = null, out = null;
function actx() {
    if ((save3d.sound === false || game.skipping)) return null;
    if (!ac) {
        if (!coreAudio.ready) return null;      // wait for the first gesture (the core unlocks it)
        const AC = sharedAudio();
        if (!AC) return null;
        try { ac = AC; out = ac.createGain(); out.gain.value = 0.55; out.connect(sharedOut()); } catch (e) { ac = null; return null; }
    }
    if (ac.state === "suspended") ac.resume().catch(() => {});
    return ac;
}
/** The synth itself, for a looping sound (features/coneypark's wind): { ac, out } | null (muted / not unlocked yet). */
export function synth() { const a = actx(); return a ? { ac: a, out } : null; }
/** tone(freq, dur, type, vol, slideTo, when) — mirrors the 2D game's playTone. */
export function tone(freq, dur = 0.1, type = "sine", vol = 0.12, slideTo = 0, when = 0) {
    const a = actx();
    if (!a) return;
    BODY.saidAt = performance.now();
    const t = a.currentTime + when;
    const o = a.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = a.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + dur + 0.03);
}
export const sfx = {
    click() { tone(660, 0.05, "square", 0.05); },
    coin() { tone(988, 0.08, "square", 0.07); tone(1319, 0.16, "square", 0.07, 0, 0.07); },
    womp() { tone(392, 0.22, "triangle", 0.14, 0, 0); tone(370, 0.22, "triangle", 0.14, 0, 0.24); tone(330, 0.5, "triangle", 0.14, 260, 0.48); },
    deny() { tone(220, 0.12, "square", 0.08); tone(180, 0.18, "square", 0.08, 0, 0.12); },
    hop() { tone(523, 0.08, "triangle", 0.12, 1046); },
    clink() { tone(1100 + Math.random() * 400, 0.07, "triangle", 0.16); tone(1320, 0.1, "sine", 0.1, 1600, 0.04); },
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i === 3 ? 0.4 : 0.12, "square", 0.07, 0, i * 0.1)); },
    whistle() { tone(2300, 0.35, "sine", 0.1, 2500); tone(2350, 0.25, "sine", 0.06, 0, 0.36); },
    splash() { tone(160, 0.25, "sine", 0.1, 70); noise(0.4, 0.12, 900); },
    bell() { tone(1320, 0.13, "square", 0.1); tone(990, 0.18, "square", 0.08, 0, 0.13); },
};
export function noise(dur, vol, freq, delay = 0) {
    const a = actx();
    if (!a) return;
    BODY.saidAt = performance.now();
    const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(); s.buffer = buf;
    const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 0.8;
    const g = a.createGain(); g.gain.value = vol;
    s.connect(f).connect(g).connect(out); s.start(a.currentTime + delay);
}

/**
 * A little klezmer loop (freygish melody + oom-pah) for the jukebox dance.
 * Returns { beat: seconds per beat, t0: audio-clock start (or null), stop() }.
 */
export function klezmer(beats = 16, bpm = 150) {
    const spb = 60 / bpm;
    const a = actx();
    if (!a) return { spb, stop() {} };
    const t0 = a.currentTime + 0.05;
    // D freygish: D Eb F# G A Bb C D
    const S = [293.7, 311.1, 370.0, 392.0, 440.0, 466.2, 523.3, 587.3];
    const mel = [4, 3, 2, 1, 2, 3, 4, 4, 5, 4, 3, 2, 3, 2, 1, 0];
    const nodes = [];
    const note = (f, t, d, type, vol) => {
        const o = a.createOscillator(); o.type = type; o.frequency.value = f;
        const g = a.createGain();
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.02); nodes.push(o);
    };
    for (let i = 0; i < beats; i++) {
        const t = t0 + i * spb;
        note(i % 2 ? 220 : 146.8, t, spb * 0.45, "triangle", 0.16);                 // oom … pah
        if (i % 2) note(293.7, t, spb * 0.3, "square", 0.04);
        note(S[mel[i % mel.length]] * 2, t, spb * 0.8, "sawtooth", 0.035);          // clarinet-ish
        if (i % 4 === 3) note(S[mel[(i + 1) % mel.length]] * 2, t + spb / 2, spb * 0.4, "sawtooth", 0.03);
    }
    const at = () => { const s = a.currentTime - t0; return s > beats * spb + 0.3 ? -1 : s; }; setGroove({ per: spb, at });          // (whoever dances to it is on its beat)
    return { spb, t0, ac: a, stop() { setGroove(null); for (const o of nodes) { try { o.stop(); } catch (e) { /* already stopped */ } } nodes.length = 0; } };
}
