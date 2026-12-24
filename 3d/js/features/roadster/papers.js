// features/roadster/papers.js — 📄 City Hall, the Permits window: an honest paper (three stamps on three different days, dear) or the names of three other drawers.
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { addWindowHook } from "../cityhall/lobby.js";
import { buyExtra } from "../garage/buy.js";
import { NL } from "./places-data.js";
import { HALL, PAPERS } from "./data.js";

export const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
/** One stamp. → "stamped" | "wet" | "have" | "poor" */
export function stamp(S, d = today()) {
    const P = PAPERS.permit; if (S.permit >= P.stamps) return "have"; if (S.permit > 0 && S.stampDay === d) return "wet"; if (!buyExtra("permit", "luftmensch", P.price).ok) return "poor";
    S.permit++; S.stampDay = d; S.spent = (S.spent || 0) + P.price; saveSoon(); if (S.permit >= P.stamps) { S.paper = null; emit("roadster:permit", {}); } return "stamped";
}
/** Another drawer. → "sold" | "poor" */
export function drawer(S, kind) { const P = PAPERS[kind]; if (!P || P.miss == null) return "poor"; if (!buyExtra("paper", kind, P.price).ok) return "poor"; S.paper = { kind, used: 0 }; S.papers = (S.papers || 0) + 1; S.spent = (S.spent || 0) + P.price; saveSoon(); emit("roadster:paper", { kind, phase: "bought" }); return "sold"; }
export function initPapers(S, mine) {
    addWindowHook("permits", async (rt, who, name) => {
        if (!mine()) return false; const o = { emoji: "📝", person: who, color: "#6D4C41" };
        for (let ask = HALL.ask; ;) {
            const n = PAPERS.permit.stamps, rows = [S.permit >= n ? null : ["honest", HALL.honest(S.permit + 1)], ["else", HALL.else_], ["no", HALL.no]].filter(Boolean), i = await rt.choose(name, ask, rows.map(r => r[1]), o); if (rt.disposed || i < 0 || rows[i][0] === "no") return true;
            if (rows[i][0] === "honest") { if (S.hot) { await rt.say(name, NL.city, o); return true; } const r = stamp(S); if (r === "stamped" && S.permit === 1) await rt.say(name, HALL.honestFirst, o); await rt.say(name, r === "stamped" ? HALL.stamped(S.permit) : r === "wet" ? HALL.tooSoon : r === "poor" ? HALL.poor : HALL.have, o); return true; }
            if (S.permit >= n) { ask = HALL.have; continue; } const K = ["boat", "copter", "mower"], j = await rt.choose(name, HALL.else2, [...K.map(k => HALL.rows[k](PAPERS[k].price)), HALL.no], o); if (rt.disposed || j < 0 || j >= K.length) return true;
            const r = drawer(S, K[j]); await rt.say(name, r === "sold" ? HALL.sold[K[j]] : HALL.poor, o); return true;
        }
    }, 6, () => (mine() ? HALL.offer : null));
}
