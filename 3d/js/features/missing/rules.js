// features/missing/rules.js — 🔎 what the town knows, PURE: the week that is everybody's, and what it makes of HER (Node test `missingrules`): the talk (0–100), the step it has reached, whom it suspects, the lookalike's sums.
export const T = {
    first: 14, more: 12, near: 4, close: 6,        // somebody is gone: the first · the next · within this many played days of another one · that much louder
    grow: 4, growFor: 3, fade: 4, calmFade: 5,     // people notice slowly: louder a day for the first days after somebody went, then quieter, and quieter faster after `quiet` days
    quiet: 5, home: 14,                            // somebody came home
    clue: 4, calm: 7, facts: 24, keep: 6,
    up: [0, 8, 20, 36, 54, 72], back: 5,           // the talk each step needs · it goes back down this far under it
};
export const blank = () => ({ v: 1, talk: 0, step: 0, day: 0, dkey: null, mins: 0, last: -99, facts: [], sus: {}, said: {}, look: null, met: 0, better: null, kal: 0, zev: 0, meet: 0, letters: [], ends: [] });
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
/** Whatever an old save holds → a whole state. */
export function sane(s) {
    const o = Object.assign(blank(), s && typeof s === "object" ? s : {}); o.talk = clamp(num(o.talk), 0, 100); o.step = clamp(num(o.step) | 0, 0, 5); for (const k of ["day", "mins", "met", "kal", "zev", "meet", "board"]) o[k] = Math.max(0, num(o[k])); o.last = num(o.last, -99);
    for (const k of ["facts", "letters", "ends"]) if (!Array.isArray(o[k])) o[k] = []; for (const k of ["sus", "said"]) if (!o[k] || typeof o[k] !== "object" || Array.isArray(o[k])) o[k] = {};
    o.facts = o.facts.filter(f => f && typeof f === "object" && f.k).slice(-T.facts); for (const k of ['q', 'truth', 'home', 'solved', 'bag', 'photo', 'rug']) if (o[k] != null && (typeof o[k] !== 'object' || Array.isArray(o[k]))) o[k] = null; if (o.truth && !Array.isArray(o.truth.have)) o.truth = null; if (o.q) { if (!o.q.saw || typeof o.q.saw !== 'object') o.q.saw = {}; o.q.near = clamp(num(o.q.near), 0, 4); } if (o.look && (typeof o.look !== "object" || !o.look.of || !o.look.st)) o.look = null; return o;
}
const push = (S, f) => { S.facts.push(f); while (S.facts.length > T.facts) S.facts.shift(); return f; };
/** Somebody is gone. → the fact | null (the town has noticed that one already) */
export function gone(S, who) {
    if (!who || !who.id || S.facts.some(f => f.k === "gone" && f.id === who.id && !f.back)) return null;
    const near = S.facts.filter(f => f.k === "gone" && !f.back && S.day - f.d <= T.near).length;
    S.talk = clamp(S.talk + (S.facts.some(f => f.k === "gone") ? T.more : T.first) + near * T.close, 0, 100); S.last = S.day; if (near >= 2) suspect(S, "lulu", near);          // (three in a few days: somebody counts, and somebody saw a pink car)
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
    for (const k of Object.keys(S.sus)) suspect(S, k, -0.5); if (S.better && S.day - S.better.d > 2) S.better = null; return settle(S);
}
export const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
/** What everybody remembers about somebody: argued · owed · committees. The same for the same somebody. */
export const TRAITS = ["argue", "owe", "committee"];
export const trait = id => TRAITS[hash(id) % 3];
/** Those the town still talks about, the newest first. */
export const open = S => S.facts.filter(f => f.k === "gone" && !f.back).reverse();
// ── the week, the same for everybody (the world's calendar + a seed; nothing is sent, nobody's save decides) ──
/** Whom the town talks about this week: its own people. by: which kind of place they're really in (where()). */
export const FOLK = [
    { id: "fishgrund", name: "Yankel Fishgrund", key: "npcMan", colors: { Top: "#8E24AA", Hair: "#5D4037" }, by: "vanish", t: "owe" }, { id: "zwick", name: "Breindy Zwick", key: "npcWoman", colors: { Top: "#00897B", Bottom: "#263238", Hair: "#6D4C41" }, by: "hungry", t: "committee", lady: 1 },
    { id: "kashe", name: "Tuvia Kashe", key: "npcMan", colors: { Top: "#C0392B", Hair: "#212121" }, by: "kugel", t: "argue" }, { id: "brisk", name: "Golda Brisk", key: "npcWoman", colors: { Top: "#F9A825", Bottom: "#37474F", Hair: "#3E2723" }, by: "vanish", t: "argue", lady: 1 },
    { id: "tabak", name: "Nosson Tabak", key: "npcMan", colors: { Top: "#2E7D32", Hair: "#9E9E9E" }, by: "hungry", t: "owe" }, { id: "pfau", name: "Henny Pfau", key: "npcWoman", colors: { Top: "#D81B60", Bottom: "#212121", Hair: "#B23A2E" }, by: "kugel", t: "committee", lady: 1 },
    { id: "lokshin", name: "Zushe Lokshin", key: "npcMan", colors: { Top: "#1565C0", Hair: "#6D4C41" }, by: "vanish", t: "committee" }, { id: "stoll", name: "Feivel Stoll", key: "npcMan", colors: { Top: "#EF6C00", Hair: "#424242" }, by: "kugel", t: "owe" },
];
/** day: days since 1970 (the world's date). → { w: the week, from Sunday, d: 0 Sunday … 6 Shabbos } */
export const weekOf = day => ({ w: Math.floor((day - 3) / 7), d: (((day - 3) % 7) + 7) % 7 });
const RHYTHM = [[1, 2, 3, 4, 5, 1, 0], [2, 3, 4, 5, 3, 1, 0], [1, 1, 2, 3, 4, 1, 0]];          // (Fridays everybody's cooking; on Shabbos nobody talks about it)
export const townStep = day => { const { w, d } = weekOf(day); return RHYTHM[(w * 7 + 1) % 3 === 0 ? 0 : hash("r" + w) % 3][d]; };
/** This week's somebody: never the same two weeks running. */
export const whoIs = day => { const { w } = weekOf(day), n = FOLK.length, turn = Math.floor(w / n), at = (((w % n) + n) % n * 3 + turn) % n; return Object.assign({ k: "gone", d: 0 }, FOLK[at], { id: `w${w}:${FOLK[at].id}`, w }); };
/** The lookalike is in town Monday to Thursday; on Sunday somebody's cousin has seen him in Cleveland. */
export const lookDay = day => { const { d } = weekOf(day); return d >= 1 && d <= 4; };
export const omenDay = day => weekOf(day).d === 0;
// ── the lookalike ──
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
// ── the Bureau looks into it, quietly ──
export const Q = { from: 3, folk: 3, gap: 12, max: 4, moved: 1.5, lead: 2, leadDays: 2, home: 150, credit: 120, solved: 150, need: 3 };
export const LEADS = ["lift", "clev", "zev"];
/** Do they open a file on her: they're in town (the town is at its theories), and not again too soon. Everybody gets one; whoever has nothing to do with it stays in the corner of the board. */
export function qOpen(S, town) { if (S.q && S.q.st === 1) return false; if (S.q && S.day - S.q.d < Q.gap) return false; if (town < Q.from) return false; S.q = { st: 1, d: S.day, o: S.day, near: sheIs(S) >= 2 ? 1 : 0, saw: {}, lead: "", ld: -9, md: -9, how: "" }; return true; }
/** near: how close to the middle of the board her picture hangs (0–4). */
export const near = (S, n) => { if (S.q) S.q.near = clamp(num(S.q.near) + n, 0, Q.max); return S.q ? S.q.near : 0; };
/** A day of theirs. → "" | "back" (what she told them wasn't so) | "visit" (she's in the middle) */
export function qDay(S) { const q = S.q; if (!q || q.st !== 1) return ""; if (q.lead) { if (S.day - q.ld >= Q.leadDays) { q.lead = ""; near(S, 1); return "back"; } return ""; } if (!open(S).length && !sheIs(S)) return ""; near(S, 0.5 + sheIs(S) * 0.5); return q.near >= Q.max ? "visit" : ""; }
export function qLead(S, to) { if (!S.q || !LEADS.includes(to)) return false; S.q.lead = to; S.q.ld = S.day; near(S, -Q.lead); if (to === "zev") suspect(S, "zev", 4); return true; }
/** She hangs the red string on another picture: once a day. */
export function qMove(S, to) { const q = S.q; if (!q || q.md === S.day) return false; q.md = S.day; q.on = to; near(S, to === "her" ? 2 : -Q.moved); return true; }
export function qEnd(S, how, talk = 0, lulu = 0) { if (!S.q) return; S.q.st = 2; S.q.how = how; S.q.d = S.day; S.talk = clamp(S.talk + talk, 0, 100); if (lulu) suspect(S, "lulu", lulu); }
// ── solving it ──
/** Where somebody really is, as a kind of answer: warm (abroad, on purpose) · dishes (a basement) · dinner (a very big house). */
export const where = f => (/kugel|inch/.test(f.by || "") ? "dishes" : /hungry|game/.test(f.by || "") ? "dinner" : "warm");
/** What she knows about this week's somebody (f = whoIs): S.truth { id, have }, S.told = the last one she told. */
export function theCase(S, f) { if (!f || S.told === f.id) return null; if (!S.truth || S.truth.id !== f.id) S.truth = { id: f.id, have: [] }; return f; }
export function learn(S, k, f) { if (!theCase(S, f) || S.truth.have.includes(k)) return false; S.truth.have.push(k); return true; }
export const canTell = (S, f) => !!(theCase(S, f) && S.truth.have.length >= Q.need);
export function tell(S, answer, f) { if (!canTell(S, f)) return ""; if (answer !== where(f)) return "wrong"; S.told = f.id; S.truth = null; return "right"; }
/** 🥐 Friday's tray: nine rugelach, and only one of them is dark-or-golden, left-or-right, sugar-or-not the way the voice says. The same for everybody that week. → { all: [{ dark, left, sugar }], is } */
export function tray(week) { const h = t => hash(t + ":rugelach") >>> 9, g = h("rug" + week) % 8, all = [...Array(8)].map((_, i) => i); all.push((g + 1 + h("two" + week) % 7) % 8); for (let i = 8; i > 0; i--) { const j = h(`${week}:${i}`) % (i + 1); [all[i], all[j]] = [all[j], all[i]]; } return { all: all.map(k => ({ dark: !!(k & 1), left: !!(k & 2), sugar: !!(k & 4) })), is: all.indexOf(g) }; }
