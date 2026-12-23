// features/gallery/sell.js — 💸 SELLING: through Mr. Nu (he writes a number on a card; it's his share that hurts), or to Leopold Plotz III, who collects what other people
// have. Both say no to nothing, and neither pays what she paid, on average (rules.js). The movers take it away again. Also: eating the kugel, at home, by hand.
import { ctx, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { PIECE, NU, PLOTZ, L } from "./data.js";
import { S, byU, lose, worthOf } from "./own.js";
import { draw, MORE, choosePiece, HG } from "./hang.js";
import * as R from "./rules.js";
import { slip } from "./slip.js";
import { ask } from "./market.js";
import { passed, wary } from "./crook.js";

const fmt = n => Math.round(n).toLocaleString("en-US"), pick = a => a[Math.floor(Math.random() * a.length)], N_ = { emoji: NU.emoji, color: NU.color }, P_ = { emoji: PLOTZ.emoji, color: PLOTZ.color };
export const sellable = () => S.own.filter(o => !PIECE[o.id].post && !o.gone);
/** A copy, or one without papers: nobody pays what it says on the wall. */
export const shady = o => !!(o.fake || o.hot);
export const offer = (o, rival = false) => shady(o) ? R.noPapers(ask(o.id), R.chance(`np:${o.u}:${S.steps | 0}`)) : (rival ? R.rivalOffer : R.nuOffer)(worthOf(o), o.u, S.steps | 0);
function sold(o, n, to) { const id = o.id, up = n > o.paid; lose(o); wallet.add(n); saveSoon(); H.toast(`+${fmt(n)} 💰`, "gold"); for (const [i, f] of (up ? [659, 784, 988, 1319] : [523, 494]).entries()) tone(f, 0.15, "triangle", 0.09, 0, i * 0.1); emit("gallery:sold", { id, price: n, paid: o.paid, to }); emit("stat", { id: "artSold", n: 1 }); if (HG.place) draw(); return up; }
/** He writes a number. → sold? (rt: any room: the gallery, or her own wall with him on the phone) */
export async function toNu(rt, o, person = null) {
    const n = offer(o), who = Object.assign({}, N_, person ? { person } : {}); await rt.say(NU.name, pick(L.sellLook), who); const w = shady(o) ? wary(o) : null; if (w && !rt.disposed) await rt.say(NU.name, w, who); slip.show(n, "for you", shady(o) || n < o.paid); let i; try { i = await rt.choose(NU.name, L.sellAsk(PIECE[o.id].title), [`Sell it · ${fmt(n)} 💰`, L.sellWhy, "Never mind"], who); if (i === 1) { slip.hide(); await rt.say(NU.name, pick(L.sellBecause), who); slip.show(n, "still", n < o.paid); i = (await rt.choose(NU.name, "Nu?", [`Sell it · ${fmt(n)} 💰`, "Never mind"], who)) === 0 ? 0 : 2; } } finally { slip.hide(); }
    if (i !== 0 || rt.disposed || !byU(o.u)) return false; if (shady(o) && !(await passed(rt, o, who))) return false; const up = sold(o, n, "nu"); await rt.say(NU.name, up ? L.sellUp : pick(L.sellDone), who); return true;
}
/** Leopold Plotz III wants something she has. */
export async function toPlotz(rt, person = null) {
    const who = Object.assign({}, P_, person ? { person } : {}), list = sellable(); if (!list.length) return rt.say(PLOTZ.name, pick(L.plotzNone), who); const o = list[Math.floor(R.nuOffer(1e6, 77, S.steps | 0) / 1000) % list.length], n = offer(o, true), p = PIECE[o.id]; if (n < 1) return rt.say(PLOTZ.name, pick(L.plotzNone), who); await rt.say(PLOTZ.name, L.plotzWant(p.title), who); const w = shady(o) ? wary(o) : null; if (w && !rt.disposed) await rt.say(PLOTZ.name, w, who); const i = await rt.choose(PLOTZ.name, `${fmt(n)}. ${pick(L.plotzWhy)}`, [`Sell it · ${fmt(n)} 💰`, "Never mind"], who); if (i !== 0 || !byU(o.u)) return rt.say(PLOTZ.name, pick(L.plotzNo), who); if (shady(o) && !(await passed(rt, o, who, PLOTZ.name))) return; sold(o, n, "plotz"); return rt.say(PLOTZ.name, pick(L.plotzYes), who);
}
export async function fromDesk(rt) { const list = sellable(), who = Object.assign({ person: rt.byId.nu }, N_); if (!list.length) return rt.say(NU.name, L.crateNone, who); const o = list.length === 1 ? list[0] : byU(await choosePiece(rt, list, "Which one do you want to sell?")); if (o && !rt.disposed) return toNu(rt, o, rt.byId.nu); }

// at her own wall: call him; and the kugel is, after all, a kugel
MORE.push((rt, o) => (o.id !== "kugel" || o.e ? null : [{ label: "Eat it", act: async () => { const i = await rt.choose("Lulu", "It's a banana kugel. It's nailed to my wall. It cost what a house costs. I'm hungry.", ["Eat it", "Leave it"], { emoji: "💁‍♀️" }); if (i !== 0 || rt.disposed) return; if (rt.lulu.act) rt.lulu.act("eat"); for (let k = 0; k < 4; k++) tone(240 - k * 14, 0.07, "square", 0.06, 120, k * 0.3); const v0 = o.v || 1; o.v = R.eatV(v0, Math.random()); o.e = 1; saveSoon(); await rt.wait(1.4); if (rt.disposed) return; draw(); if (ctx.perks && ctx.perks.give) ctx.perks.give("fed", { from: "gallery" }); emit("gallery:eaten", { up: o.v > v0 }); await rt.say(NU.name, o.v > v0 ? L.ateUp : L.ateDown, N_); } }]));
