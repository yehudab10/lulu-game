// features/scandal/rules.js — the scandal engine's rules, PURE (no ctx, no DOM): the test runs them in Node.
//
// A story = { id, who (an OFFICIALS id | "lulu"), dirt (a DIRT id | ""), size 1–3, solid, src, by ("lulu" | ""),
//             clock ("w" = the world's day index, the same for everyone · "p" = her played days), d0 (the day it broke),
//             head (headline), back (the day the way back started, or null) }.
// Everything else is DERIVED from it + "today" in its own clock: heat, stage, the consequence, the front page.
import { OFFICIALS, DIRT, STORY, VERDICT, PAY, weightOf } from "./data.js";

/** A stable 0–1 from a string (FNV-1a + a mix). The same key gives the same number on every device. */
export function h01(key) {
    let h = 2166136261;
    const s = String(key);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
}
const pickW = (w, r) => { let a = 0; const t = w.reduce((x, y) => x + y, 0); for (let i = 0; i < w.length; i++) { a += w[i] / t; if (r < a) return i; } return w.length - 1; };

/** The dirt on an official this world-month (the world's supply): every piece, each solid or a rumour, seeded. */
export function dirtOf(who, month) {
    return (DIRT[who] || []).map(d => Object.assign({}, d, { who, key: `${who}:${d.id}:${month}`, solid: h01(`solid:${who}:${d.id}:${month}`) < 0.55 }));
}

/** The world's own stories (NPC officials on their own, golden rule 11 (a): seeded by the world's day, 0 messages). One
 *  window of STORY.worldEvery days → at most one story, on a seeded day inside it. → the ones broken by `day` that
 *  could still be warm (the last few windows). */
export function worldStories(day, n = 3) {
    const E = STORY.worldEvery, out = [], ids = Object.keys(OFFICIALS).filter(k => !OFFICIALS[k].quiet);
    const w0 = Math.floor(day / E);
    for (let w = w0 - n + 1; w <= w0; w++) {
        if (h01(`world:${w}`) >= STORY.worldOdds) continue;
        const who = ids[Math.floor(h01(`world:who:${w}`) * ids.length)];
        const ds = DIRT[who] || [];
        if (!ds.length) continue;
        const d = ds[Math.floor(h01(`world:dirt:${w}`) * ds.length)];
        const d0 = w * E + Math.floor(h01(`world:day:${w}`) * E);
        if (d0 > day) continue;
        out.push({ id: `w${w}`, who, dirt: d.id, size: Math.min(d.size, 2), solid: h01(`world:solid:${w}`) < 0.6, src: "world", by: "", clock: "w", d0, head: d.head, back: null });
    }
    return out;
}

/** The day of the consequence (the hearing / the board / the bell): 1–3 days after it broke, seeded. */
export const hearDay = s => s.d0 + STORY.hearAt[0] + Math.floor(h01(`hear:${s.id}`) * (STORY.hearAt[1] - STORY.hearAt[0] + 1));
/** The verdict at the consequence (seeded by the story; a solid story is believed more). */
export function verdict(s) {
    const tab = (s.solid ? VERDICT.solid : VERDICT.shaky)[Math.max(0, Math.min(2, (s.size | 0) - 1))];
    return ["cleared", "censured", "aside"][pickW(tab, h01(`verdict:${s.id}`))];
}
/** Heat today (0 before it broke): fades each day; faster from the way back (the day after the consequence, or `back`). */
export function heat(s, day) {
    const age = day - s.d0;
    if (age < 0) return 0;
    const h0 = STORY.heat[Math.max(1, Math.min(3, s.size | 0))];
    const b = s.back != null ? Math.min(s.back, hearDay(s) + 1) : hearDay(s) + 1;
    const before = Math.min(age, Math.max(0, b - s.d0)), after = Math.max(0, age - before);
    return h0 * Math.pow(STORY.fade, before) * Math.pow(STORY.fadeBack, after) * (s.amend ? STORY.amend : 1);
}
/** "breaks" (its first day) · "runs" · "hearing" (the consequence's day) · "back" (the way back) · "gone". */
export function stage(s, day) {
    const age = day - s.d0;
    if (age < 0) return "";
    if (heat(s, day) < STORY.gone) return "gone";
    const hd = hearDay(s);
    if (age === 0) return "breaks";
    if (day < hd) return "runs";
    if (day === hd) return "hearing";
    return "back";
}
/** The official is "under fire" (his office says no to her): while it runs, the day of the hearing, and while benched. */
export function underFire(s, day) {
    const st = stage(s, day);
    if (st === "breaks" || st === "runs" || st === "hearing") return true;
    return benched(s, day);
}
/** "Steps aside" → out for STORY.benched days from the hearing. */
export const benched = (s, day) => verdict(s) === "aside" && day >= hearDay(s) && day < hearDay(s) + STORY.benched;

/** The front page: the hottest story today (each in its own clock: today = { w, p }); a bigger story pushes a smaller one
 *  to page 6 (that IS a way back). → the story | null */
export function front(stories, today) {
    let best = null, bh = STORY.gone;
    for (const s of stories) {
        const h = heat(s, s.clock === "p" ? today.p : today.w);
        if (h >= bh && (!best || h > bh || s.d0 > best.d0)) { best = s; bh = h; }
    }
    return best;
}

// ── her choices with a piece of dirt (golden rule 5 › Corruption may pay) ──
/** The chance a crooked use goes wrong, the n-th time this world-month (no cap: it grows, to PAY.cap). */
export const odds = (how, uses = 0) => (how === "rival" || how === "hush" ? Math.min(PAY.cap, PAY[how].p + PAY[how].grow * Math.max(0, uses)) : 0);
/** What a choice does, decided by two rolls (0–1) taken when she makes it (stored by the caller: a reload can't re-roll).
 *  → { paid, fine, runs (the story goes to the paper), named (her name in it: a story about HER too), charge, cold
 *     (the official's group goes cold on her), trusted (she kept it), libel } */
export function useDirt(how, d, uses, roll, roll2 = 0.5) {
    const sz = Math.max(1, Math.min(3, d.size | 0)), w = weightOf(d.who);
    const fee = k => Math.round(PAY[k].fee[sz] * w);
    const out = { paid: 0, fine: 0, runs: false, named: false, charge: "", cold: false, trusted: false, libel: false, wrong: false };
    if (how === "keep") { out.trusted = true; return out; }
    if (how === "tip") {
        out.runs = true;
        const isTrue = d.solid || roll < PAY.tip.shakyTrue;
        if (isTrue) out.paid = fee("tip");
        else { out.libel = true; out.fine = Math.round(PAY.tip.libel * w); out.wrong = true; }
        return out;
    }
    if (how === "rival") {
        out.runs = true;
        if (roll < odds("rival", uses)) { out.wrong = true; out.fine = Math.round(fee("rival") * PAY.rival.bust); out.cold = true; out.charge = roll2 < 0.5 ? PAY.rival.charge : ""; }
        else out.paid = fee("rival");
        return out;
    }
    if (how === "hush") {
        if (roll < odds("hush", uses)) { out.wrong = true; out.fine = Math.round(fee("hush") * PAY.hush.bust); out.cold = true; out.runs = true; out.named = true; out.charge = PAY.hush.charge; }
        else out.paid = fee("hush");
        return out;
    }
    return out;
}
/** What a choice would pay if it goes right (the row says it). */
export const feeOf = (how, d) => Math.round((PAY[how] ? PAY[how].fee[Math.max(1, Math.min(3, d.size | 0))] : 0) * weightOf(d.who));
/** Expected coins of a choice the n-th time (net of the bust; a charge's court cost NOT counted — so this flatters crime). */
export function ev(how, d, uses = 0) {
    const f = feeOf(how, d), w = weightOf(d.who);
    if (how === "tip") { const pt = d.solid ? 1 : PAY.tip.shakyTrue; return pt * f - (1 - pt) * PAY.tip.libel * w; }
    if (how === "rival" || how === "hush") { const p = odds(how, uses); return (1 - p) * f - p * f * PAY[how].bust; }
    return 0;
}
/** The honest alternative for the time one piece of dirt takes. */
export const honestPerFind = () => PAY.honestHour * PAY.findHours;

/** A long run (the test's sim): `finds` pieces of dirt, each used by `policy(d, uses)` → how. rng() → 0–1.
 *  → { net, perFind, losses (finds that lost coins), worst } */
export function simulate(policy, finds, rng) {
    const uses = { rival: 0, hush: 0 };
    let net = 0, losses = 0, worst = 0;
    for (let i = 0; i < finds; i++) {
        const ids = Object.keys(DIRT), who = ids[Math.floor(rng() * ids.length)], ds = DIRT[who];
        const d = Object.assign({}, ds[Math.floor(rng() * ds.length)], { who, solid: rng() < 0.55 });
        const how = policy(d, uses);
        const r = useDirt(how, d, uses[how] | 0, rng(), rng());
        if (how in uses) uses[how]++;
        const got = r.paid - r.fine;
        net += got; if (got < 0) losses++; if (got < worst) worst = got;
        if (i % 12 === 11) { uses.rival = 0; uses.hush = 0; }        // (a world-month: about a dozen finds at the most a player could)
    }
    return { net, perFind: net / Math.max(1, finds), losses, worst };
}
