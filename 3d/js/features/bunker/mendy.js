// features/bunker/mendy.js — 🛖 Mendy Unterman, who believes every word, and his brother-in-law Zalmen, who doesn't. He ASKS what she needs (golden rule 13).
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import * as K from "../coneypark/kit.js";
import { S, world, herPlot } from "./lot.js";
import { SV, R, pay, wallet, fmt, fill, pick, rest, saveSoon } from "./state.js";
import { L, MENDY, ZALMEN, PRICE, PART, PARTS } from "./data.js";

const said = {};
/** The next line of a list, never the same one twice running. */
const next = k => { const a = L[k]; said[k] = ((said[k] ?? Math.floor(Math.random() * a.length) - 1) + 1) % a.length; return a[said[k]]; };
/** Both of them in the picture, from the side with the street behind. */
async function scene(id, fn) {
    const f = S.folk[id]; if (!f || S.talking || !ctx.foot.script) return; S.talking = id; let over = false, cam = null; if (ctx.foot.clearSay) try { ctx.foot.clearSay(f.obj); } catch (e) { /* nothing up */ } const him = world(f.home.x, 0, f.home.z), her = ctx.foot.pos.clone(); if (ctx.cam.blend) ctx.cam.blend(0.6);
    const ok = ctx.foot.script({
        update(dt, P, F) { F.lulu.face(him.x, him.z, dt, 8); F.lulu.update(dt, { walk: 0 }); return !over && !!S.group; },
        camera(dt) {
            if (!cam) { const tall = ctx.camera.aspect < 1, mx = (him.x + her.x) / 2, mz = (him.z + her.z) / 2, l = Math.hypot(her.x - him.x, her.z - him.z) || 1, px = (her.x - him.x) / l, pz = (her.z - him.z) / l, st = world(0, 0, 40), k = Math.sign(-pz * (st.x - mx) + px * (st.z - mz)) || 1, D = (tall ? 4.6 : 3.4) + l * 0.35; cam = { from: new THREE.Vector3(mx - pz * k * D + px * D * 0.42, tall ? 2.0 : 1.75, mz + px * k * D + pz * D * 0.42), look: new THREE.Vector3(mx, tall ? 0.75 : 1.02, mz) }; }
            ctx.cam.cinematic(cam.from, cam.look, dt, 4, ctx.camera.aspect < 1 ? 52 : 44, { see: new THREE.Vector3(him.x, 1.2, him.z), cast: [him, her] }); return true;
        },
        abort() { over = true; },
    });
    try { if (ok) return await fn(f); } catch (e) { console.error("[bunker] talk", e); } finally { over = true; S.talking = false; }
}
const op = (d, f) => ({ emoji: d.emoji, color: d.color, person: f });
/** What the talk ends in, once she can move again: go(what). */
let go = () => { };
export const onGo = fn => { go = fn; };

export async function mendy() {
    let then = "";
    await scene("mendy", async f => {
        const o = op(MENDY, f), tell = t => say(MENDY.short, t, o), first = !SV.met; if (rest()) return tell(L.shut); SV.met++; saveSoon(); if (first) emit("bunker:met", {});
        if (first) { await tell(L.it2[0]); await tell(next("pitch")); }
        for (; ;) {
            const T = []; if (!SV.own) T.push([`Plot 4 · ${fmt(PRICE.hatch)} 💰`, "buy"]); else { if (SV.drip) T.push([`It drips · ${fmt(PRICE.drip)} 💰`, "drip"]); if (SV.pf === "in") T.push(["There's a man in mine", "man"]); if (R.left(SV).length) T.push(["What else can you dig?", "parts"]); }
            T.push(["Show me the show one", "show"], ["What is it that's coming?", "it"], ["Not now", ""]);
            const i = await choose(MENDY.short, SV.own && !R.left(SV).length && !SV.drip ? next("all") : next("ask"), T.map(x => x[0]), o), a = i < 0 ? "" : T[i][1];
            if (a === "it") { await tell(next("it")); await tell(next("it2")); emit("bunker:asked", {}); continue; }
            if (a === "show") { await tell(L.tour); then = "show"; return; }
            if (a === "buy") { if (!pay(n => R.dig(SV, "new", n), "bought")) { await tell(fill(next("poor"), { n: fmt(PRICE.hatch) })); continue; } f.act("dance", 1.6); K.sfxWin(true); await tell(L.sold[0]); await tell(L.sold[1]); then = "home"; return; }
            if (a === "drip") { if (!pay(n => R.fixDrip(SV, n), "fixed")) { await tell(fill(next("poor"), { n: fmt(PRICE.drip) })); continue; } await tell(fill(L.fixed, { n: PRICE.drip })); continue; }
            if (a === "man") {
                await tell(L.pfReal[0]); const j = await choose(MENDY.short, `Plot four is ${fmt(PRICE.real)} on top. For you. For the shame.`, [`Take plot four · ${fmt(PRICE.real)} 💰`, "I'll keep mine, man and all"], o); if (j !== 0) continue;
                if (!pay(n => R.pfeffer(SV, "real", n), "moved")) { await tell(fill(next("poor"), { n: fmt(PRICE.real) })); continue; } await tell(L.pfReal[1]); then = "home"; return;
            }
            if (a === "parts") { await parts(tell, o); continue; }
            await tell(next(SV.own ? "bye" : "up")); return;
        }
    });
    if (then) go(then);
}
async function parts(tell, o) {
    for (; ;) {
        const A = R.left(SV); if (!A.length) return void await tell(L.all[1]);
        const i = await choose(MENDY.short, L.parts, A.map(p => `${p.name} · ${fmt(p.price)} 💰`).concat(["That's enough hole"]), o), p = A[i]; if (!p) return;
        const j = await choose(MENDY.short, `${p.name}: ${p.does}. ${p.but}`, [`Dig it · ${fmt(p.price)} 💰`, "Hmm. No"], o); if (j !== 0) continue;
        if (!pay(n => R.addPart(SV, p.id, n), "part")) { await tell(fill(next("poor"), { n: fmt(p.price) })); continue; }
        K.sfxWin(false); emit("bunker:dug", { id: p.id, name: p.name, all: !R.left(SV).length }); await tell(next("part"));
    }
}
export async function zalmen() {
    await scene("zalmen", async f => {
        const o = op(ZALMEN, f), tell = t => say(ZALMEN.name, t, o); f.act("look"); await tell(fill(L.zal, { full: fmt(PRICE.hatch), n: fmt(PRICE.used) }));
        for (let k = 0; ;) {
            const i = await choose(ZALMEN.name, "So?", [`Give me the used one · ${fmt(PRICE.used)} 💰`, "Why is it so cheap?", "I never met you either"], o);
            if (i === 1) { await tell(L.zalWhy[k++ % 2]); continue; } if (i !== 0) return;
            if (!pay(n => R.dig(SV, "used", n), "bought")) { await tell(fill(L.poor[0], { n: fmt(PRICE.used) })); return; } f.act("pocket"); emit("bunker:used", {}); await tell(L.zalDone); return;
        }
    });
}
