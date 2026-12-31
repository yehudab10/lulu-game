// features/cityhall/lobby.js — 🏛️ INSIDE CITY HALL (the interiors engine, built from homes' kit + boxes, only when she
// walks in). Three dollhouse rooms, left → right:
//   the MAYOR'S OFFICE  his desk between two flags, a portrait of himself (painted by himself), the giant ceremonial
//                       scissors on the wall — and the mayor, unless he's out cutting a ribbon (ribbon.js)
//   the LOBBY           the front door, the take-a-number machine (NOW SERVING: 37, forever), two benches of people who
//                       have been waiting since Chanukah, the notice board, a poster of the mayor, his secretary's desk
//   the WINDOWS         PERMITS · TAXES · COMPLAINTS — one of them is always "BACK IN 5 MINUTES" (which one: the hour)
// Stage 1: lines only — nothing here pays or costs. Later stages hang the Taxes / Permits windows' real business on
// `WIN_HOOKS` (see index.js).
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { defineInterior, sliced, pick, pool } from "../interiors/engine.js";
import { rooms, signTexture, D } from "./rooms.js";
import { TOWNS, MAYOR, TICKET, WINDOWS, CLOSED, RESTS, CLERKS, COMPLAINTS, BOARD, WAITING, SECRETARY, OUT_CUTTING } from "./data.js";
import { S, saveSoon, force, townId, mayorIn, closedWindow, stat, kept } from "./state.js";
import { dressHall } from "./hall-set.js";

/** Other modules (stages 2–3) add what a window can DO: addWindowHook(id, async (rt, who, clerkName, { picked }) → true when
 *  handled, prio, offer) — `offer(rt)` → a short label when the hook has business with her RIGHT NOW, else null.
 *  SHE says what she came for (the owner, 2026-12-06: "when I wanted to get a passport from the permits table, I had to
 *  first pay my other stuff before it let me get my passport"): with two or more offers the clerk asks and she picks
 *  (the picked hook gets `picked: true` — it skips its own "what do you need?"); with one, or for hooks without an
 *  `offer`, it is as before — higher prio is asked first, the first that handles it wins, else the clerk's small talk.
 *  A NEW HOOK ALWAYS PASSES AN OFFER: business she didn't come for must never stand in front of what she did. */
export const WIN_HOOKS = {};
export function addWindowHook(id, fn, prio = 0, offer = null) {
    const l = WIN_HOOKS[id] || (WIN_HOOKS[id] = []);
    l.push({ fn, prio, offer }); l.sort((a, b) => b.prio - a.prio);
}
/** What a window's hooks offer her right now → [{ h, label }] (in asking order). */
export function windowOffers(id, rt) {
    const out = [];
    for (const h of WIN_HOOKS[id] || []) {
        if (typeof h.offer !== "function") continue;
        try { const label = h.offer(rt); if (label) out.push({ h, label }); } catch (e) { console.error("[cityhall] offer", e); }
    }
    return out;
}
const WIN_ASK = { permits: "Permits. What do you need?", taxes: "Taxes and fees. What'll it be?", complaints: "Complaints. Which one is yours?" };
/** A window's label override (e.g. "🖃 Get your form stamped"): WIN_LABELS[id] = () → string | null */
export const WIN_LABELS = {};
/** More of the room from later stages: LOBBY_BUILDERS.push((rt, B, info) => …) — called at the end of build, before the
 *  boxes are baked (info: { town, LB, MO, WN, bz }). MAYOR_LINES.push(town → a line | null): what he says first. */
export const LOBBY_BUILDERS = [];
export const MAYOR_LINES = [];
/** More complaints for the Complaints window: COMPLAINT_EXTRAS.push(town → [{ opt, reply }] | null). */
export const COMPLAINT_EXTRAS = [];

const secLine = pool(SECRETARY), closedLine = pool(CLOSED);
const clerkPools = {}; for (const w of WINDOWS) clerkPools[w.id] = pool(CLERKS[w.id]);
const CLERK_LOOKS = {
    permits: { name: "Mr. Stempler", key: "npcMan", colors: { Top: "#6D4C41", Bottom: "#37474F", Hair: "#9E9E9E" }, emoji: "📝" },
    taxes: { name: "Mrs. Penny Katz", key: "npcWoman", colors: { Top: "#2E7D32", Bottom: "#263238", Hair: "#3E2723" }, emoji: "💰" },
    complaints: { name: "Mr. Kvetchinsky", key: "npcMan", colors: { Top: "#546E7A", Bottom: "#212121", Hair: "#212121" }, emoji: "📣" },
};

export const LOBBY_DEF = defineInterior({
    id: "cityhall", name: "city hall", short: "city hall", emoji: "🏛️",
    title: "🏛️ CITY HALL", tagline: "Please take a number",
    model: "homesKit", models: ["npcWoman", "npcMan"], music: "../story-relax.mp3",
    light: "indoor", cam: { dist: 7.4, height: 5.4, lookY: 0.8, clampX: 6.6 }, walkSpeed: 3.6,
    build: sliced(build), tick,
});
/** Dress the room for the town she's in (the title chip). */
export function nameLobby(town) {
    const T = TOWNS[town] || TOWNS.lakewood;
    LOBBY_DEF.name = T.name; LOBBY_DEF.short = T.short; LOBBY_DEF.title = T.title; LOBBY_DEF.tagline = (kept(town) || {}).tagline || T.tagline;
    if (ctx.interiors.cityhall) ctx.interiors.cityhall.name = T.name;
}

function* build(rt) {
    const town = townId(), T = TOWNS[town] || TOWNS.lakewood, MY = MAYOR[town] || MAYOR.lakewood, K = kept(town);
    const V = rt.data.V = { town, kept: K, display: null, ding: 20 + Math.random() * 15, dingT: 0, closed: closedWindow(), mayor: mayorIn() };
    rt.root.visible = false;
    const B = rooms(rt, 3, { floors: ["#8D6E63", "#D7CCC8", "#BCAAA4"], walls: ["#E8E0CF", "#EDE6D6", "#E3DAC7"], door: 1, doorDx: 0 });
    const [MO, LB, WN] = B.cx, bz = -D / 2;
    const accent = T.tints.Accent;

    // ── the mayor's office ──
    B.put("Desk", MO, -1.35, 0, 1.6, 0.8);
    B.put("Chair", MO, -2.1, 0);
    B.put("Chair", MO - 0.5, -0.45, Math.PI); B.put("Chair", MO + 0.5, -0.45, Math.PI);
    B.put("Bookcase", MO - 2.4, bz + 0.3, 0, 1.0, 0.45);
    B.put("Couch", MO - 2.3, 1.4, Math.PI / 2, 2.0, 0.9);
    B.put("Plant", MO + 2.6, bz + 0.45, 0, 0.4, 0.4);
    B.put("Rug", MO, -0.4, 0);
    for (const [fx, fc] of [[-1.25, "#C62828"], [1.25, "#1565C0"]]) {
        B.box(0.05, 2.2, 0.05, "#B0B6BC", MO + fx, 1.1, bz + 0.35);
        B.box(0.02, 0.55, 0.8, fc, MO + fx, 1.9, bz + 0.78);
    }
    B.col("flags", MO - 1.4, MO + 1.4, bz, bz + 0.5);
    B.sign([T.mayor.short.toUpperCase(), "painted by himself"], MO, 1.85, bz + 0.02, 1.3, 0.9, { bg: "#5D4037", fg: ["#FFE082", "#FFFFFF"], font: 54, border: "#C9A646" });
    // the giant ceremonial scissors (on the wall, right of the desk)
    const gold = "#D4AF37";
    { const a = B.box(0.12, 1.3, 0.04, gold, MO + 2.15, 1.7, bz + 0.03); a.rotation.z = 0.35; const b = B.box(0.12, 1.3, 0.04, gold, MO + 2.15, 1.7, bz + 0.04); b.rotation.z = -0.35;
        B.box(0.36, 0.36, 0.03, "#C62828", MO + 1.95, 1.18, bz + 0.05); B.box(0.36, 0.36, 0.03, "#C62828", MO + 2.35, 1.18, bz + 0.05); }
    // a jar on the desk (Midwood: pickles, for voters; Lakewood: pens with his name on them)
    B.box(0.18, 0.24, 0.18, town === "midwood" ? "#7CB342" : "#90CAF9", MO + 0.55, 0.92, -1.3);

    // ── the lobby ──
    // the take-a-number machine (right of the door) + the NOW SERVING display on the back wall
    const tx = LB + 1.9, tz = 1.75;
    B.box(0.08, 1.0, 0.08, "#9E9E9E", tx, 0.5, tz); B.box(0.36, 0.42, 0.28, "#C62828", tx, 1.2, tz);
    B.box(0.2, 0.05, 0.05, "#FFFFFF", tx, 1.15, tz + 0.15);
    B.col("ticket", tx - 0.25, tx + 0.25, tz - 0.2, tz + 0.2);
    V.tex37 = rt.own(signTexture(["NOW SERVING", String(TICKET.nowServing)], 1.4, 0.7, { bg: "#1B1B1B", fg: ["#FF5252", "#FF1744"], font: 60, sizes: [0.7, 1.9] }));
    V.tex38 = rt.own(signTexture(["NOW SERVING", String(TICKET.nowServing + 1)], 1.4, 0.7, { bg: "#1B1B1B", fg: ["#FF5252", "#FF1744"], font: 60, sizes: [0.7, 1.9] }));
    V.display = B.sign(["NOW SERVING", String(TICKET.nowServing)], LB + 2.2, 2.25, bz + 0.02, 1.4, 0.7, { bg: "#1B1B1B", fg: ["#FF5252", "#FF1744"] });
    if (K && K.now) V.tex37 = rt.own(signTexture(["NOW SERVING", String(K.now)], 1.4, 0.7, { bg: "#1B1B1B", fg: ["#FF5252", "#FF1744"], font: 60, sizes: [0.7, 1.9] }));
    V.display.material.map = V.tex37;
    // the notice board + the mayor's poster
    B.box(1.5, 1.0, 0.04, "#A1887F", LB + 0.4, 1.55, bz + 0.03);
    for (let k = 0; k < 5; k++) B.box(0.34, 0.26, 0.02, ["#FFF59D", "#FFFFFF", "#B3E5FC", "#F8BBD0", "#C8E6C9"][k], LB - 0.1 + (k % 3) * 0.5, 1.75 - Math.floor(k / 3) * 0.42, bz + 0.06);
    B.sign(MY.poster, LB - 0.85, 1.7, bz + 0.03, 0.9, 1.15, { bg: accent, fg: ["#FFE082", "#FFFFFF", "#FFE082"], font: 70 });
    // two benches (backs to the door: they face the NOW SERVING sign) + the people waiting
    for (const bx of [-1.35, 1.2]) {
        B.box(1.6, 0.1, 0.45, "#6D4C41", LB + bx, 0.45, 0.35); B.box(1.6, 0.5, 0.08, "#6D4C41", LB + bx, 0.75, 0.6);
        B.box(0.06, 0.4, 0.4, "#5D4037", LB + bx - 0.75, 0.2, 0.35); B.box(0.06, 0.4, 0.4, "#5D4037", LB + bx + 0.75, 0.2, 0.35);
        B.col("bench" + bx, LB + bx - 0.82, LB + bx + 0.82, 0.1, 0.68);
    }
    const waiting = K && K.waiting ? K.waiting() : WAITING.slice().sort(() => Math.random() - 0.5).slice(0, 2);
    V.waiting = waiting;
    waiting.forEach((w, i) => {
        const x = LB + (i ? 1.35 : -1.7);
        try { rt.person("wait" + i, /^A man\b/.test(w.name) ? "npcMan" : "npcWoman", { x, z: 0.32, ry: Math.PI }, { name: w.name, colors: w.colors, pose: { sit: true }, y: w.cushion ? 0.09 : 0.05, faceLulu: false, collide: false }); } catch (e) { /* model */ }
        if (w.cushion) { const c = new THREE.Mesh(rt.own(new THREE.SphereGeometry(1, 20, 10)), B.mat(w.cushion)); V.cushion = c; c.scale.set(0.3, 0.05, 0.23); c.position.set(x, 0.54, 0.33); c.castShadow = c.receiveShadow = true; rt.add(c); }
    });
    // the secretary at her desk (back-left, beside the doorway into the mayor's office)
    B.put("Desk", LB - 1.95, -1.9, 0, 1.4, 0.7);
    try { rt.person("secretary", "npcWoman", { x: LB - 1.95, z: -2.45, ry: 0 }, { name: T.secretary.name, colors: T.secretary.colors, pose: {} }); } catch (e) { /* model */ }
    B.put("Plant", LB + 2.65, 2.2, 0, 0.4, 0.4);

    // ── the windows ──
    const wx = [WN - 2.0, WN, WN + 2.0], cz = -1.55;
    B.box(6.0, 1.05, 0.55, "#8D6E63", WN, 0.52, cz);                     // one long counter
    B.box(6.04, 0.06, 0.62, "#D7CCC8", WN, 1.07, cz);
    B.col("counter", WN - 3.1, WN + 3.1, cz - 0.3, cz + 0.3);      // (the counter spans the room: nobody gets behind it)
    for (let k = 0; k < 4; k++) B.box(0.08, 1.6, 0.55, "#5D4037", WN - 3.0 + k * 2.0, 1.85, cz);     // the dividers
    const glass = B.mat("#B3E5FC");
    WINDOWS.forEach((w, i) => {
        const x = wx[i], shut = V.closed === i;
        const g = B.box(1.9, 1.1, 0.03, glass, x, 1.65, cz + 0.05); g.material = rt.own(new THREE.MeshStandardMaterial({ color: "#B3E5FC", transparent: true, opacity: 0.35, roughness: 0.1 }));
        B.sign([w.label], x + 0.12, 2.45, cz + 0.08, 1.56, 0.36, { bg: accent, fg: "#FFFFFF", font: 64 });       // (lettering only: hall-set.js paints the drawn icon beside it — no emoji on a sign)
        if (shut && K && K.back) B.sign([K.back, " "], x, 1.45, cz + 0.08, 0.9, 0.55, { bg: "#FFF59D", fg: ["#C62828"], font: 110, border: "#C62828" });
        else if (shut) B.sign(["BACK IN", "5 MINUTES"], x, 1.45, cz + 0.08, 0.9, 0.55, { bg: "#FFF59D", fg: ["#C62828", "#3E2723"], font: 64, border: "#C62828" });
        else {
            const L = CLERK_LOOKS[w.id];
            try { rt.person("clerk_" + w.id, L.key, { x, z: bz + 0.55, ry: 0 }, { name: L.name, colors: L.colors, pose: {}, faceLulu: false, collide: false }); } catch (e) { /* model */ }
        }
        rt.hot({ id: "win_" + w.id, x, z: cz + 0.95, r: 0.95, who: shut ? null : "clerk_" + w.id,
            label: () => shut ? `🚪 ${w.label} — ${K && K.back ? K.back : "back in 5 minutes"}` : (WIN_LABELS[w.id] && WIN_LABELS[w.id]()) || `${w.emoji} ${w.label} window`,
            action: r => windowTalk(r, w, shut) });
    });

    // ── hotspots: the lobby + the office ──
    rt.hot({ id: "ticket", x: tx, z: tz + 0.6, r: 0.9, label: "🎫 Take a number", action: takeNumber });
    // ✋ the free end of each waiting bench (ci/roomuse — features/usables: sit and wait like everyone else; friends see her)
    if (ctx.usables && ctx.usables.attach) for (const [k, sx] of [[0, -0.92], [1, 0.78]]) ctx.usables.attach(rt, { id: "bench" + k, kind: "sit", what: "bench", x: LB + sx, z: -0.3, r: 0.6, seat: { x: LB + sx, z: 0.34, ry: Math.PI }, col: "bench" + (k ? 1.2 : -1.35) });
    rt.hot({ id: "board", x: LB + 0.4, z: bz + 0.95, r: 0.9, label: "📌 Read the notice board", action: r => r.say("The notice board", pick(BOARD[town] || BOARD.lakewood), { emoji: "📌", color: "#6D4C41" }) });
    rt.hot({ id: "poster", x: LB - 0.75, z: bz + 1.05, r: 0.6, label: `🖼️ Look at the poster`, action: r => r.say("Lulu", pick([`${T.mayor.short}'s face. Smiling. At everyone. All the time.`, "Someone drew a mustache on him. It's an improvement.", "The poster is bigger than the notice board. Priorities."]), { emoji: "🖼️" }) });
    waiting.forEach((w, i) => rt.hot({ id: "wait" + i, x: LB + (i ? 1.35 : -1.7), z: 1.15, who: "wait" + i, r: 0.75, label: `💬 ${w.name}`,
        action: r => r.say(w.name, w.line, { emoji: "⏳", person: r.byId["wait" + i], color: "#5D4037" }) }));
    rt.hot({ id: "secretary", x: LB - 1.95, z: -1.05, who: "secretary", r: 0.9, label: `💬 ${T.secretary.name}`,
        action: r => r.say(T.secretary.name, V.mayor ? secLine() : OUT_CUTTING, { emoji: "🗂️", person: r.byId.secretary, color: "#6A1B9A" }) });
    if (V.mayor) {
        try { rt.person("mayor", "npcMan", { x: MO, z: -2.1, ry: 0 }, { name: T.mayor.name, colors: T.mayor.colors, pose: { sit: true }, y: 0.05, scale: 1.04 }); } catch (e) { /* model */ }
        rt.hot({ id: "mayor", x: MO, z: -0.5, who: "mayor", r: 1.1, label: `${T.mayor.emoji} Meet ${T.mayor.short}`, action: talkMayor });
    } else {
        rt.hot({ id: "mayor", x: MO, z: -0.5, r: 1.1, label: "🪑 Look at the mayor's empty chair", action: r => r.say("Lulu", pick(["Empty. A note on the desk: 'OUT CUTTING. BACK SOON.' Behind it, his portrait smiles at nobody.", "His chair is still spinning. He left in a hurry. A ribbon emergency."]), { emoji: "🪑" }) });
    }
    rt.hot({ id: "scissors", x: MO + 2.15, z: bz + 0.95, r: 0.8, label: "✂️ Look at the giant scissors", action: r => r.say("Lulu", pick(["Giant golden scissors. For ribbons. He's cut forty-one this year.", "A label: 'THE SCISSORS OF THE PEOPLE. DO NOT TOUCH. — the people'."]), { emoji: "✂️" }) });

    for (const f of LOBBY_BUILDERS) { try { f(rt, B, { town, LB, MO, WN, bz }); } catch (e) { console.error("[cityhall] builder", e); } }
    B.bake();       // (every plain box above → one mesh)
    // 🏛️ set-dressed (ci/roomdress): marble, brass grilles, a rope line, pilasters, past mayors — hall-set.js
    try { yield* dressHall(rt, { town, LB, WN, cz, accent }); } catch (e) { console.error("[cityhall] dress", e); }
    // Lulu: in through the front door
    // (ci/polish4: two steps in — at the door the camera behind her had the front wall at its back and looked straight down
    //  on her head; from here it sits behind her and looks up the hall at the benches and the windows)
    rt.lulu.obj.position.set(B.doorX, 0, D / 2 - 1.9);
    rt.lulu.obj.rotation.y = Math.PI - (innerWidth > innerHeight ? 0.2 : 0);       // (sideways a touch left: the ticket machine by the door stays out of the corner)
    rt.wait(0.9).then(() => {
        if (rt.disposed || !rt.byId.secretary) return;
        rt.bubble(V.mayor ? pick(["Take a number, dear!", "Welcome to city hall! Take a number."]) : "The mayor's out. Ribbon cutting.", rt.byId.secretary.p.obj, 3.0);
    });
}

async function takeNumber(rt) {
    const V = rt.data.V;
    S.ticket = (S.ticket || 411) + 1;
    S.pulls = (S.pulls || 0) + 1;
    saveSoon();
    stat("cityhallTickets");
    const line = S.pulls > 12 && Math.random() < 0.3 ? TICKET.tooMany : pick((V.kept && V.kept.pulls) || TICKET.pulls).replace("{n}", S.ticket);
    await rt.say("🎫 Take-a-number", line, { emoji: "🎫", color: "#C62828" });
}

// ci/freedom (golden rule 14): a window that says BACK IN 5 MINUTES isn't a wall — the clerk at the next window covers it,
// "for the coffee fund" (a small envelope: COVER.fee, a sink; City Hall's people see a crooked mark — react's "hall").
export const COVER = { fee: 5,
    ask: ["{away}'s on break. I can do {win} — for the coffee fund. {fee}. Nobody'll mind. Nobody'll KNOW.", "Psst. {away} won't be back for an hour. 'Five minutes.' {fee} for the coffee fund and I'll do {win} myself."],
    done: ["*slides over to the next window* What do you need, sweetheart?", "Fine. FINE. *moves the BACK IN 5 sign an inch* What do you need?"],
    wait: "I'll wait." };
async function windowTalk(rt, w, shut, as = null) {
    const day = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null;
    if (day && (day.shabbos || day.yomtov)) return rt.say(w.label, pick(RESTS).replace("{day}", day.shabbos ? "Shabbos" : "Yom Tov"), { emoji: "🕯️", color: "#795548" });
    if (shut) {
        const K = kept(rt.data.V.town), gone = !!(K && K.back);
        await rt.say(`${w.label}`, gone ? pick(K.closed) : closedLine(), { emoji: "🚪", color: "#795548" });
        if (rt.disposed) return;
        const i0 = WINDOWS.indexOf(w), nb = [i0 - 1, i0 + 1].map(i => WINDOWS[i]).find(x => x && rt.byId["clerk_" + x.id]);
        if (!nb) return;
        const NL = CLERK_LOOKS[nb.id], nwho = rt.byId["clerk_" + nb.id], away = CLERK_LOOKS[w.id].name;
        const ask = pick(COVER.ask.filter(l => !gone || !/five minutes/i.test(l))).replace("{away}", away).replace("{win}", w.label.toLowerCase()).replace("{fee}", `${COVER.fee} coins`);
        // (waiting first: a blind press never pays — the envelope is a choice she makes)
        const k = await rt.choose(NL.name, ask, [COVER.wait, `☕ "For the coffee fund" — ${COVER.fee} 💰`], { emoji: NL.emoji, person: nwho });
        if (rt.disposed || k !== 1 || !rt.pay(COVER.fee)) return;
        stat("cityhallCovered");
        try { if (ctx.react && ctx.react.did) ctx.react.did("coffeefund", { crooked: 1 }, [], "hall"); } catch (e) { /* no react */ }
        emit("cityhall:corrupt", { who: nb.id, act: "cover", n: COVER.fee });
        await rt.say(NL.name, pick(COVER.done.filter(l => !gone || !/BACK IN/.test(l))), { emoji: NL.emoji, person: nwho });
        if (rt.disposed) return;
        return windowTalk(rt, w, false, { L: NL, who: nwho });
    }
    const L = as ? as.L : CLERK_LOOKS[w.id], who = as ? as.who : rt.byId["clerk_" + w.id];
    let hooks = WIN_HOOKS[w.id] || [];
    // more than one thing she could be here for: she picks — nothing she owes stands in front of what she came for
    // (AGENTS.md golden rule 13). A picked item that answers "not now / something else" (→ false) comes BACK to the menu.
    let offers = windowOffers(w.id, rt);
    for (let round = 0; offers.length >= 2; round++) {
        const i = await rt.choose(L.name, round ? "Anything else?" : WIN_ASK[w.id] || "What do you need?", offers.map(x => x.label).concat([round ? "👋 That's all" : "💬 Just chatting"]), { emoji: L.emoji, person: who });
        if (rt.disposed) return;
        if (!(i >= 0 && i < offers.length)) {
            if (round) return;
            hooks = hooks.filter(h => typeof h.offer !== "function");     // (just chatting: only the hooks that decide for themselves)
            break;
        }
        let done = true;
        try { done = await offers[i].h.fn(rt, who, L.name, { picked: true }); } catch (e) { console.error("[cityhall] window", e); }
        if (done || rt.disposed || round >= 3) return;
        offers = windowOffers(w.id, rt);
        if (offers.length < 2) return;
    }
    for (const h of hooks) {
        try { if (await h.fn(rt, who, L.name, { picked: false })) return; } catch (e) { console.error("[cityhall] window", e); }
        if (rt.disposed) return;
    }
    if (w.id === "complaints") {
        const list = COMPLAINTS.slice();
        for (const f of COMPLAINT_EXTRAS) { try { const x = f(rt.data.V.town); if (x) list.unshift(...x); } catch (e) { /* none */ } }
        const opts = list.map(c => c.opt).concat(["💬 Just looking"]);
        const i = await rt.choose(L.name, clerkPools.complaints(), opts, { emoji: L.emoji, person: who });
        if (i >= 0 && i < list.length && !rt.disposed) {
            stat("cityhallComplaints");
            emit("cityhall:complaint", { about: list[i].opt });
            await rt.say(L.name, list[i].reply, { emoji: L.emoji, person: who });
        }
        return;
    }
    return rt.say(L.name, clerkPools[w.id](), { emoji: L.emoji, person: who });
}

async function talkMayor(rt) {
    const town = rt.data.V.town, T = TOWNS[town] || TOWNS.lakewood, MY = MAYOR[town] || MAYOR.lakewood, who = rt.byId.mayor;
    const o = { emoji: T.mayor.emoji, person: who, color: "#283593" };
    if (!rt.data.V.met) {
        rt.data.V.met = true;
        let first = null;
        for (const f of MAYOR_LINES) { try { first = first || f(town); } catch (e) { /* none */ } }
        await rt.say(T.mayor.name, first || pick(MY.hello), o);
        if (rt.disposed) return;
    }
    const i = await rt.choose(T.mayor.name, "What can I do for you? Within reason. Mostly ribbons.", ["🏙️ What have you done for the town?", "🤳 A selfie with the mayor", "👋 Just saying hi"], o);
    if (rt.disposed) return;
    if (i === 0) await rt.say(T.mayor.name, pick(MY.done), o);
    else if (i === 1) { stat("cityhallSelfies"); await rt.say(T.mayor.name, MY.selfie, o); if (who) rt.burst(who.p.obj.position.clone().setY(1.8), undefined, 10, 1.6, 0.05); }
    else await rt.say(T.mayor.name, pick(MY.bye), o);
    S.metMayor = S.metMayor || {}; if (!S.metMayor[town]) { S.metMayor[town] = true; saveSoon(); }
    emit("cityhall:mayor", { town, ask: i });
}

function tick(rt, dt) {
    const V = rt.data.V;
    if (!V || !V.display) return;
    // now and then the display flicks to 38 — the man with ticket 38 jumps up — and it's straight back to 37
    if (V.dingT > 0) {
        V.dingT -= dt;
        if (V.dingT <= 0) { V.display.material.map = V.tex37; V.display.material.needsUpdate = true; }
        return;
    }
    // (🌍 a shared room: the ding on the world clock — the same moment on every screen; rt.moment)
    if (force.noDing || (V.kept && V.kept.now)) return;
    const pm = ctx.policy ? ctx.policy.of(V.town, "permits") : 1;      // (careers › the mayor governs: the Permits line moves faster / slower)
    rt.moment("ding", 28 / pm, 48 / pm, dt, () => {
        V.dingT = 1.6;
        V.display.material.map = V.tex38; V.display.material.needsUpdate = true;
        const w = rt.byId.wait0;
        if (w && V.waiting[0] && /38/.test(V.waiting[0].name)) rt.bubble("THAT'S ME! …oh. Never mind.", w.p.obj, 2.2);
        else if (rt.byId.secretary) rt.bubble("*ding*", rt.byId.secretary.p.obj, 1.2);
    });
}
