// features/react/social.js — 🗣️ WITNESSES + GOSSIP + THE GROUP CHAT (landing 4; pure: no ctx, tested in reactrules).
//
// A deed (index.js › did) is { k, m: marks, w: [who SAW it], g, d: played day, h: [hushed ids], loud, s: secret }.
// Who KNOWS it on played day `day` (knowers): the witnesses on its day, then the story travels along the cast's relations
// (cast.js › rel, read both ways, + her own changes S.rel) with a delay per kind (DELAY, in played days), up to HOPS
// tellers from a witness. Who passes it on: anyone but a TOUGH one (they keep it to family) and anyone she HUSHED for this
// deed; a feud passes it on to the feud (with relish). LOUD (a refused hush): the whole of the teller's group knows next day.
// What nobody saw is a SECRET: no knowers, it counts nowhere, it travels nowhere.
// The neighbourhood GROUP CHAT (📱, read-only) is just this, written down: one message each time the story reached a
// chatty person (nosy or street), in that person's voice (VOICE by their first nature). Computed on demand; nothing per frame.

export const DELAY = { family: 0, friend: 1, debt: 1, feud: 2 };
export const HOPS = 3;
export const CHAT = { name: "Avenue J Shmooze 🥯", max: 14 };

/** The relations both ways (+ overrides: { "a|b": kind | "" }). → { id: { other: kind } } */
export function graph(cast, over = {}) {
    const G = {};
    const put = (a, b, k) => { (G[a] || (G[a] = {}))[b] = k; };
    for (const a of Object.keys(cast)) {
        G[a] = G[a] || {};
        for (const [b, k] of Object.entries(cast[a].rel || {})) if (cast[b]) { if (!G[a][b] || G[a][b] === "feud") put(a, b, k); if (!(G[b] && G[b][a])) put(b, a, k); }
    }
    for (const [key, k] of Object.entries(over || {})) {
        const [a, b] = key.split("|");
        if (!cast[a] || !cast[b]) continue;
        if (k) { put(a, b, k); put(b, a, k); } else { if (G[a]) delete G[a][b]; if (G[b]) delete G[b][a]; }
    }
    return G;
}
const tells = (rec, kind) => kind === "family" || !(rec.nature || []).includes("tough");

/** Who knows deed `d` by played day `day` → Map id → { day, from } (from = "" for a witness). */
export function knowers(d, cast, G, day) {
    const out = new Map();
    if (!d || d.s || !(d.w && d.w.length)) return out;           // a secret: nobody
    const hushed = new Set(d.h || []);
    const q = [];
    for (const id of d.w) if (cast[id] && !out.has(id)) { out.set(id, { day: d.d | 0, from: "", hop: 0 }); q.push(id); }
    if (d.loud) {
        const g = d.loud === true ? (cast[d.w[0]] || {}).group : d.loud;
        for (const id of Object.keys(cast)) if (cast[id].group === g && !out.has(id) && (d.d | 0) + 1 <= day) out.set(id, { day: (d.d | 0) + 1, from: d.w[0], hop: 1 });
    }
    // Dijkstra over the delays (tiny graph: ~36 people)
    while (q.length) {
        q.sort((a, b) => out.get(a).day - out.get(b).day);
        const a = q.shift(), A = out.get(a);
        if (A.hop >= HOPS || hushed.has(a)) continue;
        for (const [b, kind] of Object.entries(G[a] || {})) {
            if (!tells(cast[a], kind)) continue;
            const t = A.day + (DELAY[kind] != null ? DELAY[kind] : 1);
            if (t > day) continue;
            const B = out.get(b);
            if (B && B.day <= t) continue;
            out.set(b, { day: t, from: a, hop: A.hop + 1 });
            if (!q.includes(b)) q.push(b);
        }
    }
    return out;
}

/** The deeds as the world knows them on `day`: `w` = everyone who knows (secrets keep w: [] and no group). */
export function known(deeds, cast, G, day) {
    return (deeds || []).map(d => {
        if (d.s) return Object.assign({}, d, { w: [], g: "" });
        const K = knowers(d, cast, G, day);
        return Object.assign({}, d, { w: [...K.keys()] });
    });
}

/** What the story IS, in a few words (data.js › TELL by deed kind prefix; else by its biggest mark). */
export function what(d, TELL) {
    const k = d.k || "";
    for (const [p, line] of Object.entries(TELL.kinds)) if (k === p || k.startsWith(p + ":") || k.startsWith(p)) return line;
    let best = "", bv = 0;
    for (const [f, v] of Object.entries(d.m || {})) if (Math.abs(v) > bv) { bv = Math.abs(v); best = (v > 0 ? "+" : "-") + f; }
    return TELL.marks[best] || TELL.marks.any;
}
/** One message in `teller`'s voice. */
export function voice(rec, story, from, VOICE) {
    const n = (rec.nature || [])[0] || "soft";
    const v = VOICE[n] || VOICE.soft;
    return v.replace("{what}", story).replace("{from}", from || "someone");
}
const chatty = rec => rec.group === "street" || (rec.nature || []).includes("nosy");

/** THE GROUP CHAT on `day`: [{ day, who, text }] newest last (≤ CHAT.max), from the deeds' spread + `extra` posts
 *  (the paper's line, the secrets about others: [{ day, who, text }]). */
export function chat(deeds, cast, G, day, TELL, VOICE, extra = []) {
    const msgs = [];
    (deeds || []).forEach((d, i) => {
        if (d.s) return;
        const K = knowers(d, cast, G, day);
        const story = what(d, TELL);
        for (const [id, k] of K) {
            const rec = cast[id];
            if (!rec || !chatty(rec) || !k.from) continue;                 // (a witness tells it; the chat hears it from the told)
            const from = cast[k.from] ? cast[k.from].name.replace(/^The /, "the ") : "";
            msgs.push({ day: k.day, who: id, text: voice(rec, story, from, VOICE), i });
        }
    });
    for (const e of extra) msgs.push(Object.assign({ i: 1e9 }, e));
    msgs.sort((a, b) => a.day - b.day || a.i - b.i);
    // one message per (deed, day) is plenty: the chat isn't a log
    const seen = new Set(), out = [];
    for (const m of msgs) { const key = m.i + ":" + m.day; if (m.i < 1e9 && seen.has(key)) continue; seen.add(key); out.push(m); }
    return out.slice(-CHAT.max);
}

/** The biggest thing she did in the last `days` played days that anyone knows (the paper's line). → deed | null */
export function biggest(deeds, cast, G, day, days = 7) {
    let best = null, bv = 0;
    for (const d of deeds || []) {
        if (d.s || day - (d.d | 0) > days) continue;
        if (!knowers(d, cast, G, day).size) continue;
        const v = Object.values(d.m || {}).reduce((a, b) => a + Math.abs(b), 0);
        if (v > bv) { bv = v; best = d; }
    }
    return best;
}

/** HUSH: a deed of hers (crooked / wild / feared) from the last `days` days that only ONE person knows so far, and that
 *  person would talk (not tough) — they're the one who "wants something". → { d, who } | null */
export function hushable(deeds, cast, G, day, days = 2) {
    for (let i = (deeds || []).length - 1; i >= 0; i--) {
        const d = deeds[i];
        if (d.s || d.loud || day - (d.d | 0) > days) continue;
        if (!["crooked", "wild", "feared"].some(f => (d.m || {})[f] > 0)) continue;
        const w = (d.w || []).filter(id => cast[id]);
        if (w.length !== 1 || (d.h || []).includes(w[0])) continue;
        const rec = cast[w[0]];
        if ((rec.nature || []).includes("tough")) continue;
        if (!((rec.nature || []).some(n => n === "nosy" || n === "greedy"))) continue;
        return { d, who: w[0] };
    }
    return null;
}
