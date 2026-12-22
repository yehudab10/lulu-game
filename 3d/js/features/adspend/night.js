// features/adspend/night.js — 🔧 A PICTURE SWAPPED FOR A NIGHT (golden rule 14; the plan's B 5). After dark there is a grey box on the west wall under the house-sized
// screen of w3. Open it, choose a picture, stay with it while five lamps come on — and mind Getzel, the night guard, who walks up and down that
// wall on the world's clock. He sees her at it = a fine and a charge. Done = the picture is up for eight minutes, for everybody in the square (one small event).
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { choose } from "../../core/dialog.js";
import { spawnPerson } from "../../core/people.js";
import { models } from "../../models.js";
import { ui } from "../../core/uisfx.js";
import { Geo } from "../farm/geo.js";
import { sayAt } from "../world/places.js";
import { addPiece, T, shut, night, secs } from "../timessq/state.js";
import { SEGS, on as onWall } from "../timessq/layout.js";
import { NIGHT, JOKES, SCREEN } from "./data.js";
import * as R from "./rules.js";
import * as AD from "./index.js";

const SEG = "westS", BOX = onWall(SEG, NIGHT.box, 0.5), HER = onWall(SEG, NIGHT.box, 1.5), OUT = Math.atan2(SEGS[SEG].nx, SEGS[SEG].nz);
export const W = { t: 0, on: false, code: "", force: null, guard: null, grp: null, said: -99 };
const say = (t, o, y = 2.1) => { try { sayAt(t, o, { y, dur: 2.8 }); } catch (e) { /* */ } };
const pick = a => a[Math.floor(Math.random() * a.length)];
const dark = () => night() > 0.55 && !shut() && AD.live();
/** Where Getzel is at t seconds: metres along the wall + which way (pure: the same on every phone). */
export function guardAt(t) { const [a, b] = NIGHT.walk, L = b - a, m = (t * NIGHT.speed) % (2 * L), back = m > L; return { u: back ? b - (m - L) : a + m, back }; }
const near = t => Math.abs(guardAt(t).u - NIGHT.box) < NIGHT.sees;

addPiece("nightbox", root => {
    if (!AD.live()) return null;
    const grp = new THREE.Group(); grp.name = "AdspendNight"; root.add(grp); W.grp = grp;
    const box = new THREE.Group(); box.position.set(BOX.x, 0, BOX.z); box.rotation.y = OUT; grp.add(box);
    const G = new Geo(91); G.box(-0.34, 0.34, 0.75, 1.75, -0.12, 0.12, "#78909C"); G.box(-0.3, 0.3, 0.8, 1.7, 0.12, 0.15, "#90A4AE"); G.box(0.2, 0.25, 1.15, 1.32, 0.15, 0.19, "#37474F"); G.box(-0.05, 0.05, 1.75, 3.2, -0.08, 0, "#546E7A"); G.box(-0.22, 0.14, 1.36, 1.6, 0.15, 0.16, "#FFD54F");
    const m = new THREE.Mesh(G.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, flatShading: true })); box.add(m);
    const lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial(), 5), M4 = new THREE.Matrix4(), OFF = new THREE.Color("#3E2723"), ON = new THREE.Color("#69F0AE"); for (let i = 0; i < 5; i++) { lamps.setMatrixAt(i, M4.makeTranslation(-0.2 + i * 0.1, 1.0, 0.17)); lamps.setColorAt(i, OFF); } box.add(lamps);
    let lit = -1; const lights = n => { if (n === lit) return; if (n > lit && n > 0) ui("tick", { k: n }); lit = n; for (let i = 0; i < 5; i++) lamps.setColorAt(i, i < n ? ON : OFF); lamps.instanceColor.needsUpdate = true; };
    return {
        tick(dt, t, her) {
            const d = her ? Math.hypot(her.x - BOX.x, her.z - BOX.z) : 999, out = dark() && d < 80; if (W.guard) W.guard.obj.visible = out; if (!out) { if (W.on) stop(); return; }
            if (!W.guard) { if (!models.npcMan) return; W.guard = spawnPerson("npcMan", { colors: { Top: "#1A237E", Shirt: "#1A237E", Bottom: "#212121", Hair: "#9E9E9E" } }); grp.add(W.guard.obj); }
            const g = guardAt(secs()), p = onWall(SEG, g.u, 1.4), S = SEGS[SEG]; W.guard.obj.position.set(p.x, 0.06, p.z); W.guard.obj.rotation.y = Math.atan2(S.ux * (g.back ? -1 : 1), S.uz * (g.back ? -1 : 1)); W.guard.update(dt, { walk: NIGHT.speed });
            lights(W.on ? Math.min(5, Math.floor(W.t / NIGHT.secs * 5.01)) : 0); if (!W.on) return;
            if (Math.hypot(her.x - HER.x, her.z - HER.z) > 2.2) { stop(); return; }
            if (W.force != null ? W.force : near(secs())) { caught(); return; }
            if ((W.t += dt) >= NIGHT.secs) done();
        },
        dispose() { stop(); if (W.guard) { W.guard.obj.removeFromParent(); W.guard = null; } W.grp = null; m.geometry.dispose(); m.material.dispose(); lamps.geometry.dispose(); lamps.material.dispose(); lamps.dispose(); grp.removeFromParent(); },
    };
});
const stop = () => { W.on = false; W.t = 0; };
const her = () => { try { return ctx.foot.debug.F.lulu.obj; } catch (e) { return null; } };
/** Up it goes: on her wall, and (one small event) on everybody's in the square. */
export function raise(code, mine) { const ad = R.decodeNight(code); if (!ad || (!mine && AD.V.swap && AD.V.swap.until > AD.now())) return false; AD.V.swap = { until: AD.now() + NIGHT.up, screen: SCREEN, ad }; AD.V.rev++; if (ctx.timessq.redress) ctx.timessq.redress(); if (mine && ctx.mp && ctx.mp.event) try { ctx.mp.event("adswap", { c: code }); } catch (e) { /* alone */ } emit("adspend:swap", { code, mine: !!mine }); return true; }
function done() { const c = W.code; stop(); raise(c, true); if (!/^pic-/.test(c)) AD.V.nightAd = { until: AD.now() + NIGHT.up }; const o = her(); if (o) say(pick(NIGHT.L.done), o); ui("chaching"); }
function caught() {
    stop(); const S = AD.S, w = R.weekOf(AD.now()), h = R.heatAt(S.heat, w), fine = Math.min(wallet.coins, Math.round(NIGHT.fine * (1 + 0.5 * h))); if (fine > 0) wallet.spend(fine); S.heat = { n: h + 1, w };
    if (W.guard) { say(pick(NIGHT.L.caught)(fine), W.guard.obj); try { W.guard.act("point"); } catch (e) { /* */ } } ui("nope");
    if (ctx.law && ctx.law.addWarrant) try { ctx.law.addWarrant(["TAMPERING WITH A SCREEN"]); } catch (e) { /* */ }
    emit("adspend:nightcaught", { fine });
}
export async function open() {
    const mine = AD.S.ads.filter(a => !a.co).slice(-1)[0], kind = AD.business().kinds[0], own = mine ? mine.code : kind ? `${kind}-0-1-0-1-0` : "", codes = [...(own ? [own] : []), ...JOKES.map((_, i) => "pic-" + i)];
    const i = await choose("The box", NIGHT.L.ask, codes.map(c => (c === own ? "My shop's ad" : JOKES[+c.slice(4)].pick)).concat("Leave it alone"), { emoji: "🔧", color: "#455A64" }); if (i == null || i < 0 || i >= codes.length) return;
    W.code = codes[i]; W.t = 0; W.on = true; const o = her(); if (o) say(NIGHT.L.start, o);
}
on("boot", () => {
    if (ctx.law && ctx.law.addCharge) ctx.law.addCharge({ key: "TAMPERING WITH A SCREEN", name: "TAMPERING WITH A SCREEN", weight: 1, cop: ["You're the one with the chicken? The whole SQUARE saw the chicken."], lulu: ["The box was OPEN! …After I opened it."], defense: "Your Honour, the picture was up for eight minutes. People have looked at worse for longer." });
    if (!ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ r: 1.9, short: "OPEN", label: () => NIGHT.L.spot, act: () => open(), pos: () => { if (!W.grp || W.on || !dark() || (AD.V.swap && AD.V.swap.until > AD.now())) return null; const p = ctx.manhattan.toWorld(HER.x, HER.z); return { x: p.x, z: p.z }; } });
});
on("mp:event", e => { if (e && e.k === "adswap" && AD.live() && e.d && typeof e.d.c === "string") raise(e.d.c, false); });
