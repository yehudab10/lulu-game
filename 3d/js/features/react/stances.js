// features/react/stances.js — 🗣️ STANCES IN A TALK (pure: no ctx). How she plays a conversation; what works is decided by
// the person's NATURE (cast.js) + what she is to them (the facts) — a sum, never a dice roll, so a reload changes nothing.
//
//   stances(rec, P, opts) → the stance ids open to her right now (in this order)
//   resolve(id, rec, P)    → { id, ok, score, marks }  (marks: the facts this moves, for the deed she leaves behind)
// P = { lv(fact) → 0–3 (what THIS person knows of her), state: sober | tipsy | drunk | high, rung (power), coins }
// opts = { only: [ids], bribe: coins (the price of an envelope here; 0/absent = no bribe offered) }
// (ci/freedom: every stance is offered sober — "say what you really think" stays a drink's; drunk / high drops the careful ones)

export const STANCES = {
    kind: { icon: "🤗", label: "Be nice about it", careful: true },
    blunt: { icon: "🫵", label: "Just say it straight" },
    lie: { icon: "🤥", label: "Make something up", careful: true },
    bribe: { icon: "✉️", label: "Slip an envelope", careful: true },
    threaten: { icon: "😠", label: "Lean on them" },
    rank: { icon: "🎩", label: "\"Do you know who I am?\"" },
    truth: { icon: "🍻", label: "Say what you really think" },
};
export const ORDER = ["kind", "blunt", "lie", "bribe", "threaten", "rank", "truth"];

/** Tune here: a stance's base + what each nature adds + what each fact level adds. ok = score ≥ 0. */
export const SCORE = {
    kind: { base: 0, nature: { soft: 2, proud: 1, greedy: -1, tough: -1 }, facts: { trusted: 1, crooked: -0.5 } },
    blunt: { base: -0.5, nature: { tough: 2, strict: 1, proud: -2, soft: -1 }, facts: { trusted: 0.5 } },
    lie: { base: -1, nature: { nosy: -2, soft: 1, strict: -1 }, facts: { trusted: 1, wild: -0.5 } },
    bribe: { base: 0, nature: { greedy: 3, strict: -4, proud: -1, soft: -1 }, facts: { crooked: 1 } },
    threaten: { base: -2, nature: { soft: 2, tough: -3, proud: -1, strict: -1 }, facts: { feared: 1.5 } },
    rank: { base: -1.5, nature: { greedy: 2, proud: -2, strict: -1, soft: 0.5 }, facts: { trusted: 0.5 }, rung: 1 },
    truth: { base: 0, nature: { tough: 2, strict: 1, nosy: 1, proud: -3, greedy: -1 }, facts: { wild: 0.5 }, drunk: -1 },
};
/** What a stance leaves behind (the deed's marks): by outcome. */
export const MARKS = {
    kind: { ok: { trusted: 1 }, no: {} },
    blunt: { ok: { trusted: 1 }, no: { wild: 1 } },
    lie: { ok: {}, no: { trusted: -2 } },
    bribe: { ok: { crooked: 3 }, no: { crooked: 2, trusted: -1 } },
    threaten: { ok: { feared: 2 }, no: { feared: 1, wild: 1 } },
    rank: { ok: { feared: 1 }, no: { wild: 1 } },
    truth: { ok: { wild: 1, trusted: 1 }, no: { wild: 2 } },
};
/** ci/freedom (golden rule 14): no stance is hidden for a rule she can't see — a Nobody may pull rank and anyone may lean on
 *  someone; below these she simply does worse (SHORT: what the sum loses), and the marks say how it went (a laugh = wild). */
export const NEEDS = { rank: 3, feared: 2 };
export const SHORT = { rank: 2, threaten: 1 };

const drunk = s => s === "drunk" || s === "high";
const inDrink = s => s === "tipsy" || s === "drunk";

/** The stances open to her with this person right now. Drunk: the careful ones are missing. */
export function stances(rec, P, opts = {}) {
    const only = opts.only || ORDER;
    const out = [];
    for (const id of ORDER) {
        if (!only.includes(id)) continue;
        const st = STANCES[id];
        if (st.careful && drunk(P.state)) continue;
        if (id === "bribe" && !(opts.bribe > 0 && (P.coins | 0) >= opts.bribe)) continue;
        if (id === "truth" && !inDrink(P.state)) continue;
        out.push(id);
    }
    return out;
}

/** The outcome: the same facts → the same answer, every time. */
export function resolve(id, rec, P) {
    const sc = SCORE[id];
    if (!sc) return { id, ok: false, score: -9, marks: {} };
    let s = sc.base;
    for (const n of (rec && rec.nature) || []) s += sc.nature[n] || 0;
    for (const f of Object.keys(sc.facts || {})) s += sc.facts[f] * (P.lv(f) | 0);
    if (sc.rung) s += sc.rung * Math.max(0, (P.rung | 0) - 2);
    if (sc.drunk && drunk(P.state)) s += sc.drunk;
    if (id === "lie" && P.liar) s -= 2;            // (caught lying to this one before)
    if (id === "rank" && (P.rung | 0) < NEEDS.rank) s -= SHORT.rank;                 // ("…who?")
    if (id === "threaten" && (P.lv("feared") | 0) < NEEDS.feared) s -= SHORT.threaten;   // (nobody's scared of her yet)
    const ok = s >= 0;
    return { id, ok, score: Math.round(s * 10) / 10, marks: Object.assign({}, MARKS[id][ok ? "ok" : "no"]) };
}
