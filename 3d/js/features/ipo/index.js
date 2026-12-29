// features/ipo/index.js — 🔔 GOING PUBLIC (roadmap 77 A = 74 C stage 2, ci/ipo; plan + the coin ledger
// 3d/docs/next/ci-ipo.md; ARCHITECTURE › Going public). A player's shop walks the road through people — Inspector Gittel's
// Window 3 at the Fairness Commission, the auditor at HER counter, Reb Feivel's prospectus, Kessler Brothers' roadshow and
// THE BELL at the Exchange — and then trades on the shared board at ONE price from the relay (server/stocks.mjs).
//   ctx.ipo = { on, rows(), road(), listing(), buy(t, n), sell(t, n), move(m, extra), collect(), poll(), debug }
// THE SWITCH: data.js › SWITCH (OFF until the coordinator deploys the relay's WORLD.stocks; `?ipo=1` for a page). With the
// relay off or unreachable everything here is quiet: no desk asks, no row shows. Nothing in Dina's mode; Gelt Street is in
// America (ctx.region). No new pop-ups: letters arrive in 📱 (ctx.phone.text), people say the rest.
import { ctx, emit, on, css } from "../../core/ctx.js";
import { store, saveNow, wallet } from "../../core/save.js";
import { SWITCH, IPO, LINES, WHO } from "./data.js";
import * as N from "./net.js";
import * as RO from "./road.js";
import * as P from "./rules.js";
import * as SR from "../stocks/rules.js";

css("ipo-phone", `
.ipo-ph .ipo-wrap { flex-wrap:wrap; }
.ipo-ph .ipo-wrap .btn { flex:1 1 30%; min-width:96px; }
.ipo-ph .sk-btns .btn { padding:6px 6px; font-size:12px; line-height:1.2; }
.ipo-ph .ipo-crook { background:#455A64; }
`);

const ID = "ipo";
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
const abroad = () => !!(ctx.region && ctx.region.abroad);
export const live = () => SWITCH.on && ctx.enabled(ID) && !dina() && !abroad();
const S = store(ID, { road: {}, listed: null, seen: { cases: [], letters: {} }, pend: null });
RO.RD.S = S;
const DBG = { polls: 0, letters: [] };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const strip = id => String(id || "").replace(/^shop:/, "");

// ── the people: ci/wallst's documented desks (Window 3 + the bench at the Commission; Kessler at the Exchange) ──
function desks() {
    // Window 3 = ci/finance's filing window when it is there (ctx.finance.commission.file — Gittel's desk, her hours)
    const FC = ctx.finance && ctx.finance.commission;
    if (FC && FC.file) { try { FC.file({ id: "ipoG1", label: "🔔 Form G-1 — go public", when: () => live() && N.NV.on, run: async rt => { await RO.commission(rt); saveNow(); return false; } }); DBG.window = "finance"; } catch (e) { console.warn("[ipo] filing", e); } }
    const W = ctx.wallst;
    if (!W || !W.addDesk) return !!DBG.window;
    if (!DBG.window) { DBG.window = "wallst"; W.addDesk("regulator", { id: "ipoWindow", spot: "counter", r: 1.3, who: WHO.gittel, label: () => (live() && N.NV.on ? "🪟 Window 3 — going public" : null), enabled: () => live() && N.NV.on, action: rt => RO.commission(rt).then(() => saveNow()) }); }
    W.addDesk("regulator", { id: "ipoLawyer", spot: "bench", r: 1.2, who: WHO.lawyer, label: () => (live() && N.NV.on && S.road.audit ? "⚖️ Reb Feivel Lichtig, Esq. — the prospectus" : null), enabled: () => live() && N.NV.on && !!S.road.audit, action: rt => RO.lawyer(rt).then(() => saveNow()) });
    W.addDesk("exchange", { id: "ipoKessler", x: -3.2, z: 3.4, r: 1.3, who: WHO.uw, label: () => (live() && N.NV.on && (S.road.lawyer || S.listed) ? "🔔 Kessler Brothers — sell shares of your shop" : null), enabled: () => live() && N.NV.on && !!(S.road.lawyer || S.listed), action: rt => RO.kessler(rt).then(() => saveNow()) });
    return true;
}
// ── the auditor at HER counter (playershops' room hook): only while an audit is booked for this shop ──
function shopHook() {
    const PS = ctx.playershops;
    if (!PS || !PS.addRoomHook) return false;
    PS.addRoomHook((rt, c) => {
        if (!live() || !c.owner || !S.road.auditBooked || S.road.audit || strip(c.id) !== strip(S.road.ref)) return;
        const who = S.road.friendly ? WHO.nephew : WHO.auditor;
        try { rt.person("ipoAuditor", "npcMan", { x: c.at.x + 0.9, z: c.at.z + 0.6, ry: Math.PI }, { faceLulu: true, collide: false, name: who, colors: { Shirt: "#5D4037" } }); } catch (e) { /* (a room without people) */ }
        rt.hot({ id: "ipoAudit", x: c.at.x + 0.9, z: c.at.z + 0.6, r: 1.2, label: `🧮 ${who} — the audit`, action: r => RO.audit(r, strip(c.id)).then(() => saveNow()) });
    });
    return true;
}

// ── her listing, the board's rows, the letters (polled: boot, every 10 min, after an action) ──
function rows() {
    if (!live() || !N.NV.on) return [];
    return (N.NV.board || []).map(x => {
        const prev = x.week && x.week.length > 1 ? x.week[x.week.length - 2] : x.price, ch = prev ? x.price / prev - 1 : 0;
        return { t: x.t, short: x.name || `${x.o}'s ${x.kind}`, price: x.price, change: Math.round(ch * 10000) / 10000, up: ch >= 0, mark: "🔔", color: "#1B5E20", player: true, owner: x.o, ipo: x.ipo, float: x.float };
    });
}
function letter(key, from, msg, emoji = "📜", color = "#B71C1C") {
    if (S.seen.letters[key]) return;
    S.seen.letters[key] = Date.now();
    DBG.letters.push({ key, msg });
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from, emoji, color, msg, thread: from, dur: 5 }); } catch (e) { /* */ }
}
async function poll(force = false) {
    if (!live() || !await N.probe()) return null;
    DBG.polls++;
    const m = await N.mine(force);
    await N.board(force);
    if (!m) return null;
    // a caught case of hers → the subpoena, the charge in court (ci/finance's registered charges through ctx.law), react
    for (const c of m.cases || []) {
        const k = c.t + ":" + c.at;
        if (S.seen.cases.includes(k)) continue;
        S.seen.cases.push(k);
        const charges = (c.kinds || []).some(x => x === "cook" || x === "hide" || x === "backdate") ? ["SECURITIES FRAUD"] : [];
        if ((c.kinds || []).some(x => x === "pump" || x === "wash" || x === "rumour")) charges.push("MARKET MANIPULATION");
        if ((c.kinds || []).includes("dump")) charges.push("INSIDER TRADING");
        if (!charges.length) charges.push("SECURITIES FRAUD");
        const FC = ctx.finance && ctx.finance.commission;
        if (FC && FC.case) {                // ci/finance's case: the warrant (court), the SUBPOENA in 📱, react, page one, Gittel's ban said
            try { FC.case({ charge: charges, ticker: c.t, why: LINES.caseText(c), page: `${c.t}: THE BOOKS WERE COOKED`, ban: { days: 365, line: LINES.gBanned } }); } catch (e) { console.warn("[ipo] case", e); }
            S.seen.letters["case:" + k] = Date.now(); DBG.letters.push({ key: "case:" + k, msg: LINES.caseText(c), via: "finance" });
        } else {
            letter("case:" + k, "The Fairness Commission", LINES.caseText(c));
            try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant(charges); } catch (e) { /* */ }
            try { if (ctx.react && ctx.react.did) ctx.react.did("ipoFraud", { crooked: 3 }, ["kvetchman"], "street"); } catch (e) { /* */ }
        }
        emit("ipo:caught", { t: c.t, kinds: c.kinds, charges });
    }
    const L = m.listing;
    if (L && L.t) {
        if (L.state === "delisted" && L.why === "gone" && m.owe > 0) letter("breach:" + L.t, "The Fairness Commission", LINES.breachText(L.t));
        if (L.state !== "delisted" && L.price < IPO.letterAt * L.ipo) letter("board:" + L.t + ":" + Math.floor(Date.now() / (7 * 86400000)), "Your board", LINES.boardText(L.t), "✉️", "#37474F");
        if (L.state !== "delisted" && L.price < 0.6 * L.ipo && L.wk >= 2) letter("activist:" + L.t, WHO.activist, LINES.activist(L.t), "🦈", "#263238");
    }
    // a holder made whole after someone else's fraud: the dues say so (and the 📱 row collects)
    if (m.due > 0 && !S.listed && (m.rows || []).length === 0) letter("due:" + Math.floor(Date.now() / 86400000), "The Fairness Commission", LINES.holderText("a listing", m.due), "⚖️", "#1B5E20");
    saveNow();
    return m;
}

// ── trading a player's shop (two presses: the first shows the price + the fee, the second spends) ──
async function buy(t, n) {
    if (!live()) return { ok: false, why: "off" };
    const row = (N.NV.board || []).find(x => x.t === t);
    if (!row) return { ok: false, why: "ticker" };
    const est = SR.buyCost(row.price, n).paid * 1.3;               // (depth may cost more; the relay answers the true price)
    if (wallet.coins < est) return { ok: false, why: "coins" };
    const r = await N.order(t, "buy", n);
    if (r && r.ok) { if (!wallet.spend(r.paid)) wallet.add(-r.paid); emit("ipo:trade", { t, side: "buy", n, paid: r.paid }); N.NV.mineAt = -1e9; }
    return r;
}
async function sell(t, n) {
    if (!live()) return { ok: false, why: "off" };
    const r = await N.order(t, "sell", n);
    if (r && r.ok) { wallet.add(r.paid); emit("ipo:trade", { t, side: "sell", n, paid: r.paid }); N.NV.mineAt = -1e9; }
    return r;
}
async function collect() {
    const r = await N.collect();
    if (r && r.ok && r.coins > 0) { wallet.add(r.coins); emit("ipo:collect", { coins: r.coins }); }
    N.NV.mineAt = -1e9;
    return r;
}
async function move(m, extra = {}) {
    const L = N.NV.mine && N.NV.mine.listing;
    if (!live() || !L || L.state === "delisted") return { ok: false, why: "none" };
    if (m === "dividend") { const r = await N.move(L.t, m, extra); if (r && r.ok) await collect(); return r; }
    const r = await N.move(L.t, m, extra);
    if (r && r.ok && (m === "pump" || m === "hide")) try { if (ctx.react && ctx.react.did) ctx.react.did("ipoCrooked", { crooked: 1 }, [], "street"); } catch (e) { /* */ }
    return r;
}

// ── 📱 one pinned row: "🔔 Going public" — her listing, what's due, the players' shops on the board ──
/** The market's no, in words. */
const sorry = r => { const w = r && r.why; return LINES.no[w] || (["thin", "short", "banned", "off", "offline"].includes(w) ? LINES.kNo[w] : LINES.no.other); };
const PV = { open: null, pend: null, say: "" };
function render(el) {
    const m = N.NV.mine || {}, L = m.listing, b = N.NV.board || [];
    let h = `<div class="sk-ph ipo-ph">`;
    if (PV.say) h += `<div class="sk-box"><div class="sk-say">${esc(PV.say)}</div></div>`;
    if (L && L.t && L.state !== "delisted") {
        h += `<div class="sk-box"><h4>🔔 ${esc(L.t)} — yours</h4><div>${esc(L.price)} a share (it began at ${esc(L.ipo)}) · you hold ${L.own} of 1,000 · the buyers still owe you ~${L.left | 0}</div>`;
        h += `<div class="sk-btns ipo-wrap">` + [["branch", LINES.mBranch], ["cut", LINES.mCut], ["dividend", LINES.mDiv(100)], ["pump", LINES.mPump], ["hide", LINES.mHide]].map(([k, l]) => `<button class="btn ipo-mv${k === "pump" || k === "hide" ? " ipo-crook" : ""}" data-m="${k}">${PV.pend && PV.pend.m === k ? "Sure? " : ""}${esc(l)}</button>`).join("") + `</div>`;
        if (L.lockOver) h += `<div class="sk-btns"><button class="btn ipo-sellown">Sell 50 of your shares (some coins now, the rest bit by bit)</button></div>`;
        h += `</div>`;
    } else if (L && L.state === "delisted") h += `<div class="sk-box"><h4>${esc(L.t)}</h4><div>${esc(LINES.delisted[L.why] || "It's off the board.")}</div></div>`;
    if (m.due > 0) h += `<div class="sk-box"><div>💰 ${m.due} coin${m.due === 1 ? "" : "s"} waiting for you, from shares</div><div class="sk-btns"><button class="btn ipo-collect">Collect</button></div></div>`;
    h += `<div class="sk-box"><h4>📈 Players' shops on the board</h4>`;
    if (!b.length) h += `<span class="sk-fine">Nobody sells shares of their shop yet. You can start at window 3 of the Fairness Commission, on Gelt Street.</span>`;
    for (const x of b) {
        const held = ((m.rows || []).find(r => r.t === x.t) || {}).n | 0, pend = PV.pend && PV.pend.t === x.t ? PV.pend : null;
        h += `<div class="sk-row"><span>🔔</span><span class="nm">${esc(x.t)} · ${esc(x.name || x.o + "'s shop")}</span><span>${esc(x.price)}</span>${held ? `<span class="sk-fine">you: ${held}</span>` : ""}</div>`;
        h += `<div class="sk-btns">${[1, 5].map(n => `<button class="btn ipo-buy" data-t="${esc(x.t)}" data-n="${n}">${pend && pend.side === "buy" && pend.n === n ? `Buy ${n} for ~${pend.est} — sure?` : `Buy ${n}`}</button>`).join("")}${held ? `<button class="btn ipo-sell" data-t="${esc(x.t)}" data-n="${held}">${pend && pend.side === "sell" ? `Sell ${held} — sure?` : `Sell ${held}`}</button>` : ""}</div>`;
    }
    h += `</div><span class="sk-fine">${esc(LINES.fine)}</span></div>`;
    el.innerHTML = h;
    const again = () => render(el);
    el.querySelectorAll(".ipo-buy,.ipo-sell").forEach(btn => btn.addEventListener("click", async () => {
        const t = btn.dataset.t, n = Number(btn.dataset.n), side = btn.classList.contains("ipo-buy") ? "buy" : "sell", row = b.find(x => x.t === t);
        if (!PV.pend || PV.pend.t !== t || PV.pend.side !== side || PV.pend.n !== n) { PV.pend = { t, side, n, est: row ? SR.buyCost(row.price, n).paid : 0 }; return again(); }
        PV.pend = null;
        const r = side === "buy" ? await buy(t, n) : await sell(t, n);
        PV.say = r && r.ok ? `${side === "buy" ? "Bought" : "Sold"} ${r.n || n} ${t} at ${r.price} (${r.paid} coins, fee ${r.fee}).${r.thin ? ` ${LINES.kNo.thin}` : ""}${r.held ? ` You get ${r.held} more in three days. The Commission is checking this sale first.` : ""}` : sorry(r);
        await poll(true); again();
    }));
    el.querySelectorAll(".ipo-mv").forEach(btn => btn.addEventListener("click", async () => { if (!PV.pend || PV.pend.m !== btn.dataset.m) { PV.pend = { m: btn.dataset.m }; return again(); } PV.pend = null; const r = await move(btn.dataset.m, btn.dataset.m === "dividend" ? { coins: 100 } : {}); PV.say = r && r.ok ? "Done. Watch the price to see what people think." : sorry(r); await poll(true); again(); }));
    const c = el.querySelector(".ipo-collect"); if (c) c.addEventListener("click", async () => { c.disabled = true; const r = await collect(); PV.say = r && r.ok ? `+${r.coins} coin${r.coins === 1 ? "" : "s"}.` : "Not now."; await poll(true); again(); });
    const so = el.querySelector(".ipo-sellown"); if (so) so.addEventListener("click", async () => { so.disabled = true; const r = await sell(L.t, 50);          // (a double tap sold a hundred)
        PV.say = r && r.ok ? `Sold 50 shares: ${r.paid} coins now, ${r.later} more bit by bit.` : sorry(r); await poll(true); again(); });
}

let timer = 0;
on("boot", () => {
    desks(); shopHook();
    try {
        if (ctx.phone && ctx.phone.addPin) ctx.phone.addPin({ id: "ipo", order: 62, visible: () => live() && N.NV.on,
            row: () => { const m = N.NV.mine || {}, L = m.listing; return { icon: "🔔", color: "#1B5E20", title: LINES.pin, sub: L && L.t && L.state !== "delisted" ? `${L.t} · ${L.price}` : m.due > 0 ? `${m.due} coins waiting` : `${(N.NV.board || []).length} players' shops`, badge: m.due > 0 ? 1 : 0, none: !(m.due > 0 || (L && L.t && L.state !== "delisted")) }; },
            render: el => { render(el); poll().then(() => { if (el.isConnected) render(el); }); } });
    } catch (e) { console.warn("[ipo] phone", e); }
    if (!live()) return;
    poll(true);
    clearInterval(timer); timer = setInterval(() => { if (live()) poll(); }, 10 * 60 * 1000);
});
on("mp:event", e => { if (e && e.k === "ipobell" && live()) { emit("ipo:friendBell", { t: e.d && e.d.t, from: e.peer && e.peer.name }); } });

ctx.ipo = {
    get on() { return live() && N.NV.on; },
    rows, poll, buy, sell, collect, move,
    road: () => Object.assign({}, S.road),
    listing: () => (N.NV.mine && N.NV.mine.listing) || null,
    debug: { S, N, NV: N.NV, RD: RO.RD, RO, P, SWITCH, DBG, desks, shopHook, render, PV },
};
export default ctx.ipo;
