// features/athome/sill.js — IT LASTS (chapter 6, 6.6 SEVEN O'CLOCK, the second half; docs/next/home/yourturn.md): everything one sees from outside once somebody's called "LEAVE it!". The pictures are postcard.js; this is their order.
//     const S = sill(C, { wide, low, hears(what) })      C: postcard(…)      S.update(dt, { x, y, press }) · S.drag(pixels) · S.tap() · S.asks: what one can do right now, a point in the window's meters, or null · S.act · S.over: that was it
//     window     she stands behind it with her cake          HAND: push (a tap, a drag, the stick, the button; nobody: she does it)
//     climbs     out onto the fire escape; the lens goes back until it's the postcard
//     tomato     from the next roof, on a baker's peel       HAND: take it (the same four; nobody: she does it)
//     lasts      the same picture. The trumpet begins again. The cake's eaten, somebody's asleep in a deck chair. They wave to her to come over          HAND: wave back (the same four; nobody: she does it)
//     nurse      the window below: she comes home, looks at the sky, at her watch, at the sky. The blind. Lulu's foot stops
//     after      the same picture once more, and it's still seven
// Nothing says that anything's wrong: nobody stops dancing, no sound turns minor, the light doesn't change. That it doesn't is all there is.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k;
/** the pictures: eye, what it looks at, field of view; upright, sideways */
export const NEAR = {
    window: { up: { eye: [0.35, 1.40, -4.3], to: [0.0, 0.98, 0], fov: 50 }, wide: { eye: [0.45, 1.35, -4.6], to: [0.0, 1.00, 0], fov: 37 } },
    tomato: { up: { eye: [-2.0, 2.0, -6.2], to: [1.22, 0.06, -0.35], fov: 52 }, wide: { eye: [-1.45, 1.60, -4.7], to: [1.02, 0.28, -0.3], fov: 37 } },
    /** (both faces in one picture: she's sitting up there enjoying the evening, and below her somebody would like to sleep) */ nurse: { up: { eye: [0.90, 0.00, -6.4], to: [0.06, -0.58, 0], fov: 54 }, wide: { eye: [0.90, 0.00, -6.4], to: [0.05, -0.58, 0], fov: 53 } },
    /** (closer and closer while she looks; but no farther than both faces are in it, till the blind's down) */ watch: { up: { eye: [0.78, -0.15, -6.0], to: [0.06, -0.52, 0], fov: 54 }, wide: { eye: [0.80, -0.12, -6.0], to: [0.05, -0.54, 0], fov: 53 } },
};
/** how long nobody has to do anything before she does it herself; how long each part lasts, in seconds */
export const LASTS = { alone: 4.5, climbs: 2.0, back: 3.4, card: 6.2, comes: 2.2, has: 4.6, lasts: 3.4, nurse: 12.0, after: 3.0 };
export function sill(C, { wide, hears = () => {} }) {
    const W = wide ? "wide" : "up", card = { ...C.shot }, p = [0, 0, 0]; let act = "", s = 0, k = 0, v = 0, idle = 0, let_ = false, went = false; const S = { over: false, get act() { return act; }, get s() { return s; }, get k() { return k; }, asks: null, tap() { idle = 0; went = true; }, drag(d) { idle = 0; k = Math.min(1, k + d / 170); if (k > 0.45) went = true; }, update };
    const look = (a, b = a, q = 0) => { C.shot = { eye: a.eye.map((n, i) => lerp(n, b.eye[i], q)), to: a.to.map((n, i) => lerp(n, b.to[i], q)), fov: lerp(a.fov, b.fov, q) }; }, on = n => { act = n; s = k = v = idle = 0; went = let_ = false; S.asks = null; };
    const acts = {
        window: { in() { C.wings(0).sits(0).does("cardin", 0); look(NEAR.window[W]); }, at(dt, I) { asking(dt, I, 0.7, [0, 0.42, -0.10]); if (s > 0.5 && (k > 0.02 || went) && C.her.cur.name === "cardin") C.does("cardpush", 0.25, "smile"); if (went && !S.rung) { S.rung = true; hears("window"); } C.wings(ease(k)); if (k >= 1) go("climbs"); } },
        climbs: { in() { S.rung = S.down = false; C.does("cardin", 0.35, "laugh"); }, at() { const q = s / LASTS.climbs; C.sits(q); if (q >= 0.50 && !S.down) { S.down = true; C.does("card", 0.70, "laugh"); } look(NEAR.window[W], card, ease((s - 0.5) / LASTS.back)); if (s > LASTS.climbs && !S.sat) { S.sat = true; hears("grating"); C.does("card", 0.4, "smile"); } const t = s - LASTS.back - 0.5; C.acts.waves = cl((t + 0.9) / 0.35) - cl((t - 2.2) / 0.4); C.waves(t > 0.3 && t < 2.9); if (t > LASTS.card) go("tomato"); } },
        tomato: { in() { C.waves(false).does("card", 0).man(true).peel(0.001).tomato("peel"); look(NEAR.tomato[W]); C.acts.waves = 0; hears("peel"); }, at(dt, I) { const a = s - LASTS.comes; if (!S.has) { C.peel(cl(s / LASTS.comes, 0.001)); if (a > 0) { const q = C.tomatoAt(S.v ||= C.her.obj.position.clone()); asking(dt, I, 0.45, [q.x + 0.06, q.y - 0.30, q.z]); } if (k > 0 && C.her.cur.name === "card") C.does("cardtake", 0.4, "smile"); if (k >= 1) { S.has = s; S.asks = null; C.tomato("hand").does("cardhas", 0.5, "laugh"); hears("tomato"); } } else { const b = s - S.has; C.peel(1 - cl((b - 0.5) / 1.3)); C.acts.waves = cl((b - 1.9) / 0.35) - cl((b - 4.2) / 0.3); C.waves(b > 2.4 && b < 4.2); if (b > LASTS.has) go("lasts"); } } },
        lasts: { in() { C.waves(false).peel(0).man(false).tomato("").eaten(true).does("card", 0, "smile"); C.acts.asleep = true; look(card); hears("again"); S.waved = 0; }, at(dt, I) { if (!S.waved) { const h = C.her.obj.position; if (s > 0.8) asking(dt, I, 0.3, [h.x - 0.42, h.y + 0.95, h.z]); if (went || k >= 1) { S.waved = s; S.asks = null; } return; } /* (she waves back. She's only just got to finish something) */ const b = s - S.waved; C.acts.waves = cl(b / 0.35) - cl((b - 2.6) / 0.4); C.waves(b < 2.6); if (b > LASTS.lasts) { C.waves(false); C.acts.waves = 0; go("nurse"); } } },
        nurse: { in() { C.crowd(false).nurse(0); look(NEAR.nurse[W]); hears("home"); }, at() { C.nurse(s); look(NEAR.nurse[W], NEAR.watch[W], ease((s - 1.5) / 6)); if (s > 8.6 && !S.shut) { S.shut = true; hears("blind"); } if (s > 9.2) C.taps(0); if (s > LASTS.nurse) go("after"); } },
        after: { in() { C.crowd(true).does("carddown", 0, "calm"); look(card); }, at() { if (s > LASTS.after) S.over = true; } },
    };
    function go(n) { on(n); acts[n].in(); }
    /** the hand: how far it's done (k). secs: how long it takes once it goes by itself; at: where */
    function asking(dt, I, secs, at) { const l = Math.hypot(I.x, I.y); if (l < 0.2) let_ = true; const push = let_ && l > 0.35;          /* (a stick that's been held since before counts once it's been let go) */ idle = push ? 0 : idle + dt; if (push) { k = Math.min(1, k + dt * 1.6); if (k > 0.45) went = true; } if (I.press || idle > LASTS.alone) went = true; if (went) { v = Math.min(1, v + dt * 5); k = Math.min(1, k + dt / secs * v); } S.asks = went ? null : (p[0] = at[0], p[1] = at[1], p[2] = at[2], p); }
    function update(dt, I = { x: 0, y: 0 }) { s += dt; acts[act].at(dt, I); }
    S.go = go; go("window"); return S;
}
