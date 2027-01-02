// ─────────────────────────────────────────────────────────────────────────
//  features/bunker — 🛖 THE BUNKER, AND LIVING FOREVER (roadmap 101, ci/bunker; ON, `?bunker=0` off). LOWER LAKEWOOD, "a gated community; the gate is on
//  top": a salesman who believes every word, her own hatch, and a room under it that grows. What is coming? IT. Nobody ever says more.
//
//  data.js every word + number · rules.js the rules (pure) · state.js her save · lot.js what stands on Route 9 · climb.js down + up the hatch ·
//  mendy.js the two who sell · people.js + list.js + word.js the guest list: who's on it, the clipboard, what they all say · drilldata.js + drill.js the evening underground · kit.js the drawing board · room.js the inside · walls.js its shell · wings.js what she adds · scope.js / film.js / bowl.js to play
//  💧 LIVING FOREVER: fdata.js words + rules · avenue.js the two doors · clinic.js the room, dressed twice · care.js what's done to her · still.js the face that holds still
//  ctx.bunker = { on, own, plot, has(part), enter(), debug } · events bunker:bought / used / dug / moved / fixed / down / up / part…
//  Only sinks. Hers alone (like her house): friends see her climb in. Nothing in Dina's mode; nobody sells on Shabbos / Yom Tov.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit, hook, setState } from "../../core/ctx.js";
import { SWITCH, ROOM, L, PLOTS } from "./data.js";
import { SV, LS, live, rest, R, F, saveSoon } from "./state.js";
import * as Lot from "./lot.js";
import * as Climb from "./climb.js";
import * as Talk from "./mendy.js";
import * as Room from "./room.js";
import * as Walls from "./walls.js";
import * as Word from "./word.js";
import * as List from "./list.js";
import * as Drill from "./drill.js";
import * as Still from "./still.js";
import * as Avenue from "./avenue.js";
import * as Clinic from "./clinic.js";
import * as FD from "./fdata.js";
import * as K from "../coneypark/kit.js";
import { ensureModels } from "../../models.js";

const S = Lot.S, foot = () => !!(ctx.foot && ctx.foot.active && ctx.state === "footRun"), free = () => live() && S.group && !S.busy && !S.talking && foot();
const V = {};
const place = (n, out = 1.55) => { const [x, z] = Climb.at(n); return Lot.world(x, 0, z + out, V[n] || (V[n] = Lot.world(0, 0, 0))); };
/** Down into the room. show: Mendy's own, with everything in it. */
export async function enter(show = false, drill = false) {
    const I = ctx.interiors[ROOM], n = show ? "show" : Lot.herPlot(); if (!I || !free() || !n) return false; const tail = !!(ctx.perks && ctx.perks.tailed && ctx.perks.tailed()); I.warm(); const p = place(n); let door = null;
    try { const q = ctx.world.road.nearest(p.x, p.z, ctx.car.s, {}); door = { id: ROOM, s: q.s, d: q.d, side: Math.sign(q.d) || 1 }; } catch (e) { return false; }
    const who = drill ? Drill.need() : show ? [] : Drill.needStay(), M = who.length ? ensureModels(who).catch(() => { }) : null; if (!await Climb.down(n)) return false; if (M) await M; Room.dress({ show, n, drill, tail }); emit("bunker:down", { show }); if (ctx.foot.handoff && ctx.foot.handoff(ROOM, door)) return true; Climb.up(n); return false;
}
// back up: the picture returns with her on the ladder (busy from the moment she's out of the room: for the one frame before her ladder she was free, a talk begun then took the climb's place, and her hatch never opened again)
on("interior:exit", e => { if (e.id !== ROOM || !S.group) return; const n = Room.CUR.n; let tries = 0; S.busy = true; const go = () => { if (ctx.state === "footRun" && S.group) { const o = ctx.foot.obj; if (o) o.position.y = -1.75; Climb.up(n); emit("bunker:up", {}); } else if (tries++ < 40) requestAnimationFrame(go); else S.busy = false; }; go(); });
Talk.onGo(w => { if (w === "show") enter(true); if (w === "drill") enter(false, true); });

const spots = [
    { r: 2.7, first: true, short: "TALK", pos: () => (free() && S.folk.mendy ? Lot.world(S.folk.mendy.home.x, 0, S.folk.mendy.home.z) : null), label: () => (SV.met ? "💬 MENDY" : "💬 THE MAN IN SUNGLASSES"), act: () => Talk.mendy() },
    { r: 2.2, first: true, short: "PSST", pos: () => (free() && S.folk.zalmen && !SV.own ? Lot.world(S.folk.zalmen.home.x, 0, S.folk.zalmen.home.z) : null), label: () => "🤫 PSST", act: () => Talk.zalmen() },
    { r: 1.9, short: "CLIMB DOWN", door: true, pos: () => (free() && Lot.herPlot() ? place(Lot.herPlot()) : null), label: () => "🛖 CLIMB DOWN", act: () => enter() },
    { r: 1.9, short: "CLIMB DOWN", door: true, pos: () => (free() && !rest() ? place("show") : null), label: () => "🛖 THE SHOW BUNKER", act: () => enter(true) },
    { r: 1.8, short: "KNOCK", pos: () => { if (!free()) return null; const p = ctx.foot.pos; for (const q of PLOTS) if (q.who && q.n !== Lot.herPlot()) { const w = place(q.n); if (Math.hypot(w.x - p.x, w.z - p.z) < 1.8) { V.k = q.n; return w; } } return null; }, label: () => { const q = PLOTS[V.k - 1]; return q ? `✊ KNOCK · ${q.who}` : "✊ KNOCK"; }, act: () => knock(V.k) },
];
/** The neighbors: they're down there, and they'd like it to stay that way. */
function knock(n) {
    const e = S.eyes.find(q => q.n === n), o = ctx.foot.obj; if (ctx.foot.person) ctx.foot.person.act("reach"); K.noise(0.05, 0.16, 700); setTimeout(() => K.noise(0.05, 0.16, 700), 170); if (e) e.duck = 1;
    const said = L.knock[n] || L.knock.any; V.kn = (V.kn | 0) + 1; setTimeout(() => { const l = S.lids[n]; if (l && S.group) K.say(l, said[V.kn % said.length], 3.4); else if (o) K.say(o, "Nobody. Or somebody very quiet.", 2.6); }, 700);
}
on("boot", () => { if (!ctx.foot || !ctx.foot.addSpot) return; for (const s of spots) ctx.foot.addSpot(s); ctx.foot.addSpot(Word.spot); Lot.LIVE.push(Word.tick);
    try { ctx.pins.add({ id: "lakewood:bunker", name: "Lower Lakewood", icon: "🛖", cat: "town", town: "lakewood", local: [10, -58], get sub() { return SV.own ? "your hatch · Mendy digs" : "bunkers · the gate is on top"; }, hidden: () => !live() }); } catch (e) { /* no pins */ }
    // 🖼️ her own walls down there take a picture (features/gallery). The show bunker is Mendy's; while everybody's down there nobody hangs anything
    try { if (ctx.art && ctx.art.addPlace) ctx.art.addPlace({ id: "bunker", room: ROOM, key: () => (live() && SV.own && !Room.CUR.show ? "bunker:main" : null), list: () => (SV.own ? [{ key: "bunker:main", name: "the bunker" }] : []), edit: () => !Room.CUR.drill, avoid: () => Object.values(Walls.ARCH).map(A => ({ x0: A.s * Walls.W - 0.5, x1: A.s * Walls.W + 0.5, z0: A.z - Walls.AW - 0.6, z1: A.z + Walls.AW + 0.6 })) }); } catch (e) { console.error("[bunker] art", e); }
});
let near = 0; hook("hud", dt => { near -= dt || 0.03; if (near > 0) return; near = 1; if (foot() && S.group && S.dist < 24 && ctx.interiors[ROOM]) ctx.interiors[ROOM].warm(); });

ctx.bunker = {
    get on() { return live(); }, get own() { return live() ? SV.own : ""; }, get plot() { return Lot.herPlot(); },
    /** Has she had it dug? "scope" | "kugel" | "cellar" | "cinema" | "lane" */
    /** The guest list: { on: [ids], names: [her eleven beds], signed } */
    get list() { return { on: LS.on.slice(), names: R.plates(LS), signed: LS.signed }; }, onList: id => live() && LS.on.includes(id),
    has: id => live() && !!SV.own && SV.parts.includes(id), enter,
    /** 💧 Living forever: is her face holding still · how old she is these days (0 = nobody asks) */
    get still() { return Still.still(); }, get age() { return Still.alive() ? FD.ageNow(Still.FS) : 0; },
    debug: { FD, Still, Avenue, Clinic, FS: Still.FS, SWITCH, SV, LS, S, F, R, Lot, Word, List, Drill, Climb, Talk, Room, Walls, spots, saveSoon, build: Lot.build, reset() { Object.assign(SV, R.blank()); Object.assign(LS, R.blankList()); Word.gone(); saveSoon(); if (S.group) Lot.build(); } },
};
