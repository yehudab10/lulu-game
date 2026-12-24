// features/oneinch/state.js — what is kept, which door it is, the nights going by, and the small helpers.
import { ctx, emit, on, hook } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { holyNow } from "../storefronts/hours.js";
import { ID, SWITCH, TOWN, GRUB } from "./data.js";
import * as R from "./rules.js";

if (typeof location !== "undefined" && /[?&]oneinch=(0|off)/.test(location.search)) SWITCH.on = false;
export { R, wallet, saveSoon };
export const S = store(ID, R.blank()); R.clean(S);
/** Test + trailer knobs: holy · night. */
export const F = { holy: null, night: null };
export const live = () => SWITCH.on && !!ctx.realestate && !!ctx.homes && !(ctx.G && ctx.G.mode === "dina") && !/^dina/.test(ctx.state || "");
export const rest = () => (F.holy != null ? F.holy : (() => { try { return holyNow(); } catch (e) { return false; } })());
export const night = () => (F.night != null ? F.night : !!(ctx.atmos && ctx.atmos.night > 0.5));
export const inTown = () => !!(ctx.town && ctx.town.active && ctx.town.def && ctx.town.def.id === TOWN);
export const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const fmt = n => Math.round(n).toLocaleString("en-US");
export const fill = (t, v = {}) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
export const herSay = (t, sec = 3) => { try { ctx.foot.say(ctx.foot.obj, t, sec, { own: true }); } catch (e) { /* not on foot */ } };
export function spend(n) { if (n <= 0) return true; if (!wallet.spend(n)) return false; H.toast(`−${fmt(n)} 💰`, "red"); return true; }
export function did(what, d = {}) { saveSoon(); emit("oneinch:" + what, d); }
/** A line of a pool, one after another. */
export const next = (k, L) => { const n = S.said[k] | 0; S.said[k] = n + 1; return L[n % L.length]; };

// ── the door ──
export const rec = () => { try { return S.id && ctx.realestate.home(S.id); } catch (e) { return null; } };
/** It's his (not hers yet). */
export const his = () => !!S.id && S.end !== "" ? S.end !== "bought" && !ctx.realestate.owns(S.id) : !!S.id;
/** One house in Midwood, the same for everybody: a walk from her own home, picked by the street plan alone. (A real player owns it by now: the next one on the same list; what
 *  she has done so far comes along.) */
function choose() {
    const RE = ctx.realestate, HM = ctx.homes, L = HM.homes().filter(h => { let r = null; try { r = RE.home(h.key); } catch (e) { /* */ } return r && r.ap && r.price > 0 && (!r.family || h.key === S.id) && !RE.ownerOf(h.key) && (!h.status || h.status === "listed"); });
    const home = ctx.town.spot && (ctx.town.spot("home") || ctx.town.spot("luluHome")), far = h => (home ? Math.hypot(h.ap.x - home.x, h.ap.z - home.z) : 80), P = L.map(h => ({ h, d: far(h), r: RE.home(h.key) })).filter(q => q.d > 32).sort((a, b) => Math.abs(a.d - 75) + R.h01(a.h.key) * 60 - Math.abs(b.d - 75) - R.h01(b.h.key) * 60);
    const q = P.find(x => x.r.price < 16000) || P[0]; return q ? q.h.key : "";
}
/** The household behind it: him, alone, with everything where he put it. (homes' own record, dressed as his.) */
export function household() {
    const r = rec(); if (r) r.family = his() && live();      // (never on the market, never a wreck: he isn't selling. Real estate's own word for it)
    let h = null; try { h = ctx.homes.debug.byId(S.id); } catch (e) { return false; } if (!h) return false; if (h.oneinch) return true; if (!his()) return false;
    h.oneinch = true; h.name = "Grubman"; h.cast = ["dad"]; h.names = { dad: GRUB.name }; h.colors = Object.assign({}, h.colors, { dad: GRUB.home }); h.traits = []; h.dark = false; h.scenes = SCENES; h.scene = () => (S.end === "likes" ? "grubGuest" : night() ? (R.guard(S).sits ? "grubSits" : R.guard(S).up ? "grubUp" : "grubNight") : "grubDay"); h.nudge = (room, name, p) => nudge(room, name, p); return true;
}
/** (homes/house.js asks this as it puts a piece down: it stands where she left it.) p: { x, z, ry, rect } → a moved copy */
/** A friend's visit in this very house: her inches, not mine (friends.js fills it as the house is built). */
export const VIEW = { uid: null, at: null };
export function nudge(room, name, p) { const n = (VIEW.at || S.at)[`${room}:${name}`]; if (!n || !p.rect) return p; const ax = axis(p.ry), d = n * INCH, q = Object.assign({}, p, { rect: Object.assign({}, p.rect), was: { x: p.x, z: p.z } }); q[ax] += d; q.rect[ax + "0"] += d; q.rect[ax + "1"] += d; return q; }
export const INCH = 0.13, axis = ry => (Math.abs(Math.cos(ry || 0)) > 0.5 ? "x" : "z");
const SCENES = {
    grubNight: { id: "grubNight", emoji: "😴", name: "Mr. Grubman, asleep", when: () => 0, dad: "dressed", heard: ["Snoring. Slow. Very sure of itself.", "Somebody is asleep in there, exactly in the middle of his couch."], knock: { sleepy: 1 }, lights: "dim", hush: 0.13, stage(q) { q.place("dad", q.A.couchLie, { lie: true, sleep: true }); }, ambient: { dad: ["(asleep) Forty years… not one chair…", "(asleep) Seven foot three…"] } },
    grubUp: { id: "grubUp", emoji: "🔦", name: "Mr. Grubman, walking around", when: () => 0, dad: "dressed", heard: ["Steps. A stop. A tape measure going zzzip.", "He's awake. He's counting something."], knock: { sleepy: 1 }, lights: "dim", stage() { /* his rounds */ }, ambient: { dad: ["Seven foot… hm.", "You were THERE.", "Stay. Good."] } },
    grubSits: { id: "grubSits", emoji: "🪑", name: "Mr. Grubman, watching the couch", when: () => 0, dad: "dressed", heard: ["Nothing. The kind of nothing that is looking at a couch."], knock: { sleepy: 1 }, lights: "dim", stage(q) { q.place("dad", q.A.armchair, { sit: true, path: null }); }, ambient: { dad: ["I'm watching you. Yes, YOU. The couch.", "Go on. Move. I have all night."] } },
    grubDay: { id: "grubDay", emoji: "📏", name: "nobody in, he's out front", when: () => 0, dad: "dressed", away: () => ["dad"], heard: ["He's outside, looking at his own wall."], knock: { nobody: 1 }, stage() { /* empty */ } },
    grubGuest: { id: "grubGuest", emoji: "🛋️", name: "waiting for it to move", when: () => 0, dad: "dressed", heard: ["Laughing. Then a hush. Then: 'Did you feel that?'"], knock: { scene: 1 }, door: { who: ["dad"], lines: [["It's YOU! Come in, sit, wait!", "It did the lamp yesterday. A whole inch. I clapped."]], invite: true }, stage() { /* at home */ }, ambient: { dad: ["Wait… wait…", "The lamp's in a good mood today."] } },
};

// ── the nights go by ──
let wasNight = null, t = 0, said = "";
export const LIVE = [];
hook("hud", dt => {
    if ((t += dt || 0.03) < 0.5) return; t = 0; try {
        if (!live()) return; const n = night(); if (wasNight === true && !n && S.id && !S.end) { R.morning(S); did("morning", { n: S.night }); } wasNight = n;
        if (!inTown() || ctx.state === "interior") return; if (S.id && S.end !== "bought" && (!rec() || ctx.realestate.ownerOf(S.id))) { const r = rec(); if (r) r.family = false; S.id = ""; } if (!S.id && S.end !== "bought") { S.id = choose(); saveSoon(); }
        household(); for (const f of LIVE) f();
    } catch (e) { if (said !== String(e)) { said = String(e); console.error("[oneinch]", e); } }
});
