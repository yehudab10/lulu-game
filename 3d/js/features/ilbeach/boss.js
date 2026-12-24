// features/ilbeach/boss.js — 🪑 HER ROWS: two chairs under her arms, set down where she likes, a rope, somebody at the rope, a price said out loud. And whoever minds: the
// lifeguard's megaphone, Nachum's towels. The inspector + the birthday are in birthday.js.
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { addCoins } from "../../core/driving.js";
import { wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { tone, sfx } from "../interiors/fx.js";
import { LOT, TUNE, TYPES, ASKS, LULU, ZALMAN, GUARD, NACHUM, TEXTS, SIGN } from "./data.js";
import * as R from "./rules.js";
import { S, V, save, log, live, here, free, onFoot, local, beachOpen, crowdAt, hour, pick, roll, fill, herSay, text, slotAt, chairsOut, seated, rowsOut, side, shade, LETTER, W, holy } from "./state.js";
import { SD, carryAt, TOPS, BOTS, SKINS } from "./sand.js";
import { add, go, drop, folkTick, FK } from "./folk.js";
import { birthdayTick, whistle, inspecting, endParty } from "./birthday.js";
import { PL } from "../town/plan.js";

const N = TUNE.cols * TUNE.rows, GATE = LOT.gate; export const B = { zal: null, nach: null, lay: 40, near: null };
const bag = Object.keys(TYPES).flatMap(k => Array(TYPES[k].w).fill(k)), rnd = Math.random;
const dist = (l, q) => Math.hypot(l.x - q.x, l.z - q.z), paper = () => { try { const M = ctx.misrad; return M && M.papers ? M.papers.kind("beach") : null; } catch (e) { return null; } };
export const isLegal = () => R.legal(rowsOut().length, chairsOut(), paper());
const eyeUp = (n, why) => { if (isLegal() && n > 0 && why !== "trap") return; V.eye = Math.max(0, V.eye + n); };
const pay = n => { if (wallet.coins < n) { sfx.deny(); return false; } wallet.spend(n); H.toast(`−${n} 💰`, "red", { key: "ilbeach" }); return true; };

// ── 🪑 the chairs ──
/** Where the next chair would go: the free place nearest to a step in front of her. */
export function ghost() {
    if (!V.carry) return -1; const l = local(); if (!l) return -1; const h = ctx.foot.obj.rotation.y - PL.ROT, x = l.x + Math.sin(h) * 0.9, z = l.z + Math.cos(h) * 0.9; if (x < LOT.x0 - 2 || x > LOT.x1 + 2 || z < 82 || z > LOT.z1 + 1.5) return -1;
    let b = -1, d = 3.2; for (let i = 0; i < N; i++) if (!V.slots[i]) { const p = slotAt(i), q = Math.hypot(p.x - x, (p.z - z) * 0.8); if (q < d) { d = q; b = i; } } return b;
}
export function setDown() { const i = ghost(); if (i < 0) return false; V.slots[i] = { who: null, towel: 0 }; V.carry--; V.dirty = true; tone(300, 0.06, "square", 0.06); tone(210, 0.08, "square", 0.05, 0, 0.05); if (ctx.foot.lulu && ctx.foot.lulu.act) ctx.foot.lulu.act("place"); const n = chairsOut(); if (n === 1 || (n % 8 === 0 && n < 40)) herSay(n === 1 ? LULU.first[S.days ? 0 : 1] : pick(LULU.place)); log("set", { i }); return true; }
export function takeUp() { const n = Math.min(S.cart ? 4 : 2, S.own - chairsOut() - V.carry, (S.cart ? 4 : 2) - V.carry); if (n <= 0) return false; V.carry += n; V.dirty = true; tone(260, 0.07, "square", 0.06); if (ctx.foot.lulu && ctx.foot.lulu.act) ctx.foot.lulu.act("take"); log("take", { n }); return true; }
export function openUp() { if (V.open || chairsOut() < 2 || !beachOpen()) return false; V.open = true; V.eye = 0; V.served = 0; V.take = 0; V.next = 5; V.warned = 0; S.days++; save(); tone(523, 0.1, "triangle", 0.1); tone(784, 0.16, "triangle", 0.1, 0, 0.1); herSay(LULU.rope[0], 3); emit("ilbeach:open", { chairs: chairsOut() }); emit("stat", { id: "ilbeachDays", n: 1 }); log("open"); return true; }
/** Everybody up, chairs back on the stack. how: "pack" (she did it) | "dusk" | "left" */
export function closeUp(how = "pack") {
    if (!V.open && !chairsOut() && !V.carry) return; const n = chairsOut(); for (const q of V.q) leave(q, ""); V.q.length = 0; V.slots.fill(null); V.carry = 0; V.dirty = true; endParty(); if (how === "left" && n > 4 && S.own > 2) { S.own--; S.away = 1; } if (V.take > S.best) S.best = V.take; const took = V.take; V.open = false; V.eye = 0; V.take = 0; save(); emit("ilbeach:close", { how, took }); log("close", { how, took });
    if (how === "pack") herSay(LULU.pack[0], 3); if (took > 60 && !S.told.ruchie) { S.told.ruchie = 1; setTimeout(() => text(TEXTS.ruchie), 60000); }
}

// ── 🗣️ somebody at the rope ──
const Q = i => ({ x: 14.6 - (i % 2) * 0.9, z: 97.2 - i * 2.1 });
/** (one voice at the rope at a time) */
const greet = (q, sec) => { if (S.play < (V.hushT || 0)) return; V.hushT = S.play + sec; q.f.say(q.ask, sec); };
function arriveOne(force) {
    if (V.q.length >= 3) return null; const type = force || bag[Math.floor(rnd() * bag.length)], T = TYPES[type], n = T.n[0] + Math.floor(rnd() * (T.n[1] - T.n[0] + 1)), side_ = rnd() < 0.5, f = add({ key: T.key, colors: T.colors, name: T.name }, side_ ? 3 : 6, 66); if (!f) return null;
    const q = { type, n, f, t: 0, ph: "come", more: [], ask: pick(T.ask), left: 34 }; V.q.push(q); const p = Q(V.q.length - 1); go(f, [[side_ ? 1 : 3, 74], [p.x - 1, p.z - 6], [p.x, p.z]], 2.1, () => { q.ph = "wait"; f.face = { x: GATE.x + 3, z: p.z }; greet(q, 4.6); });
    for (let k = 1; k < Math.min(n, 3); k++) { const m = add({ key: k % 2 ? "npcMan" : "npcWoman", colors: { Shirt: TOPS[(V.served + k * 3) % 9], Pants: BOTS[(k + n) % 6], Hair: "#3E2723" } }, f.x - k * 0.9, f.z - k * 0.7); if (m) { q.more.push(m); go(m, [[side_ ? 0 : 2, 74 - k], [p.x - 1 - k * 0.8, p.z - 6], [p.x - k * 0.95, p.z - 0.8]], 2.1); } } V.served++; log("come", { type, n }); return q;
}
/** Off they go; t = the parting word. */
function leave(q, t) { q.ph = "off"; if (t) q.f.say(t, 3.4); for (const m of [q.f, ...q.more]) { m.face = null; go(m, [[m.x - 3, m.z - 8], [2, 72], [m.x > 5 ? 18 : -8, 58]], 1.9, drop); } }
/** Her stock of things to say: which rows have room for them, and three prices. */
function offers(q) {
    const used = rowsOut(), n = used.length, T = TYPES[q.type], room = used.filter(r => side(r, q.n)); if (!room.length) return []; const f = room[0], b = room[room.length - 1], at = r => used.indexOf(r), P = r => R.prices(at(r), n, shade(r)); void T;
    const o = f === b ? [[f, 2], [f, 1], [f, 0]] : [[f, 2], [f, 1], [b, 1]]; return o.map(([r, k]) => ({ r, p: P(r)[k], ask: ASKS[2 - k], rows: f !== b, w: R.worth(q.type, at(r), n, shade(r)) }));
}
export async function sell(q) {
    if (!q || q.ph !== "wait" || V.busy) return; const T = TYPES[q.type], o = { emoji: "🏖️", color: "#0288D1", person: q.f.p }, F = q.f; V.busy = true; F.face = local(); let shut = null;
    try {
        const L = offers(q); if (!L.length) { herSay(LULU.full[0], 3); V.q.splice(V.q.indexOf(q), 1); leave(q, "No room TOGETHER? Then it's not a row. It's a rumor."); return; } const each = q.n > 1 ? ", each" : "";
        const i = await choose(`${T.name}${q.n > 1 && q.type !== "couple" ? ` (${q.n} of them)` : ""}`, q.ask, L.map(x => `${x.rows ? `Row ${LETTER[x.r]}: ${x.ask.toLowerCase()}` : x.ask}${x.rows && shade(x.r) ? ", with shade" : ""}${each} · ${x.p} 💰`).concat("For you? Nothing. Sit"), o); if (!V.q.includes(q) || inspecting()) return; V.q.splice(V.q.indexOf(q), 1);
        const gift = i === L.length, x = L[Math.max(0, Math.min(L.length - 1, i))]; let price = gift ? 0 : x.p; if (i < 0) { V.q.unshift(q); return; }
        if (T.trap) { if (gift) { F.say(T.no[0], 3.6); eyeUp(-TUNE.eyes.kind); leave(q, ""); } else { shut = pick(T.yes); leave(q, shut); V.eye += TUNE.eyes.trap; tone(180, 0.3, "sawtooth", 0.05, 120); } log("socks", { gift }); return; }
        if (gift) { seat(q, side(L[0].r, q.n), 0); if (T.free) { eyeUp(-TUNE.eyes.kind * 2); S.told.zeide = 1; } F.say(T.free ? T.yes[0] : "For NOTHING? …What's wrong with it?", 3.6); return; }
        let a = R.answer(q.type, price, x.w); if (a.how === "haggle") { const j = await choose(T.name, [`${price}? I'll give you ${a.offer}. And I'm smiling while I say it.`, `${a.offer}. That's what I paid for the HAT.`, `Make it ${a.offer} and I'll tell people it's nice.`][V.served % 3], [`Deal${each} · ${a.offer} 💰`, "It's got a VIEW", "‹ No"], o); if (inspecting()) return; if (j === 0) { price = a.offer; a = { how: "yes" }; } else if (j === 1 && roll() < 0.38) a = { how: "yes" }; else a = { how: "no" }; }
        if (a.how === "yes") { F.say(pick(T.yes), 3); seat(q, side(x.r, q.n), price); } else { leave(q, pick(T.no)); eyeUp(T.loud || 0, "loud"); if (rnd() < 0.4) herSay(pick(LULU.walked)); log("walked", { type: q.type, price }); }
    } finally { V.busy = false; }
}
/** Down they sit, coins in her hand. */
function seat(q, slots, price) {
    if (!slots) { leave(q, "…Where?"); return; } const n = slots.length, mid = slotAt(slots[0]); q.ph = "seat"; slots.forEach((i, k) => { const s = V.slots[i]; s.who = { type: q.type, until: S.play + TUNE.stay[0] + rnd() * (TUNE.stay[1] - TUNE.stay[0]), hat: 0, k: 0, wait: 1, top: k ? TOPS[(i * 5 + V.served) % 9] : TYPES[q.type].colors.Shirt, bot: k ? BOTS[(i + V.served) % 6] : TYPES[q.type].colors.Pants, skin: SKINS[(i * 3 + V.served) % 5], price }; });
    const sit = () => { for (const i of slots) if (V.slots[i] && V.slots[i].who) V.slots[i].who.wait = 0; V.dirty = true; drop(q.f); for (const m of q.more) drop(m); }; q.f.face = null; go(q.f, [[GATE.x + 1, GATE.z], [GATE.x + 1.6, mid.z + 1.0], [mid.x, mid.z + 0.8]], 2.7, sit); q.more.forEach((m, k) => go(m, [[GATE.x + 1, GATE.z - 0.6], [GATE.x + 1.6, mid.z + 1.3], [slotAt(slots[Math.min(k + 1, n - 1)]).x, mid.z + 0.8]], 2.7));
    S.sold += n; if (price > 0) { let c = price * n; if (S.deal) { const cut = Math.floor(c / 5); c -= cut; V.cut = (V.cut | 0) + cut; } addCoins(c, "ilbeach"); V.take += c; S.made += c; sfx.coin(); H.toast(`+${c} 💰`, "gold", { key: "ilbeach" }); } if (S.sold < 12 && rnd() < 0.6) herSay(pick(LULU.sold)); save(); emit("ilbeach:sold", { n, price }); log("sold", { type: q.type, n, price });
}

// ── 📣 the lifeguard · 🧺 Nachum · 🪑 Zalman ──
export const shout = (t, s = 4.4) => { const a = SD.anchor.guard; if (a && ctx.foot.say) { ctx.foot.say(a, t, s, { own: true }); tone(420, 0.12, "sawtooth", 0.05, 380); tone(520, 0.2, "sawtooth", 0.05, 440, 0.12); } log("shout"); };
export const guardFriend = () => S.play < S.cold;
async function guard() { if (guardFriend()) { herSay("He's got one."); shout(GUARD.again, 3.4); return; } if (!pay(TUNE.drink)) return herSay("I can't afford MINT."); S.cold = S.play + 420; eyeUp(-TUNE.eyes.drink); save(); shout(pick(GUARD.thanks), 4.6); log("cold"); }
async function nachum() {
    const o = { emoji: NACHUM.emoji, color: NACHUM.color, person: B.nach && B.nach.p }; V.busy = true;
    try {
        if (S.deal) { await say(NACHUM.name, pick(NACHUM.partner), o); return; } const i = await choose(NACHUM.name, NACHUM.hi[S.told.nachum ? 1 : 0], NACHUM.opts, o); S.told.nachum = 1;
        if (i === 0) { S.nach = Math.max(-4, S.nach - 1); await say(NACHUM.name, NACHUM.off[0], o); } else if (i === 1) { if (S.own - chairsOut() - V.carry < 1 || S.own <= TUNE.chair.start) { await say(NACHUM.name, "Which one? They're all sold. I counted.", o); return; } S.own--; S.nach = 4; V.dirty = true; if (B.nach) B.nach.pose = { sit: true }; await say(NACHUM.name, NACHUM.gift[0], o); log("gift"); } else if (i === 2) { S.deal = 1; S.nach = 4; await say(NACHUM.name, NACHUM.split[0], o); log("deal"); } save();
    } finally { V.busy = false; }
}
/** Towels on her empty chairs, whenever she's looking the other way. */
function towels(dt, l) {
    if (S.nach >= 3 || S.deal || !B.nach || B.nach.path.length || inspecting()) return; if ((B.lay -= dt) > 0) return; B.lay = 34 + rnd() * 26; const e = []; for (let i = 0; i < N; i++) { const s = V.slots[i]; if (s && !s.who && !s.towel && dist(l, slotAt(i)) > 6) e.push(i); } if (e.length < 3) return; const i = e[Math.floor(rnd() * e.length)], p = slotAt(i);
    B.nach.pose = {}; go(B.nach, [[LOT.x1 + 1, p.z + 1.1], [p.x, p.z + 1.0]], 2.3, f => { const s = V.slots[i]; if (s && !s.who) { s.towel = 1; const m = i % TUNE.cols < 7 ? V.slots[i + 1] : null; if (m && !m.who) m.towel = 1; V.dirty = true; f.say(pick(NACHUM.lay), 3); log("towel", { i }); } go(f, [[LOT.x1 + 1, p.z + 1.1], [LOT.nachum.x, LOT.nachum.z]], 2.1, q => { q.h = Math.PI; }); });
}
export function offTowel() { const l = local(); if (!l) return -1; let b = -1, d = 2.3; for (let i = 0; i < N; i++) if (V.slots[i] && V.slots[i].towel) { const p = slotAt(i), q = dist(l, p); if (q < d) { d = q; b = i; } } return b; }
function towelOff() { const i = offTowel(); if (i < 0) return; for (const k of [i - 1, i, i + 1]) if (V.slots[k] && V.slots[k].towel && Math.floor(k / TUNE.cols) === Math.floor(i / TUNE.cols)) V.slots[k].towel = 0; V.dirty = true; S.nach = Math.max(-4, S.nach - 0.5); tone(500, 0.12, "sine", 0.07, 900); if (ctx.foot.lulu && ctx.foot.lulu.act) ctx.foot.lulu.act("toss"); herSay(pick(LULU.towel)); if (S.nach <= -3 && B.nach) { S.nach = -1; B.nach.say(NACHUM.mad[0], 4); eyeUp(TUNE.eyes.towel * 4); } save(); log("towelOff"); }
async function zalman() {
    const o = { emoji: ZALMAN.emoji, color: ZALMAN.color, person: B.zal && B.zal.p }, t = l => say(ZALMAN.name, l, o); V.busy = true;
    try {
        if (!S.met) { const i = await choose(ZALMAN.name, ZALMAN.first, [`Two chairs · ${TUNE.chair.first} 💰`, "‹ I'm just looking at the sea"], o); if (i !== 0) return; if (!pay(TUNE.chair.first)) return t(ZALMAN.broke); S.met = 1; S.own = TUNE.chair.start; V.dirty = true; save(); emit("ilbeach:start", {}); await t(ZALMAN.tips[0]); return; }
        if (S.away) { S.away = 0; save(); if (await t(pick(ZALMAN.away)) < 0) return; }
        for (let k = 0; k < 6; k++) {
            const c = R.chairPrice(S.own) * 2, W_ = ZALMAN.rows, rows = []; if (S.own < N) rows.push([fill(W_.chairs, { n: c }), "chairs"]); if (S.umb < TUNE.rows) rows.push([fill(W_.umb, { n: TUNE.umbrellas }), "umb"]); if (!S.cart) rows.push([fill(W_.cart, { n: TUNE.cart }), "cart"]); rows.push([W_.tip, "tip"]); if (chairsOut() || V.open) rows.push([W_.pack, "pack"]); rows.push([W_.no, ""]);
            const i = await choose(ZALMAN.name, k ? "What else?" : pick(ZALMAN.menu), rows.map(r => r[0]), o), w = rows[i] ? rows[i][1] : ""; if (!w) return;
            if (w === "chairs") { if (!pay(c)) { await t(ZALMAN.broke); continue; } S.own = Math.min(N, S.own + 2); V.dirty = true; await t(pick(ZALMAN.bought)); } if (w === "umb") { if (!pay(TUNE.umbrellas)) { await t(ZALMAN.broke); continue; } S.umb++; V.dirty = true; await t(ZALMAN.umb); } if (w === "cart") { if (!pay(TUNE.cart)) { await t(ZALMAN.broke); continue; } S.cart = 1; await t(ZALMAN.cart); }
            if (w === "tip") { const pp = S.tip % 4 === 3 && !paper(); await t(pp ? ZALMAN.paper : ZALMAN.tips[S.tip % ZALMAN.tips.length]); if (pp) { try { if (ctx.misrad && ctx.misrad.want) ctx.misrad.want("beach", "Zalman"); } catch (e) { /* no office */ } } S.tip++; } if (w === "pack") { closeUp("pack"); return; } save();
        }
    } finally { V.busy = false; }
}

// ── ✋ one spot for the whole beach: what she's standing next to ──
function what() {
    if (!here() || !free() || inspecting()) return null; const l = local(); if (!l || l.x < -4 || l.x > 56 || l.z < 64) return null; const open = beachOpen();
    if (V.carry) { const i = ghost(); if (i >= 0) return { id: "set", x: l.x, z: l.z, label: `SET IT DOWN · ROW ${LETTER[slotAt(i).r]}`, act: setDown }; }
    if (!V.carry) { const q = V.q.find(q => q.ph === "wait" && dist(l, q.f) < 3.2); if (q) return { id: "sell", x: q.f.x, z: q.f.z, label: `💬 ${TYPES[q.type].name.toUpperCase()}`, act: () => sell(q) }; }
    if (S.met && !V.open && open && chairsOut() >= 2 && !V.carry && dist(l, GATE) < 3) return { id: "rope", x: GATE.x, z: GATE.z, label: "PUT UP THE ROPE", act: openUp };
    if (S.met && dist(l, LOT.stack) < 2.2 && S.own - chairsOut() - V.carry > 0 && V.carry < (S.cart ? 4 : 2) && open) return { id: "take", x: LOT.stack.x, z: LOT.stack.z, label: `TAKE ${Math.min(S.cart ? 4 : 2, S.own - chairsOut() - V.carry) > 1 ? "TWO CHAIRS" : "A CHAIR"}`.replace("TWO", S.cart && S.own - chairsOut() > 3 ? "FOUR" : "TWO"), act: takeUp };
    if (B.zal && dist(l, LOT.zalman) < 2.6) return { id: "zal", x: LOT.zalman.x, z: LOT.zalman.z, label: S.met ? "💬 ZALMAN" : "💬 AN OLD MAN AND TWO CHAIRS", act: zalman };
    if (offTowel() >= 0) { const p = slotAt(offTowel()); return { id: "towel", x: p.x, z: p.z, label: "TAKE HIS TOWEL OFF", act: towelOff }; }
    if (S.met && B.nach && !B.nach.path.length && dist(l, B.nach) < 2.6) return { id: "nach", x: B.nach.x, z: B.nach.z, label: NACHUM.label, act: nachum };
    if (S.met && open && dist(l, { x: 4.6, z: 94.5 }) < 2.4) return { id: "guard", x: 4.6, z: 94.5, label: guardFriend() ? GUARD.label : `📣 ${fill(GUARD.give, { n: TUNE.drink })}`, act: guard }; return null;
}
const SP = { w: null, at: -1 }; const now = () => { if (ctx.time !== SP.at) { SP.at = ctx.time; try { SP.w = what(); } catch (e) { SP.w = null; console.error("[ilbeach] spot", e); } } return SP.w; };
export const spot = { r: 3.4, first: true, short: "BEACH", pos: () => { const w = now(); return w ? W(w.x, w.z) : null; }, label: () => (now() ? SP.w.label : ""), act: () => { const w = now(); SP.at = -1; if (w) w.act(); } };
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });

// ── time ──
let slow = 0;
export function tick(dt) {
    const l = local(); if (!here() || !SD.group) return; folkTick(dt); if (!l) { SD.ghost.visible = false; return; } const near = l.x > -40 && l.x < 90 && l.z > 40, paused = ctx.dialogOpen;
    // the chairs in her arms, the ring where the next one goes
    if (V.carry) { const g = ghost(); SD.ghost.visible = g >= 0; if (g >= 0) { const p = slotAt(g); SD.ghost.position.set(p.x, 0.075, p.z); const k = 1 + Math.sin((ctx.time || 0) * 6) * 0.05; SD.ghost.scale.set(k, 1, k); } carryAt(l.x, l.z, ctx.foot.obj.rotation.y - PL.ROT); } else SD.ghost.visible = false;
    if (near && !paused) S.play += dt; birthdayTick(dt, l);
    if ((slow += dt) < 0.25) return; const s = slow; slow = 0; const open = beachOpen();
    // who's here: Zalman by day, Nachum once she has a chair
    if (near && open) { if (!B.zal || !FK.list.includes(B.zal)) { B.zal = add({ key: "npcMan", colors: { Shirt: "#FDD835", Pants: "#6D4C41", Hair: "#ECEFF1" } }, LOT.zalman.x, LOT.zalman.z, -0.5, true); if (B.zal) B.zal.pose = { sit: true }; } if (S.met && (!B.nach || !FK.list.includes(B.nach))) { B.nach = add({ key: "npcMan", colors: { Shirt: "#00838F", Pants: "#455A64", Hair: "#212121" } }, LOT.nachum.x, LOT.nachum.z, Math.PI, true); if (B.nach && S.nach >= 4 && !S.deal) B.nach.pose = { sit: true }; } }
    else { if (B.zal) { drop(B.zal); B.zal = null; } if (B.nach) { drop(B.nach); B.nach = null; } }
    if (!open && (V.open || chairsOut() || V.carry) && !inspecting()) { closeUp("dusk"); return; } if ((V.open || chairsOut()) && (l.x < -45 || l.x > 95 || l.z < 34)) { closeUp("left"); return; } if (paused || inspecting()) return;
    for (const w of V.slots) if (w && w.who && !w.who.going && !w.who.wait && S.play > w.who.until) { w.who.going = 1; V.dirty = true; }
    for (const q of V.q.slice()) { if (q.ph !== "wait") continue; q.t += s; q.f.face = dist(l, q.f) < 6 ? l : { x: GATE.x + 3, z: q.f.z }; if (q.t > 14 && !q.nag) { q.nag = 1; greet(q, 3.6); } if (q.t > q.left) { V.q.splice(V.q.indexOf(q), 1); leave(q, "Nobody's even HERE. In Row A."); } }
    if (!V.open) return; const n = chairsOut(); if ((V.next -= s) <= 0) { V.next = R.every(n, V.served, crowdAt(hour())) * (0.75 + rnd() * 0.5); if (seated() < n) arriveOne(); }
    if (!isLegal()) V.eye += R.eyes(n, seated()) * s; const st = V.eye > 72 ? 2 : V.eye > 36 ? 1 : 0; if (st > V.warned) { V.warned = st; shout(pick(st > 1 ? GUARD.high : S.days > 3 ? GUARD.day2.concat(GUARD.low) : GUARD.low)); } else if (st < V.warned) V.warned = st;
    towels(s, l); if (V.eye >= 100) whistle();
}
hook("hud", dt => { try { tick(dt || 1 / 60); } catch (e) { console.error("[ilbeach]", e); } });
on("town:leave", () => { if (chairsOut() || V.open || V.carry) closeUp("left"); B.zal = B.nach = null; }); on("title", () => { V.slots.fill(null); V.open = false; V.carry = 0; V.q.length = 0; V.busy = false; V.insp = null; B.zal = B.nach = null; });
export const debug = { arriveOne, offers, sell, seat, zalman, nachum, guard, what, towels, B, leave, SIGN, live, onFoot, holy };
