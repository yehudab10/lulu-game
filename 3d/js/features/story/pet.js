// features/story/pet.js — AN ANIMAL IN THE HOUSE (the lamb of chapter 1): it follows whoever it likes, dashes ahead, stands in the way, sniffs at things, gets bored. It is never in the way for good and never stuck:
// she walks through it (slower, and it hops aside), and what it follows is her own track, so wherever she got through, it gets through. The sums (makePet) know nothing of the page: test storyegypt.
import { pushOut } from "./solids.js";
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), R = 0.17;
/** f: { x, z, y, h } the animal · her() → { x, z, face, speed, y } · solids() · wants: [[x, z], …] things to sniff at · seen(p) → is that place in the picture · rnd */
export function makePet({ f, her, solids, wants = [], seen = () => true, rnd = Math.random }) {
    const P = { f, mode: "trail", t: 0, speed: 0, crumbs: [], stay: false, slow: 1, jumps: 0, stuck: 0, hop: 0, like: null }; let next = 3, best = 9, gx = f.x, gz = f.z;
    const pick = h => { const r = rnd(), w = wants.length && wants[Math.floor(rnd() * wants.length)]; P.t = 0; if (h.speed > 0.3 && r < 0.45) { P.mode = "ahead"; next = 2.2 + rnd() * 2; } else if (w && r < 0.75) { P.mode = "sniff"; P.like = w; next = 4 + rnd() * 3; } else { P.mode = "trail"; next = 3 + rnd() * 4; } best = 9; P.stuck = 0; };
    return Object.assign(P, {
        step(dt) {
            const h = her(), last = P.crumbs.at(-1); P.t += dt; if (!last || Math.hypot(last[0] - h.x, last[1] - h.z) > 0.35) { P.crumbs.push([h.x, h.z]); if (P.crumbs.length > 40) P.crumbs.shift(); }
            const q = Math.hypot(h.x - f.x, h.z - f.z); if (P.stay) { P.speed = 0; P.slow = 1; return; } if (P.t > next) pick(h);
            let v = 0; if (P.mode === "ahead") { gx = h.x + Math.sin(h.face) * 1.15; gz = h.z + Math.cos(h.face) * 1.15; v = 2.6; } else if (P.mode === "sniff") { [gx, gz] = P.like; v = 1.5; if (q > 4.5) pick(h); } else { gx = h.x - Math.sin(h.face) * 0.75; gz = h.z - Math.cos(h.face) * 0.75; v = q > 2 ? 2.6 : 1.5; }
            // (something is between them: along her own footsteps)
            let tx = gx, tz = gz; if (P.stuck > 0.5) { let i = P.crumbs.length - 1, near = 0, d0 = 9; for (let k = 0; k <= i; k++) { const d = Math.hypot(P.crumbs[k][0] - f.x, P.crumbs[k][1] - f.z); if (d <= d0) { d0 = d; near = k; } } [tx, tz] = P.crumbs[Math.min(i, near + 1)]; v = 2.6; }
            const d = Math.hypot(tx - f.x, tz - f.z), far = P.mode === "sniff" ? 0.35 : 0.3; let mv = 0; if (d > far || P.stuck > 0.5 && d > 0.05) { mv = Math.min(d, v * dt); const x0 = f.x, z0 = f.z; [f.x, f.z] = pushOut(solids(), f.x + (tx - f.x) / d * mv, f.z + (tz - f.z) / d * mv, R, f.y || 0); mv = Math.hypot(f.x - x0, f.z - z0); f.h += wrap(Math.atan2(tx - x0, tz - z0) - f.h) * Math.min(1, dt * 9); } else if (P.mode === "ahead") f.h += wrap(h.face + Math.PI / 2 - f.h) * Math.min(1, dt * 6); else f.h += wrap(Math.atan2(h.x - f.x, h.z - f.z) - f.h) * Math.min(1, dt * 3);
            P.speed += (mv / Math.max(dt, 1e-4) - P.speed) * Math.min(1, dt * 10);
            const g = Math.hypot(gx - f.x, gz - f.z); if (g < best - 0.08) { best = g; P.stuck = Math.max(0, P.stuck - dt * 2); } else if (g > far + 0.15) P.stuck += dt; else P.stuck = 0; if (g > best + 0.6) best = g;
            // (lost all the same: he turns up a little behind her, when nobody is looking there)
            if ((P.stuck > 3 || q > 7) && P.crumbs.length > 4) { const c = P.crumbs[P.crumbs.length - 4]; if (!seen([c[0], 0.4, c[1]]) || P.stuck > 8) { [f.x, f.z] = c; P.stuck = 0; best = 9; P.jumps++; P.mode = "trail"; P.t = 0; } }
            // in her way: she goes slower, he skips aside
            const close = Math.hypot(h.x - f.x, h.z - f.z); P.slow = close < 0.5 && h.speed > 0.05 ? 0.55 : 1; if (close < 0.42 && h.speed > 0.05) { const s = wrap(Math.atan2(f.x - h.x, f.z - h.z) - h.face) < 0 ? -1 : 1, a = h.face + s * Math.PI / 2; [f.x, f.z] = pushOut(solids(), f.x + Math.sin(a) * 1.4 * dt, f.z + Math.cos(a) * 1.4 * dt, R, f.y || 0); if (P.hop <= 0) P.hop = 0.35; if (P.mode === "ahead") next = Math.min(next, P.t + 0.8); } P.hop = Math.max(0, P.hop - dt);
        },
    });
}
/** A stone in his mouth. down = she pulls. The longer she pulls, the harder he does; she lets go, and it's no fun any more. → what it is now: { k: 0…1 how hard, out: it lies on the floor } */
export function makeTug({ idle = 10 } = {}) {
    const S = { k: 0, t: 0, held: 0, out: false, alone: false, slip: 0 };
    return Object.assign(S, { step(dt, down) { if (S.out) return true; S.t = down ? 0 : S.t + dt; if (down) { S.held += dt; S.k = Math.min(1, S.k + dt * (0.35 + S.k * 0.5)); S.slip += dt * (4 + 9 * S.k); } else if (S.held > 0.35) { S.out = true; } else { S.k = Math.max(0, S.k - dt * 3); if (S.t > idle) S.out = S.alone = true; } return S.out; } });
}
