// features/casino/craps.js — 🎲 CRAPS at Shloimy's table: ✋ at the table → she steps up, the camera comes over the printed
// felt (table3d.js: two real dice thrown down the table that tumble and land on the roll, her chips on the line, the ON puck
// on the point's box), a slim strip at the bottom (touch / pad / keys). Two bets:
//   • PASS LINE — the bet is taken (purse.take), then the come-out roll: 7 / 11 wins, 2 / 3 / 12 loses, anything else is the
//     POINT; then ROLL until the point (win) or a 7 (lose). Even money. House edge 1.41 % (odds.js › crapsEdge).
//   • FIELD — one roll: 3 4 9 10 11 pay 1 : 1, 2 pays 2 : 1, 12 pays 3 : 1, 5 6 7 8 lose. House edge 2.78 %.
// Every roll is fresh from the crypto RNG after the bet is in. A pass bet riding on a point is saved (S.craps: the bet + the
// point): a reload finishes it at the next boot (the dice keep rolling until it's decided) and pays what it pays; leaving
// the room mid-point does the same at once. Nothing can be taken back or re-rolled.
import { emit } from "../../core/ctx.js";
import { wallet, saveNow } from "../../core/save.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { CRAPS, LINES, CAST } from "./data.js";
import { die, passStep, fieldPay } from "./odds.js";
import { tableCam, diceKit, chipKit, slideStack } from "./table3d.js";
import { stripHtml, paintStrip, betButtons, printSlip, dropSlip, celebrate } from "./strip.js";
import * as THREE from "three";
import { S, take, give, collect, warnDue, BOOT } from "./purse.js";


const fmt = n => Math.round(n).toLocaleString("en-US");
const pick = a => a[Math.floor(Math.random() * a.length)];
const FELT = 0.857;
/** The table: { bet, kind: "" | "pass" | "field", point, dice: [a, b], shown, t, rolling, msg, warn, done } */
export const CR = { cur: null, lastBet: 10, force: null };
const roll = () => (CR.force && CR.force.length ? CR.force.shift() : die());

const html = () => stripHtml("cr");
function show() {
    const c = CR.cur;
    const b = c.kind === "pass" && c.point
        ? [{ label: "ROLL", cls: "primary cz-go", id: "crRoll", action: () => rollPoint() }]
        : betButtons({ label: "PASS LINE", id: "crPass", action: () => bet("pass") }, () => setBet(-1), () => setBet(1), () => { c.done = true; },
            [{ label: "FIELD", cls: "secondary cz-go", id: "crField", action: () => bet("field") }]);
    c.btnKey = c.kind === "pass" && c.point ? "roll" : "bet";
    H.showScreen(html(), b, { onBack: () => { if (!(c.kind === "pass" && c.point)) c.done = true; else say(LINES.craps.midPoint); }, cls: "cz-strip", focus: b.find(x => x.id) ? b.find(x => x.id).id : 0 });
    paint();
}
/** Shloimy says it (one short line over his head). */
function say(text, secs = 2.2) {
    const c = CR.cur; if (!c) return;
    c.msg = text;
    const rt = c.rt, d = rt && rt.byId && rt.byId.stick;
    if (d && !rt.disposed) rt.bubble(text, d.p.obj, secs);
}
function paint() {
    const c = CR.cur; if (!c) return;
    if (c.puck) { c.puck.visible = !!(c.kind === "pass" && c.point); if (c.puck.visible && c.puckN !== c.point) drawPuck(c); }
    paintStrip(c.stake && (c.rolling || c.point) ? c.stake : c.bet, wallet.coins);
}
/** The ON puck with the point's number, on the felt by the point boxes. */
function drawPuck(c) {
    const g = c.puckG, s = 128;
    g.clearRect(0, 0, s, s);
    g.beginPath(); g.arc(s / 2, s / 2, s / 2 - 4, 0, 7); g.fillStyle = "#FFFFFF"; g.fill(); g.lineWidth = 8; g.strokeStyle = "#212121"; g.stroke();
    g.fillStyle = "#212121"; g.font = "800 30px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ON", s / 2, s / 2 - 22);
    g.font = "900 46px Fredoka, Arial, sans-serif"; g.fillText(String(c.point), s / 2, s / 2 + 20);
    c.puckTex.needsUpdate = true; c.puckN = c.point;
    const i = [4, 5, 6, 8, 9, 10].indexOf(c.point);           // (on its box, printed on the felt — room.js › drawCrapsFelt)
    if (i >= 0) c.puck.position.set(c.at.x + (0.2 + (i + 0.5) * 0.11 - 0.5) * 2.8, FELT + 0.004, c.at.z + (0.1 - 0.5) * 1.3);
}
function setBet(dd) {
    const c = CR.cur; if (!c || c.rolling || (c.kind === "pass" && c.point)) return;
    const B = CRAPS.bets, i = Math.max(0, B.indexOf(c.bet));
    c.bet = B[Math.max(0, Math.min(B.length - 1, i + dd))];
    CR.lastBet = c.bet; tone(600 + dd * 80, 0.04, "square", 0.03);
    paint();
}
const saveRide = () => { const c = CR.cur; S.craps = c && c.kind === "pass" && c.point ? { bet: c.bet, point: c.point } : null; saveNow(); };
/** Place a bet (pass / field): the stake is taken, then the dice roll. → false (can't cover / busy). */
export function bet(kind) {
    const c = CR.cur; if (!c || c.rolling || (c.kind === "pass" && c.point)) return false;
    if (!take(c.bet, "craps")) { say(wallet.coins > 0 ? "Smaller bet, sweetheart." : "No chips, no dice."); tone(180, 0.1, "square", 0.04); paint(); return false; }
    c.kind = kind; c.point = 0; c.msg = ""; c.stake = c.bet;
    throwDice();
    return true;
}
/** Roll again for the point. */
export function rollPoint() {
    const c = CR.cur; if (!c || c.rolling || !(c.kind === "pass" && c.point)) return false;
    throwDice(); return true;
}
function throwDice() {
    const c = CR.cur;
    c.dice = [roll(), roll()]; c.rolling = true; c.t = 0;
    if (c.kit) c.kit.throw(c.dice[0], c.dice[1], { x: c.at.x + 0.2, z: c.at.z + 0.55 }, c.at.z - 0.55);
    if (c.chips) { c.chips.stack.position.set(0, 0, 0); c.rake = null; c.clearT = 0; c.chips.set(c.stake); }
    tone(180, 0.2, "triangle", 0.05, 420);
    paint();
}
/** The dice landed: decide the bet (pure), pay it, the stickman's line. */
function landed(rt, quiet = false) {
    const c = CR.cur, sum = c.dice[0] + c.dice[1];
    c.rolling = false; c.shown = c.dice.slice();
    let win = -1;
    if (c.kind === "field") { win = fieldPay(c.stake, sum); c.msg = win ? `${sum}! ${pick(LINES.craps.field)}` : `${sum}. ${pick(LINES.craps.fieldLose)}`; c.kind = ""; }
    else if (c.kind === "pass") {
        const st = passStep(c.point, sum);
        if (st.state === "point") { const fresh = !c.point; c.point = st.point; c.msg = fresh ? LINES.craps.point(sum) : pick(LINES.craps.again(sum)); saveRide(); if (!quiet) { say(c.msg); show(); } return; }
        win = st.state === "win" ? c.stake * 2 : 0;
        c.msg = st.state === "win" ? `${sum}! ${c.point ? LINES.craps.hit : pick(LINES.craps.natural)}` : `${sum}. ${c.point ? LINES.craps.seven : pick(LINES.craps.craps)}`;
        c.kind = ""; c.point = 0; S.craps = null; saveNow();
    }
    if (win < 0) return;
    if (c.chips && !quiet) { if (win) { c.chips.set(win, 2); c.clearT = 1.4; } else c.rake = { t: 0 }; } else if (c.chips) c.chips.set(0);
    const r = { win: give(win, "craps"), paid: false };
    collect(r);
    if (!quiet) { say(c.msg); if (win) { celebrate(win >= c.stake * 3 ? 2 : 1); const d = c.rt && c.rt.byId.stick; if (d) { d.pose = { cheer: true }; c.rt.timers.push({ once: true, t: 1.3, gate: false, fn: () => { d.pose = {}; } }); } } else tone(220, 0.12, "sine", 0.04, 160); }
    emit("casino:bet", { game: "craps", bet: c.stake, win });
    if (warnDue()) { c.warn = pick(LINES.warn); emit("casino:warn", {}); if (!quiet) printSlip("RESPONSIBLE GAMING NOTICE", c.warn.replace(/^📢 [^:]*: /, ""), 8); }
    if (!quiet) show();
}
function step(rt, dt) {
    const c = CR.cur;
    if (c.rake) { c.rake.t += dt; if (slideStack(c.chips.stack, { x: 0, z: 0 }, { x: 0.6, z: -1.05 }, c.rake.t, 0.55)) { c.chips.set(0); c.chips.stack.position.set(0, 0, 0); c.rake = null; } }
    if (c.clearT > 0) { c.clearT -= dt; if (c.clearT <= 0 && !c.rolling && !c.point) c.chips.set(0); }
    if (!c.rolling) return;
    c.t += dt;
    if (c.kit) c.kit.tick(dt);
    if (c.t >= CRAPS.roll && !(c.kit && c.kit.flying)) landed(rt);
}
/** Leaving mid-point: the dice keep rolling (no picture) until the pass bet is decided, and it's paid. */
function finishNow() {
    const c = CR.cur;
    if (!c) return;
    if (c.rolling) landed(null, true);
    let n = 0;
    while (c.kind === "pass" && c.point && n++ < 999) { c.dice = [roll(), roll()]; landed(null, true); }
}

/** Sit down at Shloimy's table. Resolves when she gets up. */
export async function playCraps(rt) {
    const at = rt.data.crTable || { x: 0, z: 0 };
    await rt.walkTo(at.x, at.z + 1.2, 2.5);
    if (rt.disposed) return;
    rt.lulu.obj.rotation.y = Math.PI;
    CR.cur = { bet: CRAPS.bets.includes(CR.lastBet) ? CR.lastBet : 10, kind: "", point: 0, dice: [6, 1], shown: [6, 1], stake: 0, t: 0, rolling: false, msg: "", warn: "", done: false, at, rt };
    const c = CR.cur;
    c.kit = diceKit(rt, FELT); c.chips = chipKit(rt, { x: at.x - 0.6, z: at.z + 0.4 }, FELT);
    { const cv = document.createElement("canvas"); cv.width = cv.height = 128; c.puckG = cv.getContext("2d"); c.puckTex = rt.own(new THREE.CanvasTexture(cv)); c.puckTex.colorSpace = THREE.SRGBColorSpace;
      c.puck = new THREE.Mesh(rt.own(new THREE.CircleGeometry(0.12, 28)), rt.own(new THREE.MeshBasicMaterial({ map: c.puckTex, toneMapped: false }))); c.puck.rotation.x = -Math.PI / 2;
      c.puck.position.set(at.x, FELT + 0.004, at.z - 0.42); c.puck.visible = false; rt.add(c.puck); }
    const baseCam = rt.updateCamera;
    rt.updateCamera = (dt, snap) => (CR.cur === c ? tableCam(rt, at, dt, snap, { y: 2.0, back: 1.6, lookZ: -0.4, hw: 1.4 }) : baseCam.call(rt, dt, snap));
    rt.lulu.obj.visible = false;                      // (she's at the table: the camera is her eyes)
    c.unset = () => { rt.lulu.obj.visible = true; rt.updateCamera = baseCam; c.kit.drop(); c.chips.drop(); c.puck.removeFromParent(); dropSlip(); };
    show();
    emit("casino:sit", { machine: "craps" });
    await rt.runMode({
        update(r2, dt, P) {
            const riding = c.rolling || (c.kind === "pass" && c.point);
            if (!H.screenOpen() || !H.screenCard().querySelector(".cz-cr")) { if (riding && !c.rolling) show(); else if (!riding) c.done = true; }
            step(r2, dt);
            if (!c.rolling) H.menuInput(P);
            if (r2.leaving && !riding) c.done = true;
            return c.done && !c.rolling && !(c.kind === "pass" && c.point);
        },
        stop() { finishNow(); if (H.screenOpen() && H.screenCard().querySelector(".cz-cr")) H.hideScreen(); if (c.unset) { c.unset(); c.unset = null; } },
    });
    finishNow();
    if (H.screenOpen() && H.screenCard().querySelector(".cz-cr")) H.hideScreen();
    if (c.unset) { c.unset(); c.unset = null; }
    CR.cur = null;
}

// ── a pass bet left riding by a reload: decided at boot (the dice roll on until a point or a 7) and paid ──
(function finishSaved() {
    const h = S.craps;
    S.craps = null;
    if (!h || !h.bet || !h.point) return;
    let st = { state: "point", point: h.point }, n = 0;
    while (st.state === "point" && n++ < 999) st = passStep(h.point, die() + die());
    const r = { win: give(st.state === "win" ? h.bet * 2 : 0, "craps"), paid: false };
    BOOT.held += r.win;
    collect(r);
    saveNow();
})();
export const crapsDebug = { CR, bet, rollPoint, paint };
