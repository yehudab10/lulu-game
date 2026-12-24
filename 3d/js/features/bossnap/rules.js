// features/bossnap/rules.js — the arithmetic of a sleeping boss, PURE (tests: bossnaprules): two floppy arms, what counts as done, how much a room can believe, what it brings.
export const T = {
    days: 4,                                 // he falls asleep when he hasn't slept for four days (real ones, each boss his own)
    arm: { k: 70, c: 6.2, reach: 0.72 },     // a spring and too little brake: his hands arrive late and go past
    near: 0.15, doubt: 4,                    // this close is there · as many odd moments as the room can explain to itself
    late: 13,                                // seconds before somebody at the table wonders
    snore: { every: [6, 11], tell: 1.9 },    // he snores: somebody had better make him cough
    spill: 2.6,                              // faster than this, the coffee is on the guest
    lift: { secs: 11, g: 2.1, push: 3.4, fall: 0.62 },
    pay: { love: 130, fine: 70, caught: 0 },
    mins: 3,                                 // what a meeting takes, sleeves to thank-you (measured: tests3d/bossnappace)
};
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
/** One arm: h = { u, v, du, dv } in front of him (right, up, metres), pulled toward (u, v). */
export function arm(h, u, v, dt) { const { k, c } = T.arm; dt = Math.min(dt, 0.033); h.du += ((u - h.u) * k - h.du * c) * dt; h.dv += ((v - h.v) * k - h.dv * c) * dt; h.u += h.du * dt; h.v += h.dv * dt; return Math.hypot(h.du, h.dv); }
/** Standing up asleep: a = how far he leans, w = how fast; push −1…1 her shoulder. → fell? */
export function lean(s, push, dt) { dt = Math.min(dt, 0.033); s.w += (s.a * T.lift.g * 3 + s.gust + push * T.lift.push) * dt; s.w *= Math.exp(-dt * 0.9); s.a += s.w * dt; return Math.abs(s.a) > T.lift.fall; }
/** How it went: doubt 0… → "love" | "fine" | "caught" */
export const verdict = doubt => (doubt >= T.doubt ? "caught" : doubt <= 1 ? "love" : "fine");
/** Is he due? st: { day (the last time), n } */
export const due = (st, today) => !st || st.day == null || today - st.day >= T.days || today < st.day;
/** What the company got out of it, once, on its books. picks: the fx rows of what "he" said. */
export function sum(picks) { const o = { income: 0, costs: 0, rep: 0, owes: 0 }; for (const p of picks) for (const k in o) o[k] += (p && p[k]) || 0; return o; }
export const good = fx => fx.income - fx.costs + fx.rep * 40;
export const between = (a, b, r) => a + (b - a) * cl(r, 0, 1);
