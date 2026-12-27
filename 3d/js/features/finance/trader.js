// features/finance/trader.js — 📣 THE FLOOR (landing 2): a shift is three orders called down the phone by Hershel at the
// desk ("buy 300 ASFALT under 16.90"); she reads THE TAPE on the sheet (the ticker, the price ticking, the limit line) and
// SHOUTS (✋ / a tap on the big button) when the price is on the right side of the limit — the further inside, the better.
// Early / over the limit = bad; never = missed. The tape is the REAL quote (ctx.stocks.quote, read guarded; the fallback
// listing without it) with a shift's own seeded wiggle around it — it never runs ahead of the real tape, so the floor tells
// her nothing about tomorrow. The closing bell ends the shift. Careers pays (INDOOR.trader).
import { ctx, css, emit } from "../../core/ctx.js";
import { ui } from "../../core/uisfx.js";
import { tone } from "../interiors/fx.js";
import { S as CS, K as CK, endShift, pushResult, INDOOR } from "../careers/engine.js";
import { ORDERS, TAPE, FALLBACK, L2 } from "./data.js";
import * as R from "./rules.js";
import { offer } from "./crook.js";
import { L5 } from "./data.js";
import { seatHer, standHer, sheet, hideSheet, paper, stamp, act } from "./stage.js";

export const TR = { force: {}, stats: { orders: 0, well: 0, okay: 0, bad: 0, miss: 0 }, cur: null, log: [] };

/** The listing she trades: ctx.stocks' tickers (guarded) or the fallback. → [{ t, short, mark, price }] */
export function listing() {
    try {
        const S = ctx.stocks;
        if (S && S.tickers) return S.tickers().map(x => { const q = S.quote(x.t); return { t: x.t, co: x.co, short: x.short, mark: x.mark, price: q ? q.price : 0 }; }).filter(x => x.price > 0);
    } catch (e) { /* */ }
    return FALLBACK.map(x => ({ t: x.t, co: x.co, short: x.short, mark: x.mark, price: x.p }));
}

function drawTape(o) {
    return (g, w, h) => {
        paper(g, w, h, `THE TAPE · ${o.t}`, "#0D47A1");
        g.fillStyle = "#0B1F14"; g.fillRect(12, 56, w - 24, 150);
        // the limit line + the band she wants
        const lo = o.base * (1 - TAPE.swing * 1.15), hi = o.base * (1 + TAPE.swing * 1.15), Y = p => 196 - (p - lo) / (hi - lo) * 130;
        g.fillStyle = o.side === "buy" ? "rgba(105,240,174,.18)" : "rgba(105,240,174,.18)";
        if (o.side === "buy") g.fillRect(12, Y(o.limit), w - 24, 196 - Y(o.limit) + 10); else g.fillRect(12, 56, w - 24, Y(o.limit) - 56);
        g.strokeStyle = "#FFD54F"; g.setLineDash([6, 4]); g.lineWidth = 2; g.beginPath(); g.moveTo(12, Y(o.limit)); g.lineTo(w - 12, Y(o.limit)); g.stroke(); g.setLineDash([]);
        g.fillStyle = "#FFD54F"; g.font = "800 11px Fredoka, Arial, sans-serif"; g.textAlign = "left"; g.fillText(`${o.side === "buy" ? "UNDER" : "OVER"} ${o.limit.toFixed(2)}`, 18, Y(o.limit) - 5);
        // the trace so far
        g.strokeStyle = "#69F0AE"; g.lineWidth = 3; g.beginPath();
        const n = Math.max(1, TAPE.ticks - 1);
        o.trace.forEach((p, i) => { const x = 16 + i / n * (w - 32), y = Y(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
        g.stroke();
        // the price, big
        const p = o.trace[o.trace.length - 1] || o.base, good = R.shoutQ(o.side, o.limit, p, o.base) !== "bad";
        g.fillStyle = good ? "#2E7D32" : "#C62828"; g.font = "900 40px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(p.toFixed(2), w / 2, 240);
        g.fillStyle = "#37474F"; g.font = "800 15px Fredoka, Arial, sans-serif";
        g.fillText(`${o.side === "buy" ? "BUY" : "SELL"} ${o.n} ${o.mark || ""} ${o.t}`, w / 2, 278);
        g.fillStyle = "#9E9E9E"; g.font = "700 9px Fredoka, Arial, sans-serif"; g.fillText("PLAY MONEY · A PRACTICE TAPE · NOT ADVICE", w / 2, h - 12);
        if (o.q) stamp(g, o.q === "well" ? "FILLED!" : o.q === "okay" ? "FILLED" : o.q === "miss" ? "MISSED" : "OY.", w / 2 + 16, 150, o.q === "well" ? "#2E7D32" : o.q === "okay" ? "#5D4037" : "#C62828");
    };
}

css("finShout", `
#finShout { position: fixed; left: 50%; bottom: calc(14% + env(safe-area-inset-bottom)); transform: translateX(-50%) scale(.8); z-index: 30; opacity: 0;
  transition: opacity .2s ease, transform .2s ease; pointer-events: none; touch-action: none; border: 0; border-radius: 999px; padding: 16px 30px;
  background: #D84315; color: #fff; font: 900 22px Fredoka, Arial, sans-serif; letter-spacing: .04em; box-shadow: 0 6px 0 #8D2A0B, 0 10px 18px rgba(0,0,0,.3); }
#finShout.on { opacity: 1; transform: translateX(-50%) scale(1); pointer-events: auto; }      /* (only while it's there: unseen, it went on eating taps in the middle of the screen after the shift) */
body:has(#finShout.on) #stickZone { visibility: hidden; }
#finShout.hit { background: #2E7D32; box-shadow: 0 6px 0 #1B5E20; }
`);
function shoutEl() {
    let el = document.getElementById("finShout");
    if (!el) { el = document.createElement("button"); el.id = "finShout"; el.textContent = "📣 SHOUT!"; document.body.appendChild(el); el.addEventListener("pointerdown", e => { e.preventDefault(); if (TR.cur) TR.cur.tap = true; }); }
    return el;
}

/** One order on the tape → "well" | "okay" | "bad" | "miss". */
export function runOrder(rt, o) {
    const el = shoutEl();
    o.trace = [o.base]; o.k = 0; o.t0 = 0; o.tap = false; o.q = "";
    TR.cur = o;
    sheet(drawTape(o));
    requestAnimationFrame(() => el.classList.add("on"));
    const f = TR.force.shout;
    return rt.runMode({
        update(rt2, dt, P) {
            if (o.q) { o.wait -= dt; return o.wait <= 0; }
            o.t0 += dt;
            let press = !!((P && P.interact) || o.tap); o.tap = false;
            if (f) { const cur = o.trace[o.trace.length - 1]; press = f === "miss" ? false : R.shoutQ(o.side, o.limit, cur, o.base) === f; }
            if (o.t0 >= TAPE.tick && !press) {
                o.t0 = 0; o.k++;
                if (o.k >= TAPE.ticks) { o.q = "miss"; o.wait = 0.6; sheet(drawTape(o)); return false; }
                o.trace.push(R.wiggle(o.base, o.seed, o.k));
                sheet(drawTape(o));
                try { tone(660 + (o.trace[o.trace.length - 1] - o.base) / o.base * 8000, 0.03, "square", 0.03); } catch (e) { /* */ }
                return false;
            }
            if (!press) return false;
            const p = o.trace[o.trace.length - 1];
            o.q = R.shoutQ(o.side, o.limit, p, o.base); o.at = p; o.wait = 0.7;
            el.classList.toggle("hit", o.q !== "bad");
            try { ui(o.q === "bad" ? "nope" : "reward"); } catch (e) { /* */ }
            act(rt2.lulu, "point");
            sheet(drawTape(o));
            return false;
        },
        stop() { el.classList.remove("on", "hit"); },
    }).then(() => o.q || "miss");
}

const pick = (arr, r) => arr[Math.floor(r * arr.length) % arr.length];

/** THE SHIFT: three orders (the calls), the closing bell. `o.S` = the desk's spot map. */
INDOOR.trader = async function traderShift(rt, r, o) {
    const sh = CS().shift;
    if (!sh || sh.role !== "trader") return;
    const S = o.S, rk = (CS().roles.trader || { rank: 1 }).rank;
    const D = Object.assign({}, o, { emoji: "📞", color: "#0D47A1", person: null });
    rt.lock = true; CK.indoor = true;
    seatHer(rt, S.her);
    const list = listing();
    try {
        while (sh.i < sh.calls.length && !rt.disposed && CS().shift === sh) {
            const c = sh.calls[sh.i], def = ORDERS.find(x => x.id === c.id) || ORDERS[0];
            const R0 = R.rng((c.pick ^ 0x2545f491) >>> 0), tk = list[Math.floor(R0() * list.length)] || FALLBACK[0];
            const base = tk.price || 10;
            // (the limit sits a little inside the price; the desk never calls an order the tape can't fill — tries seeds until it can)
            let seed = (c.pick * 2654435761) >>> 0, limit = Math.round(base * (1 + def.lim) * 100) / 100;
            for (let k = 0; k < 12 && R.fillable(def.side, limit, base, seed, TAPE.ticks) < 2; k++) seed = (seed * 1664525 + 1013904223) >>> 0;
            const ord = { t: tk.t, mark: tk.mark, side: def.side, n: def.n, base, limit, seed };
            if (!sh.pumped && sh.i === 0) { sh.pumped = 1; await offer(rt, "pump", "Hershel's cousin (line two)", L5.pumpAsk(tk.t), L5.pumpOpts, D); if (rt.disposed || CS().shift !== sh) break; }
            if (!TR.force.shout) await rt.say(def.who, def.say(tk.t, def.n, limit.toFixed(2)), D);
            if (rt.disposed) break;
            const q0 = await runOrder(rt, ord);
            if (rt.disposed) break;
            const q = q0 === "miss" ? "bad" : q0;
            TR.stats.orders++; TR.stats[q0]++;
            TR.log.push({ t: tk.t, side: def.side, q: q0 }); if (TR.log.length > 30) TR.log.shift();
            emit("finance:order", { t: tk.t, side: def.side, n: def.n, q: q0, price: ord.at || 0 });
            const L = q0 === "well" ? L2.shoutWell : q0 === "okay" ? L2.shoutOkay : q0 === "bad" ? L2.shoutBad : L2.missed;
            if (!TR.force.shout) await rt.say(def.who, pick(L, R0()), D);
            hideSheet();
            pushResult(q);
        }
        if (!rt.disposed && CS().shift === sh && sh.back && !TR.force.shout) { try { tone(1046, 0.5, "triangle", 0.12); } catch (e) { /* */ } await rt.say("🔔 The floor", L2.closingBell, { emoji: "🔔", color: "#0D47A1" }); }
    } catch (e) { console.error("[finance] trader shift", e); }
    finally {
        TR.cur = null; hideSheet();
        rt.lock = false; CK.indoor = false;
        standHer(rt);
        const s2 = CS().shift;
        if (s2 && s2.role === "trader") endShift(s2.back ? "done" : "walked");
    }
};
export const traderDebug = { TR };
