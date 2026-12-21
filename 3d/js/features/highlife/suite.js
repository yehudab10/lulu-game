// features/highlife/suite.js — 🏨 LANDING 2: the TKA's top suite as a HOME. A standing booking kept through 📞 Mr. Zeitlin:
// every played night it's on, one suite night goes on THE BILLS and the front desk keeps a comp waiting for her (hotel's
// `ctx.hotel.comp({ suite, from: "standing" })` — Doris checks her in for nothing at the desk, the bill already paid it).
// Falling behind (the bills' crew-walks week) drops it: hotel's `uncomp("standing")`, the manager's letter, and the next
// time she walks into the lobby Mr. Plotkin is standing by the door to say it to her face (a person, not a pop-up).
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { SUITE } from "./data.js";
import { S, live, holy, letter, note } from "./index.js";

const st = () => (S.suite && typeof S.suite === "object" ? S.suite : (S.suite = { on: false, nights: 0, dropped: false, told: true }));
const hotel = () => (ctx.hotel && ctx.hotel.open ? ctx.hotel : null);
export const kept = () => !!st().on;
/** The desk always has her suite waiting: one standing comp at a time (unless she's in it now). */
export function ensureComp() {
    const H = hotel();
    if (!H || !st().on) return false;
    const has = (H.comps() || []).some(c => c.from === SUITE.from);
    const g = H.stay && H.stay();
    if (has || (g && g.from === SUITE.from && g.until > Date.now())) return false;
    H.comp({ nights: 1, suite: true, from: SUITE.from });
    return true;
}
export function keep() {
    if (!live() || !hotel()) return "";
    const s = st(); s.on = true; s.dropped = false; s.told = true; saveSoon();
    ensureComp(); note("suite", { on: true }); emit("highlife:suite", { on: true });
    return SUITE.kept;
}
export function letGo() {
    const s = st(); if (!s.on) return "";
    s.on = false; saveSoon();
    try { if (ctx.hotel && ctx.hotel.uncomp) ctx.hotel.uncomp(SUITE.from); } catch (e) { /* */ }
    note("suite", { on: false }); emit("highlife:suite", { on: false });
    return SUITE.let;
}
/** A played day: one more night on the bill, the comp kept waiting. */
export function night() { const s = st(); if (!s.on) return; s.nights = (s.nights | 0) + 1; ensureComp(); saveSoon(); }
/** The statement's line (and the nights counted are reset by the bill). */
export function billLine() { const s = st(), n = s.nights | 0; s.nights = 0; return n > 0 ? [`The TKA suite · ${n} night${n === 1 ? "" : "s"}`, n * SUITE.night] : null; }
export const pending = () => st().nights | 0;
/** The bills fell `UPKEEP.crewWalks` weeks behind: the hotel drops the booking. */
export function drop() {
    const s = st(); if (!s.on) return false;
    s.on = false; s.dropped = true; s.told = false; saveSoon();
    try { if (ctx.hotel && ctx.hotel.uncomp) ctx.hotel.uncomp(SUITE.from); } catch (e) { /* */ }
    letter(SUITE.manager, SUITE.dropped, SUITE.emoji, SUITE.color);
    note("suiteDropped", {}); emit("highlife:suite", { on: false, dropped: true });
    return true;
}
/** She walks into the lobby after the booking was dropped: Mr. Plotkin is at the door, once. */
export const SX = { said: null };
on("hotel:enter", () => {
    const s = st();
    if (!live() || !s.dropped || s.told || holy()) return;
    let k = 0;
    const tryIt = () => {
        const rt = current();
        if (!rt || rt.disposed || !rt.ready) { if (++k < 20) setTimeout(tryIt, 300); return; }
        s.told = true; saveSoon();
        try {
            const me = rt.lulu.obj.position, ry = rt.lulu.obj.rotation.y;
            const x = me.x + Math.sin(ry) * 1.3, z = me.z + Math.cos(ry) * 1.3;
            const p = rt.person("hlPlotkin", "npcMan", { x, z, ry: ry + Math.PI }, { name: SUITE.manager, colors: { Top: "#212121", Bottom: "#212121", Hair: "#9E9E9E" }, collide: false });
            const line = SUITE.door[Math.floor(Math.random() * SUITE.door.length)];
            SX.said = line;
            rt.say(SUITE.manager, line, { emoji: SUITE.emoji, color: SUITE.color, person: p });
        } catch (e) { console.warn("[highlife] plotkin", e); }
    };
    setTimeout(tryIt, 600);
});
export const api = { keep, letGo, kept, night, drop, ensureComp, pending, SX, get state() { return Object.assign({}, st()); } };
