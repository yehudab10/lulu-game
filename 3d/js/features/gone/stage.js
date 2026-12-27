// features/gone/stage.js — 🛒 the vanished at work: near one of the places (data.js › PLACES) with somebody at it in the list, its cart and up to two people stand there, look up
// when she comes, and there's a ✋. What they say the first time and after, unless the feature that sent them talks itself (ctx.gone.handle).
import { ctx, on, hook } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { PL, toWorld, toLocal } from "../town/plan.js";
import { drop } from "../jerusalem/geo.js";
import * as R from "./rules.js";
import { PLACES, TALK, NAMES, KEEPERS, KEEPER } from "./data.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels } from "../../models.js";
import { cartOf, undress } from "./carts.js";
import { S, live, get, found, spawn, ready, HANDLE } from "./index.js";

export const V = { up: {}, busy: false, t: 0, force: {} };         // up: place → { cart, cols, folk: [{ id, p, x, z, h, t }] }
const NEAR = 58, FAR = 74, low = () => !!(ctx.gfx && ctx.gfx.tier === "low"), pick = (a, n) => a[(n == null ? Math.floor(Math.random() * a.length) : n) % a.length];
const holy = P => { if (V.force.holy != null) return V.force.holy; try { if (P.region === "il") return !!ctx.il.shabbosIL(); const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; } };
const hour = P => { if (V.force.hour != null) return V.force.hour; try { const h = P.region === "il" ? ctx.il.ilHour() : ctx.daytime.hourNow(); return h == null ? 12 : h; } catch (e) { return 12; } };
/** Is anybody working now: seven to nine in the evening, never on Shabbos or Yom Tov. */
export const working = P => { const h = hour(P); return !holy(P) && !(h < 7 || h >= 21); };
const her = () => (ctx.state === "footRun" && ctx.foot && ctx.foot.active && ctx.foot.pos ? toLocal(ctx.foot.pos.x, ctx.foot.pos.z, {}) : null);
/** Where the i-th of them stands: behind the cart, side by side. */
const stand = (P, i, n) => { const s = n > 1 ? (i ? 0.62 : -0.62) : 0, c = Math.cos(P.h), q = Math.sin(P.h); return { x: P.x + c * s - q * 0.78, z: P.z - q * s - c * 0.78 }; };
function build(id) {
    const P = PLACES[id], w = toWorld(P.x, P.z, {}), cart = cartOf(P.cart), cols = []; cart.position.set(w.x, 0.04, w.z); cart.rotation.y = P.h + PL.ROT; ctx.scene.add(cart); cart.updateMatrixWorld(true);
    for (const s of [-0.5, 0.5]) { const q = toWorld(P.x + Math.cos(P.h) * s, P.z - Math.sin(P.h) * s, {}); try { const c = ctx.town.addCollider({ x: q.x, z: q.z, r: 0.52, kind: "table" }); if (c) cols.push(c); } catch (e) { /* no colliders */ } }
    return (V.up[id] = { cart, cols, folk: [], want: "" });
}
function clear(id) { const u = V.up[id]; if (!u) return; for (const f of u.folk) { undress(f.p); f.p.obj.removeFromParent(); } drop(u.cart); for (const c of u.cols) c.r = 0.001; delete V.up[id]; }
function man(id) {                                             // (who's there, and who should be)
    const u = V.up[id], P = PLACES[id], rows = working(P) ? R.at(S.list, id).slice(0, low() ? 1 : R.PER) : [], want0 = rows.map(e => e.id + e.key).join("|"), kp = !rows.length && working(P) ? KEEPERS[id] : null, want = kp ? "keeper" : want0; if (want === u.want || V.busy) return; u.want = want;
    for (const f of u.folk) { undress(f.p); f.p.obj.removeFromParent(); } u.folk = [];
    if (kp) { ensureModels([kp[0]]).then(() => { if (V.up[id] !== u || u.want !== want) return; put(u, P, "", spawnPerson(kp[0], { colors: { Top: kp[1], Bottom: kp[2], Hair: kp[3] } }), stand(P, 0, 1), 1.5); }).catch(err => console.error("[gone] keeper", err)); return; }
    rows.forEach((e, i) => ready(e.id).then(ok => { if (!ok || V.up[id] !== u || u.want !== want) return; const p = spawn(e.id); if (p) put(u, P, e.id, p, stand(P, i, rows.length), 1.5 + i * 2); }).catch(err => console.error("[gone] stand", err)));
}
function put(u, P, id, p, q, t) {      // (their face in the talk box without their own cart: a red sock hung down the middle of it)
    const w = toWorld(q.x, q.z, {}); p.obj.position.set(w.x, 0.05, w.z); p.obj.rotation.y = P.h + PL.ROT; ctx.scene.add(p.obj); p.idleRole = "clerk"; p.obj.userData.portraitHide = [u.cart]; u.folk.push({ id, p, x: q.x, z: q.z, t }); }
function tick(dt) {
    const l = live() && ctx.town && ctx.town.active ? her() : null;
    for (const id in V.up) for (const f of V.up[id].folk) { const near = l && Math.hypot(l.x - f.x, l.z - f.z); if (near == null || near > 45) continue; if (near < 6 && ctx.foot.pos) f.p.glance(ctx.foot.pos.x, ctx.foot.pos.z, 1.2); if (!V.busy && (f.t -= dt) <= 0) { f.t = 4 + Math.random() * 5; const a = PLACES[id].act; if (a && near > 3) f.p.act(a); } f.p.update(dt, {}); }
    if ((V.t -= dt) > 0) return; V.t = 0.4;
    if (!l) { if (!(ctx.town && ctx.town.active) || !live()) for (const id in V.up) clear(id); return; }
    for (const id in PLACES) { const P = PLACES[id]; if (P.room) continue; const d = P.town === ctx.town.id ? Math.hypot(l.x - P.x, l.z - P.z) : 1e9, any = !!KEEPERS[id] || S.list.some(e => e.place === id); if (V.up[id]) { if (d > FAR || !any) clear(id); else man(id); } else if (any && d < NEAR) { build(id); man(id); } }
}
hook("hud", dt => { try { tick(dt || 1 / 60); } catch (e) { console.error("[gone]", e); } });
on("town:leave", () => { for (const id in V.up) clear(id); }); on("title", () => { for (const id in V.up) clear(id); V.busy = false; });

// ── the talk ──
const fill = (t, e) => { const P = PLACES[e.place] || {}; return String(t).replace(/\{n\}/g, e.name).replace(/\{w\}/g, e.newName).replace(/\{d\}/g, P.does || "").replace(/\{p\}/g, P.name || "here"); };
/** She talks to one of them, here or in another feature's room (io: { say, choose, person }). */
export async function talk(id, io = {}) {
    const e = get(id); if (!e || !live()) return false; const P = PLACES[e.place] || {}, o = { emoji: e.lady ? "🙋‍♀️" : "🙋‍♂️", color: "#00897B", person: io.person }, tell = io.say || say, ask = io.choose || choose, first = !e.found;
    const they = t => tell(first && !e.found ? "Somebody" : e.newName, fill(t, e), o), me = t => tell("Lulu", fill(t, e), { emoji: "😮", color: "#E91E63", other: io.person });
    const h = HANDLE[e.by]; if (h) { const row = JSON.parse(JSON.stringify(e)); try { if (await h(row, { say: tell, choose: ask, person: io.person, first })) { if (get(id)) found(id); return true; } } catch (err) { console.error("[gone] " + e.by, err); } }
    if (first) {
        if (await they(pick(TALK.hawk, e.n)) < 0) return true; if (await me(pick(TALK.lulu, e.n)) < 0) return true; found(id); for (const t of e.first.length ? e.first : [pick(TALK.first, e.n)]) if (await they(t) < 0) return true; if (P.does && await they(e.job || P.does) < 0) return true;
        const i = await ask(e.newName, TALK.ask, TALK.opts, o); if (i >= 0) await they(pick(i === 0 ? TALK.never : i === 1 ? TALK.how : TALK.asking, e.n)); return true;
    }
    found(id); return sell(P, e.newName, fill(pick(e.again.length ? e.again : TALK.again, e.met), e), { they, ask, o, person: io.person });
}
/** Whoever only minds the cart. */
const keeper = w => { const n = w.P.as[w.lady ? 1 : 0].toLowerCase().replace(/^\w/, c => c.toUpperCase()), o = { emoji: "🛒", color: "#6D4C41", person: w.f.p }; return sell(w.P, n, pick(KEEPER.say), { they: t => say(n, t, o), ask: choose, o, person: w.f.p }); };
async function sell(P, name, line, { they, ask, o, person }) {
    const s = P.sells; if (!s) { await they(line); return true; }
    const i = await ask(name, line, [TALK.buy.replace("{s}", s.name).replace("{c}", s.price), TALK.bye[0]], o); if (i !== 0) return true;
    if (wallet.coins < s.price) { await they(pick(TALK.broke)); return true; } wallet.spend(s.price); H.toast(`−${s.price} 💰`, "red", { key: "gone" }); saveSoon(); if (person && person.act) person.act("give"); if (ctx.foot && ctx.foot.lulu && ctx.foot.lulu.act) ctx.foot.lulu.act("eat"); try { if (ctx.perks && ctx.perks.give) ctx.perks.give(s.perk, { mins: s.mins, from: name }); } catch (err) { /* no boosts */ } await they(pick(TALK.sold)); return true;
}
ctx.gone.talk = talk;

// ── ✋ ──
const SP = { at: -1, w: null };
function what() {
    if (!live() || V.busy || ctx.dialogOpen || !ctx.foot || ctx.foot.phase !== "walk" || (ctx.law && ctx.law.chasing)) return null; const l = her(); if (!l) return null; let b = null, bd = 2.6;
    for (const id in V.up) for (const f of V.up[id].folk) { const d = Math.hypot(l.x - f.x, l.z - f.z); if (d < bd) { const e = f.id ? get(f.id) : null; if (e || !f.id) { bd = d; b = { f, e, P: PLACES[id], lady: e ? e.lady : R.lady(KEEPERS[id][0]) }; } } } return b;
}
const now = () => { if (ctx.time !== SP.at) { SP.at = ctx.time; try { SP.w = what(); } catch (e) { SP.w = null; console.error("[gone] spot", e); } } return SP.w; };
export const spot = { r: 2.8, short: "TALK", pos: () => { const w = now(); return w ? toWorld(w.f.x, w.f.z, {}) : null; }, label: () => { const w = now(); return w ? `💬 ${w.e && w.e.found ? w.e.newName.toUpperCase() : w.P.as[w.lady ? 1 : 0]}` : ""; },
    act: async () => { const w = now(); SP.at = -1; if (!w) return; V.busy = true; try { await (w.e ? talk(w.f.id, { person: w.f.p }) : keeper(w)); } catch (e) { console.error("[gone] talk", e); } finally { V.busy = false; } } };
on("boot", () => { S.list = R.heal(S.list, PLACES, NAMES); if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });
Object.assign(ctx.gone.debug, { V, spot, what, talk, working, tick });
