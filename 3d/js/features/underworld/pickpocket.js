// features/underworld — 🫳 THE PICKPOCKET (on foot: the highway's verge or a town's sidewalk).
//
// A skinny guy in a beanie strolls up, "accidentally" bumps her ("Pardon me, miss!") and lifts a few
// coins (TUNE.pickpocket: ~12 % of her wallet, at least 6, never more than TUNE.coinCap) — then legs it
// down the street. She can run him down: close enough, ✋ TACKLE (or just run into him) and he hands
// them back (+ a little extra for the trouble). Shomrim from the 📞 Call app send a guy jogging after
// him. If he gets away, the coins still come home: his mother texts and sends them back with interest.
//
// ci/thieves (roadmap 80, the owner on a phone: "a pickpocketer could come out of nowhere… then they have to chase them
// down"): he never comes out of nowhere any more. He TAILS her (👀 over him, a neighbour's "watch your bag!", Lulu
// notices, his footsteps), then at arm's length a WINDOW (TUNE.pickpocket.window) with the REACTION ROW under her thumbs
// (react.js): 🤸 ROLL AWAY (a real roll, aimed away — he grabs air) · 👜 HOLD BAG (she hugs it — he bounces off) · the
// thing in her hand (houseitems' BONK on him, its own animation) · 📞 SHOMRIM (he bolts) — or she just walks off. Missed
// → the theft, and the row stays: 📞 SHOMRIM (they say it takes a moment; Moishe comes, catches him and walks EVERY coin
// back to her), 📣 STOP THIEF (a grown-up near him sticks a foot out), the prop once she's close, or the chase (fastest).
// Keys / pad: the roll button, ✋, the item button; 1–4 on keys. Coins only ever come BACK (no new reward but the old 4
// for her own tackle).
import { ctx } from "../../core/ctx.js";
import { PICK, COMM, TUNE, SPAWN } from "./data.js";
import { UW, SAVE, dirty, rand, pick, fill, need, models, person, lulu, bubble, toast, banner, log, stat, takeCoins, refund, coins, drop, later } from "./common.js";
import { rivalFor, rivalResult } from "./heat.js";
import { showRow, hideRow, rowTick } from "./react.js";
import { ITEMS } from "../houseitems/data.js";
import { tone } from "../interiors/fx.js";
import { on } from "../../core/ctx.js";

const tmp = {};
const P = TUNE.pickpocket;
/** 💎 (features/jewels/thieves.js) what she's wearing is worth more than her pocket: he may go for a piece of it instead */
const JEW = () => (ctx.jewels && ctx.jewels.on && ctx.jewels.thief) || null, LAP = () => (ctx.computer && ctx.computer.on && ctx.computer.thief) || null;
/** …💻 or for her laptop (features/computer/carry.js › thief: the same six words). What he took knows whose it is (`lap`); before that, the laptop is asked first: it's bigger. */
const FROM = E => (E.jewel ? (E.jewel.lap ? LAP() : JEW()) : null), first = (k, E, ...a) => { for (const T of [LAP(), JEW()]) { const r = T && T[k](E, ...a); if (r) return r; } return ""; };
const BOTH = { tempt: () => (JEW() ? JEW().tempt() : 1) * (LAP() ? LAP().tempt() : 1), warn: E => first("warn", E), title: (E, k) => (E.jewel ? FROM(E).title(E, k) : first("title", E, k)), lift: E => first("lift", E) || null, hers: E => FROM(E).hers(E), back: (id, by, E) => { const T = E && E.jewel ? FROM(E) : JEW(); return T ? T.back(id, by) : false; } };
const JW = () => (JEW() || LAP() ? BOTH : null);
const footPos = () => (ctx.foot && ctx.foot.pos) || null;

/** A pickpocket now (Lulu must be walking). → Promise<encounter | null> */
export async function spawnPickpocket(opts = {}) {
    const F = footPos();
    if (!F || UW.enc) return null;
    const tok = UW.loading = {};
    await need(["uw_pickpocket", "npcMan"]);
    if (UW.loading !== tok) return null;
    UW.loading = null;
    const at = footPos();
    if (!at || UW.enc || !(ctx.foot && ctx.foot.active)) return null;
    const p = person("uw_pickpocket", null, "npcMan");
    if (!p) return null;
    const road = ctx.world.road;
    road.nearest(at.x, at.z, ctx.car.s, tmp);
    const dir = Math.random() < 0.5 ? 1 : -1;
    const E = { kind: "pickpocket", rival: opts.rival || rivalFor("pickpocket"), p, s: tmp.s + dir * rand(P.spawn[0], P.spawn[1]), d: tmp.d + rand(-0.6, 0.6),
        dir: 0, phase: "approach", t: 0, pt: 0, stolen: 0, x: 0, z: 0, said: {}, result: "", runT: 0, pass: !!opts.pass };
    const q = road.point(E.s, E.d, tmp);
    E.x = q.x; E.z = q.z;
    p.obj.position.set(E.x, 0, E.z);
    ctx.scene.add(p.obj);
    UW.enc = E;
    stat("uwPickpockets");
    log("encounter", { kind: "pickpocket", rival: E.rival.name, again: !E.rival.fresh });
    return E;
}

/** Every frame (driving AND on foot). */
export function pickTick(dt, E) {
    E.t += dt; E.pt += dt;
    const F = footPos(), p = E.p;
    if (!p) return;
    if (E.ruckus) { E.pt -= dt; return; }          // (💥 features/ruckus has him: he flies, then gets up here)
    const onFoot = !!(ctx.foot && ctx.foot.active && F);
    if (!onFoot && E.phase !== "tackled" && E.phase !== "held") {
        // she got back in a car: he's gone (with whatever he took)
        if (E.phase === "run") gone(E);
        else { end(E, "won", "left"); finish(E); }
        return;
    }
    // (tackled / held while she climbs back into a car: there's no "her on foot" to measure from — he just slinks off)
    if (!F) { finish(E); return; }
    const road = ctx.world.road;
    const dx = F.x - E.x, dz = F.z - E.z, dist = Math.hypot(dx, dz);
    switch (E.phase) {
        case "approach": {
            // he TAILS her: keeps up while she walks, closes in when she stops
            const sp = dist > 6 ? P.tail : P.walk;
            if (dist > 0.05) { E.x += dx / dist * sp * dt; E.z += dz / dist * sp * dt; }
            p.face(F.x, F.z, dt, 8);
            p.update(dt, { walk: sp });
            if (dist < P.tellR) tellTick(E, dt, dist);
            if (E.phase !== "approach") break;          // (the second look sent him off)
            if (dist < P.reachR) openWindow(E, F);
            else if (E.pt > 22 || dist > 60) { end(E, "won", "bored"); finish(E); }
            break;
        }
        case "reach": {
            // ⏱ THE WINDOW: he creeps the last step, hand out (paused while a card / the 📱 is up)
            if (!ctx.dialogOpen && !ctx.paused) E.wt += dt;
            if (dist > 0.6) { E.x += dx / dist * P.creep * dt; E.z += dz / dist * P.creep * dt; }
            p.face(F.x, F.z, dt, 10);
            p.update(dt, { walk: dist > 0.6 ? P.creep : 0 });
            aimAway(E, F);
            const mv = ctx.moves && ctx.moves.footInfo ? ctx.moves.footInfo() : null;
            if (mv && mv.on && mv.n !== E.moveN) foil(E, "roll");
            else if (dist > P.reachR * P.leave) foil(E, "away");
            else if (E.wt >= P.window) { if (dist >= P.reachR * 1.4) foil(E, "away"); else if (zipped()) foil(E, "zip"); else bump(E); }
            else showReach(E);
            break;
        }
        case "foiled": {
            // grabbed air / bounced off / bonked: down (or a stumble), up, and off down the street
            const look = E.how === "lamp" || E.how === "wary" || E.how === "deter";
            const flat = E.how === "bonk" ? 2.4 : E.how === "roll" || E.how === "bag" || E.how === "zip" ? 1.1 : look ? 1.4 : E.how === "squeak" ? 0.5 : 0;
            if (E.pt < flat && (look || E.how === "squeak")) { p.obj.position.y = E.how === "squeak" ? Math.sin(Math.min(1, E.pt / 0.5) * Math.PI) * 0.6 : 0; p.update(dt, {}); }
            else if (E.pt < flat) { p.obj.rotation.x = E.how === "bonk" ? Math.max(-1.45, p.obj.rotation.x - dt * 8) : Math.min(0.5, p.obj.rotation.x + dt * 3); p.obj.position.y = E.how === "bonk" ? 0.15 : 0; p.update(dt, {}); }
            else {
                p.obj.rotation.x = 0; p.obj.position.y = 0;
                const ax = E.x - F.x, az = E.z - F.z, al = Math.hypot(ax, az) || 1;
                E.x += ax / al * 2.6 * dt; E.z += az / al * 2.6 * dt;
                p.face(E.x + ax, E.z + az, dt, 6);
                p.update(dt, { walk: 2.6 });
                if (E.pt > flat + 4.5) finish(E);
            }
            break;
        }
        case "run": {
            E.runT += dt;
            // (he stops to count the coins while she's on the phone to the Shomrim)
            const sp = (E.runT > P.tiredAfter ? P.tired : P.run) * (ctx.dialogOpen ? 0.25 : 1) * (E.jewel && E.jewel.heavy ? 0.66 : 1);          // (four pounds of tiara)
            // down the street, away from her (road coords: the highway, or the town street he's on)
            road.nearest(E.x, E.z, E.s, tmp);
            E.s = tmp.s + E.dir * sp * dt;
            const zig = Math.sin(E.runT * 2.2) * 0.4;
            const q = road.point(E.s, E.d + zig, tmp);
            const vx = q.x - E.x, vz = q.z - E.z;
            E.x = q.x; E.z = q.z;
            p.face(E.x + vx * 10, E.z + vz * 10, dt, 10);
            p.update(dt, { walk: sp });
            if (E.runT > 0.6 && E.runT % 3 < dt) bubble(pick(PICK.run), p.obj, { own: true, cls: "kid", y: 1.9, dur: 1.6 });
            // (a beat after the bump before she can grab him; never mid-phone-call to the Shomrim)
            showRan(E, dist);
            if (dist < P.auto && E.runT > 0.9) tackle(E, "lulu");
            else if (!E.shomer && !ctx.dialogOpen && (dist > P.getaway || E.runT > P.life)) gone(E);
            break;
        }
        case "tackled": {
            // flat on his back (cartoon), then up, sheepish, and off
            if (E.pt < 2.6) { p.obj.rotation.x = Math.max(-1.45, p.obj.rotation.x - dt * 8); p.obj.position.y = 0.15; p.update(dt, {}); }
            else {
                p.obj.rotation.x = 0; p.obj.position.y = 0;
                road.nearest(E.x, E.z, E.s, tmp);
                E.s = tmp.s + E.dir * 1.6 * dt;
                const q = road.point(E.s, E.d + 2, tmp);
                E.x = q.x; E.z = q.z;
                p.update(dt, { walk: 1.6, wave: E.pt < 4 });
                if (E.pt > 7) finish(E);
            }
            break;
        }
        case "held":
            // sat on the kerb while Moishe walks the coins back to her (shomerTick ends it)
            p.update(dt, { talk: true, sit: !!E.back });
            if (!E.back && E.pt > 6) finish(E);
            break;
    }
    if (E.phase !== "tackled" || E.pt >= 2.6) p.obj.position.set(E.x, p.obj.position.y, E.z);
    if (E.phase !== "reach" && E.phase !== "run") closeRow(E);
    if (E.shomer) shomerTick(dt, E);
}

function bump(E) {
    E.phase = "run"; E.pt = 0;
    closeRow(E);
    const want = Math.max(P.min, Math.round(coins() * P.frac));
    E.jewel = JW() ? JW().lift(E) : null;          // (a piece she's wearing, instead of her coins: { id, name, heavy })
    E.stolen = E.jewel ? 0 : takeCoins(want, "pickpocket");
    const F = footPos();
    ctx.world.road.nearest(E.x, E.z, E.s, tmp);
    const fs = ctx.world.road.nearest(F.x, F.z, E.s, {}).s;
    E.s = tmp.s;
    E.dir = Math.sign(tmp.s - fs) || 1;
    bubble(!E.rival.fresh ? pick(PICK.again) : pick(PICK.bump), E.p.obj, { own: true, cls: "kid", y: 1.9 });
    if (E.jewel) { toast(JW().title(E, "stole"), "red", "uw:pick"); const cry = JW().hers(E); later(0.9, () => lulu(cry, true)); }
    else if (E.stolen > 0) {
        toast(fill(PICK.stole, { n: E.stolen }), "red", "uw:pick");
        later(0.9, () => lulu(pick(PICK.lulu), true));
        // (no banner: the row under her thumbs says what she can do — the chase, 📞 Shomrim, 📣 stop thief)
    } else {
        later(0.9, () => bubble(pick(PICK.lint), E.p.obj, { own: true, cls: "kid", y: 1.9 }));
    }
    if (ctx.foot && ctx.foot.bump) { /* (a party-only knock; solo she just staggers) */ }
    log("pick", { stolen: E.stolen });
}

/** Got him. by: "lulu" (her tackle: + TUNE.reward.tackle) | "shomrim" (Moishe walks the coins back) | "bonk" (the thing in
 *  her hand: he drops what he took) | "neighbour" (📣 a foot stuck out). Only ever what he took comes back (+ her tackle's 4). */
export function tackle(E = UW.enc, by = "lulu") {
    if (!E || E.kind !== "pickpocket" || E.phase !== "run") return false;
    E.phase = by === "shomrim" ? "held" : "tackled"; E.pt = 0;
    closeRow(E);
    if (E.jewel && JW()) { JW().back(E.jewel.id, by, E); E.jewel = null; }
    if (by === "shomrim" && E.stolen > 0) { E.back = { n: E.stolen, t: 0 }; E.returned = 0; }
    else {
        const back = refund(E.stolen + (by === "lulu" && E.stolen > 0 ? TUNE.reward.tackle : 0), "pickpocket");
        E.returned = back;
        if (back > 0) toast(fill(PICK.back, { n: back }), "gold", "uw:pick");
    }
    bubble(pick(by === "neighbour" ? PICK.shout.down : by === "dog" ? PICK.dog.caught : by === "goose" ? PICK.goose.caught : PICK.tackled), E.p.obj, { own: true, cls: "kid", y: by === "shomrim" ? 1.9 : 1.2, dur: 3 });
    if (by === "lulu") { later(0.8, () => lulu(pick(PICK.luluTackle), true)); stat("uwTackles"); if (ctx.G) ctx.G.shake = Math.max(ctx.G.shake || 0, 0.3); }
    if (by === "bonk" || by === "neighbour" || by === "dog" || by === "goose") stat("uwFoils");
    noteName(SPAWN.wary.stop, by);
    end(E, "busted", by);
    return true;
}
/** Moishe hands the coins over (or she left: they come anyway — never lost). */
function handBack(E) {
    const B = E.back;
    if (!B || B.done) return;
    B.done = true;
    const k = refund(B.n, "pickpocket");
    E.returned = k;
    toast(fill(PICK.backAll, { n: k }), "gold", "uw:pick");
    log("shomrim", { phase: "returned", kind: "pickpocket", n: k });
}

// ── 👀 the tell, ⏱ the window, the answers ────────────────────────────
function her() { return ctx.foot && ctx.foot.debug && ctx.foot.debug.F && ctx.foot.debug.F.lulu || null; }
function tellTick(E, dt, dist) {
    E.eyeT = (E.eyeT || 0) - dt;
    if (E.eyeT <= 0) { E.eyeT = 2.2; bubble(PICK.eyes, E.p.obj, { own: true, cls: "kid", y: 2.05, dur: 2.1 }); }
    // his footsteps (soft, quick — the sound is a bonus; everything else reads with it off)
    E.stepT = (E.stepT || 0) - dt;
    if (E.stepT <= 0 && dist < 9) { E.stepT = 0.42; try { tone(150, 0.045, "triangle", 0.045, 95); } catch (e) { /* no audio */ } }
    if (E.told) return;
    E.told = true;
    // a grown-up nearby warns her — or she notices herself
    let who = null;
    try { const F = footPos(); who = F && ctx.homes && ctx.homes.pedNear ? ctx.homes.pedNear(F.x, F.z, 18, q => q.look !== "kid" && !/dog|scooter|stroller|bike/.test(q.type || "")) : null; } catch (e) { who = null; }
    if (who) { try { who.face(E.x, E.z, 3); who.say((JW() && JW().warn(E)) || pick(PICK.warn), 3, "nice"); } catch (e) { /* */ } }
    if (!E.pass) later(who ? 1.4 : 0.2, () => { if (UW.enc === E && E.phase === "approach") lulu(pick(PICK.notice), true); });
    log("tell", { by: who ? "neighbour" : "lulu" });
    second(E);
}
/** A second look, the moment he's close enough to SEE her (ci/thieves slices 2–3): the street knows her (a passer), she's a
 *  lamp, her dog's with her, or there's a pan in her hand — he may pick someone else. */
function second(E) {
    if (E.pass) { later(0.8, () => { if (UW.enc === E && E.phase === "approach") foil(E, "wary"); }); return; }
    const sp = (() => { const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F; return F ? Math.hypot(F.vel.x, F.vel.z) : 0; })();
    if (ctx.houseitems && ctx.houseitems.worn === "lampshade" && sp < 0.4) { foil(E, "lamp"); return; }
    if (ctx.bigshot && ctx.bigshot.sees && ctx.bigshot.sees({ x: E.x, z: E.z, obj: E.p.obj })) { foil(E, "guard"); return; }      // (🕴️ her bodyguard)
    if (herDog() && (UW.force.dog ?? Math.random() < P.dog)) { foil(E, "dog"); return; }
    const pr = propAnswer();
    if (pr && ctx.houseitems.shown && (UW.force.deter ?? Math.random() < P.deter)) later(0.6, () => { if (UW.enc === E && E.phase === "approach") foil(E, "deter"); });
}
/** 👝 a zipped bag / a money belt on her (clothes' `guard` pieces): his fingers find zippers, not coins. */
function zipped() {
    try { const a = ctx.clothes && ctx.clothes.current && ctx.clothes.current().acc; const pc = a && ctx.clothes.pieces.find(x => x.id === a); return !!(pc && pc.guard); } catch (e) { return false; }
}
/** Her dog, walking with her: the companion (pets/world.js) | null. */
function herDog() {
    try {
        const a = ctx.pets && ctx.pets.active && ctx.pets.active();
        const W = ctx.pets.world && ctx.pets.world.W, c = W && W.comp, F = footPos();
        if (!a || a.species !== "dog" || !c || !c.group || !F || Math.hypot(c.x - F.x, c.z - F.z) > 7) return null;
        return c;
    } catch (e) { return null; }
}

// ── 🧠 the street's memory of her (SPAWN.wary): stop a few and they pass the word ──
/** Her name on the street now (halves every SPAWN.wary.half real minutes). */
export function streetName() {
    const W = SPAWN.wary, n = +SAVE.name || 0, at = +SAVE.nameAt || Date.now();
    return n * Math.pow(0.5, Math.max(0, Date.now() - at) / 60000 / W.half);
}
function noteName(d, how) {
    const n = Math.max(0, streetName() + d);
    SAVE.name = +n.toFixed(3); SAVE.nameAt = Date.now();
    if (d > 0 && how) SAVE.nameHow = how;
    if (n < 1.5) SAVE.toldWord = false;
    dirty();
}
/** × the chance a pickpocket comes for her: e^(−name / k), × more when her pocket's fat (more than `flash`). */
export function waryMult() {
    const W = SPAWN.wary, c = coins();
    return Math.exp(-streetName() / W.k) * (c > W.flash ? 1 + (c - W.flash) / W.flash : 1) * (JW() ? JW().tempt() : 1);
}
/** The scheduler skipped her (the word's out): the first time, a passer SAYS so. → true if one comes to say it */
export function passWord() {
    if (SAVE.toldWord || streetName() < 2) return false;
    SAVE.toldWord = true; dirty();
    spawnPickpocket({ pass: true });
    return true;
}
function openWindow(E, F) {
    E.phase = "reach"; E.pt = 0; E.wt = 0;
    E.moveN = ctx.moves && ctx.moves.footInfo ? ctx.moves.footInfo().n : 0;
    try { E.p.act("reach", P.window); } catch (e) { /* */ }
    E.bagRm = ctx.foot && ctx.foot.addSpot ? ctx.foot.addSpot(bagSpot) : null;
    aimAway(E, F);
    showReach(E);
    log("window", { ms: Math.round(P.window * 1000) });
}
function aimAway(E, F) {
    if (!ctx.roll) return;
    const ax = F.x - E.x, az = F.z - E.z, l = Math.hypot(ax, az) || 1;
    ctx.roll.aim = { dx: ax / l, dz: az / l };
}
/** The thing in her hand that answers a thief (anything she can swing / spray / throw) → { icon, word } | null */
function propAnswer(window = false) {
    const id = ctx.houseitems && ctx.houseitems.hand;
    const D = id && ITEMS[id];
    // (in the window also the chicken's squeak and the lampshade: she becomes a lamp)
    if (window && id === "chicken") return { icon: D.emoji, word: PICK.squeakBtn };
    if (window && id === "lampshade" && ctx.houseitems.worn !== "lampshade") return { icon: D.emoji, word: PICK.lampBtn };
    if (!D || !D.verbs.includes("BONK")) return null;
    const word = { SPRITZ: "SPRAY", THWUMP: "THWUMP", BLOW: "BLOW", SPLOOSH: "SPLASH", SWEEP: "TRIP" }[D.bonk] || "BONK";
    return { icon: D.emoji, word };
}
const useProp = () => { try { ctx.houseitems.use({ sure: true }); } catch (e) { console.error("[underworld] prop", e); } };
function showReach(E) {
    const b = [
        { id: "roll", icon: "🤸", word: PICK.roll, glyph: "footMove", act: () => rollAway(E) },
        { id: "bag", icon: "👜", word: PICK.bag, glyph: "interact", act: () => foil(E, "bag") },
    ];
    const pr = propAnswer(true);
    if (pr) b.push({ id: "prop", icon: pr.icon, word: pr.word, glyph: "item", act: useProp });
    b.push({ id: "call", icon: "📞", word: PICK.call, cls: "call", act: () => callNow(E) });
    showRow({ title: (JW() && JW().title(E, "reach")) || PICK.reachTitle, frac: () => (E.phase === "reach" ? 1 - E.wt / P.window : 0), buttons: b });
    E.row = true;
}
function showRan(E, dist) {
    const b = [];
    if (!E.shomer) b.push({ id: "call", icon: "📞", word: PICK.call, cls: "call", act: () => callNow(E) });
    if (!E.shouted) b.push({ id: "shout", icon: "📣", word: PICK.shoutBtn, act: () => shout(E) });
    const pr = dist < 3.2 ? propAnswer() : null;
    if (pr) b.push({ id: "prop", icon: pr.icon, word: pr.word, glyph: "item", act: useProp });
    if (!b.length) { closeRow(E); return; }
    showRow({ title: E.shomer ? PICK.comingTitle : E.jewel && JW() ? JW().title(E, "ran") : fill(PICK.ranTitle, { n: E.stolen }), buttons: b });
    E.row = true;
}
function closeRow(E) {
    if (E.bagRm) { try { E.bagRm(); } catch (e) { /* */ } E.bagRm = null; }
    if (ctx.roll && ctx.roll.aim) ctx.roll.aim = null;
    if (E.row) { E.row = false; hideRow(); }
}
function rollAway(E) {
    if (E.phase !== "reach") return;
    const F = footPos();
    if (F) aimAway(E, F);
    if (ctx.moves && ctx.moves.footMove && ctx.moves.footMove()) foil(E, "roll");
}
/** He's stopped before he took anything. how: roll | bag | away | call | bonk */
const EARLY = new Set(["deter", "dog", "lamp", "wary", "goose", "guard"]);      // (he never reached: decided at the second look)
export function foil(E = UW.enc, how = "bag") {
    if (!E || E.kind !== "pickpocket" || !(E.phase === "reach" || (E.phase === "approach" && EARLY.has(how)))) return false;
    E.phase = "foiled"; E.pt = 0; E.how = how;
    closeRow(E);
    const F = footPos(), p = E.p;
    if (how === "roll" && F) {
        // he lunges at where she was and grabs air
        const ax = F.x - E.x, az = F.z - E.z, l = Math.hypot(ax, az) || 1;
        E.x += ax / l * 0.9; E.z += az / l * 0.9;
        try { p.act("flop", 1.2); } catch (e) { /* */ }
        bubble("WHIFF! 💨", p.obj, { own: true, cls: "kid", y: 2.1, dur: 1.2 });
    } else if (how === "bag") {
        // she hugs the bag; he bounces off it
        try { const L = her(); if (L) L.act("hug", 0.9); } catch (e) { /* */ }
        if (F) { const ax = E.x - F.x, az = E.z - F.z, l = Math.hypot(ax, az) || 1; E.x += ax / l * 1.3; E.z += az / l * 1.3; }
        try { p.act("flinch", 1); } catch (e) { /* */ }
        try { tone(220, 0.18, "sine", 0.12, 520); } catch (e) { /* */ }
    } else if (how === "call") {
        try { p.act("panic", 1.3); } catch (e) { /* */ }
        lulu(pick(PICK.shout.lulu).replace("THIEF", "SHOMRIM"), true);
    } else if (how === "dog") {
        const c = herDog();
        if (c) { try { c.face(E.x, E.z, 1, 99); c.act("speak", 1.4); if (ctx.pets.world.voice) ctx.pets.world.voice("dog"); } catch (e) { /* */ }
            bubble(pick(PICK.dog.bark), c.group, { own: true, cls: "kid", y: 1.1, dur: 2 }); }
        try { p.act("panic", 1.3); } catch (e) { /* */ }
    } else if (how === "squeak") {
        try { p.act("flinch", 1); } catch (e) { /* */ }
    } else if (how === "guard") {      // (a man in a black suit saw him first: features/bigshot says it and stands there)
        try { p.act("panic", 1.3); } catch (e) { /* */ }
    } else if (how === "goose") {      // (Mrs. Ganz is on her way: features/animals plays her)
        try { p.act("panic", 1.3); } catch (e) { /* */ }
    } else if (how === "lamp" || how === "wary" || how === "deter") {
        try { p.act(how === "lamp" ? "look" : "shrug", 1.4); } catch (e) { /* */ }
    }
    const item = (() => { const id = ctx.houseitems && ctx.houseitems.hand; return id && ITEMS[id] ? ITEMS[id].name : "frying pan"; })();
    const his = how === "deter" ? fill(pick(PICK.deter), { item }) : how === "dog" ? pick(PICK.dog.thief) : how === "goose" ? pick(PICK.goose.thief) : how === "guard" ? pick(PICK.guard.thief) : how === "lamp" ? pick(PICK.lamp) : how === "squeak" ? pick(PICK.squeak)
        : how === "zip" ? pick(PICK.zip) : how === "wary" ? fill(pick(PICK.wary), { what: PICK.waryWhat[SAVE.nameHow] || "frying pan" }) : pick(PICK.foil[how] || PICK.foil.away);
    if (how !== "bonk") later(how === "roll" ? 0.5 : how === "dog" ? 0.7 : 0.25, () => bubble(his, p.obj, { own: true, cls: "kid", y: 1.9, dur: 2.8 }));
    if (how !== "wary") later(1.3, () => lulu(pick(PICK.luluFoil[how] || PICK.luluFoil.away), true));
    if (how !== "wary") noteName(how === "away" ? SPAWN.wary.walk : how === "deter" || how === "dog" || how === "goose" || how === "guard" ? SPAWN.wary.scare : SPAWN.wary.stop, how);
    if (ctx.G && how !== "away") ctx.G.shake = Math.max(ctx.G.shake || 0, 0.15);
    if (how !== "wary") stat("uwFoils");
    end(E, how === "wary" ? "won" : "busted", how);
    log("foil", { how, ms: Math.round((E.wt || 0) * 1000) });
    return true;
}
/** 📞 one tap: in the window he bolts empty-handed; after the theft the Shomrim come (they say it takes a moment). */
export function callNow(E = UW.enc) {
    if (!E || E.kind !== "pickpocket") return false;
    if (E.phase === "reach") return foil(E, "call");
    if (E.phase !== "run" || E.shomer) return false;
    lulu(pick(PICK.shout.lulu).replace("THIEF", "SHOMRIM"), true);
    later(0.9, () => { const L = her(); if (L) bubble(pick(PICK.dispatch), L.obj, { own: true, cls: "cop", y: 2.2, dur: 3.4 }); });
    shomerAfter(E);
    log("call", { from: "row" });
    return true;
}
/** 📣 STOP THIEF: a grown-up near him sticks a foot out (nobody near → nothing but the pigeons). */
export function shout(E = UW.enc) {
    if (!E || E.kind !== "pickpocket" || E.phase !== "run" || E.shouted) return false;
    E.shouted = true;
    lulu(pick(PICK.shout.lulu), true);
    let who = null;
    if ("ped" in UW.force) who = UW.force.ped;          // (tests: a stand-in neighbour, or nobody)
    else try { who = ctx.homes && ctx.homes.pedNear ? ctx.homes.pedNear(E.x, E.z, P.shoutR, q => q.look !== "kid" && !/dog|scooter|stroller|bike/.test(q.type || "")) : null; } catch (e) { who = null; }
    if (!who) { later(1, () => lulu(pick(PICK.shout.none), true)); log("shout", { help: false }); return false; }
    try { who.face(E.x, E.z, 3); } catch (e) { /* */ }
    later(0.6, () => {
        if (UW.enc !== E || E.phase !== "run") return;
        try { who.say(pick(PICK.shout.help), 2.8, "nice"); } catch (e) { /* */ }
        tackle(E, "neighbour");
    });
    log("shout", { help: true });
    return true;
}
// ✋ HOLD YOUR BAG (the interact button during the window — the row's 👜 does the same)
const bagSpot = {
    r: 5, short: "HOLD", first: true,
    pos() { const E = UW.enc; return E && E.kind === "pickpocket" && E.phase === "reach" && E.p ? { x: E.x, z: E.z } : null; },
    label() { return "👜 HOLD YOUR BAG"; },
    act() { foil(UW.enc, "bag"); },
};
/** houseitems' BONK target (the thing in her hand): in the window he's stopped; on the run he drops what he took. */
export function pickTarget(me) {
    const E = UW.enc;
    if (!E || E.kind !== "pickpocket" || !E.p || (E.phase !== "reach" && E.phase !== "run")) return null;
    if (Math.hypot(E.x - me.x, E.z - me.z) > 3.2) return null;
    return { kind: "thief", obj: E.p.obj, person: E.p, hit: () => { if (E.phase === "reach") foil(E, "bonk"); else tackle(E, "bonk"); } };
}
export function pickRowTick(dt) { rowTick(dt); }
/** He got away: the coins come back anyway (his mother). */
function gone(E) {
    if (E.result) return;
    const n = E.stolen;
    if (n > 0) noteName(-SPAWN.wary.soft);
    if (n > 0) {
        toast(fill(PICK.gone, { n }), "", "uw:pick");
        SAVE.owed = (SAVE.owed || 0) + n;
        dirty();
        later(rand(35, 60), () => payOwed());
    }
    end(E, "won", "away");
    finish(E);
}
/** His mother sends the coins back (with interest). */
export function payOwed() {
    const n = SAVE.owed || 0;
    if (n <= 0) return 0;
    SAVE.owed = 0;
    dirty();
    const k = refund(n + 2, "pickpocket");
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: "YOSSI'S MOTHER", emoji: "👵", color: "#8E24AA", msg: PICK.mom, thread: "yossi's mother" }); } catch (e) { /* no phone */ }
    toast(`👵 +${k} 💰 — returned with interest`, "gold", "uw:pick");
    log("owed", { n: k });
    return k;
}
function end(E, result, how) {
    if (E.result) return;
    E.result = result; E.how = how;
    rivalResult(E.rival, result);
    log("end", { kind: "pickpocket", result, how, stolen: E.stolen });
}
function finish(E) {
    closeRow(E);
    if (E.back && !E.back.done) handBack(E);         // (she got in a car / a new run: Moishe's coins still reach her)
    if (E.p) { drop(E.p.obj); E.p = null; }
    if (E.shomer && E.shomer.p) { drop(E.shomer.p.obj); E.shomer.p = null; }
    if (UW.enc === E) UW.enc = null;
}
export function dropPick(E) { if (E) { if (!E.result) end(E, "won", "reset"); finish(E); } }

// ── the ✋ TACKLE spot (foot's interact button) ───────────────────────────
export const tackleSpot = {
    r: P.tackleR, short: "TACKLE", first: true,     // (urgent: it wins the ✋ button over a door / a car in reach)
    pos() { const E = UW.enc; return E && E.kind === "pickpocket" && E.phase === "run" && E.p ? { x: E.x, z: E.z } : null; },
    label() { return PICK.tackle; },
    act() { tackle(UW.enc, "lulu"); },
};

// ── 🔦 a Shomer jogs after him (the 📞 Call app) ─────────────────────────
export async function shomerAfter(E = UW.enc, delay = P.shomerDelay) {
    if (!E || E.kind !== "pickpocket" || E.phase !== "run" || E.shomer) return false;
    E.shomer = { pending: true };        // (from here he can't get away: they're coming — pickTick never lets him go)
    stat("uwShomrimCalls");
    log("shomrim", { phase: "called", kind: "pickpocket", delay });
    const ok = await need(["community_shomer"]);
    await new Promise(r => later(delay, r));
    if (UW.enc !== E || E.phase !== "run" || !E.p || !ok) { if (E.phase === "run") E.shomer = null; return false; }
    const p = person("community_shomer", null, "npcMan");
    if (!p) { E.shomer = null; return false; }
    const F = footPos() || { x: E.x, z: E.z };
    // (from up the street: he runs straight into him)
    const q = ctx.world.road.point(E.s + E.dir * 26, E.d, tmp);
    p.obj.position.set(q.x || F.x, 0, q.z || F.z);
    ctx.scene.add(p.obj);
    E.shomer = { p, t: 0 };
    bubble(pick(COMM.foot), p.obj, { own: true, cls: "cop", y: 1.9, dur: 3 });
    log("shomrim", { phase: "coming", kind: "pickpocket" });
    return true;
}
function shomerTick(dt, E) {
    const S = E.shomer;
    if (!S || !S.p) return;
    S.t += dt;
    const o = S.p.obj.position;
    if (E.phase === "run") {
        const dx = E.x - o.x, dz = E.z - o.z, d = Math.hypot(dx, dz);
        const sp = 7.2;
        if (d > 0.05) { o.x += dx / d * sp * dt; o.z += dz / d * sp * dt; }
        S.p.face(E.x, E.z, dt, 10);
        S.p.update(dt, { walk: sp });
        if (d < 1.3) {
            tackle(E, "shomrim");
            bubble("GOT HIM! …can somebody call the actual police?", S.p.obj, { own: true, cls: "cop", y: 1.9, dur: 3 });
            toast(COMM.done, "gold", "uw:shomrim");
            stat("uwShomrimBusts");
            log("shomrim", { phase: "caught", kind: "pickpocket" });
        }
    } else if (E.back && !E.back.done) {
        // 🔦 Moishe walks the coins back to her (he holds them up)
        const B = E.back, F = footPos();
        B.t += dt;
        if (B.t < 1.6) { S.p.update(dt, { talk: true }); return; }
        if (!F) { handBack(E); return; }
        const dx = F.x - o.x, dz = F.z - o.z, d = Math.hypot(dx, dz);
        if (d > 1.7 && B.t < 30) {
            const sp = d > 12 ? 4.6 : 2.4;
            o.x += dx / d * sp * dt; o.z += dz / d * sp * dt;
            S.p.face(F.x, F.z, dt, 8);
            S.p.update(dt, { walk: sp, wave: B.t < 3.5 });
        } else {
            S.p.face(F.x, F.z, dt, 8);
            S.p.update(dt, {});
            try { S.p.act("give"); } catch (e) { /* */ }
            bubble(pick(PICK.shomerBack), S.p.obj, { own: true, cls: "cop", y: 1.9, dur: 3.2 });
            handBack(E);
            later(1.2, () => lulu("Thank you, Moishe! 💛", true));
            S.doneT = 0;
        }
    } else {
        S.p.update(dt, { talk: E.phase === "held" });
        if (E.back && E.back.done && (S.doneT = (S.doneT || 0) + dt) > 3.5) finish(E);
    }
}

// 🐔 / 💡 the chicken's squeak and the lampshade put on, in the window (houseitems plays their own animation)
on("houseitems:use", e => {
    const E = UW.enc;
    if (!e || !E || E.kind !== "pickpocket" || E.phase !== "reach") return;
    if (e.verb === "SQUEAK") foil(E, "squeak");
    else if (e.verb === "WEAR" && e.id === "lampshade") foil(E, "lamp");
});
