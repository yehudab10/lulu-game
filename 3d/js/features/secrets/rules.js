// features/secrets/rules.js — 🔦 the RULES, pure (no DOM, no ctx): Node runs them (scripts/tests3d/secretsrules.js).
// Which door holds a find this month, whether it's a thread, where a trail's next step is, what a choice changes in her
// save, the weekly cap on cuts. Everything here is a function of strings + her save, so two friends get the same answer
// for the same door in the same month (golden rule 11: seeded, zero messages).
import { TUNE, FINDS, FIND_IDS, TRAILS, TRAIL_IDS, CHOICES } from "./data.js";

/** FNV-1a → 0..1 (the same on every machine). */
export function h01(key, k = 0) {
    let h = 2166136261;
    const s = k ? key + "#" + k : key;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
}
const pad = n => (n < 10 ? "0" : "") + n;
/** "2026-12" — the calendar month a find is seeded by (the world clock's date online). */
export const monthKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
/** "2026-12-20" — a REAL day. */
export const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** The real week (from Sunday): "w2026-12-20". */
export function weekKey(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay()); return "w" + dayKey(x); }
/** Whole days between two day keys (b − a). */
export function daysBetween(a, b) {
    const p = k => { const [y, m, dd] = k.split("-").map(Number); return Date.UTC(y, m - 1, dd); };
    return Math.round((p(b) - p(a)) / 86400000);
}

/** A blank save. */
export const blank = () => ({ v: 1, seen: {}, notes: [], cut: { week: "", coins: 0 }, trails: {}, prizes: {}, raids: [], tips: [], lastRaid: "" });
/** A save off disk made safe (missing fields, wrong types). */
export function sane(S) {
    const B = blank();
    if (!S || typeof S !== "object") return B;
    const o = Object.assign(B, S);
    for (const k of ["seen", "trails", "prizes"]) if (!o[k] || typeof o[k] !== "object" || Array.isArray(o[k])) o[k] = {};
    for (const k of ["notes", "raids", "tips"]) if (!Array.isArray(o[k])) o[k] = [];
    if (!o.cut || typeof o.cut !== "object") o.cut = { week: "", coins: 0 };
    o.cut.coins = Math.max(0, +o.cut.coins || 0);
    if (o.notes.length > TUNE.notesMax) o.notes = o.notes.slice(-TUNE.notesMax);
    return o;
}

/**
 * What door `id` (a stable "town:lx:lz") of house type `type` holds in `month`: null, or
 *   { kind, thread: trailId | null, key: "id@month" }.
 * The kind is picked WITHOUT looking at the 18+ switch (so the same houses hold finds for everyone); a lab the player
 * can't see is simply not there for her (`opts.adult` false → null). `opts.skip(id)` → true: not a family's door.
 */
export function findAt(id, type, month, opts = {}) {
    if (!id || !type || !month) return null;
    if (opts.skip && opts.skip(id)) return null;
    const key = `${id}@${month}`;
    if (h01("find:" + key) >= (opts.rate != null ? opts.rate : TUNE.rate)) return null;
    const fits = FIND_IDS.filter(k => FINDS[k].types.includes(type));
    if (!fits.length) return null;
    const kind = opts.kind || fits[Math.floor(h01("kind:" + key) * fits.length)];
    if (FINDS[kind].adult && !opts.adult) return null;
    const trails = TRAIL_IDS.filter(t => TRAILS[t].from.includes(kind));
    const thread = trails.length && h01("thread:" + key) < TUNE.thread ? trails[Math.floor(h01("trail:" + key) * trails.length)] : null;
    return { kind, thread, key };
}

/** Pick one of `list` (sorted by id so every machine agrees) for step `k` of trail `t` that began at `startKey`. */
export function pickFor(t, startKey, k, list, avoid = []) {
    const L = list.filter(x => x && !avoid.includes(x.id)).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    if (!L.length) return null;
    return L[Math.floor(h01(`step:${t}:${startKey}:${k}`) * L.length)];
}
/** Storage unit / cargo bay number for a step (seeded) — 1..n. */
export const unitFor = (t, startKey, k, n) => 1 + Math.floor(h01(`unit:${t}:${startKey}:${k}`) * n);

// ── her record ───────────────────────────────────────────────────────────
/** She SAW find `f` (from findAt) in door `id`: the record (made once; a second look changes nothing but `sneaked`). */
export function see(S, id, f, o = {}) {
    let r = S.seen[f.key];
    const fresh = !r;
    if (!r) r = S.seen[f.key] = { id, kind: f.kind, thread: f.thread || null, day: o.day || "", sneaked: !!o.sneaked, town: o.town || "", fam: o.fam || "",
        choice: null, told: false, favour: 0, cuts: 0, risk: 0, reported: false, raidDay: "", raided: false, tipped: false, da: false, family: false };
    if (!fresh && o.sneaked === false) r.sneaked = false;           // (seen again as a guest: now she saw it fair and square)
    if (fresh) note(S, { at: f.key, kind: f.kind, text: FINDS[f.kind].note, fam: o.fam || "", day: o.day || "" });
    if (fresh && f.thread && !S.trails[f.thread]) {
        S.trails[f.thread] = { start: f.key, door: id, town: o.town || "", step: 1, day: o.day || "", warned: false, done: false, big: null };
        // (her notes say what it points to, in her words — never a pin)
        const st0 = TRAILS[f.thread].steps[0];
        if (st0 && st0.next) note(S, { at: `trail:${f.thread}:0`, kind: "trail", trail: f.thread, text: st0.next, day: o.day || "" });
    }
    return { rec: r, fresh };
}
/** A row in her 📱 notes (newest last; capped). */
export function note(S, row) { S.notes.push(row); if (S.notes.length > TUNE.notesMax) S.notes.splice(0, S.notes.length - TUNE.notesMax); return row; }

/** Which choices she has for a record now (in this order). `ctx` facts: { door (at their door), mafia, da (a DA-side
 *  lawyer), adult, raidToday }. Never a choice that's already been made where it can only happen once. */
// (golden rule 14: nothing here is hidden by a rule she can't see — what stops her is a person, a price or what follows.
//  A choice leaves the list only when it has HAPPENED: she told them, she reported it, the house was raided.)
export function choicesFor(r, c = {}) {
    if (!r || r.raided) return [];
    const out = [];
    if (c.door && !r.told) out.push("tell");
    if (!r.reported && !r.da) out.push("report");
    if (!r.tipped) out.push("reporter");
    if (!r.reported && !r.da) out.push("da");
    if (!r.family) out.push("family");
    if (c.door && r.told && !r.reported && (!FINDS[r.kind].adult || c.adult)) out.push("cut");
    if (c.inside && FINDS[r.kind].stash && !r.robbed) out.push("rob");
    out.push("nothing");
    return out.filter(k => CHOICES[k]);
}

/** Tell them she knows: once a household; the favour waits until she needs it. */
export function tell(S, key) { const r = S.seen[key]; if (!r || r.told) return false; r.told = true; r.favour = 1; r.choice = "tell"; return true; }
/** Use a household's favour (a chase in that town): → the record | null. Once, ever. */
export function useFavour(S, town) {
    const r = Object.values(S.seen).find(x => x.favour === 1 && x.town === town && !x.raided);
    if (!r) return null;
    r.favour = 2;
    return r;
}
/** Report it (or the DA's office): the raid is set for the next played day; ≤ 1 raid a played day. */
export function report(S, key, day, via = "precinct") {
    const r = S.seen[key];
    if (!r || r.reported || r.raided) return null;
    r.reported = true; r.choice = via === "da" ? "da" : "report"; if (via === "da") r.da = true;
    r.raidDay = day;
    return r;
}
/** Is a raid due on `day` (a played day after the report)? → the record keys, oldest first; one a day. */
export function raidsDue(S, day) {
    if (S.lastRaid === day) return [];
    return Object.entries(S.seen).filter(([, r]) => r.reported && !r.raided && r.raidDay && daysBetween(r.raidDay, day) >= TUNE.raidDays).map(([k]) => k).slice(0, 1);
}
export function raided(S, key, day) { const r = S.seen[key]; if (!r) return null; r.raided = true; S.lastRaid = day; S.raids.push({ key, day }); return r; }

/** The cut: → coins she gets now (0 = the week's cap is met). Each cut raises that find's risk; at riskMax the record is
 *  marked `exposed` (the next raid on it carries her name). */
export function cut(S, key, d) {
    const r = S.seen[key];
    if (!r || !r.told || r.raided) return { coins: 0, why: "no" };
    const wk = weekKey(d);
    if (S.cut.week !== wk) S.cut = { week: wk, coins: 0 };
    if (r.cutWeek === wk) return { coins: 0, why: "week" };          // (the keeper: "that's all there is this week")
    const left = TUNE.cutWeek - S.cut.coins;
    if (left <= 0) return { coins: 0, why: "cap" };                  // (business is slow everywhere she's in on)
    const [a, b] = TUNE.cut;
    const n = Math.min(left, a + Math.floor(h01(`cut:${key}:${wk}`) * (b - a + 1)));
    S.cut.coins += n; r.cuts++; r.risk++; r.cutWeek = wk; r.choice = "cut"; r.took = (r.took | 0) + n;
    // the gamble: her name on an envelope — the chance grows with every cut from this household (seeded: no re-roll)
    const p = TUNE.catch[Math.min(r.cuts - 1, TUNE.catch.length - 1)];
    if (!r.exposed && h01(`catch:${key}:${wk}`) < p) r.exposed = true;
    return { coins: n, why: "ok", risk: r.risk, exposed: !!r.exposed };
}
/** What the court takes back when the raid carries her name (clawX × what she took from that household). */
export const clawback = r => (r && r.exposed ? Math.round((r.took | 0) * TUNE.clawX) : 0);
/** She helps herself to the stash (inside, after the reveal): → { coins, seen } — once per find; the ring remembers. */
export function rob(S, key, o = {}) {
    const r = S.seen[key];
    if (!r || r.robbed || r.raided || !FINDS[r.kind].stash) return { coins: 0 };
    const [a, b] = TUNE.rob;
    const n = a + Math.floor(h01(`rob:${key}`) * (b - a + 1));
    r.robbed = true; r.ringKnows = true; r.choice = r.choice || "rob";
    return { coins: n, seen: !!o.seen };
}

// ── trails ───────────────────────────────────────────────────────────────
/** Can she find step `k` of trail record `T` on real day `day`? → "ok" | "wait" | "done" | "no". */
export function stepOpen(T, k, day) {
    if (!T || T.done) return "done";
    if (k !== T.step) return "no";
    const need = TUNE.stepWait + (T.warned ? TUNE.warnWait : 0);
    if (T.day && daysBetween(T.day, day) < need) return "wait";
    return "ok";
}
/** She found step k: → the trail moves on (or `big: true` at the last). */
export function stepDone(S, t, k, day, o = {}) {
    const T = S.trails[t], def = TRAILS[t];
    if (!T || stepOpen(T, k, day) !== "ok") return null;
    T.step = k + 1; T.day = day; T.warned = !!o.seen;
    const st = def.steps[k];
    if (st.next) note(S, { at: `trail:${t}:${k}`, kind: "trail", trail: t, text: st.next, day });
    if (st.big) T.bigFound = true;
    return { step: st, big: !!st.big };
}
/** The big choice at a trail's end — once per trail; the prize once per trail. → { prize, coins } | null */
export function bigChoice(S, t, choice) {
    const T = S.trails[t], def = TRAILS[t];
    if (!T || !T.bigFound || T.done) return null;
    T.done = true; T.big = choice;
    const prize = def.big.prize;
    const first = !S.prizes[prize.id];
    S.prizes[prize.id] = true;
    note(S, { at: `big:${t}`, kind: "big", trail: t, text: def.big.line });
    return { prize: first ? prize : null, coins: choice === "cut" ? TUNE.bigCut : 0 };
}
/** Something she did alerted the next link (seen at a step; told the household of the start). */
export function warn(S, t) { const T = S.trails[t]; if (T && !T.done) T.warned = true; return !!T; }
/** She was SEEN at step k (a guard's light found her): this place shuts for today, and the next link hears of it. */
export function spotted(S, t, day) { const T = S.trails[t]; if (!T || T.done) return false; T.day = day; T.warned = true; return true; }
