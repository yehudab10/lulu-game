// features/lulu/device.js — WHICH LULU FOR THIS DEVICE. Nobody has timed the new one on every phone, so each phone times her itself, as Avenue J does (features/artblock/check.js), but not the same way:
// a street may change while nobody looks, a FACE that changes from day to day would be seen. So it is settled ONCE, before anybody sees her, under the loading screen: seven of today's and seven of the
// new one (her + the six friends the game draws at most) are drawn by turns into a small picture nobody is shown, each finished before the clock is read, one right after the other (so a warm phone is as
// warm for both). Clearly slower, or the page died twice with her on it, or the card gave up = this device keeps today's Lulu. The answer is kept on the device, never in the save (a save travels).
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
export const LOOK = 1;          // ← raise it when she gets cheaper or changes a lot: every device then looks again
export const KEY = "luluHer", RULE = { of: 7, pairs: 7, draws: 3, ratio: 1.3, ms: 1.5, most: 700, strikes: 2, calm: 300000 };
const median = l => { const s = [...l].sort((a, b) => a - b), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : NaN; };
/** pairs [[today ms, new ms]] a frame → "today" | "new". Three pairs at least, or nothing is proved and she's new. */
export const judge = pairs => (pairs.length >= 3 && median(pairs.map(([a, b]) => b / a)) >= RULE.ratio && median(pairs.map(([a, b]) => b - a)) >= RULE.ms ? "today" : "new");
export function readNote(st) { try { const n = JSON.parse(st.getItem(KEY)); if (n && n.v === LOOK && n.tiers) return n; } catch (e) { /* no storage, or nonsense in it */ } return { v: LOOK, tiers: {} }; }
const write = (st, n) => { try { st.setItem(KEY, JSON.stringify(n)); } catch (e) { /* private mode: it looks again next time */ } return n; };
/** at the start: the page died last time while she was on it? Twice = today's */
export function wake(n) { if (n.live) { n.live = 0; n.strikes = (n.strikes || 0) + 1; if (n.strikes >= RULE.strikes) n.no = "died"; } return n; }
/** "today" | "new" | null (this device hasn't looked yet, at this level) */
export const known = (n, tier) => (n.no ? "today" : n.tiers[tier] ? n.tiers[tier].look : null);

/** Draw both by turns → [[today ms, new ms]]. make(which) → a person (core/people.js' shape), or null */
export function time(make, clock = () => performance.now()) {
    const gl = ctx.renderer, g = gl.getContext(), rt = new THREE.WebGLRenderTarget(480, 270), cam = new THREE.PerspectiveCamera(40, 480 / 270, 0.1, 40), px = new Uint8Array(4), was = gl.getRenderTarget(), auto = gl.shadowMap.autoUpdate, S = {}, out = [], view = ctx.view; let all = [];
    cam.position.set(0, 1.5, 5.2); cam.lookAt(0, 0.95, 0); gl.shadowMap.autoUpdate = false;
    try {
        for (const w of ["today", "new"]) { const sc = S[w] = new THREE.Scene(), sun = new THREE.DirectionalLight("#fff1d8", 2.4); sun.position.set(2, 4, 3); sc.add(new THREE.HemisphereLight("#dff0ff", "#b7a78f", 1.8), sun); for (let i = 0; i < RULE.of; i++) { const p = make(w); if (!p) return []; p.obj.position.set((i - 3) * 0.85, 0, (i % 2) * -0.8); sc.add(p.obj); p.update(0.03, { walk: 2 }); if (p.handOff) p.handOff(); all.push(p); } sc.updateMatrixWorld(true); }
        gl.setRenderTarget(rt); const go = w => { const t = clock(); for (let i = 0; i < RULE.draws; i++) gl.render(S[w], cam); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return (clock() - t) / RULE.draws; };
        go("today"); go("new"); const t0 = clock(), left = () => clock() - t0;          // (the first of each: its shaders)
        for (let i = 0; i < RULE.pairs && (i < 3 ? left() < RULE.most * 4 : left() < RULE.most); i++) { const r = i % 2 ? [go("today"), go("new")] : [go("new"), go("today")].reverse(); out.push(r); }
    } finally { gl.setRenderTarget(was); gl.shadowMap.autoUpdate = auto; rt.dispose(); ctx.view = view; for (const p of all) { p.obj.removeFromParent(); if (p.doll) p.doll.free(); } }
    return out;
}
const store = { getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };
export const HER = { note: null, pairs: null, why: "" };
/** what the note says now, before anything is fetched */
export function first(tier) { HER.note = write(store, wake(readNote(store))); return known(HER.note, tier); }
/** …and if it says nothing: time them. → "today" | "new" */
export function settle(tier, make) {
    const k = known(HER.note, tier); if (k) return k; let look = "new"; try { HER.pairs = time(make); look = judge(HER.pairs); HER.why = HER.pairs.length ? "timed" : "not timed"; } catch (e) { console.warn("[lulu] timing her", e); HER.why = "failed"; }
    if (HER.why === "timed") { const m = i => +median(HER.pairs.map(p => p[i])).toFixed(2); HER.note.tiers[tier] = { look, today: m(0), now: m(1), n: HER.pairs.length }; write(store, HER.note); } return look;
}
/** From here on she's the new one: a page that dies, or a card that gives up while she's on it, is remembered. */
export function standing() {
    const n = HER.note; if (!n) return; const live = v => { v = v ? 1 : 0; if (n.live !== v) { n.live = v; write(store, n); } }; let backAt = 0; live(!document.hidden);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) backAt = performance.now(); live(!document.hidden); }); window.addEventListener("pagehide", () => live(false));
    setTimeout(() => { if (n.strikes) { n.strikes = 0; write(store, n); } }, RULE.calm);          // (five minutes and nothing died: it was something else)
    const c = ctx.renderer && ctx.renderer.domElement; if (c) c.addEventListener("webglcontextlost", () => { if (document.hidden || performance.now() - backAt < 5000) return; n.no = "lost"; write(store, n); });          // (a phone takes the card from a page in the background as a matter of course)
}
