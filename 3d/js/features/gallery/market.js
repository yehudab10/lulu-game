// features/gallery/market.js — 📰 FASHION: the art world moves while she plays (rules.js), the critic writes, what the gallery asks and what hers is worth move with it.
// It is said by people: Hortensia Blech's column (the Shmooze's front board, a clipping on Mr. Nu's desk), a sticker by the work, one line in Messages only when it is
// about an artist on her own wall. Also: what she owns, in 🔑 My stuff.
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { FRONT } from "../careers/newsboard.js";
import { PIECE, PIECES, ARTISTS } from "./data.js";
import { S, artOn, places, worthOf } from "./own.js";
import * as R from "./rules.js";
import { thumb } from "./make.js";

for (const [k, d] of [["F", {}], ["news", []], ["steps", 0], ["acc", 0], ["kugel", 0]]) if (S[k] == null || typeof S[k] !== typeof d) S[k] = d;
if (!Array.isArray(S.news)) S.news = [];
export const MK = { force: null };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])), fmt = n => Math.round(n).toLocaleString("en-US");
const LIVING = Object.keys(ARTISTS).filter(a => a !== "house" && a !== "pfeffer");      // (Mr. Pfeffer has stopped quitting)
export const works = by => PIECES.filter(p => p.by === by);
export const short = by => { const n = ARTISTS[by].name.replace(/^Mrs\. /, ""); return by === "shmuel" ? "Shmuel" : n.split(" ").pop(); };
const hers = () => new Set(S.own.filter(o => !PIECE[o.id].post).map(o => PIECE[o.id].by));
/** One step: maybe news. → the news | null */
export function step(R0 = Math.random) {
    S.steps = (S.steps | 0) + 1; const n = MK.force || R.step(LIVING, hers(), R0); MK.force = null; if (n) { S.F[n.by] = R.newAsk(S.F[n.by], n.f); for (const o of S.own) if (PIECE[o.id].by === n.by && !PIECE[o.id].post) o.v = R.newV(o.v, n.f); const mine = hers().has(n.by); S.news.push({ by: n.by, id: n.id, at: S.steps, mine }); if (S.news.length > 8) S.news.shift(); if (mine) S.unread = S.steps; emit("gallery:news", { by: n.by, id: n.id, f: n.f, mine }); } saveSoon(); emit("gallery:step", { n: S.steps }); return n;
}
const row = n => R.NEWS.find(r => r.id === n.id);
export const headline = n => row(n).head.replace("{A}", short(n.by).toUpperCase());
export const sayNews = n => `${ARTISTS[n.by].name}: ${row(n).say.replace(/\bHe said\b/, "They said")}`;
/** The newest news (about `by`, or anybody), if it isn't old. */
export const latest = (by = null, old = 12) => { for (let i = S.news.length - 1; i >= 0; i--) if ((!by || S.news[i].by === by) && S.steps - S.news[i].at <= old) return S.news[i]; return null; };
/** How an artist is doing: "in" | "out" | "" — a sticker by the work. */
export const mood = by => { const f = S.F[by] || 1; return f >= 1.3 ? "in" : f <= 0.72 ? "out" : ""; };
/** What the gallery asks for a piece today (× whatever the room has done to it). */
export const ask = id => { const p = PIECE[id]; return p.by === "house" || p.post ? p.price : R.round(p.price * (S.F[p.by] || 1) * (id === "kugel" && S.kugel ? R.TUNE.eaten : 1)); };

let was = 0; hook("hud", dt => { if (!artOn() || ctx.paused || !(S.visits > 0)) return; S.acc = (S.acc || 0) + Math.min(0.1, dt || 0); if (S.acc >= R.TUNE.stepMin * 60) { S.acc = 0; try { step(); } catch (e) { console.error("[gallery] step", e); } } else if (S.acc - was > 60 || S.acc < was) { was = S.acc; saveSoon(); } });
FRONT.push(() => { const n = artOn() && S.visits > 0 ? latest(null, 3) : null; return n && row(n).id !== "hm" ? { head: headline(n), by: "by Hortensia Blech", column: true } : null; });

const where = o => { if (o.gone) return "Stolen"; if (o.van) return "On its way"; if (!o.k) return "In storage"; const p = places().find(q => q.key === o.k); return p ? `In ${p.name}` : "On a wall"; };
{ const st = document.createElement("style"); st.textContent = `.art-own { display: grid; gap: 9px; } .art-own > div { display: grid; grid-template-columns: 66px 1fr; gap: 10px; align-items: center; background: #fff; border-radius: 14px; padding: 7px; } .art-own i { width: 66px; height: 58px; border-radius: 9px; background: #EFEBE4 center/contain no-repeat; display: block; } .art-own b { display: block; font-size: 15px; line-height: 1.15; } .art-own small { display: block; opacity: .75; }`; document.head.appendChild(st); }
on("boot", () => {
    if (!ctx.phone || !ctx.phone.add) return; const real = () => S.own;
    ctx.phone.add({ kind: "owned", id: "art", order: 63, visible: () => artOn() && real().length > 0, row: () => { const L = real(), s = L.filter(o => !o.k).length; return { icon: "🎨", color: "#22222A", title: L.length === 1 ? PIECE[L[0].id].title : `My art (${L.length})`, sub: s ? `${s} waiting for a wall` : "All of it on a wall" }; },
        render(el) { el.innerHTML = `<div class="art-own">${real().map(o => { const p = PIECE[o.id], w = worthOf(o), n = latest(p.by); return `<div><i style="background-image:url('${thumb(o.id) || ""}')"></i><span><b>${esc(p.title)}</b><small>${esc(where(o))}</small>${o.fake ? "<small>A copy. It's very good.</small>" : o.hot ? "<small>It has no papers. Don't ask.</small>" : p.post ? "" : `<small>Paid ${fmt(o.paid)}. People say ${fmt(R.round(w))} now.</small>${n ? `<small>${esc(sayNews(n))}</small>` : ""}`}</span></div>`; }).join("")}</div>`; } });
    ctx.phone.add({ kind: "notice", id: "artNews", order: 44, visible: () => artOn() && !!S.unread && S.steps - S.unread <= 6 && !!latest(null, 6), row: () => { const n = S.news.filter(q => q.mine).slice(-1)[0] || latest(); return { icon: "📰", color: "#22222A", title: headline(n), sub: `${row(n).say.split(". ")[0]}.` }; }, render(el) { const n = S.news.filter(q => q.mine).slice(-1)[0]; S.unread = 0; saveSoon(); el.innerHTML = n ? `<div class="art-own"><div><i style="background-image:url('${thumb(works(n.by)[0].id) || ""}')"></i><span><b>${esc(headline(n))}</b><small>${esc(sayNews(n))}</small></span></div></div>` : ""; } });
});
