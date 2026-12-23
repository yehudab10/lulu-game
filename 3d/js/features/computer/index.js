// ─────────────────────────────────────────────────────────────────────────
//  features/computer — 💻 HER COMPUTER (roadmap 93, ci/computer; the plan: 3d/docs/next/ci-computer.md)
//
//  The owner: "a computer … a little more sophisticated than the in-game phone. And to make apps, you would have to use the computer. But you would
//  still need a newer phone to test apps." PART (a): the laptop on the desk in her room is real. She sits down, the lid opens, and a wide screen comes up
//  with everything that MAKES apps (features/apps draws it: Steps, Pip, "Describe it", Mrs. Kern's lessons, sending one in, Review), the app running in a
//  phone drawn beside its code. The phone keeps using, getting and testing apps.
//
//   data.js    THE SWITCH, the brand (Dreidel, made up), where computers stand, the words
//   model.js   the laptop and the desk computer in 3D (one small picture on the screen, painted when it lights up)
//   places.js  which room has one, the nearest one
//   screen.js  the wide screen: a menu card like the phone (finger, mouse, keys, pad), the game paused behind it;  style.js  its look
//
//  Nobody is shut out: every player has the laptop from the first minute, and there is a computer for everybody in the greenhouse, both City Halls, the Kollege,
//  the hotel by JFK and the hotels in Israel. Never a coin. Not in Dina's mode (features/apps isn't there). Closed = nothing runs.
//  ctx.computer = { on, open(arg) (at the computer of the room she is in: she sits down first) → bool, close(), isOpen, row(o) → html, go() → a line, here(), debug }
//      arg: { school } a lesson · { send: draft id } · { make: draft id }
//  events  computer:sit { place } · computer:open · computer:close { how }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit } from "../../core/ctx.js";
import { tween } from "../../core/tween.js";
import { current } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { standUp } from "../usables/index.js";
import { CUR } from "../realestate/house.js";
import { isShut } from "../campus/life.js";
import { PLACE } from "../appschool/data.js";
import { colourOf, esc } from "../apps/ui.js";
import { SWITCH, ID, PLACES, L } from "./data.js";
import { build } from "./model.js";
import { placeOf, nearest, words, around } from "./places.js";
import { CS, open as openScreen, close, back, canOpen, api, TOP } from "./screen.js";

const live = () => SWITCH.on && ctx.enabled(ID) && !!ctx.apps && ctx.apps.on && !ctx.apps.held && !(ctx.G && ctx.G.mode === "dina");
// her own home (features/realestate): hers to live in, not a viewing, a visit or a tenant's
const mine = PLACES.find(p => p.id === "mine"); mine.when = rt => CUR.mode === "owner" && !(rt.data.V && rt.data.V.tenant);
// the hotels / hostels of the town she is in, in Israel (features/ilhotel puts them on her Map)
for (const [id, ic] of [["ilhotel", "🛎️"], ["ilhostel", "🛏️"]]) PLACES.find(p => p.id === id).pins = () => ctx.pins.list().filter(p => /^ilhotel:/.test(p.id) && p.icon === ic && !(p.hidden && p.hidden())).map(p => p.id);
PLACES.find(p => p.id === "green").open = () => !isShut();          // (Shabbos: "the plants are also resting")
/** The computer in the room she is in (or null). */
const here = () => { const rt = current(); return rt && !rt.disposed && rt.data.computer ? rt.data.computer : null; };

// ── one in a room ────────────────────────────────────────────────────────────────────────────────────────────────────
function place(rt) {
    const P0 = placeOf(rt); if (!P0 || rt.data.computer) return;
    const P = Object.assign({}, P0, typeof P0.spot === "function" ? P0.spot(rt) : {}); if (P.set !== "own" && !Number.isFinite(P.x)) return; const C = build(rt, P); rt.data.computer = C; C.rt = rt; C.arg = null;
    const act = { id: "computer", x: C.stand[0], z: C.stand[1], r: 1.05, label: s => (s ? "🧍 Stand up" : "💻 " + P.label) };
    if (ctx.enabled("usables") && ctx.usables) C.u = ctx.usables.attach(rt, Object.assign({ kind: "sit", what: "computer", obj: C.g, seat: C.seat, col: C.col, onUse: (r, u, next) => { if (next) sat(C); } }, act));
    if (C.u) C.u.used = 1;          // (no "…ahh. Comfy." over the screen that is about to open)
    if (!C.u) rt.hot({ id: "use_computer", x: act.x, z: act.z, r: act.r, label: act.label(0), action: () => sat(C) });
}
/** She is on the chair: the lid opens, the screen lights, the wide screen comes up. */
function sat(C) {
    const rt = C.rt; emit("computer:sit", { place: C.P.id }); C.light(true); if (C.lid) tween(C.lid, { "rotation.x": C.open }, { dur: 0.42, ease: "out", key: "lid" });
    tone(392, 0.09, "triangle", 0.05, 523); tone(523, 0.12, "triangle", 0.05, 0, 0.12); let n = 0;
    const go = () => {
        if (rt.disposed || (C.u && rt.data.sitting !== C.u)) return dark(C);          // (she got up again on the way)
        if (n++ > 60) return dark(C);
        const a = C.arg; if (!canOpen() || !openScreen(a, how => up(C, how))) return void rt.timers.push({ once: true, t: 0.1, gate: false, fn: go }); C.arg = null;
    };
    rt.timers.push({ once: true, t: 0.5, gate: false, fn: go });
}
function dark(C) { C.arg = null; C.light(false); if (C.lid) tween(C.lid, { "rotation.x": C.shut }, { dur: 0.35, ease: "inOut", key: "lid" }); }
function up(C, how) { if (C.rt.disposed) return; dark(C); if (C.u && C.rt.data.sitting === C.u) { standUp(C.rt, { stay: true }); const o = C.rt.lulu.obj; o.position.x = C.u.x; o.position.z = C.u.z; o.rotation.y = Math.atan2(C.seat.x - C.u.x, C.seat.z - C.u.z); } }          // (beside the chair at once: the screen was in front of it)

/** Open the computer of the room she is in, on something. From anywhere else: false (the phone's row shows the way). */
function open(arg = null) {
    if (!live()) return false; if (CS.open) return false; const C = here(); if (!C || !canOpen() || C.rt.leaving) return false;
    if (!C.u || C.rt.data.sitting === C.u) { C.arg = arg; sat(C); return true; }
    walk(C).then(ok => { if (ok) { C.arg = arg; ctx.usables.use(C.rt, C.u); } }); return true;
}
/** She walks over to it first when she stands somewhere else in the room (P.way: round the furniture). → is she there, and free? */
async function walk(C) {
    const rt = C.rt, o = rt.lulu.obj.position, far = (x, z) => Math.hypot(o.x - x, o.z - z), ok = () => !rt.disposed && !rt.leaving && !ctx.dialogOpen && !CS.open && !rt.data.sitting;
    if (rt.auto || C.walking) return false; C.walking = true;
    try { if (far(C.u.x, C.u.z) > 1.4) for (const [x, z] of (C.P.way || []).concat([[C.u.x, C.u.z]])) { if (far(x, z) > 0.4) await rt.walkTo(x, z, 2.5); if (!ok()) return false; } } finally { C.walking = false; }
    return ok();
}
on("interior:enter", () => { const rt = current(); if (rt && live()) try { place(rt); } catch (e) { console.error("[computer] place", e); } });
// (whatever takes her out of the room takes the screen with it: a deportation, a skip, the title)
on("state", ({ to }) => { if (CS.open && to !== "interior") close("gone"); });

ctx.computer = {
    get on() { return live(); }, get isOpen() { return CS.open; },
    open, close: () => close(), here: () => { const C = here(); return C ? C.P.id : null; },
    /** The phone's one row: making is at a computer now, and where the nearest is. o: { lesson: she is in the middle of one } */
    row: (o = {}) => `<button class="btn lp-row pa-row" data-wide="1" data-way="1" id="pcWay"><span class="pa-tile" style="--c:${colourOf("#6C7BD9")}">${TOP}</span><span class="lp-tx"><b>${L.row}</b><small>${esc(here() ? L.here : words(o))}</small></span></button>`,
    /** She touched it: the nearest goes on her Map. → what to tell her */
    go() { if (here()) return L.here; const n = nearest(); if (n.pin && ctx.pins && ctx.pins.arrivedAt && ctx.pins.arrivedAt(n.pin)) return L.door; return n.pin && ctx.pins && ctx.pins.ping && ctx.pins.ping(n.pin, { from: ID }) ? L.map : L.nomap(n.near); },
    debug: { CS, SWITCH, PLACES, place, here, nearest, around, api, back, sat },
};
// the lessons follow (appschool/data.js › PLACE)
Object.defineProperty(PLACE, "desk", { get: live, configurable: true });
