// ─────────────────────────────────────────────────────────────────────────
//  features/timessq — 🌃 TIMES SQUARE-ISH (roadmap 85 A, ci/timessq; the plan: 3d/docs/next/ci-timessq.md). The owner, 2026-12-22: "the
//  dedicated part of Manhattan… a bunch of buildings and flashing billboard lights and everything."
//
//  Part of Manhattan's town (the streets: towns/manhattan.js + layout.js › STREETS); what stands on it is built on `manhattan:built` into
//  ctx.manhattan.root() and freed on `manhattan:gone`. place.js the fronts + the plaza · screens.js the screens · glow.js their light ·
//  crowd.js the people · ball.js December 31.
//
//  ctx.timessq = {
//    on, in() — is she in the square (metres near it: near(pad)),
//    screens() → [{ id, size: "giant" | "big" | "small", w, h (metres), ad (what it shows: an ad's id, null = dark), x, z (its middle, town-local) }]
//    show(id, ad)    an ad (data.js › ADS' shape, or one of their ids) on a screen until the next show() · null = dark · → true / false.
//                    A screen somebody has shown something on is theirs: the rota leaves it alone until release(id)
//    source(o)       who decides the rota (state.js › SOURCE; features/adspend) · redress() = look again now
//    release(id)     back to the square's own rota          ads() → our own companies' ads
//    quiet()         Shabbos / Yom Tov: every screen says only that (show() is kept, and is back afterwards)
//    theater         { id, name, x, z, nx, nz, u0, u1, seg, door }   the Schmaltz's front + its door (town-local): ci/broadway builds behind it
//    ball            ball.js › state now + next()
//    debug }
//    (traffic.js the stream round the bow-tie, flow.js its timetable · agent.js the ticket for blocking the box · costumes.js, hustlers.js the costume hustlers ·
//    corner.js her turn in the bagel · live.js her face on a screen · steps.js the red steps' seats · corners.js the pretzel cart + the cowboy · lines.js what they say)
//  Events: timessq:ticket { amount, late } · timessq:built { root } · timessq:gone · timessq:show { id, ad } · timessq:midnight { year }
// ─────────────────────────────────────────────────────────────────────────
import { restWord } from "../seasons/restword.js";
import * as THREE from "three";
import { NL } from "../../core/nightlight.js";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { SWITCH, NAME, ADS, HOUSE, TICKER, L } from "./data.js";
import { PL } from "../town/plan.js";
import { SCREENS, THEATER, SEGS, OCCLUDERS, inSquare, on as onWall } from "./layout.js";
import { buildPlace } from "./place.js";
import { buildScreens, widthOf } from "./screens.js";
import { buildGlow } from "./glow.js";
import { T, PIECES, SOURCE, timessqOn, fail, shut, secs, night, herLocal } from "./state.js";
import { CROWD } from "./crowd.js";
import { TRAFFIC } from "./traffic.js";
import { AGENT } from "./agent.js";
import { HUST } from "./hustlers.js";
import { CORNER_ST } from "./corner.js";
import { LIVE } from "./live.js";
import "./steps.js";
import "./corners.js";
import { STANDS, caricature, caricatureNo } from "./stands.js";
import "./ball.js";

const src = (k, ...a) => { const S = SOURCE.by; if (!S) return null; try { return S[k](...a); } catch (e) { fail("source " + k, e); return null; } };
const adsNow = () => src("ads") || ADS;
const adOf = a => (typeof a === "string" ? adsNow().concat(HOUSE).find(x => x.id === a) || null : a || null);
// ── the rota until ci/adspend decides: every ROTA s a third of the screens change, the same on every phone ──
const ROTA = 24;
const MID = SCREENS.map(S => { const p = S.parts[Math.floor(S.parts.length / 2)]; return onWall(p[0], (p[1] + p[2]) / 2, 1); });
/** Who is on every screen in round n (pure): never the same picture twice within a glance (45 m). */
export function rotaOf(n) {
    const out = [];
    SCREENS.forEach((S, k) => { let i = (k * 5 + Math.floor((n + (k % 3)) / 3) * 7) % ADS.length; for (let j = 0; j < ADS.length && out.some((a, q) => a === ADS[i] && Math.hypot(MID[q].x - MID[k].x, MID[q].z - MID[k].z) < 45); j++) i = (i + 3) % ADS.length; out.push(ADS[i]); });
    return out;
}
const YOURS = HOUSE.find(h => h.id === "yours");
function dress(force = false) {
    const X = T.X; if (!X) return;
    const holy = shut() ? (ctx.seasons && ctx.seasons.day && (ctx.seasons.day() || {}).yomtov && !(ctx.seasons.day() || {}).shabbos ? "goodyomtov" : "goodshabbos") : null;
    const n = Math.floor(secs() / ROTA), key = src("key") || "";
    if (!force && holy === T.holy && n === T.rota && key === T.srcKey) return;
    const all = force || holy !== T.holy; T.holy = holy; T.rota = n; T.srcKey = key;
    X.quiet(!!holy); const turn = holy ? null : src("rota", n) || rotaOf(n);
    SCREENS.forEach((S, k) => {
        const want = holy ? adOf(holy) : T.theirs.has(S.id) ? T.theirs.get(S.id) : turn[k] || YOURS;
        if (all || X.shown[k] !== want) X.set(S.id, want, !all);
    });
    if (T.W) T.W.colors(k => X.colorOf(k), holy ? 0.35 : 1);
}
/** The news band: what really happened (the Shmooze's front page, the market), then the square's own lines. */
function news() {
    const out = [];
    if (shut()) return restWord("GOOD SHABBOS   •   ");
    try { const f = ctx.scandal && ctx.scandal.front && ctx.scandal.front(); if (f && f.head) out.push(String(f.head).toUpperCase()); } catch (e) { /* no paper today */ }
    for (const l of src("news") || []) out.push(l);
    try { const b = ctx.wallst && ctx.wallst.board ? ctx.wallst.board() : null; for (const r of (b && b.live && b.rows || []).slice(0, 5)) out.push(`${r.sym} ${r.price.toFixed(2)} ${r.chg >= 0 ? "▲" : "▼"}${Math.abs(r.chg).toFixed(1)}%`); } catch (e) { /* closed */ }
    const n = Math.floor(secs() / 600); for (let i = 0; i < 6; i++) out.push(TICKER[(n + i) % TICKER.length]);
    return out.slice(0, 12).join("   •   ") + "   •   ";
}

function build(root) {
    if (T.P || !timessqOn() || !root) return;
    const tier = (ctx.gfx && ctx.gfx.tier) || "medium", t0 = performance.now();
    T.root = root;
    T.P = buildPlace({ cheap: tier !== "high" }); root.add(T.P.group);
    T.X = buildScreens({ scale: tier === "low" ? 0.5 : tier === "medium" ? 0.75 : 1, lite: tier === "low", ads: adsNow() }); T.X.mesh.visible = false; root.add(T.X.mesh);
    T.W = buildGlow({ mirror: tier !== "low", dry: tier === "high" }); root.add(T.W.group);
    for (const [x, z, r] of T.P.cols) { const w = ctx.manhattan.toWorld(x, z); ctx.town.addCollider({ x: w.x, z: w.z, r, kind: "wall", manhattan: true }); }
    // (what stands behind the tall fronts isn't drawn: the town's own line-of-sight test gets their footprints)
    T.occ = OCCLUDERS.map(r => Object.assign({ timessq: true }, r)); T.occL = [PL.OCCLUDERS]; PL.OCCLUDERS.push(...T.occ);
    T.rota = -1; T.holy = null; T.newsT = 0; dress(true); T.X.news(news());
    for (const p of PIECES) { try { T.parts.push(Object.assign({ name: p.name }, p.build(root) || {})); } catch (e) { fail(p.name, e); } }
    root.updateMatrixWorld(true);
    T.ms = performance.now() - t0;
    emit("timessq:built", { root });
}
function drop() {
    if (!T.P) return;
    emit("timessq:gone", {});
    for (const p of T.parts) { try { if (p.dispose) p.dispose(); } catch (e) { fail(p.name, e); } }
    if (T.occ) for (const r of T.occ) for (const L of T.occL || []) { const i = L.indexOf(r); if (i >= 0) L.splice(i, 1); }
    T.occ = T.occL = null; T.parts = []; keyK = 0; NL.key = KEY0;
    T.W.dispose(); T.X.mesh.removeFromParent(); T.X.dispose(); T.P.dispose(); T.P.group.removeFromParent();
    T.P = T.X = T.W = null; T.root = null;
}
on("manhattan:built", e => { try { build(e && e.root); } catch (err) { fail("build", err); } });
on("manhattan:gone", () => { try { drop(); } catch (err) { fail("drop", err); } });

let clockT = 0;
hook("hud", dt => {
    if (!T.P) return;
    try {
        dt = dt || 1 / 60; clockT += dt;
        if (T.X.work(3) && !T.X.mesh.visible) T.X.mesh.visible = true;
        // (the shader's own seconds: small numbers keep their fractions; from the world's clock, so friends see one picture)
        const t = secs() % 3600, n = night(), wet = (ctx.atmos && ctx.atmos.wet) || 0, her = herLocal();
        T.near = !!(her && her.z > -60); 
        T.X.tick(t, n); T.P.tick(n, !!T.holy, wet); T.W.tick(t, n, wet, ctx.camera && ctx.manhattan ? camLocal() : null);
        if ((T.cullT -= dt) < 0) { T.cullT = 0.5; dress(); if ((T.newsT += 0.5) > 60) { T.newsT = 0; T.X.news(news()); } }
        lift(dt, her);
        for (const p of T.parts) if (p.tick) { try { p.tick(dt, t, her); } catch (e) { fail(p.name, e); p.tick = null; } }
    } catch (e) { fail("tick", e); }
});
// The people + her in the light of all those screens: the night's one soft key (core/nightlight.js, already in every scene) is turned up while
// she's in the square, and back down as she walks out. No new light.
const KEY0 = NL.key, KEY1 = 1.05;
let keyK = 0;
function lift(dt, her) { const want = her && her.z > 196 && !T.holy ? Math.min(1, (her.z - 196) / 24) : 0; keyK += (want - keyK) * Math.min(1, dt * 2); NL.key = KEY0 + (KEY1 - KEY0) * keyK; }
const _c = new THREE.Vector3();
function camLocal() { const c = ctx.camera.position, o = ctx.manhattan.origin; return _c.set(c.x - o.x, c.y, c.z - o.z); }

ctx.timessq = {
    get on() { return timessqOn(); },
    name: NAME,
    in: (pad = 0) => { const h = herLocal(); return !!(T.P && h && inSquare(h.x, h.z, pad)); },
    screens: () => SCREENS.map((S, k) => { const p = S.parts[0], c = onWall(p[0], (p[1] + p[2]) / 2, 1); return { id: S.id, size: S.size, w: +widthOf(S).toFixed(1), h: S.y1 - S.y0, x: +c.x.toFixed(1), z: +c.z.toFixed(1), ad: T.X ? (T.X.shown[k] || {}).id || null : (T.theirs.get(S.id) || {}).id || null }; }),
    show(id, ad) { if (!SCREENS.some(s => s.id === id)) return false; const a = adOf(ad); if (ad && !a) return false; T.theirs.set(id, a); if (T.X && !T.holy) { T.X.set(id, a); T.W.colors(k => T.X.colorOf(k)); } emit("timessq:show", { id, ad: a && a.id }); return true; },
    release(id) { if (!T.theirs.delete(id)) return false; dress(true); return true; },
    ads: () => adsNow().map(a => Object.assign({}, a)),
    source(o) { SOURCE.by = o || null; T.rota = -1; }, redress() { if (T.X) { T.rota = -1; dress(); T.X.news(news()); } },
    quiet: shut,
    theater: Object.assign({}, THEATER),
    ball: null,
    corner: { on: false },
    /** Her own print from the star on the plaza (live.js): decor hangs it. */
    picture: () => LIVE.picture(), printNo: () => LIVE.printNo(), caricature, caricatureNo,
    debug: { STANDS,  T, SWITCH, SCREENS, SEGS, L, dress, news, traffic: TRAFFIC, agent: AGENT, hust: HUST, corner: CORNER_ST, live: LIVE, crowd: CROWD, build, drop, err: () => T.err },
};
