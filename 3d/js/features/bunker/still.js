// features/bunker/still.js — 🗿 a face that doesn't move, for two days she plays: hers really holds still (the new Lulu's eyes and mouth, `lulu/newlulu.js › p.still`), she talks
// without m, b and p, and people see it. The days, too: what she's had wears off here.
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { holyNow } from "../storefronts/hours.js";
import * as D from "./fdata.js";

export const FS = store("forever", D.blank()); D.clean(FS);
export const FF = { holy: null };
export const alive = () => D.SWITCH.on && !(ctx.G && ctx.G.mode === "dina") && !/^dina/.test(ctx.state || "");
export const closed = () => (FF.holy != null ? FF.holy : holyNow());
export const still = () => alive() && D.isStill(FS);
const pick = a => a[Math.floor(Math.random() * a.length)], dayKey = () => { const d = ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : new Date().toDateString(); return String(d); };
const mark = on_ => { const L = [ctx.foot && ctx.foot.person, current() && current().lulu]; for (const p of L) if (p) p.still = on_; };
let t = 0; hook("tick", dt => {
    if ((t -= dt || 0.016) > 0) return; t = 0.5; if (!alive()) return mark(false); const s = still(); mark(s);
    const off = D.newDay(FS, dayKey()); if (off.length || FS.day !== was) { was = FS.day; saveSoon(); } if (off.includes("still")) { emit("bunker:thaw", {}); line = pick(D.F.jar.back); }
    if (line && ctx.state === "footRun" && ctx.foot && ctx.foot.active && !ctx.dialogOpen && ctx.foot.person) { ctx.foot.person.act("cheer"); ctx.foot.say(ctx.foot.person.obj, line, 3.4); line = ""; }
}); let was = FS.day, line = "";
// what she says comes out stiff; the people in a room try to read her
on("interior:enter", e => {
    const rt = current(), id = e && e.id; if (!rt || !alive()) return; const age = D.ageNow(FS), st = still(); if (!st && !age) return;
    if (st) { const b = rt.bubble; rt.bubble = function (text, at, ...a) { return b.call(this, at === rt.lulu.obj ? D.stiff(text) : text, at, ...a); }; }
    if (id === D.PLACES.fish.id || id === D.PLACES.longer.id || id === "bunker" || id === "schmaltz" || /^shul/.test(id)) return; const key = id + ":" + (st ? "s" + FS.still : "a" + FS.ageTill); if (FS.seen[key]) return;
    const ima = rt.byId.ima && id === "luluHome", who = ima ? rt.byId.ima : ["server", "bartender", "clerk", "owner", "sheldon", "teller", "deskcop", "getzel", "zelig", "receptionist", "cashier"].map(k => rt.byId[k]).find(Boolean); if (!who) return; const l = ima ? D.F.room.ima[st ? "still" : age] : st ? pick(D.F.room.still) : ""; if (!l) return;
    rt.timers.push({ once: true, t: 7.5, gate: false, fn: () => { if (rt.disposed || rt.busy || (rt.lineUp && rt.lineUp.till > rt.t)) return; FS.seen[key] = 1; saveSoon(); who.p.act("look"); rt.bubble(l, who.p.obj, Math.max(3.6, l.length / 16), { hold: true }); } });
});
on("boot", () => { try { for (const [k, when] of [["still", still], [23, () => alive() && D.ageNow(FS) === 23], [18, () => alive() && D.ageNow(FS) === 18], [104, () => alive() && D.ageNow(FS) === 104]]) ctx.react.addLine({ get line() { return pick(D.F.street[k]); }, when }); } catch (e) { /* no react */ } });
