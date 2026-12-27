// features/jerusalem/do.js — 🗺️ THINGS TO DO IN JERUSALEM (ci/jlm3 landing 3 — the owner: "we need more things to do in
// Jerusalem as well since rn it seems more like a gimmick"). Seven things she PLAYS, each short + playable again, none pays
// coins (golden rule 5) — the rewards are stamps, things to bring home that someone in Midwood reacts to, a postcard that
// arrives, a line. All outside the holy places; nothing at the Kotel is a ✋.
//   🚩 tour       Moti (the town's guide on Zion Square — a ctx.town.talkHook: his ✋ asks, rule 13) walks her round:
//                 Zion Square → the postcard kiosk → the busker → Zvika's table → Jaffa Gate; every stop a warm-joke fact
//                 + the thing to do there. He walks (fast) between stops; out of her sight he cuts ahead.
//   🧺 list       Dodah Ruchie's shuk list — list.js (haggle with her purse, carry it back; the Friday crush is harder)
//   🛂 tastes     five stamps: rugelach / halva / pomegranate juice (the shuk's buys — shops kit's "shops:good"), a sabich
//                 (the stand on Yaffo St, 6 coins), a limonana (at a café, 5 coins); the first halva → one wrapped for Bubbe
//   🎲 sheshbesh  Zvika at his table on Ben Yehuda: a real little race game (sheshbesh.js); his old dice the first win
//   🎸 busker     the busker (talkHook): request a song (he plays it: town/sfx.js tune), clap along — ✋ on the beat × 8
//   ☕ cafe       sit with someone at one of Ben Yehuda's café tables: guess their story; order a limonana
//   ✉️ postcard   the kiosk: a picture, who for, what it says (3 coins) → the red postbox → back in Midwood it ARRIVES
//                 (a text from Ima / Bubbe / Heshy about that card); the gifts she brought get their texts then too
// LED, not discovered: Dodah Ruchie's first text (Moti's tour, her list), the 📱 row "Jerusalem: n of 7 done" (each thing +
// where), a 📍 pin with what you get for each, the tour itself, the King Dovid's concierge (ilhotel data › tips).
// ctx.jlmdo { S, count(), things, debug }. Save: store("jlmdo").
import * as THREE from "three";
import { ctx, on, hook, emit, css } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { toWorld } from "../town/plan.js";
import { tune, clap as clapSfx } from "../town/sfx.js";
import { Parts, mats } from "./geo.js";
import { solid } from "./index.js";
import { shukState } from "./clock.js";
import { cafeTables, CHAIRS, CH } from "./streets.js";
import { THINGS, ROW, PINS, BENYEHUDA_GOOD, AT, RUCHIE_TEXT, LULU_FIRST, GUIDE, TOUR, BUSKER, CAFE, TASTES, PASSPORT, SABICH, POST, GIFTS, GIFT_GOT, ZVIKA } from "./dolines.js";
import * as SBK from "./sheshbesh.js";
import { initList, listDebug } from "./list.js";

const S = store("jlmdo", { led: 0, done: {}, stamps: {}, gifts: [], given: {}, post: [], card: null, list: null, listSaved: 0, wins: 0, games: 0, claps: 0, best: 0, sat: 0 });
const R = { tour: null, guideBack: false, seat: null, clap: null, ppl: {}, homeT: 0, leadT: 0, queue: [], qT: 0, autoClap: false, busy: false };
const inJlm = () => !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem");
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
const onFoot = () => inJlm() && ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos) && !ctx.dialogOpen && !R.busy;
const pick = a => a[Math.floor(Math.random() * a.length)];
const shabbos = () => { try { return shukState() === "shabbos"; } catch (e) { return false; } };
const W = (lx, lz) => toWorld(lx, lz, {});
const herSay = (t, sec = 3) => { const o = ctx.foot && ctx.foot.obj; if (o && ctx.foot.say) ctx.foot.say(o, t, sec); };
const objSay = (obj, t, sec = 3) => { if (obj && ctx.foot && ctx.foot.say) ctx.foot.say(obj, t, sec); };
const small = t => `<small>${t}</small>`;

export const count = () => THINGS.filter(t => S.done[t.id]).length;
/** A thing done (again). info.gift → something to bring home (the first time only). */
function done(id, info = {}) {
    const first = !S.done[id];
    S.done[id] = (S.done[id] || 0) + 1;
    if (info.gift) giveGift(info.gift);
    saveSoon();
    emit("jlmdo:done", { id, first, n: count() });
    const t = THINGS.find(x => x.id === id);
    if (first && t) H.toast(`${t.icon} ${t.name} — ${count()} of ${THINGS.length} done in Jerusalem`, "gold", { prio: 2, key: "jlmdo" });
}
initList(S, done);
function giveGift(id) {
    if (S.given[id] || !GIFTS[id]) return false;
    S.given[id] = 1; S.gifts.push(id); saveSoon();
    H.toast(GIFT_GOT[id], "pink", { prio: 2, key: "jlmgift" });
    emit("jlmdo:gift", { id });
    return true;
}
/** 🛂 a stamp in the tastes passport (the first taste of each) → true if new. */
export function stamp(id) {
    const t = TASTES.find(x => x.id === id);
    if (!t || S.stamps[id]) return false;
    S.stamps[id] = 1; saveSoon();
    const n = TASTES.filter(x => S.stamps[x.id]).length;
    H.toast(PASSPORT.stamp(t, n), "gold", { prio: 2, key: "jlmstamp" });
    setTimeout(() => herSay(n >= TASTES.length ? PASSPORT.full : t.line, 3.4), 900);
    emit("jlmdo:stamp", { id, n });
    if (n >= TASTES.length) done("tastes");
    return true;
}
// the shuk's own buys (shops kit → "shops:good"): rugelach, halva (+ one wrapped for Bubbe), pomegranate juice
on("shops:good", e => { if (!e || !inJlm()) return; if (["jrug", "halva", "pomjuice"].includes(e.id)) stamp(e.id); if (e.id === "halva") giveGift("halva"); });

// ── 👋 led, not discovered: Ruchie's text the first time she's here; home in Midwood: the gifts + postcards arrive ──
on("town:enter", e => {
    if (!e) return;
    if (e.town === "jerusalem" && !S.led && !dina()) R.leadT = 7;
    if (e.town === "midwood" && (S.gifts.length || S.post.some(p => !p.came))) R.homeT = 6;
});
function lead() {
    if (S.led || !inJlm()) return;
    S.led = 1; saveSoon();
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text(Object.assign({}, RUCHIE_TEXT, { msg: RUCHIE_TEXT.first, thread: "ruchie", need: true, dur: 6 })); } catch (e) { /* no phone */ }
    setTimeout(() => herSay(LULU_FIRST[0], 3.4), 2500);
    emit("jlmdo:led", {});
}
function homeNews() {
    for (const id of S.gifts.splice(0)) { const g = GIFTS[id], who = POST.to.find(t => t.id === g.for); R.queue.push({ from: who.from, emoji: who.emoji, color: who.color, msg: g.msg }); }
    for (const p of S.post) if (!p.came) {
        p.came = 1;
        const who = POST.to.find(t => t.id === p.to);
        R.queue.push({ from: who.from, emoji: who.emoji, color: who.color, msg: ((POST.arrive[p.to] || {})[p.pic] || "Your postcard came!") + (POST.tail[p.line] || "") });
    }
    S.post = S.post.filter(p => !p.came).concat(S.post.filter(p => p.came).slice(-6));
    saveSoon();
    R.qT = 0;
}
hook("hud", dt => {
    dt = dt || 1 / 60;
    if (R.leadT > 0 && (R.leadT -= dt) <= 0) lead();
    if (R.homeT > 0 && (R.homeT -= dt) <= 0) homeNews();
    if (R.queue.length && (R.qT -= dt) <= 0) {
        R.qT = 4.5;
        const m = R.queue.shift();
        try { if (ctx.phone && ctx.phone.text) ctx.phone.text(Object.assign({ thread: "jlmhome", need: true, dur: 5 }, m)); } catch (e) { /* no phone */ }
        emit("jlmdo:arrived", { from: m.from });
    }
    if (!inJlm()) return;
    tickPeople(dt);
    tickGuide(dt);
});

// ── the props: Zvika's table, the postcard kiosk + the red postbox, the sabich stand (merged: geo.js Parts) ──
export function buildDo(group) {
    const P = new Parts();
    // 🎲 Zvika's table: a little round café table, two stools, the board open on it with its points + two dice
    const b = AT.board;
    P.cyl(0.46, 0.46, 0.05, b.x, 0.72, b.z, "#8D6E63", 12); P.cyl(0.05, 0.08, 0.7, b.x, 0.36, b.z, "#3E2723", 6); P.cyl(0.25, 0.27, 0.03, b.x, 0.02, b.z, "#3E2723", 8);
    P.box(0.66, 0.04, 0.46, b.x, 0.765, b.z, "#5D4037"); P.box(0.6, 0.012, 0.4, b.x, 0.79, b.z, "#D7CCC8");
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) P.box(0.04, 0.008, 0.15, b.x - 0.25 + i * 0.1, 0.8, b.z + s * 0.12, i % 2 ? "#8D3B2E" : "#33691E");
    P.box(0.026, 0.026, 0.026, b.x + 0.05, 0.81, b.z + 0.02, "#FAFAFA"); P.box(0.026, 0.026, 0.026, b.x + 0.1, 0.81, b.z - 0.03, "#FAFAFA", { ry: 0.6 });
    for (const st of [AT.herStool, AT.zvika]) { P.cyl(0.19, 0.19, 0.05, st.x, 0.46, st.z, "#6D4C41", 10); P.cyl(0.03, 0.04, 0.44, st.x, 0.22, st.z, "#3E2723", 5); }
    solid(b.x, b.z, 0.5, "table");
    // ✉️ the kiosk: open-fronted, green, a red roof, a rack of postcards on its front
    const k = AT.kiosk;
    P.box(2.6, 2.3, 0.1, k.x, 1.15, k.z - 0.65, "#2E7D32"); P.box(0.1, 2.3, 1.4, k.x - 1.25, 1.15, k.z, "#2E7D32"); P.box(0.1, 2.3, 1.4, k.x + 1.25, 1.15, k.z, "#2E7D32");
    P.box(2.6, 1.0, 0.3, k.x, 0.5, k.z + 0.55, "#1B5E20"); P.box(2.7, 0.06, 0.4, k.x, 1.02, k.z + 0.55, "#F1EDE6");
    P.box(3.0, 0.16, 1.9, k.x, 2.38, k.z, "#C62828"); P.box(3.0, 0.4, 0.06, k.x, 2.12, k.z + 0.94, "#FFFFFF");
    const CARD = ["#1F5E8C", "#F9A825", "#C62828", "#2E7D32", "#6A1B9A", "#EF6C00", "#E8D6B2", "#00838F", "#AD1457"];
    P.box(0.95, 1.25, 0.04, k.x - 0.8, 1.6, k.z + 0.72, "#5D4037");
    for (let i = 0; i < 9; i++) P.box(0.24, 0.32, 0.02, k.x - 1.1 + (i % 3) * 0.3, 1.2 + Math.floor(i / 3) * 0.4, k.z + 0.75, CARD[i]);
    solid(k.x - 0.7, k.z, 0.8, "wall"); solid(k.x + 0.7, k.z, 0.8, "wall");
    // 📮 the red postbox (Israel Post's red)
    const pb = AT.postbox;
    P.cyl(0.27, 0.27, 1.0, pb.x, 0.5, pb.z, "#C62828", 12); P.sphere(0.27, pb.x, 1.0, pb.z, "#C62828", { sy: 0.45, seg: 10 });
    P.box(0.22, 0.03, 0.05, pb.x, 0.82, pb.z + 0.26, "#212121"); P.box(0.2, 0.14, 0.02, pb.x, 0.6, pb.z + 0.27, "#FFFFFF");
    solid(pb.x, pb.z, 0.35, "post");
    // 🥙 the sabich stand: a counter against the facade, a striped awning, a sign, pitas + a bowl of eggs on the counter
    const sb = AT.sabich;
    P.box(0.75, 1.0, 2.4, sb.x - 0.3, 0.5, sb.z, "#ECEFF1"); P.box(0.85, 0.05, 2.5, sb.x - 0.3, 1.02, sb.z, "#9E9E9E");
    for (let i = 0; i < 6; i++) P.box(1.3, 0.06, 0.45, sb.x - 0.35, 2.45 - 0.0, sb.z - 1.15 + i * 0.46, i % 2 ? "#FFFFFF" : "#EF6C00", { rz: 0.28 });
    P.box(0.06, 0.55, 2.0, sb.x + 0.45, 2.95, sb.z, "#EF6C00");
    for (let i = 0; i < 5; i++) P.cyl(0.14, 0.14, 0.03, sb.x - 0.35, 1.06 + i * 0.03, sb.z - 0.7, "#E8C98A", 10);
    P.cyl(0.16, 0.12, 0.12, sb.x - 0.35, 1.1, sb.z + 0.1, "#5D4037", 10); for (let i = 0; i < 3; i++) P.sphere(0.04, sb.x - 0.35 + (i - 1) * 0.06, 1.18, sb.z + 0.1, "#FFF8E1", { seg: 6 });
    P.cyl(0.13, 0.13, 0.06, sb.x - 0.3, 1.07, sb.z + 0.7, "#4E342E", 10); P.cyl(0.11, 0.11, 0.02, sb.x - 0.3, 1.11, sb.z + 0.7, "#6A1B9A", 10);
    solid(sb.x - 0.3, sb.z - 0.6, 0.6, "wall"); solid(sb.x - 0.3, sb.z + 0.6, 0.6, "wall");
    const meshes = P.build(group, mats());
    for (const m of meshes) m.name = "Jlm_do_" + m.name;
    return { meshes, dispose() { for (const id of Object.keys(R.ppl)) dropPerson(id); endTour(true); } };
}

// ── the people the props need (Zvika, the kiosk man, the sabich man) — spawned only while she's near, like the shuk's ──
const PPL = {
    zvika: { key: "npcMan", at: AT.zvika, face: AT.board, sit: true, colors: { Top: "#795548", Bottom: "#37474F", Hair: "#BDBDBD" } },
    kiosk: { key: "npcMan", at: { x: AT.kiosk.x + 0.2, z: AT.kiosk.z - 0.2 }, face: { x: AT.kiosk.x + 0.2, z: AT.kiosk.z + 3 }, colors: { Top: "#FFFFFF", Bottom: "#263238", Hair: "#212121" } },
    sabich: { key: "npcMan", at: { x: AT.sabich.x + 0.42, z: AT.sabich.z + 0.4 }, face: { x: AT.sabich.x - 3, z: AT.sabich.z + 0.4 }, shut: true, colors: { Top: "#FAFAFA", Bottom: "#37474F", Hair: "#3E2723" } },
};
function dropPerson(id) { const k = R.ppl[id]; if (!k) return; if (k.p.obj.parent) k.p.obj.parent.remove(k.p.obj); delete R.ppl[id]; }
function tickPeople(dt) {
    const p = ctx.foot && ctx.foot.active ? ctx.foot.pos : ctx.camera && ctx.camera.position;
    if (!p) return;
    for (const [id, d] of Object.entries(PPL)) {
        const w = W(d.at.x, d.at.z), d2 = (w.x - p.x) ** 2 + (w.z - p.z) ** 2;
        let k = R.ppl[id];
        if (d2 > 36 * 36 || (d.shut && shabbos())) { if (k) dropPerson(id); continue; }
        if (!k) {
            if (!models[d.key]) { ensureModels([d.key]).catch(() => { }); continue; }
            k = R.ppl[id] = { p: spawnPerson(d.key, { colors: d.colors }), talkT: 0 };
            k.p.obj.name = "JlmDo_" + id;
            k.p.obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
            const f = W(d.face.x, d.face.z);
            k.p.obj.position.set(w.x, 0, w.z); k.p.obj.rotation.y = Math.atan2(f.x - w.x, f.z - w.z);
            ctx.scene.add(k.p.obj);
        }
        if (k.talkT > 0) k.talkT -= dt;
        k.p.update(dt, { sit: !!d.sit, talk: k.talkT > 0 || (id === "zvika" && R.game) });
    }
}
const pobj = id => (R.ppl[id] ? R.ppl[id].p.obj : null);
const talking = (id, t = 3) => { if (R.ppl[id]) R.ppl[id].talkT = t; };

// ── sitting (a café chair, Zvika's stool): her own little foot script; st.up = true → she gets up ──
function sitDown(c, look) {
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, L = F && F.lulu;
    if (!L || !ctx.foot.script) return null;
    const cw = W(c.x, c.z), lw = W(look.x, look.z), rot = Math.atan2(lw.x - cw.x, lw.z - cw.z);
    const away = { x: cw.x - Math.sin(rot) * 0.75, z: cw.z - Math.cos(rot) * 0.75 };      // (where she stands up to: clear of the table)
    const st = { t: 0, upAt: -1, up: false, talk: false, clap: false, done: false };
    const ok = ctx.foot.script({
        update(dt) {
            st.t += dt;
            const o = L.obj;
            if (st.up && st.upAt < 0) st.upAt = st.t;
            if (st.upAt < 0) {
                const k = Math.min(1, dt * 6);
                o.position.x += (cw.x - o.position.x) * k; o.position.z += (cw.z - o.position.z) * k;
                o.rotation.y = rot;
                L.update(dt, { sit: st.t > 0.3, talk: st.talk, clap: st.clap });
            } else if (st.t - st.upAt < 0.45) {
                const k = Math.min(1, dt * 7);
                o.position.x += (away.x - o.position.x) * k; o.position.z += (away.z - o.position.z) * k;
                L.update(dt, { walk: 0.5 });
            } else { o.position.y = 0; F.pos.set(o.position.x, 0, o.position.z); st.done = true; R.seat = null; return false; }
            F.pos.set(o.position.x, 0, o.position.z);
            return true;
        },
        abort() { st.done = true; R.seat = null; },
    });
    if (!ok) return null;
    R.seat = st;
    return st;
}
/** Run fn while she's seated; she gets up after (whatever happens). */
async function seated(c, look, fn) {
    const st = sitDown(c, look);
    if (!st) return null;
    R.busy = true;
    try { await new Promise(r => setTimeout(r, 350)); return await fn(st); } finally { st.up = true; R.busy = false; }
}

// ═══ 🚩 THE WALKING TOUR (Moti) ═════════════════════════════════════════
const guide = () => (ctx.town && ctx.town.person ? ctx.town.person("guide") : null);
const GO = { name: GUIDE.name, o: { emoji: GUIDE.emoji, color: GUIDE.color } };
const gsay = t => say(GO.name, t, GO.o);
async function guideMenu(r) {
    if (R.busy || ctx.dialogOpen) return;
    R.busy = true;
    try {
        if (!R.tour) {
            const fav = ctx.guys && ctx.guys.biz ? ctx.guys.biz("moti") : null, hi = ctx.guys && ctx.guys.greet ? ctx.guys.greet("moti") : "";
            const i = await choose(GO.name, hi || TOUR.ask, fav ? [...TOUR.opts, "🫱 " + fav.label] : TOUR.opts, GO.o);
            if (fav && i === TOUR.opts.length) { R.busy = false; await fav.act(); return; }
            if (i === 0) { startTour(r); await runStop(0); }
            else if (i === 1) { R.busy = false; ctx.town.chat && ctx.town.chat(r); }
            else if (i === 2) await gsay(TOUR.notNow);
        } else {
            const i = await choose(GO.name, `Next stop: ${TOUR.stops[R.tour.i].name}! ${pick(TOUR.behind)}`, TOUR.optsOn, GO.o);
            if (i === 1) { await gsay(TOUR.leave); endTour(); }
            else if (i === 2) { R.busy = false; ctx.town.chat && ctx.town.chat(r); }
        }
    } finally { R.busy = false; }
}
function startTour(r) {
    const o = r && r.p && r.p.obj;
    R.tour = { i: 0, home: o ? { x: o.position.x, z: o.position.z, ry: o.rotation.y } : null, path: [], pk: 0, t: 0 };
    R.guideBack = false;
    emit("jlmdo:tour", { phase: "start" });
}
function endTour(silent = false) {
    if (!R.tour) return;
    const home = R.tour.home;
    R.tour = null;
    R.guideBack = home && !silent ? home : false;
    if (!silent) emit("jlmdo:tour", { phase: "end" });
}
const stopAt = i => { const s = TOUR.stops[i]; return { x: s.at[0] + 1.4, z: s.at[1] + 0.8 }; };
/** The stop's talk (she's gathered round): his lines, then on to the next stop (or the end). */
async function runStop(i) {
    const s = TOUR.stops[i];
    if (!R.tour || R.tour.i !== i) return;
    const g = guide();
    if (g && ctx.foot && ctx.foot.pos) g.p.obj.rotation.y = Math.atan2(ctx.foot.pos.x - g.p.obj.position.x, ctx.foot.pos.z - g.p.obj.position.z);
    emit("jlmdo:tour", { phase: "stop", stop: s.id, i });
    for (const line of s.lines) { if (!R.tour) return; await gsay(line); }
    if (!R.tour) return;
    if (i >= TOUR.stops.length - 1) {
        R.tour.i = TOUR.stops.length;
        await gsay(TOUR.done);
        endTour();
        done("tour");
        return;
    }
    R.tour.i = i + 1;
    // (his way there: along Yaffo's east sidewalk for the long walk to Jaffa Gate, else straight)
    const nx = stopAt(i + 1);
    R.tour.path = TOUR.stops[i + 1].id === "gate" ? [{ x: 9.6, z: 2 }, { x: 9.6, z: 200 }, nx] : [nx];
    R.tour.pk = 0;
}
const tourSpot = {
    r: 3.2, short: "TOUR",
    pos() {
        if (!R.tour || R.tour.i < 1 || R.tour.i >= TOUR.stops.length || !onFoot()) return null;
        const g = guide(), s = TOUR.stops[R.tour.i], w = W(s.at[0], s.at[1]);
        if (!g || Math.hypot(g.p.obj.position.x - w.x, g.p.obj.position.z - w.z) > 5) return null;      // (he's not there yet)
        return { x: w.x, z: w.z };
    },
    label: () => (R.tour ? TOUR.stopLabel(TOUR.stops[R.tour.i]) : null),
    act: () => { if (R.tour) { R.busy = true; runStop(R.tour.i).finally(() => { R.busy = false; }); } },
};
const _cam = () => (ctx.camera ? ctx.camera.position : { x: 0, z: 0 });
/** Moti walks to the next stop (brisk: he's a professional); out of sight (the town hides people > 42 m from the lens) he
 *  cuts ahead — to 40 m short of the stop if she's there already, to the stop itself if she isn't. Back home after. */
function tickGuide(dt) {
    const g = guide();
    if (!g) return;
    const o = g.p.obj, cam = _cam();
    let target = null;
    if (R.tour && R.tour.path.length) target = R.tour.path[Math.min(R.tour.pk, R.tour.path.length - 1)];
    else if (R.guideBack) target = { home: true };
    if (!target) return;
    const tw = target.home ? { x: R.guideBack.x, z: R.guideBack.z } : W(target.x, target.z);
    const far = p => Math.hypot(p.x - cam.x, p.z - cam.z) > 44;
    const last = target.home ? tw : W(R.tour.path[R.tour.path.length - 1].x, R.tour.path[R.tour.path.length - 1].z);
    if (far(o.position)) {
        if (far(last)) { o.position.set(last.x, 0, last.z); if (R.tour) R.tour.pk = R.tour.path.length; else { o.rotation.y = R.guideBack.ry; R.guideBack = false; } return; }
        // (she's at the stop already: he appears on his way in, just past where the town stops drawing people — the nearest
        //  point of his last stretch that's still out of range; none → he walks it)
        const prev = target.home || R.tour.path.length < 2 ? o.position : W(R.tour.path[R.tour.path.length - 2].x, R.tour.path[R.tour.path.length - 2].z);
        const dx = prev.x - last.x, dz = prev.z - last.z, L = Math.hypot(dx, dz) || 1, now = Math.hypot(o.position.x - last.x, o.position.z - last.z);
        for (let m = 30; m <= Math.min(L, 90, now - 2); m += 3) {
            const nx = last.x + dx / L * m, nz = last.z + dz / L * m;
            if (far({ x: nx, z: nz })) { o.position.set(nx, 0, nz); if (R.tour) R.tour.pk = R.tour.path.length - 1; return; }
        }
    }
    // (brisk in her sight; out of it — where the town doesn't draw him — he hurries)
    const dx = tw.x - o.position.x, dz = tw.z - o.position.z, d = Math.hypot(dx, dz), sp = (far(o.position) ? 7 : 3.0) * dt;
    if (d < 0.25) {
        if (target.home) { o.rotation.y = R.guideBack.ry; R.guideBack = false; }
        else if (R.tour) { R.tour.pk++; if (R.tour.pk >= R.tour.path.length && ctx.foot && ctx.foot.pos) o.rotation.y = Math.atan2(ctx.foot.pos.x - o.position.x, ctx.foot.pos.z - o.position.z); }
        return;
    }
    o.position.x += dx / d * Math.min(sp, d); o.position.z += dz / d * Math.min(sp, d);
    o.rotation.y = Math.atan2(dx, dz);
    g.p.update(dt, { walk: 1.6 });
    // (a word over his shoulder if she's lagging)
    R.tour && (R.tour.t += dt);
    if (R.tour && R.tour.t > 14 && ctx.foot && ctx.foot.pos && Math.hypot(ctx.foot.pos.x - o.position.x, ctx.foot.pos.z - o.position.z) > 12) { R.tour.t = 0; objSay(o, pick(TOUR.behind), 2.6); }
}

// ═══ 🎸 THE BUSKER ══════════════════════════════════════════════════════
const BO = { emoji: BUSKER.emoji, color: BUSKER.color };
async function buskerMenu(r) {
    if (R.busy || ctx.dialogOpen) return;
    R.busy = true;
    let song = null;
    try {
        const i = await choose(BUSKER.name, BUSKER.ask, BUSKER.opts, BO);
        if (i === 0) {
            const j = await choose(BUSKER.name, BUSKER.pick, BUSKER.songs.map(s => `🎵 ${s.name}`), BO);
            if (j >= 0 && j < BUSKER.songs.length) { song = BUSKER.songs[j]; await say(BUSKER.name, song.intro + " Clap along — on the beat!", BO); }
        } else if (i === 1) song = pick(BUSKER.songs);
        else if (i === 2) { R.busy = false; ctx.town.chat && ctx.town.chat(r); }
    } finally { R.busy = false; }
    if (song) startClap(song, r);
}
css("jlm-clap", `
#jlmClap { position: fixed; left: 50%; bottom: 24%; transform: translateX(-50%); display: flex; gap: 6px; z-index: 39; pointer-events: none;
  background: rgba(43,27,46,.55); padding: 6px 10px; border-radius: 999px; }
#jlmClap span { width: 30px; height: 30px; border-radius: 50%; flex: none; display: flex; align-items: center; justify-content: center; font-size: 17px;
  background: rgba(255,255,255,.18); transition: transform .08s, background .12s; }
#jlmClap span.on { background: #FFD54F; transform: scale(1.25); }
#jlmClap span.hit { background: #43A047; } #jlmClap span.miss { background: rgba(0,0,0,.35); opacity: .6; }
#jlmClap b { color: #fff; font: 700 13px var(--font); align-self: center; margin-left: 4px; white-space: nowrap; }
/* (held upright the song's name lay on the ✋ she claps with, and the row ran off both sides: the name goes over the dots, both above the buttons) */
@media (max-width: 600px) { #jlmClap { bottom: calc(env(safe-area-inset-bottom, 0px) + 236px); padding-top: 26px; border-radius: 22px; } #jlmClap b { position: absolute; left: 0; right: 0; top: 5px; margin: 0; text-align: center; } }
@media (max-height: 500px) { body.touch #jlmClap { bottom: calc(env(safe-area-inset-bottom, 0px) + 126px); } }
`);
/** 🎸 clap along: he plays `song`, eight beats light up; ✋ on each. → started? */
export function startClap(song, r) {
    if (R.clap || !ctx.foot || !ctx.foot.script || ctx.state !== "footRun") return false;
    const beat = 120 / song.bpm, lead = beat * 1.5, N = BUSKER.beats;
    const el = document.createElement("div"); el.id = "jlmClap";
    el.innerHTML = Array.from({ length: N }, (_, i) => `<span data-i="${i}">👏</span>`).join("") + `<b>${song.name}</b>`;
    document.body.appendChild(el);
    const C = R.clap = { t: 0, hits: 0, done: false, pressed: {}, beat, lead, el, song, r, N, clapT: 0 };
    let at = 0; const len = song.notes.reduce((s, n) => s + n[1], 0) * 60 / song.bpm;
    while (at < lead + N * beat + 0.5) { tune(song.notes, song.bpm, 1, at); at += len; }
    const F = ctx.foot.debug && ctx.foot.debug.F, bw = r && r.p ? r.p.obj.position : null;
    const ok = ctx.foot.script({
        tap: true,      // (a tap anywhere is the clap — foot's scriptTap)
        update(dt, P) {
            C.t += dt;
            if (F && F.lulu && bw) { F.lulu.face(bw.x, bw.z, dt, 6); F.lulu.update(dt, { clap: C.clapT > 0 }); }
            if (C.clapT > 0) C.clapT -= dt;
            if (r && r.p) { r.p.update(dt, { talk: true }); r.talkT = 0.3; }
            const b = Math.round((C.t - lead) / beat), off = C.t - (lead + b * beat);
            const sp = el.querySelectorAll("span");
            sp.forEach((s, k) => s.classList.toggle("on", k === b && Math.abs(off) < 0.22));
            const press = (P && P.interact) || (R.autoClap && Math.abs(off) < 0.04 && b >= 0 && b < N && !C.pressed[b]);
            if (press && b >= 0 && b < N && !C.pressed[b]) {
                C.pressed[b] = true; C.clapT = 0.25; clapSfx();
                const hit = Math.abs(off) < BUSKER.window + 0.05;
                if (hit) C.hits++;
                if (sp[b]) sp[b].classList.add(hit ? "hit" : "miss");
            }
            if (P) P.interact = false;
            if (b >= 0 && b < N) for (let k = 0; k < b; k++) if (!C.pressed[k] && sp[k] && !sp[k].classList.contains("miss")) sp[k].classList.add("miss");
            if (C.t > lead + N * beat + 0.5) { endClap(); return false; }
            return true;
        },
        abort() { endClap(true); },
    });
    if (!ok) { el.remove(); R.clap = null; return false; }
    emit("jlmdo:clap", { phase: "start", song: song.name });
    return true;
}
function endClap(aborted = false) {
    const C = R.clap;
    if (!C || C.done) return;
    C.done = true; C.el.remove(); R.clap = null;
    if (aborted) return;
    S.claps++; S.best = Math.max(S.best, C.hits); saveSoon();
    const bo = C.r && C.r.p && C.r.p.obj;
    const great = C.hits >= BUSKER.stampGreat;
    objSay(bo, pick(great ? BUSKER.great : C.hits >= 4 ? BUSKER.ok : BUSKER.bad), 3.4);
    if (great) setTimeout(() => herSay(pick(BUSKER.crowd), 2), 1200);
    emit("jlmdo:clap", { phase: "done", hits: C.hits, great });
    done("busker");
    R.lastClap = C.hits;
}

// ═══ ☕ THE CAFÉS: sit with someone ═════════════════════════════════════
const CAFES = () => cafeTables().map(t => {
    const a = CHAIRS[Math.min(3, t.sat)] + 0.2;
    return Object.assign({}, t, { who: CAFE.people[CAFE.tables[t.i]], chair: { x: t.u + Math.sin(a) * CH, z: t.z + Math.cos(a) * CH }, table: { x: t.u, z: t.z } });
});
let _cafes = null;
function cafeSpot(k) {
    return {
        r: 1.5, short: "SIT",
        pos() { if (!onFoot() || R.seat) return null; const c = (_cafes || (_cafes = CAFES()))[k]; if (!c) return null; const w = W(c.chair.x, c.chair.z); return { x: w.x, z: w.z }; },
        label: () => CAFE.label,
        act: () => { sitCafe(k); },
    };
}
/** Sit at café table k: say hello, their riddle (her guess), a limonana if she likes, goodbye. */
export async function sitCafe(k, pickFn = null) {
    const c = (_cafes || (_cafes = CAFES()))[k];
    if (!c || R.seat) return false;
    const who = c.who, o = { emoji: "☕", color: "#8D6E63" };
    return seated(c.chair, c.table, async st => {
        st.talk = true;
        await say("Lulu", pick(CAFE.sit), { emoji: "💁‍♀️", color: "#E91E63" });
        const order = [0, 1, 2].sort(() => Math.random() - 0.5);
        const i = pickFn ? pickFn(order) : await choose(who.who, who.q, order.map(j => who.a[j]), o);
        if (i < 0) return false;
        const right = order[i] === 0;
        await say(who.who, right ? who.right : who.wrong, o);
        S.sat++; saveSoon();
        emit("jlmdo:cafe", { table: k, right });
        done("cafe");
        const j = pickFn ? 0 : await choose(who.who, "So — you'll have something?", [CAFE.order.label, "👋 I should go — nice to meet you!"], o);
        if (j === 0) {
            if (wallet.spend(CAFE.order.price)) { await say("The waiter", CAFE.order.got, { emoji: "🍋", color: "#F9A825" }); stamp("limonana"); }
            else await say("The waiter", "Five coins, motek. Water is free! Water is also delicious.", { emoji: "🍋", color: "#F9A825" });
        }
        await say(who.who, pick(CAFE.bye), o);
        st.talk = false;
        setTimeout(() => herSay(pick(CAFE.lulu), 2.8), 900);
        return true;
    });
}

// ═══ 🎲 ZVIKA'S SHESH-BESH ══════════════════════════════════════════════
const ZO = { emoji: ZVIKA.emoji, color: ZVIKA.color };
const zSpot = {
    r: 1.9, short: "PLAY",
    pos() { if (!onFoot() || R.seat) return null; const w = W(AT.herStool.x - 0.2, AT.herStool.z); return { x: w.x, z: w.z }; },
    label: () => ZVIKA.label,
    act: () => { zvikaMenu(); },
};
async function zvikaMenu() {
    if (R.busy || ctx.dialogOpen) return;
    R.busy = true;
    try {
        for (let n = 0; n < 6; n++) {
            talking("zvika");
            // (ci/il-office: a favor for him, or what stands between the two of them — features/guys)
            const fav = ctx.guys && ctx.guys.biz ? ctx.guys.biz("zvika") : null, hi = !n && ctx.guys && ctx.guys.greet ? ctx.guys.greet("zvika") : "";
            const i = await choose(ZVIKA.name, hi || (n ? "So? We play?" : ZVIKA.ask), fav ? [...ZVIKA.opts.slice(0, 3), "🫱 " + fav.label, ZVIKA.opts[3]] : ZVIKA.opts, ZO);
            if (fav && i === 3) { R.busy = false; await fav.act(); return; }
            if (i === 0) { R.busy = false; await playZvika(); return; }
            if (i === 1) { for (const l of ZVIKA.rules) await say(ZVIKA.name, l, ZO); continue; }       // ("not now" on one goes back to the others)
            if (i === 2) { talking("zvika"); await say(ZVIKA.name, pick(ZVIKA.chat), ZO); continue; }
            return;
        }
    } finally { R.busy = false; }
}
/** Sit down opposite Zvika and play one game (io: tests drive it). → "me" | "him" | "quit". */
export async function playZvika(io = null) {
    let out = "quit";
    await seated(AT.herStool, AT.board, async () => {
        R.game = true;
        const D = io || {};
        const gio = {
            R: D.R, alive: () => inJlm() && !!R.seat,
            choose: D.choose || ((t, opts) => { talking("zvika", 1.5); return choose(ZVIKA.name, t, opts, ZO); }),
            say: D.say || (t => { talking("zvika", 2.5); return say(ZVIKA.name, t, ZO); }),
        };
        R.gio = gio;
        try { out = await SBK.play(gio); } finally { R.game = false; }
        if (out === "quit") { await gio.say(ZVIKA.quit); return; }
        S.games++;
        if (out === "me") S.wins++;
        saveSoon();
        await gio.say(pick(out === "me" ? ZVIKA.win : ZVIKA.lose));
        const firstWin = out === "me" && !S.given.dice;
        if (firstWin) await gio.say(ZVIKA.dice);
        emit("jlmdo:sheshbesh", { winner: out });
        done("sheshbesh", { gift: firstWin ? "dice" : null });
    });
    return out;
}

// ═══ 🥙 THE SABICH STAND ════════════════════════════════════════════════
const SO = { emoji: SABICH.emoji, color: SABICH.color };
const sabichSpot = {
    r: 1.8, short: "BUY",
    pos() { if (!onFoot()) return null; const w = W(AT.sabich.x - 1.55, AT.sabich.z); return { x: w.x, z: w.z }; },
    label: () => (shabbos() ? "🥙 SABICH — CLOSED FOR SHABBOS" : SABICH.label),
    act: () => { sabich(); },
};
export async function sabich(yes = null) {
    if (R.busy) return false;
    if (shabbos()) { herSay(ctx.il.restSay(SABICH.closed)); return false; }
    R.busy = true;
    try {
        talking("sabich");
        const i = yes != null ? (yes ? 0 : 1) : await choose(SABICH.name, SABICH.ask, SABICH.opts, SO);
        if (i !== 0) return false;
        if (!wallet.spend(SABICH.price)) { await say(SABICH.name, SABICH.poor, SO); return false; }
        talking("sabich");
        if (yes == null) await say(SABICH.name, SABICH.got, SO);
        try { if (ctx.perks && ctx.perks.give) ctx.perks.give("fed", { from: "a sabich on Yaffo St" }); } catch (e) { /* no perks */ }
        emit("jlmdo:sabich", {});
        stamp("sabich");
        return true;
    } finally { R.busy = false; }
}

// ═══ ✉️ POSTCARDS ═══════════════════════════════════════════════════════
const PO = { emoji: POST.emoji, color: POST.color };
const kioskSpot = {
    r: 1.9, short: "POSTCARD",
    pos() { if (!onFoot() || S.card) return null; const w = W(AT.kiosk.x, AT.kiosk.z + 1.6); return { x: w.x, z: w.z }; },
    label: () => POST.label,
    act: () => { postcard(); },
};
const boxSpot = {
    r: 1.8, short: "POST",
    pos() { if (!onFoot() || !S.card) return null; const w = W(AT.postbox.x, AT.postbox.z + 0.9); return { x: w.x, z: w.z }; },
    label: () => { const to = S.card && POST.to.find(t => t.id === S.card.to); return to ? POST.boxLabel(to.name) : null; },
    act: () => { postIt(); },
};
/** Write a postcard at the kiosk. picks (tests): [pic, to, line] indices. → the card | null. */
export async function postcard(picks = null) {
    if (R.busy || S.card) return null;
    R.busy = true;
    try {
        talking("kiosk");
        if (!picks && (await choose(POST.name, POST.ask, POST.opts, PO)) !== 0) return null;
        const ask = async (t, opts, k) => (picks ? picks[k] : await choose(POST.name, t, opts, PO));
        const a = await ask(POST.which, POST.pics.map(p => `🖼️ ${p.name}`), 0); if (a < 0 || a >= POST.pics.length) return null;
        const b = await ask(POST.whom, POST.to.map(t => `${t.emoji} ${t.name}`), 1); if (b < 0 || b >= POST.to.length) return null;
        const c = await ask(POST.say, POST.lines.map(l => `“${l}”`), 2); if (c < 0 || c >= POST.lines.length) return null;
        if (!wallet.spend(POST.price)) { if (!picks) await say(POST.name, POST.poor, PO); return null; }
        S.card = { pic: POST.pics[a].id, to: POST.to[b].id, line: POST.lines[c] }; saveSoon();
        if (!picks) await say(POST.name, POST.paid, PO);
        setTimeout(() => herSay(POST.holding, 2.4), 600);
        emit("jlmdo:postcard", { phase: "write", card: S.card });
        return S.card;
    } finally { R.busy = false; }
}
export function postIt() {
    if (!S.card) return false;
    const card = S.card, to = POST.to.find(t => t.id === card.to);
    S.post.push(Object.assign({ at: Date.now() }, card)); S.card = null; saveSoon();
    herSay(POST.posted(to ? to.name : "home"), 3.2);
    emit("jlmdo:postcard", { phase: "posted", card });
    done("postcard");
    return true;
}

// ── wiring: the spots, the people's hooks, the pins, the 📱 row ──
on("boot", () => {
    if (ctx.foot && ctx.foot.addSpot) {
        for (const sp of [tourSpot, zSpot, sabichSpot, kioskSpot, boxSpot]) ctx.foot.addSpot(sp);
        for (let k = 0; k < 6; k++) ctx.foot.addSpot(cafeSpot(k));
    }
    if (ctx.town && ctx.town.talkHook) {
        ctx.town.talkHook("jerusalem", "guide", { label: () => (R.tour ? TOUR.labelOn() : TOUR.label()), act: r => { guideMenu(r); return true; } });
        ctx.town.talkHook("jerusalem", "busker", { label: () => BUSKER.label(), act: r => { buskerMenu(r); return true; } });
    }
    if (ctx.pins && ctx.pins.add) {
        for (const p of PINS) {
            if (ctx.pins.get(p.id)) continue;
            ctx.pins.add({ id: p.id, name: p.name, icon: p.icon, cat: "town", town: "jerusalem", local: p.local, essential: true, hidden: () => !inJlm() });
            if (ctx.pins.good) ctx.pins.good(p.id, p.good);
        }
        // the tour's next stop (only while she's on it)
        TOUR.stops.forEach((s, i) => {
            const id = "jlmtour:" + s.id;
            if (i === 0 || ctx.pins.get(id)) return;
            ctx.pins.add({ id, name: `🚩 Tour stop ${i + 1}: ${s.name}`, icon: "🚩", cat: "town", town: "jerusalem", local: s.at, essential: true, hidden: () => !inJlm() || !R.tour || R.tour.i !== i });
            if (ctx.pins.good) ctx.pins.good(id, `🚩 the walking tour's next stop — Moti meets you there${s.leads ? " (and shows you what to do there)" : ""}`);
        });
        if (ctx.pins.good) ctx.pins.good("jlm:benyehuda", BENYEHUDA_GOOD);
    }
    try { if (ctx.phone && ctx.phone.addPin) ctx.phone.addPin(PHONE_ROW); } catch (e) { console.warn("[jlmdo] phone", e); }
});
/** 📱 ONE row in 💬 Messages while she's in Jerusalem: "Jerusalem: n of 7 done", the next thing; open → the list + where. */
const PHONE_ROW = { id: "jlmdo", order: 58, visible: () => inJlm() && !dina(),
    row: () => { const n = count(), nx = THINGS.find(t => !S.done[t.id]); return { icon: "🗺️", color: "#1F5E8C", title: `${ROW.title}: ${ROW.done(n)}`, sub: nx ? ROW.next(nx) : ROW.all, badge: 0 }; },
    render(el) { el.innerHTML = rowHtml(); } };
on("town:leave", () => { if (R.tour) endTour(true); R.guideBack = false; _cafes = null; if (R.clap) endClap(true); });
const esc = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function rowHtml() {
    const li = THINGS.map(t => `<div style="display:flex;gap:8px;align-items:flex-start;padding:6px 2px;border-bottom:1px solid rgba(0,0,0,.06)">
        <span style="font-size:20px">${S.done[t.id] ? "✅" : t.icon}</span><span><b>${esc(t.name)}</b>${S.done[t.id] > 1 ? ` <small>×${S.done[t.id]}</small>` : ""}<br><small>${esc(t.where)}</small></span></div>`).join("");
    const pass = TASTES.map(t => `<span title="${esc(t.name)}" style="font-size:20px;opacity:${S.stamps[t.id] ? 1 : 0.25}">${t.icon}</span>`).join(" ");
    const bring = S.gifts.map(id => GIFTS[id] ? `${GIFTS[id].icon} ${esc(GIFTS[id].name)}` : "").filter(Boolean);
    const card = S.card ? `<p><small>✉️ a postcard in her hand — the red mailbox by the kiosk</small></p>` : "";
    const list = S.list ? `<p><small>🧺 Ruchie's list: ${S.list.items.map(id => `${S.list.got[id] ? "✅" : "⬜"} ${id}`).join(" · ")} · ₪${S.list.purse} in her purse</small></p>` : "";
    return `<div style="padding:4px 8px"><b>${ROW.head}</b> <small>· ${ROW.done(count())}</small>${li}
        <p style="margin:8px 0 2px"><b>🛂 Tastes passport</b> ${pass}</p>${list}${card}
        ${bring.length ? `<p><small>🎁 to bring home: ${bring.join(" · ")}</small></p>` : ""}<p><small>${ROW.foot}</small></p></div>`;
}

ctx.jlmdo = { S, R, count, things: THINGS, stamp, done,
    debug: { S, R, sitCafe, playZvika, sabich, postcard, postIt, startClap, guideMenu, runStop, startTour, endTour, homeNews, lead, list: listDebug, shesh: SBK, cafes: () => (_cafes || (_cafes = CAFES())), stopAt, tourSpot, row: () => PHONE_ROW.row(), rowHtml,
        reset() { Object.assign(S, { led: 0, done: {}, stamps: {}, gifts: [], given: {}, post: [], card: null, list: null, listSaved: 0, wins: 0, games: 0, claps: 0, best: 0, sat: 0 }); saveSoon(); return true; } } };
