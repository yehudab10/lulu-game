// features/broadway/town.js — 🌃 THE THEATER OUT IN THE WORLD: tonight's title in the marquee's bulbs, the half-price booth in the back of the red steps,
// the lotto's hat, one line in 📱 while she's holding a ticket or waiting for the draw, and friends who come along on a won one.
import { restWord } from "../seasons/restword.js";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import { holyNow } from "../storefronts/hours.js";
import { STEPS } from "../timessq/layout.js";
import { BOOTH, LOTTO, TICKETS, HALF, PERFS, SWITCH } from "./data.js";
import * as C from "./clock.js";
import { hatAt, picked } from "./lotto.js";
import { SHOWS, POSTERS, lenOf } from "./shows/index.js";
import { car, fame } from "./onstage.js";
import { bulbs as herBulbs, tick as herTick } from "./producer.js";
import { RUNGS } from "./career.js";
import { S, state, selling, giveTicket, ticketFor } from "./room.js";

const live = () => SWITCH.on && !(ctx.G && ctx.G.mode === "dina") && !!(ctx.timessq && ctx.timessq.on);
const me = () => { if (!S.me) { S.me = 1 + Math.floor(Math.random() * 1e6); saveSoon(); } return S.me; };
const perfAt = k => PERFS[k].at, mins = s => (s < 75 ? "a minute" : Math.round(s / 60) + " min");

// ── the marquee ──
let bulbs = "";
function marquee() {
    const T = ctx.timessq && ctx.timessq.debug && ctx.timessq.debug.T, P = T && T.P; if (!P || !P.repaint) { bulbs = ""; return; } const o = state(); if (!o) return; const holy = holyNow(), own = !holy && o.P.k % 2 ? herBulbs() : null, star = !holy && car().r >= 5, key = holy ? "holy" : o.P.show + (star ? "*" : "") + (own ? own.a + own.b : ""); if (key === bulbs) return; bulbs = key;
    const s = SHOWS[o.P.show], a = holy ? restWord("GONE HOME FOR SHABBOS") : own ? own.a : s.bulbs, b = holy ? "SO SHOULD YOU" : own ? own.b : star ? "STARRING  ★ LULU ★" : "TONIGHT · " + s.sub;
    P.repaint("marquee", (g, w, h, words) => { g.fillStyle = "#FFF6DC"; g.fillRect(0, 0, w, h); for (let y = h / 3; y < h; y += h / 3) { g.fillStyle = "rgba(150,110,60,.35)"; g.fillRect(0, y, w, 2); } words(g, a, w / 2, h * 0.36, w * 0.9, h * 0.52, o.P.show === "kugel" ? "#4A1E8A" : "#C2185B", 1, "#FFFFFF"); words(g, b, w / 2, h * 0.8, w * 0.92, h * 0.26, "#1B1020", 1, "#FFF6DC"); });
}
// ── the hat ──
export function enterLotto() { const q = hatAt(C.nowS()); if (S.hat && S.hat.d === q.d) return "again"; S.hat = { d: q.d, n: q.n }; saveSoon(); emit("broadway:lotto", { d: q.d }); return "in"; }
function draw() {
    const h = S.hat; if (!h || h.done) return; const q = hatAt(C.nowS()); if (q.d <= h.d) return; h.done = 1; saveSoon();
    const gone = q.d > h.d + 1, o = state(), P = C.perf(h.n), t = C.nowS() - P.at; if (gone || t > LOTTO.gone || holyNow()) return;
    if (!(force.win != null ? force.win : picked(h.d, me()))) { h.lost = 1; return; }
    giveTicket(h.n, "front", "lotto"); S.wins = (S.wins || 0) + 1; saveSoon(); const title = SHOWS[P.show].title;
    if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: "The Schmaltz Theater", emoji: "🎭", msg: `We picked you out of the hat! ${title}, tonight, 8 pm, ROW C, you and three friends. Curtain in ${mins(Math.max(0, -t))}. Late is late.`, need: true, prio: 3 });
    try { if (ctx.party && ctx.party.active) ctx.party.broadcast("bwt", h.n); } catch (e) { /* they can still buy one */ } emit("broadway:won", { n: h.n, o });
}
/** A friend's win is hers too, if there's room beside them: the first three of the group, by name in the list. */
on("party:bc", ({ p, k, a }) => { if (k !== "bwt" || !live() || !p) return; const n = a && a[0] | 0, P = C.perf(n), t = C.nowS() - P.at; if (Math.abs(t) > 1800 || t > LOTTO.gone || ticketFor(n)) return; const ids = (ctx.party.members ? ctx.party.members() : []).filter(u => u !== p.uid).sort(); if (ids.indexOf(ctx.party.uid) >= LOTTO.guests) return;
    giveTicket(n, "front", "friend"); if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: p.name || "A friend", emoji: "🎭", msg: `I WON THE LOTTO!! ${SHOWS[P.show].title}, 8 pm, row C. You're coming. Curtain in ${mins(Math.max(0, -t))}!`, need: true, prio: 3 }); });
export const force = { win: null };

// ── the booth in the back of the red steps ──
async function booth() {
    const o0 = state(), o = o0 && selling(o0), who = BOOTH.who; if (!o) return; if (holyNow()) return say(who, BOOTH.shut, { emoji: "🎟️" }); const title = SHOWS[o.P.show].title;
    // (whatever hasn't sold: the front goes fast, a box hardly ever comes back)
    const T = TICKETS.filter(t => C.dice(o.P.n, "left:" + t.id) < (t.id === "back" ? 1 : t.id === "front" ? 0.55 : 0.18)), opts = T.map(t => `${t.name} · ${Math.ceil(t.price * HALF)} 💰`);
    const i = await choose(who, o.t >= 0 ? BOOTH.on(title) : BOOTH.hi(title, perfAt(o.P.k)), [...opts, BOOTH.lotto, "Not now"], { emoji: "🎟️" });
    if (i === T.length) { const r = enterLotto(); return say(who, r === "again" ? BOOTH.again : BOOTH.in, { emoji: "🎩" }); } const t = T[i]; if (!t) return;
    if (!wallet.spend(Math.ceil(t.price * HALF))) return say(who, "That's not half. That's not even a third.", { emoji: "🎟️" }); giveTicket(o.P.n, t.id, "booth"); return say(who, `${t.name}, ${o.t >= 0 ? "right now" : perfAt(o.P.k)}. The Schmaltz is behind you to the left. The one with the bulbs. They all have bulbs. The one with a WOMAN shouting.`, { emoji: "🎟️" });
}
on("boot", () => {
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ r: 2.4, short: "TICKETS", pos: () => { const M = ctx.manhattan; if (!live() || !M || !M.in()) return null; const w = M.toWorld(STEPS.x, STEPS.z0 - 1.5); return { x: w.x, z: w.z, nx: 0, nz: -1 }; }, label: () => BOOTH.label, act: () => booth() });
    if (!ctx.phone || !ctx.phone.add) return;
    // one line, only while it's true: a ticket for a show that's coming, or her name in the hat
    ctx.phone.add({ kind: "notice", id: "schmaltz", order: 31, visible: () => { if (!live() || holyNow()) return false; const o = state(); return !!(o && ((ticketFor(o.P.n) && o.t < 0) || (S.hat && !S.hat.done) || (S.tix && S.tix.n > o.P.n))); },
        row: () => { const o = state(), k = S.tix && S.tix.n >= o.P.n ? S.tix : null; if (k) { const P = C.perf(k.n); return { icon: "🎭", color: "#C2185B", title: `${SHOWS[P.show].title}: curtain in ${mins(P.at - C.nowS())}`, sub: `The Schmaltz, Times Square-ish · ${(TICKETS.find(t => t.id === k.kind) || {}).name || "a seat"}` }; } const q = hatAt(C.nowS()); return { icon: "🎩", color: "#6A1B9A", title: "Your name's in the hat", sub: `Drawn at ${LOTTO.at}, in ${mins(q.drawAt - C.nowS())}` }; } });
    // she's written down for tonight
    ctx.phone.add({ kind: "notice", id: "schmaltzOn", order: 30, visible: () => { if (!live() || holyNow() || S.on == null) return false; const o = state(); return !!o && S.on >= o.P.n && !(S.on === o.P.n && o.on); }, row: () => { const P = C.perf(S.on); return { icon: "🌟", color: "#C2185B", title: `You're ON in ${mins(P.at - C.nowS())}`, sub: `${SHOWS[P.show].title} · Bluma's waiting by the doors` }; } });
    // the timetable + the hat, once she knows the place
    ctx.phone.add({ kind: "tool", id: "schmaltzPage", order: 61, visible: () => live() && !!(S.known || S.nights), row: () => { const q = C.next(C.nowS(), lenOf); return { icon: "🎭", color: "#8E1626", title: "The Schmaltz Theater", sub: holyNow() ? restWord("Dark for Shabbos") : `${SHOWS[q.P.show].title} · ${perfAt(q.P.k)}` }; },
        render(el) { el.innerHTML = ""; const s0 = C.nowS(), q = C.next(s0, lenOf), box = document.createElement("div"); box.style.cssText = "display:grid;gap:12px;justify-items:center;padding:6px 4px 14px"; const c = document.createElement("canvas"); c.width = 300; c.height = 444; c.style.cssText = "width:min(52vw,170px);border-radius:10px;border:4px solid #D9A93A;box-shadow:0 4px 0 #2B1B2E"; POSTERS()[q.P.show === "kugel" ? 1 : 0](c.getContext("2d"), 300, 444); box.appendChild(c);
            const L = document.createElement("div"); L.style.cssText = "display:grid;gap:6px;width:100%;font-weight:600"; for (let i = 0; i < 4; i++) { const P = C.perf(q.P.n + i), r = document.createElement("div"); r.style.cssText = "display:flex;justify-content:space-between;gap:10px;padding:7px 12px;border-radius:12px;background:#FFF3DC;color:#2B1B2E"; r.textContent = ""; const a = document.createElement("span"), b = document.createElement("span"); a.textContent = SHOWS[P.show].title; b.textContent = perfAt(P.k); b.style.whiteSpace = "nowrap"; r.append(a, b); L.appendChild(r); } box.appendChild(L);
            if (car().n) { const c = car(), m = document.createElement("div"), a = document.createElement("div"), t = document.createElement("div"), i = document.createElement("div"); m.style.cssText = "width:100%;box-sizing:border-box;padding:9px 12px 11px;border-radius:14px;background:#8E1626;color:#FFF3D6;font-weight:700"; a.textContent = `🌟 ${RUNGS[c.r].name}`; t.textContent = `Known by ${Math.round(fame())} New Yorkers in a hundred`; t.style.cssText = "font-weight:600;font-size:.86em;opacity:.9;margin:2px 0 6px"; i.style.cssText = `height:8px;border-radius:4px;background:linear-gradient(90deg,#FFD54F ${fame()}%,rgba(255,255,255,.25) ${fame()}%)`; m.append(a, t, i); box.appendChild(m); }
            const h = hatAt(s0), inn = S.hat && S.hat.d === h.d, B = document.createElement("button"); B.className = "btn"; B.style.cssText = "width:100%"; B.textContent = inn ? `In the hat · drawn ${LOTTO.at}` : "Put my name in the lotto"; B.disabled = !!inn || holyNow(); B.addEventListener("click", () => { enterLotto(); B.textContent = `In the hat · drawn ${LOTTO.at}`; B.disabled = true; }); box.appendChild(B); el.appendChild(box); } });
});
// ── somebody recognises her: on the square, on foot, now and then, more often the better she's known (a line over their head; nothing to press) ──
const KNOW = [
    [12, ["Aren't you… the radiator?", "I know you. You're… don't tell me. You're the RADIATOR.", "Did you use to be a radiator?"]],
    [35, ["It's HER! From the thing! With the hissing!", "My aunt saw you. She says you were too thin for a radiator.", "Say the line! Say the LINE!"]],
    [65, ["LULU! Over here! I'm nobody! I just wanted to say it!", "I named my cat after you. It also doesn't listen.", "You're shorter than in the bulbs."]],
];
let kt = 25; const heard = {};
export function recognise(dt, F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F) {
    if (!F || ctx.state !== "footRun" || ctx.foot.phase !== "walk" || !(ctx.timessq.in && ctx.timessq.in(0)) || (kt -= dt) > 0) return null; const f = fame(); if (f < KNOW[0][0]) { kt = 20; return null; }
    const q = (F.peds || []).find(p => p && p.p && p.p.obj && p.p.obj.visible && !(p.talkT > 0) && Math.hypot(p.p.obj.position.x - F.pos.x, p.p.obj.position.z - F.pos.z) < 7); if (!q) { kt = 2; return null; } const L = KNOW.filter(k => f >= k[0]).pop()[1], i = heard[L[0]] = ((heard[L[0]] == null ? -1 : heard[L[0]]) + 1) % L.length; kt = 150 - f; ctx.foot.say(q.p.obj, L[i], 3.2); return L[i];
}
let tm = 0;
hook("hud", dt => { if ((tm -= dt || 0.016) > 0) return; tm = 1; if (!live()) return; try { if (ctx.timessq.in && ctx.timessq.in(0) && !S.known) { S.known = 1; saveSoon(); } herTick(); recognise(1); marquee(); draw(); } catch (e) { console.error("[broadway] town", e); } });
on("timessq:gone", () => { bulbs = ""; });
export const debug = { booth, draw, marquee, force, hatAt, picked, enterLotto };
