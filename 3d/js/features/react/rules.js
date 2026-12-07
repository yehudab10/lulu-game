// features/react/rules.js — the pure rules (no ctx, no DOM: the `reactrules` test imports this file on its own).
//   level(fact, scope, counters, deeds, cast) → 0–3        WHO SHE IS
//   view(base) → F (what a situation's `when` reads)
//   eligible(rows, env) / pick(rows, env)                  THE PICKER (≤ 1 at a time, cooldowns, channels)
//   apply(state, row, choice, outcome, day)                 a choice's branch → flags, ends, kills
//   explore(rows, chain) → the ends reachable              (the test: every chain can reach each of its ends)
import { FACTS, SOURCES, TUNE, GROUPS } from "./data.js";

const groupOf = (scope, cast) => (GROUPS[scope] ? scope : cast && cast[scope] ? cast[scope].group : null);

/** Points for `fact` in `scope` ("*" everyone · a group id · a person id). */
export function points(fact, scope, counters, deeds, cast) {
    let p = 0;
    const g = scope === "*" ? null : groupOf(scope, cast) || "street";
    for (const [k, per, tag] of SOURCES[fact] || []) {
        const v = (counters && counters[k]) || 0;
        if (!v) continue;
        p += v * per * (scope === "*" || tag === "*" || tag === g ? 1 : 0.5);
    }
    const isPerson = scope !== "*" && !GROUPS[scope];
    for (const d of deeds || []) {
        const m = d.m && d.m[fact];
        if (!m) continue;
        const w = d.w || [];
        let knows;
        if (scope === "*") knows = true;
        else if (isPerson) knows = w.includes(scope);
        else knows = d.g === scope || w.some(id => cast && cast[id] && cast[id].group === scope);
        if (knows) p += m * (d.x || 3);          // (a deed's mark is worth 3 points: two good deeds make a level 2)
    }
    return Math.max(0, p);
}
export function toLevel(p) { const L = TUNE.levels; return p >= L[2] ? 3 : p >= L[1] ? 2 : p >= L[0] ? 1 : 0; }
export function level(fact, scope, counters, deeds, cast) { return toLevel(points(fact, scope || "*", counters, deeds, cast)); }
/** All five facts for a scope → { generous: 0–3, … }. */
export function facts(scope, counters, deeds, cast) { const o = {}; for (const f of FACTS) o[f] = level(f, scope, counters, deeds, cast); return o; }
/** The strongest fact at level ≥ isAt (ties: FACTS order) → id | "". */
export function strongest(lv) { let best = "", b = TUNE.isAt - 1; for (const f of FACTS) if (lv[f] > b) { b = lv[f]; best = f; } return best; }

/** The view a situation's `when` / a choice's `needs` reads. base: { lv(fact, scope), state, rung, wanted, coins, town,
 *  home, day, adult, power, plaques, S: { chose, flags } }. */
export function view(base) {
    const S = base.S || { chose: {}, flags: {} };
    const F = Object.assign({}, base);
    F.is = (fact, scope) => (base.lv(fact, scope) | 0) >= TUNE.isAt;
    F.chose = id => (S.chose[id] ? S.chose[id].c : null);
    F.out = id => (S.chose[id] ? S.chose[id].o || "" : null);
    F.since = id => (S.chose[id] ? (base.day | 0) - (S.chose[id].d | 0) : -1);          // (-1: never — a consequence needs its first beat)
    F.flag = k => (S.flags ? S.flags[k] : undefined);
    F.drinking = () => base.state === "tipsy" || base.state === "drunk";
    return F;
}

/** Can a choice be offered (its `needs`)? needs: { state: [...], fact: [fact, scope?], notFact, coins, rung, not: [states] } */
export function meets(needs, F) {
    if (!needs) return true;
    if (needs.state && !needs.state.includes(F.state)) return false;
    if (needs.not && needs.not.includes(F.state)) return false;
    if (needs.fact && !F.is(needs.fact[0], needs.fact[1])) return false;
    if (needs.coins && (F.coins | 0) < needs.coins) return false;
    if (needs.rung && (F.rung | 0) < needs.rung) return false;
    if (typeof needs.fn === "function" && !needs.fn(F)) return false;
    return true;
}

/** The channel a row arrives through: "street" (a passer-by, on foot in a town) · "room:<id>" · "text" (📱). */
export const channelOf = row => row.where || "street";

/** The rows that could arrive now. env: { F, now (ms), S: { seen, done }, chan: { street, room, text }, adult, town } */
export function eligible(rows, env) {
    const out = [];
    for (const r of rows) {
        if (r.adult && !env.adult) continue;
        if (env.S.done && env.S.done[r.id]) continue;
        const seen = env.S.seen && env.S.seen[r.id];
        if (seen && env.now - seen < (r.cooldown || TUNE.cooldown) * 60000) continue;
        const ch = channelOf(r);
        if (ch === "street" ? !env.chan.street : ch === "text" ? !env.chan.text : ch !== "room:" + env.chan.room) continue;
        if (r.town && env.town !== r.town) continue;
        let ok = false;
        try { ok = !!r.when(env.F); } catch (e) { ok = false; }
        // (never two in a row from the same person — the coordinator: a living town, not a nag)
        if (ok && env.notWho) { let w = ""; try { w = val(r.who, env.F); } catch (e) { w = ""; } if (w === env.notWho) ok = false; }
        if (ok) out.push(r);
    }
    return out;
}
/** THE PICK: the heaviest eligible row; ties → the one offered least recently. Deterministic. → row | null */
export function pick(rows, env) {
    const L = eligible(rows, env);
    if (!L.length) return null;
    L.sort((a, b) => (b.weight || 1) - (a.weight || 1) || ((env.S.seen && env.S.seen[a.id]) || 0) - ((env.S.seen && env.S.seen[b.id]) || 0));
    return L[0];
}

/** A choice's branch for an outcome ("ok" / "no" for a stance choice, "" otherwise). */
export const branchOf = (c, o) => (c.stance ? (o === "ok" ? c.ok : c.no) || {} : c);
/** A row's value that may be a function of F (who, hook, ask, a branch's say / end). */
export const val = (v, F) => (typeof v === "function" ? v(F) : v);
/** Apply a choice to a state { chose, flags, done, ends } (pure: returns the same object, changed). F: the view before
 *  the choice (a branch's `end` may read it). → the end reached ("" = none). */
export function apply(state, row, c, o, day, F) {
    const b = branchOf(c, o);
    const end = b.end ? val(b.end, F || view({ lv: () => 0, S: state, day })) : "";
    state.chose[row.id] = { c: c.key, o: o || "", d: day | 0 };
    if (b.flags) Object.assign(state.flags, b.flags);
    if (row.once !== false) state.done[row.id] = 1;
    for (const k of b.kill || []) state.done[k] = 1;
    if (end) state.ends[row.thread || row.chain] = end;
    return end;
}

/** The ends a chain can reach, as "thread:end" (every world of facts / states tried — what's reachable at all, not what's
 *  likely). */
export function explore(rows, chain, maxDepth = 8) {
    const mine = rows.filter(r => r.chain === chain);
    const reached = new Set();
    const worlds = [];
    for (const st of ["sober", "tipsy", "drunk"]) for (const is of [true, false]) worlds.push({ st, is });
    const start = { chose: {}, flags: {}, done: {}, ends: {}, day: 0 };
    let q = [start];
    const seen = new Set();
    for (let depth = 0; depth < maxDepth && q.length; depth++) {
        const next = [];
        for (const s of q) {
            for (const dd of [0, 1, 2, 3]) {
                const day = s.day + dd;
                for (const r of mine) {
                    if (s.done[r.id]) continue;
                    for (const w of worlds) {
                        const F = view({ lv: () => (w.is ? 3 : 0), state: w.st, rung: w.is ? 5 : 0, wanted: 0, coins: w.is ? 9999 : 0, town: r.town || "midwood", home: true, day, adult: true, power: w.is, plaques: w.is ? 1 : 0, S: s });
                        let ok = false;
                        try { ok = !!r.when(F); } catch (e) { ok = false; }
                        if (!ok) continue;
                        for (const c of r.choices || []) {
                            if (!meets(c.needs, F)) continue;
                            for (const o of c.stance ? ["ok", "no"] : [""]) {
                                const n = JSON.parse(JSON.stringify(s));
                                const end = apply(n, r, c, o, day, F);
                                n.day = day;
                                if (end) reached.add((r.thread || r.chain) + ":" + end);
                                const key = JSON.stringify([n.chose, n.flags, n.done, n.day]);
                                if (!seen.has(key)) { seen.add(key); next.push(n); }
                            }
                        }
                    }
                }
            }
        }
        q = next.slice(0, 4000);
    }
    return [...reached];
}
