// features/space/moon/ways.js: 🎟️ how she gets to the moon, and that she doesn't lose it: a captain's day, a second Shlepper strapped on her own, a crate marked CHEESE, a friend beside her; whoever has never been up is told so by Reb Zev.
// Light, there from the start of the game: the offers (through ctx.space.ways.add), the seat, the money, and 🔖 the refresh. What is played: there-crate.js, there.js. Numbers and words: there-data.js.
//
//  The drawer S.moon (moon-data.js › blank) has two things of ours:
//   now = { way, role, trick, at: [x, z, yaw] | null, did: {}, t }: she is off the ground this moment. Written at liftoff and as things happen; gone when she is on the grass.
//   w = { tk: { way, role, trick, n: sewn in then } | null the seat to the moon that is hers (from the moment it is paid, or she has left the ground, until she is home), been: things in her suit that were there, ways: { way: trips }, said: [], flag,
//    fr: 1 = the place beside a friend that is still hers (they asked her, it cost nothing). It lies beside tk: a seat she paid for isn't touched by a friend's trip }
//  Everything that ends a flight ends in ONE place, home(): paid once, whether the page was the same one all along or not.
import { ctx, on } from "../../../core/ctx.js";
import { saveSoon, saveNow, wallet } from "../../../core/save.js";
import { lapS } from "../../../world.js";
import * as EN from "../../careers/engine.js";
import * as CR from "../../careers/rules.js";
import { frame } from "../place.js";
import { SITE } from "../data.js";
import { RD } from "../orbit/ride.js";
import { PLACES } from "../ways/ways-data.js";
import { JOB } from "../ways/ways-lines.js";
import { LD, soon } from "../ways/load.js";
import { tell, snd } from "../ways/talk.js";
import { JB, rank } from "../ways/job.js";
import { CK, shelf } from "../ways/crook.js";
import { RB, fmt } from "../ways/rich.js";
import { SWITCH, TOWN } from "./moon-data.js";
import { stone } from "./after.js";
import { CLOTH, EDGE, FAR, WAY as L, extra, grade, moonParcels, register } from "./there-data.js";

export const MW = { S: null, api: null, busy: false, back: false, trick: null, wrote: 0, pay: null, crate: () => import("./there-crate.js") };
const num = (v, a, b) => typeof v === "number" && isFinite(v) && v >= a && v <= b, WAYS = ["job", "own", "crooked", "friend", "test"], ROLES = ["crew", "owner", "stow", "guest", "friend"], obj = v => (v && typeof v === "object" && !Array.isArray(v) ? v : null);
const seat = q => { q = obj(q); return q && WAYS.includes(q.way) && ROLES.includes(q.role) ? { way: q.way, role: q.role, trick: q.trick === "cheese" ? "cheese" : null, n: num(q.n, 0, 99) ? q.n | 0 : 0 } : null; };
/** What the save says, made safe. */
export function clean(S) {
    const n = seat(S.now), a = n && S.now.at, d = n && obj(S.now.did), did = {}; if (d) for (const k in d) if (/^[a-z]{1,8}$/.test(k) && num(d[k], 0, 99)) did[k] = d[k];
    S.now = n ? Object.assign(n, { at: Array.isArray(a) && a.length === 3 && num(a[0], -130, 130) && num(a[1], -130, 130) && num(a[2], -10, 10) ? a.slice() : null, did, t: num(S.now.t, 0, 1e14) ? S.now.t : 0, u: num(S.now.u, 0, 1e14) ? S.now.u : 0, b: num(S.now.b, 0, 1e14) ? S.now.b : 0 }) : null;
    const w = obj(S.w) || {}, by = {}, f = obj(w.flag); for (const k of WAYS) if (obj(w.ways) && num(w.ways[k], 1, 1e6)) by[k] = w.ways[k] | 0;
    S.w = { tk: seat(w.tk), fr: w.fr ? 1 : 0, been: num(w.been, 0, 99) ? w.been | 0 : 0, ways: by, said: Array.isArray(w.said) ? w.said.filter(x => typeof x === "string").slice(-80) : [], stone: w.stone ? 1 : 0, last: num(w.last, 0, 1e14) ? w.last : 0, dinner: num(w.dinner, 0, 1e6) ? w.dinner | 0 : 0,
        flag: f && num(f.x, -130, 130) && num(f.z, -130, 130) && num(f.yaw, -10, 10) ? { x: f.x, z: f.z, yaw: f.yaw, cloth: num(f.cloth, 0, CLOTH.length - 1) ? f.cloth | 0 : 0, edge: num(f.edge, 0, EDGE.length - 1) ? f.edge | 0 : 0 } : null };
    if (S.w.tk && S.w.tk.way === "friend") { S.w.tk = null; S.w.fr = 1; }
    for (const k of ["n", "flag", "ate", "met", "saw"]) if (!num(S[k], 0, 1e14)) S[k] = 0; if (!S.w.flag) S.flag = 0; else if (!S.flag) S.flag = 1; return S;
}
const W = () => MW.S.w, live = () => !!MW.api && MW.api.live(), rest = () => ctx.space.clock.rest(), pick = a => (Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a), far = () => !!(RD.on && RD.on.to === "moon"), party = () => (ctx.party && ctx.party.active ? ctx.party : null);

// ── up ──
/** One door to the moon. The ride itself is the same one as every ride (ways › board). → its result | null (it didn't leave, or she stayed) */
export const fly = async t => (MW.trick = t.trick || null, TOWN.on && live() && await import("./town-ask.js").then(m => m.before(t)).catch(e => { console.warn("[space moon] what she brings", e); }), live() ? ctx.space.ways.board(Object.assign({}, t, { to: "moon" })) : Promise.resolve(null));
/** The seat that waits for her, from the tower, whichever way it was. */
const again = () => { const t = W().tk; return W().fr ? fly({ way: "friend", role: "friend" }) : !t ? null : t.way === "job" && rank() >= 5 ? captain() : fly(t.way === "job" ? Object.assign({ job: "further" }, t) : t); };
// (off the ground: from now on it is hers till she's home)
on("space:up", () => { if (!far() || MW.back || !MW.S) return; const r = RD.on, t = seat({ way: r.way, role: r.role, trick: MW.trick, n: r.way === "crooked" ? CK.S.sewn : 0 }); if (!t) return; own(t); MW.S.now = Object.assign(t, { at: null, did: {}, t: Date.now(), u: Date.now(), b: 0 }); saveNow(); });
const own = t => { if (t.way === "friend") W().fr = 1; else W().tk = seat(t); };
/** Her place and what she has done there, kept: what happened at once, her place on its own a few times a minute (the page going away writes it, too). */
export function keep(did, at) { const N = MW.S && MW.S.now; if (!N) return; if (did) Object.assign(N.did, did); N.u = Date.now(); if (at) N.at = [+at.x.toFixed(1), +at.z.toFixed(1), +Math.atan2(Math.sin(at.yaw), Math.cos(at.yaw)).toFixed(2)]; const t = performance.now(); if (did || t - MW.wrote > 5000) { MW.wrote = t; saveSoon(); } }

// ── home ──
on("space:home", e => { if (e && e.to === "moon" && MW.S) try { home(e); } catch (x) { console.error("[space moon] home", x); } });
/** She is out of the Kneidel. On the grass: the seat is used up, and whatever it was worth is settled, here and nowhere else. Anywhere else: it's still hers. */
export function home(e) {
    const S = MW.S, N = S.now, w = W(); S.now = null; if (e.how !== "home") { saveNow(); return false; }
    const did = N ? N.did : {}; if (e.way === "friend") w.fr = 0; else w.tk = null; w.last = Date.now(); w.ways[e.way] = (w.ways[e.way] || 0) + 1; S.n++; if (did.stone) stone();
    if (e.way === "job") paid(did); else if (e.way === "own") { const O = RB.S; O.launches++; RB.note("own", "launch", { n: O.launches, hull: O.hull, name: O.name, to: "moon" }); } else if (e.way === "crooked") { const C = CK.S; if (C.sewn > 0) { w.been += C.sewn; C.sewn = 0; } }
    saveNow(); return true;
}
/** A captain's day: the shift by the engine, the distance on top, both on the overtime curve. */
function paid(did) {
    const g = grade(did), sh = EN.S().shift, mine = !!sh && sh.role === "space", slow = CR.roleMult(EN.ledger().by.space | 0); let n = 0;
    if (mine) { EN.pushResult(g >= 0.66 ? "well" : "okay"); n = EN.endShift("done"); } MW.pay = { g, n, more: mine ? EN.payCareer(extra(g), "careers:shift", false, slow).n : 0 };
}

// ── the captain ──
/** Her shift stays hers while she's up there (careers ends one it finds outside its room, and that is what a refresh looks like). */
const hold = v => { EN.K.indoor = v; JB.busy = v; };
export async function captain() {
    const m = await soon("tzenner"); if (!m || MW.busy || JB.busy || EN.K.indoor) return null; const T = JOB.notYet; if (rest()) { await tell("tzenner", T.rest, "no"); return null; } const why = EN.blocked("space"); if (why && why !== "none") { await tell("tzenner", T[why] || T.busy, "no"); return null; }
    MW.busy = true; let out = null, sh = null; MW.pay = null;
    try { await tell("tzenner", L.send[MW.S.flag ? 1 : 0], "point"); if (!EN.startShift("space")) { await tell("tzenner", T.busy, "no"); return null; } sh = EN.S().shift; sh.calls.length = 1; sh.calls[0].id = "flight"; saveSoon(); hold(true); out = await fly({ way: "job", role: "crew", job: "further" }); }
    finally { MW.busy = false; if (sh) { if (EN.S().shift === sh) EN.endShift("walked"); hold(false); } } if (out && out.how === "home") await word(); return out;
}
const word = async () => { const g = MW.pay ? MW.pay.g : 0; await tell("tzenner", g >= 1 ? L.said.all : g > 0 ? L.said.some : L.said.none, g >= 0.66 ? "clap" : "nod"); };

// ── her own ──
/** ⛽ A second one on the side: paid here, once, and hers until she's home. */
export async function strap() {
    const S = RB.S, w = W(); if (rest()) { await tell("faivish", JOB.notYet.rest, "no"); return null; } if (!ctx.space.ways.hull()) return null;
    if (!(w.tk && w.tk.way === "own")) { if (wallet.coins < FAR || !wallet.spend(FAR)) { await tell("faivish", L.poor, "shrug"); return null; } w.tk = { way: "own", role: "owner", trick: null }; S.spent += FAR; saveNow(); snd.clank(); await tell("faivish", L.strapped, "nod"); } return fly(w.tk);
}

// ── 🧀 the crate, and what comes back out of the suit ──
export async function cheese() {
    if (MW.busy) return null; MW.busy = CK.on = true; try { if (rest()) { await tell("zanvil", JOB.notYet.rest, "no"); return null; } const t = W().tk; if (t && t.way === "crooked" && CK.S.sewn <= t.n) return await fly(t); if (!(await soon("zanvil"))) return null; const m = await MW.crate(); return await m.cheeseDay(fly); }
    catch (e) { console.error("[space moon] crate", e); return null; } finally { MW.busy = CK.on = false; }
}
async function sell() { const C = CK.S, w = W(), s = shelf(), n = w.been, p = moonParcels(n, s); if (!n) return 0; w.been = 0; C.shelf = s + n; C.shelfAt = CK.now(); wallet.add(p, "space:parcels"); saveNow(); snd.done(); CK.note("parcels", "sold", { n, pay: p, to: "moon" }); await tell("getsh", L.sold, "nod"); return p; }

/** What everybody has about it (golden rule 13: they ask, she picks). */
export function offers(at) {
    if (!live()) return []; const w = W(), l = [], add = (id, who, label, act) => l.push(who ? { id, who, label, act } : { id, label, act }), t = w.tk, cap = rank() >= 5;
    if (at === "zev") add("moon", "zev", L.ask, () => tell("zev", !(ctx.space.S.flights > 0) ? L.zev.never : cap ? L.zev.captain : ctx.space.ways.hull() ? L.zev.own : L.zev.none, "point"));
    if (at === "control" && cap && !(t && t.way !== "job")) add("far", "tzenner", MW.S.n ? L.again : L.captain, captain);
    if (at === "hangar" && ctx.space.ways.hull() && !(t && t.way !== "own")) add("strap", "faivish", t ? L.filled : L.strap(fmt(FAR)), strap);
    if (w.fr ? at === "tower" : t && t.way !== "crooked" && (at === "tower" || (at === "control" && !(cap && t.way === "job")))) add("moonup", at === "control" ? "tzenner" : null, L.seat, again);
    if (at === "fence" && w.been > 0) add("moonback", "getsh", L.back(fmt(moonParcels(w.been, shelf()))), sell); return l;
}

// ── 🔖 a refresh ──
/** She can be up there again, this moment. */
const can = () => live() && !!MW.S.now && !rest(), lids = { el: null, t: 0 };
/** Eyes shut: over everything, at once. They open when what is behind them is ready, and not a frame before. */
function shut() {
    if (lids.el) return; const e = lids.el = document.createElement("div"); e.id = "moonLids"; e.setAttribute("aria-hidden", "true"); e.innerHTML = `<style>#moonLids { position: fixed; inset: 0; z-index: 9000; overflow: hidden; } #moonLids i { position: absolute; left: -14%; right: -14%; height: 64%; background: linear-gradient(#0B0710, #21131A 80%, #46282B); transition: transform 1.5s cubic-bezier(.5,.05,.3,1); border-radius: 0 0 50% 50% / 0 0 16% 16%; } #moonLids i.a { top: -8%; } #moonLids i.b { bottom: -8%; transform: rotate(180deg); }
#moonLids b { position: absolute; left: 10%; right: 10%; top: 45%; text-align: center; color: #F6DCD0; font: 600 19px var(--font); opacity: 0; transition: opacity .7s; } #moonLids.open i.a { transform: translateY(-104%); } #moonLids.open i.b { transform: translateY(104%) rotate(180deg); }</style><i class="a"></i><i class="b"></i><b></b>`; document.body.appendChild(e); const b = e.querySelector("b");
    let i = 0; const next = () => { if (lids.el !== e) return; b.style.opacity = 0; if (i < L.sleep.length) setTimeout(() => { if (lids.el === e) { b.textContent = L.sleep[i++]; b.style.opacity = 0.9; } }, 700); lids.t = setTimeout(next, 5200); }; lids.t = setTimeout(next, 1800);
}
function open() { const e = lids.el; if (!e) return; clearTimeout(lids.t); lids.el = null; e.querySelector("b").style.opacity = 0; e.style.pointerEvents = "none"; requestAnimationFrame(() => { e.classList.add("open"); setTimeout(() => e.remove(), 1700); }); }
/** Not up there after all: she's wherever she is, and the seat is hers. */
function stay(tower) {
    const S = MW.S; if (!S) return; const had = S.now; S.now = null; if (had && (had.way === "friend" || !W().tk)) own(had); saveSoon(); open(); if (!had || !live()) return;
    if (tower) setTimeout(() => { try { if (ctx.state === "footRun" && !RD.on) ctx.foot.say(ctx.foot.person.obj, pick(L.tower), 4.5, { own: true, cls: "pink" }); } catch (e) { /* nobody to say it */ } }, 1200);
    else if (had.way !== "crooked") setTimeout(() => { try { if ((W().tk || W().fr) && !RD.on) ctx.phone.text({ from: "Mrs. Tzenner", emoji: "🎙️", color: "#2F8F8B", msg: L.kept, thread: "SCHLEP-X", need: true, dur: 6 }); } catch (e) { /* no phone */ } }, 9000);
}
/** (what ways › board writes down when she's home; it writes nothing for a friend's seat) */
const count = way => { if (way !== "friend") { CK.S.last = way; CK.S.up++; } };
/** The page ended when she was down on the grass already, a moment before that was told: then she is home, and it's settled now, by the same door as always. */
function landed() { const N = MW.S.now; MW.S.now = Object.assign({}, N); home({ how: "home", way: N.way, role: N.role, to: "moon" }); count(N.way); saveNow(); if (N.way === "job") setTimeout(() => { word().catch(() => 0); }, 1500); }
on("run:start", e => { if (!MW.S || !MW.S.now) return; if (MW.S.now.did.grass && live()) { landed(); return; } const back = !!(e && e.opts && e.opts.pickup); if (!back && party() && can() && fresh()) { regroup(); return; } if (!back || !can()) { stay(back); return; } MW.back = "wait"; shut(); setTimeout(() => { if (MW.back === "wait") { MW.back = false; stay(false); } }, 0); });
on("pickup:back", e => { if (!MW.S || !MW.S.now) return; try { ctx.foot.debug.F.introSaid = true; } catch (x) { /* she says it, then */ } if (!e || e.big !== "moon" || !can()) { MW.back = false; stay(!!e && e.big === "moon"); return; } MW.back = "on"; wake(); });
// In a group a page that comes back starts by itself, beside her friends (party › lightEnter), and pickup leaves it alone: so from there she is brought up again here, by the same rules (pickup/rules.js: three hours; not twice within two minutes).
const fresh = () => { const N = MW.S.now, now = Date.now(); return now - Math.max(N.t, N.u || 0) < 3 * 3600e3 && !(N.b > 0 && now - N.b < 120e3); };
async function regroup() {
    const N = MW.S.now; N.b = Date.now(); saveNow(); MW.back = "group"; shut(); const nap = s => new Promise(q => setTimeout(q, s)), t0 = performance.now(), late = () => performance.now() - t0 > 90000, feet = () => ctx.state === "footRun" && ctx.foot && ctx.foot.phase === "walk", here = () => { const f = feet() && ctx.space.site.built() && frame(), q = f && f.to(ctx.foot.pos.x, ctx.foot.pos.z); return !!q && Math.hypot(q.x - PLACES.tower.x, q.z - PLACES.tower.z) < 60; };
    try {
        const M = Promise.all([ctx.space.ride.warm(), MW.api.load()]).catch(() => 0); let calm = 0, put = 0;
        // (her group may be carrying her to a friend this moment: that ends first, and whoever stands far from the tower afterwards is put there)
        while (!late() && ctx.state !== "title" && MW.S.now === N) { await nap(120); calm = feet() || (put && ctx.state === "playing") ? calm + 1 : 0; if (here() && calm > 4 && (await M, here())) { MW.back = "on"; return void wake(); } if (calm > 4 && (!put || performance.now() - put > 12000)) { put = performance.now(); calm = 0; toTower(); } }
    } catch (e) { console.error("[space moon] back up, from a group", e); } MW.back = false; stay(false);
}
/** On her feet by the tower, her car beside the road, as if she had come by herself */
function toTower() {
    const a = tower(), car = ctx.car, hw = ctx.world.highway, side = a.d < 0 ? -1 : 1, p = hw.point(a.ls, a.d, {}), c = hw.point(a.ls, side * 8, {}); if (ctx.foot.active) { const q = ctx.foot.pos; ctx.foot.drive({ own: true, x: q.x, z: q.z, h: ctx.foot.facing || 0 }); } if (ctx.town && ctx.town.active) ctx.town.leave("reset");
    car.place(c.x, c.z, side < 0 ? c.h + Math.PI : c.h); car.s = a.ls; car.d = side * 8; car.vx = car.vz = car.vF = 0; ctx.world.prebuild(a.ls); if (ctx.party && ctx.party.respawned) ctx.party.respawned(); ctx.foot.start("droveOff", { at: { x: p.x, z: p.z }, face: p.h + a.h, noIntro: true }); if (ctx.cam) ctx.cam.snap();
}
/** Behind her eyelids: the site, the ship, the ground, and she on it where she stood. */
async function wake() {
    const N = MW.S.now, job = N.way === "job"; if (job) hold(true); let up = false, out = null; MW.pay = null;
    try { out = await MW.api.back({ now: N, fly, awake() { up = true; MW.back = false; open(); } }); } catch (e) { console.error("[space moon] back", e); }
    if (out && out.how === "home") count(N.way); MW.back = false; if (job) { hold(false); const s = EN.S().shift; if (s && s.role === "space") EN.endShift("walked"); } if (!up) { MW.S.now = MW.S.now || N; stay(true); return null; } if (job && out && out.how === "home") await word(); return out;
}
/** Where a page that can't bring her back up there puts her: by the tower. */
export function tower() { const f = frame(SITE.lap), x = PLACES.tower.x + 2, z = PLACES.tower.z + 14, p = f.w(x, 0, z), n = ctx.world.highway.nearest(p.x, p.z, SITE.lap, {}); return { ls: lapS(n.s), d: n.d, h: f.h + Math.atan2(SITE.pad.x - x, SITE.pad.z - z) - n.h, car: 0 }; }

// ── a friend beside her: the one who asked says where it goes, next to the rest of it on the wire ──
on("space:board", () => { try { if (party()) party().setX("moonto", far() && RD.on.way !== "friend" ? 1 : null); } catch (e) { /* alone */ } }); on("space:home", () => { try { if (party()) party().setX("moonto", null); } catch (e) { /* alone */ } });
/** (after/friends.js asks as she gets in beside them) → "moon" | undefined */
export const along = uid => { if (!live()) return undefined; try { const q = party() && party().peer(uid); return q && q.x && q.x.moonto === 1 ? "moon" : undefined; } catch (e) { return undefined; } };

export function init(S, api) {
    MW.api = api; MW.S = clean(S); if (!SWITCH.on) return; register();
    // (whoever tells pickup first is asked first, and space tells it at boot: so here, at once, or the mark would say she was by the rocket)
    let told = false; const tellIt = () => { if (told || !ctx.pickup) return; told = true; ctx.pickup.about("moon", { now: () => live() && !!MW.S.now, line: () => (MW.S.now && MW.S.now.did.grass ? L.line.down : can() ? L.line.on : L.line.off), at: tower }); }; tellIt();
    on("boot", () => { tellIt(); ctx.space.ways.add(offers); LD.then.push(() => { MW.crate().then(m => m.stand && m.stand()).catch(e => console.warn("[space moon] crate", e)); }); });
}
export const waysDebug = { MW, get W() { return MW.S && MW.S.w; }, clean, home, keep, offers, captain, strap, cheese, sell, fly, stay, shut, open, lids, can, tower, again, wake, toTower, fresh };
