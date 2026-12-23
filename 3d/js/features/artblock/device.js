// features/artblock — THE SELF-CHECK in the game: feeds check.js with this device's frames, keeps the device's note, and lets the look change
// only while the block is out of the picture. Decides nothing itself. Not used at all when the link forces the look (?artblock=1).
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
import { FORCED, SWITCH } from "./index.js";
import { BLOCK } from "./data.js";
import { Check, readNote, writeNote, wake, known, short } from "./check.js";

export const player = !FORCED;
const store = { getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };
export const DV = { note: null, check: null, tier: null, done: false, last: 0, held: 0, shownAt: 0, calm: 0, box: new THREE.Box3(new THREE.Vector3(BLOCK.x0 - 6, -1, BLOCK.south - 14), new THREE.Vector3(BLOCK.x1 + 6, 22, BLOCK.north + 14)) };
if (player) { DV.note = wake(readNote(store)); if (short(navigator)) DV.note.no = "memory"; writeNote(store, DV.note); }
/** Is the new look for this device, at this graphics level? (no, or today's look is remembered = nothing of it is fetched. It never goes while she looks at it: AUTO may step down a level in the middle of the block) */
export function wanted(AB) { return !player || (!DV.done && SWITCH.tiers[gfx.tier] && known(DV.note, gfx.tier) !== "today") || !!(AB.now && DV.last && ctx.town && ctx.town.built === AB.T && !ctx.view && seen(AB)); }

const live = v => { if (!player || !!DV.note.live === v) return; DV.note.live = v ? 1 : 0; writeNote(store, DV.note); };
/** NEW stands / is gone (main.js): while it stands the note says so, and a page that dies then is counted at the next start. */
export function onShow(v) { DV.up = v; live(v && !document.hidden); }
let onLost = null; /** what to do when the graphics card gives up while NEW stands */ export function dropped(fn) { onLost = fn; }
if (player && typeof document !== "undefined") {
    let backAt = 0; document.addEventListener("visibilitychange", () => { if (document.hidden) live(false); else { backAt = performance.now(); live(!!DV.up); } }); window.addEventListener("pagehide", () => live(false));
    // (a phone takes the card away from a page in the background as a matter of course: that says nothing about the look)
    const listen = () => { const c = ctx.renderer && ctx.renderer.domElement; if (!c) return setTimeout(listen, 500); c.addEventListener("webglcontextlost", () => { if (!DV.up || document.hidden || performance.now() - backAt < 5000) return; DV.note.no = "lost"; DV.done = true; if (onLost) onLost(); writeNote(store, DV.note); }); }; listen();
}

const F = new THREE.Frustum(), M = new THREE.Matrix4(), V = new THREE.Vector3(), D = new THREE.Vector3();
/** Is any of the block in the picture? (its whole box, sky-high; standing on it = yes) */
export function seen(AB) {
    const T = AB.T, c = ctx.camera; if (!T || !T.root.visible) return false; M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse).multiply(AB.group.matrixWorld); F.setFromProjectionMatrix(M);
    V.copy(c.position).applyMatrix4(AB.built.frame); return DV.box.containsPoint(V) || F.intersectsBox(DV.box);
}
/** A moment that counts: in the car or on foot, nothing on top. */
const calm = () => /^(playing|footRun)$/.test(ctx.state) && !ctx.paused && !ctx.dialogOpen && !ctx.hold && !ctx.skipping && !document.hidden;
/** What she's looking at, and how: only frames with the same key are compared. */
export function keyOf(AB) { ctx.camera.getWorldDirection(D).transformDirection(AB.built.frame); return `${ctx.foot && ctx.foot.active ? "foot" : "car"}|${Math.abs(D.x) > 0.7 ? "along" : "across"}|${ctx.atmos && ctx.atmos.night > 0.5 ? "night" : "day"}|${Math.round(gfx.pixelRatio * 5) / 5}`; }

/** Once a frame. world: the street is being drawn (false: a room, a set). */
export function checkFrame(AB, flip, world) {
    const t = performance.now(), ms = t - DV.last; DV.last = t; if (!AB.ready || !AB.built) return;
    if (!DV.check || DV.tier !== gfx.tier) { DV.tier = gfx.tier; DV.check = new Check(); DV.check.shown = AB.on; const k = DV.note.tiers[gfx.tier]; if (known(DV.note, gfx.tier)) DV.check.result = k || { look: "today" }; DV.saved = !!DV.check.result; }
    const C = DV.check, s = world && seen(AB); let key = "", ok = false;
    if (s && !C.result) { V.copy(ctx.camera.position).applyMatrix4(AB.built.frame); ok = calm() && !AB.job && V.x > BLOCK.x0 - 12 && V.x < BLOCK.x1 + 12 && Math.abs(V.z - BLOCK.z) < 26; key = keyOf(AB); }
    // (while NEW is being timed, AUTO must not make it look quick by dropping the resolution: seconds only, and never on a frame rate that needs the help)
    if (ok && C.phase === "new" && C.shown && DV.held < 8000 && ms < 30) { DV.held += ms; gfx.still = t + 250; }
    C.step(t, ms, { key, seen: s, ok });
    if (C.shown !== AB.on) flip(C.shown);
    if (DV.up && (DV.upMs = (DV.upMs || 0) + Math.min(ms, 1000)) > 300000 && DV.note.strikes) { DV.note.strikes = 0; writeNote(store, DV.note); }          // (five minutes with it and nothing died: what killed the page then was something else)
    if (C.result && !DV.saved) { DV.saved = true; if (C.result.sure) { DV.note.tiers[gfx.tier] = C.result; writeNote(store, DV.note); } }
    if (C.result && C.result.look === "today" && !AB.on && !s) DV.done = true;          // (main.js lets go of the files on the next frame)
}
