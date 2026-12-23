// features/chopper/roof.js — 🚨 THE ROOF WHERE IT MAY NOT LAND: the town's wedding hall, flat as a table. She goes down the fire ladder; at the bottom
// stands Officer Blum of the Roof Unit (it is him). The fine, "which helicopter?", or a permit Hoch's cousin prints: laminated, and better or worse each time.
import * as THREE from "three";
import { ctx, on, emit, pick } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels } from "../../models.js";
import { choose, say as dlgSay } from "../../core/dialog.js";
import { buyExtra } from "../garage/buy.js";
import { sfx, tone } from "../interiors/fx.js";
import { ROOF, BLUM, L } from "./data.js";

export const CHARGE = { key: "FORGED PERMIT", name: "FORGED PERMIT (LAMINATED)", weight: 1, cop: ["The permit is good for one (1) barbecue, ma'am."], lulu: ["But it's LAMINATED."], defense: ["Your Honor, my client was told by a man with a laminator."], court: "a helicopter permit that expired in 1987", nudge: "help" };
const O = { p: null, talking: false, front: null }; export const debug = O;
/** How likely Nachman's permit passes the n-th time she shows one (n = 0…): worse and worse, never nothing. */
export const passes = n => ROOF.pass * Math.pow(ROOF.fade, Math.max(0, n));
/** Hoch's side business. → his line */
export function buyPermit(S) { if (S.permit) return L.hall.have; if (wallet.coins < ROOF.permit || !buyExtra("chopper", "permit", ROOF.permit).ok) return L.broke; S.permit = 1; saveSoon(); emit("chopper:permit", {}); return pick(L.hall.sold); }
export const offerLine = () => L.hall.pitch, price = () => ROOF.permit;
/** She is down the ladder: he is already writing. */
export async function meet(S, front, look) {
    gone(); O.front = front; try { await ensureModels(["copPerson"]); } catch (e) { /* the fine comes by mail */ } const F = ctx.foot && ctx.foot.active && ctx.foot.pos; if (!F) return bill(S, 1);
    O.p = spawnPerson("copPerson", {}); O.p.obj.position.set(front.x, 0, front.z); O.p.obj.rotation.y = Math.atan2(F.x - front.x, F.z - front.z); O.p.obj.name = "chopper_blum"; ctx.scene.add(O.p.obj); sfx.whistle(); await talk(S);
}
function bill(S, k) { const n = Math.round(ROOF.fine * k * (1 + 0.5 * (S.roofs || 0))); S.roofs = (S.roofs || 0) + 1; saveSoon(); return n; }
export async function talk(S, pickOf = choose, dice = Math.random) {
    if (O.talking) return ""; O.talking = true; const io = { emoji: "🚨", person: O.p }, F = L.hall, n = bill(S, 1);
    const pay = async (sum, line) => { if (wallet.coins >= sum && buyExtra("chopper", "fine", sum).ok) { S.spent += sum; saveSoon(); } else { const X = ctx.cityhall && ctx.cityhall.tax; if (X && X.addLine) X.addLine("fine", F.mail, sum); line = F.byMail(sum); } emit("chopper:fine", { n: sum }); await dlgSay(BLUM, line, io); };
    try {
        const rows = [F.pay(n), ...(S.permit ? [F.show] : []), F.which], i = await pickOf(BLUM, pick(F.hello), rows, io), row = rows[i];
        if (row === F.show) {
            const ok = dice() < passes(S.shown || 0); S.shown = (S.shown || 0) + 1; S.permit = 0; saveSoon(); if (ok) { await dlgSay(BLUM, pick(F.good), io); emit("chopper:permit", { ok: true }); return "good"; }
            await pay(n * 2, F.bad(n * 2)); try { if (ctx.law && ctx.law.callIn) ctx.law.callIn(CHARGE.key, { msg: F.call }); } catch (e) { /* the law's own rules */ } try { if (ctx.power && ctx.power.scandal) ctx.power.scandal({ size: 1, src: "chopper", head: F.head }); } catch (e) { /* no paper */ } emit("chopper:permit", { ok: false }); return "bad";
        }
        if (row === F.which) { if (dice() < ROOF.lie) { await dlgSay(BLUM, pick(F.lied), io); return "lied"; } await pay(Math.round(n * 1.5), F.saw(Math.round(n * 1.5))); return "saw"; }
        await pay(n, pick(F.paid)); return "paid";
    } finally { O.talking = false; }
}
/** He goes when she has. */
export function tick(dt) { if (!O.p) return; const f = ctx.foot && ctx.foot.active && ctx.foot.pos, o = O.p.obj.position; if (!f || (!O.talking && Math.hypot(f.x - o.x, f.z - o.z) > 26)) return gone(); O.p.update(dt, { talk: O.talking }); if (O.p.lookAt) O.p.lookAt(f.x, f.z, 0.4); }
export function gone() { if (O.p) { O.p.obj.removeFromParent(); O.p = null; } }
on("town:leave", gone); on("boot", () => { try { if (ctx.law && ctx.law.addCharge) ctx.law.addCharge(CHARGE); } catch (e) { /* no law */ } });
