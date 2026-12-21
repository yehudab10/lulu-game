// features/jerusalem/kotel.js — 🕊️ A NOTE IN THE WALL (roadmap 83, ci/kotel; the owner 2026-12-21: "make the western wall
// more usable. Like maybe players could write notes on a paper and put it in the wall").
//
// THE TONE: the Wall is the holiest place in the game. Quiet, plain, exactly as a person does it: NO reward of any kind
// (no coins, perk, badge, stat, streak, unlock), no joke line here, no hype. The one place she does something only
// because she wants to. The plaza stays a QUIET place (oldcity.js): these are its only ✋, foot lets a spot marked
// `quiet: true` through its hush, and only on HER side of the mechitza.
//
//   • THE STAND (women's section, just inside the low wall): a small table, slips of paper, a cup of pencils. ✋ → a card
//     (golden rule 13: she can decline): write (the phone's / computer's own keyboard, any language it gives — Hebrew
//     reads right to left, dir="auto"; ≤ 200 characters) · take a blank slip · not now. A controller player can always
//     take a blank slip. On Shabbos / Yom Tov (features/seasons' day + Jerusalem's own Shabbos by Israel's clock —
//     ctx.il) the stand is covered with a cloth and offers nothing; she can still walk up and stand at the Wall.
//   • She folds it (a short gesture) and holds it. ✋ at the stones (anywhere along her side) → she steps up, reaches,
//     tucks it into a crack, stands a moment (the camera settles, the music goes), and steps back a few paces facing
//     the Wall, as people do. No words on screen about what she wrote; nothing is said.
//   • Her slip stays: her save keeps WHERE (x along the Wall, which joint) — never the words; drawn as one small
//     InstancedMesh beside the folded notes already in the cracks. She can write again another time.
//   • Without a slip, ✋ at the stones = "Stand a moment" (the same moment, without the tuck).
//   • THE RELAY (server/notes.mjs): the words she wrote are sent ONCE, fire-and-forget, as she places the note — only when
//     GET /world/config says `notes: 1` (an old relay / off / offline / Dina's mode / a test page without mpurl: not
//     sent, no error, no retry; nothing is queued for later). privacy.html says so.
//   • After a note the stand has no paper for a moment (KOTEL.paperGap — the relay's own gap; no counter anywhere).
//
// ctx.jerusalem.kotel { state(), write(text|null) (tests: skip the card), place(), moment(), slips(), FORCE, SENT }
import * as THREE from "three";
import { ctx, css } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import { glyph } from "../../input.js";
import { GESTURES } from "../../core/people.js";
import { MP_URL } from "../multiplayer/net.js";
import { toWorld, toLocal } from "../town/plan.js";
import { Parts, mats } from "./geo.js";
import { solid } from "./index.js";
import { regionNow } from "./clock.js";
import { SWITCH, KOTEL as K } from "./data.js";

const QS = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
const S = store("kotel", { slips: [] });                 // her slips: [{ x, j (joint 0 | 1), at }] — WHERE, never the words
export const FORCE = { holy: null };                     // tests: pin Shabbos / Yom Tov
export const SENT = [];                                  // tests: what the relay was sent ({ st } | { skip })
const KN = { holding: null, busy: false, paperAt: -1e9, stand: null, cloth: null, tray: null, inst: null, group: null, slipObj: null, spots: [] };
const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000;
const inJlm = () => !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem");
const on = () => SWITCH.kotelNote && inJlm() && regionNow() === "il" && !(ctx.G && ctx.G.mode === "dina");
const W = (lx, lz) => toWorld(lx, lz, {});

/** Shabbos or Yom Tov — asked, never computed here: features/seasons' day (Shabbos + Yom Tov) and Jerusalem's own
 *  Shabbos by Israel's clock (ctx.il, features/jerusalem/clock.js). */
export function holy() {
    if (FORCE.holy != null) return !!FORCE.holy;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); if (d && (d.shabbos || d.yomtov)) return true; } catch (e) { /* no calendar */ }
    try { return !!(ctx.il && ctx.il.shabbosIL && ctx.il.shabbosIL()); } catch (e) { return false; }
}
const paperOut = () => now() - KN.paperAt < K.paperGap;
/** She's on foot in the plaza, free to act. */
function free() {
    return on() && ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos) && !ctx.dialogOpen && !KN.busy && !H.screenOpen();
}
const herLocal = () => toLocal(ctx.foot.pos.x, ctx.foot.pos.z);
const herSide = l => l.x > K.side.x0 - 0.8 && l.x < K.side.x1 + 0.4;

// ── her gestures (on top of whatever she's doing: core/people.js › GESTURES) ──
const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
GESTURES.kfold = { dur: 1.5, beat: 0.5, fn(k, t, g) {             // both hands together in front: a fold, a second fold
    const u = Math.sin(Math.min(1, k / 0.18) * Math.PI / 2) * (1 - ease((k - 0.85) / 0.15)), c = Math.abs(Math.sin(k * Math.PI * 2)) * 0.12;
    g.armR = -0.95 * u - c; g.armL = -0.95 * u - c; g.armRz = 0.42 * u; g.armLz = -0.42 * u; g.lean = 0.12 * u;
} };
GESTURES.ktuck = { dur: 2.2, beat: 0.55, fn(k, t, g) {            // reach up to the crack, a small push in, the hand stays a moment
    const up = ease(k / 0.35), down = ease((k - 0.8) / 0.2), push = k > 0.4 && k < 0.6 ? Math.sin((k - 0.4) / 0.2 * Math.PI) * 0.08 : 0;
    g.armR = (-1.85 - push) * up * (1 - down); g.armRz = 0.06 * up; g.lean = (0.1 + push) * up * (1 - down);
    g.armL = -0.25 * up * (1 - down);
} };
GESTURES.ktouch = { dur: 5, beat: 0.2, fn(k, t, g) {              // a palm on the stones, her head a little bowed
    const up = ease(k / 0.15), down = ease((k - 0.86) / 0.14), w = up * (1 - down);
    g.armR = -1.5 * w; g.armRz = 0.04 * w; g.lean = (0.16 + Math.sin(t * 1.1) * 0.015) * w;
} };

css("kotelnote", `
.kn-card h2 { margin-bottom: 2px; }
.kn-sub { margin: 0 0 8px; opacity: .7; font-size: 14px; }
.kn-ta { display: block; width: 100%; box-sizing: border-box; min-height: 92px; max-height: 30vh; resize: none; border-radius: 14px; border: 2px solid rgba(43, 27, 46, .16);
  background: #FFFDF6; color: #2B1B2E; font: inherit; font-size: 17px; line-height: 1.4; padding: 10px 12px; outline: none; -webkit-user-select: text; user-select: text; unicode-bidi: plaintext; }
.kn-ta:focus { border-color: #8D6E63; box-shadow: 0 0 0 3px rgba(141, 110, 99, .18); }
.kn-left { margin: 4px 6px 0; font-size: 12px; opacity: .55; text-align: end; min-height: 15px; }
@media (max-height: 520px) { .kn-ta { min-height: 64px; font-size: 16px; } .kn-sub { display: none; } }
`);

// ══ THE STAND + HER SLIPS (built with the town; gone with it) ═════════════════════════════════════════════════════
export function buildKotel(group) {
    if (!SWITCH.kotelNote) return {};
    KN.group = group;
    const { x, z } = K.stand;
    const P = new Parts(), T = new Parts();
    // a small wooden table, its shelf, a box for the slips, a cup of pencils
    P.box(1.3, 0.05, 0.6, x, 0.86, z, "#7A5A3F");
    for (const [a, b] of [[-0.58, -0.24], [0.58, -0.24], [-0.58, 0.24], [0.58, 0.24]]) P.box(0.05, 0.86, 0.05, x + a, 0.43, z + b, "#5B3F2B");
    P.box(1.2, 0.03, 0.5, x, 0.3, z, "#6D4C33");
    T.box(0.36, 0.06, 0.26, x - 0.25, 0.92, z, "#C9B28A");
    for (let k = 0; k < 7; k++) T.box(0.3, 0.012, 0.2, x - 0.25 + ((k * 37) % 5 - 2) * 0.004, 0.955 + k * 0.006, z + ((k * 13) % 3 - 1) * 0.006, "#FBF8EE", { ry: (k % 3 - 1) * 0.05 });
    T.cyl(0.05, 0.045, 0.12, x + 0.32, 0.95, z - 0.05, "#3E4A57", 8);
    for (let k = 0; k < 5; k++) T.box(0.012, 0.17, 0.012, x + 0.32 + (k - 2) * 0.012, 1.02, z - 0.05 + (k % 2) * 0.012, ["#E0B040", "#D9A62E", "#E8C25A"][k % 3], { rz: (k - 2) * 0.09 });
    // the cloth over it on Shabbos / Yom Tov (shown in tick())
    const C = new Parts();
    C.box(1.42, 0.04, 0.72, x, 0.9, z, "#22385E");
    C.box(1.42, 0.5, 0.03, x, 0.66, z - 0.36, "#22385E"); C.box(1.42, 0.5, 0.03, x, 0.66, z + 0.36, "#22385E");
    C.box(0.03, 0.5, 0.72, x - 0.71, 0.66, z, "#22385E"); C.box(0.03, 0.5, 0.72, x + 0.71, 0.66, z, "#22385E");
    C.box(1.0, 0.012, 0.02, x, 0.925, z, "#C9A24A");                    // (a thin gold band, as the covers have)
    KN.stand = P.build(group, mats());
    KN.tray = T.build(group, mats());
    KN.cloth = C.build(group, mats());
    solid(x, z, 0.75, "table");
    // her slips in the cracks: ONE InstancedMesh (a small folded paper, just proud of the stones)
    const geo = new THREE.BoxGeometry(0.075, 0.05, 0.05);
    // (at night the floodlights that warm the stones catch the paper too — tick() raises its glow with the Wall's)
    KN.inst = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: "#FFFDF4", roughness: 0.9, emissive: new THREE.Color("#FFE7BE"), emissiveIntensity: 0 }), K.keep);
    KN.inst.name = "kotelSlips";
    KN.inst.frustumCulled = false;
    group.add(KN.inst);
    drawSlips();
    tick();
    return { tick, dispose };
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3();
function drawSlips() {
    if (!KN.inst) return;
    const list = S.slips.slice(-K.keep);
    list.forEach((s, i) => {
        _p.set(s.x, K.crackY[s.j ? 1 : 0] - 0.01 + ((i * 7) % 3 - 1) * 0.006, K.face - 0.005);
        _q.setFromEuler(_e.set(0, ((i * 5) % 3 - 1) * 0.12, ((i * 3) % 5 - 2) * 0.08));
        KN.inst.setMatrixAt(i, _m.compose(_p, _q, _s));
    });
    KN.inst.count = list.length;
    KN.inst.instanceMatrix.needsUpdate = true;
}
function tick() {
    const h = holy(), out = !h && paperOut();
    if (KN.inst) KN.inst.material.emissiveIntensity = Math.min(0.55, (ctx.atmos ? +ctx.atmos.night || 0 : 0) * 0.6);
    for (const m of KN.cloth || []) m.visible = h;
    for (const m of KN.tray || []) m.visible = !h && !out;
}
function dispose() {
    if (KN.inst) { KN.inst.geometry.dispose(); KN.inst.material.dispose(); }
    dropSlip();
    Object.assign(KN, { holding: null, busy: false, stand: null, cloth: null, tray: null, inst: null, group: null });
}

// ══ THE ✋ (quiet: true — the only ones the plaza's hush lets through) ═══════════════════════════════════════════
const standSpot = {
    r: 1.7, short: "NOTE", quiet: true,
    pos() { if (!free() || KN.holding || holy() || paperOut()) return null; const w = W(K.stand.x, K.stand.z - 0.85); return { x: w.x, z: w.z }; },
    label: () => K.standLabel,
    act: () => { KN.acts = (KN.acts || 0) + 1; openStand(); },
};
const wallSpot = {
    r: 1.9, short: "WALL", quiet: true,
    pos() {
        if (!free()) return null;
        const l = herLocal();
        if (!herSide(l) || l.z < K.wallZ - 2.4) return null;
        const w = W(Math.max(K.side.x0, Math.min(K.side.x1, l.x)), K.wallZ); return { x: w.x, z: w.z };
    },
    label: () => (KN.holding ? K.wallLabel : K.momentLabel),
    act: () => { if (KN.holding) place(); else moment(); },
};

/** The card at the stand → she has a slip (written or blank) | null. */
export function openStand() {
    if (!free() || KN.holding || holy() || paperOut()) return Promise.resolve(null);
    return new Promise(res => {
        let open = true;
        const done = v => { if (!open) return; open = false; KN.writing = false; window.removeEventListener("resize", fit); if (vv) vv.removeEventListener("resize", fit), vv.removeEventListener("scroll", fit); H.hideScreen(); res(v == null ? null : take(v)); };
        const C = K.card;
        KN.writing = true; hushNow();
        const card = H.showScreen(`<h2>${C.title}</h2><p class="kn-sub">${C.sub}</p>
            <textarea class="kn-ta nav" id="knTa" maxlength="${K.max}" rows="3" dir="auto" placeholder="${C.hint}" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="done"></textarea>
            <p class="kn-left" id="knLeft"></p>`,
            [{ label: C.fold, id: "knFold", action: () => done(ta.value) },
             { label: C.blank, id: "knBlank", cls: "alt", action: () => done("") },
             { label: `${C.no} ${glyph("back")}`, id: "knNo", cls: "alt", action: () => done(null) }],
            { onBack: () => done(null), cls: "kn-card", focus: "knBlank" });
        const ta = card.querySelector("#knTa"), left = card.querySelector("#knLeft"), vv = typeof window !== "undefined" ? window.visualViewport : null;
        // (the phone's keyboard must never cover the field: while it's focused the card slides up inside what's left visible)
        let shift = 0;
        const fit = () => {
            if (!open) return;
            const focused = document.activeElement === ta;
            if (!focused || !vv) { if (shift) { shift = 0; card.style.transform = ""; } return; }
            const r = ta.getBoundingClientRect(), top = vv.offsetTop + 8, bot = vv.offsetTop + vv.height - 8;
            let dy = 0;
            if (r.bottom + 46 > bot) dy = bot - (r.bottom + 46);              // (+ the Fold button's height under it)
            if (r.top + dy < top) dy = top - r.top;
            if (Math.abs(dy) > 0.5) { shift += dy; card.style.transform = `translateY(${Math.round(shift)}px)`; }
        };
        KN.fit = fit; KN.card = card;
        if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }
        window.addEventListener("resize", fit);
        const count = () => { const n = Array.from(ta.value).length; left.textContent = n > K.max - 40 ? `${Math.max(0, K.max - n)}` : ""; };
        ta.addEventListener("input", () => { if (Array.from(ta.value).length > K.max) ta.value = Array.from(ta.value).slice(0, K.max).join(""); count(); });
        ta.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); done(ta.value); } else if (e.key === "Escape") ta.blur(); });
        ta.addEventListener("keyup", e => e.stopPropagation());
        ta.addEventListener("focus", () => setTimeout(fit, 60)); ta.addEventListener("blur", () => setTimeout(fit, 60));
        ta.addEventListener("click", () => ta.focus());
        KN.input = ta;
        if (!ctx.foot.script({ update(dt, Pd) { if (!open) return false; if (!H.screenOpen() || !H.screenCard().querySelector("#knTa")) { open = false; KN.writing = false; res(null); return false; } if (document.activeElement !== ta) H.menuInput(Pd); return open; } })) { open = false; KN.writing = false; H.hideScreen(); res(null); }
    });
}
/** She takes the slip (text "" = blank): folds it, holds it. */
function take(text) {
    const t = String(text || "").replace(/\s+/g, " ").trim();
    KN.holding = { text: Array.from(t).slice(0, K.max).join("") };
    KN.paperAt = -1e9;
    const p = ctx.foot && ctx.foot.person;
    if (p && p.act) p.act("kfold");
    setTimeout(holdSlip, 900);
    return KN.holding;
}
/** Tests: skip the card. text = null → a blank slip. */
export function write(text = null) { if (!free() || KN.holding || holy() || paperOut()) return null; return take(text || ""); }

// the folded slip in her right hand (on her arm's node, so it moves with the hand)
function holdSlip() {
    dropSlip();
    const p = ctx.foot && ctx.foot.person, arm = p && p.limbs && p.limbs.Arm_R;
    if (!KN.holding || !arm) return;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.05, 0.05), new THREE.MeshStandardMaterial({ color: "#FFFDF4", roughness: 0.9 }));
    m.name = "kotelSlipHand";
    m.position.set(0, -0.5, 0.06);
    arm.add(m);
    KN.slipObj = m;
}
function dropSlip() { const m = KN.slipObj; if (m) { if (m.parent) m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); } KN.slipObj = null; }

// ══ AT THE WALL: step up · (tuck) · a moment · step back ═════════════════════════════════════════════════════════
const _from = new THREE.Vector3(), _look = new THREE.Vector3();
/** ✋ with a slip: tuck it into a crack. → a promise of true once she has stepped back. */
export function place() { return atWall(true); }
/** ✋ without one: just stand there a moment. */
export function moment() { return atWall(false); }
function atWall(tuck) {
    if (!free() || (tuck && !KN.holding)) return Promise.resolve(false);
    const F0 = ctx.foot.debug && ctx.foot.debug.F;
    if (!F0 || !F0.lulu) return Promise.resolve(false);
    const l0 = herLocal(), lx = Math.max(K.side.x0, Math.min(K.side.x1, l0.x));
    const at = W(lx, K.wallZ), back = W(lx, K.wallZ - K.back.steps), stone = W(lx, K.face), from0 = { x: F0.pos.x, z: F0.pos.z };
    const yaw = Math.atan2(stone.x - at.x, stone.z - at.z);
    const slip = tuck ? KN.holding : null;
    const j = slip ? (S.slips.length % 3 === 2 ? 1 : 0) : 0;
    const crack = { x: lx + ((S.slips.length * 0.37) % 0.6) - 0.3, j };
    KN.busy = true; hushNow();
    A.duckMusic(0);
    if (ctx.foot.pose) ctx.foot.pose(14, { secs: 2 });
    let t = 0, placed = false, phase = "step", pt = 0, camAt = null, camLook = null;
    const T_STEP = Math.max(0.35, Math.hypot(at.x - from0.x, at.z - from0.z) / 1.1), T_TUCK = tuck ? GESTURES.ktuck.dur : 0, T_STAY = K.moment, T_BACK = K.back.secs;
    return new Promise(res => {
        const finish = ok => { KN.busy = false; A.duckMusic(0.04); res(ok); };
        const ok = ctx.foot.script({
            update(dt, P, F) {
                t += dt; pt += dt;
                const L = F.lulu, prev = { x: F.pos.x, z: F.pos.z };
                if (phase === "step") {
                    const u = ease(Math.min(1, pt / T_STEP));
                    F.pos.x = from0.x + (at.x - from0.x) * u; F.pos.z = from0.z + (at.z - from0.z) * u;
                    if (pt >= T_STEP) { phase = tuck ? "tuck" : "stay"; pt = 0; if (L.act) L.act(tuck ? "ktuck" : "ktouch", tuck ? 0 : T_STAY); if (tuck && ctx.foot.pose) ctx.foot.pose(12, { secs: 1.2 }); }
                } else if (phase === "tuck") {
                    if (!placed && pt >= T_TUCK * 0.55) { placed = true; dropSlip(); tucked(slip, crack); }
                    if (pt >= T_TUCK) { phase = "stay"; pt = 0; if (L.act) L.act("ktouch", T_STAY); }
                } else if (phase === "stay") {
                    if (pt >= T_STAY) { phase = "back"; pt = 0; }
                } else if (phase === "back") {
                    const u = ease(Math.min(1, pt / T_BACK));
                    F.pos.x = at.x + (back.x - at.x) * u; F.pos.z = at.z + (back.z - at.z) * u;
                    if (pt >= T_BACK) { phase = "done"; }
                }
                L.obj.position.set(F.pos.x, 0, F.pos.z);
                let d = yaw - L.obj.rotation.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
                L.obj.rotation.y += d * Math.min(1, dt * 6);
                const sp = dt > 0 ? Math.hypot(F.pos.x - prev.x, F.pos.z - prev.z) / dt : 0;
                L.update(dt, { walk: phase === "back" ? sp * 0.8 : sp });
                if (phase === "done") { finish(true); return false; }
                return true;
            },
            // the camera settles behind her, a little above, the Wall filling the picture
            //  (it starts from where HER camera is — the scene camera's own memory can be an old shot far away — and eases in)
            camera(dt) {
                const p = F0.pos, fx = Math.sin(yaw), fz = Math.cos(yaw), cam = ctx.camera;
                if (!camAt) { camAt = cam.position.clone(); cam.getWorldDirection(_look); camLook = camAt.clone().addScaledVector(_look, 6); }
                _from.set(p.x - fx * 5.6 + fz * 0.9, 2.1, p.z - fz * 5.6 - fx * 0.9);
                _look.set(p.x + fx * 1.2, 2.3, p.z + fz * 1.2);
                const k = Math.min(1, dt * 1.4);
                camAt.lerp(_from, k); camLook.lerp(_look, Math.min(1, k * 1.5));
                ctx.cam.cinematic(camAt, camLook, dt, 1000, 50);
                return true;
            },
            abort() { if (tuck && !placed) { placed = true; dropSlip(); tucked(slip, crack); } finish(false); },
        });
        if (!ok) { if (tuck && !placed) { /* she still holds it */ } finish(false); }
    });
}
/** The slip is in the Wall: her save keeps where (never the words), the words go to the relay once (if it says so). */
function tucked(slip, crack) {
    if (!slip) return;
    KN.holding = null;
    S.slips.push({ x: +crack.x.toFixed(2), j: crack.j, at: Date.now() });
    if (S.slips.length > K.keep * 4) S.slips.splice(0, S.slips.length - K.keep * 4);
    saveSoon();
    drawSlips();
    KN.paperAt = now();
    if (slip.text) send(slip.text);
}

// ══ THE RELAY: once, fire-and-forget, only when /world/config says notes: 1 ══════════════════════════════════════
function base() {
    if (ctx.TEST && !QS.get("mpurl")) return "";
    if (ctx.G && ctx.G.mode === "dina") return "";
    if (ctx.mp && ctx.mp.online === false) return "";
    return String(MP_URL || "").replace(/^ws/, "http");
}
export function sendOn() { const f = ctx.worldClock && ctx.worldClock.flags; return !!(f && f.notes === 1); }
function send(text) {
    const b = base(), me = ctx.player && ctx.player.id && ctx.player.secret ? { pid: ctx.player.id(), sec: ctx.player.secret() } : null;
    if (!b || !me || !me.pid || !me.sec || !sendOn()) { SENT.push({ skip: !b ? "no relay" : !me ? "no player" : "flag off" }); return; }
    try {
        const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
        const tm = setTimeout(() => ctl && ctl.abort(), 8000);
        fetch(b + "/notes/put", { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pid: me.pid, sec: me.sec, text }), signal: ctl && ctl.signal })
            .then(r => { SENT.push({ st: r.status }); }, () => { SENT.push({ st: 0 }); }).finally(() => clearTimeout(tm));
    } catch (e) { SENT.push({ st: 0 }); }
}

// ── wiring ──
let wired = false;
// 🤫 no banter from her at the stand, while she writes, tucks it in or stands there (the coordinator, 2026-12-21: the arrival
//    line popped up during the moment) — foot's hushSay; whatever was already over her head is taken down
function quietNow() {
    if (KN.busy || KN.writing) return true;
    if (!on() || !ctx.foot || !ctx.foot.pos) return false;
    const l = toLocal(ctx.foot.pos.x, ctx.foot.pos.z);
    return Math.hypot(l.x - K.stand.x, l.z - K.stand.z) < 2.6;
}
function hushNow() { if (ctx.foot && ctx.foot.clearSay) ctx.foot.clearSay(ctx.foot.obj); }
export function wireKotel() {
    if (wired || !ctx.foot || !ctx.foot.addSpot) return;
    wired = true;
    if (ctx.foot.hushSay) ctx.foot.hushSay(anchor => !!ctx.foot.obj && anchor === ctx.foot.obj && quietNow());
    ctx.foot.addSpot(standSpot);
    ctx.foot.addSpot(wallSpot);
}
export const kotelApi = {
    quiet: () => quietNow(),
    state: () => ({ on: on(), holding: !!KN.holding, blank: !!(KN.holding && !KN.holding.text), busy: KN.busy, holy: holy(), paperOut: paperOut(), slips: S.slips.length, drawn: KN.inst ? KN.inst.count : 0, built: !!KN.stand }),
    openStand, write, place, moment, holy, sendOn, FORCE, SENT, K, KN,
    slips: () => S.slips.slice(),
    /** tests: why the stand / the stones offer nothing right now */
    why: () => { const l = ctx.foot && ctx.foot.pos ? toLocal(ctx.foot.pos.x, ctx.foot.pos.z) : null; return { on: on(), st: ctx.state, foot: !!(ctx.foot && ctx.foot.active), dlg: !!ctx.dialogOpen, busy: KN.busy, screen: H.screenOpen(), l: l && [+l.x.toFixed(2), +l.z.toFixed(2)], stand: standSpot.pos(), wall: wallSpot.pos() }; },
    /** tests: the stand has paper again now */
    refill() { KN.paperAt = -1e9; },
};
