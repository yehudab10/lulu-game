// features/latelulu/street.js — 🚪 the two doors on the street: the stairs beside Pickle Paradise (Avenue J), only for Lou; the Avenue M Ballroom's front, only on the night of it.
import { ctx, on } from "../../core/ctx.js";
import { S, live, gone, holy, note } from "./index.js";
import { L, ROOM, EVENING } from "./data.js";
import "./rooms.js";
import "./swan.js";
import { WY, start, cars } from "./ways.js";
import { waiting } from "./auction.js";
import "./counter.js";
import { townDebug } from "./town.js";
import { page, newFace, talk } from "./links.js";
import { evenings, come, leave } from "./friends.js";

const D = { room: null, hall: null, town: "" };
/** The shop's front (it moves with the street: looked up once a visit); the stairs are a step beside its door. */
function room() {
    if (!ctx.town || !ctx.town.active || ctx.town.id !== "midwood") { D.room = null; D.town = ""; return null; } if (D.room && D.town === "midwood") return D.room; const SF = ctx.storefronts, l = SF && SF.debug ? SF.debug.F.list : []; const f = l.find(q => q.door && q.st && q.st.named === "PICKLE PARADISE") || l.find(q => q.door && /PICKLE/.test(q.name || "")); if (!f) return null;
    const nx = f.door.nx || 0, nz = f.door.nz || 0; D.town = "midwood"; return (D.room = { x: f.door.x - nz * 1.9, z: f.door.z + nx * 1.9 });
}
const hall = () => { const s = ctx.town && ctx.town.active && ctx.town.id === "midwood" && ctx.town.spot ? ctx.town.spot("simchaHall") : null; if (!s) return null; const nx = s.nx || 0, nz = s.nz != null ? s.nz : 1; return { x: s.x + nx * 0.6 - nz * 1.7, z: s.z + nz * 0.6 + nx * 1.7 }; };
/** The evening is on: only for Lou, only once she's invited, never on Shabbos / Yom Tov. */
export const tonight = () => (S.step === "evening" && gone() && !holy()) || waiting();
export function enter(id, at) {
    const I = ctx.interiors && ctx.interiors[id]; if (!I || !live()) return false; let door = null; if (at) try { const n = ctx.world.road.nearest(at.x, at.z, ctx.car.s, {}); door = { id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; } catch (e) { /* she comes out where she went in */ }
    note("enter", { id }); if (ctx.foot && ctx.foot.handoff && ctx.state === "footRun") return ctx.foot.handoff(id, door); I.enter({ exit: () => import("../../core/ctx.js").then(c => c.setState("footRun", { resume: "interior" })), door: id, from: "foot" }); return true;
}
on("town:enter", () => { D.room = null; }); on("town:leave", () => { D.room = null; });
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ pos: () => (gone() ? room() : null), r: 1.7, label: () => `🥒 ${L.door}`, act: () => enter(ROOM, room()) });
    ctx.foot.addSpot({ pos: () => (tonight() ? hall() : null), r: 2.0, label: () => (waiting() ? `🔨 ${L.auctionDoor}` : `🎤 ${L.evDoor}`), act: () => { leave(); return enter(EVENING, hall()); } });
    // (a friend's evening is on: the same front, and she sits down next to Lou)
    let E = null; ctx.foot.addSpot({ pos: () => { if (tonight() || !(ctx.party && ctx.party.active)) return null; E = evenings()[0] || null; return E ? hall() : null; }, r: 2.0, label: () => `🎤 ${L.evVisit(E ? E.name : "")}`, act: () => { if (!E) return false; come(E); return enter(EVENING, hall()); } });
});
export const streetDebug = { room, hall, enter, tonight };
ctx.late.debug.street = streetDebug; ctx.late.debug.town = townDebug; ctx.late.page = page; ctx.late.talk = talk; ctx.late.debug.newFace = newFace; ctx.late.debug.ways = { WY, start, cars };
