// features/computer/books.js — 💻 MORE TO DO ON IT (roadmap 93 c): three programs on her own computer's desktop (programs.js), each two panes wide where there is room, a list and then a
// page on an upright phone. Nothing here owns a number, a trade or a message: it is a bigger window on what already exists.
//   📒 Books        everything she owns or runs that has numbers: the phone's own rows (phone/door.js › "owned") on the left, that feature's OWN page on the right
//   📈 Gelt Street  every company with its line on the left; on the right one big line, what she holds, Buy / Sell through the phone's one order path (stocks/phone.js › press: the first press asks)
//   ✉️ Mail         the phone's messages (phone/inbox.js), the same ones: read here is read there
import { ctx, css } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { ui } from "../../core/uisfx.js";
import * as UI from "../apps/ui.js";
import { pinsOf, pinById, tileAv, threads, view as INBOXV } from "../phone/inbox.js";
import { APPS } from "../phone/ui.js";
import { press, PV, spark } from "../stocks/phone.js";
import { LIST, BOOKS as SHAPE, BROKER } from "../stocks/data.js";
import { ST } from "../stocks/broker.js";
import { add } from "./programs.js";
import { CS, close } from "./screen.js";

const esc = UI.esc, safe = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } }, mine = () => !!CS.m, WIDE = 680;
/** Her things that have numbers, in this order. (Stocks have their own window; pets, papers and tickets stay in the phone.) */
export const BUSINESS = ["bank", "homes", "myshops", "route", "ipo", "trade", "works", "adspend", "secretary", "careers-blocks"];
export const L = { books: "Books", booksSub: n => (n === 1 ? "One thing with numbers" : `${n} things with numbers`), gelt: "Gelt Street", mail: "Mail", mailSub: n => (n ? `${n} not read yet` : "Nothing new"), pick: "Pick one on the left.", none: "No mail. Somebody will write. Somebody always writes.", you: "You have", nothing: "You have none of these.", call: "You need an account first. Mendy does it by phone.", open: "The market is open", shut: "The market is closed", ranges: [["Day", 48, 30 * 60000], ["Week", 56, 3 * 3600000], ["Month", 60, 12 * 3600000]] };
const V = { books: null, gelt: null, mail: null, range: 0, page: "" };
css("computerbooks", `
.lc-body > .pa.bk { max-width: 1240px !important; } .lc-body > .pa.bk.two { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(230px, 320px) minmax(0, 1fr); gap: 14px; }
.bk > .bk-l, .bk > .bk-r { min-width: 0; display: flex; flex-direction: column; gap: 8px; } .bk.two .bk-l, .bk.two .bk-r { overflow: auto; overscroll-behavior: contain; padding: 3px 4px 8px; }
.bk.two .bk-r { background: #fff; border-radius: 20px; padding: 14px 16px; box-shadow: inset 0 0 0 2px rgba(43, 27, 46, .07); } .bk-r > * { flex: none; } .bk-r .lp-chat { max-height: none; overflow: visible; } .bk.two .bk-r .lp-bub { background: #F1F3FC; box-shadow: none; } .bk-r .lp-bub :is(i, small, em) { font-size: 12px; }
.lphone .bk .btn.lp-row.on { background: #E4E7FA; box-shadow: inset 0 0 0 2px #4553A8; }
.gk-row b { font-size: 15px; } .gk-px { flex: none; text-align: right; font-weight: 700; font-size: 14.5px; font-variant-numeric: tabular-nums; } .gk-px i { display: block; font-style: normal; font-size: 13px; } .gk-up { color: #1B6B34; } .gk-dn { color: #B3261E; }
.gk-h { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; } .gk-h b { font-size: 21px; } .gk-h big { font-size: 27px; font-weight: 800; margin-left: auto; font-variant-numeric: tabular-nums; } .gk-t { margin: 0; font-size: 14.5px; line-height: 1.35; color: #4b3a4f; }
.gk-ch { position: relative; touch-action: pan-y; } .gk-ch svg { display: block; width: 100%; height: auto; } .gk-tip { position: absolute; top: 0; padding: 4px 10px; border-radius: 10px; background: #2F3670; color: #fff; font-weight: 700; font-size: 13.5px; white-space: nowrap; pointer-events: none; opacity: 0; transform: translateX(-50%); } .gk-ch.on .gk-tip { opacity: 1; } .gk-ch .x { opacity: 0; } .gk-ch.on .x { opacity: 1; }
.gk-bar { display: flex; gap: 8px; flex-wrap: wrap; } .lphone .bk .gk-bar .btn { flex: 1 1 110px; min-height: 48px; justify-content: center; font-size: 15px; border-radius: 14px; padding: 4px 10px; background: #E4E7FA; color: #2F3670; box-shadow: 0 3px 0 rgba(47, 54, 112, .22); } .lphone .bk .gk-bar .btn.b-primary { background: #1B6B34; color: #fff; }
.lphone .bk .gk-bar.r .btn { flex: 0 1 92px; min-height: 40px; box-shadow: none; } .lphone .bk .gk-bar.r .btn.on { background: #4553A8; color: #fff; } .lphone .bk .gk-bar .btn.focus { transform: none; box-shadow: 0 0 0 3px #FFC62B, 0 0 0 5px #2F3670; }
.gk-say { font-weight: 600; font-size: 15px; line-height: 1.35; margin: 0; padding: 10px 14px; border-radius: 16px 16px 16px 4px; background: #F1F3FC; }
`);

/** Two panes, or one of them. list / page: fn(box) · sel: is a page picked · api: the program's own */
export function panes(el, sel, list, page) {
    const two = el.clientWidth >= WIDE; el.innerHTML = `<div class="pa bk${two ? " two" : ""}">${two || !sel ? `<div class="bk-l"></div>` : ""}${two || sel ? `<div class="bk-r"></div>` : ""}</div>`;
    const l = el.querySelector(".bk-l"), r = el.querySelector(".bk-r"); if (l) { list(l); const o = l.querySelector(".on"); if (o && two) l.scrollTop = Math.max(0, o.offsetTop - l.offsetTop - l.clientHeight / 2); } if (r) page(r); return two;
}
export const pickable = (box, attr, fn) => box.addEventListener("click", e => { const b = e.target.closest(`[data-${attr}]`); if (b) { ui("pick"); fn(b.dataset[attr]); } });
/** What a phone page gets here instead of the phone: "close" puts the laptop away (it wants her outside), "refresh" draws the page again. */
const pageApi = (api, draw) => ({ close: () => close(), back: () => api.back(), refresh: () => { draw(); H.refreshFocus(true); }, focus: api.focus, toast: api.toast, open: (id, arg) => { close(); setTimeout(() => safe(() => ctx.phone.openPhone(id, arg)), 60); } });
export const row = (attr, id, on, av, t, sub, end = "") => `<button class="btn lp-row${on ? " on" : ""}" data-${attr}="${esc(id)}">${av}<span class="lp-tx"><b>${esc(t)}</b><small class="lp-one">${esc(sub || "")}</small></span>${end}</button>`;
export const el0 = () => document.getElementById("lcApp"), twoNow = () => safe(() => el0().clientWidth >= WIDE, false);

// ── 📒 Books ──
/** Rows only a computer has (features/weave: the other book): { id, show(), row(), render(el, api) } */
export const MORE = [];
export const things = () => mine_().concat(MORE.filter(m => safe(() => m.show(), false)).map(m => [m, m.row()]));
const mine_ = () => pinsOf("owned").filter(([p, r]) => BUSINESS.includes(p.id) && !r.none).sort((a, b) => BUSINESS.indexOf(a[0].id) - BUSINESS.indexOf(b[0].id));
// (a wallet and no bank account is not a book yet)
add({ id: "books", show: () => mine() && things().some(([p]) => p.id !== "bank" || safe(() => ctx.bank.open, false)), title: () => L.books, tile: () => ({ icon: "book", color: "#2F7D4A", title: L.books, small: L.booksSub(things().length) }), stop() { V.books = null; V.page = ""; },
    back() { if (V.books && !twoNow()) { V.books = null; el0() && V.api.refresh({ top: true }); return true; } return false; },
    render(el, api) {
        V.api = api; V.page = "books"; const T = things(); if (V.books && !T.some(([p]) => p.id === V.books)) V.books = null; if (!V.books && el.clientWidth >= WIDE && T.length) V.books = T[0][0].id;
        panes(el, V.books, l => { l.innerHTML = T.map(([p, r]) => row("bk", p.id, p.id === V.books, tileAv(r.icon, r.color || "#78909C"), p.head || r.title || p.id, r.sub, r.badge ? `<span class="lp-meta"><i class="lp-badge">${esc(r.badge)}</i></span>` : "")).join(""); pickable(l, "bk", id => { V.books = id; api.refresh({ top: !twoNow() }); api.focus(`[data-bk="${id}"]`); }); },
            r => { const p = V.books && (MORE.find(m => m.id === V.books) || pinById(V.books)); if (!p) return; const draw = () => { r.innerHTML = ""; try { p.render(r, pageApi(api, draw)); } catch (e) { console.error("[computer] books " + p.id, e); r.innerHTML = `<p class="lp-empty">This page closed itself.</p>`; } }; draw(); });
    } });

// ── 📈 Gelt Street ──
const pct = c => `${c >= 0 ? "▲" : "▼"} ${Math.abs(c * 100).toFixed(1)}%`, money = n => n.toFixed(2), HH = 230, PAD = { l: 50, r: 16, t: 26, b: 26 };
/** One company's line: one hue, one axis, the last price said at its end; a finger or the mouse reads any moment of it. */
function chart(t, k, room) {
    const W = Math.round(Math.max(300, Math.min(820, room || 640))), [nm, n, step] = L.ranges[k], pts = ctx.stocks.history(t, n, step), ys = pts.map(p => p.price); let lo = Math.min(...ys), hi = Math.max(...ys); const m = Math.max((hi - lo) * 0.12, hi * 0.004); lo = Math.max(0, lo - m); hi += m;
    const x = i => PAD.l + i / (pts.length - 1) * (W - PAD.l - PAD.r), y = v => PAD.t + (1 - (v - lo) / (hi - lo || 1)) * (HH - PAD.t - PAD.b), d = pts.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.price).toFixed(1)}`).join(""), last = pts[pts.length - 1], when = at => { const D = new Date(at); return k === 0 ? D.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : D.toLocaleDateString("en-US", { month: "short", day: "numeric" }); };
    const grid = [0, 0.5, 1].map(f => { const v = lo + (hi - lo) * f; return `<line x1="${PAD.l}" x2="${W - PAD.r}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="#E4E2EA"/><text x="${PAD.l - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${money(v)}</text>`; }).join("");
    return { W, pts, x, y, when, html: `<div class="gk-ch"><svg viewBox="0 0 ${W} ${HH}" role="img" aria-label="${esc(t)}, ${nm}: from ${money(ys[0])} to ${money(last.price)}" font-family="Fredoka, Arial" font-size="12.5" font-weight="600" fill="#5b4a60">${grid}<path d="${d}L${x(pts.length - 1)} ${HH - PAD.b}L${PAD.l} ${HH - PAD.b}Z" fill="#4553A8" opacity=".1"/><path d="${d}" fill="none" stroke="#4553A8" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
        <line class="x" y1="${PAD.t}" y2="${HH - PAD.b}" stroke="#2F3670" stroke-width="1"/><circle class="x" r="5" fill="#4553A8" stroke="#fff" stroke-width="2"/><circle cx="${x(pts.length - 1)}" cy="${y(last.price)}" r="4.5" fill="#4553A8" stroke="#fff" stroke-width="2"/><text x="${PAD.l}" y="${HH - 6}">${when(pts[0].at)}</text><text x="${W - PAD.r}" y="${HH - 6}" text-anchor="end">${k === 0 ? "now" : "today"}</text></svg><span class="gk-tip"></span></div>` };
}
function hover(box, C) {
    const W = C.W, h = box.querySelector(".gk-ch"), s = h.querySelector("svg"), ln = s.querySelector("line.x"), dot = s.querySelector("circle.x"), tip = h.querySelector(".gk-tip");
    const at = e => { const b = s.getBoundingClientRect(), i = Math.max(0, Math.min(C.pts.length - 1, Math.round(((e.clientX - b.left) / b.width * W - PAD.l) / (W - PAD.l - PAD.r) * (C.pts.length - 1)))), p = C.pts[i], X = C.x(i); h.classList.add("on"); ln.setAttribute("x1", X); ln.setAttribute("x2", X); dot.setAttribute("cx", X); dot.setAttribute("cy", C.y(p.price)); tip.textContent = `${money(p.price)} · ${C.when(p.at)}`; tip.style.left = Math.max(14, Math.min(86, X / W * 100)) + "%"; };
    h.addEventListener("pointermove", at); h.addEventListener("pointerdown", at); h.addEventListener("pointerleave", () => h.classList.remove("on"));
}
const S = () => ctx.stocks;
add({ id: "gelt", show: () => mine() && !!(S() && S().on), title: () => L.gelt, tile: () => ({ icon: "chart", color: "#4553A8", title: L.gelt, small: S().open().open ? L.open : L.shut }), stop() { V.gelt = null; V.page = ""; PV.pend = null; PV.say = ""; },
    back() { if (V.gelt && !twoNow()) { V.gelt = null; PV.pend = null; V.api.refresh({ top: true }); return true; } return false; },
    render(el, api) {
        V.api = api; V.page = "gelt"; safe(() => S().settle()); if (!V.gelt && el.clientWidth >= WIDE) V.gelt = LIST[0].t; const a = S().accounts(), practice = a.real ? ST.practice && a.practice : true, has = !!(a.real || a.practice), hold = safe(() => S().holdings(practice).rows, []);
        panes(el, V.gelt, l => { l.innerHTML = LIST.map(r => { const q = S().quote(r.t), up = q.change >= 0; return row("tk", r.t, r.t === V.gelt, `<span class="lp-av" style="--c:${r.color}">${r.mark}</span>`, r.t, r.short, `${spark(r.t)}<span class="gk-px">${money(q.price)}<i class="${up ? "gk-up" : "gk-dn"}">${pct(q.change)}</i></span>`); }).join(""); l.querySelectorAll(".lp-row").forEach(b => b.classList.add("gk-row")); pickable(l, "tk", t => { V.gelt = t; PV.pend = null; PV.say = ""; api.refresh({ top: !twoNow() }); api.focus(`[data-tk="${t}"]`); }); },
            r => { const draw = () => page(r, api, draw, practice, has, hold); draw(); });
    } });
function page(box, api, draw, practice, has) {
    const t = V.gelt, R = LIST.find(x => x.t === t); if (!R) return; const q = S().quote(t), up = q.change >= 0, C = chart(t, V.range, box.clientWidth - 32), h = has ? safe(() => S().holdings(practice).rows.find(x => x.t === t), null) : null, op = S().open();
    const lbl = (side, n) => { const p = PV.pend; return p && p.t === t && p.side === side && p.n === n ? `${side === "buy" ? "Pay" : "Get"} ${p.paid}?` : `${side === "buy" ? "Buy" : "Sell"} ${n}`; }, b = (side, n) => `<button class="btn${PV.pend && PV.pend.side === side && PV.pend.n === n ? " b-primary" : ""}" data-ord="${side}:${n}">${lbl(side, n)}</button>`;
    box.innerHTML = `<div class="gk-h"><b>${esc(R.name)}</b><big>${money(q.price)}</big><span class="${up ? "gk-up" : "gk-dn"}" style="font-weight:700">${pct(q.change)} today</span></div><div class="gk-bar r">${L.ranges.map((x, i) => `<button class="btn${i === V.range ? " on" : ""}" data-rng="${i}">${x[0]}</button>`).join("")}</div>${C.html}<p class="gk-t">${esc(R.what)} Books: ${esc(SHAPE[R.books] || "")}${q.dead ? " It went under. A new one comes later." : ""}</p>` +
        (has ? `<p class="gk-t"><b>${h && h.n ? `${L.you} ${h.n}, worth ${money(h.value)} (${h.value >= h.cost ? "+" : "−"}${money(Math.abs(h.value - h.cost))})` : L.nothing}</b>${practice ? " This is the practice account." : ""}</p><div class="gk-bar">${b("buy", 1)}${b("buy", 10)}${b("sell", 1)}${b("sell", 10)}</div>` : `<p class="gk-t">${L.call}</p>`) + `<p class="gk-say">${esc(PV.say || (op.open ? BROKER.notAdvice : op.line))}</p>`;
    hover(box, C); box.onclick = e => { const g = e.target.closest("[data-rng]"), o = e.target.closest("[data-ord]"); if (!g && !o) return; const key = g ? `[data-rng="${g.dataset.rng}"]` : `[data-ord="${o.dataset.ord}"]`; if (g) { V.range = +g.dataset.rng; PV.pend = null; ui("tick"); } else { const [side, n] = o.dataset.ord.split(":"), was = !!PV.pend; press(t, side, +n, practice); ui(was && !PV.pend ? "open" : "pick"); } draw(); H.refreshFocus(true); api.focus(key); };
}

// ── ✉️ Mail ── (the phone's own Messages app draws the open one: its answers, notices and "read" are the phone's)
const MSG = () => APPS.find(a => a.id === "messages");
add({ id: "mail", show: () => mine() && threads().length > 0, title: () => L.mail, tile: () => { const n = threads().reduce((s, t) => s + t.unread, 0); return { icon: "mail", color: "#C2447A", title: L.mail, small: L.mailSub(n), badge: n || null }; }, stop() { V.mail = null; V.page = ""; INBOXV.thread = null; INBOXV.pin = null; },
    back() { if (V.mail && !twoNow()) { V.mail = null; INBOXV.thread = null; V.api.refresh({ top: true }); return true; } return false; },
    render(el, api) {
        V.api = api; V.page = "mail"; const T = threads(); if (V.mail && !T.some(t => t.k === V.mail)) V.mail = null; if (!V.mail && el.clientWidth >= WIDE && T.length) V.mail = T[0].k;
        // (the open one first: seen is read, and the list beside it says so)
        const right = document.createElement("div"), draw = () => { right.innerHTML = ""; INBOXV.thread = V.mail; INBOXV.pin = null; safe(() => MSG().render(right, pageApi(api, draw))); }; if (V.mail) draw();
        panes(el, V.mail, l => { l.innerHTML = threads().map(t => row("ml", t.k, t.k === V.mail, tileAv(t.emoji, t.color), t.title, t.last.msg, t.unread ? `<span class="lp-meta"><i class="lp-badge">${t.unread}</i></span>` : "")).join("") || `<p class="lp-note">${L.none}</p>`; pickable(l, "ml", k => { V.mail = k; api.refresh({ top: !twoNow() }); api.focus(`[data-ml="${k}"]`); }); }, r => { if (V.mail) r.append(right); });
    } });
/** A page that puts the phone away (to call somebody, to walk somewhere) means the laptop here. */
export function wire() { const P = ctx.phone, f = P && P.closePhone; if (!f || f.laptop) return; const d = Object.getOwnPropertyDescriptor(P, "isOpen"), was = () => (d && d.get ? d.get.call(P) : d ? d.value : false); Object.defineProperty(P, "isOpen", { configurable: true, enumerable: true, get: () => was() || (CS.open && !!V.page) });          // (…"is it open? then close it" is asked before)
    P.closePhone = Object.assign(function (...a) { if (CS.open) { close(); return true; } return f.apply(this, a); }, { laptop: true }); }
export const booksDebug = { V, things, BUSINESS, L };
