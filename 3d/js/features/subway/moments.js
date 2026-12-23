// features/subway/moments.js — 🎒 SMALL THINGS THAT HAPPEN ON A TRAIN (roadmap 87 step 4), when nobody special is on it: somebody who could
// use her seat, a paper left behind (the real front page, the real market), a forgotten bag for the lost and found, a hand in a full car.
// Seeded by the departure like the people (acts.js, which calls this): the same bag for friends in the car. What it costs her is small and
// she can stop it; nothing here pays (one small first for the first bag handed in).
import * as THREE from "three";
import { ctx, emit, pick } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { canvasPlane } from "../interiors/fx.js";
import { S, coins } from "./fare.js";
import { h01, part } from "./car.js";
import { on } from "./acts-props.js";
import { MSAY as T, BAGS } from "./moments-data.js";
import * as SFX from "../town/sfx.js";

/** tests: which moment (undefined = as seeded, null = none). */
export const DBGM = { m: undefined };
/** What happens on this train (nobody special being on it) → "seat" | "paper" | "bag" | "purse" | "owner" | null. */
export function momentOf(key, hour, holy) {
    if (DBGM.m !== undefined) return DBGM.m;
    if (S.bag && S.bag.rides >= 2) return "owner";              // (she's still carrying somebody's bag)
    const r = h01(key + "mom"), p = part(hour);
    if (r < 0.16) return "paper"; if (r < 0.24 && !S.bag && !holy) return "bag"; if (r < 0.38 && p !== "night") return "seat"; if (r < 0.46 && p === "rush" && !holy) return "purse";
    return null;
}
/** The market's biggest move today, as somebody on the train would say it → a line | "". */
export function marketLine() {
    try { const b = ctx.stocks && ctx.stocks.on ? ctx.stocks.board() : null; if (!b) return ""; const l = b.rows.filter(r => !r.dead).sort((x, y) => Math.abs(y.change) - Math.abs(x.change)), r = l[Math.floor(Math.random() * 2) % l.length]; if (!r) return ""; return pick(r.change >= 0 ? T.up : T.down).replace("{co}", r.short || r.t).replace("{n}", Math.max(0.1, Math.abs(r.change * 100)).toFixed(1)); } catch (e) { return ""; }
}
export const fame = () => { try { return ctx.adspend && ctx.adspend.fame ? ctx.adspend.fame() : 0; } catch (e) { return 0; } };

/** into acts.js › stage's own shape: { open(), busy, clear, build(), tick(dt) } */
export function moment(rt, d, W, { key, hour, holy, u }) {
    const m = W.moment = momentOf(key, hour, holy); if (!m) return W;
    const root = new THREE.Group(); rt.add(root); W.clear = m === "seat" || m === "purse" || m === "owner" ? [-2.95, 3.1] : [-1.4, 0]; let P = null, over = false, gone = 0;
    const L = rt.lulu.obj, say = (t, o = L, s = 2.8) => { if (!rt.disposed && t) rt.bubble(t, o, s); }, later = s => new Promise(r => rt.timers.push({ once: true, t: s, gate: false, fn: r }));
    const who = (id, key2, s, colors, extra = {}) => rt.person(id, key2, s, Object.assign({ faceLulu: false, role: "wait", colors }, extra));
    const LABEL = { paper: T.paper, bag: T.bag, seat: T.seat, purse: T.purse, owner: T.owner }, at = { paper: [1.1, -0.72], bag: [1.05, -0.8], seat: [0.4, -0.75], purse: [0.45, -0.7], owner: [0.3, -1.4] }[m];
    W.open = () => !over && !(d.win && d.win.out) && !W.busy && !d.leaving && !d.done && !(d.offer && d.offer()) && W.T > (m === "purse" ? 5 : 1.4) && (m !== "seat" || !d.up);
    W.build = () => {
        if (m === "paper") { const p = canvasPlane(rt.set, 0.42, 0.34, (g, w, h) => { g.fillStyle = "#F4F1E8"; g.fillRect(0, 0, w, h); g.fillStyle = "#111"; g.font = `800 ${h * 0.17}px serif`; g.textAlign = "center"; g.fillText("THE KVETCH", w / 2, h * 0.2); g.fillStyle = "#777"; g.fillRect(w * 0.08, h * 0.3, w * 0.4, h * 0.36); g.fillStyle = "#333"; for (let i = 0; i < 8; i++) g.fillRect(w * 0.54, h * (0.31 + i * 0.075), w * 0.38, h * 0.03); }, { px: 256, double: true }).mesh; p.position.set(1.14, 0.47, -0.72); p.rotation.set(-Math.PI / 2, 0, 0.35); root.add(p); W.prop = p; }
        if (m === "bag") { const b = BAGS[Math.floor(h01(key + "bag") * BAGS.length)]; W.bag = b; W.prop = on(rt, { obj: root }, null, K => { K.box(0.42, 0.3, 0.2, b.c, 1.12, 0.6, -0.8, 0.12); K.box(0.44, 0.05, 0.21, "#3E2723", 1.12, 0.66, -0.8, 0.12); for (const s of [-1, 1]) K.box(0.02, 0.1, 0.02, "#3E2723", 1.12 + s * 0.08, 0.79, -0.8, 0.12); K.box(0.18, 0.02, 0.02, "#3E2723", 1.12, 0.84, -0.8, 0.12); K.box(0.07, 0.06, 0.03, "#FFC107", 1.1, 0.65, -0.695, 0.12); }); }
        if (m === "seat") { P = who("lady", "npcWoman", { x: at[0], z: at[1], ry: 0.55 }, { Top: "#5C6BC0", Bottom: "#37474F", Hair: "#ECEFF1" }); on(rt, P.p, null, K => { K.cyl(0.24, 0.05, "#3949AB", 0, 1.69, 0, 14); K.cyl(0.15, 0.1, "#5C6BC0", 0, 1.75, 0, 12); }); on(rt, { obj: P.p.limbs.Arm_R ? P.p.obj : root }, null, K => { K.cyl(0.02, 0.85, "#6D4C41", -0.34, 0.43, 0.16, 7); K.box(0.12, 0.04, 0.04, "#6D4C41", -0.31, 0.86, 0.16); }); }
        if (m === "purse") { P = who("hand", "npcMan", { x: at[0], z: at[1], ry: 1.2 }, { Top: "#455A64", Bottom: "#263238", Hair: "#212121" }, { post: p => { const l = p.limbs.Arm_R; if (l && W.T > 4 && !over) { l.rotateX(-0.9 + Math.sin(W.T * 5) * 0.08); l.rotateZ(0.5); } } }); on(rt, P.p, null, K => { K.cyl(0.21, 0.1, "#37474F", 0, 1.71, 0, 12); K.box(0.24, 0.025, 0.15, "#263238", 0, 1.68, 0.19); }); }
        if (m === "owner") { P = who("owner", "npcMan", { x: at[0], z: at[1], ry: -0.55 }, { Top: "#8D6E63", Bottom: "#3E2723", Hair: "#BCAAA4" }); }
        W.head = P && P.p.obj;
        root.traverse(o => { if (o.isMesh) o.raycast = THREE.Object3D.prototype.raycast; });
        rt.hot({ id: "moment", x: at[0], z: at[1], r: 2.2, label: () => LABEL[m], enabled: () => W.open(), action: () => act() });
    };
    async function act() {
        W.busy = true; const o = P && P.p.obj;
        try { await DO[m](o); } finally { W.busy = false; d.focus = null; }
    }
    const DO = {
        async paper() {
            const holyNow = holy, opts = [T.readFront, holyNow ? null : T.readMarket, T.readCross].filter(Boolean), i = await rt.choose("The Kvetch", T.kvetch, opts.concat(T.leave), { emoji: "📰" }); if (rt.disposed) return;
            const k = opts[i]; if (!k) return; over = true; emit("subway:paper", { page: k });
            if (k === T.readFront) { let f = null; try { f = ctx.scandal && ctx.scandal.front ? ctx.scandal.front() : null; } catch (e) { f = null; } say(f && f.head ? `“${f.head}”` : pick(T.fronts), L, 4); await later(3.6); say(pick(T.frontAfter)); }
            else if (k === T.readMarket) { say(marketLine() || T.noMarket, L, 3.6); await later(3.4); say(pick(T.marketAfter)); }
            else { const [q, a] = pick(T.cross); say(q, L, 3); await later(3); say(a, L, 3); }
        },
        async bag() {
            let i = await rt.choose("Lulu", T.bagAsk, [T.bagTake, T.bagPeek, T.bagLeave], { emoji: "👜" }); if (rt.disposed) return;
            if (i === 1) { say(T.peek.replace("{what}", W.bag.what), L, 4); await later(3.4); if (rt.disposed) return; i = await rt.choose("Lulu", T.bagAsk2, [T.bagTake, T.bagLeave], { emoji: "👜" }); if (rt.disposed) return; if (i === 1) i = 2; }
            over = true; if (i !== 0) return;
            S.bag = { id: W.bag.id, rides: 0 }; saveSoon(); if (W.prop) W.prop.visible = false; SFX.thunk(0.4); say(pick(T.took)); emit("subway:bag", { id: W.bag.id, how: "took" });
        },
        async seat(o) {
            over = true; say(pick(T.offer)); if (W.stand) W.stand(); await later(0.8); if (rt.disposed) return;
            P.p.obj.position.set(d.seat.x, 0, d.seat.z); P.p.obj.rotation.y = d.seat.ry; P.pose = { sit: true }; P.collide = false; d.seat = Object.assign({}, d.seat, { z: d.seat.z - 1.7 });
            say(pick(T.seated), o, 3.2); emit("subway:seat", {}); try { if (ctx.react && ctx.react.did) ctx.react.did("subwaySeat", { kind: 1 }, [], "street"); } catch (e) { /* */ }
            await later(3.4); if (d.talker) say(pick(T.seatAside), d.talker);
        },
        async purse(o) { over = true; say(T.held); SFX.thunk(0.6); await later(1.5); say(pick(T.handSorry), o, 3.4); P.post = null; emit("subway:purse", { lost: 0 }); await later(3.2); if (d.talker) say(T.purseAside, d.talker); },
        async owner(o) {
            const b = BAGS.find(x => x.id === (S.bag && S.bag.id)) || BAGS[0], i = await rt.choose("Mr. Tzedreyter", T.ownerAsk.replace("{what}", b.what), [T.giveBack, T.whatBag], { emoji: "👜", person: P }); if (rt.disposed) return; over = true;
            if (i === 1) { S.bag = { id: b.id, rides: -3 }; saveSoon(); say(T.whatBagSay); await later(2); say(T.ownerSad, o, 3.4); emit("subway:bag", { id: b.id, how: "kept" }); try { if (ctx.react && ctx.react.did) ctx.react.did("subwayBagKept", { sneaky: 1 }, [], "street"); } catch (e) { /* */ } }
            else { S.bag = null; saveSoon(); say(T.hereYouGo); await later(1.8); say(T.ownerGlad, o, 3.4); emit("subway:bag", { id: b.id, how: "back" }); }
        },
    };
    W.tick = dt => {
        // (there's something to see: the lens leans to it as long as ✋ is up)
        W.T += dt; if (!W.busy) { const o = W.open() || (m === "purse" && W.T > 4 && !over); d.focus = o ? { x: at[0], z: at[1], k: P ? 0.9 : 0.55 } : null; }
        if (over || W.busy || ctx.dialogOpen) return;
        if (m === "seat" && !gone && W.T > 3) { gone = 1; say(pick(T.feet), W.head, 3); } if (m === "seat" && gone === 1 && u() > 0.72) { gone = 2; over = true; say(pick(T.ignored), d.talker || W.head, 3); }
        if (m === "owner" && !gone && W.T > 2.2) { gone = 1; say(T.ownerHi, W.head, 3); }
        if (m === "purse") { if (!gone && W.T > 5) { gone = 1; say(T.feels); } if (gone === 1 && W.T > 12) { over = true; const n = Math.min(20, Math.ceil(coins() * 0.03)); P.post = null; if (n > 0 && wallet.spend(n)) { H.toast(`−${n} 💰`, "red"); say(pick(T.robbed)); emit("subway:purse", { lost: n }); } } }
    };
    return W;
}
/** A new ride while she carries somebody's bag: a ride older. */
export function rideStarts() { if (S.bag) { S.bag.rides = (S.bag.rides || 0) + 1; saveSoon(); } }
/** Held "because of a train ahead of us" (the far end isn't up yet): the whole car starts talking. */
export function held(rt, d, dt) {
    const h = d.heldT = (d.heldT || 0) + dt, n = d.heldN || 0; if (h < 1.5 + n * 5 || ctx.dialogOpen || n >= T.heldLines.length) return; d.heldN = n + 1;
    if (!d.grille) { d.grille = new THREE.Object3D(); d.grille.position.set(0, 0.55, -1.5); rt.add(d.grille); } const r = d.riders && d.riders[n % Math.max(1, d.riders.length)]; rt.bubble(T.heldLines[n], n === 0 ? d.grille : (r && (r.p ? r.p.obj : r)) || rt.lulu.obj, 3.6);
}
