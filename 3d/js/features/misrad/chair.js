// features/misrad/chair.js — 🪑 ONE CHAIR, IN THE SUN (what the office is worth on its own): outside City Hall sits a man on a folding chair. It has a permit, from
// 1987; the chair goes with the permit. She gets one in her own name and it's hers, with a little brass plate. She sits, the street says good morning, and
// people who can't face Window 4 again come and ask her to go in for them: played like her own, paid by how it went (rules.js › payOf; sim: misradrules).
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { addCoins } from "../../core/driving.js";
import { wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { input, glyph } from "../../input.js";
import { addPiece, solid } from "../jerusalem/index.js";
import { Bag, board, words } from "../works/parts.js";
import { Actor } from "../bigjobs/street.js";
import * as M from "./state.js";
import * as R from "./rules.js";
import { ERRANDS } from "./data.js";
import { PLACE } from "./lines.js";

const S = M.S, pick = M.pick;
/** Local metres: the chair on the pavement by the steps, facing the street and the morning; where a client stands. */
export const AT = { chair: { x: -8.4, z: 108.4, ry: Math.PI / 2 }, client: { x: -6.7, z: 108.9 } };
const OLD = { name: "Saadia", emoji: "🪑", color: "#8D6E63", key: "npcMan", colors: { Top: "#F5F5F5", Bottom: "#5D4037", Hair: "#ECEFF1" }, wear: [["bowler", "#6D4C41"]] };
const L = {
    ask: "You see this chair? Thirty-seven years. Rain, sun, eleven mayors. It has a PERMIT. My daughter wants me in Haifa. The chair can't go to Haifa. It's a Yaffo Street chair.",
    how: "It's yours if you have a paper. In YOUR name. 'A permit for one chair.' Window 4, inside. Ask who's last. Not who's first. Nobody knows who's first.", yes: "\"I'll get the paper.\"", no: "‹ I'm just looking", wait: ["Nu? No paper? I'm not in a hurry. The chair's not in a hurry.", "They sent you to 2? They'll send you to 4. In '87 I went for a week. I met my wife."],
    hers: "You have it? Let me see. …'One chair.' Two stamps. *stands up. It takes a while.* Sit. In the morning, face the street. In the afternoon, also. And if somebody says good morning, you say it BACK.", homemade: "*holds it to the sun* …This lion has a potato eye. *gives it back, winks* I didn't see. I'm an old man. Sit.", text: "Haifa is very nice. There's a sea. Nobody says good morning to it. How's the chair?",
    sit: ["Good morning! …I'm ON Yaffo Street. I'm PART of it.", "I have a chair. It has a permit. I've never been so important.", "So this is what they all see. It's mostly shoes."], street: ["Good morning, chair lady!", "Boker tov! You're sitting on Saadia's chair! …It suits you.", "Is this seat taken? …I see. By you. With a PLATE.", "My mother used to say, 'One day I'll sit.' She never sat. SIT, sweetie."],
    plate: ["LULU KUGEL", "ONE (1) CHAIR"],
    hello: ["You're the one with the chair? They say you know the office from INSIDE.", "Excuse me. My cousin says you got a paper in ONE DAY. A paper! In a DAY!", "I can't go in there again. Look at my hand. It's shaking. That's from the line."],
    job: "I need {what}. {fee} coins. I'm {full}, my mother's {mother}, I live on {street}. In there, you're ME.", many: "They say you did a few already today, so it's easy for you. So it's a bit less. That's how it is with talent.", take: "I'll go in for you", not: "‹ Not today", ok: ["Bless your hands. {full}! {mother}! {street}! I'll be here. I'll be right here. I'm not going in THERE.", "Say it back to me. {full}. {mother}. {street}. Good. You're a better me than me."], bye: ["I understand. I'll go home. I'll live without it. I lived without it till now.", "No? Fine. I'll ask the pigeon."],
    still: ["\"I'm on it.\"", "\"I can't. I'm sorry.\""], waiting: ["Nu? Did you go in? You look like somebody who didn't go in.", "{full}, {mother}, {street}. In case. I say it at night, too."], paid: { good: ["ALREADY?! *counts it twice* And here, for a coffee. Buy the chair a coffee.", "It took me nineteen years. It took YOU a tea. Take. TAKE."], ok: ["A paper! With my name! I'll put it over the couch. Here, like we said, more or less.", "I got old out here, but look! A PAPER! Here."], late: ["It's dark. It was morning. …It's a paper, thank you. I had to pay for the parking.", "My son was born while you were in there. Here. What's left of it."] }, wrong: "And they called ME. They asked why I don't know my own mother.", fake: "The stamp came off in the RAIN. It smelled like LUNCH. I want my money, and I'm telling Geula.",
};
export const CH = { g: null, a: null, seat: null, saidT: 6, L, AT, busy: false, chip: null };
const local = (x, z) => { const w = ctx.town.plan.world(x, z); return { x: w.x, z: w.z }; }, here = () => M.live() && !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem" && !ctx.town.transitioning);
const quiet = () => { try { return !!ctx.il.shabbosIL(); } catch (e) { return false; } }, pos = () => (ctx.foot && ctx.foot.active ? ctx.foot.pos : null), walk = () => ctx.state === "footRun" && !!pos() && ctx.foot.phase === "walk";
/** Out on the street: nobody sits there, or comes with a new errand, in the middle of the night (somebody already waiting for their paper waits). */
const awake = () => { try { const h = ctx.il.ilHour(); return !quiet() && h >= 7 && h < 21; } catch (e) { return !quiet(); } };
const fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m)), hers = () => !!S.chair;
const day = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
export const today = () => (S.day === day() ? S.today | 0 : 0);

// ── the chair on the pavement ──
addPiece("misradChair", group => {
    if (!M.live()) return {}; const b = new Bag(), A = AT.chair, blue = "#2F7D8C";
    for (const s of [-1, 1]) { b.beam([s * 0.23, 0, 0.22], [s * 0.23, 0.92, -0.24], 0.035, "#B0BEC5"); b.beam([s * 0.23, 0, -0.22], [s * 0.23, 0.48, 0.24], 0.035, "#B0BEC5"); b.box(0.05, 0.035, 0.46, "#8A6238", s * 0.26, 0.68, 0.0); } for (let i = 0; i < 5; i++) b.box(0.46, 0.02, 0.075, i % 2 ? "#F5F5F5" : blue, 0, 0.455, -0.18 + i * 0.09); for (let i = 0; i < 4; i++) b.box(0.46, 0.08, 0.018, i % 2 ? "#F5F5F5" : blue, 0, 0.62 + i * 0.09, -0.09 - i * 0.045, { rx: -0.46 });
    b.cyl(0.17, 0.19, 0.42, "#C1713A", 0.62, 0.21, -0.2); b.cyl(0.15, 0.15, 0.02, "#4E342E", 0.62, 0.42, -0.2); for (let i = 0; i < 9; i++) b.ball(0.06, i % 3 ? "#558B2F" : "#E53935", 0.62 + Math.cos(i * 1.9) * 0.14, 0.5 + (i % 3) * 0.08, -0.2 + Math.sin(i * 1.9) * 0.14, {}, 7); b.cyl(0.2, 0.2, 0.03, "#8A6238", -0.6, 0.5, -0.1, {}, 14); b.cyl(0.03, 0.05, 0.5, "#5D4037", -0.6, 0.25, -0.1); b.cyl(0.035, 0.028, 0.09, "#C98A3C", -0.6, 0.56, -0.1);
    const g = b.build("MisradChair", { shadow: true }); g.position.set(A.x, 0, A.z); g.rotation.y = A.ry; group.add(g); const pl = board(0.4, 0.13, 256, (c, w, h) => { c.fillStyle = "#D4A92A"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8A6A14"; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); words(c, L.plate[0], w / 2, h * 0.34, h * 0.36, "#3E2F08", w - 24); words(c, L.plate[1], w / 2, h * 0.72, h * 0.24, "#3E2F08", w - 24); }); pl.position.set(0, 0.79, -0.262); pl.rotation.set(0.46, Math.PI, 0); pl.visible = hers(); g.add(pl);
    solid(A.x - 0.1, A.z - 0.62, 0.22, "post"); CH.g = g; CH.plate = pl; CH.old = null;
    return { tick, dispose() { for (const k of ["a", "old"]) if (CH[k]) { CH[k].remove(); CH[k] = null; } CH.g = null; pl.geometry.dispose(); pl.material.map.dispose(); pl.material.dispose(); } };
});

// ── who's by it: Saadia till it's hers, then whoever needs her ──
function tick(dt) {
    if (!here()) return; if (S.errand && !S.errand.done && !ctx.dialogOpen) S.errand.secs += dt; S.wait = Math.max(0, (S.wait || 0) - dt);
    if (CH.plate) CH.plate.visible = hers();
    if (!hers() && awake()) { if (!CH.old) { CH.old = new Actor(Object.assign({}, OLD, { place: () => Object.assign(local(AT.chair.x, AT.chair.z), { h: AT.chair.ry }), far: 70 })); CH.old.pose = { sit: true }; CH.old.turn = false; } } else if (CH.old) { CH.old.remove(); CH.old = null; }
    const e = S.errand || S.client; if (hers() && e && !quiet()) { if (!CH.a || CH.a.of !== e.full) { if (CH.a) CH.a.remove(); const from = CH.seat; CH.a = new Actor({ key: e.key, colors: e.colors, wear: e.wear || [], name: e.first, emoji: "🧾", color: e.colors.Top, place: () => { const p = from ? local(AT.client.x + 5, AT.client.z + 9) : local(AT.client.x, AT.client.z); return { x: p.x, z: p.z, h: -Math.PI / 2 }; }, far: 60 }); CH.a.of = e.full; if (from) CH.a.walk = { to: local(AT.client.x, AT.client.z), speed: 1.8 }; } } else if (CH.a) { CH.a.remove(); CH.a = null; }
    if (hers() && CH.seat && !e && S.wait <= 0 && awake() && CH.seat.t > 5) { S.client = client(); M.saveSoon(); emit("misrad:client", {}); }
    if (CH.seat && (CH.saidT -= dt) <= 0) { CH.saidT = 14 + Math.random() * 10; try { ctx.foot.say(ctx.foot.obj, pick(L.street).replace(/^/, "\"") + "\"", 3.2); } catch (err) { /* */ } }
    line();
}
/** Somebody new who can't go in there again. */
export function client() {
    const men = [["Shlomo", "his"], ["Avraham", "his"], ["Eliyahu", "his"], ["Gavriel", "his"]], women = [["Ilana", "her"], ["Bracha", "her"], ["Miriam", "her"], ["Rivka", "her"]], m = Math.random() < 0.5, first = pick(m ? men : women)[0], what = pick(ERRANDS.filter(x => (m ? !/\b(her|she's)\b/.test(x) : !/\b(his|he's)\b/.test(x)))), fee = Math.round(R.between(Math.random, R.ERRAND.fee) * R.slopeOf(today()));
    const persona = { full: `${first} ${pick(PLACE.families)}`, mother: pick(PLACE.mothers), street: pick(PLACE.streets) }, mine = what.replace(/\bhis\b|\bher\b/g, "my").replace(/\bhe's\b|\bshe's\b/g, "I'm");
    return { first, full: persona.full, persona, what, mine, fee, key: m ? "npcMan" : "npcWoman", colors: { Top: pick(["#1565C0", "#8D3B2E", "#2E7D32", "#F9A825", "#6A1B9A"]), Bottom: pick(["#263238", "#3E2723", "#1A237E"]), Hair: pick(["#212121", "#5D4037", "#9E9E9E"]) }, wear: Math.random() < 0.4 ? ["specs"] : [], secs: 0, wrong: 0, done: 0 };
}
async function talk() {
    if (CH.busy) return; CH.busy = true; try {
        if (!hers()) { const o = { emoji: OLD.emoji, color: OLD.color, person: CH.old && CH.old.p }; if (M.has("chair")) { await say(OLD.name, L.hers, o); if (M.kind("chair") === "homemade") await say(OLD.name, L.homemade, o); own(); return; } if (S.met) return void await say(OLD.name, pick(L.wait), o); const i = await choose(OLD.name, L.ask, [L.yes, L.no], o); if (i === 0) { S.met = 1; M.saveSoon(); await say(OLD.name, L.how, o); M.want("chair", OLD.name); } return; }
        const E = S.errand, c = E || S.client; if (!c) return; const P = c.persona, o = { emoji: "🧾", color: c.colors.Top, person: CH.a && CH.a.p }, f = t => fill(t, Object.assign({ what: c.mine, fee: c.fee }, P));
        if (E && E.done) return void await pay(o); if (E) { const i = await choose(c.first, f(pick(L.waiting)), L.still, o); if (i !== 1) return; S.errand = null; S.wait = R.ERRAND.per / 2; if (S.file && S.file.paper === "errand") S.file = null; M.saveSoon(); emit("misrad:errand", { phase: "back" }); return void await say(c.first, pick(L.bye), o); }
        await say(c.first, pick(L.hello), o); if (today() >= R.ERRAND.free) await say(c.first, L.many, o); const i = await choose(c.first, f(L.job), [L.take, L.not], o); S.client = null; if (i === 0) { S.errand = c; M.saveSoon(); emit("misrad:errand", { phase: "take" }); await say(c.first, f(pick(L.ok)), o); } else { S.wait = R.ERRAND.per / 2; M.saveSoon(); await say(c.first, pick(L.bye), o); }
    } finally { CH.busy = false; }
}
/** Hers: the plate goes on, Saadia goes to Haifa. */
export function own() { S.chair = 1; S.wait = 0; M.saveSoon(); emit("misrad:chair", {}); emit("stat", { id: "misradChair", n: 1 }); if (CH.g) { const p = CH.g.getWorldPosition(new THREE.Vector3()); try { ctx.foot.say(ctx.foot.obj, L.sit[1], 3.4); } catch (e) { /* */ } } setTimeout(() => { try { if (M.live()) ctx.phone.text({ from: "🪑 Saadia", emoji: "🪑", color: OLD.color, msg: L.text, thread: "saadia", title: "Saadia", need: true, dur: 5 }); } catch (e) { /* no phone */ } }, ctx.TEST ? 200 : 90000); }
async function pay(o) {
    const E = S.errand, n = R.payOf({ fee: E.fee, secs: E.secs, wrong: E.wrong }), how = E.secs <= R.ERRAND.quick && !E.wrong ? "good" : E.secs < R.ERRAND.slow * 0.8 ? "ok" : "late"; S.errand = null; S.today = today() + 1; S.day = day(); S.wait = R.ERRAND.per; S.earned += n; addCoins(n, "misrad:errand"); M.saveSoon(); await say(E.first, pick(L.paid[how]) + (E.wrong ? " " + L.wrong : ""), o); H.toast(`+${n} 💰`, "gold"); emit("misrad:errand", { phase: "done", pay: n, how }); emit("stat", { id: "misradErrands", n: 1 });
    if (E.fake && M.roll() < R.caughtP(E.q || 0.5, 1, true)) { S.forged = 1; S.owed = { back: Math.round(n * 1.5) + (S.owed ? S.owed.back : 0), first: E.first, top: E.colors.Top }; M.saveSoon(); later(); }
}
/** The one whose forged paper was found out wants the money back, 45 s on: whatever she has by then (it was reckoned when she was paid: spent in
 *  between, nothing was taken and the letter still named the sum), and also after a reload. */
let owing = 0;
function later() { if (!owing && S.owed) owing = setTimeout(fakeBack, ctx.TEST ? 200 : 45000); }
function fakeBack() {
    owing = 0; const o = S.owed; if (!o) return; S.owed = null; const back = Math.min(Math.max(0, wallet.coins), o.back); if (back > 0) wallet.spend(back); M.saveSoon(); emit("misrad:errand", { phase: "fake", back });
    try { ctx.phone.text({ from: "🧾 " + o.first, emoji: "🧾", color: o.top, msg: `${L.fake} (${back === 1 ? "1 coin" : back + " coins"})`, thread: "misrad:client", title: o.first, need: true, dur: 6 }); } catch (e) { /* no phone */ }
}
on("state", e => { if (S.owed && (e.to === "footRun" || e.to === "playing")) later(); });

// ── she sits ──
export function sit() {
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, me = F && F.lulu; if (!me || CH.seat || !ctx.foot.script) return false; const A = AT.chair, c = local(A.x + 0.06, A.z), out = local(A.x + 1.0, A.z), rot = Math.atan2(out.x - c.x, out.z - c.z), st = { t: 0, up: 0 };
    const ok = ctx.foot.script({ hand: true, get handWord() { return S.client && !S.errand && CH.a && CH.a.p && !CH.a.walk ? "TALK" : "GET UP"; }, update(dt, P) { st.t += dt; const o = me.obj, ask = !!(S.client && !S.errand && CH.a && CH.a.p && !CH.a.walk), go = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.6; H.prompt(!st.up && !CH.busy && !ctx.dialogOpen && st.t > 0.6 ? `${glyph("interact")} ${ask ? "Talk to " + S.client.first : "Get up"}` : ""); if (!st.up && st.t > 0.6 && P && (P.back || P.interact || P.jump || go) && !ctx.dialogOpen && !CH.busy) { if (P.interact && ask) talk(); else st.up = st.t; } if (P) P.interact = false; const g = st.up ? out : c, k = Math.min(1, dt * 7); o.position.x += (g.x - o.position.x) * k; o.position.z += (g.z - o.position.z) * k; o.rotation.y = rot; me.update(dt, { sit: !st.up && st.t > 0.25, talk: CH.busy }); F.pos.set(o.position.x, 0, o.position.z); if (st.up && st.t - st.up > 0.45) { CH.seat = null; return false; } return true; }, abort() { CH.seat = null; } });
    if (!ok) return false; CH.seat = st; CH.saidT = 7; ctx.foot.say(me.obj, pick(L.sit), 3.4); emit("misrad:sit", {}); if (S.sat !== day()) { S.sat = day(); M.saveSoon(); try { ctx.perks && ctx.perks.give && ctx.perks.give("charm", { from: "your chair on Yaffo" }); } catch (e) { /* no perks */ } } return true;
}
function line() {
    const E = here() && S.errand, t = E ? (E.done ? `Bring ${E.first} the paper` : `Window 4, for ${E.full}`) : ""; if (!CH.chip || !CH.chip.isConnected) { if (!t) return; CH.chip = document.createElement("div"); CH.chip.className = "day-chip"; H.hudSlot("left").appendChild(CH.chip); } if (CH.chip.dataset.t === t) return; CH.chip.dataset.t = t; CH.chip.textContent = t; CH.chip.classList.toggle("hidden", !t); H.objective(CH.chip, { prio: H.OBJ.errand + 1, id: "misrad", icon: "🏛️", badge: false, label: t, at: () => (S.errand && S.errand.done ? local(AT.client.x, AT.client.z) : ctx.town.spot && ctx.town.spot("iriya")) });
}
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addSpot) return; const near = (a, r) => { const p = pos(), w = local(a.x, a.z); return p && Math.hypot(w.x - p.x, w.z - p.z) < r ? w : null; };
    ctx.foot.addSpot({ r: 2.2, first: true, short: "TALK", pos: () => (here() && walk() && !CH.busy && !CH.seat && !quiet() && (hers() ? CH.a && CH.a.p : CH.old && CH.old.p) ? near(hers() ? AT.client : { x: AT.chair.x + 0.9, z: AT.chair.z }, 5) : null), label: () => `💬 ${hers() ? (S.errand || S.client || {}).first : OLD.name}`, act: () => { talk(); } });
    ctx.foot.addSpot({ r: 1.5, first: true, short: "SIT", pos: () => (here() && walk() && hers() && !CH.busy && !CH.seat ? near({ x: AT.chair.x + 0.5, z: AT.chair.z - 0.3 }, 4) : null), label: () => "Sit in your chair", act: () => { sit(); } });
});
Object.assign(CH, { sit, talk, own, client, line, local });
