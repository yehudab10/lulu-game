// features/purpose/simcha.js — 🎉 STAGE 2b: A SIMCHA A REAL WEEK (ci/purpose; plan 3d/docs/next/ci-purpose.md › 2b; the
// owner's decision 2: "a doorman can turn her away only at 3–4 fancy places + simchas").
// One afternoon a real week (Mon–Thu, 3–6 pm on the game clock — the hall's "vort" hours; Avigail's evenings are never
// taken) the Avenue M Ballroom holds a FAMILY simcha: cousin Shloimy's bar mitzvah one week, cousin Rivky's vort the
// next. The same week + day for every player and friend (seeded by the calendar week). It asks for two things, both
// optional and both said by people, never a pop-up:
//   👗 DRESSED FOR IT (the look, stage 1: "Dressed up" or better) — the FIRST DOOR THAT SAYS NO: Mr. Gold at the door
//      sends her to change, with the clothes shop on the Map. Nothing she NEEDS is ever behind it.
//   🎁 A GIFT from a shop in town that week (the bakery's babka / challah / rugelach, a bouquet from Flowers by Friday) —
//      the family's lines know what she brought.
// Inside (its own room, the interiors engine on homes' kit): the cousin, Bubbe, the aunt, the smorgasbord (🍽️ Fed, once
// a simcha), the circle. Once a simcha: a scrapbook stat + purpose:simcha. NOTHING pays coins. Miss it: nothing happens.
import * as THREE from "three";
import { ctx, on, emit, setState } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { say } from "../../core/dialog.js";
import { defineInterior, pick } from "../interiors/engine.js";
import { rooms, D } from "../realestate/rooms.js";
import { worldNow } from "../storefronts/hours.js";
import { HALL_HOOKS } from "../family/avigail.js";
import { addTip } from "../perks/bar.js";
import { dressed } from "./look.js";
import { SIMCHA, L } from "./data.js";

export const ROOM_ID = "purposeSimcha";
const W = store("purposeSimcha", { week: -1, gift: null, been: -1, gave: -1, fed: -1 });
const S = { force: null, live: () => false };

// ── when ──
/** The calendar week (Sunday-start) + the weekday, on the world clock. */
export function weekOf(t = worldNow()) {
    const days = Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);
    return { week: Math.floor((days + 4) / 7), wd: t.getDay() };
}
/** This week's simcha → { week, wd (its day, 1–4), kind } — the same for everyone. */
export function thisWeek(t = worldNow()) {
    const { week } = weekOf(t);
    return { week, wd: 1 + (((week * 2654435761) >>> 0) % 4), kind: SIMCHA.kinds[week % SIMCHA.kinds.length] };
}
/** Is the simcha ON right now (its day, the hall's afternoon)? → its row | null */
export function simchaNow(hall) {
    if (S.force) return S.force;
    if (!S.live() || hall !== "vort") return null;
    const t = worldNow(), tw = thisWeek(t);
    return weekOf(t).wd === tw.wd ? tw : null;
}

// ── the gift: something from a shop in town, this week ──
export function gift(name) {
    if (!S.live()) return;
    const { week } = weekOf();
    if (W.week !== week) { W.week = week; W.gift = null; }
    if (W.gift) return;
    W.gift = name; saveSoon();
}
on("shops:good", e => { if (e && e.place === "bakery" && SIMCHA.gifts[e.id]) gift(SIMCHA.gifts[e.id]); });
on("storefronts:act", e => { if (e && SIMCHA.gifts[e.id]) gift(SIMCHA.gifts[e.id]); });
const giftNow = () => (W.week === weekOf().week ? W.gift : null);
/** Is this week's simcha still ahead (today or later) and she hasn't been? (2c: Ezzy asks only then) */
export function simchaAhead() {
    if (!S.live()) return false;
    const tw = thisWeek(), { wd } = weekOf();
    return W.been !== tw.week && wd <= tw.wd;
}
/** Other guests in the room (2c: Ezzy, when she said she'd take him): fn(rt, { DF, SM, tag }). */
export const GUESTS = [];

// ── the door ──
async function enter() {
    const sim = simchaNow("vort");
    if (!sim) return false;
    if (!dressed("simcha")) {
        emit("purpose:door", { where: "simcha", ok: false });
        try { if (ctx.pins && ctx.pins.ping) ctx.pins.ping(`${(ctx.town && ctx.town.id) || "midwood"}:clothes`, { from: "purpose" }); } catch (e) { /* */ }
        await say("🎩 Mr. Gold", pick(L.doorNo), { emoji: "🎩" });
        return true;
    }
    emit("purpose:door", { where: "simcha", ok: true });
    S.cur = sim;
    const R = ctx.interiors && ctx.interiors[ROOM_ID];
    if (!R) return false;
    DEF.title = `🎉 ${sim.kind.title}`; DEF.name = sim.kind.title; DEF.tagline = sim.kind.tag;
    const sp = ctx.town && ctx.town.spot ? ctx.town.spot("simchaHall") : null;
    let dr = null;
    try { if (sp) { const n = ctx.world.road.nearest(sp.x, sp.z, ctx.car.s, {}); dr = { id: "simchaHall", s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; } } catch (e) { /* */ }
    const exit = () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: dr }); };
    return R.enter({ exit, door: "simchaHall", from: "foot" });
}

/** 💬 Sol's tip "who needs what this week": the simcha she hasn't been to yet, still ahead this week → its day + the hall on
 *  the Map. null otherwise (Sol sells another tip, or none). */
export function solTip() {
    if (!S.live()) return null;
    const tw = thisWeek(), { wd } = weekOf();
    if (W.been === tw.week || wd > tw.wd) return null;
    return { kind: "simcha", name: "🎉 Who needs what this week", line: L.solTip(tw.kind, SIMCHA.days[tw.wd], wd === tw.wd),
        act() { try { if (ctx.pins && ctx.pins.ping) ctx.pins.ping("family:hall", { from: "perks" }); } catch (e) { /* */ } } };
}
/** Wire it into the family's hall. `live` = stage 2 is on. */
export function initSimcha(live) {
    S.live = live;
    addTip(solTip);
    HALL_HOOKS.push({
        at: now => { const s = simchaNow(now); return s ? { marquee: `TODAY 3–6 PM\n${s.kind.marquee}`, label: `🎉 THE BALLROOM — ${s.kind.title} (GO IN)` } : null; },
        enter,
    });
}

// ── the room ──
function sign(rt, lines, x, y, z, w, h, bg = "#4A148C") {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = Math.round(512 * h / w);
    const g = cv.getContext("2d");
    g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); g.strokeStyle = "#E8C766"; g.lineWidth = 10; g.strokeRect(6, 6, cv.width - 12, cv.height - 12);
    g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((t, i) => { g.fillStyle = i ? "#FFFFFF" : "#FFE082"; g.font = `bold ${i ? 40 : 52}px sans-serif`; g.fillText(t, 256, cv.height * (i + 1) / (lines.length + 1)); });
    const tex = rt.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), rt.own(new THREE.MeshBasicMaterial({ map: tex })));
    m.position.set(x, y, z); rt.add(m); return m;
}
function build(rt) {
    rt.root.visible = false;
    const sim = S.cur || thisWeek(), K = sim.kind, bz = -D / 2;
    const B = rooms(rt, 2, { floors: ["#B07A4F", "#ECE3D2"], walls: ["#5E3A6E", "#6A4479"], door: 1, doorDx: 1.2 });
    const [DF, SM] = B.cx;
    rt.data.V = { kind: K.id, gift: giftNow() };
    // the dance floor: parquet squares, a banner, balloons
    for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) if ((i + j) % 2 === 0) B.box(1.0, 0.012, 1.0, "#C8955F", DF + i * 1.0, 0.006, -0.3 + j * 1.0);
    sign(rt, [K.banner, "MAZEL TOV!"], DF, 1.95, bz + 0.03, 3.0, 1.0);
    for (const [x, c] of [[-2.7, "#F48FB1"], [-2.4, "#FFE082"], [2.4, "#90CAF9"], [2.7, "#F48FB1"]]) {
        const b = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.22, 12, 10)), B.mat(c)); b.position.set(DF + x, 2.1 + Math.random() * 0.2, bz + 0.35); rt.add(b);
        B.box(0.01, 0.9, 0.01, "#FFFFFF", DF + x, 1.5, bz + 0.35);
    }
    // the smorgasbord: one long table, a white cloth, platters
    B.box(3.6, 0.76, 0.8, "#FFF8F0", SM - 0.3, 0.38, bz + 0.7);
    B.col("smorg", SM - 2.15, SM + 1.55, bz + 0.25, bz + 1.15);
    for (const [dx, c] of [[-1.5, "#8D6E63"], [-0.9, "#FFB74D"], [-0.3, "#E57373"], [0.3, "#AED581"], [0.9, "#FFF176"]]) B.box(0.42, 0.06, 0.34, c, SM - 0.3 + dx, 0.79, bz + 0.7);
    B.box(0.5, 0.36, 0.5, "#FFFFFF", SM + 1.15, 0.94, bz + 0.7);            // the cake
    B.box(0.52, 0.06, 0.52, "#F8BBD0", SM + 1.15, 1.14, bz + 0.7);
    sign(rt, ["SMORGASBORD", "the herring is NOT optional"], SM - 0.3, 1.85, bz + 0.03, 2.2, 0.7, "#3E2723");
    // two round family tables
    for (const tx of [SM - 1.4, SM + 1.3]) {
        const t = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.62, 0.62, 0.74, 16)), B.mat("#FFF8F0")); t.position.set(tx, 0.37, 1.1); rt.add(t);
        B.col("tbl" + tx, tx - 0.65, tx + 0.65, 0.45, 1.75);
        B.box(0.2, 0.32, 0.2, "#CE93D8", tx, 0.9, 1.1);
    }
    B.box(0.46, 0.05, 0.44, "#6D4C41", SM - 1.4, 0.45, 2.2); B.box(0.46, 0.5, 0.05, "#6D4C41", SM - 1.4, 0.72, 2.41); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(0.04, 0.43, 0.04, "#5D4037", SM - 1.4 + a * 0.2, 0.215, 2.2 + b * 0.18);      // (Bubbe's chair)
    // the people
    const P = (id, key, at, o) => { try { rt.person(id, key, at, o); } catch (e) { /* a model */ } };
    P("host", K.hostKey, { x: DF, z: -0.6, ry: 0 }, { name: K.host, colors: K.hostColors, pose: {} });
    P("bubbe", "npcWoman", { x: SM - 1.4, z: 2.2, ry: Math.PI }, { name: "Bubbe", colors: { Top: "#7E57C2", Bottom: "#4A148C", Hair: "#BDBDBD" }, pose: { sit: true }, y: 0.05, collide: false });
    P("aunt", "npcWoman", { x: SM + 1.3, z: 0.4, ry: 0.3 }, { name: "Tante Fraidy", colors: { Top: "#00897B", Bottom: "#263238", Hair: "#3E2723" }, pose: {} });
    P("dance1", "npcMan", { x: DF - 1.3, z: 0.6, ry: 0.8 }, { name: "Cousin Mendy", colors: { Top: "#FFFFFF", Bottom: "#212121", Hair: "#212121" }, pose: {} });
    P("dance2", "npcKid", { x: DF + 1.3, z: 0.7, ry: -0.8 }, { name: "Cousin Yitzi", colors: { Top: "#B23A48", Bottom: "#212121", Hair: "#5D4037" }, pose: {} });
    const tag = { emoji: "🎉", color: "#8E24AA" };
    rt.hot({ id: "purpose:host", who: "host", track: true, r: 1.4, label: `🎉 Mazel tov, ${K.host.split(" ").pop()}!`,
        action: r => { const g = giftNow(), wk = thisWeek().week; const first = W.gave !== wk; if (first) { W.gave = wk; saveSoon(); }
            return r.say(K.host, g ? L.hostGift(g, K) : pick(K.noGift), Object.assign({ person: r.byId.host }, tag)); } });
    rt.hot({ id: "purpose:bubbe", who: "bubbe", track: true, r: 1.5, label: "💜 Talk to Bubbe",
        action: r => r.say("Bubbe", dressed("luxury") ? pick(L.bubbeMoney) : giftNow() ? L.bubbeGift(giftNow()) : pick(L.bubbe), Object.assign({ person: r.byId.bubbe }, tag)) });
    rt.hot({ id: "purpose:aunt", who: "aunt", track: true, r: 1.4, label: "💬 Tante Fraidy", action: r => r.say("Tante Fraidy", pick(L.aunt), Object.assign({ person: r.byId.aunt }, tag)) });
    rt.hot({ id: "purpose:food", x: SM - 0.3, z: bz + 1.45, r: 1.2, label: () => (W.fed === thisWeek().week ? "🍽️ Look at the smorgasbord (you're full)" : "🍽️ Eat at the smorgasbord"),
        action: r => { const wk = thisWeek().week;
            if (W.fed === wk) return r.say("", L.foodFull, tag);
            W.fed = wk; saveSoon();
            try { if (ctx.perks && ctx.perks.give) ctx.perks.give("fed", { from: "simcha" }); } catch (e) { /* */ }
            return r.say("", pick(L.food), tag); } });
    rt.hot({ id: "purpose:dance", x: DF + 2.0, z: 1.5, r: 1.1, label: "💃 Join the circle", action: r => { try { r.lulu.act("wave", 1.2); } catch (e) { /* */ } return r.say("", pick(L.dance), tag); } });
    // (in by the front door, like the other rooms of this kit: she arrived inside the wall between the two rooms, the lens in her face)
    rt.lulu.obj.position.set(B.doorX, 0, D / 2 - 0.9); rt.lulu.obj.rotation.y = Math.PI;
    for (const g of GUESTS) { try { g(rt, { DF, SM, tag }); } catch (e) { console.error("[purpose] guest", e); } }
}
const DEF = defineInterior({
    id: ROOM_ID, name: "a simcha", short: "the simcha", emoji: "🎉", title: "🎉 A SIMCHA", tagline: "",
    model: "homesKit", models: ["npcWoman", "npcMan", "npcKid"], music: "../story-relax.mp3",
    light: "indoor", cam: { dist: 7.0, height: 5.0, lookY: 0.8, clampX: 3.6 }, walkSpeed: 3.6,
    build,
});
on("interior:enter", e => {
    if (!e || e.id !== ROOM_ID) return;
    const wk = thisWeek().week;
    if (W.been === wk) return;
    W.been = wk; saveSoon();
    emit("stat", { id: "purposeSimchas", n: 1 });
    emit("purpose:simcha", { kind: (S.cur || thisWeek()).kind.id, gift: giftNow(), dressed: dressed("luxury") ? "luxury" : "simcha" });
});

export const SIMCHA_DBG = { W, S, thisWeek, weekOf, simchaNow, giftNow, enter, solTip };
