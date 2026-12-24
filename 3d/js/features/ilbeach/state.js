// features/ilbeach/state.js — 🏖️ what's saved, whether it runs, what's out on the sand right now.
import { ctx } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { PL, toWorld, toLocal } from "../town/plan.js";
import { ID, SWITCH, LOT, TUNE } from "./data.js";

const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get(ID);
if (Q === "0" || Q === "off") SWITCH.on = false;
/** own: her chairs · umb: rows with umbrellas · cart · met · days: times she opened · sold: people she seated · made / best: coins, all told / in one go · nach: Nachum's patience (−4…4) · deal: he's a partner ·
 *  cold: the lifeguard's drink holds till (play s) · parties: birthdays he believed · lost: chairs his truck took · tip: Zalman's next one · play: s on the sand */
export const S = store(ID, { own: 0, umb: 0, cart: 0, met: 0, days: 0, sold: 0, made: 0, best: 0, nach: 0, deal: 0, cold: 0, parties: 0, lost: 0, tip: 0, play: 0, away: 0, told: {} });
for (const k of ["own", "umb", "sold", "made", "best", "nach", "play"]) if (!Number.isFinite(S[k])) S[k] = 0;
S.own = Math.max(0, Math.min(TUNE.cols * TUNE.rows, S.own | 0)); S.umb = Math.max(0, Math.min(TUNE.rows, S.umb | 0)); if (!S.told || typeof S.told !== "object") S.told = {};
export const save = saveSoon;
/** slots: TUNE.rows × TUNE.cols, null | { who: null | { type, n, name, until, hat, top, bot, skin, k (grown 0…1) }, towel } · carry: chairs in her arms · open: the rope is up · eye 0…100+ */
export const V = { slots: Array(TUNE.rows * TUNE.cols).fill(null), carry: 0, open: false, eye: 0, served: 0, take: 0, next: 6, q: [], insp: null, busy: false, dirty: true, log: [], force: {}, warned: 0 };
export const log = (ev, d = {}) => { V.log.push(Object.assign({ ev }, d)); if (V.log.length > 90) V.log.shift(); };
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && ctx.enabled(ID) && !dina() && !(ctx.G && ctx.G.tutorial);
export const here = () => live() && !!(ctx.town && ctx.town.active && ctx.town.id === LOT.town);
export const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
export const free = () => onFoot() && !ctx.dialogOpen && !V.busy && ctx.foot.phase === "walk" && !(ctx.foot.chasing || (ctx.law && ctx.law.chasing));
export const hour = () => { if (V.force.hour != null) return V.force.hour; try { return ctx.il.ilHour(); } catch (e) { return 12; } };
export const holy = () => { if (V.force.holy != null) return V.force.holy; try { return !!ctx.il.shabbosIL(); } catch (e) { return false; } };
const rain = () => !!(ctx.atmos && /rain|snow|storm/.test(ctx.atmos.weather || ""));
/** Is the beach in business: daylight, dry, a weekday (a late Friday packs up early by itself: Shabbos comes in). */
export const beachOpen = () => !holy() && !rain() && hour() >= 5.5 && hour() < 19.2;
/** The crowd by the hour: dawn is for the brave, noon is everybody. */
export const crowdAt = h => (h < 7 ? 0.45 : h < 9 ? 0.75 : h < 17 ? 1 : 0.7);
export const local = () => (onFoot() ? toLocal(ctx.foot.pos.x, ctx.foot.pos.z, {}) : null);
export const W = (x, z) => toWorld(x, z, {});
export const yaw = h => h + PL.ROT;
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const roll = () => (V.force.roll != null ? V.force.roll : Math.random());
export const fill = (t, v = {}) => String(t || "").replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
export const herSay = (t, sec = 2.4) => { try { if (ctx.foot && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, sec, { own: true }); } catch (e) { /* not on foot */ } };
export const text = o => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text(Object.assign({ need: true, dur: 5 }, o)); } catch (e) { console.warn("[ilbeach] text", e); } };
export const LETTER = "ABCDE";
export const slotAt = i => ({ r: Math.floor(i / TUNE.cols), c: i % TUNE.cols, x: LOT.x + (i % TUNE.cols) * TUNE.gapX, z: LOT.rowZ[Math.floor(i / TUNE.cols)] });
export const chairsOut = () => V.slots.reduce((n, s) => n + (s ? 1 : 0), 0);
export const seated = () => V.slots.reduce((n, s) => n + (s && s.who ? 1 : 0), 0);
/** The rows with chairs in them, from the water back. */
export const rowsOut = () => { const o = []; for (let r = 0; r < TUNE.rows; r++) for (let c = 0; c < TUNE.cols; c++) if (V.slots[r * TUNE.cols + c]) { o.push(r); break; } return o; };
/** n free chairs side by side in row r → their slots, or null (end: starting from a row's end) */
export function side(r, n) { for (let c = 0; c + n <= TUNE.cols; c++) { let ok = true; for (let k = 0; k < n; k++) { const s = V.slots[r * TUNE.cols + c + k]; if (!s || s.who || s.towel) { ok = false; break; } } if (ok) return Array.from({ length: n }, (_, k) => r * TUNE.cols + c + k); } return null; }
export const shade = r => rowsOut().indexOf(r) >= 0 && rowsOut().indexOf(r) < S.umb;
