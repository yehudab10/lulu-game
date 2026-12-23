// features/bunker/word.js — 📋 EVERYBODY KNOWS. Who's on the list and who isn't, said to her face: in their own shop, at Ima's table, by the hatch when she comes back.
// One thing a visit, one person by the hatch at a time. A bribe is a thing (a pie, a stool, a blind eye), never coins.
import { ctx, on, emit } from "../../core/ctx.js";
import { ensureModels, models } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { current } from "../interiors/engine.js";
import * as K from "../coneypark/kit.js";
import { S, world, herPlot, scene } from "./lot.js";
import { SV, LS, R, live, rest, pick, saveSoon } from "./state.js";
import { LL } from "./people.js";
import { whom, face } from "./list.js";

const nameOf = g => g.short || g.name;
function boon(fx) { if (!fx) return; if (fx.waive && ctx.connect && ctx.connect.give) { const [where, max] = fx.waive; try { if (ctx.connect.give({ kind: "waive", where, max, who: "bunker", days: 7, wait: "a thank-you for the bed", say: "\"Put your coins away. I have a BED.\"" })) return; } catch (e) { /* one waits already */ } } if (ctx.perks && ctx.perks.give) ctx.perks.give(fx.perk || "charm", { from: "the list" }); }
const lineOf = (id, w) => (w === "out" ? pick(LL.out) : pick(R.guest(id, LS)[w === "on" ? "on" : "off"]));
const cold = id => { try { ctx.react && ctx.react.did("bunker:off", { cold: 1 }, []); } catch (e) { /* no react */ } void id; };

/** Somebody who's off it, and would like not to be. io = { say(t), choose(q, labels), act(gesture) }. → on | no | wait */
export async function plead(id, io) {
    const g = R.guest(id, LS), w = LS.tell[id]; if (!g) return ""; if (w === "on" || LS.on.includes(id)) { const l = pick(g.on); R.heard(LS, id); saveSoon(); await io.say(l); return "on"; }
    await io.say(lineOf(id, w || "off")); let bribed = false;
    for (; ;) {
        const A = LL.ask.slice(g.bribe && !bribed ? 0 : 1), i = await io.choose(bribed ? "So?" : "…", A), a = i < 0 ? "" : A[i]; if (!a) return "wait"; let ok = a === LL.ask[1], take = false;
        if (a === LL.ask[0]) { bribed = true; await io.say(g.bribe.say); const j = await io.choose("Deal?", LL.deal); if (j === 2 || j < 0) continue; ok = true; take = j === 0; }
        if (a === LL.ask[2]) { await io.say(LL.lie); R.heard(LS, id, -1); saveSoon(); cold(id); return "no"; } if (a === LL.ask[3]) { await io.say(pick(LL.no)); R.heard(LS, id, -1); saveSoon(); cold(id); return "no"; }
        if (!ok) continue; if (!R.fits(LS, id)) { const off = await whom(io, id); if (!off) continue; R.squeeze(LS, id, off); } else R.squeeze(LS, id); if (take) boon(g.bribe.fx); saveSoon(); io.act("clap"); emit("bunker:bribe", { id, name: nameOf(g), take }); await io.say(take ? pick(LL.yes) : pick(LL.saved)); return "on";
    }
}

// ── in their own place ──
const ROOMS = {}; for (const g of R.everybody) if (g.room) ROOMS[g.room[0]] = (ROOMS[g.room[0]] || []).concat(g);
on("interior:enter", e => {
    const L = ROOMS[e && e.id], rt = current(); if (!L || !rt || !live() || !LS.signed) return; const town = ctx.town && ctx.town.active ? ctx.town.id : "";
    const g = L.find(q => LS.tell[q.id] && rt.byId[q.room[1]] && (!q.town || !town || q.town === town) && (q.id !== "ima" || !imaAtTable())); if (!g) return; const p = rt.byId[g.room[1]], op = { emoji: "📋", color: g.look.Top, person: p }, w = LS.tell[g.id];
    rt.timers.push({ once: true, t: 4.6, gate: false, fn: () => { if (rt.disposed || !LS.tell[g.id] || rt.busy) return; p.p.act(w === "on" ? "clap" : "no"); const l = lineOf(g.id, w); rt.bubble(l, p.p.obj, Math.max(3.6, l.length / 16), { hold: true }); if (w === "on") { R.heard(LS, g.id); boon(g.id === "sol" || g.id === "shloimy" ? g.bribe.fx : null); saveSoon(); } } });
    if (w !== "on") { const at = p.p.obj.position, d = rt.spots.door || { x: 0, z: 0 }, l = Math.hypot(d.x - at.x, d.z - at.z) || 1, near = rt.hots.find(h => h.who === g.room[1]); rt.hot({ id: "bk_plead", x: near ? near.x : at.x + (d.x - at.x) / l * 1.4, z: (near ? near.z : at.z + (d.z - at.z) / l * 1.4) , r: (near && near.r) || 1.6, who: g.room[1], label: `📋 ${nameOf(g)}: about that list`, enabled: () => !!LS.tell[g.id], action: r => plead(g.id, { say: t => r.say(nameOf(g), t, op), choose: (q, A) => r.choose(nameOf(g), q, A, op), act: n => p.p.act(n) }) }); }
});
const imaAtTable = () => !!(ctx.houseHours && ctx.houseHours.part && ctx.houseHours.part() === "dinner");
on("boot", () => { if (ctx.houseHours && ctx.houseHours.words) ctx.houseHours.words.unshift(() => (live() && LS.signed && LS.tell.ima ? { line: LS.tell.ima === "on" ? LL.table.on : LL.table.off, then: () => { R.heard(LS, "ima"); saveSoon(); } } : "")); });
on("bunker:list", e => { if (e.first && ctx.phone && ctx.phone.inbox) { try { ctx.phone.inbox.post({ from: LL.text[0], emoji: LL.text[1], color: "#7B1FA2", msg: LL.text[2], thread: LL.text[0], need: true, about: "bunker" }); } catch (x) { /* no phone */ } } });

// ── by the hatch ──
const V = { id: "", p: null, at: null, last: -1e9, came: 0 };
export const visitor = V;
/** Who comes to stand there next: Mr. Krantz with his napkin, else somebody she can't meet in a shop, else anybody. */
export function nextUp() {
    if (!LS.signed) return ""; if (LS.on.includes("getzel") && !LS.did.krantz && LS.seen >= 1) return "krantz"; const L = Object.keys(LS.tell).filter(id => id !== "ima" && id !== "dina" && R.guest(id, LS) && (LS.tell[id] !== "on" || !R.guest(id, LS).room)); if (!L.length) return "";
    const out = L.filter(id => LS.tell[id] === "out"), far = L.filter(id => !R.guest(id, LS).room); const P = out.length ? out : far.length ? far : L; return P[LS.seen % P.length];
}
export function gone() { if (V.p) V.p.obj.removeFromParent(); V.p = V.at = null; V.id = ""; }
export function tick(dt, hx, hz) {
    if (!S.group || !SV.own || rest()) { if (V.p) gone(); return; } if (V.p && V.p.obj.parent !== S.group) { gone(); V.last = ctx.time - 22; }
    if (!V.p) { if (S.busy || S.talking || ctx.time - V.last < 25 || S.dist > 40 || V.came >= 2) return; V.last = ctx.time; const id = nextUp(); if (!id) return; const g = R.guest(id, LS), key = models[g.key] ? g.key : g.body || g.key; if (!models[key]) { ensureModels([key]).catch(() => { }); V.last = ctx.time - 22; return; } const [px, pz] = herPlot() === 3 ? [-3.2, -4.6] : [-3.0, 7.2]; if (Math.hypot(hx - px, hz - pz) < 5) { V.last = ctx.time - 22; return; } const p = spawnPerson(key, { colors: /^npc/.test(key) ? g.look : null }); p.obj.position.set(px, 0.02, pz); p.obj.rotation.y = 0.4; S.group.add(p.obj); V.p = p; V.id = id; V.at = { x: px, z: pz }; V.hi = 0; V.came++; }
    const d = Math.hypot(hx - V.at.x, hz - V.at.z); if (V.go) { V.p.obj.position.z += dt * 1.5; V.p.obj.rotation.y = 0; V.p.update(dt, { walk: 1.5 }); if ((V.go -= dt) <= 0) { V.go = 0; gone(); V.last = ctx.time; } return; } if (d < 14) V.p.face(hx, hz, dt, 5); V.p.update(dt, { wave: d < 12 && d > 3 && S.talking !== "guest", talk: S.talking === "guest" && ctx.dialogOpen });
    if (!V.hi && d < 8 && !S.talking && !S.busy) { V.hi = 1; K.say(V.p.obj, V.id === "krantz" ? "Miss? Is this the HOLE?" : "Lulu! About that list!", 3); }
}
export const spot = { r: 2.2, first: true, short: "TALK", pos: () => (live() && V.p && !V.go && S.group && !S.busy && !S.talking && ctx.state === "footRun" && ctx.foot.active ? world(V.at.x, 0, V.at.z) : null), label: () => `💬 ${nameOf(R.guest(V.id, LS) || { name: "" }).toUpperCase()}`, act: () => talk() };
export async function talk() {
    const id = V.id, g = R.guest(id, LS); if (!g || !V.p) return; let out = "";
    await scene("guest", V.p, V.at, async f => { const io = { say: t => f.say(nameOf(g), t, { emoji: "📋", color: g.look.Top, person: f.p }), choose: (q, A) => f.choose(nameOf(g), q, A, { emoji: "📋", color: g.look.Top, person: f.p }), act: n => f.p.act(n) }; out = id === "krantz" ? await krantz(io, f) : await plead(id, io); });
    if (out && out !== "wait") { LS.seen++; saveSoon(); if (V.p) V.go = 3; }
}
async function krantz(io) {
    await io.say(LL.krantz[0]); await io.say(LL.krantz[1]); const i = await io.choose("So where's my bed?", LL.krantzAsk); if (i < 0) return "wait";
    if (i === 0) { LS.on = LS.on.filter(q => q !== "getzel"); R.squeeze(LS, "krantz"); LS.did.krantz = "on"; LS.mood.getzel = 1; } if (i === 1) { LS.did.krantz = "torn"; LS.mood.krantz = -1; } if (i === 2) { LS.on = LS.on.filter(q => q !== "getzel"); LS.tell.getzel = "out"; LS.did.krantz = "back"; LS.mood.krantz = 0; }
    saveSoon(); io.act(i === 1 ? "cry" : "nod"); await io.say(LL.krantzR[i]); emit("bunker:sold", { how: LS.did.krantz }); return "done";
}
on("town:leave", () => { gone(); V.came = 0; V.last = -1e9; }); void face;
