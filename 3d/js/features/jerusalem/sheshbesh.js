// features/jerusalem/sheshbesh.js — 🎲 SHESH-BESH WITH ZVIKA (ci/jlm3 landing 3): a real little race game, played through the
// dialog's choices with a board strip over the scene while it lasts. Backgammon cut down to a café table:
//   • a track of 18 points; three checkers each — hers 🔴 run 1 → 18 and off the end, Zvika's ⚫ run 18 → 1 and off his
//   • two dice a turn, one checker moves by each (doubles: four moves); she picks which checker moves by which die
//   • a point with TWO or more of the other side's checkers is a wall (can't land); ONE alone is a blot — land on it and it
//     goes back to its start; the starts + home can't be hit
//   • first to bring all three off wins. Only one way to move → it moves by itself (no empty questions).
// Pure rules (newGame / moves / apply / aiPick / sim) + play(io) that talks through io (do.js passes the dialog).
import { css } from "../../core/ctx.js";
import { ZVIKA } from "./dolines.js";

export const SB = { N: 18, CH: 3, OFF_ME: 19, OFF_HIM: 0 };

export function newGame() { return { me: [0, 0, 0], him: [SB.N + 1, SB.N + 1, SB.N + 1], turn: 0, hits: { me: 0, him: 0 }, log: [] }; }
const count = (arr, p) => arr.reduce((n, x) => n + (x === p ? 1 : 0), 0);
export const won = G => (G.me.every(x => x >= SB.OFF_ME) ? "me" : G.him.every(x => x <= SB.OFF_HIM) ? "him" : null);

/** Legal moves for `side` ("me" | "him") with die d → [{ from, to, hit, off }] (one per distinct starting point). */
export function moves(G, side, d) {
    const own = side === "me" ? G.me : G.him, opp = side === "me" ? G.him : G.me, dir = side === "me" ? 1 : -1, out = [], seen = new Set();
    for (const p of own) {
        if (seen.has(p)) continue; seen.add(p);
        if (side === "me" ? p >= SB.OFF_ME : p <= SB.OFF_HIM) continue;
        const t = p + dir * d, off = side === "me" ? t >= SB.OFF_ME : t <= SB.OFF_HIM;
        if (off) { out.push({ from: p, to: side === "me" ? SB.OFF_ME : SB.OFF_HIM, hit: false, off: true, d }); continue; }
        const n = count(opp, t);
        if (n >= 2) continue;
        out.push({ from: p, to: t, hit: n === 1, off: false, d });
    }
    return out;
}
/** Move one checker. → the move (with .hit). */
export function apply(G, side, m) {
    const own = side === "me" ? G.me : G.him, opp = side === "me" ? G.him : G.me;
    const i = own.indexOf(m.from);
    if (i < 0) return null;
    own[i] = m.to;
    if (m.hit) { const j = opp.indexOf(m.to); if (j >= 0) { opp[j] = side === "me" ? SB.N + 1 : 0; G.hits[side]++; } }
    G.log.push((side === "me" ? "🔴" : "⚫") + m.from + "→" + m.to + (m.hit ? "×" : ""));
    return m;
}
/** Zvika's pick among moves (greedy, but a real player's taste: hit > bring one home > make a wall > run the back one). */
export function aiPick(G, list) {
    let best = null, bs = -1e9;
    for (const m of list) {
        let s = 0;
        if (m.hit) s += 10;
        if (m.off) s += 8;
        if (!m.off && count(G.him, m.to) === 1) s += 4;                                      // (two together: a wall)
        if (!m.off && count(G.him, m.to) === 0) {                                             // (alone: can she reach it?)
            const threat = G.me.some(p => p < m.to && m.to - p <= 6 && p < SB.OFF_ME);
            if (threat) s -= 3;
        }
        if (count(G.him, m.from) === 2) s -= 2;                                               // (breaking his own wall)
        s += (m.from - m.to) * 0.1 + m.from * 0.05;                                           // (run the back checker)
        if (s > bs) { bs = s; best = m; }
    }
    return best;
}
export const roll = (R = Math.random) => [1 + Math.floor(R() * 6), 1 + Math.floor(R() * 6)];
const diceOf = d => (d[0] === d[1] ? [d[0], d[0], d[0], d[0]] : [Math.max(d[0], d[1]), Math.min(d[0], d[1])]);

/** One whole turn for Zvika with dice d → the moves he made. */
export function aiTurn(G, d) {
    const left = diceOf(d), made = [];
    while (left.length) {
        let all = [];
        for (const v of new Set(left)) all = all.concat(moves(G, "him", v));
        if (!all.length) break;
        const m = aiPick(G, all);
        apply(G, "him", m); made.push(m);
        left.splice(left.indexOf(m.d), 1);
        if (won(G)) break;
    }
    return made;
}
/** A whole game, both sides played by the AI (tests: it ends, nobody's checker is ever lost). */
export function sim(R = Math.random, cap = 400) {
    const G = newGame();
    let side = "me", t = 0;
    for (; t < cap && !won(G); t++) {
        const left = diceOf(roll(R));
        if (side === "him") aiTurn(G, left.length === 4 ? [left[0], left[0]] : left);
        else while (left.length) {
            let all = []; for (const v of new Set(left)) all = all.concat(moves(G, "me", v));
            if (!all.length) break;
            // (mirror the AI for her: flip to his frame)
            const m = all.find(x => x.hit) || all.find(x => x.off) || all.sort((a, b) => a.from - b.from)[0];
            apply(G, "me", m); left.splice(left.indexOf(m.d), 1);
            if (won(G)) break;
        }
        side = side === "me" ? "him" : "me";
    }
    return { winner: won(G), turns: t, G, ok: G.me.length === 3 && G.him.length === 3 };
}

// ── the board strip (over the scene while a game is on: the game's own board, not a pop-up) ──
css("jlm-sb", `
#jlmSB { position: fixed; left: 50%; top: max(64px, calc(env(safe-area-inset-top) + 56px)); transform: translateX(-50%); z-index: 39;
  background: rgba(62,39,35,.9); border-radius: 14px; padding: 6px 8px; display: none; align-items: center; gap: 4px; pointer-events: none;
  box-shadow: 0 4px 0 rgba(0,0,0,.25); font: 700 12px var(--font); color: #FFE0B2; }
#jlmSB.on { display: flex; }
#jlmSB .pt { width: 17px; height: 40px; border-radius: 4px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 1px;
  background: #A1887F; position: relative; }
#jlmSB .pt:nth-child(odd) { background: #D7CCC8; }
#jlmSB .pt.last { box-shadow: 0 0 0 2px #FFEB3B; }
#jlmSB .pt i { width: 13px; height: 13px; border-radius: 50%; display: block; font-style: normal; font-size: 9px; line-height: 13px; text-align: center; color: #fff; }
#jlmSB .pt i.me { background: #D32F2F; } #jlmSB .pt i.him { background: #212121; }
#jlmSB .end { min-width: 30px; text-align: center; line-height: 1.15; }
#jlmSB .dice { margin-left: 6px; font-size: 15px; color: #fff; }
@media (max-width: 480px) { #jlmSB .pt { width: 14px; height: 34px; } #jlmSB .pt i { width: 11px; height: 11px; line-height: 11px; } #jlmSB { gap: 2px; padding: 5px; } }
`);
let el = null;
export function board(G, opts = {}) {
    if (!G) { if (el) el.classList.remove("on"); return; }
    if (!el) { el = document.createElement("div"); el.id = "jlmSB"; document.body.appendChild(el); }
    const pts = [];
    for (let p = 1; p <= SB.N; p++) {
        const m = count(G.me, p), h = count(G.him, p), last = opts.last && (opts.last.includes(p)) ? " last" : "";
        const chips = (m ? `<i class="me">${m > 1 ? m : ""}</i>` : "") + (h ? `<i class="him">${h > 1 ? h : ""}</i>` : "");
        pts.push(`<span class="pt${last}" title="${p}">${chips}</span>`);
    }
    const mStart = count(G.me, 0), mOff = count(G.me, SB.OFF_ME), hStart = count(G.him, SB.N + 1), hOff = count(G.him, 0);
    el.innerHTML = `<span class="end">🔴${mStart ? "×" + mStart : ""}<br><small>🏠${mOff}</small></span>${pts.join("")}<span class="end">⚫${hStart ? "×" + hStart : ""}<br><small>🏠${hOff}</small></span>${opts.dice ? `<span class="dice">🎲${opts.dice[0]}·${opts.dice[1]}</span>` : ""}`;
    el.classList.add("on");
}

const where = p => (p === 0 ? "the start" : p >= SB.OFF_ME ? "home" : "point " + p);
const optOf = m => `🔴 ${where(m.from)} → ${m.off ? "HOME 🏠" : "point " + m.to}<small>with the ${m.d}${m.hit ? " · HITS his checker!" : ""}</small>`;
const pick = a => a[Math.floor(Math.random() * a.length)];

/** Play one game through io { choose(text, options) → index (−1 = gone), say(text), alive() → bool, R? } → "me" | "him" | "quit". */
export async function play(io) {
    const G = newGame(), R = io.R || Math.random;
    io.G = G;
    let side = R() < 0.5 ? "me" : "him";
    await io.say(side === "me" ? "You first. Guests first. Then Zvika." : "I go first. Forty years, I always go first. Watch.");
    try {
        for (let turn = 0; turn < 200 && !won(G); turn++) {
            if (!io.alive()) return "quit";
            const d = roll(R);
            G.turn++;
            if (side === "him") {
                board(G, { dice: d });
                const made = aiTurn(G, d);
                board(G, { dice: d, last: made.map(m => m.to) });
                const hit = made.some(m => m.hit), off = made.some(m => m.off);
                const what = made.length ? made.map(m => `⚫ ${m.from > SB.N ? "start" : m.from} → ${m.off ? "home" : m.to}`).join(", ") : "nothing moves";
                await io.say(`${ZVIKA.roll(d)} — ${what}. ${hit ? pick(ZVIKA.hitYou) : off ? pick(ZVIKA.off).replace(/^One home/, ["", "One", "Two", "Three", "Four"][made.filter(m => m.off).length] + " home") : pick(ZVIKA.his)}`);
            } else {
                const left = diceOf(d);
                while (left.length && !won(G)) {
                    if (!io.alive()) return "quit";
                    let all = [];
                    for (const v of new Set(left)) all = all.concat(moves(G, "me", v));
                    board(G, { dice: d });
                    if (!all.length) { await io.say(ZVIKA.noMove(left.join(" or "))); break; }
                    let m = all[0];
                    if (all.length > 1) {
                        const i = await io.choose(ZVIKA.yourMove(d, left), [...all.map(optOf), "🏳️ Get up (Zvika wins this one)"]);
                        if (i < 0 || i >= all.length) return "quit";
                        m = all[i];
                    }
                    apply(G, "me", m);
                    left.splice(left.indexOf(m.d), 1);
                    board(G, { dice: d, last: [m.to] });
                    if (m.hit) await io.say(pick(ZVIKA.hit));
                    else if (all.length === 1) await io.say(`${ZVIKA.roll(d)} — only one way to go: 🔴 ${where(m.from)} → ${m.off ? "home" : m.to}.`);
                }
            }
            side = side === "me" ? "him" : "me";
        }
        return won(G) || "quit";
    } finally { board(null); }
}
