// features/shops/lift.js — 🤏 POCKET IT (ci/freedom, golden rule 14: "the world says no, not the game"). Every good on a
// shop's table / counter could only be BOUGHT; now she can take one. The world answers, not a rule:
//   • STAGED: the card closes, she turns to the table and reaches (friends see the reach — ctx.foot.pose 12, 0 messages),
//     the good is gone from its spot, she whistles; the keeper either looks up, points and shouts, or doesn't.
//   • the KEEPER is how alert he is (S.watch[place], LIFT.watch to start): the chance he sees it. Every lift — seen or not
//     — makes him more alert; the played days calm him down; the 🕶️ low-profile boost (the No-Questions Hoodie) helps.
//     Never a sure thing either way (LIFT.min … LIFT.max), so it is a risk every time, never a free source (golden rule 5).
//   • SEEN → he shouts for the cop on the beat: a cop on foot comes from down the street (ctx.foot.startChase with the
//     SHOPLIFTING charge — law's court, its own lines below); she has the good only if she gets away (caught = evidence,
//     back on the table). He knows her now: she OWES the shop the good's price — he won't sell to her until she pays it
//     (golden rule 13: he SAYS so, and "💸 Pay for it" is on his card), and her punch card there is torn up.
//   • NOT SEEN → hers at once; he notices once she's walked off ("…wasn't there a babka here?") — nobody knows it was her
//     (react: a deed with no witness is a secret).
//   • word: ctx.react.did("shoplift", { crooked }, witnesses) · stats shopsLifted / shopsLiftedSeen · event shops:lift
//     { place, id, seen } (+ shops:liftEnd { place, id, kept }).
// Hosts (counter.js, rooms.js) pass their keeper, how he says a line, the rack (to take the good off it) and the camera.
import { waitTurn, turnMult, dash } from "./liftplay.js";
import * as THREE from "three";
import { ctx, on, emit, hook, css } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { rumble } from "../../input.js";
import { sfx, tone } from "../interiors/fx.js";
import { giveItem } from "../garage/buy.js";
import { LIFT } from "./data.js";
import * as kit from "./kit.js";

const S = store("shopsLift", { watch: {}, day: "", owe: {}, n: 0, seen: 0 });
const pick = a => a[Math.floor(Math.random() * a.length)];
const fill = (t, gd, extra = {}) => String(t).replace(/\{name\}/g, gd ? gd.name : "").replace(/\{price\}/g, extra.price != null ? extra.price : gd ? gd.price : "");
const lines = (set, place) => (set[place] && set[place].length ? set[place] : set.any);

// ── how alert each keeper is ────────────────────────────────────────────
/** The played days calm every keeper down a little (once per new date). */
function calm() {
    const k = kit.dayKey();
    if (S.day === k) return;
    if (S.day) for (const p of Object.keys(S.watch)) S.watch[p] = Math.max(0, S.watch[p] - LIFT.calm);
    S.day = k; saveSoon();
}
on("animals:told", e => { if (e && e.what === "lift") { for (const p of Object.keys(S.watch)) S.watch[p] = (S.watch[p] || 0) + LIFT.seenAfter / 2; saveSoon(); } });      // (her parrot said it out loud, in front of somebody)
const lowkey = () => { try { return !!(ctx.perks && ctx.perks.has && ctx.perks.has("lowkey")); } catch (e) { return false; } };
/** The chance the keeper at `place` sees her take something now (0..1). */
export function chance(place) {
    calm();
    const base = LIFT.watch[place] != null ? LIFT.watch[place] : LIFT.watch.any;
    const w = base + (S.watch[place] || 0) - (lowkey() ? LIFT.lowkey : 0);
    return Math.max(LIFT.min, Math.min(LIFT.max, w));
}
/** What she owes `place` for a good he saw her take → { id, name, price } | null. */
export const owes = place => S.owe[place] || null;

// ── the keeper won't sell to her while she owes him (kit.buyGood asks) ──
kit.BLOCK.push(place => (S.owe[place] ? "owes" : ""));
/** His line when she owes him (the host's keeper says it). */
export const owesLine = place => { const o = S.owe[place]; return o ? fill(pick(lines(LIFT.owes, place)), o, { price: o.price }) : ""; };

/** Settle what she owes `place` (the till takes the price — through garage/buy.js like any buy). → true when paid. */
export function settle(place) {
    const o = S.owe[place];
    if (!o) return false;
    if (!(wallet.coins >= o.price) || !wallet.spend(o.price)) return false;
    delete S.owe[place];
    S.watch[place] = Math.max(0, (S.watch[place] || 0) - LIFT.seenAfter);
    saveSoon();
    kit.till();
    emit("shops:settle", { place, id: o.id, price: o.price });
    return true;
}

// ── the card's buttons (a host adds them to its openCard spec) ──────────
/** [{ id, label, visible, action }]: 🤏 Pocket it (the focused good, when there's one to take) + 💸 Pay for it (when she owes).
 *  host = { place, names, start(gd) (the host closes its card and calls lift()), say(text), refresh() } */
export function buttons(host) {
    return [
        { id: "settle", label: () => { const o = owes(host.place); return o ? fill(LIFT.pay, o, { price: o.price }) : ""; }, visible: () => !!owes(host.place),
            action: () => { const o = owes(host.place); if (!o) return; if (settle(host.place)) { if (host.say) host.say(pick(LIFT.settled)); if (host.refresh) host.refresh(); } else if (host.say) host.say(fill("{price} coins. You don't HAVE {price} coins. Go. Earn. Come back.", o, { price: o.price })); } },
        { id: "lift", label: LIFT.btn, cls: "sp-lift", visible: id => takeable(host.place, id, host.names), action: id => { const gd = kit.goodOf(id, host.names); if (gd && takeable(host.place, id, host.names)) host.start(gd); } },
    ];
}
/** Can this good be taken off the table now? (it's there: not sold out, not a thing she owns already, nothing running) */
export function takeable(place, id, names) {
    if (!id || RUN.on || RUN.pending) return false;
    if (!(ctx.state === "interior" || (ctx.state === "footRun" && ctx.foot && ctx.foot.active))) return false;
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || ctx.foot.chasing) return false;
    const gd = kit.goodOf(id, names);
    if (!gd) return false;
    const o = kit.offer(place, gd);
    if (o.sold) return false;
    if (gd.unlock && kit.goodOf && owned(gd)) return false;
    return true;
}
const owned = gd => { try { return !!(gd.kind === "item" && gd.unlock && kitOwns(gd.id)); } catch (e) { return false; } };
let kitOwns = () => false;
import("../garage/buy.js").then(m => { kitOwns = id => m.owns("item", id); }).catch(() => {});

// ── the lift itself ──────────────────────────────────────────────────────
const RUN = { on: null, pending: null, after: null, log: [], force: null };
/**
 * Take `gd` off `place`'s table, staged. host = { place, gd, keeper (a people.js person | null), say(text, sec) (his
 * bubble), her(text) (hers), rack (goods.js shelf | null), table {x, z} (where the good stands), camera(dt)? (keeps the
 * shot), copFrom?: {x, z} (where the cop on the beat comes from) } → false when it can't start.
 * opts.force: true | false (tests: he sees it / he doesn't).
 */
export function lift(host, opts = {}) {
    const { place, gd } = host;
    if (!gd || RUN.on || !ctx.foot || !ctx.foot.script) return false;
    const p = chance(place);
    const force = opts.force != null ? opts.force : RUN.force;          // (tests: RUN.force true / false)
    const seen = force != null ? !!force : Math.random() < p;
    const R = RUN.on = { host, place, gd, seen, t: 0, took: false, said: false, p };
    const slot = host.rack && host.rack.slots ? host.rack.slots.find(s => s.id === gd.id) : null;
    const ok = ctx.foot.script({
        update(dt, P, F) {
            R.t += dt;
            const T = host.table;
            if (F.lulu && T) F.lulu.face(T.x, T.z, dt, 7);
            if (F.lulu) F.lulu.update(dt, { walk: 0 });
            if (!R.reached && R.t > 0.12) { R.reached = true; if (F.lulu && F.lulu.act) F.lulu.act("reach", 0.55); ctx.foot.pose(12, { secs: 0.9 }); }
            if (!R.took && R.t > 0.42) {
                R.took = true;
                if (slot) { slot.pod.visible = false; slot.gone = true; }
                tone(1200, 0.05, "sine", 0.04); tone(1800, 0.04, "sine", 0.03, 0, 0.04);
            }
            if (!R.said && R.t > 0.7) { R.said = true; if (host.her) host.her(pick(LIFT.her)); }
            if (R.seen && R.t > 0.95 && !R.shout) {
                R.shout = true;
                const k = host.keeper;
                if (k && k.act) k.act("point");
                if (host.say) host.say(pick(lines(LIFT.seen, place)), 2.8, { own: true });      // (it answers what she just did: never rationed)
                sfx.deny && sfx.deny();
                rumble(0.5, 0.7, 260, true);
            }
            return R.t < (R.seen ? 1.7 : 1.15);
        },
        camera: liftCam(host),
        abort() { finish(R, true); },
    });
    if (!ok) { RUN.on = null; return false; }
    R.end = () => finish(R, false);
    return true;
}
/** The beat's shot: close and high on her side of the table, her + the table + the keeper in it — above the parked cars
 *  at the kerb (the card's own shot looks across them). Glides from wherever the camera is. */
function liftCam(host) {
    const cam = ctx.camera, pos = cam.position.clone(), look = new THREE.Vector3();
    cam.getWorldDirection(look).multiplyScalar(5).add(cam.position);
    const tgt = new THREE.Vector3(), aim = new THREE.Vector3();
    return dt => {
        const me = ctx.foot && ctx.foot.pos, T = host.table;
        if (!me || !T) return false;
        let nx = me.x - T.x, nz = me.z - T.z; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
        const kp = host.keeper && host.keeper.obj ? host.keeper.obj.position : null;
        const cx = kp ? (me.x + T.x + kp.x) / 3 : (me.x + T.x) / 2, cz = kp ? (me.z + T.z + kp.z) / 3 : (me.z + T.z) / 2;
        const portrait = cam.aspect < 1, back = portrait ? 5.6 : 4.2;
        tgt.set(cx + nx * back, portrait ? 3.6 : 2.7, cz + nz * back);
        aim.set(cx, portrait ? 1.3 : 1.05, cz);
        const k = 1 - Math.exp(-dt * 4);
        pos.lerp(tgt, k); look.lerp(aim, k);
        cam.position.copy(pos); cam.lookAt(look);
        const fov = portrait ? 62 : 50;
        cam.fov += (fov - cam.fov) * k; cam.updateProjectionMatrix();
        if (ctx.cam && ctx.cam.state) ctx.cam.state.pos.copy(cam.position);
        return true;
    };
}
// (the card's 🤏 button: a sly plum, not the shop's pink "buy me" — it isn't what the shop is offering)
css("shops-lift", `.shops-card [data-spbtn="lift"] { background: #4A2A4F !important; color: #fff !important; box-shadow: 0 3px 0 #2B1730 !important; }`);
/** The beat is over (or cut short): the world answers. */
function finish(R, aborted) {
    if (RUN.on !== R) return;
    RUN.on = null;
    const { place, gd, seen, host } = R;
    if (ctx.state === "footRun" && ctx.cam && ctx.cam.blend) ctx.cam.blend(0.8);      // (the table's shot glides back to her)
    const slot = host.rack && host.rack.slots ? host.rack.slots.find(s => s.id === gd.id) : null;
    S.n++;
    S.watch[place] = (S.watch[place] || 0) + (seen ? LIFT.seenAfter : LIFT.after);
    emit("stat", { id: "shopsLifted", n: 1 });
    emit("shops:lift", { place, id: gd.id, seen });
    RUN.log.push({ place, id: gd.id, seen, p: Math.round(R.p * 100) / 100 });
    try { if (ctx.react && ctx.react.did) ctx.react.did("shoplift", { crooked: 1 }, [], seen ? "trade" : ""); } catch (e) { /* no react */ }
    if (!seen) {
        give(place, gd);
        RUN.after = { place, gd, host, at: ctx.foot && ctx.foot.pos ? { x: ctx.foot.pos.x, z: ctx.foot.pos.z } : null, t: 0 };
        if (slot) setTimeout(() => { slot.pod.visible = true; slot.gone = false; }, 6000);       // (restocked from the back)
        saveSoon();
        return;
    }
    // seen: he knows her — she owes the shop; the punch card there is torn up; the cop on the beat runs after her
    S.seen++;
    S.owe[place] = { id: gd.id, name: gd.name, price: Math.max(1, Math.round(gd.price)) };
    try { kit.kitDebug.S.punch[place] = 0; } catch (e) { /* */ }
    saveSoon();
    emit("stat", { id: "shopsLiftedSeen", n: 1 });
    RUN.pending = { place, gd, slot, t: 0, chase: false };
    if (aborted) return;
    const me = ctx.foot && ctx.foot.pos;
    const from = host.copFrom || (me ? awayFrom(me, host.table) : null);
    let chase = false;
    if (from && ctx.foot && ctx.foot.startChase) chase = ctx.foot.startChase(from, { charges: [LIFT.charge] });
    RUN.pending.chase = chase;
    if (!chase && ctx.law && ctx.law.callIn) { try { ctx.law.callIn(LIFT.charge, { msg: `📞 ${host.who || "The shopkeeper"} called the police` }); } catch (e) { /* */ } }
}
/** A spot LIFT.copFrom m down the street from her, away from the table (where the cop on the beat was). */
function awayFrom(me, table) {
    let ux = 1, uz = 0;
    if (table) { const dx = me.x - table.x, dz = me.z - table.z, l = Math.hypot(dx, dz) || 1; ux = -dz / l; uz = dx / l; }
    return { x: me.x + ux * LIFT.copFrom, z: me.z + uz * LIFT.copFrom };
}
function give(place, gd) {
    if (gd.kind === "item") giveItem(gd.id);
    else kit.applyGood(place, gd);
}

// ── 🏠 inside a ROOM (the interiors engine: the pizza shop, the bakery — and any shop room that asks) ──────────
// No street to run down: seen, the one behind the counter comes round it and stands between her and the door — "💸 pay for
// it" (the price: it's hers after all, nothing owed), "↩️ put it back", or "🏃 run for it" (she owes the shop, and the cop on
// the beat is waiting outside the door: a foot chase with SHOPLIFTING as she comes out — the good is hers only if she gets
// away). Not seen: hers; he counts the counter a moment later. The same odds, debt and court charge as the street.
/**
 * opts = { place, gd, keeper: "server" (the room's person id), name (his name), slot (goods.js slot of the good) }
 * → Promise<"left" | "kept" | "paid" | "back" | "ran" | "">
 */
export async function liftInRoom(rt, opts) {
    const { place, gd } = opts;
    if (!rt || rt.disposed || !gd || RUN.on || RUN.pending) return "";
    const force = opts.force != null ? opts.force : RUN.force;
    const k = rt.byId && rt.byId[opts.keeper || "server"], kp = k && k.p, slot = opts.slot || null;
    const who = opts.name || (k && k.name) || "The man behind the counter";
    // 🤏 she waits till he looks away (liftplay.js), or she thinks better of it
    const G = await waitTurn(rt, k, slot);
    try {
    if (rt.disposed) return "";
    if (G.how !== "took") { RUN.log.push({ place, ev: "left" }); rt.bubble(pick(LIFT.play.left), rt.lulu.obj, 2.2); return "left"; }
    const p = Math.max(LIFT.min, Math.min(LIFT.max, chance(place) * turnMult(G.turns))), seen = G.saw || (force != null ? !!force : Math.random() < p);
    await rt.wait(0.25);
    if (slot) { slot.pod.visible = false; slot.gone = true; }
    tone(1200, 0.05, "sine", 0.04); tone(1800, 0.04, "sine", 0.03, 0, 0.04);
    rt.bubble(pick(LIFT.her), rt.lulu.obj, 1.4);
    await rt.wait(0.6);
    if (rt.disposed) return "";
    S.n++;
    S.watch[place] = (S.watch[place] || 0) + (seen ? LIFT.seenAfter : LIFT.after);
    emit("stat", { id: "shopsLifted", n: 1 });
    emit("shops:lift", { place, id: gd.id, seen, room: true });
    RUN.log.push({ place, id: gd.id, seen, p: Math.round(p * 100) / 100, room: true });
    try { if (ctx.react && ctx.react.did) ctx.react.did("shoplift", { crooked: 1 }, [], seen ? "trade" : ""); } catch (e) { /* no react */ }
    saveSoon();
    const back = () => { if (slot) { slot.pod.visible = true; slot.gone = false; } };
    if (!seen) {
        give(place, gd);
        rt.wait(2.6).then(() => { if (!rt.disposed && kp) rt.bubble(fill(pick(lines(LIFT.noticed, place)), gd), kp.obj, 3); });
        rt.wait(8).then(back);
        return "kept";
    }
    // seen: he points, shouts, and stands between her and the door
    if (kp && kp.act) kp.act("point");
    rt.bubble(pick(lines(LIFT.seen, place)), kp ? kp.obj : rt.lulu.obj, 2.6, { own: true });
    sfx.deny && sfx.deny();
    rumble(0.5, 0.7, 260, true);
    S.seen++; emit("stat", { id: "shopsLiftedSeen", n: 1 });
    try { kit.kitDebug.S.punch[place] = 0; } catch (e) { /* */ }
    const price = Math.max(1, Math.round(gd.price));
    await rt.wait(0.8);
    const i = await rt.choose(who, fill(LIFT.room.ask, gd, { price }), [fill(LIFT.room.pay, gd, { price }), LIFT.room.back, LIFT.room.run], { person: kp });
    if (rt.disposed) return "";
    if (i === 0 && rt.pay(price)) { give(place, gd); kit.till(); await rt.say(who, pick(LIFT.room.paid), { person: kp }); RUN.log.push({ place, ev: "paid" }); return "paid"; }
    if (i !== 2) { back(); await rt.say(who, pick(LIFT.room.putBack), { person: kp }); RUN.log.push({ place, ev: "back" }); return "back"; }
    // run for it: she owes the shop; the cop on the beat waits outside the door
    S.owe[place] = { id: gd.id, name: gd.name, price };
    saveSoon();
    RUN.pending = { place, gd, slot: null, t: 0, chase: false, room: true };
    RUN.outside = { charges: [LIFT.charge], t: 0 };
    rt.bubble(pick(LIFT.room.ran), kp ? kp.obj : rt.lulu.obj, 2.4, { own: true });
    RUN.log.push({ place, ev: "ran" });
    await dash(rt, G.F);
    if (!rt.disposed) rt.leave();
    return "ran";
    } finally { G.restore(); }
}
// (she ran out of a room: a beat after she's on the step, the cop is there — the same pattern as storefronts/refuge.js)
function outsideTick(dt) {
    const O = RUN.outside;
    if (!O) return;
    if (ctx.state !== "footRun") { if ((O.t += dt) > 30) RUN.outside = null; return; }
    if ((O.t += dt) < 0.9 || !ctx.foot || !ctx.foot.pos) return;
    const me = ctx.foot.pos, h = ctx.foot.debug && ctx.foot.debug.F ? ctx.foot.debug.F.h || 0 : 0;
    if (ctx.foot.startChase && ctx.foot.startChase({ x: me.x + Math.sin(h) * LIFT.copFrom * 0.6, z: me.z + Math.cos(h) * LIFT.copFrom * 0.6 }, { charges: O.charges })) { RUN.outside = null; if (RUN.pending) RUN.pending.chase = true; }
    else if (O.t > 6) RUN.outside = null;
}

// ── every frame: the beat's end, the chase's end, the keeper noticing later ──
hook("hud", dt => {
    outsideTick(dt);
    if (RUN.on && ctx.state === "footRun" && ctx.foot && ctx.foot.phase !== "script") RUN.on.end && RUN.on.end();
    const P = RUN.pending;
    if (P) {
        P.t += dt;
        const free = ctx.state === "footRun" && ctx.foot && ctx.foot.phase === "walk" && !ctx.foot.chasing && !(ctx.law && (ctx.law.chasing || ctx.law.arresting));
        if (P.room && !P.chase) { /* (still walking out of the room: the cop's not on her yet) */ if (P.t > 30) RUN.pending = null; }
        else if (ctx.state !== "footRun" && ctx.state !== "playing" && P.t > 0.5) {
            // caught (the arrest scene, the cell, court): the good was evidence — back on the table
            RUN.pending = null;
            if (P.slot) { P.slot.pod.visible = true; P.slot.gone = false; }
            emit("shops:liftEnd", { place: P.place, id: P.gd.id, kept: false });
        } else if (free && P.t > 1.2) {
            RUN.pending = null;
            give(P.place, P.gd);
            H.toast(fill(LIFT.gotAway, P.gd), "gold", { prio: 3, key: "shopsLift" });
            emit("shops:liftEnd", { place: P.place, id: P.gd.id, kept: true });
        }
    }
    const A = RUN.after;
    if (A) {
        A.t += dt;
        const me = ctx.foot && ctx.foot.pos;
        if (!me || ctx.state !== "footRun" || A.t > 40) { RUN.after = null; return; }
        if (A.at && Math.hypot(me.x - A.at.x, me.z - A.at.z) > 7 && A.t > 2.5) {
            RUN.after = null;
            try { if (A.host.say) A.host.say(fill(pick(lines(LIFT.noticed, A.place)), A.gd), 3.2); } catch (e) { /* he's gone */ }
        }
    }
});
on("title", () => { RUN.on = null; RUN.pending = null; RUN.after = null; RUN.outside = null; });

// ── SHOPLIFTING in court: law's charge tables get its lines (added once, like features/homes' BURGLARY) ──
const COURT = {
    dialogue: { key: "SHOPLIFTING", cop: ["Shoplifting, Bruck! Off a TABLE! With the shopkeeper RIGHT THERE!", "The shopkeeper gave a full statement. And a coupon.", "Pocket check. …Lady, your pockets have pockets."],
        lulu: ["I was going to PAY! …Eventually.", "It fell into my pocket! Gravity! Arrest GRAVITY!", "It was a free sample. In my heart."] },
    defense: { key: "SHOPLIFTING", arg: "my client was merely TESTING the merchandise for structural integrity, and intended to pay — in spirit." },
    court: { key: "SHOPLIFTING", prosecutor: ["Your honor, the defendant took a good off a table in full view of its owner and WHISTLED.", "Exhibit A: one pocket. Exhibit B: what was in it."],
        judge: ["Shoplifting. Off a TABLE. *sighs* Proceed.", "The court once took a mint from a hotel lobby. The court PAID for it later. Proceed."] },
};
on("boot", () => {
    import("../law/data.js").then(L => {
        // (first match wins: right under heist's BANK HEIST — above the RESISTING / EVADING lines a foot arrest carries along)
        const add = (list, rec) => { if (!Array.isArray(list) || list.some(d => d.key === rec.key)) return; const i = list.findIndex(d => d.key === "BANK HEIST"); list.splice(i + 1, 0, rec); };
        add(L.CHARGE_DIALOGUE, COURT.dialogue); add(L.CHARGE_DEFENSE, COURT.defense); add(L.CHARGE_COURT, COURT.court);
        if (L.CHARGE_WEIGHT && L.CHARGE_WEIGHT[LIFT.charge] == null) L.CHARGE_WEIGHT[LIFT.charge] = 1;
    }).catch(() => { /* no law feature */ });
});

export const liftDebug = { S, RUN, chance, owes, settle, lift, liftInRoom, takeable, calm };
