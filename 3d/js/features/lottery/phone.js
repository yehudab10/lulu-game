// features/lottery/phone.js — 📱 💬 Messages › 🎟️ LOTTO TICKETS (a pinned row: the phone stays one 3 × 3 screen).
//   🌙 the Kvetch 5: when the next draw is (a countdown), the tickets she holds for it (her quick-pick numbers);
//      ▶ WATCH the last draw — Shimmy Glick and the ball machine: the five balls pop out one by one, then her tickets for
//      that night light up the numbers they matched. Watching shows; it never pays (a machine pays small wins, City
//      Hall the big ones) — so nothing here is a new way to get coins.
//   🪙 unscratched cards in her bag · 🏛️ big wins waiting for City Hall · the last few results.
// Only with the 18+ switch on and not in Dina's mode.
import { ctx, on, css } from "../../core/ctx.js";
import { NAME, GAMES, DRAW, TUNE, LINES } from "./data.js";
import { drawNumbers, matches } from "./odds.js";
import { lastDrawn, ticketDay, when, drawAt, until, drawn, nowMs } from "./clock.js";
import { S, waiting, bigWaiting, toCheck } from "./purse.js";
import { LAUNCH } from "./machine.js";

css("lottery-phone", `
.lt-ph .lt-box { display: block; background: #FFFFFF; color: #263238; border-radius: 14px; padding: 8px 10px; margin-bottom: 8px; box-shadow: 0 1px 3px rgba(0,0,0,.14); font-size: 13px; line-height: 1.35; }
.lt-ph h4 { margin: 0 0 4px; font-size: 14px; }
.lt-balls { display: flex; gap: 5px; justify-content: center; margin: 8px 0 4px; min-height: 40px; }
.lt-ball { width: 36px; height: 36px; flex: 0 0 36px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #FFFFFF, #FFF3C4 60%, #E0C068); color: #0D47A1;
  font: 800 16px/36px Fredoka, Arial, sans-serif; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,.35); }
.lt-ball.q { background: #ECEFF1; color: #90A4AE; box-shadow: none; }
.lt-ball.pop { animation: lt-pop .5s cubic-bezier(.3,1.6,.5,1); }
@keyframes lt-pop { 0% { transform: translateY(-30px) scale(.3); opacity: 0; } 100% { transform: none; opacity: 1; } }
.lt-host { text-align: center; font-size: 12px; font-style: italic; opacity: .85; min-height: 16px; }
.lt-tix { font: 700 13px/1.5 ui-monospace, monospace; }
.lt-tix span { display: inline-block; min-width: 24px; text-align: center; border-radius: 6px; }
.lt-tix span.m { background: #FFC107; color: #3E2723; }
.lt-ph .lp-fine { display: block; font-size: 11px; opacity: .7; }
.lt-ph .lt-watch { margin-top: 6px; }
`);

const fmt = n => Math.round(n).toLocaleString("en-US");
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
/** The watch in progress: { el, i (balls shown), timer, day } */
export const PV = { watch: null };

function ticketsFor(day) { return S.t.filter(x => x.k === "d" && x.day === day); }
function tixHtml(list, win) {
    if (!list.length) return `<div class="lp-fine">No tickets for this one.</div>`;
    return `<div class="lt-tix">${list.map(t => t.nums.map(n => `<span class="${win && win.includes(n) ? "m" : ""}">${n}</span>`).join(" ") +
        (win ? ` → ${t.win ? `<b>${fmt(t.win)}</b>${t.st === "new" ? " (check it at a machine)" : t.st === "big" ? " (🏛️ City Hall)" : " ✓"}` : "nothing"}` : "")).join("<br>")}</div>`;
}
function render(el) {
    stopWatch();
    const now = nowMs(), next = ticketDay(now), last = lastDrawn(now);
    let h = `<div class="lt-ph">`;
    if (LAUNCH.draw) {
        const mine = ticketsFor(next);
        h += `<div class="lt-box"><h4>${DRAW.emoji} ${DRAW.name} — ${when(next)}</h4><div class="lp-fine">in ${until(drawAt(next), now)} · five numbers of 1–${DRAW.of}, the same draw for everyone</div>
${mine.length ? `<div class="lp-fine" style="margin-top:4px">Your numbers:</div>${tixHtml(mine, null)}` : `<div class="lp-fine" style="margin-top:4px">No ticket yet — a quick pick is ${DRAW.price} at any lotto machine (the makolet, the gas station).</div>`}</div>`;
        const lastMine = ticketsFor(last);
        h += `<div class="lt-box"><h4>📺 Last draw · ${last.slice(5).replace("-", "/")}</h4><div class="lt-host"></div>
<div class="lt-balls">${[0, 1, 2, 3, 4].map(() => `<span class="lt-ball q">?</span>`).join("")}</div>
<div class="lt-mine" data-day="${last}"></div>
<button class="btn primary lt-watch" style="width:100%">▶ Watch the draw</button></div>`;
        if (lastMine.length) h += `<div class="lp-fine" style="text-align:center;margin:-4px 0 6px">You had ${lastMine.length} ticket${lastMine.length === 1 ? "" : "s"} in it.</div>`;
    }
    const bag = waiting(), big = bigWaiting();
    if (bag.length || big.n) {
        h += `<div class="lt-box">`;
        if (bag.length) h += `<div>🪙 <b>${bag.length}</b> unscratched card${bag.length === 1 ? "" : "s"} in your bag (${bag.map(t => GAMES[t.g].emoji).join("")}) — scratch at any lotto machine.</div>`;
        if (big.n) h += `<div>🏛️ <b>${fmt(big.sum)}</b> to claim at City Hall's Taxes window (the city keeps ${fmt(big.fee)}).</div>`;
        h += `</div>`;
    }
    const past = S.t.filter(x => x.st !== "new" && x.st !== "big").slice(-5).reverse();
    if (past.length) h += `<div class="lt-box"><h4>🧾 Lately</h4>${past.map(t => `<div class="lp-fine">${t.k === "d" ? DRAW.emoji + " " + DRAW.name : GAMES[t.g].emoji + " " + GAMES[t.g].name} · ${t.p} → ${t.win ? `<b>${fmt(t.win)}</b>` : "nothing"}</div>`).join("")}</div>`;
    h += `<div class="lp-fine" style="text-align:center">${NAME} · 18+ · every game keeps a cut — the lotto always wins.</div></div>`;
    el.innerHTML = h;
    const btn = el.querySelector(".lt-watch");
    if (btn) btn.addEventListener("click", () => watch(el, last));
}
/** ▶ the draw: a ball every 1.1 s, Shimmy's lines, then her tickets for that night. */
export function watch(el, day) {
    stopWatch();
    const win = drawNumbers(DRAW, day), balls = [...el.querySelectorAll(".lt-ball")], host = el.querySelector(".lt-host"), mine = el.querySelector(".lt-mine"), btn = el.querySelector(".lt-watch");
    if (!balls.length) return;
    balls.forEach(b => { b.className = "lt-ball q"; b.textContent = "?"; });
    if (btn) btn.style.display = "none";
    const W = PV.watch = { el, i: 0, timer: 0, day, win };
    host.textContent = `${DRAW.host}: "${LINES.hostLines[0]}"`;
    const next = () => {
        if (PV.watch !== W || !el.isConnected) return;
        if (W.i < balls.length) {
            const b = balls[W.i];
            b.className = "lt-ball pop"; b.textContent = String(win[W.i]);
            W.i++;
            if (W.i === 2) host.textContent = `${DRAW.host}: "${LINES.hostLines[1]}"`;
            W.timer = setTimeout(next, 1100);
            return;
        }
        host.textContent = `${DRAW.host}: "${LINES.hostLines[2]}"`;
        mine.innerHTML = tixHtml(ticketsFor(day), win);
        if (btn) { btn.style.display = ""; btn.textContent = "↺ Watch it again"; }
        PV.watch = null;
    };
    W.timer = setTimeout(next, 900);
}
function stopWatch() { if (PV.watch) { clearTimeout(PV.watch.timer); PV.watch = null; } }
on("phone:close", stopWatch);

const visible = () => !!ctx.adult && !dina() && (LAUNCH.draw || S.t.some(x => x.st === "new" || x.st === "big"));
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({ id: "lottery", order: 65, visible,
            row: () => {
                const bag = waiting().length, big = bigWaiting().n, next = ticketDay(), held = ticketsFor(next).length, chk = toCheck().length;      // (chk: the draw is over and she hasn't checked: without this the row, and with it "Watch the draw", was gone the night she had a ticket in it)
                const sub = big ? "🏛️ a big win to claim at City Hall" : bag ? `${bag} card${bag === 1 ? "" : "s"} to scratch` : chk ? `${chk} ticket${chk === 1 ? "" : "s"} to check` : held ? `${held} ticket${held === 1 ? "" : "s"} for ${when(next)}` : LAUNCH.draw ? `${DRAW.name} · ${when(next)}` : "scratch-offs";
                return { icon: "🎟️", color: "#0D47A1", title: LINES.pinTitle, sub, badge: big || bag || chk || 0 };
            },
            render });
    } catch (e) { console.warn("[lottery] phone", e); }
});
export const phoneDebug = { PV, render, watch, ticketsFor };
