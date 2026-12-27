// ─────────────────────────────────────────────────────────────────────────
//  features/onpaper — 📄 AN APARTMENT ON PAPER (roadmap 111 · 11, ci/il-sea; plan 3d/docs/next/ISRAEL2.md, hand-over ci-il-sea.md).
//  The owner, 2026-12-24: "Tbh I like 6-17. And yes money is allowed to be made there." Tel Aviv, an empty lot on Bograshov.
//  She buys a flat that is a poster. A floor a day at most, on a day she comes: pay it, win the argument with Kobi, knock on the
//  columns. The hole really becomes a building on the street. Sell the paper early to a dentist, or get the keys: her own bed there.
//   data.js   numbers + every line · rules.js  the arithmetic, pure (three buyers, a long run) · site.js  what stands there
//   flat.js   her rooms · vaad.js  the building's committee: the elevator, the tank, 3B
//  ctx.onpaper = { on, state(), here(), home(), debug } · Events: onpaper:buy · floor { f, won } · knock { hollow, how } · sold { v, net } · gone { v } · extra { up }
//  · keys · vaad { what }. Money: scripts/money-benchmark.mjs › onpaper. Friends: each sees her own lot (her save), like her house.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { say as dsay, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { SWITCH, TUNE as T, EXCUSES, KOBI, GONE, MAZAL, BUYER, SAY, ASK, PIN } from "./data.js";
import * as R from "./rules.js";
import * as SITE from "./site.js";

export const S = store("onpaper", { p: null, n: 0, tired: 0, net: 0, home: null, rest: "", vaad: { day: "", did: {}, sat: 0 }, met: 0 });
export const G = { force: {}, busy: false, err: null, seen: {}, shot: null, knock: null };
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && !dina();
export const here = () => !!(live() && ctx.town && ctx.town.active && ctx.town.id === "telaviv" && SITE.SITE.g);
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const F_ = () => ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
export const say = (t, sec = 2.8) => { const F = F_(); if (F && F.lulu && ctx.foot.say) ctx.foot.say(F.lulu.obj, t, sec); };
export const today = () => { if (G.force.day) return G.force.day; const d = ctx.il && ctx.il.ilDate ? ctx.il.ilDate() : new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const shut = () => (G.force.shut != null ? G.force.shut : !!(ctx.il && ctx.il.shabbosIL && ctx.il.shabbosIL()));
const fail = (w, e) => { if (!G.err) G.err = w + ": " + String((e && e.stack) || e).slice(0, 400); console.error("[onpaper]", w, e); };
/** The hole there is now (Kobi always has one, unless she lives in what came of it). */
export function hole() {
    if (S.home) return null;
    if (!S.p || (S.p.end && S.p.end !== today())) { S.p = R.blank(`${S.n}:${S.salt || (S.salt = Math.floor(Math.random() * 1e6))}`, S.n === 0); S.n++; saveSoon(); }
    return S.p;
}
const bill = c => { if (c < 0) { if (!wallet.spend(-c)) return false; } else if (c > 0) wallet.add(c); S.net = (S.net | 0) + c; if (S.p) S.p.net = (S.p.net | 0) + c; saveSoon(); return true; };
const o = (who, id) => ({ emoji: who.emoji, color: who.color, person: SITE.SITE.folk[id] || undefined });
const K = (t, opts) => (opts ? choose(KOBI.who, t, opts, o(KOBI, "kobi")) : dsay(KOBI.who, t, o(KOBI, "kobi")));
const coin = n => `${Math.abs(n).toLocaleString("en-US")} 💰`;
function rebuild() { try { SITE.build(S.home ? null : hole(), S.home); } catch (e) { fail("site", e); } }

// ── 👷 Kobi ──
export async function kobi() {
    if (G.busy || !here()) return; G.busy = true; const p = hole(); SITE.SITE.talking = "kobi";
    try {
        if (shut()) return void say(ctx.il.restSay(SAY.shabbos), 3);
        if (!p.mine) return await sell(p);
        const rows = [], add = (k, t) => rows.push([k, t]), can = p.day !== today();
        if (p.f < T.floors) add("floor", `${ASK.floor} · ${coin(R.due(p))}`); else add("keys", `${ASK.keys} · ${coin(R.due(p))}`);
        if (p.f === T.floors - 1 && !p.extra) add("extra", `${ASK.extra} · ${coin(R.extraFee(p))}`);
        if (can && p.f < T.floors && ctx.guys && ctx.guys.on && ctx.guys.all && ctx.guys.all().some(g => ctx.guys.standing ? ctx.guys.owes(g.id || g) : false)) add("favor", ASK.favor);
        add("how", ASK.how); add("no", ASK.no);
        const i = await K(p.day === today() ? pick(KOBI.done) : pick(KOBI.hello), rows.map(r => r[1])), k = (rows[i] || [])[0];
        if (k === "floor" || k === "keys") return can ? (k === "keys" ? await keys(p) : await floor(p)) : void await K(KOBI.early);
        if (k === "favor") return await floor(p, true);
        if (k === "extra") return await extra(p);
        if (k === "how") { await K(R.signs(p).bags ? pick(KOBI.bags) : p.kind === "gone" && Math.random() < 0.5 ? pick(KOBI.ring) : pick(KOBI.how[p.kind])); }
    } catch (e) { fail("kobi", e); } finally { G.busy = false; SITE.SITE.talking = null; }
}
async function sell(p) {
    const i = await K(KOBI.pitch(p.price), [`${ASK.buy} · ${coin(R.due(p))}`, ASK.how, ASK.no]);
    if (i === 1) return void await K(R.signs(p).tan && Math.random() < 0.5 ? pick(KOBI.ring) : pick(KOBI.how[p.kind])); if (i !== 0) return;
    const j = await K(KOBI.bankQ, [`${ASK.bank} · ${coin(R.bankFee(p))}`, ASK.nobank, ASK.no]); if (j < 0 || j > 1) return;
    const bank = j === 0, cost = R.due(p) + (bank ? R.bankFee(p) : 0); if (wallet.coins < cost) return void await K(KOBI.broke);
    bill(R.buy(p, bank)); p.day = today(); await K(pick(KOBI.signed)); tone(660, 0.15, "sine", 0.07, 990); rebuild(); say(SAY.first, 3.4); emit("onpaper:buy", { price: p.price, bank }); emit("stat", { id: "onpaperBuys", n: 1 });
}
/** Today's floor: his excuse, her answer; up it goes in front of her. favor = somebody he can't say no to. */
async function floor(p, favor = false) {
    if (wallet.coins < R.due(p)) return void await K(KOBI.broke);
    if (p.f + 1 > p.goneAt) { p.gone = true; saveSoon(); rebuild(); say(pick(GONE.see), 3.4); emit("onpaper:gone", {}); return; }
    let won = false;
    if (favor) { const r = ctx.guys.drop ? await ctx.guys.drop("contractor", { name: KOBI.who, emoji: KOBI.emoji, color: KOBI.color, person: SITE.SITE.folk.kobi }) : null; if (!r) return; won = !!r.ok; if (won) await K(KOBI.favor); }
    else { const k = R.excuse(p), X = EXCUSES[k]; p.asked.push(k); const i = await K(X.x, X.o); if (i < 0) { p.asked.pop(); return; } won = i === X.a; if (won) await K(X.y); }
    p.day = today(); if (!won) { R.floor(p, false); saveSoon(); await K(pick(KOBI.after)); emit("onpaper:floor", { f: p.f, won: false }); return; }
    p.won++; bill(R.floor(p, true)); emit("onpaper:floor", { f: p.f, won: true }); emit("stat", { id: "onpaperFloors", n: 1 }); G.busy = true; await up(p);
}
/** The picture: from across the street, the crane, the floor coming down, everybody's arms up. */
function up(p) {
    const V = SITE.SITE, F = F_(); if (!V.g) return Promise.resolve(); return new Promise(res => {
        V.key = SITE.keyOf(p); let t = 0; const T0 = SITE.raise(p.f), top = p.f * SITE.FH, end = () => { G.shot = null; rebuild(); say(pick(SAY.up), 3); if (p.fault != null) SITE.puff(0, 0.3, 5.4, 6); res(); };
        const from = SITE.world(8, 5.4 + top * 0.35, 24 + top * 0.35), look = SITE.world(-0.5, top * 0.6 + 1.6, -2.6), at = SITE.world(4.5, 0, 12.6);
        ctx.cam.snap();          // (a cut to the crane: easing in from the last shot showed the wrong side of the street first)
        const ok = ctx.foot.script({ noPickups: true, tap: () => true, update(dt, P, FF) { t += dt; const L = FF.lulu; L.obj.position.x += (at.x - L.obj.position.x) * Math.min(1, dt * 3); L.obj.position.z += (at.z - L.obj.position.z) * Math.min(1, dt * 3); FF.pos.set(L.obj.position.x, 0, L.obj.position.z); L.face(V.g.position.x, V.g.position.z, dt, 6); L.update(dt, { walk: 0, cheer: t > T0 - 1.2, mood: "wow" }); if (t > T0 + 0.3 || (t > 0.8 && P && (P.interact || P.confirm || P.back))) { V.rise = 0; V.thud = false; end(); return false; } return true; },
            camera(dt) { ctx.cam.cinematic(from, look, dt, 3.2, innerHeight > innerWidth ? 66 : 50); return true; }, abort() { end(); } });
        if (!ok) end(); void F;
    });
}
async function extra(p) {
    const M = ctx.misrad && ctx.misrad.on ? ctx.misrad : null, kind = M && M.papers ? M.papers.kind("building") : null;
    const i = await K(KOBI.extraQ(R.extraFee(p)), [kind === "real" ? ASK.extraReal : kind === "homemade" ? ASK.extraFake : ASK.extra, ASK.no]); if (i !== 0) { if (M && !kind) M.want("building", "Kobi"); return; }
    if (wallet.coins < R.extraFee(p)) return void await K(KOBI.broke);
    if (kind === "real") await K(KOBI.extraReal);
    const c = R.extra(p, kind || "", G.force.u != null ? G.force.u : Math.random()), fine = -c - R.extraFee(p); bill(-R.extraFee(p)); if (fine > 0) bill(-Math.min(fine, wallet.coins)); if (kind && M && M.papers.tear && kind === "homemade" && p.extra === "down") { try { M.papers.tear("building"); } catch (e) { /* */ } }
    // (the inspector comes the same afternoon, or he doesn't come at all: she sees which)
    if (p.extra === "up") { await K(KOBI.extraUp); rebuild(); } else { await K(KOBI.extraDown); await new Promise(res => { SITE.SITE.onUp = res; if (!SITE.topple()) res(); setTimeout(res, 6000); }); say(SAY.fine, 3.2); }
    saveSoon(); emit("onpaper:extra", { up: p.extra === "up" });
}
async function keys(p) {
    if (wallet.coins < R.due(p)) return void await K(KOBI.broke);
    await K(KOBI.keys); bill(R.finish(p)); p.day = today(); saveSoon(); tone(520, 0.2, "sine", 0.08, 780); setTimeout(() => tone(780, 0.3, "sine", 0.08, 1170), 180); rebuild(); say(SAY.keys, 3.4); emit("onpaper:keys", {}); emit("stat", { id: "onpaperKeys", n: 1 });
}
/** She stays: it's her flat now (the bed: features/ilhotel). */
export function moveIn() { const p = S.p; if (!p || !p.done || S.home) return false; S.home = { extra: p.extra, flaws: p.flaws.length, price: p.price, net: p.net | 0, day: today() }; S.p = null; S.vaad = { day: today(), did: {}, sat: 0 }; saveSoon(); SITE.SITE.key = SITE.keyOf(null, S.home); return true; }

// ── 🦷 the dentist ──
export async function dentist() {
    if (G.busy || !here()) return; const p = S.p; if (!p || !p.mine) return; G.busy = true; SITE.SITE.talking = "buyer"; const B = (t, op) => (op ? choose(BUYER.who, t, op, o(BUYER, "buyer")) : dsay(BUYER.who, t, o(BUYER, "buyer")));
    try {
        if (shut()) return void say(ctx.il.restSay(SAY.shabbos), 3);
        if (p.gone) return await payout(p);
        if (p.said !== today()) { p.said = today(); const w = pick(BUYER.worry), L = ["g", "p", "b"].sort(() => Math.random() - 0.5), i = await B(BUYER.hello[0] + " " + w.q, L.map(k => w[k])); if (i < 0) { p.said = ""; return; } p.haggle = { g: "good", p: "plain", b: "bad" }[L[i]]; p.found = p.flaws.filter(() => Math.random() < T.find).length; saveSoon(); await B(BUYER.nephew(p.found)); }
        const v = R.worth(p, { found: p.found || 0, haggle: p.haggle || "plain", tired: S.tired || 0 }), i = await B(p.done ? BUYER.offerKeys(v) : BUYER.offer(v), [`${ASK.take} · ${coin(v)}`, ASK.keep]); if (i !== 0) return void await B(BUYER.no);
        await B(BUYER.yes); finishDeal(p, v); say(pick(SAY.sold), 3.2);
    } catch (e) { fail("dentist", e); } finally { G.busy = false; SITE.SITE.talking = null; }
}
function finishDeal(p, v) { bill(v); S.tired = Math.min(T.tired.max, (S.tired || 0) * 0.6 + T.tired.keep); const net = p.net | 0; p.mine = false; p.end = today(); p.sold = v; saveSoon(); tone(660, 0.12, "sine", 0.07, 990); H.toast(`📄 ${net >= 0 ? "+" : ""}${net.toLocaleString("en-US")} 💰 on the whole deal`, net >= 0 ? "gold" : "", { prio: 3, key: "onpaper" }); emit("onpaper:sold", { v, net }); emit("stat", { id: "onpaperSold", n: 1 }); rebuild(); }
async function payout(p) { const v = R.worth(p); say(p.bank ? GONE.bank(v) : GONE.none(v), 4); finishDeal(p, v); }

// ── 👵 Mazal: what is really true, said her way ──
export async function mazal() {
    if (G.busy || !here()) return; G.busy = true; SITE.SITE.talking = "mazal"; const p = S.p, g = ctx.guys;
    try { if (g && g.met) g.met("mazal"); const L = S.home ? MAZAL.home : !p || p.done || p.end ? MAZAL.fine : R.signs(p).bags ? MAZAL.near : MAZAL[p.kind]; G.mz = (G.mz || 0) + 1; await dsay(MAZAL.who, L[G.mz % L.length], o(MAZAL, "mazal")); } catch (e) { fail("mazal", e); } finally { G.busy = false; SITE.SITE.talking = null; }
}
// ── ✊ the columns: two answer tock. If there's a fault in the new floor, one answers TONK and drops a little dust ──
export function knock(i) {
    const p = S.p, c = SITE.SITE.cols[i], F = F_(); if (!p || !c || !F) return; const bad = p.mine && p.fault === "in" && R.hollow(p) === i; if (F.lulu.act) F.lulu.act("knock") || F.lulu.act("reach");
    G.knock = G.knock && G.knock.f === p.f ? G.knock : { f: p.f, got: {}, last: -1 }; G.knock.got[i] = bad ? "tonk" : "tock"; G.knock.last = i; G.knock.t = ctx.time;
    if (bad) { tone(115, 0.42, "sine", 0.22, 78); tone(230, 0.3, "triangle", 0.07, 160); SITE.puff(c.x, 1.9, c.z + 0.35, 14); say(SAY.hollow[0], 2); } else { tone(520, 0.05, "square", 0.09, 420); tone(1040, 0.03, "square", 0.04); if (Object.keys(G.knock.got).length === 3 && !Object.values(G.knock.got).includes("tonk") && p.mine && p.fault != null) { say(SAY.allgood[0], 2.4); R.settle(p, "miss"); saveSoon(); } else say(SAY.knock[0], 1.2); }
    emit("onpaper:knock", { hollow: bad });
}
export async function mark(i) {
    const p = S.p; if (G.busy || !p || p.fault !== "in" || R.hollow(p) !== i) return; G.busy = true; SITE.chalk(i); say(SAY.chalk, 2.2);
    try { const h = R.hushPay(p), k = await K(KOBI.hush(h), [ASK.fix, `${ASK.hush} · ${coin(h)}`]); if (k < 0) return; const how = k === 1 ? "hush" : "fix"; const c = R.settle(p, how); if (c) bill(c); saveSoon(); if (how === "fix") { await K(KOBI.fix[0]); SITE.puff(SITE.SITE.cols[i].x, 0.6, 5.7, 18); tone(90, 0.5, "sawtooth", 0.05, 60); } G.knock = null; emit("onpaper:knock", { hollow: true, how }); } catch (e) { fail("mark", e); } finally { G.busy = false; }
}

// ── the lot, while she's in town ──
on("town:enter", e => { if (!live() || !e || e.town !== "telaviv") return; if (S.p && S.p.mine && S.p.fault != null && S.p.day !== today()) { R.settle(S.p, "miss"); saveSoon(); } rebuild(); });          // (yesterday's floor: nobody knocked, and now there's plaster on it)
// (open ground inside the block: without this features/unstuck took her for trapped after two seconds at the columns and put her back on the sidewalk)
if (ctx.useit && ctx.useit.lots) ctx.useit.lots((x, z) => { const L = here() && SITE.local({ x, z }); return !!L && Math.abs(L.x) < 13.4 && L.z > -8 && L.z < 14; });
on("town:leave", () => SITE.drop()); on("title", () => SITE.drop());
SITE.SITE.quiet = shut;
hook("tick", dt => { if (!SITE.SITE.g) return; try { if (!live()) return void SITE.drop(); const p = ctx.foot && ctx.foot.active && ctx.foot.pos; if (!S.home && !G.busy && SITE.SITE.rise === 0 && SITE.keyOf(hole()) !== SITE.SITE.key) rebuild(); SITE.tick(dt || 1 / 60, p ? SITE.local(p) : null); } catch (e) { fail("tick", e); SITE.drop(); } });
const near = { k: "", i: 0 };
function find() {
    near.k = ""; const F = F_(); if (!here() || G.busy || ctx.state !== "footRun" || !F || F.phase !== "walk" || ctx.dialogOpen) return null; const L = SITE.local(F.pos), A = SITE.AT, V = SITE.SITE; if (!L || Math.hypot(L.x, L.z) > 26) return null;
    let bd = 2.7; const try_ = (k, x, z, r = 2.6, i = 0) => { const d = Math.hypot(L.x - x, L.z - z); if (d < Math.min(r, bd)) { bd = d; near.k = k; near.i = i; near.x = x; near.z = z; } };
    if (V.folk.kobi && !shut()) try_("kobi", ...A.kobi, 2.4); if (V.folk.mazal) try_("mazal", ...A.mazal, 2); if (V.folk.buyer) try_("buyer", ...A.buyer, 2.4);
    if (S.p && S.p.gone && S.p.mine) try_("note", A.booth[0] - 1.2, A.booth[1] + 1.6, 3);
    if (!S.home && !(S.p && S.p.done)) { try_("poster", A.poster[0], A.poster[1] + 1, 2); try_("model", A.booth[0] + 1, A.booth[1] + 3, 1.5); if (S.p && !S.p.gone) A.cols.forEach(([x, z], i) => try_("col", x, z + 0.9, 1.35, i)); }
    for (const q of MORE) { const r = q(L); if (r) try_(r.k, r.x, r.z, r.r || 2.2, r.i || 0); }
    return near.k ? SITE.world(near.x, 0, near.z) : null;
}
/** Other files' ✋ on this lot: fn(her) → { k, x, z, r } | null, with ACTS[k] = { label, act }. */
export const MORE = [], ACTS = {
    kobi: { label: () => "👷 KOBI", act: kobi }, mazal: { label: () => "👵 MAZAL", act: mazal }, buyer: { label: () => (S.p && S.p.done ? "🦷 SELL THE FLAT" : "🦷 SELL MY PAPER"), act: dentist }, note: { label: () => "📝 READ THE NOTE", act: () => { G.busy = true; payout(S.p).finally(() => { G.busy = false; }); } },
    poster: { label: () => "👀 THE POSTER", act: () => { say(SAY.poster[0], 3.2); } }, model: { label: () => "🌳 THE MODEL", act: () => { say(pick(SAY.model), 3.2); } },
    col: { label: () => { const p = S.p, k = G.knock; return p && p.mine && p.fault === "in" && k && k.f === p.f && k.got[near.i] === "tonk" ? "🖍️ THIS ONE IS HOLLOW" : "✊ KNOCK"; }, act: i => { const p = S.p, k = G.knock; if (p && p.mine && p.fault === "in" && k && k.f === p.f && k.got[i] === "tonk") mark(i); else knock(i); } },
};
on("boot", () => {
    if (!SWITCH.on) return;
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ id: "onpaper", r: 2.8, get short() { return { col: "KNOCK", poster: "LOOK", model: "LOOK", note: "READ", door: "GO UP", board: "READ", buyer: "SELL" }[near.k] || "TALK"; }, pos: find, label: () => (near.k && ACTS[near.k] ? ACTS[near.k].label(near.i) : ""), act: () => { const k = near.k; if (k && ACTS[k]) ACTS[k].act(near.i); } });
    if (ctx.pins && ctx.pins.add && !ctx.pins.get(PIN.id)) { ctx.pins.add({ id: PIN.id, name: PIN.name, icon: "🕳️", cat: "town", town: "telaviv", local: [120, -70], essential: true, hidden: () => !here() }); if (ctx.pins.good) ctx.pins.good(PIN.id, PIN.good); }
    if (ctx.guys && ctx.guys.add) ctx.guys.add({ id: "mazal", name: "Mazal", emoji: MAZAL.emoji, color: MAZAL.color, at: "the building on Bograshov", does: ["contractor", "inspector"], knows: "I know everybody on this street. I know what they paid.", owesLine: ["You did right by the building. Say my name. Say it loud."], asks: "Chairwoman. The stairwell light. It's a whole STORY. Come." });
});
ctx.onpaper = { get on() { return live(); }, here, state: () => (S.p ? JSON.parse(JSON.stringify(S.p)) : null), home: () => (S.home ? Object.assign({}, S.home) : null),
    debug: { S, G, R, SITE, near, find, kobi, dentist, mazal, knock, mark, up, rebuild, moveIn, hole, today, reset() { Object.assign(S, { p: null, n: 0, tired: 0, net: 0, home: null, vaad: { day: "", did: {}, sat: 0 } }); saveSoon(); rebuild(); } } };
void THREE;
