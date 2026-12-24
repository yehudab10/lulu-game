// features/ilbeach/birthday.js — 🎂 "IT'S A BIRTHDAY!" The inspector's whistle on the promenade, and twenty seconds, on foot, for all of it: the rope down, the sign turned,
// a hat on everybody she reaches. Then he walks in and asks two of them how they know her, and her who that one over there is.
import { ctx, on, emit } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { input } from "../../input.js";
import { friends, locate } from "../together/where.js";
import { tone, sfx } from "../interiors/fx.js";
import { LOT, TUNE, INSP, LULU, GUARD, NACHUM } from "./data.js";
import * as R from "./rules.js";
import { S, V, save, log, pick, fill, herSay, slotAt, chairsOut, rowsOut, W, roll } from "./state.js";
import { add, go, drop } from "./folk.js";
import { closeUp, guardFriend, shout, B } from "./boss.js";
import { SD } from "./sand.js";
import { toLocal } from "../town/plan.js";

// (her arms are full of hats: she can hurry, she can't sprint — otherwise forty chairs were no harder to hide than eight)
const RUNS = 7.6; on("boot", () => { const B_ = ctx.foot && ctx.foot.bounds; if (B_ && B_.slow) B_.slow.push(() => (V.insp && V.insp.ph === "run" && V.insp.turned && (input.boost || (input.device === "gamepad" && input.throttle > 0.5) || (input.device === "touch" && Math.hypot(input.moveX || 0, input.moveY || 0) > 0.9)) ? TUNE.insp.arms / RUNS : 1)); });
export const inspecting = () => !!V.insp;
const GATE = LOT.gate, SIGNAT = { x: LOT.gate.x + 0.9, z: LOT.gate.z - 2.2 }, d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** Friends (and anybody else online) standing on the sand, local. They put hats on too. */
function pals() { const o = []; try { const P = ctx.party; if (P && P.active && P.peer) for (const u of friends()) { const l = locate(u); if (l && l.kind === "here" && Number.isFinite(l.x)) o.push(toLocal(l.x, l.z, {})); } if (ctx.mp && ctx.mp.drawnPeers) for (const p of ctx.mp.drawnPeers()) if (p.foot) o.push(toLocal(p.x, p.z, {})); } catch (e) { /* alone */ } return o; }
export function whistle() {
    if (V.insp || !chairsOut()) return false; const friend = guardFriend(), mates = pals().length, secs = TUNE.insp.secs + (friend ? TUNE.insp.warn : 0) + (S.deal ? 4 : 0) + (mates ? 4 : 0), path = [[40, 58], [6, 59], [8, 71], [15.4, 94]]; let len = 0; for (let i = 1; i < path.length; i++) len += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    const f = add({ key: "npcMan", colors: { Shirt: "#FAFAFA", Pants: "#37474F", Hair: "#6D4C41" } }, path[0][0], path[0][1], 0, true); V.insp = { ph: "run", t: 0, secs, f, party: false, dropped: false, turned: false, names: {}, beat: 0, left: secs }; for (const q of V.q) { q.ph = "off"; for (const m of [q.f, ...q.more]) { m.face = null; go(m, [[2, 72], [-10, 58]], 3, drop); } } V.q.length = 0; if (f) go(f, path.slice(1), len / secs);
    if (friend) { shout(GUARD.warn[0], 5); } else { sfx.whistle(); setTimeout(() => { if (f && V.insp) f.say(pick(INSP.whistle), 3, "cop"); }, 200); } if (S.deal && B.nach) B.nach.say("CLIPBOARD! It's a CLIPBOARD!", 3); setTimeout(() => { if (V.insp) herSay(pick(LULU.birthday), 3); }, 900); log("whistle", { secs, chairs: chairsOut() }); emit("ilbeach:whistle", { secs }); return true;
}
export function endParty() { if (V.insp && V.insp.f) drop(V.insp.f); V.insp = null; V.dirty = true; for (const s of V.slots) if (s && s.who) s.who.hat = 0; bar(null); }
// (a birthday candle that burns down: the twenty seconds, drawn)
let el = null; function bar(k) { if (k == null) { if (el) { el.remove(); el = null; } return; } if (!el) { el = document.createElement("div"); el.id = "ilbCandle"; el.style.cssText = "position:fixed;left:50%;bottom:calc(max(22px,env(safe-area-inset-bottom)) + 84px);transform:translateX(-50%);z-index:30;pointer-events:none;width:210px;height:34px"; el.innerHTML = `<svg viewBox="0 0 210 34" width="210" height="34"><rect x="6" y="12" width="190" height="16" rx="8" fill="rgba(43,27,46,.55)"/><g id="ilbC"><rect id="ilbW" x="6" y="12" width="190" height="16" rx="7" fill="#FF80AB" stroke="#2b1b2e" stroke-width="2.5"/><path id="ilbF" d="M0 -11 C6 -4 5 2 0 3 C-5 2 -6 -4 0 -11Z" fill="#FFC62B" stroke="#2b1b2e" stroke-width="2"/></g></svg>`; document.body.appendChild(el); } const w = Math.max(8, 190 * k); el.querySelector("#ilbW").setAttribute("width", w); el.querySelector("#ilbF").setAttribute("transform", `translate(${6 + w} 12) scale(${1.1 + Math.sin((ctx.time || 0) * 20) * 0.12}) rotate(90)`); }
const hatOn = (s, i, I) => { s.who.hat = 1; const free = INSP.names.filter(n => !Object.values(I.names).includes(n)), k = Object.keys(I.names).length; if (free.length && k < 3) { const n = I.names[i] = free[Math.floor(Math.random() * free.length)]; bubble(i, fill(INSP.iam, { n })); } else if (Math.random() < 0.3) bubble(i, pick(INSP.hats)); V.dirty = true; I.hats = (I.hats | 0) + 1; tone(700 + (I.hats % 8) * 70, 0.07, "triangle", 0.09); };
const anchors = {}; function bubble(i, t, s = 2.8) { const p = slotAt(i), w = W(p.x, p.z); let a = anchors[i % 4]; if (!a) { a = anchors[i % 4] = SD.anchor.guard.clone(); ctx.scene.add(a); } a.position.set(w.x, 1.5, w.z); a.updateMatrixWorld(true); try { ctx.foot.say(a, t, s, { own: true }); } catch (e) { /* */ } }
export function birthdayTick(dt, l) {
    const I = V.insp; if (!I) return; if (!chairsOut()) return endParty(); if (I.ph !== "run") return; if (ctx.dialogOpen) return; I.t += dt; I.left = Math.max(0, I.secs - I.t); bar(I.left / I.secs); if ((I.beat -= dt) <= 0) { I.beat = I.left < 6 ? 0.28 : 0.56; tone(I.left < 6 ? 660 : 440, 0.05, "square", 0.035); }
    if (!I.dropped && d2(l, GATE) < 2.1) { I.dropped = true; tone(240, 0.2, "sine", 0.1, 90); if (ctx.foot.lulu && ctx.foot.lulu.act) ctx.foot.lulu.act("place"); log("rope", { t: I.t }); } if (!I.turned && d2(l, SIGNAT) < 1.9) { I.turned = true; I.party = true; V.dirty = true; [523, 659, 784].forEach((q, k) => tone(q, 0.1, "triangle", 0.09, 0, k * 0.07)); log("sign", { t: I.t }); }
    if (I.dropped && I.turned) { const who = [l].concat((I.palT = (I.palT || 0) - dt) <= 0 ? ((I.palT = 0.3), (I.pals = pals())) : I.pals || []); V.slots.forEach((s, i) => { if (s && s.who && !s.who.hat && !s.who.going) { const p = slotAt(i); if (who.some(q => Math.abs(q.x - p.x) < 1.75 && Math.abs(q.z - p.z) < 2.3)) hatOn(s, i, I); } }); }
    H.prompt(!I.dropped ? INSP.jobs.rope : !I.turned ? INSP.jobs.sign : `HATS! ${V.slots.filter(s => s && s.who && s.who.hat).length} / ${V.slots.filter(s => s && s.who && !s.who.going).length}`); if (I.t >= I.secs) { I.ph = "talk"; bar(null); H.prompt(""); inspect(I, l).catch(e => { console.error("[ilbeach] inspect", e); endParty(); }).finally(() => { V.busy = false; }); }
}
async function inspect(I) {
    V.busy = true; const o = { emoji: INSP.emoji, color: INSP.color, person: I.f && I.f.p }, t = x => say(INSP.name, x, o), n = chairsOut(), rows = rowsOut().length, gone = () => V.insp !== I; if (I.f) I.f.face = { x: ctx.foot.pos.x, z: ctx.foot.pos.z };
    const kind = (() => { try { const M = ctx.misrad; return M && M.has && M.has("beach") ? M.check("beach") : null; } catch (e) { return null; } })(); let extra = 0;
    if (kind && kind.ok && R.legal(rows, n, "real")) { await t(INSP.paper[0]); V.eye = 0; log("paper"); if (!gone()) over(I, "paper"); return; } if (kind) { await t(kind.ok ? fill(INSP.paperMore, { n: rows }) : kind.line || "This stamp is still damp."); extra = 1; if (gone()) return; }
    await t(INSP.in[0]); if (gone()) return; const sit = V.slots.map((s, i) => ({ s, i })).filter(q => q.s && q.s.who && !q.s.who.going); let bad = 0;
    if (!sit.length) await t(INSP.empty[0]); else for (let k = 0, m = Math.min(TUNE.insp.asks, sit.length); k < m; k++) { const q = sit.splice(Math.floor(roll() * sit.length * 0.999), 1)[0], p = slotAt(q.i); if (I.f) go(I.f, [[p.x, p.z + 1.5]], 4.5); await t(INSP.ask[0]); if (gone()) return; const ok = !!q.s.who.hat; if (!ok) bad++; await say(`Somebody in Row ${"ABCDE"[p.r]}`, pick(ok ? INSP.hatted : INSP.bare), { emoji: ok ? "🎂" : "🪑", color: "#0288D1" }); if (gone()) return; }
    let name = true; const N = Object.values(I.names); if (N.length && bad < 2) { const real = N[Math.floor(roll() * N.length * 0.999)], wrong = INSP.names.filter(x => !N.includes(x)).sort(() => Math.random() - 0.5).slice(0, 2), opts = [real, ...wrong].sort(() => Math.random() - 0.5), i = await choose(INSP.name, INSP.whose, opts, o); if (gone()) return; name = opts[i] === real; if (!name) { await t(fill(INSP.nameNo, { n: real })); if (gone()) return; } }
    const d = R.doubt({ rope: !I.dropped, sign: !I.turned, bad, name }) + extra; let out = R.outcome(d); log("inspected", { rope: I.dropped, sign: I.turned, bad, name, d, out });
    if (out === "party") { S.parties++; save(); emit("ilbeach:party", { chairs: n }); emit("stat", { id: "ilbeachParties", n: 1 }); [523, 587, 659, 784, 880].forEach((q, k) => tone(q, 0.14, "triangle", 0.1, 0, k * 0.09)); await t(pick(INSP.party)); if (gone()) return; over(I, "party"); setTimeout(() => herSay(pick(LULU.after), 3.4), 600); return; }
    const small = R.smallFine(n);
    if (out === "fine") { const i = await choose(INSP.name, fill(INSP.fine, { n: small }), INSP.fineOpts.map(x => fill(x, { n: small })).filter((x, k) => k !== 1 || (ctx.guys && ctx.guys.drop)), o); if (gone()) return; const w = i === 0 ? "pay" : i === 1 && ctx.guys && ctx.guys.drop ? "guy" : "no"; if (w === "pay" && wallet.spend(small)) { H.toast(`−${small} 💰`, "red", { key: "ilbeach" }); V.eye = 25; over(I, "fine"); return; } if (w === "guy") { const r = await ctx.guys.drop("inspector", { name: INSP.name, emoji: INSP.emoji, color: INSP.color, person: I.f && I.f.p }); if (gone()) return; if (r && r.ok) { await t(INSP.guyOk); if (!gone()) { V.eye = 5; over(I, "guy"); } return; } } }
    // the truck, and Mizrahi
    const lose = R.taken(n), cost = R.bigFine(n); await t(INSP.station[0]); if (gone()) return; S.own = Math.max(TUNE.chair.start, S.own - lose); S.lost += lose; save(); log("station", { lose, cost }); emit("ilbeach:busted", { lose }); endParty(); closeUp("busted"); const T = ctx.abroad && ctx.abroad.trouble; if (T) T({ what: "selling Row A of a free beach", kind: "beach", who: "Avner from the beach", cost, back: { dest: "telaviv", x: LOT.stack.x - 3, z: LOT.stack.z + 3, h: 0 } });
}
function over(I, how) { V.eye = how === "fine" ? 25 : how === "guy" ? 5 : how === "paper" ? 0 : TUNE.eyes.after; V.warned = 0; I.ph = "off"; if (I.f) { I.f.face = null; const f = I.f; I.f = null; go(f, [[8, 74], [6, 59], [44, 57]], 2, drop); } emit("ilbeach:over", { how }); setTimeout(() => { if (V.insp === I) endParty(); }, how === "party" ? 5000 : 1200); void NACHUM; }
