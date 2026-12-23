// features/gala/life.js — 🚗 WHAT HAPPENED TO IT: every car of hers has a file. From now on it's kept as it happens (what it hit, where it
// was towed from, the day it ran dry, a perfect parallel park); the one she had before the file began starts with what the scrapbook
// remembers. Big Mottel reads from it at its birthday (party.js). Listens only; nothing is asked of any other feature.
import { ctx, on } from "../../core/ctx.js";
import { shared, saveSoon } from "../../core/save.js";
import { SKINS } from "../../car.js";

let S = null, day = () => 0;
const sel = () => { const k = shared.get().selectedSkin; return SKINS[k] ? k : "pink"; }, stat = id => { try { return (shared.get().stats || {})[id] | 0; } catch (e) { return 0; } };
/** Days she had played before the file began (features/power counts them). */
const playedBefore = () => { try { return Math.max(0, ctx.power.debug.S.played | 0); } catch (e) { return 0; } };
export const nameOf = k => (SKINS[k] ? SKINS[k].name : "The car");
export const owned = () => { const L = (shared.get().ownedSkins || ["pink"]).filter(k => SKINS[k]), k = sel(); return [k].concat(L.filter(x => x !== k)); };
export function fileOf(k = sel()) {
    if (!S.cars || typeof S.cars !== "object") S.cars = {}; let c = S.cars[k]; if (c) return c; const first = !Object.keys(S.cars).length;
    c = S.cars[k] = { at: day(), old: 0, crash: 0, dent: 0, tow: 0, dry: 0, chase: 0, out: 0, park: 0, close: 0, tank: 0, party: null };
    if (first) Object.assign(c, { old: Math.min(60, playedBefore()), crash: stat("crashes"), tow: stat("carsTowed"), park: stat("perfectParks"), tank: stat("gasStops"), close: stat("closeCalls") }); saveSoon(); return c;
}
const add = (f, k) => { try { fileOf(k)[f]++; saveSoon(); } catch (e) { /* no save yet */ } };
/** How old: played days with her (a car she already had: what the scrapbook says). 1 … */
export const ageOf = k => { const c = fileOf(k); return Math.max(1, day() - c.at + 1 + (c.old | 0)); };
export function life(save, today, live) {
    S = save; day = today; let hit = 0; const drive = () => live() && !(ctx.foot && ctx.foot.active);
    on("crash", e => { if (drive() && e && e.impact > 6 && ctx.time - hit > 2) { hit = ctx.time; add("crash"); } }); on("carcare:dent", e => live() && add("dent", e && SKINS[e.key] ? e.key : undefined)); on("cars:tow", e => live() && add("tow", e && SKINS[e.key] ? e.key : undefined)); on("fuel:empty", e => { if (live() && e && e.act === "dry") add("dry", SKINS[e.key] ? e.key : undefined); });
    on("cop:chase", e => { if (drive() && e && e.active) add("chase"); }); on("impound:breakin", e => { if (live() && e && /^drive$/.test(String(e.phase))) add("out"); }); on("closeCall", () => { if (drive()) add("close"); }); on("stat", e => { if (!live() || !e) return; if (e.id === "perfectParks") add("park"); if (e.id === "gasStops") add("tank"); });
}
/** What's in the file that can be told out loud. good: it's proud · else it would rather you didn't. */
export function facts(k, F) { const c = fileOf(k), n = { crash: c.crash, dent: c.dent, tow: c.tow, dry: c.dry, chase: c.chase, out: c.out, park: c.park, close: c.close, tank: c.tank, age: ageOf(k), quiet: 1 }; return F.filter(f => (n[f.id] | 0) >= (f.min || 1)).map(f => Object.assign({ n: n[f.id] | 0 }, f)); }
