// features/latelulu/counter.js — 🪟 AT WINDOW 2 (features/insure/window2.js › EXTRA): the policy on her, by what she's worth and who collects; Mrs. Klapholtz, the lawyer, with the list of everything that goes
// (and what she'd rather keep back); the envelope; and the day she walks in without a mustache.
import { ctx, css, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { sfx, tone, noise } from "../interiors/fx.js";
import { EXTRA, paper } from "../insure/window2.js";
import { FEIN } from "../insure/data.js";
import { wear } from "../broadway/onstage.js";
import { L, ZW, LAW, WHO, CHARGE } from "./data.js";
import * as R from "./rules.js";
import * as M from "./sums.js";
import { S, live, holy, step, back, pick, roll, note, gone, hush, offer, things, paying, filed } from "./index.js";

const O = rt => ({ emoji: FEIN.emoji, color: FEIN.color, person: rt.byId[FEIN.id] }), fein = (rt, t) => rt.say(FEIN.name, t, O(rt)), fmt = n => `${Math.round(n).toLocaleString("en-US")} 💰`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/** Somebody comes out of the back: Mr. Zweifel, or the lawyer. */
function out(rt, W) { if (rt.byId[W.id]) return rt.byId[W.id]; const z = rt.person(W.id, W.model, W === LAW ? { x: -4.42, z: -1.6, ry: Math.PI * 0.97 } : { x: -5.35, z: -1.55, ry: Math.PI * 0.85 }, { name: W.short, colors: W.colors, collide: false }); try { if (W.wear) rt.own({ dispose: wear(z.p, W.wear) }); } catch (e) { /* no hat */ } return z; }
const zweifel = rt => out(rt, ZW), zsay = (rt, t) => rt.say(ZW.name, t, { emoji: ZW.emoji, color: ZW.color, person: zweifel(rt) }), OL = rt => ({ emoji: LAW.emoji, color: LAW.color, person: out(rt, LAW) }), law = (rt, t) => rt.say(LAW.name, t, OL(rt));

EXTRA.push((rt, F, two) => {
    if (!live() || holy() || !ctx.estate) return []; const rows = [];
    if (S.step === "cheque" && S.pol) rows.push([L.rowCheque(WHO[S.pol.who].short), () => cheque(rt)]); if (S.step === "rich") rows.push([L.rowBack, () => comeBack(rt)]);
    if (S.step === "policy") rows.push([L.rowList, () => list(rt)]); if (!S.step) rows.push([L.row, () => sellLife(rt, F, two)]);
    return rows;
});
async function sellLife(rt, F, two) {
    // (one file for all of her. Nobody says no: she says what is in it, and the price says the rest)
    if (S.file.n) { zweifel(rt); await fein(rt, L.file(S.file.n, S.file.ways.map(w => L.fileWay[w]).filter(Boolean))); if (rt.disposed) return; await zsay(rt, pick(L.fileZ)); if (rt.disposed) return; }
    const P = offer(); for (const t of L.pitch) { await fein(rt, t); if (rt.disposed) return; } if (P.days < M.N.days) await fein(rt, L.young(P.days)); if (rt.disposed) return; if (P.face < 500) return fein(rt, L.worthless);
    if (M.pays(P.face, "swan") >= M.N.big.second) { zweifel(rt); await fein(rt, L.warnBig); if (rt.disposed) return; }
    const ids = Object.keys(WHO), k = await rt.choose(FEIN.name, L.worth(P.face, P.price), ids.map(id => WHO[id].row).concat(L.tierNo), O(rt)), who = ids[k]; if (!who || rt.disposed) return; await fein(rt, WHO[who].say); if (rt.disposed) return;
    if (wallet.coins < P.price) { sfx.deny(); return fein(rt, L.poor); }
    const yes = await paper(rt, F, { head: "NEBECH MUTUAL", title: "POLICY: HER, LOST", big: L.small, price: `${P.face.toLocaleString("en-US")} coins, to ${WHO[who].short}, for ${P.price.toLocaleString("en-US")}` }); F.to(two, { k: 5 }); if (!yes || rt.disposed || !wallet.spend(P.price)) return; H.setCoins(wallet.coins);
    Object.assign(S, { sus: 0, night: 0, slept: false, pays: 0, tash: 0.5, witness: "", hid: [], pol: { face: P.face, price: P.price, who, n: S.file.n } }); step("policy"); saveSoon(); note("policy", { face: P.face, who }); await fein(rt, L.signed); if (rt.disposed) return; await list(rt); if (!rt.disposed) await rt.say("Lulu", L.hint, { emoji: "💁‍♀️" });
}
/** 📜 Mrs. Klapholtz reads her the list: what goes, what dies with the name, what stays hers. She keeps back what she likes; too much and he reads it too. */
export async function list(rt) {
    await law(rt, L.law.hello); for (let page = 0; !rt.disposed;) {
        const T = things(), big = T.all.filter(x => x.worth > 0), per = 5, pages = Math.max(1, Math.ceil(big.length / per)); page %= pages; const show = big.slice(page * per, page * per + per), hid = new Set(S.hid);
        const rows = show.map(x => `${hid.has(x.id) ? "🤫" : "📜"} ${x.name} · ${fmt(x.worth)}${hid.has(x.id) ? L.law.kept : ""}`), i = await rt.choose(LAW.name, big.length ? L.law.ask(big.length, T.hid, M.start({ f: S.pol ? S.pol.face : 0, n: S.file.n, who: S.pol ? S.pol.who : "glick", hid: T.hid, sold: T.sold })) : L.law.nothing, rows.concat(L.law.all, pages > 1 ? L.law.more : [], L.law.done), OL(rt)); if (rt.disposed) return;
        if (i >= 0 && i < show.length) { const id = show[i].id; S.hid = hid.has(id) ? S.hid.filter(x => x !== id) : S.hid.concat(id); saveSoon(); tone(hid.has(id) ? 300 : 420, 0.08, "sine", 0.08); continue; }
        if (i === show.length) { await sheet(rt); continue; } if (pages > 1 && i === show.length + 1) { page++; continue; } return law(rt, T.hid > 0.35 ? L.law.greedy : pick(L.law.bye));
    }
}
css("late-sheet", `.late-sheet { position: fixed; inset: max(12px, env(safe-area-inset-top)) 50% max(12px, env(safe-area-inset-bottom)) auto; transform: translateX(50%); z-index: 60; width: min(560px, 94vw); overflow-y: auto; -webkit-overflow-scrolling: touch; background: #FFFBF0; color: #33291f; border-radius: 10px; padding: 18px 18px 12px; font-family: var(--font); box-shadow: 0 14px 40px rgba(0,0,0,.45); }
.late-sheet h3 { margin: 0 0 8px; font-size: 20px; } .late-sheet h4 { margin: 14px 0 4px; font-size: 14px; letter-spacing: .06em; color: #8a5a2b; } .late-sheet p { margin: 0; padding: 7px 0; border-bottom: 1px dashed #d9c9a8; font-size: 15px; line-height: 1.3; display: flex; gap: 10px; justify-content: space-between; } .late-sheet p small { color: #7b6a55; font-size: 13.5px; } .late-sheet p b { white-space: nowrap; }
.late-sheet button { position: sticky; bottom: 0; box-shadow: 0 0 0 14px #FFFBF0; width: 100%; min-height: 52px; margin-top: 12px; border: 0; border-radius: 14px; background: #6d4c41; color: #fff; font: 800 17px var(--font); cursor: pointer; } body.tv .late-sheet { width: 900px; } body.tv .late-sheet p { font-size: 24px; }`);
/** The whole list on one sheet (the save's own answers: features/estate). It scrolls by finger, by stick, by arrow. */
export async function sheet(rt) {
    const E = ctx.estate, Q = E.debug.saves(), T = things(), hid = new Set(S.hid), Z = L.law, dies = Object.keys(E.debug.MAP).filter(k => E.debug.R.matters(k, Q.f[k], E.blank(k))).map(k => E.says(k)).filter(Boolean);
    const row = x => `<p><span>${esc(x.name)}</span><b>${esc(fmt(x.worth))}</b></p>`, e = document.createElement("div"); e.className = "late-sheet"; e.innerHTML = `<h3>${esc(Z.head)}</h3><h4>${esc(Z.goes)}</h4>${T.all.filter(x => !hid.has(x.id)).map(row).join("") || `<p>${esc(Z.none)}</p>`}${S.hid.length ? `<h4>${esc(Z.keeps)}</h4>${T.all.filter(x => hid.has(x.id)).map(row).join("")}` : ""}<h4>${esc(Z.dies)}</h4>${dies.map(t => `<p><small>${esc(t)}</small></p>`).join("") || `<p>${esc(Z.clean)}</p>`}<h4>${esc(Z.yours)}</h4>${Z.hers.map(t => `<p><small>${esc(t)}</small></p>`).join("")}<button>${esc(Z.close)}</button>`; document.body.append(e);
    let shut = false; e.querySelector("button").addEventListener("click", () => { shut = true; }); let t = 0; const key = q => { if (q.code === "ArrowDown") e.scrollTop += 60; else if (q.code === "ArrowUp") e.scrollTop -= 60; }; document.addEventListener("keydown", key);
    try { await rt.runMode({ up: false, prompt: "", update(r, dt, P) { t += dt; const y = P.moveY || P.lookY || 0; if (Math.abs(y) > 0.25) e.scrollTop -= y * dt * 700; return shut || (t > 0.4 && (P.confirm || P.interact || P.back)) || rt.disposed; }, stop() { e.remove(); document.removeEventListener("keydown", key); } /* (…not in a finally: taken out of the room, a mode never comes back, and the sheet stayed on every screen) */ }); } finally { e.remove(); }
}
/** The money. Debts first, then whoever collects. (The record first, then the coins: a page closed in between can never be paid twice.) */
export async function cheque(rt) {
    const W = WHO[S.pol.who], paid = paying(); for (const t of W.collect || L.cheque) { await fein(rt, t); if (rt.disposed) return; } noise(0.5, 0.3, 200); tone(70, 0.3, "sine", 0.2, 40); await fein(rt, L.chequeNo); if (rt.disposed || S.step !== "cheque") return;
    const gift = roll("gift") < M.WHO[S.pol.who].gift, q = M.split(paid, S.pol.who, { debts: S.debts, fresh: S.fresh, gift }); Object.assign(S, { pays: paid, got: q.hers }); filed(); step("rich"); saveSoon(); wallet.add(q.hers); H.setCoins(wallet.coins); sfx.fanfare ? sfx.fanfare() : sfx.coin(); H.toast(`+${fmt(q.hers)}`, "gold"); emit("late:paid", { n: paid, hers: q.hers }); note("paid", { n: paid, ...q });
    if (q.debts) await fein(rt, L.debts(q.debts)); if (rt.disposed) return; if (gift) return rt.say(W.name, W.gift(q.cut), { emoji: W.emoji }); if (q.cut) await rt.say(W.name, W.cut(q.cut), { emoji: W.emoji }); if (S.lots.length && !rt.disposed) await fein(rt, L.auctionSay(S.lots.length));
}
async function comeBack(rt) {
    if (!gone()) return; hush(true); try { await inPerson(rt); } finally { hush(false); }
}
async function inPerson(rt) {
    const o = O(rt); if (rt.byId[FEIN.id]) rt.byId[FEIN.id].p.act("panic"); for (const t of L.backHello) { await fein(rt, t); if (rt.disposed) return; } zweifel(rt); await fein(rt, L.story); if (rt.disposed) return; const pays = S.pays;
    const i = await rt.choose(ZW.name, L.backAsk(M.fee(pays)), L.stories.map(s => s[0]).concat(L.caseRows.give.replace("Go to window 2 and g", "G"), "‹ Lou again. Wrong window"), { emoji: ZW.emoji, color: ZW.color, person: zweifel(rt) }); if (rt.disposed || i < 0 || i > 3) return;
    if (i === 3) { const n = R.costs.give(pays); if (wallet.coins < n) { sfx.deny(); return fein(rt, L.giveShort(n)); } await fein(rt, L.give[0]); back("give", n); await fein(rt, L.give[1](pays - n)); try { if (ctx.react && ctx.react.did) ctx.react.did("late:give", { trusted: 2 }, ["gold"], "trade"); } catch (e) { /* no react */ } return; }
    await zsay(rt, L.stories[i][1]); if (rt.disposed) return; const p = R.provesBack(S.sus);
    if (roll("back") < p) { await zsay(rt, pick(L.storyNo)); back("caught", pays + M.fine(pays)); arrest(rt); return; }
    const n = back("story", M.fee(pays)); H.toast(`−${fmt(n)}`, "red"); void o; return fein(rt, L.storyOk(n));
}
/** Proven: the same federal words as any insurance fraud. She walks out of the room into it. */
export function arrest(rt) { note("arrest", {}); try { if (ctx.law) { ctx.law.addWarrant([CHARGE.name]); if (rt && !rt.disposed) Promise.resolve(rt.leave()).then(() => setTimeout(() => { try { if (ctx.state === "footRun") ctx.law.arrest([CHARGE.name], { onFoot: true }); } catch (e) { console.warn("[late] arrest", e); } }, 900)); } } catch (e) { console.warn("[late] arrest", e); } }

