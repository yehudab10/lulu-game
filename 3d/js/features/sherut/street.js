// features/sherut/street.js — 🚐 THE STOP: "where to?", and THE TENTH PASSENGER (roadmap 110). He goes when he's full. Every other time he's one
// short: three people stand about near the van, she knows what the tenth looks like, asks, and brings them over (or pays for the empty seat).
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { choose, say } from "../../core/dialog.js";
import { wallet } from "../../core/save.js";
import { ensureModels } from "../../models.js";
import { current } from "../interiors/engine.js";
import { spawnPerson } from "../../core/people.js";
import { toWorld } from "../town/plan.js";
import { FARE, PEOPLE, NOT_ME, L, CITY, DRIVER, REST } from "./data.js";
import { S, R, itemMesh, rest } from "./cabin.js";
import { mats } from "../jerusalem/geo.js";

const pick = a => a[Math.floor(Math.random() * a.length)], fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
/** Where the three stand about, by city (the town's own metres), and the van's door. */
export const STAND = {
    telaviv: { door: [-10.3, -324.1], at: [[-11.6, -311, 1.2], [-12.2, -298.5, 2.4], [-11.2, -286, 0.4]] },
    jerusalem: { door: [-7.3, -254.1], at: [[-11.6, -243, 1.6], [-12.2, -231, 2.4], [-11.8, -217, 1.2]] },
};
/** The hunt: { town, to, ten (id), list: [{ id, p, x, z, asked }], got: the tenth who came, walk } */
export const HUNT = { on: false, to: "", ten: "", list: [], got: null, town: "" };
const town = () => (ctx.town && ctx.town.active ? ctx.town.id : ""), F = () => ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
export function drop() { for (const q of HUNT.list) { q.p.obj.removeFromParent(); if (q.it) q.it.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } Object.assign(HUNT, { on: false, to: "", ten: "", list: [], got: null, town: "" }); if (ctx.G && ctx.G.hint === HUNT.hint) ctx.G.hint = ""; }

/** Where she can go from here: the cities, the places on the line, the airport. */
export function choices(from) {
    const D = (ctx.abroad && ctx.abroad.destinations()) || [], st = ctx.sherut.stops();
    const out = D.filter(d => d.id !== from && (CITY[d.id] || st.some(s => s.id === d.id && (!s.near || s.near.includes(from))))).map(d => ({ id: d.id, name: d.name, emoji: d.emoji, line: CITY[d.id] ? "" : d.line || "", fare: d.fare != null ? d.fare : FARE.price }));
    const car = ctx.rental && ctx.rental.choice && ctx.rental.choice(); if (car) out.unshift(car);
    return out.concat(from === "benGurion" ? [] : [{ id: "benGurion", name: "Ben Gurion airport", emoji: "✈️", line: "your flight home", fare: 0 }]);
}
export const ASK = { busy: false, last: "" };
/** "Where to?" → she's off, or she's looking for the tenth. From a place without a stop of its own: ask(who's talking). */
export async function ask(who = DRIVER.name) {
    const from = ctx.abroad.at; if (ASK.busy || !from || ctx.sherut.riding) return "";
    ASK.busy = true;
    try {
        // (Shabbos, Yom Tov: no driver, no fare, no tenth passenger; the day passes and she's where she wanted to be)
        if (rest()) { drop(); const C = choices(from).filter(c => c.id !== "rental"), i = await choose("", REST.ask, C.map(c => c.name).concat("Not now"), { emoji: "🕯️" }), c = C[i]; if (!c) return (ASK.last = "no"); return (ASK.last = ctx.sherut.go(c.id) ? c.id : ""); }
        if (HUNT.on && HUNT.got) { const to = HUNT.to; return (ASK.last = ctx.sherut.go(to) ? to : ""); }
        const C = choices(from), O = { emoji: "🚐", color: "#C98A1E" };
        const i = await choose(who, pick(S.n > 1 ? L.again : L.ask), C.map(c => `${c.name}<small>${c.line ? c.line + " · " : ""}${c.fare ? c.fare + " 💰" : c.id === "rental" ? "it's waiting" : "free with your ticket"}</small>`).concat("Not now"), O);
        const c = C[i]; if (!c) return (ASK.last = "no");
        if (c.id === "rental") { const r = current(); if (r) { r.opts.exit = () => ctx.rental.resume(); r.leave(); } else ctx.rental.resume(); return (ASK.last = "rental"); }
        if (c.id !== "benGurion" && short(from)) {
            const near = await cast(from); if (near) {
                const j = await choose(who, fill(pick(L.short), { who: PEOPLE[near.ten].looks }), [L.shortRows[0], `${L.shortRows[1]} · ${FARE.empty} 💰`, L.shortRows[2]], O);
                if (j === 0) { near.go(c.id); return (ASK.last = "hunt"); }
                near.drop(); if (j !== 1) return (ASK.last = "no");
                if (!rest() && wallet.coins >= FARE.empty) { wallet.spend(FARE.empty); await say(who, L.paid[0], O); }
            }
        }
        drop(); return (ASK.last = ctx.sherut.go(c.id) ? c.id : "");
    } finally { ASK.busy = false; }
}
/** Is he one short this time? Every other ride from a street, by day. */
function short(from) { return streetDebug.force != null ? streetDebug.force : !!STAND[from] && town() === from && S.n % 2 === 0 && !(ctx.party && ctx.party.active) && ((ctx.atmos && ctx.atmos.night) || 0) < 0.6 && !(ctx.foot && ctx.foot.chasing); }

/** The three, picked: the tenth and two who aren't going anywhere. Nobody stands there until she says she'll look. */
async function cast(from) {
    try { await ensureModels(["npcMan", "npcWoman"]); } catch (e) { return null; }
    const ids = Object.keys(PEOPLE).filter(id => id !== "gidi").sort(() => Math.random() - 0.5), fresh = ids.find(id => !S.mem[id]) || ids[0], ten = streetDebug.ten || fresh, others = ids.filter(id => id !== ten && PEOPLE[id].looks !== PEOPLE[ten].looks).slice(0, 2);
    return { ten, drop() { }, go(to) {
        drop(); Object.assign(HUNT, { on: true, to, ten, town: from, got: null });
        const W = STAND[from], who = [ten, ...others].sort(() => Math.random() - 0.5);
        who.forEach((id, i) => { const q = PEOPLE[id], [x, z, ry] = W.at[i], w = toWorld(x, z, {}), p = spawnPerson(q.key, { colors: q.colors, role: "wait" }); p.obj.position.set(w.x, 0, w.z); p.obj.rotation.y = ry; ctx.scene.add(p.obj); const it = itemMesh(q.item, mats().solid); if (it) { it.position.set(0, 0.78, 0.34); p.obj.add(it); } HUNT.list.push({ id, p, it, asked: false }); });
        say1(L.objective.replace("{who}", PEOPLE[ten].looks) + ".");
    } };
}
const say1 = (t, o) => { const f = F(); if (ctx.foot.say && f && f.lulu) ctx.foot.say(o || f.lulu.obj, t, 3.6, { own: true }); };
const near = () => { const P = ctx.foot && ctx.foot.pos; if (!P || !HUNT.on || HUNT.got) return null; let b = null, d = 2.6; for (const q of HUNT.list) { if (q.asked) continue; const k = Math.hypot(q.p.obj.position.x - P.x, q.p.obj.position.z - P.z); if (k < d) { d = k; b = q; } } return b; };
/** She asks one of them. */
export function askOne(q = near()) {
    if (!q || q.asked) return false; q.asked = true; const P = ctx.foot.pos; q.p.face(P.x, P.z, 1, 99);
    if (q.id !== HUNT.ten) { say1(fill(pick(NOT_ME), { who: PEOPLE[HUNT.ten].looks }), q.p.obj); return true; }
    HUNT.got = q.id; HUNT.walk = q; say1(PEOPLE[q.id].go, q.p.obj); emit("sherut:ten", { id: q.id, asked: HUNT.list.filter(x => x.asked).length }); return true;
}
/** What the van's ✋ says. */
export const label = () => (rest() ? REST.label : HUNT.on ? (HUNT.got ? "🚐 " + L.label.in : "🚐 WE'RE NINE · " + "WHERE TO?") : "");
hook("hud", dt => {
    if (!HUNT.on) return;
    if (town() !== HUNT.town || !ctx.foot || !ctx.foot.active) { if (ctx.state === "footRun" || ctx.state === "playing" || town() !== HUNT.town) drop(); return; }
    const W = STAND[HUNT.town], w = HUNT.walk && HUNT.got ? toWorld(W.door[0], W.door[1], {}) : null, P = ctx.foot.pos;
    if (Math.hypot(P.x - HUNT.list[0].p.obj.position.x, P.z - HUNT.list[0].p.obj.position.z) > 170) { say1(L.lost); return drop(); }
    for (const q of HUNT.list) {
        const o = q.p.obj; if (!w || q !== HUNT.walk) { q.p.update(dt, {}); continue; }
        // (the tenth: along the pavement to the van's door, and in)
        const dx = w.x - o.position.x, dz = w.z - o.position.z, l = Math.hypot(dx, dz); if (!o.visible) continue;
        if (l < 0.5) { o.visible = false; say1(pick(L.ten)); continue; }
        const v = Math.min(l, 3.1 * dt); o.position.x += dx / l * v; o.position.z += dz / l * v; q.p.face(w.x, w.z, dt, 8); q.p.update(dt, { walk: 3.1 });
    }
});
on("town:leave", () => { if (HUNT.on && !R.cur) drop(); });
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ id: "sherutTen", r: 2.6, short: "ASK", pos: () => { const q = near(); return q ? { x: q.p.obj.position.x, z: q.p.obj.position.z } : null; }, label: () => L.label.find, act: () => askOne() });
});
export const streetDebug = { force: null, ten: null, STAND, ASK, askOne, near, choices };
