// features/useit — the TOWNS' things you'd use (ci/useit, batch 1):
//   🏧 CHECK BALANCE   the bank's ATM (features/heist's bank, both towns): she taps the screen, it lights up with her
//                      wallet and a dry line — no money moves
//   🚐 RUB FOR LUCK    Lakewood's gold minivan on the traffic circle: a step up onto the island, a hand on the plinth
//   🫡 SALUTE          the mayor's statue of himself on city hall's plaza (both towns)
// Positions come from the model's own frame (the town spot's cx, cz + rot: model +z = the street). One ✋ each, the
// nearest she's facing; doors still win (the bank / city hall doors are metres away). Firsts are earn "firsts".
import * as THREE from "three";
import { ctx, emit, pick } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { models } from "../../models.js";
import { PL, toWorld } from "../town/plan.js";
import { addUse, facing, useAt } from "./index.js";

const inTown = () => !!(ctx.town && ctx.town.active && ctx.town.spot);
/** A point in a placed model's own frame (mx along it, mz out toward the street) → world, from its town spot. */
export function modelPt(sp, mx, mz) {
    const c = Math.cos(sp.rot), s = Math.sin(sp.rot);
    return { x: sp.cx + mx * c + mz * s, z: sp.cz - mx * s + mz * c };
}
const near = (p, r) => { const P = ctx.foot.pos; return Math.hypot(p.x - P.x, p.z - P.z) < r; };
const say = (o, text, dur = 2.6) => { if (o && ctx.foot.say) ctx.foot.say(o, text, dur); };
const first = (id, text) => { if (ctx.earn && ctx.earn.first) ctx.earn.first(id, text); };

// ── 🏧 the ATM ─────────────────────────────────────────────────────────
// (assets_heist.py: the ATM box at blender (5.6, −d/2 − 0.25) → model (5.6, 7.25); its screen at height 1.9, z 7.52)
const ATM = { x: 5.6, z: 7.25, screenZ: 7.56, screenY: 1.9, stand: 8.25 };
const LATM = {
    rich: ["That's… actually a lot. Who IS she?", "Look at that. Ima would faint.", "Rich. Rich-ish. Rich for Midwood."],
    mid: ["Enough for gas. And one knish. Not two.", "It's a number. It's MY number.", "Could be worse. Could be Shloime's."],
    poor: ["Insufficient funds for dignity.", "The machine laughed. I heard it.", "Zero point zero. Very round."],
};
function atmSpot() {
    if (!inTown() || !models.heist_bank) return null;
    const sp = ctx.town.spot("bank");
    if (!sp || sp.cx == null || !near(sp, 30)) return null;
    const a = modelPt(sp, ATM.x, ATM.z), at = modelPt(sp, ATM.x, ATM.stand);
    if (!near(at, 2.3) || !facing(a.x, a.z, 0.2)) return null;
    return { x: at.x, z: at.z, px: a.x, pz: a.z, sp };
}
let atmTex = null, atmCan = null, atmMesh = null;
function atmScreen(sp, coins) {
    if (!atmCan) { atmCan = document.createElement("canvas"); atmCan.width = 256; atmCan.height = 170; atmTex = new THREE.CanvasTexture(atmCan); if ("colorSpace" in atmTex) atmTex.colorSpace = THREE.SRGBColorSpace; }
    const g = atmCan.getContext("2d");
    g.fillStyle = "#0B3D2E"; g.fillRect(0, 0, 256, 170);
    g.fillStyle = "#A5F5C9"; g.textAlign = "center";
    g.font = "bold 22px monospace"; g.fillText("YOUR BALANCE", 128, 42);
    g.font = "bold 46px monospace"; g.fillText(String(coins), 128, 102);
    g.font = "18px monospace"; g.fillText(coins >= 1000 ? "WOW." : coins >= 100 ? "OK." : "OY.", 128, 145);
    atmTex.needsUpdate = true;
    if (!atmMesh) atmMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), new THREE.MeshBasicMaterial({ map: atmTex, toneMapped: false }));
    const p = modelPt(sp, ATM.x, ATM.screenZ);
    atmMesh.position.set(p.x, ATM.screenY, p.z);
    atmMesh.rotation.set(0, sp.rot, 0);
    ctx.scene.add(atmMesh);
    // 🎞️ it switches ON like an old screen: a thin bright line that opens up (ci/animate — it used to pop)
    if (ctx.anim) { atmMesh.scale.set(1, 0.04, 1); ctx.anim.to(atmMesh, { "scale.y": 1 }, { dur: 0.2, ease: "out", key: "atmOn" }); }
}
// (features/bank, behind its switch: with an account the ATM is a real one — its account card; the label says so)
const bankAtm = () => !!(ctx.bank && ctx.bank.open);
addUse({ id: "atm", short: "ATM", label: () => (bankAtm() ? "🏧 USE THE ATM" : "🏧 CHECK BALANCE"), find: atmSpot, act(c) {
    const coins = Math.floor(wallet.coins || 0);
    let lit = false;
    useAt(c, { g: "reach", at: 0.3, dur: 2.6, kind: "screen",
        beat(t) { if (!lit && t > 0.7) { lit = true; atmScreen(c.sp, coins); } },
        end(o) {
            if (atmMesh) atmMesh.removeFromParent();
            if (!o) return;
            if (bankAtm() && ctx.bank.atm()) { emit("useit:atm", { coins }); return; }
            say(o, pick(coins >= 1000 ? LATM.rich : coins >= 60 ? LATM.mid : LATM.poor));
            emit("useit:atm", { coins });
            first("atm", "Your first balance check");
        } });
} });

// ── 🚐 the gold minivan on Lakewood's circle ───────────────────────────
const LLUCK = ["For luck. And parking.", "Please, a spot on Main Street. Just one.", "Everybody rubs the bumper. It's tradition. Since Tuesday.", "Shiny. Lucky. Probably."];
function luckSpot() {
    const C = inTown() && PL.circle;
    if (!C || !C.statue) return null;
    const P = ctx.foot.pos, cw = toWorld(C.x, C.z, {});
    const d = Math.hypot(P.x - cw.x, P.z - cw.z);
    if (d < C.r - 0.2 || d > C.r + 2.4 || !facing(cw.x, cw.z, 0.4)) return null;
    // (the ✋ on the island's kerb, on her side; she steps up onto it to reach the plinth)
    const ux = (P.x - cw.x) / d, uz = (P.z - cw.z) / d;
    return { x: cw.x + ux * (C.r + 0.5), z: cw.z + uz * (C.r + 0.5), px: cw.x, pz: cw.z, cw, ux, uz, r: C.r };
}
addUse({ id: "luck", short: "RUB", label: "🚐 RUB FOR LUCK", find: luckSpot, act(c) {
    // (a step in onto the island's edge for the rub, then back to the kerb)
    const inX = c.cw.x + c.ux * (c.r - 0.7), inZ = c.cw.z + c.uz * (c.r - 0.7);
    const go = { x: inX, z: inZ, px: c.px, pz: c.pz };
    let said = false;
    useAt(go, { g: "rub", at: 0.55, dur: 2.4, kind: "rub",
        beat(t, o) { if (!said && t > 1.2) { said = true; say(o, pick(LLUCK)); } },
        end(o) {
            if (!o) return;
            o.position.x = c.x; o.position.z = c.z;
            const F = ctx.foot.debug && ctx.foot.debug.F; if (F) F.pos.set(c.x, 0, c.z);
            emit("useit:luck", {});
            emit("stat", { id: "useitLuck", n: 1 });
            first("luckyMinivan", "Your first rub of the gold minivan");
        } });
} });

// ── 🫡 the mayor's statue on city hall's plaza ──────────────────────────
// (cityhall/models.js: the plinth at model (12.2, 8.4), 1.4 m square; the statue points at nothing)
const STAT = { x: 12.2, z: 8.4, stand: 9.55 };
const LSAL = ["Yes, Mr. Mayor. Very… pointy.", "At ease, bronze guy.", "He paid for this himself. You can tell.", "Saluting. Ironically. Mostly."];
function statueSpot() {
    if (!inTown()) return null;
    const sp = ctx.town.spot("cityhall");
    if (!sp || sp.cx == null || !near(sp, 30)) return null;
    const a = modelPt(sp, STAT.x, STAT.z), at = modelPt(sp, STAT.x, STAT.stand);
    if (!near(at, 2.3) || !facing(a.x, a.z, 0.2)) return null;
    return { x: at.x, z: at.z, px: a.x, pz: a.z };
}
addUse({ id: "salute", short: "SALUTE", label: "🫡 SALUTE", find: statueSpot, act(c) {
    useAt(c, { g: "salute", at: 0.3, dur: 1.9, kind: "salute",
        end(o) {
            if (!o) return;
            if (Math.random() < 0.7) say(o, pick(LSAL));
            emit("useit:salute", {});
            first("mayorStatue", "Your first salute to the mayor");
        } });
} });

export const townDebug = { atmSpot, luckSpot, statueSpot, modelPt, ATM, STAT };
