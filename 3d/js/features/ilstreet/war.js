// features/ilstreet/war.js — 🧆 THE FALAFEL WAR, the story side (the game behind the counter: shift.js; the money: rules.js; the
// words: lines.js). Two brothers across the tracks from each other, nineteen years without a word. She works for one, for the
// other, carries secrets for one or for both, swaps their signs at night, lifts the tahini page; it comes out, and the first
// thing they say to each other in nineteen years is about HER. It was their mother who shouted "more salt". Peace, a stand of
// her own, or both. Nothing here is a menu of modes: every step is somebody asking, or something she does with her hands.
//   FW (saved)  n: shifts per brother · lead · heat · dirty (made on the side) · ban · tales told · spy / swap / page / own / peace
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import { addCoins } from "../../core/driving.js";
import * as H from "../../hud.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { tone } from "../interiors/fx.js";
import { dayLedger } from "../earn/common.js";
import { toWorld } from "../town/plan.js";
import { SWITCH, STANDS, SAVTA as MA, SHIFT, SIDE, OWN as ON, LEAD, HOURS } from "./data.js";
import * as R from "./rules.js";
import { SD, AT, loc, wpos, outYaw, paint } from "./stands.js";
import { work, SH } from "./shift.js";
import { NG, hold, dropGuard } from "./sneak.js";
import * as T from "./lines.js";

const FRESH = () => ({ n: { s: 0, r: 0 }, met: {}, lead: 0, heat: 0, dirty: 0, ban: {}, tale: { s: 0, r: 0 }, click: 0, ma: 0, bring: null, peace: 0, spy: null, swap: null, page: 0, own: null, side: 0, out: 0, text: 0, sold: {}, best: 0, day: "" });
export const FW = store("ilfalafel", FRESH());
for (const [k, v] of Object.entries(FRESH())) if (FW[k] == null && v != null) FW[k] = v;
export const WAR = { ppl: {}, busy: false, textT: 0, scene: null, last: null, seen: 0, idleT: 6, R: Math.random };
const pick = a => a[Math.floor(Math.random() * a.length)], other = id => (id === "s" ? "r" : "s"), sgn = id => (id === "s" ? 1 : -1), sleep = ms => new Promise(r => setTimeout(r, ctx.TEST ? Math.min(ms, 120) : ms));
const inJlm = () => !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem");
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.falafel && inJlm() && !dina();
const free = () => live() && ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos) && !ctx.dialogOpen && !WAR.busy && !SH.on && !NG.hold && !(ctx.law && (ctx.law.chasing || ctx.law.fugitive));
const holy = () => { try { return !!ctx.il.shabbosIL(); } catch (e) { return false; } };
const hour = () => { try { return ctx.il.ilHour(); } catch (e) { return 12; } };
export const open = () => !holy() && hour() >= HOURS.open && hour() < HOURS.close;
const night = () => !holy() && !open();
const W = T.WHO, o = id => ({ emoji: W[id].emoji, color: W[id].color, person: WAR.ppl[id] ? WAR.ppl[id].p : undefined });
const tell = async (id, lines) => { for (const l of [].concat(lines)) { const p = WAR.ppl[id]; if (p) p.talkT = 4; if (await say(W[id].name, l, o(id)) === -1) return false; } return true; };
const ask = (id, text, opts) => { const p = WAR.ppl[id]; if (p) p.talkT = 3; return choose(W[id].name, text, opts, o(id)); };
const lulu = (t, sec = 3) => { const q = ctx.foot && ctx.foot.obj; if (q && ctx.foot.say) ctx.foot.say(q, t, sec); };
const herSay = t => say("Lulu", t, { emoji: "💁‍♀️", color: "#E91E63" });
const today = () => dayLedger("ilFalafel");
const state = id => { const a = sgn(id) * FW.lead; return a > 1 ? "up" : a < -1 ? "down" : "even"; };
function sync() { SD.lead = FW.lead; SD.peace = !!FW.peace; SD.own.s = FW.own === "s"; SD.own.r = FW.own === "r"; SD.old = FW.own === "o"; SD.swapped = !!(FW.swap && FW.swap.st === "done"); SD.shut = !open(); paint(); saveSoon(); }
const lead = by => { FW.lead = Math.round(R.moveLead(FW.lead, 1, by) * 100) / 100; };

// ── the money on the side ──
/** An envelope: paid, remembered (dirty), and maybe it comes out. → did it come out */
async function side(id, pay, heat, both = false) {
    addCoins(pay, "ilstreet:side"); FW.dirty += pay; FW.side++; H.toast(`An envelope · +${pay} 💰`, "gold", { prio: 2, key: "ilfalafel" });
    const out = WAR.R() < R.foundChance(FW.heat); FW.heat = Math.round((FW.heat + heat) * 10) / 10; saveSoon();
    emit("ilstreet:side", { id, pay, out });
    if (out) { await sleep(500); await found(other(id), both || FW.heat > 3); }
    return out;
}
/** It comes out: he wants back every coin of it, and she's out. Both of them know → they cross the tracks. */
export async function found(id, both = false) {
    const back = R.clawback(FW.dirty, wallet.coins); FW.out++; FW.ban[id] = 1; if (both) FW.ban = { s: 1, r: 1 }; FW.spy = null; if (FW.swap && FW.swap.st === "go") FW.swap = null;
    if (both) {
        for (const w of ["s", "r"]) if (WAR.ppl[w]) WAR.ppl[w].goto = { x: sgn(w) * 7.9, z: 51.8 };
        await herSay(T.FOUND.both[0]); await sleep(900); await herSay(T.FOUND.both[1]); await herSay(T.FOUND.both[2]);
        await tell("r", T.FOUND.both[3]); await tell("s", T.FOUND.both[4]); await tell(id, T.FOUND.one[id][1]);
        FW.click = Math.max(FW.click, 1);
    } else await tell(id, T.FOUND.one[id]);
    if (back > 0) { wallet.spend(back); H.toast(`He took it all back · −${back} 💰`, "red", { prio: 3, key: "ilfalafel" }); }
    FW.dirty = 0; FW.heat = 0; saveSoon(); emit("ilstreet:found", { id, both, back });
    if (both) { await herSay(T.FOUND.both[5]); setTimeout(() => { for (const w of ["s", "r"]) if (WAR.ppl[w]) WAR.ppl[w].goto = null; }, 2500); }
    try { if (ctx.react && ctx.react.deed) ctx.react.deed("crooked", { what: "ilfalafel" }); } catch (e) { /* nobody at home heard */ }
}
/** Caught by somebody official: the station takes over once it's there (features/iltrouble), else the next flight home. */
export function caught(what, cost) { const f = ctx.iltrouble && ctx.iltrouble.caught; return f ? f({ what, where: "jerusalem", who: "the man with the flashlight", cost }) : ctx.abroad && ctx.abroad.deport ? ctx.abroad.deport("law") : false; }

// ── a shift for one of them ──
async function shift(id) {
    const led = today(), n = led.n, spy = FW.spy && FW.spy.on === id && !FW.spy.got;
    if (n === SHIFT.free) await tell(id, T.MENU.tired[id]);
    if (n >= SHIFT.free) { /* a thin line: they still come, a few at a time */ }
    const r = await work(id, { bro: () => (WAR.ppl[id] ? WAR.ppl[id].p : null), other: () => (WAR.ppl[other(id)] ? WAR.ppl[other(id)].p : null), peek: spy ? { label: `Read ${T.SPY.peek[id]}` } : null });
    if (!r) return false;
    if (r.peek === "got") { FW.spy.got = 1; saveSoon(); }
    if (r.peek === "caught") { await tell(id, T.SPY.caught[id]); FW.dirty = Math.max(FW.dirty, 0); await found(id, false); return true; }
    const done = r.list.length, pay = done ? R.shiftPay(r.list, n) : 0, q = done ? r.list.reduce((a, b) => a + b.s, 0) / done : 0;
    if (done < 3 && r.quit) { await tell(id, id === "s" ? "That's a shift? I've had SNEEZES longer than that." : "Four minutes, eleven seconds short. Of everything."); return true; }
    led.n++; led.coins += pay; FW.n[id]++; FW.heat = Math.max(0, Math.round((FW.heat - SIDE.cool) * 10) / 10); if (FW.heat === 0) FW.dirty = 0;
    lead(sgn(id) * (LEAD.shift * (q * 1.6 - 0.45) + LEAD.duel * (2 * r.won - r.duels))); FW.best = Math.max(FW.best, pay);
    if (pay > 0) addCoins(pay, "ilstreet:falafel");
    emit("stat", { id: "ilFalafelShifts", n: 1 }); emit("ilstreet:shift", { phase: "done", id, pay, q, n: led.n }); sync();
    H.toast(`${W[id].name} pays you +${pay} 💰`, "gold", { prio: 2, key: "ilfalafel" }); WAR.last = { id, pay, q, list: r.list };
    if (r.peek === "got") lulu(T.SPY.got[id][0], 5);
    if (FW.peace) { await tell(id, pick(T.PEACEFUL[id])); return true; }
    // the next chapter of him
    const k = FW.tale[id];
    if (k < T.TALE[id].length && FW.n[id] > k) { FW.tale[id]++; saveSoon(); await tell(id, T.TALE[id][k]); }
    if (!FW.click && FW.tale.s >= 2 && FW.tale.r >= 2) { FW.click = 1; saveSoon(); for (const l of T.CLICK) await herSay(l); H.toast("Their mother lives on Agrippas St", "", { prio: 2, key: "ilfalafel" }); return true; }
    // …and then he wants something
    if (FW.n[id] >= 2 && !FW.spy && !FW.sold["spy" + id]) {
        await tell(id, T.SPY.offer[id][0]); const i = await ask(id, T.SPY.offer[id][1], [T.SPY.yes, T.SPY.no]);
        FW.sold["spy" + id] = 1; if (i === 0) FW.spy = { for: id, on: other(id), got: 0, told: 0 }; saveSoon();
    } else if (!FW.swap && !FW.sold["swap" + id] && FW.n[id] >= 3 && sgn(id) * FW.lead < 0.5) {
        await tell(id, T.SWAP.offer[id][0]); const i = await ask(id, T.SWAP.offer[id][1], [T.SWAP.yes, T.SWAP.no]);
        FW.sold["swap" + id] = 1; if (i === 0) FW.swap = { for: id, st: "go", has: null }; saveSoon();
    }
    return true;
}
/** What else he and she have to talk about right now: [label, fn]. */
function extras(id) {
    const x = [], S = FW.spy, ot = other(id);
    if (S && S.for === id && S.got) x.push([`🤫 Here's what's in ${T.SPY.peek[ot]}`, async () => { FW.spy = null; await tell(id, T.SPY.report[id]); await side(id, SIDE.spy, SIDE.heat.spy, !!S.told); lead(sgn(id) * 0.6); }]);
    if (S && S.on === id && !S.told) x.push([T.SPY.tell, async () => { S.told = 1; await tell(id, T.SPY.twice[id]); await side(id, SIDE.twice, SIDE.heat.twice, true); }]);
    if (FW.page === 1 && id === "r") x.push([T.RECIPE.offer, async () => { FW.page = 2; await tell(id, T.RECIPE.sold[id]); await side(id, SIDE.recipe, SIDE.heat.recipe); lead(-LEAD.recipe); }]);
    if (!FW.peace && !FW.own && sgn(id) * FW.lead <= -ON.bossAt) x.push([`🔑 You look tired`, async () => { await tell(id, T.OWN.sell[id][0]); if (await ask(id, T.OWN.sell[id][1], [`${T.OWN.buy} · ${ON.buy} 💰`, T.OWN.no]) === 0) await buyStand(id, ON.buy); }]);
    if (!FW.spy && FW.sold["spy" + id] && !FW.peace && FW.n[id] >= 2) x.push(["🤫 Need anything from across the street?", async () => { if (await ask(id, T.SPY.offer[id][1], [T.SPY.yes, T.SPY.no]) === 0) { FW.spy = { for: id, on: ot, got: 0, told: 0 }; saveSoon(); } }]);
    if (!FW.swap && FW.sold["swap" + id] && !FW.peace && sgn(id) * FW.lead < 0) x.push(["🌙 About those hooks…", async () => { if (await ask(id, T.SWAP.offer[id][1], [T.SWAP.yes, T.SWAP.no]) === 0) { FW.swap = { for: id, st: "go", has: null }; saveSoon(); } }]);
    return x;
}
async function talk(id) {
    if (WAR.busy) return; WAR.busy = true;
    try {
        if (FW.ban[id]) { await tell(id, T.FOUND.banned[id]); return; }
        if (!FW.met[id]) { FW.met[id] = 1; saveSoon(); await tell(id, T.MEET[id]); }
        // the morning after the signs
        if (FW.swap && FW.swap.st === "done") {
            const by = FW.swap.for; FW.swap = null; sync();
            if (id !== by) { await tell(id, id === "s" ? "Somebody hung HIS name over MY head! Forty people! I had to say 'I'm not him' FORTY times!" : "The board above me was eleven millimeters too low. And it said Shmalafel. I've filed a note."); }
            else { await tell(id, T.SWAP.morning[id]); lead(sgn(id) * LEAD.swap); if (await side(id, SIDE.swap, SIDE.heat.swap)) return; }
            sync();
        }
        for (let turn = 0; turn < 5; turn++) {
            const mine = FW.own === id, B = FW.bring && !FW.bring[id], M = T.MENU[id], X = extras(id);
            const opts = [[mine ? "🔑 Open MY stand" : M.work, "work"], [B ? "🥙 One to go, wrapped" : `🧆 ${M.eat} · 6 💰`, B ? "bring" : "eat"], [`💬 ${M.talk}`, "talk"]];
            if (X.length) opts.push([X.length === 1 ? X[0][0] : `🤫 ${M.more}`, "more"]);
            opts.push([M.bye, "bye"]);
            const i = await ask(id, turn ? "Nu?" : pick(M.ask), opts.map(q => q[0])), c = i < 0 ? "bye" : opts[i][1];
            if (c === "bye") return;
            if (c === "work") { if (mine) await ownShift(id); else await shift(id); return; }
            if (c === "eat") { await eat(id); continue; }
            if (c === "bring") { if (!wallet.spend(6)) { await tell(id, T.MENU.poor); wallet.spend(Math.min(3, wallet.coins | 0)); } FW.bring[id] = 1; saveSoon(); await tell(id, id === "s" ? "To go? Who eats falafel to GO? …Wait. Why did you hide the bag?" : "To go. Wrapped twice. You have a smell of someone else's garlic on you."); return; }
            if (c === "talk") { const s = FW.peace ? null : state(id); await tell(id, FW.peace ? pick(T.PEACEFUL[id]) : pick(T.MENU.state[s][id])); continue; }
            if (X.length === 1) { await X[0][1](); return; }
            const j = await ask(id, "What?", [...X.map(q => q[0]), "👋 Nothing"]); if (j >= 0 && j < X.length) await X[j][1](); return;
        }
    } finally { WAR.busy = false; sync(); }
}
async function eat(id) {
    if (!wallet.spend(6)) await tell(id, T.MENU.poor);
    const L = ctx.foot && ctx.foot.person; if (L && L.act) L.act("eat");
    tone(500, 0.06, "triangle", 0.08, 300); if (ctx.perks && ctx.perks.give) try { ctx.perks.give("fed", { from: "the falafel" }); } catch (e) { /* no boosts */ }
    lulu(pick(T.EAT), 3); emit("ilstreet:eat", { id }); await sleep(900);
}

// ── her own stand ──
async function buyStand(id, price) {
    if (!wallet.spend(price)) { const t = `${price} coins. You have… you have a nice smile.`; await (id === "o" ? mama(t) : tell(id, t)); return false; }
    FW.own = id; if (id !== "o") lead(sgn(id) * 3); sync(); emit("ilstreet:own", { id }); H.toast("You have a falafel stand", "gold", { prio: 3, key: "ilfalafel" }); tone(784, 0.1, "triangle", 0.1); tone(1047, 0.2, "triangle", 0.1, 0, 0.1);
    try { if (ctx.misrad && ctx.misrad.on && !ctx.misrad.has("stand")) ctx.misrad.want("stand", id === "o" ? W.m.name : W[id].name); } catch (e) { /* no office yet */ }
    return true;
}
async function ownShift(id) {
    const led = today(), at = id;
    const st = ON.stocks, i = await choose("Lulu", T.OWN.prep, [...st.map(n => `🥙 ${n} portions · ${n * ON.cost + ON.rent} 💰`), "👋 Not now"], { emoji: "🔑", color: "#E91E63" }); if (i < 0 || i >= st.length) return;
    const pr = ON.prices, j = await choose("Lulu", T.OWN.price, pr.map(p => `🏷️ ${p} a pita`), { emoji: "🔑", color: "#E91E63" }); if (j < 0) return;
    const stock = st[i], price = pr[j]; if (!wallet.spend(stock * ON.cost + ON.rent)) { await herSay("I can't even afford my own chickpeas."); return; }
    const crowd = R.ownCrowd(price, led.n, FW.page > 0), count = Math.min(crowd, stock);
    const r = await work(at, { count, noCoins: true, noDuel: id === "o", bro: () => { const b = WAR.ppl[id === "o" ? "m" : id]; return b ? b.p : null; } }); if (!r) { wallet.add(stock * ON.cost + ON.rent); return; }
    // (the paper with the stamp: ctx.misrad, City Hall's Window 4. No office open = nobody can have one, so nobody comes to ask)
    const O = ctx.misrad && ctx.misrad.on ? ctx.misrad : null, kind = O ? O.papers.kind("stand") : "real", came = kind !== "real" && r.list.length > 0 && WAR.R() < (kind === "homemade" ? ON.inspector / 2 : ON.inspector);
    const t = R.ownTake({ price, stock, list: r.list }), gross = t.coins + stock * ON.cost + ON.rent; led.n++; FW.n.own = (FW.n.own || 0) + 1;
    if (gross > 0) addCoins(gross, "ilstreet:own");
    H.toast(`The day's box: +${gross} 💰 · ${t.sold} sold`, "gold", { prio: 2, key: "ilfalafel" }); emit("ilstreet:shift", { phase: "own", id, pay: t.coins, sold: t.sold, left: t.left }); emit("stat", { id: "ilFalafelShifts", n: 1 }); saveSoon();
    if (crowd < stock && price > ON.fair + 2) await herSay(T.OWN.dear); else if (t.left) await herSay(T.OWN.left(t.left)); else await herSay(T.OWN.sold);
    if (came) {
        const s = { emoji: "📋", color: "#455A64" }; await say("The inspector", T.OWN.inspector[0], s);
        if (kind === "homemade") { const c = O.check("stand"); if (c && c.ok) { await say("The inspector", c.line || "Stamp. Date. Signature. …It smells a little of potato. Fine. FINE.", s); return; } await say("The inspector", (c && c.line) || "This stamp is a potato. I can SMELL that it's a potato.", s); try { O.papers.tear("stand"); } catch (e) { /* it was only paper */ } if (ctx.iltrouble && ctx.iltrouble.caught) { caught("a homemade paper", ON.fine); return; } }
        else if (ctx.guys && ctx.guys.drop) { const g = await ctx.guys.drop("inspector", { name: "The inspector", emoji: s.emoji, color: s.color }); if (g && g.ok) { emit("ilstreet:inspector", { fine: 0, guy: g.id }); return; } }
        const f = Math.min(ON.fine, wallet.coins | 0); if (f > 0) wallet.spend(f); await say("The inspector", T.OWN.inspector[1], s); H.toast(`Fine · −${f} 💰`, "red", { prio: 3, key: "ilfalafel" }); emit("ilstreet:inspector", { fine: f });
        try { if (O) O.want("stand", "the inspector"); } catch (e) { /* no office yet */ }
    }
}

// ── their mother ──
const mama = lines => tell("m", lines);
async function mother() {
    if (WAR.busy) return; WAR.busy = true;
    try {
        if (!FW.ma) { FW.ma = 1; saveSoon(); await mama(T.SAVTA.first); }
        if (FW.ban.s || FW.ban.r) {
            await mama(FW.ban.s && FW.ban.r ? T.SAVTA.sorryAsk : "Which one threw you out? …Good. The other one would have cried.");
            const i = await ask("m", "Nu?", [`${T.SAVTA.sorry} · ${SIDE.sorry} 💰`, T.SAVTA.askNo]); if (i !== 0) return;
            if (!wallet.spend(SIDE.sorry)) { await mama(T.SAVTA.sorryPoor); return; }
            FW.ban = {}; saveSoon(); emit("ilstreet:mended", {}); await mama(T.SAVTA.sorryGo); return;
        }
        if (FW.bring) { if (FW.bring.s && FW.bring.r) { await taste(); return; } await mama(FW.bring.s || FW.bring.r ? "One? I have TWO sons." : T.SAVTA.bringing); return; }
        const opts = []; if (FW.click && !FW.peace) opts.push([FW.knows ? T.SAVTA.yes : `🧂 ${T.SAVTA.ask}`, "salt"]);
        if (!FW.own && FW.n.s + FW.n.r >= 3) opts.push(["🔑 What about that shutter?", "shutter"]); if (FW.own === "o") opts.push(["🔑 Open MY stand", "work"]);
        if (FW.peace && called()) opts.unshift(["🫱 You called?", "called"]);
        opts.push([T.SAVTA.askNo, "hello"]);
        const i = await ask("m", FW.peace ? "They came TOGETHER. They talked for two hours. About parsley. I went to lie down." : "Nu? You came to talk or to stand in my light?", opts.map(q => q[0])), c = i < 0 ? "" : opts[i][1];
        if (c === "salt") { if (FW.knows) { await makePeace(); return; } await mama(T.SAVTA.bring); FW.bring = { s: 0, r: 0 }; saveSoon(); lulu(T.SAVTA.bringing, 4); }
        else if (c === "shutter") { await mama(["That shutter? It opens. It complains, but it opens.", "You want it? You pay the gas man and the locksmith, and you shout nicely. I'm right above you."]); if (await ask("m", T.OWN.third, [`${T.OWN.buy} · ${ON.third} 💰`, T.OWN.no]) === 0) await buyStand("o", ON.third); }
        else if (c === "called") { await mama(["Sit. HERE. In the middle. If anybody says 'parsley', you cough.", "…See? Two hours, and nobody threw a spoon. That's you. You're the napkin of this family."]); const h = ctx.guys.helped("mazal"); if (h && h.line) await mama(h.line); }
        else if (c === "work") await ownShift("o");
        else if (c === "hello") await mama(FW.peace ? "Eat something. You look like you've been making peace." : pick(T.SAVTA.small));
    } finally { WAR.busy = false; sync(); }
}
async function taste() {
    const p = WAR.ppl.m && WAR.ppl.m.p; if (p && p.act) p.act("eat"); await mama(T.SAVTA.taste.slice(0, 2)); if (p && p.act) p.act("eat");
    tone(180, 0.5, "sawtooth", 0.05, 260); await mama(T.SAVTA.taste[2]); await herSay(T.SAVTA.heard[0]); await herSay(T.SAVTA.heard[1]); await mama(T.SAVTA.why);
    FW.bring = null; FW.knows = 1; saveSoon(); emit("ilstreet:knows", {});
    const i = await ask("m", T.SAVTA.now, [T.SAVTA.yes, T.SAVTA.no]); if (i === 0) await makePeace(); else await mama(T.SAVTA.kept);
}
// (a soft black cut: her walk to Yaffo with a woman who stops to tell four people where she's going)
function curtain(on, text = "") {
    let e = document.getElementById("ilCurtain"); if (!e) { e = document.createElement("div"); e.id = "ilCurtain"; e.style.cssText = "position:fixed;inset:0;background:#120c18;z-index:45;opacity:0;transition:opacity .4s;pointer-events:none;display:flex;align-items:center;justify-content:center;color:#FFF8EE;font:700 20px var(--font);text-align:center;padding:0 12vw"; document.body.appendChild(e); }
    if (text) e.textContent = text; e.style.opacity = on ? 1 : 0;
}
async function makePeace() {
    if (!open()) { await mama("Now? They're asleep. Both on their left side. Come when they're open."); return; }
    curtain(true, "She stops to tell four people where she's going."); await sleep(1900);
    const F = ctx.foot.debug && ctx.foot.debug.F, at = toWorld(-9.0, 48.2, {}); if (F) { F.pos.set(at.x, 0, at.z); if (F.lulu) F.lulu.obj.position.set(at.x, 0, at.z); }
    WAR.scene = { t: 0 }; if (WAR.ppl.m) drop1("m"); tickPeople(0.016); await sleep(700); tickPeople(0.016);
    let up = true; const c = [toWorld(-10.6, 46.4, {}), toWorld(-8.2, 52.2, {})];
    ctx.foot.script({ noPickups: true, update(dt) { const L = F && F.lulu; if (L) { L.face(c[1].x, c[1].z, dt, 5); L.update(dt, { walk: 0 }); } return up; }, camera(dt) { const p = ctx.camera.aspect < 1, V = WAR.v || (WAR.v = [ctx.camera.position.clone(), ctx.camera.position.clone()]), a = toWorld(p ? -2.4 : -4.1, p ? 46.6 : 47.2, {}), b = toWorld(-9.0, 51.2, {}); V[0].set(a.x, 2.1, a.z); V[1].set(b.x, 1.25, b.z); ctx.cam.cinematic(V[0], V[1], dt, 6, p ? 58 : 42); return true; }, abort() { up = false; } });
    curtain(false); await sleep(500);
    try {
        for (const [who, t] of T.PEACE) { if (WAR.scene) WAR.scene.on = who; if (/washed/.test(t)) { for (const w of ["s", "r"]) if (WAR.ppl[w] && WAR.ppl[w].p.act) WAR.ppl[w].p.act("hug"); tone(523, 0.3, "triangle", 0.08); tone(659, 0.3, "triangle", 0.08, 0, 0.12); tone(784, 0.5, "triangle", 0.08, 0, 0.24); } if (await tell(who, t) === false) break; }
        FW.peace = 1; FW.spy = null; FW.swap = null; FW.heat = 0; FW.dirty = 0; FW.ban = {}; FW.lead = 0; sync(); mazal(true); emit("ilstreet:peace", {}); H.toast("The falafel war is over", "gold", { prio: 3, key: "ilfalafel" });
    } finally { up = false; curtain(true, "…"); await sleep(600); WAR.scene = null; for (const k of ["s", "r", "m"]) drop1(k); curtain(false); }
    lulu("Nineteen years. Over SALT.", 4);
}

// ── the signs at night, and the page in the drawer ──
const signSpot = id => ({
    r: 2.3, short: "HOLD",
    pos() { if (!free() || !night() || NG.hold) return null; const s = FW.swap; if (!s || s.st !== "go") return null; if (s.has ? s.has === id && !s.hung : id !== "s" && !s.hung) return null; if (s.hung && id !== "s") return null; const l = loc(id, 0, 2.45), w = toWorld(l.x, l.z, {}); return { x: w.x, z: w.z }; },
    label: () => (FW.swap && (FW.swap.has || FW.swap.hung) ? T.SWAP.on : T.SWAP.off),
    act: () => { swapStep(id); },
});
async function swapStep(id) {
    const s = FW.swap; if (!s || WAR.busy) return; WAR.busy = true;
    try {
        const l = loc(id, 0, 2.45), f = loc(id, 0, 1), r = await hold({ label: s.has || s.hung ? "Hold to hang it" : "Hold to lift it off", x: l.x, z: l.z, fx: f.x, fz: f.z, secs: s.has ? 2.8 : 2.2 });
        if (r === "left") return;
        if (r === "seen") { await seen(); return; }
        if (!s.has && !s.hung) { s.has = id; carry(id, true); lulu(T.SWAP.heavy[0], 3); }
        else if (s.has) { s.has = null; s.hung = 1; carry(null); carry(id, true); SD.boards[id].visible = true; lulu(T.SWAP.heavy[1], 3); }
        else { s.st = "done"; s.hung = 0; carry(null); sync(); lulu(T.SWAP.done[0], 3.5); setTimeout(() => lulu(T.SWAP.done[1], 3.5), 3800); emit("ilstreet:swapped", {}); }
        saveSoon();
    } finally { WAR.busy = false; }
}
let carried = null;
/** The board in her arms (a small one: the real one's four meters long, and she says so). */
function carry(id, on = false) {
    if (carried) { carried.removeFromParent(); carried = null; } for (const k of ["s", "r"]) if (SD.boards[k]) SD.boards[k].visible = true;
    const o3 = ctx.foot && ctx.foot.obj; if (!on || !id || !SD.boards[id] || !o3) return;
    carried = SD.boards[id].clone(); carried.scale.setScalar(0.42); carried.position.set(0, 1.0, 0.36); carried.rotation.set(-0.12, 0, 0.05); carried.name = "IlCarriedSign"; o3.add(carried); SD.boards[id].visible = false;
}
async function seen() {
    WAR.seen++; const p = NG.p && NG.p.obj; if (p && ctx.foot.say) ctx.foot.say(p, pick(T.SWAP.seen), 3); if (FW.swap) { FW.swap.has = null; FW.swap.hung = 0; } carry(null); FW.heat += 0.6; saveSoon(); emit("ilstreet:seen", { n: WAR.seen });
    await sleep(900);
    if (WAR.seen === 2) { const f = Math.min(50, wallet.coins | 0); if (f) wallet.spend(f); await say("The man with the flashlight", "Fifty. For the paperwork. I'll be back at this corner in one minute, and I expect to see a GOOD girl.", { emoji: "🔦", color: "#37474F" }); }
    else if (WAR.seen >= 3) { await say("The man with the flashlight", "Three times. In ONE night. Come. There's somebody who'd like to meet you.", { emoji: "🔦", color: "#37474F" }); WAR.seen = 0; FW.swap = null; caught("taking down shop signs at night", 80); }
    else lulu("I was… dusting it. Good night! Good night, sir!", 3);
}
const pageSpot = {
    r: 1.7, short: "HOLD",
    pos() { if (!free() || !night() || FW.page || FW.peace || FW.n.s < 2 || (FW.swap && FW.swap.has)) return null; const l = loc("s", 2.35, 2.2), w = toWorld(l.x, l.z, {}); return { x: w.x, z: w.z }; },
    label: () => T.RECIPE.find,
    act: async () => { if (WAR.busy) return; WAR.busy = true; try { const l = loc("s", 2.35, 2.2), f = loc("s", 1.9, 1); const r = await hold({ label: "Hold to slide the drawer open", x: l.x, z: l.z, fx: f.x, fz: f.z, secs: 3 }); if (r === "seen") await seen(); else if (r === "done") { FW.page = 1; saveSoon(); lulu(T.RECIPE.took[0], 4); emit("ilstreet:page", {}); } } finally { WAR.busy = false; } },
};

// ── who's standing there: the brothers at their fryers, their mother on her chair (only while she's near) ──
const CAST = {
    s: { key: "npcMan", colors: { Top: "#F4EDE0", Bottom: "#37474F", Hair: "#9E9E9E" }, scale: 1.07, apron: "#C62828", hat: "#FFFFFF" },
    r: { key: "npcMan", colors: { Top: "#FFFFFF", Bottom: "#263238", Hair: "#4E342E" }, scale: 0.98, apron: "#1E8E8E", hat: "#CFE8E6" },
    m: { key: "town_mw_bubby", colors: { Top: "#6A1B9A", Bottom: "#4A148C", Hair: "#BDBDBD" }, scale: 0.94 },
};
function drop1(k) { const q = WAR.ppl[k]; if (!q) return; q.p.obj.removeFromParent(); for (const g of q.own || []) g.dispose(); delete WAR.ppl[k]; }
const THREEp = import("three");
let THREE = null; THREEp.then(m => { THREE = m; });
const MAT = {};
function apron(p, C) {
    if (!C.apron || !THREE) return []; const own = [], add = (g, c, x, y, z) => { own.push(g); const m = new THREE.Mesh(g, MAT[c] || (MAT[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }))); m.position.set(x, y, z); p.obj.add(m); };
    add(new THREE.BoxGeometry(0.4, 0.62, 0.03), C.apron, 0, 0.86, 0.185); add(new THREE.CylinderGeometry(0.15, 0.14, 0.09, 12), C.hat, 0, 1.79, 0.0); return own;
}
function homeOf(k) {
    if (WAR.scene) return k === "m" ? { x: -9.7, z: 50.4, face: { x: -8.4, z: 53 } } : k === "s" ? { x: -7.9, z: 52.4, face: { x: -9.5, z: 51.2 } } : { x: -9.6, z: 53.2, face: { x: -8.6, z: 51.2 } };
    if (k === "m" && SH.on && SH.on.id === "o") { const l = loc("o", AT.fry, 0.62), f = loc("o", 0, 6); return { x: l.x, z: l.z, face: f }; }
    if (k === "m") return { x: MA.x + 0.05, z: MA.z, sit: true, face: { x: MA.x + 5, z: MA.z } };
    if (FW.peace && k === "r") { const l = loc("s", -2.35, 1.0), f = loc("s", 0, 4); return { x: l.x, z: l.z, face: f }; }        // (he measures now, on his brother's side)
    const l = loc(k, AT.fry, 0.62), f = loc(k, AT.fry + 0.5, 6); return { x: l.x, z: l.z, face: f };
}
export function tickPeople(dt) {
    const p = ctx.foot && ctx.foot.active ? ctx.foot.pos : ctx.camera && ctx.camera.position; if (!p) return;
    for (const [k, C] of Object.entries(CAST)) {
        const hm = homeOf(k), w = toWorld(hm.x, hm.z, {}), d2 = (w.x - p.x) ** 2 + (w.z - p.z) ** 2, here = WAR.scene || (k === "m" ? !holy() && hour() > 7.5 && hour() < 21.5 : open());
        let q = WAR.ppl[k];
        if (d2 > 46 * 46 || !here) { if (q && !WAR.busy) drop1(k); continue; }
        if (!q) {
            const key = models[C.key] ? C.key : null; if (!key) { ensureModels([C.key]).catch(() => { }); continue; } if (C.apron && !THREE) continue;
            const pr = spawnPerson(key, { colors: C.colors, scale: C.scale }); pr.obj.name = "IlFalafel_" + k; pr.obj.position.set(w.x, 0, w.z); ctx.scene.add(pr.obj);
            q = WAR.ppl[k] = { p: pr, talkT: 0, own: apron(pr, C), t: Math.random() * 5, x: hm.x, z: hm.z };
        }
        q.t += dt; if (q.talkT > 0) q.talkT -= dt;
        const g = q.goto || hm, dx = g.x - q.x, dz = g.z - q.z, d = Math.hypot(dx, dz), sp = Math.min(d, 1.7 * dt), O = q.p.obj;
        if (d > 0.03) { q.x += dx / d * sp; q.z += dz / d * sp; }
        toWorld(q.x, q.z, w); O.position.x = w.x; O.position.z = w.z;
        const walk = d > 0.12, near = d2 < 30, f = walk ? toWorld(q.x + dx, q.z + dz, {}) : near && !SH.on && !WAR.scene ? { x: p.x, z: p.z } : toWorld(hm.face.x, hm.face.z, {});
        let yaw = Math.atan2(f.x - w.x, f.z - w.z); if (SH.on && SH.on.id === k && SH.on.peek) yaw += SH.on.peek.turn * Math.PI;
        let a = yaw - O.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); O.rotation.y += a * Math.min(1, dt * 7);
        if (!walk && !q.talkT && k !== "m" && q.t > 6 && !SH.on) { q.t = Math.random() * 3; if (q.p.act) q.p.act(pick(k === "s" ? ["wave", "stir", "point", "clap"] : ["stir", "write", "wipe", "nod"])); }
        q.p.update(dt, { walk: walk ? 1.4 : 0, sit: !!hm.sit, talk: q.talkT > 0 });
    }
}

/** 🫱 After the peace their mother owes her one, and she knows everybody (features/guys › ctx.guys): then SHE calls — come Friday, sit between them. */
const MAZAL = { id: "mazal", name: "Savta Mazal", emoji: "🧕", color: "#6A1B9A", at: "her chair on Agrippas Street", pin: "ilf:m", does: ["inspector", "judge", "window"], asks: "They're both here. They're arguing about PARSLEY. Come sit between them. Bring nothing. Bring napkins." };
const mazal = owe => { try { if (!ctx.guys || !ctx.guys.add) return; ctx.guys.add(MAZAL); if (owe) { ctx.guys.met("mazal"); ctx.guys.owe("mazal"); } } catch (e) { /* no favors */ } };
on("boot", () => { if (FW.peace) mazal(false); });
const called = () => { try { const G = ctx.guys && ctx.guys.debug; return !!(G && ((G.S && G.S.g && G.S.g.mazal && G.S.g.mazal.debt))); } catch (e) { return false; } };

/** They hail her as she goes by (once a visit each), and the shouting between them never stops. */
function banter(dt) {
    if (!free() || !open() || (WAR.idleT -= dt) > 0) return; WAR.idleT = 9 + Math.random() * 7;
    const p = ctx.foot.pos, L = {}; for (const k of ["s", "r"]) if (WAR.ppl[k]) L[k] = Math.hypot(WAR.ppl[k].p.obj.position.x - p.x, WAR.ppl[k].p.obj.position.z - p.z);
    const k = (L.s || 99) < (L.r || 99) ? "s" : "r"; if (!WAR.ppl[k] || L[k] > 24) return;
    const t = FW.ban[k] ? pick(T.FOUND.city) : !FW.met[k] ? T.MEET[k][0] : FW.peace ? pick(["More salt!", "LESS salt!", "It's the SAME salt!"]) : pick(T.DUEL.other[k]);
    ctx.foot.say(WAR.ppl[k].p.obj, t, 3); if (!FW.peace && WAR.ppl[other(k)] && Math.random() < 0.5) setTimeout(() => { const q = WAR.ppl[other(k)]; if (q && free()) ctx.foot.say(q.p.obj, pick(T.DUEL.other[other(k)]), 2.4); }, 2600);
}
let shutWas = null;
NG.on = () => live() && night() && !!(FW.swap && FW.swap.st === "go" || (FW.n.s >= 2 && !FW.page && !FW.peace));
hook("hud", dt => {
    if (!live() || !SD.built) return; dt = dt || 1 / 60; const o1 = open(); if (o1 !== shutWas) { shutWas = o1; if (o1) WAR.seen = 0; sync(); }
    tickPeople(dt); banter(dt);
    if (WAR.textT > 0 && !ctx.dialogOpen && (WAR.textT -= dt) <= 0 && !FW.text && !FW.met.s && !FW.met.r) { FW.text = 1; saveSoon(); try { ctx.phone.text(Object.assign({ need: true, dur: 6 }, T.TEXTS.hook)); } catch (e) { /* no phone */ } }
});
on("town:enter", e => { if (e && e.town === "jerusalem" && SWITCH.falafel) { shutWas = null; WAR.busy = false; WAR.scene = null; if (FW.swap) { FW.swap.has = null; FW.swap.hung = 0; } if (!FW.text) WAR.textT = 95; } });
on("town:leave", () => { for (const k of Object.keys(WAR.ppl)) drop1(k); dropGuard(); carry(null); WAR.busy = false; WAR.scene = null; curtain(false); });

const talkSpot = id => ({
    r: 2.5, short: "TALK",
    pos() { if (!free() || !open() || !WAR.ppl[id]) return null; const l = FW.peace && id === "r" ? loc("s", -2.5, 2.4) : loc(id, -0.3, 2.6), w = toWorld(l.x, l.z, {}); return { x: w.x, z: w.z }; },
    label: () => (FW.met[id] ? `TALK TO ${W[id].name.toUpperCase()}` : `ASK ABOUT ${id === "s" ? "THE FALAFEL" : "THE OTHER FALAFEL"}`),
    act: () => { talk(id); },
});
const maSpot = { r: 2.0, short: "TALK", pos() { if (!free() || !WAR.ppl.m) return null; const w = toWorld(MA.x + 1.1, MA.z, {}); return { x: w.x, z: w.z }; }, label: () => (FW.ma ? "TALK TO SAVTA MAZAL" : "SAY HELLO"), act: () => { mother(); } };
/** Shut: the counter says so, unless the night has something else for her there. */
const shutSpot = id => ({
    r: 2.1, short: "LOOK", pos() { if (!free() || open() || (!holy() && (SPOTS[id === "s" ? "signS" : "signR"].pos() || (id === "s" && SPOTS.page.pos())))) return null; const l = loc(id, -0.3, 2.6), w = toWorld(l.x, l.z, {}); return { x: w.x, z: w.z }; },
    label: () => (holy() ? "SHUT · SHABBAT SHALOM" : `CLOSED · opens ${HOURS.open} am`), act: () => lulu(pick(T.MENU.shut[holy() ? "holy" : "night"]), 3),
});
export const SPOTS = { s: talkSpot("s"), r: talkSpot("r"), m: maSpot, signS: signSpot("s"), signR: signSpot("r"), page: pageSpot, shutS: shutSpot("s"), shutR: shutSpot("r") };
on("boot", () => {
    if (!SWITCH.falafel) return;
    if (ctx.foot && ctx.foot.addSpot) for (const s of Object.values(SPOTS)) ctx.foot.addSpot(s);
    if (ctx.pins && ctx.pins.add) for (const [id, name, at, good, hid] of [
        ["ilf:s", "Falafel Shmalafel", [10.6, 50.2], "🧆 a shift behind the counter pays · one pita → 🍽️ Fed", () => false],
        ["ilf:r", "The Other Falafel", [-10.6, 53.4], "🧆 a shift behind the counter pays · one pita → 🍽️ Fed", () => false],
        ["ilf:m", "Savta Mazal's chair", [MA.x + 1.4, MA.z], "🧂 the brothers' mother: she knows who said it", () => !FW.click && !FW.ma],
    ]) if (!ctx.pins.get(id)) { ctx.pins.add({ id, name, icon: "🧆", cat: id === "ilf:m" ? "town" : "shops", town: "jerusalem", local: at, essential: true, hidden: () => !live() || hid() }); if (ctx.pins.good) ctx.pins.good(id, good); }
});
export const warDebug = { FW, WAR, SH, SD, NG, SPOTS, T, talk, shift, mother, found, side, makePeace, taste, buyStand, ownShift, sync, seen, swapStep, tickPeople,
    reset() { Object.assign(FW, FRESH()); FW.knows = 0; FW.met = {}; FW.sold = {}; FW.ban = {}; FW.n = { s: 0, r: 0 }; FW.tale = { s: 0, r: 0 }; delete FW.n.own; sync(); return true; } };
