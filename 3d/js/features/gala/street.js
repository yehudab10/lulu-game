// features/gala/street.js — 📋 MRS. TISCHLER, WHO PLANS: she stands by the kitchen door of the Avenue M Ballroom (Midwood) with a clipboard
// and no sleep, and sells Lulu an evening about Lulu. She asks, one thing at a time, says what each one is worth in her opinion, adds it up.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import { dissolve } from "../../core/transition.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { wear } from "../broadway/onstage.js";
import { PLANNER, CAUSES, HALLS, FOODS, BANDS, ICES, L, ROOM } from "./data.js";
import * as R from "./rules.js";
import { S, live, holy, book, bookParty, enter, payBill } from "./index.js";
import { PL, GIFTS } from "./party-data.js";
import { owned, nameOf, fileOf } from "./life.js";
import { priceOf } from "./party.js";
import * as FR from "./friends.js";
import { NG } from "./night.js";

const pick = a => a[Math.floor(Math.random() * a.length)], fmt = n => Math.round(n).toLocaleString("en-US");
const W = { p: null, at: null, busy: false, said: 0, off: null };
const her = () => (ctx.foot && ctx.foot.active && ctx.state === "footRun" && ctx.foot.pos) || null;
/** By the kitchen: along the hall's front, a few steps from its own door. */
function place() { const T = ctx.town; if (!T || !T.active || T.id !== "midwood" || !T.spot) return null; const s = T.spot("simchaHall"); if (!s) return null; const nx = s.nx != null ? s.nx : 0, nz = s.nz != null ? s.nz : 1, ux = s.ux != null ? s.ux : -nz, uz = s.uz != null ? s.uz : nx; return { x: s.x - ux * 4.6 + nx * 0.4, z: s.z - uz * 4.6 + nz * 0.4, nx, nz }; }
function drop() { if (!W.p) return; if (W.off) W.off(); W.off = null; W.p.obj.removeFromParent(); if (W.board) { W.board.geometry.dispose(); W.board.material.dispose(); W.board = null; } W.p = null; W.at = null; }
function stand() {
    const at = live() && !holy() ? place() : null, me = her(), d = at && me ? Math.hypot(at.x - me.x, at.z - me.z) : 1e9; if (W.p && (!at || d > 75)) drop(); if (W.p || !at || d > 55) return; if (!models[PLANNER.key]) { ensureModels([PLANNER.key]).catch(() => null); return; }
    const p = W.p = spawnPerson(PLANNER.key, { colors: PLANNER.colors }); W.at = at; W.off = wear(p, PLANNER.wear); p.obj.position.set(at.x, 0.02, at.z); p.obj.rotation.y = Math.atan2(at.nx, at.nz);
    const b = W.board = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.02), new THREE.MeshLambertMaterial({ color: "#FFF3DC", emissive: "#5b5040" })); b.position.set(0, -0.52, 0.12); b.rotation.x = -0.6; (p.limbs.Arm_L || p.obj).add(b); p.obj.traverse(m => { if (m.isMesh) m.castShadow = false; }); ctx.scene.add(p.obj); W.said = 0;
}
const P = () => ({ emoji: PLANNER.emoji, color: PLANNER.color, person: W.p || undefined }), tell = t => say(L.who, t, P()), ask = (t, o) => choose(L.who, t, o, P());

/** One thing to choose: what there is, with the price on it, cheapest first; her opinion of it. → the row | null (not now) */
async function one(q, list) { const i = await ask(q, list.map(o => `${o.label} · ${fmt(o.n)}`).concat(["‹ Not today"])); if (i < 0 || i >= list.length) return null; await tell(list[i].say); return list[i]; }
export async function talk() {
    if (W.busy) return; W.busy = true;
    try {
        if (holy()) return void await tell(L.holy);
        // (a friend of her group has an evening on: that first; hers is still there underneath)
        const E = FR.evenings(); if (E.length) { const i = await ask(L.visit(E[0].name), E.slice(0, 3).map(o => L.visitRow(o.name)).concat(["Something about ME", "‹ Not today"])); if (i < 0 || i > Math.min(3, E.length)) return; if (i < Math.min(3, E.length)) { const o = FR.evenings().find(x => x.uid === E[i].uid); if (o) { FR.come(o); go(); } return; } }
        if (S.owed > 0) { const n = S.owed, i = await ask(L.owed(fmt(n)), L.owedOpts(fmt(n))); if (i === 1) { await new Promise(r => dissolve(r)); payBill(0, "sink"); S.owed = 0; await tell(L.sink); } else if (i === 0) { if (wallet.coins < n) return void await tell(L.broke); S.owed = 0; payBill(n, "paid"); } else return; }
        if (S.cur || S.party) { const i = await ask(L.ready, L.readyOpts); if (i === 0) go(); return; }
        const i = await ask(L.pitch[S.n ? 1 : 0], [L.pitchOpts[0], fileOf().party ? PL.rowAgain : PL.row, L.pitchOpts[1], L.pitchOpts[2]]); if (i === 1) return void await carTalk(); if (i !== 0 && i !== 2) return; if (i === 2) { await tell(L.cost); }
        // what it's for: three at a time
        let k = S.n * 3 % CAUSES.length, c = null; for (let t = 0; t < 4 && !c; t++) { const three = [0, 1, 2].map(j => CAUSES[(k + j) % CAUSES.length]), j = await ask(L.cause, three.map(x => x.name).concat([L.causeMore])); if (j < 0) return; if (j < 3) c = three[j]; else k += 3; } if (!c) return;
        for (let t = 0; t < 4; t++) {
            const hall = await one(L.hall, HALLS); if (!hall) return; const food = await one(L.food, FOODS); if (!food) return; const band = await one(L.band, BANDS); if (!band) return; const ice = await one(L.ice, ICES); if (!ice) return;
            const plan = { cause: c.id, hall: hall.id, food: food.id, band: band.id, ice: ice.id }, d = R.deposit(plan), j = await ask(L.sum(fmt(R.quote(plan)), fmt(d)), L.sumOpts(fmt(d))); if (j === 1) continue; if (j !== 0) return;
            if (!book(plan)) { await tell(L.broke); continue; } await tell(pick(L.go)); if (hall.id !== "side") await tell(L.van); go(); return;
        }
    } finally { W.busy = false; }
}
/** 🎂 Which car, the band, the present; half now. */
async function carTalk() {
    const O = owned(); let car = O[0]; if (O.length > 1) { for (let k = 0; ;) { const L4 = O.slice(k, k + 4), more = O.length > 4, i = await ask(PL.ask, L4.map(nameOf).concat(more ? ["Another one"] : [], ["‹ Not today"])); if (i < 0 || i >= L4.length + (more ? 1 : 0)) return; if (i < L4.length) { car = L4[i]; break; } k = k + 4 >= O.length ? 0 : k + 4; } } else await tell(PL.ask.replace(" Which one?", "")); await tell(PL.askOther(nameOf(car))); await tell(PL.guests);
    for (let t = 0; t < 4; t++) { const band = await one(L.band, BANDS); if (!band) return; const gift = await one(PL.gift, GIFTS); if (!gift) return; const p = { car, band: band.id, gift: gift.id }, n = priceOf(p), d = Math.round(n * 0.5), j = await ask(PL.sum(fmt(n), fmt(d)), L.sumOpts(fmt(d))); if (j === 1) continue; if (j !== 0) return; if (!bookParty(p)) { await tell(L.broke); continue; } await tell(PL.go); go(); return; }
}
function go() { const at = W.at; enter(at); }
const spot = { r: 2.0, first: true, short: "PLAN", pos: () => (live() && W.at && !W.busy && her() ? W.at : null), label: () => (S.cur || S.party ? L.back : L.label), act() { talk().catch(e => { console.error("[gala] planner", e); W.busy = false; }); return true; } };
export function street() {
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); let t = 0;
    hook("prerender", dt => {
        if ((t -= dt || 0.016) < 0) { t = 0.5; try { stand(); } catch (e) { console.error("[gala] street", e); } } if (!W.p) return; const me = her(), d = me ? Math.hypot(me.x - W.at.x, me.z - W.at.z) : 1e9; if (d < 11) W.p.face(me.x, me.z, dt || 0.016, 5); W.p.update(dt || 0.016, { talk: W.busy && ctx.dialogOpen, wave: !W.busy && d < 10 && d > 3.5 });
        if (!W.said && d < 8 && !W.busy && !ctx.dialogOpen && me) { W.said = 1; const s = pick(L.call); ctx.foot.say(W.p.obj, s, Math.max(3, s.length / 17)); } if (d < 22 && !W.warm && ctx.interiors[ROOM]) { W.warm = true; try { ctx.interiors[ROOM].warm(); } catch (e) { /* later */ } }
    });
    on("town:leave", drop);
    on("boot", pin); pin();
}
let pinned = false;
function pin() { if (pinned || !ctx.pins || !ctx.pins.add) return; pinned = true; ctx.pins.add({ id: "gala:planner", name: "Mrs. Tischler, who plans", icon: "🥂", cat: "town", town: "midwood", spot: "simchaHall", sub: "an evening about you" }); }
export { W as street_, NG };
