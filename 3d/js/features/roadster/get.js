// features/roadster/get.js — 🧹 how somebody comes to have one. (1) THE BROOM: at Tushla nobody sells anything, but a man sweeps there and there's a tarp in the corner:
// the broom is for sale. (2) THE CRATE: Velvel has one that fell off a boat (it says LAWNMOWER); Big Mottel puts it together with her at his shop: the missing tank, ten nozzles.
import * as THREE from "three";
import { ctx, on, hook, emit, css, pick } from "../../core/ctx.js";
import { saveSoon, shared } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { models, ensureModels } from "../../models.js";
import { choose, say as dlgSay } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { keep } from "../../core/kept.js";
import { local } from "../world/places.js";
import { holyNow } from "../storefronts/hours.js";
import { buyExtra, owns, equipSkin } from "../garage/buy.js";
import { deliverBought, carsLive } from "../dealers/deliver.js";
import { tone } from "../interiors/fx.js";
import { closeCard } from "../shops/card.js";
import { NIGHT, NL } from "./places-data.js";
import { BROOM, CRATE, ID, L, MAN, SWITCH, WRENCH } from "./data.js";

let S = null; export const mine = () => owns("car", ID);
/** Hers: into the shared save, onto the forecourt / the driveway. how: "broom" | "crate" */
export function give(how, sp, name, at = null) {
    const lot = carsLive(); shared.update(s => { s.ownedSkins = Array.isArray(s.ownedSkins) ? s.ownedSkins : ["pink"]; if (!s.ownedSkins.includes(ID)) s.ownedSkins.push(ID); if (!lot) s.selectedSkin = ID; });
    S.how = how; S.hot = 0; saveSoon(); emit("stat", { id: "skinsBought", n: 1 }); if (lot) deliverBought(ID, sp, name, at); else { equipSkin(ID); if (ctx.foot && ctx.foot.repaintCar) ctx.foot.repaintCar(); } emit("roadster:bought", { how });
    if (!S.told) { S.told = 1; saveSoon(); setTimeout(() => { try { ctx.phone.text({ from: "IMA", emoji: "👩", msg: pick(L.ima), dur: 5 }); } catch (e) { /* no phone */ } }, 60000); }
}

// ── the tarp in Tushla's corner ──
export const TARP = { x: -4.35, z: -5.0, w: 4.5, d: 2.05 };
export const B = { sp: null, obj: null, man: null, lift: 0, want: 0, busy: false, asked: false, sleep: false };
let CLOTH = null;
/** The cloth: a grid over the car's back (it's long along x); `flat`: nothing under it. */
function cloth(flat) {
    CLOTH = CLOTH || {}; const k = flat ? "flat" : "car"; if (CLOTH[k]) return CLOTH[k]; const nx = 34, nz = 20, g = new THREE.PlaneGeometry(TARP.w + 0.5, TARP.d + 0.5, nx, nz).rotateX(-Math.PI / 2), p = g.attributes.position;
    const PR = [[-2.32, 0], [-2.16, 0.47], [-1.85, 0.6], [-1.28, 0.82], [-0.8, 0.84], [-0.28, 1.3], [0.05, 1.2], [0.6, 1.02], [0.82, 1.32], [1.05, 1.22], [1.85, 0.95], [2.12, 0.9], [2.24, 0.4], [2.36, 0]], prof = x => { for (let i = 0; i + 1 < PR.length; i++) if (x <= PR[i + 1][0]) { const a = PR[i], b = PR[i + 1]; return a[1] + (b[1] - a[1]) * Math.max(0, (x - a[0]) / (b[0] - a[0])); } return 0; };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = Math.abs(z) / (TARP.d / 2 + 0.25), w = Math.sin(x * 5.1 + z * 3) * 0.03 + Math.sin(z * 9 - x * 2.2) * 0.025, q = Math.min(1, Math.max(0, (e - 0.72) / 0.2)), side = 1 - q * q * (3 - 2 * q); p.setY(i, flat ? 0.02 + Math.abs(w) * 1.2 : Math.max(0.02 + Math.abs(w) * 0.6, (prof(x) - Math.max(0, prof(x) - 0.86) * Math.min(1, e * e * 1.7) + w * 0.6 + (Math.abs(Math.abs(x) - 1.28) < 0.34 && e > 0.5 && e < 0.8 ? 0.05 : 0)) * side + Math.abs(Math.sin(x * 7 + 1)) * 0.05 * q * (1 - q) * 4)); }
    const n = g.toNonIndexed(); n.computeVertexNormals(); return (CLOTH[k] = keep(n, "kits"));
}
const CM = () => (CLOTH && CLOTH.mat) || (CLOTH = CLOTH || {}, CLOTH.mat = keep(new THREE.MeshStandardMaterial({ color: "#7E8C97", roughness: 0.92, side: THREE.DoubleSide }), "shared"));
const EYE = () => (CLOTH.eye = CLOTH.eye || keep(new THREE.MeshBasicMaterial({ color: "#EAF7FF" }), "shared"));
function place(sp) {
    clear(); B.sp = sp; const g = new THREE.Group(), w = local(sp, TARP.x, TARP.z, {}); g.position.set(w.x, 0.12, w.z); g.rotation.y = sp.rot; g.name = "Luft_tarp"; const m = new THREE.Mesh(cloth(mine()), CM()); m.castShadow = m.receiveShadow = true; g.add(m); B.cloth = m;
    if (!mine()) { const e = new THREE.Mesh(CLOTH.eyeG = CLOTH.eyeG || keep(new THREE.BoxGeometry(0.03, 0.03, 0.62), "kits"), EYE()); e.position.set(-2.2, 0.5, 0.45); e.visible = false; g.add(e); B.eye = e; } ctx.scene.add(g); B.obj = g;
    if (!holyNow()) { const put = () => { if (B.sp !== sp || B.man) return; const p = B.man = spawnPerson(MAN.key, { colors: MAN.colors }), q = local(sp, TARP.x + 3.1, TARP.z + 0.5, {}); p.obj.position.set(q.x, 0.13, q.z); p.obj.rotation.y = sp.rot + 0.5; ctx.scene.add(p.obj); broomFor(p); }; models[MAN.key] ? put() : ensureModels([MAN.key]).then(put).catch(() => {}); }
}
function broomFor(p) { CLOTH.brG = CLOTH.brG || [keep(new THREE.CylinderGeometry(0.018, 0.018, 1.35, 6).translate(0, 0.72, 0), "kits"), keep(new THREE.BoxGeometry(0.34, 0.16, 0.09).translate(0, 0.08, 0), "kits")]; CLOTH.brM = CLOTH.brM || [keep(new THREE.MeshStandardMaterial({ color: "#B98A4E", roughness: 0.8 }), "shared"), keep(new THREE.MeshStandardMaterial({ color: "#D9B65C", roughness: 0.95 }), "shared")]; const b = new THREE.Group(); for (let i = 0; i < 2; i++) b.add(new THREE.Mesh(CLOTH.brG[i], CLOTH.brM[i])); b.position.set(0.1, 0, 0.42); b.visible = !mine(); p.obj.add(b); B.broom = b; }
function clear() { if (B.obj) B.obj.removeFromParent(); if (B.man) B.man.obj.removeFromParent(); Object.assign(B, { sp: null, obj: null, man: null, cloth: null, eye: null, broom: null, lift: 0, want: 0 }); }
const ev = () => { try { return ctx.dealers.debug.ev.E; } catch (e) { return null; } };
hook("hud", dt => {
    const E = ev(), sp = SWITCH.on && E && E.at; if (!sp) { if (B.sp) clear(); return; } if (B.sp !== sp) { try { place(sp); } catch (e) { if (!B.err) { B.err = 1; console.error("[roadster] tarp", e); } B.sp = sp; } } if (!B.obj || ctx.paused) return;
    B.lift += (B.want - B.lift) * Math.min(1, dt * 3.2); if (B.want && (B.hold -= dt) < 0) B.want = 0; B.cloth.rotation.z = -B.lift * 0.09; B.cloth.position.y = B.lift * 0.22 + (mine() ? 0 : Math.sin((ctx.time || 0) * 1.1) * 0.006); if (B.eye) { B.eye.visible = B.lift > 0.25; B.eye.scale.y = Math.max(0.1, Math.min(1, (B.lift - 0.25) * 4)); }
    const p = B.man; if (p) { const me = ctx.foot && ctx.foot.active && ctx.foot.pos, t = ctx.time || 0; if (!B.sleep && me && Math.hypot(me.x - p.obj.position.x, me.z - p.obj.position.z) < 6 && p.face) p.face(me.x, me.z, dt, 3); if (B.sleep) p.obj.rotation.y = B.sp.rot; p.update(dt, { talk: B.busy, sit: B.sleep }); if (B.broom && !B.busy && !B.sleep) B.broom.rotation.z = Math.sin(t * 2.6) * 0.22; }
});
on("run:start", clear); on("title", clear);
/** ✋ the corner of the tarp, by hand. */
function peek() { if (mine() || !B.obj) return; B.want = 1; B.hold = 2.4; S.saw = 1; saveSoon(); tone(120, 0.7, "sine", 0.07, 90); tone(660, 0.5, "sine", 0.03, 700, 0.5); rumble(0.1, 0.3, 300); H.toast(pick(L.peek), "", { key: "roadster" }); if (B.man) setTimeout(() => { try { ctx.foot.say(B.man.obj, pick(L.corner), 4, { own: true }); } catch (e) { /* gone */ } }, 1500); emit("roadster:peek", {}); }
/** The man who sweeps. */
export async function sweep() {
    if (B.busy || !B.sp) return; B.busy = true; const io = { emoji: MAN.emoji, person: B.man }, sp = B.sp;
    try {
        if (!B.man) return void (await dlgSay("Tushla", L.shabbos, { emoji: "⚡" })); if (mine()) return void (await dlgSay(MAN.name, S.how === "night" ? NL.manAfter : pick(L.after), io)); let hi = S.met ? pick(S.met % 2 ? [NL.hint] : L.again) : L.hello[0]; S.met = (S.met || 0) + 1; saveSoon(); let asked = !!S.asked, dear = false;
        for (;;) {
            const rows = [[asked ? null : "what", L.what], [asked || S.saw ? "nice" : null, L.nice], ["no", L.no]].filter(r => r[0]), i = await choose(MAN.name, hi, rows.map(r => r[1]), io); if (i == null || i < 0 || B.sp !== sp || rows[i][0] === "no") return;
            if (rows[i][0] === "what") { asked = true; S.asked = 1; saveSoon(); hi = L.nothing; continue; }
            hi = L.broom(BROOM.price);
            for (;;) {
                const R = [["buy", L.buy(BROOM.price)], [dear ? null : "dear", L.dear], ["no", L.no]].filter(r => r[0]), j = await choose(MAN.name, hi, R.map(r => r[1]), io); if (j == null || j < 0 || B.sp !== sp || R[j][0] === "no") return; if (R[j][0] === "dear") { dear = true; hi = pick(L.why); continue; }
                if (!buyExtra("broom", ID, BROOM.price).ok) return void (await dlgSay(MAN.name, L.poor, io)); S.spent = (S.spent || 0) + BROOM.price; give("broom", sp, "Tushla Motors"); [392, 523, 659].forEach((f, k) => tone(f, 0.2, "triangle", 0.08, 0, k * 0.09)); if (B.cloth) B.cloth.geometry = cloth(true); if (B.eye) B.eye.visible = false; if (B.broom) B.broom.visible = false;
                for (const t of L.sold) await dlgSay(MAN.name, t, io); return;
            }
        }
    } finally { B.busy = false; }
}

// ── the crate ──
function text(from, emoji, msg) { try { ctx.phone.text({ from, emoji, msg, need: true, dur: 6 }); } catch (e) { /* no phone */ } }
export const velvel = { id: "luftcrate", label: () => (SWITCH.on && !mine() && !S.crate ? L.crate.row(CRATE.price) : null), async act(D) { await D.say("velvel", L.crate.hello[0]); const i = await D.choose(L.crate.hello[1], [L.crate.yes(CRATE.price), L.crate.no]); if (i !== 0) return; if (!buyExtra("crate", ID, CRATE.price).ok) { await D.say("velvel", L.crate.poor); return; } S.crate = 1; S.spent = (S.spent || 0) + CRATE.price; saveSoon(); emit("roadster:crate", {}); await D.say("velvel", L.crate.sold); setTimeout(() => text("BIG MOTTEL", "🔧", L.crate.text), 12000); } };
/** Big Mottel's tiles (features/carcare's body shop card): the crate; later, the nozzles. */
export function tiles(art) {
    if (!SWITCH.on || !S) return []; const open = f => () => { closeCard(true); setTimeout(() => f().catch(e => console.error("[roadster] build", e)), 60); return { ok: true }; };
    if (S.crate && !mine()) return [{ id: "lawnmower", icon: art("toolbox"), name: L.crate.tile, desc: L.crate.tileDesc, state: () => "look", act: open(build) }];
    if (mine() && S.hot) return [{ id: "plate", icon: art("toolbox"), name: NL.tile, price: NIGHT.plate, desc: NL.tileDesc, state: () => "buy", act: () => {}, buy: () => { const r = buyExtra("roadster", "plate", NIGHT.plate); if (r.ok) { S.hot = 0; S.spent = (S.spent || 0) + NIGHT.plate; saveSoon(); emit("roadster:night", { phase: "plate" }); open(async () => { await dlgSay(L.build.who, NL.plated, { emoji: L.build.emoji }); })(); } return r; } }];
    if (mine() && S.nuts && S.nuts.some(n => n)) return [{ id: "nozzles", icon: art("toolbox"), name: L.crate.nut, price: CRATE.tighten, desc: L.crate.nutDesc, state: () => "buy", act: () => {}, buy: () => { const r = buyExtra("roadster", "nozzles", CRATE.tighten); if (r.ok) open(async () => { await wrench(S.nuts.map((n, i) => (n ? i : -1)).filter(i => i >= 0)); })(); return r; } }]; return [];
}
export async function build() {
    if (mine() || !S.crate) return; const io = { emoji: L.build.emoji }, say = t => dlgSay(L.build.who, t, io);
    if (!S.tank) {
        for (const t of S.crate > 1 ? [L.build.open[0]] : L.build.open) await say(t); S.crate = 2; saveSoon(); const i = await choose(L.build.who, L.build.ask, [L.build.real(CRATE.tank.real), L.build.seltzer(CRATE.tank.seltzer), L.build.later], io); if (i !== 0 && i !== 1) return; const k = i === 0 ? "real" : "seltzer";
        if (!buyExtra("roadster", "tank_" + k, CRATE.tank[k]).ok) return void (await say(L.build.poor)); S.tank = k; S.spent = (S.spent || 0) + CRATE.tank[k]; saveSoon(); await say(i === 0 ? L.build.realYes : L.build.seltzerYes);
    }
    await say(L.build.go); const ok = await wrench([...Array(10).keys()]); if (!ok) return; const n = S.nuts.filter(x => !x).length; await say(L.build.done(n)); await say(L.build.left); give("crate", null, "Big Mottel's", kerb());
}
function kerb() { try { const p = ctx.foot.pos, k = ctx.town.curbSpot({ near: p, minD: 4, maxD: 60, len: 6, still: true, closest: true }); return k ? { x: k.x, z: k.z, h: k.h } : null; } catch (e) { return null; } }

// ── the wrench: one press a nozzle ──
export const WR = { on: false, i: 0, k: 0, list: [], done: null, res: "", hold: 0, auto: null };
css("roadster-wrench", `.lw { text-align: center; } .lw svg { width: min(250px, 58vw); max-height: 42vh; height: auto; display: block; margin: 0 auto 4px; } .lw-bar { position: relative; width: 100%; height: 26px; border-radius: 13px; background: #EADFCB; overflow: hidden; margin: 8px auto; max-width: 340px; box-shadow: inset 0 2px 4px rgba(43,27,46,.2); } .lw-bar i { position: absolute; top: 0; bottom: 0; background: #43C463; } .lw-bar u { position: absolute; top: 0; bottom: 0; right: 0; background: #FF8A7A; } .lw-bar b { position: absolute; top: -2px; bottom: -2px; width: 6px; margin-left: -3px; border-radius: 3px; background: #2B1B2E; } .lw-say { min-height: 24px; font-weight: 700; } @media (max-height: 480px) { .lw { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 2px 22px; } .lw-car { grid-row: 1 / 3; } .lw svg { width: auto; height: 46vh; margin: 0; } .lw-bar { align-self: end; margin: 0 auto; } .lw-say { align-self: start; } }`);
const SPOT = [[72, 66], [28, 66], [72, 138], [28, 138], [60, 195], [40, 195], [81, 24], [19, 24], [82, 182], [18, 182]];
const car = cur => `<svg viewBox="0 0 100 208"><g fill="#2b2f36" stroke="#2b1b2e" stroke-width="1.6"><rect x="8" y="34" width="11" height="30" rx="4"/><rect x="81" y="34" width="11" height="30" rx="4"/><rect x="7" y="142" width="12" height="32" rx="4"/><rect x="81" y="142" width="12" height="32" rx="4"/></g><path d="M35 6h30l17 15 6 26-3 32 1 44 4 24-3 32-9 17H22l-9-17-3-32 4-24 1-44-3-32 6-26z" fill="#fff" stroke="#2b1b2e" stroke-width="2.4" stroke-linejoin="round"/><path d="M35 12 29 52l21 8 21-8-6-40" fill="none" stroke="#cfd6da" stroke-width="2"/><path d="M24 70l26-9 26 9-5 15H29z" fill="#2c4252" stroke="#2b1b2e" stroke-width="1.6" stroke-linejoin="round"/><path d="M28 88h44v36H28z" fill="#2b2f36"/><rect x="32" y="92" width="16" height="28" rx="4" fill="#f1f0ec"/><rect x="52" y="92" width="16" height="28" rx="4" fill="#f1f0ec"/><path d="M34 126l6 60M66 126l-6 60" stroke="#cfd6da" stroke-width="2"/><path d="M22 199h56" stroke="#ff3b3b" stroke-width="3.4" stroke-linecap="round"/>${SPOT.map(([x, y], i) => { const n = S.nuts ? S.nuts[i] : null, c = i === cur ? "#FFC62B" : n === 0 ? "#43C463" : n === 1 ? "#FFB74D" : n === 2 ? "#FF6B5B" : "#D8CDB8"; return `<circle cx="${x}" cy="${y}" r="${i === cur ? 7.4 : 5.4}" fill="${c}" stroke="#2b1b2e" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="2" fill="#2b1b2e"/>`; }).join("")}</svg>`;
/** Tight 0 · loose 1 · stripped 2. */
export const judge = k => (k < WRENCH.from ? 1 : k <= WRENCH.to ? 0 : 2);
export function wrench(list) {
    if (WR.on || !list.length) return Promise.resolve(false); S.nuts = S.nuts || Array(10).fill(null); Object.assign(WR, { on: true, i: 0, k: 0, list, res: "", hold: 0.5 });
    return new Promise(res => {
        WR.done = res; const html = () => `<div class="lw"><div class="lw-car">${car(list[WR.i])}</div><div class="lw-bar"><i style="left:${WRENCH.from * 100}%;width:${(WRENCH.to - WRENCH.from) * 100}%"></i><u style="width:${(1 - WRENCH.to) * 100}%"></u><b style="left:0"></b></div><div class="lw-say">&nbsp;</div></div>`;
        WR.el = H.showScreen(html(), [{ label: L.build.stop, action: press }], { onBack: () => {}, cls: "icons" }); const go = { update(dt) { turn(dt); return WR.on; }, abort() { shut(false); } }; if (!(ctx.foot && ctx.foot.script && ctx.foot.script(go))) WR.auto = setInterval(() => turn(1 / 30), 33);
    });
}
function turn(dt) {
    if (!WR.on || !WR.el) return; if (WR.hold > 0) { WR.hold -= dt; if (WR.hold <= 0 && WR.res) next(); return; } WR.k = Math.min(1, WR.k + dt / (WRENCH.up * Math.pow(WRENCH.faster, WR.i))); if (Math.floor(WR.k * 14) !== WR.tick) { WR.tick = Math.floor(WR.k * 14); tone(300 + WR.k * 500, 0.03, "square", 0.025); } const b = WR.el.querySelector(".lw-bar b"); if (b) b.style.left = WR.k * 100 + "%"; if (WR.k >= 1) press();
}
function press() { if (!WR.on || WR.hold > 0) return; const n = judge(WR.k); S.nuts[WR.list[WR.i]] = n; saveSoon(); WR.res = ["tight", "loose", "stripped"][n]; const e = WR.el.querySelector(".lw-say"); if (e) e.textContent = pick(L.build[WR.res]); paint(); n === 0 ? tone(988, 0.12, "triangle", 0.09) : n === 1 ? tone(330, 0.16, "sawtooth", 0.05, 260) : tone(150, 0.25, "sawtooth", 0.08, 70); rumble(n ? 0.5 : 0.15, 0.4, 120, true); WR.hold = 0.55; }
function paint() { const c = WR.el && WR.el.querySelector(".lw-car"); if (c) c.innerHTML = car(WR.list[WR.i]); }
function next() { WR.res = ""; WR.k = 0; if (++WR.i >= WR.list.length) return shut(true); WR.hold = 0.12; const e = WR.el.querySelector(".lw-say"); if (e) e.innerHTML = "&nbsp;"; paint(); }
function shut(ok) { if (!WR.on) return; WR.on = false; if (WR.auto) clearInterval(WR.auto); WR.auto = null; WR.el = null; H.hideScreen(); emit("roadster:built", { ok }); const d = WR.done; WR.done = null; if (d) d(ok); }

export function initGet(save) {
    S = save; if (!ctx.foot || !ctx.foot.addSpot) return; const here = () => ctx.state === "footRun" && !B.sleep && B.obj && B.sp && !B.busy && !H.screenOpen();
    ctx.foot.addSpot({ r: 1.9, short: "TALK", pos: () => { if (!here()) return null; const p = B.man ? B.man.obj.position : local(B.sp, TARP.x + 3.1, TARP.z + 0.5, {}); return { x: p.x, z: p.z }; }, label: () => L.tarp.sweep, act: () => { sweep(); } });
    ctx.foot.addSpot({ r: 1.7, short: "LIFT", pos: () => { if (!here() || mine() || B.want) return null; const p = local(B.sp, TARP.x - 1.2, TARP.z + 1.75, {}); return { x: p.x, z: p.z }; }, label: () => L.tarp.lift, act: peek });
    try { if (ctx.underworld && ctx.underworld.velvelRow) ctx.underworld.velvelRow(velvel); } catch (e) { /* no Velvel */ }
}
/** The tarp is solid (model-local circles for the showroom's walls: dealers/ev.js). */
export const SOLID = [-1.7, -0.6, 0.5, 1.6].map(x => [TARP.x + x, TARP.z, 1.05]);
export const getDebug = { SOLID, B, WR, give, sweep, peek, build, wrench, press, place, kerb };
