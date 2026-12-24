// features/iltrouble/street.js — 👀 "CAKE GIRL!" After the cake (or a friend who took their name off), Sergeant Mizrahi knows her when he sees her: on Yaffo, near the station
// soonest. He walks over. She can come along, send out for a cake, or run: he has a knee.
import { ctx, on, hook } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { choose, say } from "../../core/dialog.js";
import { models } from "../../models.js";
import { wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { sfx, tone } from "../interiors/fx.js";
import { TUNE, MIZ, KNOWN, LOT, RIDE } from "./data.js";
import { S, V, save, log, pick, inJlm, free, herSay, tire, W, shabbos, floor } from "./state.js";
import { goStation } from "./go.js";

export const ST = { m: null, t: 0, wait: 0 };
const CAKEPRICE = 12;
const seg = (x, z) => { try { return ctx.town.debug && ctx.town.debug.solidAt ? ctx.town.debug.solidAt(x, z) : false; } catch (e) { return false; } };
function appear() {
    const p = ctx.foot.pos, h = ctx.cam && ctx.cam.free ? ctx.cam.free.yaw : 0; if (!models.npcMan) return; let at = null; for (const a of [0.5, -0.5, 0.9, -0.9, 0.1]) { const x = p.x + Math.sin(h + a) * 13, z = p.z + Math.cos(h + a) * 13; if (!seg(x, z)) { at = { x, z }; break; } } if (!at) return;
    const m = spawnPerson("npcMan", { colors: { Shirt: "#7FA8D1", Top: "#7FA8D1", Pants: "#1F2D4D", Bottom: "#1F2D4D", Hair: "#9E9E9E" } }); m.obj.position.set(at.x, 0.05, at.z); ctx.scene.add(m.obj); ST.m = m; ST.t = 0; ST.ph = "come"; floor(3.2); ctx.foot.say(m.obj, pick(KNOWN.street), 3, { own: true, cls: "cop" }); sfx.whistle(); m.act && m.act("point"); log("known");
}
const gone = () => { if (ST.m) { ST.m.obj.removeFromParent(); ST.m = null; } };
async function meet() {
    const o = { emoji: MIZ.emoji, color: MIZ.color, person: ST.m }; V.busy = true; ST.ph = "talk";
    try {
        const i = await choose(MIZ.name, pick(KNOWN.him), [KNOWN.opts[0], `${KNOWN.opts[1]} · ${CAKEPRICE} 💰`, KNOWN.opts[2]], o); if (!ST.m) return;
        if (i === 0) { const l = RIDE.again[S.n % RIDE.again.length]; ST.ph = "off"; log("came"); S.n++; save(); goStation(l[0], l[1]); return; }
        if (i === 1 && wallet.spend(CAKEPRICE)) { H.toast(`−${CAKEPRICE} 💰`, "red"); await say(MIZ.name, KNOWN.gift, o); S.slip.at = S.play + 900; save(); ST.ph = "bye"; ST.t = 0; log("gift"); return; }
        tire("skipped"); S.slip.at = S.play + 420; save(); ST.ph = "puff"; ST.t = 0; herSay("Sorry! I'm so sorry! I'm RUNNING but I'm sorry!", 2.4); ST.puff = 0; for (let k = 0; k < 5; k++) tone(300 - k * 20, 0.06, "square", 0.05, 0, k * 0.13); log("ran");
    } finally { V.busy = false; }
}
export function streetTick(dt) {
    if (ST.m) {
        const m = ST.m, me = ctx.foot && ctx.foot.pos; ST.t += dt; if (!inJlm() || !me) return gone(); const dx = me.x - m.obj.position.x, dz = me.z - m.obj.position.z, d = Math.hypot(dx, dz) || 1; let walk = 0;
        if (ST.ph === "come") { if (d > 1.7) { walk = 2.7; m.obj.position.x += dx / d * walk * dt; m.obj.position.z += dz / d * walk * dt; m.obj.rotation.y = Math.atan2(dx, dz); } else if (free()) meet(); if (d > 34 || ST.t > 22) { S.slip && (S.slip.at = S.play + 240); gone(); log("lost"); return; } }
        else if (ST.ph === "puff" || ST.ph === "bye") { if (ST.ph === "puff" && !ST.puff && ST.t > 2.6) { ST.puff = 1; floor(4.6); ctx.foot.say(m.obj, KNOWN.run, 4.6, { own: true, cls: "cop" }); } if (ST.t > 1.4) { walk = 1.3; m.obj.position.x -= dx / d * walk * dt; m.obj.position.z -= dz / d * walk * dt; m.obj.rotation.y = Math.atan2(-dx, -dz); } if (ST.t > 9 || d > 24) return gone(); }
        else if (ST.ph === "off") return gone();
        m.update(dt, { walk }); return;
    }
    if (!S.slip || !inJlm() || S.case || !free() || shabbos() || S.play - S.slip.at < TUNE.slip.quiet) return; if ((ST.wait -= dt) > 0) return; ST.wait = 2.5;
    const p = W(LOT.x, LOT.z), d = Math.hypot(ctx.foot.pos.x - p.x, ctx.foot.pos.z - p.z), quiet = (() => { const l = ctx.town.here && ctx.town.here(); return l && /kotel|old city|jewish/i.test(String(l.name || l)); })();
    if (!quiet && Math.random() < (d < TUNE.slip.see ? 0.5 : 0.045)) appear();
}
on("town:leave", gone);
hook("hud", dt => { try { streetTick(dt || 1 / 60); } catch (e) { console.error("[iltrouble] street", e); gone(); } });
export const debug = { ST, appear, meet };
