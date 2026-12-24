// features/missing/rules.js — 🔎 what the town knows, PURE (Node test `missingrules`): the talk (0–100), the step it has reached, whom it suspects, the lookalike's sums.
export const T = {
    first: 14, more: 12, near: 4, close: 6,        // somebody is gone: the first · the next · within this many played days of another one · that much louder
    grow: 4, growFor: 3, fade: 4, calmFade: 5,     // people notice slowly: louder a day for the first days after somebody went, then quieter, and quieter faster after `quiet` days
    quiet: 5, home: 14,                            // somebody came home
    clue: 4, calm: 7, facts: 24, keep: 6,
    up: [0, 8, 20, 36, 54, 72], back: 5,           // the talk each step needs · it goes back down this far under it
    lookStep: 1, lookWait: 1, lookGap: 6, looks: 3,          // the lookalike: from this step on · played days after somebody went · between two of them · ever
};
export const blank = () => ({ v: 1, talk: 0, step: 0, day: 0, dkey: null, mins: 0, last: -99, facts: [], sus: {}, said: {}, look: null, looks: [], lookDay: -99, met: 0, better: null, kal: 0, zev: 0, letters: [], ends: [] });
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
/** Whatever an old save holds → a whole state. */
export function sane(s) {
    const o = Object.assign(blank(), s && typeof s === "object" ? s : {}); o.talk = clamp(num(o.talk), 0, 100); o.step = clamp(num(o.step) | 0, 0, 5); for (const k of ["day", "mins", "met", "kal", "zev"]) o[k] = Math.max(0, num(o[k])); for (const k of ["last", "lookDay"]) o[k] = num(o[k], -99);
    for (const k of ["facts", "looks", "letters", "ends"]) if (!Array.isArray(o[k])) o[k] = []; for (const k of ["sus", "said"]) if (!o[k] || typeof o[k] !== "object" || Array.isArray(o[k])) o[k] = {};
    o.facts = o.facts.filter(f => f && typeof f === "object" && f.k).slice(-T.facts); if (o.look && (typeof o.look !== "object" || !o.look.of || !o.look.st)) o.look = null; return o;
}
const push = (S, f) => { S.facts.push(f); while (S.facts.length > T.facts) S.facts.shift(); return f; };
/** Somebody is gone. → the fact | null (the town has noticed that one already) */
export function gone(S, who) {
    if (!who || !who.id || S.facts.some(f => f.k === "gone" && f.id === who.id && !f.back)) return null;
    const near = S.facts.filter(f => f.k === "gone" && !f.back && S.day - f.d <= T.near).length;
    S.talk = clamp(S.talk + (S.facts.some(f => f.k === "gone") ? T.more : T.first) + near * T.close, 0, 100); S.last = S.day;
    return push(S, { k: "gone", id: who.id, name: str(who.name, 40) || "somebody", lady: who.lady ? 1 : 0, key: str(who.key, 40), colors: who.colors || {}, by: str(who.by, 24), d: S.day, t: trait(who.id) });
}
/** They came home (or were found out): the talk goes down. "moved on" is only the list making room: nobody heard a thing. */
export function back(S, id, how) { const f = S.facts.find(x => x.k === "gone" && x.id === id && !x.back); if (!f || how === "moved on") return null; f.back = 1; S.talk = clamp(S.talk - T.home, 0, 100); return f; }
export function clue(S, what, o = {}) {
    const w = clamp(num(o.w, 1) | 0 || 1, 1, 3), t = str(what, 140); if (!t) return null; if (S.facts.some(f => f.k === "clue" && f.what === t && S.day - f.d < 3)) return null;
    S.talk = clamp(S.talk + w * T.clue, 0, 100); S.last = S.day; if (o.on) suspect(S, o.on, w); return push(S, { k: "clue", what: t, w, on: str(o.on, 40), id: str(o.about, 60), name: str(o.name, 40), by: str(o.by, 24), d: S.day });
}
export function calm(S, how, w = 1) { S.talk = clamp(S.talk - clamp(w, 1, 3) * T.calm, 0, 100); if (how) S.better = { how: str(how, 120), d: S.day }; return S.talk; }
export function suspect(S, who, n) { if (!who) return 0; S.sus[who] = clamp(num(S.sus[who]) + n, 0, 12); if (!S.sus[who]) delete S.sus[who]; return S.sus[who] || 0; }
/** How much they look at Lulu: 0 not at all · 1 a look · 2 a second look · 3 the whole avenue. */
export const sheIs = S => { const n = num(S.sus.lulu); return n >= 9 ? 3 : n >= 5 ? 2 : n >= 2 ? 1 : 0; };
export const suspects = S => Object.entries(S.sus).map(([who, n]) => ({ who, n })).sort((a, b) => b.n - a.n);
const wants = talk => { let k = 0; T.up.forEach((n, i) => { if (talk >= n) k = i; }); return k; };
/** One step nearer to what the talk says; `up` false = only down. → the new step */
export function settle(S, up = true) { const w = wants(S.talk); if (w > S.step && up) S.step++; else if (S.step > 0 && S.talk < T.up[S.step] - T.back) S.step--; return S.step; }
/** A played day went by. */
export function day(S) {
    S.day++; const since = S.day - S.last, fresh = S.facts.some(f => f.k === "gone" && !f.back && S.day - f.d <= T.growFor);
    S.talk = clamp(S.talk + (fresh ? T.grow : since > T.quiet ? -T.calmFade : -T.fade), 0, 100);
    for (const k of Object.keys(S.sus)) suspect(S, k, -0.5); if (S.step >= 3) suspect(S, "zev", 1.5); if (S.better && S.day - S.better.d > 2) S.better = null; return settle(S);
}
export const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
/** What everybody remembers about somebody: argued · owed · committees. The same for the same somebody. */
export const TRAITS = ["argue", "owe", "committee"];
export const trait = id => TRAITS[hash(id) % 3];
/** Those the town still talks about, the newest first. */
export const open = S => S.facts.filter(f => f.k === "gone" && !f.back).reverse();
// ── the lookalike ──
/** Is it time for him: somebody he can look like, a while after they went, not too soon after the last one. → the fact | null */
export function lookFor(S) { if (S.look || S.step < T.lookStep || S.looks.length >= T.looks || S.day - S.lookDay < T.lookGap) return null; return open(S).find(f => S.day - f.d >= T.lookWait && !S.looks.includes(f.id)) || null; }
/** Is he looked at? eye { x, z, h (the way they look), r, half } · him { x, z } · her { x, z }: she hides him when she stands in between. */
export function seen(eye, him, her) {
    const dx = him.x - eye.x, dz = him.z - eye.z, d = Math.hypot(dx, dz); if (d > eye.r || d < 1e-3) return false; let a = Math.atan2(dx, dz) - eye.h; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > eye.half) return false;
    if (her) { const k = ((her.x - eye.x) * dx + (her.z - eye.z) * dz) / (d * d); if (k > 0.05 && k < 0.98 && Math.hypot(eye.x + dx * k - her.x, eye.z + dz * k - her.z) < 0.6) return false; } return true;
}
/** What each way out does to the town: talk, and who they look at. */
export const OUT = {
    helped: { talk: -8, lulu: -1 }, mobbed: { talk: 3, lulu: 0 },              // walked to his bagel · too many people had a question
    hired: { talk: -26, lulu: 0 }, exposed: { talk: 12, lulu: 4 },             // he IS the man, and they believe it · they don't
    told: { talk: -14, lulu: 0 }, truth: { talk: 7, lulu: 1 }, paid: { talk: 0, lulu: 0 }, ruined: { talk: 14, lulu: 6 }, left: { talk: 4, lulu: 0 },
};
export function out(S, how) { const o = OUT[how]; if (!o) return; S.talk = clamp(S.talk + o.talk, 0, 100); if (o.lulu) suspect(S, "lulu", o.lulu); }
