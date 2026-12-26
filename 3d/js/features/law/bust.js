// features/law — the roadside pull-over ("copBust"): Lulu eases onto the
// shoulder, the cruiser slides in behind her with the lights going, the officer
// strolls up to her window and tells her EXACTLY why she's been stopped — then
// SHE picks how to play it (snack, $20, charm, Bubbe, tears, Shabbos, sass…).
// Outcomes keep the 2D odds on average: let off · booked · impounded (walk).
//
// Also "copStop": when Lulu is the one driving a cruiser, she pulls others over.
import * as THREE from "three";
import { ctx, registerState, setState, emit, wrapAngle, hooks } from "../../core/ctx.js";
import { updateDriving, addCoins } from "../../core/driving.js";
import { rumble } from "../../input.js";
import { DLG } from "../../core/dialog.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import * as X from "./sfx.js";
import * as UI from "./ui.js";
import { L, setRig, endChase, driveUnit, spatialSirens, pullDAt, travelDir } from "./cops.js";
import { WINDOW, COP_SCENES, BUST_TACTICS, COP_LINE_DUR, COP_STOP_SCENES } from "./data.js";
import { pick, rand, S } from "./rules.js";
import { runFlow, check, line, ask, person, walkTo, quietRoad, restoreRoad, V } from "./scene.js";
import { law, FORCE } from "./service.js";
import * as WIN from "./window.js";

const tmp = {}, tmpB = {};
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Matrix4();
export const cast = { cop: null, unit: null };   // shared with the arrest scene (same officer, same cruiser)

/** A place off the highway with roads of its own (features/airport) says where a pull-over stops instead of the
 *  highway's shoulder: hook "pullOverSpot" (car) → { h } — she brakes right where she is, facing h (along the road she's
 *  on), no easing over to d 7.9 — or null (not its business: law's own shoulder, pullDAt). */
export function pullOverSpot(car = ctx.car) {
    for (const fn of hooks.pullOverSpot || []) { try { const r = fn(car); if (r && Number.isFinite(r.h)) return r; } catch (e) { console.error("[law] pullOverSpot", e); } }
    // (well off the highway's asphalt with nobody's answer — a roadside place's lot, a dealership's, a lay-by: she stops
    //  right there; steering her back to the shoulder drove her across the grass)
    if (car && !(ctx.town && ctx.town.active) && Math.abs(car.d) > 10.5) return { h: car.h };
    return null;
}
function autoLulu(dt, d, stop) {
    const car = ctx.car, road = ctx.world.road, spot = pullOverSpot(car);
    let want;
    if (spot) want = spot.h;
    else { road.point(car.s + travelDir() * 12, d, tmp); want = Math.atan2(tmp.x - car.pos.x, tmp.z - car.pos.z); }
    const diff = wrapAngle(want - car.h);
    // (holding the brake at a standstill would REVERSE — ease off once she's stopped)
    const ctl = { steer: Math.max(-1, Math.min(1, -diff * 3)), throttle: 0, brake: stop ? (car.vF > 0.6 ? 0.9 : 0.25) : 0.35, handbrake: false, analog: true };
    if (spot && car.vF <= 0.6) ctl.brake = 0.25;               // (a spot: no rolling on to the shoulder — just stop here)
    else if (!stop && car.speed < 6) { ctl.brake = 0; ctl.throttle = car.speed < 4 ? 0.25 : 0; }
    updateDriving(dt, {}, false, ctl);
}
/** Where an officer stands to talk through Lulu's (left-side) window. */
export function windowSpot(out = _a) {
    const car = ctx.car, h = car.h;
    return out.set(car.pos.x + Math.cos(h) * 1.45 + Math.sin(h) * 0.15, 0, car.pos.z - Math.sin(h) * 1.45 + Math.cos(h) * 0.15);
}
export function copDoor(u, out = _b) {
    const c = u && u.car;
    // (the cruiser can be gone by now — recycled, a town swap: the officer walks up from just behind her car)
    if (!c) { const me = ctx.car, mh = me.h; return out.set(me.pos.x - Math.sin(mh) * 6 + Math.cos(mh) * 1.2, 0, me.pos.z - Math.cos(mh) * 6 - Math.sin(mh) * 1.2); }
    const h = c.h;
    return out.set(c.x + Math.cos(h) * 1.25 + Math.sin(h) * 0.3, 0, c.z - Math.sin(h) * 1.25 + Math.cos(h) * 0.3);
}
export function roadsideShot(dt, rate = 1.6) {
    const car = ctx.car, road = ctx.world.road, spot = pullOverSpot(car);
    if (spot) {     // (the same shot along the road she stopped on — not along the highway 190 m away)
        const fx = Math.sin(spot.h), fz = Math.cos(spot.h), rx = -fz, rz = fx;
        tmp.x = car.pos.x + fx * 10.5 - rx * 6.5; tmp.z = car.pos.z + fz * 10.5 - rz * 6.5;
        tmpB.x = car.pos.x - fx * 2.5 - rx * 0.4; tmpB.z = car.pos.z - fz * 2.5 - rz * 0.4;
    } else {
        const D = travelDir();
        road.point(car.s + D * 10.5, car.d - D * 6.5, tmp);
        road.point(car.s - D * 2.5, car.d - D * 0.4, tmpB);
    }
    ctx.cam.cinematic(_a.set(tmp.x, 2.3, tmp.z), _b.set(tmpB.x, 1.15, tmpB.z), dt, rate, 46);
}

/** Half the width of what she's driving, as drawn right now (a borrowed truck or bus is wider and far longer than her own car). */
function halfWidth(car) {
    const inv = _m.copy(car.obj.matrixWorld).invert(), box = new THREE.Box3(), one = new THREE.Box3();
    car.obj.traverseVisible(o => {
        if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        if (!o.geometry.boundingBox.isEmpty()) box.union(one.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv));
    });
    return box.isEmpty() ? 0.95 : Math.max(0.8, Math.min(1.6, box.max.x));
}
/** The two of them while he talks: from past her front wing, looking back at the cruiser's lights, so her face and his are both in
 *  the picture (from behind him it was the back of her head, and upright he was off the side of it). A narrow screen stands back.
 *  A borrowed car hides her behind its glass, and a truck's nose is where that lens would stand: then along its side, on him and the door. */
export function talkShot(dt, cop) {
    const car = ctx.car, h = car.h, sn = Math.sin(h), cs = Math.cos(h), tall = ctx.camera.aspect < 1;
    const cl = (cop.x - car.pos.x) * cs - (cop.z - car.pos.z) * sn;       // how far to her left he stands
    const open = !!(car.driver && car.driver.visible);
    if (st && !open && st.half == null) st.half = halfWidth(car);
    const L = open ? -0.35 : (st && st.half || 0.95) + 0.2, F = tall ? 4.5 : 3.7, mid = open ? cl * 0.5 + (tall ? 0.17 : 0.2) : cl - 0.3;
    _b.set(car.pos.x + cs * mid - sn * 0.1, tall ? 0.98 : 1.05, car.pos.z - sn * mid - cs * 0.1);
    const at = (l, f) => _a.set(car.pos.x + cs * l + sn * f, 1.72, car.pos.z - sn * l + cs * f);
    // (in a town she stops with her nose to a house, a tree, a parked van: the lens was pushed in through her windshield, on his buttons.
    //  Then from the first side that is free, looked for once: past his shoulder, from beside them, from behind her)
    if (st && !st.side) {
        let best = -1;
        for (const [l, f] of [[L, F], [2.4, F], [3.1, F * 0.55], [2.6, -F], [L, -F]]) {
            const D = at(l, f).distanceTo(_b), c = ctx.cam.clear ? ctx.cam.clear(_b, _a) : D, k = c >= D - 0.15 ? 1 : c / D;
            if (k > best + 0.05) { best = k; st.side = [l, f]; }
            if (best >= 1) break;
        }
    }
    const [l1, f1] = st && st.side || [L, F]; at(l1, f1);
    // (🪟 while she does it: their two faces and the hand between them)
    ctx.cam.cinematic(_a, _b, dt, 2.4, WIN.PLAY.on && open ? (tall ? 49 : 34) : 44);
}

function reasonText(reason, charges, fugitive) {
    if (fugitive) return "ESCAPE FROM CUSTODY";
    if (charges && charges.length) return charges.slice(0, 2).join(" + ");
    if (reason) return reason;
    if (S.wanted.length) return S.wanted.slice(0, 2).join(" + ");
    return "RECKLESS DRIVING";
}

let flow = null, st = null;
registerState("lawBust", {
    hud: false, touch: false, pausable: true, driving: true, skip: true,
    enter(data) {
        const u = data.unit;
        st = { u, data, t: 0, stop: false, walking: false, talking: false, done: false, phase: "pull" };
        cast.unit = u;
        quietRoad();
        UI.hideAll();
        UI.header(`🚨 PULLED OVER 🚨<small>${reasonText(data.reason, data.charges, data.fugitive)}</small>`);
        ctx.cam.blend(0.6);
        X.chirp();
        rumble(0.4, 0.6, 300, true);
        A.duckMusic(0.15);
        if (u && u.car) {
            u.mode = "pull"; u.siren = true; u.pullD = pullDAt(ctx.car.s); u.stopS = ctx.car.s - travelDir() * 7.2;
            if (!u.car.ai) { u.car.free = true; u.car.ai = (dt, c) => driveUnit(dt, c, u); }
        }
        flow = runFlow(f => script(f, data), release);
    },
    exit(next) {
        if (flow) flow.kill();
        flow = null;
        WIN.stop();
        UI.hideAll();
        A.duckMusic(0.32);
        if (next !== "lawArrest") {
            restoreRoad();
            if (cast.cop) { ctx.scene.remove(cast.cop.obj); cast.cop = null; }
            if (cast.unit && cast.unit.car && cast.unit.mode === "pull") { cast.unit.mode = "giveup"; cast.unit.siren = false; }
            cast.unit = null;
        }
        st = null;
    },
    update(dt, P) {
        if (!st) return;
        st.t += dt;
        const u = st.u, car = ctx.car;
        autoLulu(dt, pullDAt(car.s), st.t > 0.6);
        if (u && u.car) { u.stopS = car.s - travelDir() * 7.2; setRig(u.rig, true, ctx.time); }
        const cop = cast.cop;
        if (cop) {
            if (st.walking) { if (walkTo(cop, st.wx, st.wz, 2.2, dt)) st.walking = false; }
            else { cop.face(car.pos.x, car.pos.z, dt, 6); cop.update(dt, { talk: st.talking }); }
        }
        // (she watches him come, and looks at him while they talk)
        if (ctx.banter && ctx.banter.listen) ctx.banter.listen(dt, cop ? cop.obj.position : null, st.phase === "talk" && /^lulu/i.test(DLG.open ? DLG.name : ""));
        WIN.tick(dt, P);
        if (flow) flow.tick(dt, WIN.PLAY.on ? {} : P);
        X.sirenUpdate(dt, spatialSirens() ? 0 : 0.18, 0, "wail");
    },
    camera(dt) {
        if (st && st.phase === "talk" && cast.cop) {
            talkShot(dt, cast.cop.obj.position);
        } else roadsideShot(dt);
        return true;
    },
});

/** → "good" | "bad" | "kept" (no officer at her window: as always, "") */
async function moment(f, id, show = false, o = {}) {
    if (!cast.cop || !st) return "";
    st.talking = false;
    const p = WIN.start(id, cast.cop, { half: ctx.car.driver && ctx.car.driver.visible ? null : st.half || 0.95, show, flip: !!o.flip });
    await f.until(() => p.done, 14);
    const how = p.how; WIN.stop(); check(f);
    return how;
}
async function script(f, data) {
    const u = data.unit, car = ctx.car;
    // 1 — the cruiser eases up right behind her
    await f.until(() => st.t > 1.2 && car.speed < 0.8 && (!u || !u.car || u.car.speed < 0.6), 4.5);
    check(f);
    // 2 — he climbs out and strolls to her window
    if (u && u.car) {
        await ensureCop();
        check(f);
        const cop = person("copPerson");
        const door = copDoor(u);
        cop.obj.position.copy(door);
        cop.obj.rotation.y = car.h;
        ctx.scene.add(cop.obj);
        cast.cop = cop;
        const w = windowSpot();
        st.wx = w.x; st.wz = w.z; st.walking = true;
        await f.until(() => !st.walking, 6);
        check(f);
    }
    X.blip("cop");   // *tap tap* on the window
    st.phase = "talk";
    const rt = reasonText(data.reason, data.charges, data.fugitive);
    st.talking = true;
    const again = ctx.memory ? ctx.memory.recognize("cop") : "";      // features/memory: "Oh, it's YOU again." at 3+ arrests
    await line(f, "cop", `${again ? again + " " : ""}You're pulled over for: ${rt}.`, { auto: COP_LINE_DUR + 1.2 + (again ? 1 : 0) });
    // (features/buzz: a short scene of the stop's own — the breath test — before the outcome)
    for (const [who, text] of data.beat || []) { st.talking = who === "cop"; await line(f, who, text, { auto: COP_LINE_DUR + text.length / 55 }); }
    // 3 — the outcome (2D odds: 10% impound · ~22% let off · the rest booked)
    const forced = !!(data.charges && data.charges.length) || data.fugitive;
    let outcome, scene, tactic = null;
    // ☂️ (features/insure: "and your insurance card, please" — now and then; a ticket, the tow or a laminated lunch menu come of it)
    const paper = !forced && ctx.insure && ctx.insure.stop ? await ctx.insure.stop({ moment: (id, show, o) => moment(f, id, show, o), line: async (who, text) => { st.talking = who === "cop"; await line(f, who, text, { auto: COP_LINE_DUR + text.length / 55 }); st.talking = false; }, ask: (text, rows) => { st.talking = false; return ask(f, "lulu", text, rows); } }) : null;
    check(f);
    if (paper && paper.arrest) { st.keepCop = true; X.wompWomp(); law.arrest(paper.arrest, { fromBust: true }); return; }
    if (paper && paper.tow) {
        UI.header(""); UI.caption(paper.title, paper.sub); X.wompWomp(); rumble(0.6, 0.5, 300, true); emit("law:bust", { outcome: "walk", reason: rt, tactic: "insure" });
        await f.sleep(1.9, true); check(f); UI.caption("");
        ctx.cars.impounded(null, "tow"); restoreRoad(); endUnit();
        if (ctx.foot && ctx.foot.start) ctx.foot.start("copWalk"); else release();
        return;
    }
    if (!forced && (FORCE.bustOutcome ? FORCE.bustOutcome === "walk" : Math.random() < 0.10)) {
        outcome = "walk";
        scene = pick(COP_SCENES.filter(s => s.outcome === "walk"));
    } else if (forced) {
        outcome = "ticket";
        scene = pick(COP_SCENES.filter(s => s.outcome === "ticket"));
    } else {
        // features/underworld: sometimes this officer is open to a "donation" (pay → let off · an Internal Affairs
        // sting → booked for bribery · no thanks → the usual pull-over below). Off in ?test unless underworld is enabled.
        const deal = ctx.underworld && ctx.underworld.bustOffer ? ctx.underworld.bustOffer({ reason: rt }) : null;
        if (deal) {
            const say = async (who, text) => { st.talking = who === "cop"; await line(f, who, text, { auto: COP_LINE_DUR + text.length / 55, name: who === "cop" ? deal.name : undefined }); };
            for (const [who, text] of deal.pitch) await say(who, text);
            st.talking = false;
            const r = deal.answer(await ask(f, "lulu", deal.ask, deal.options));
            for (const [who, text] of r.lines) await say(who, text);
            st.talking = false;
            if (r.outcome !== "refuse") {
                await moment(f, "bribe", true);          // (the fund's envelope really changes hands)
                UI.header("");
                UI.caption(r.title, r.sub);
                if (r.outcome === "free") X.lost(); else X.wompWomp();
                rumble(r.outcome === "free" ? 0.2 : 0.6, 0.5, 300, true);
                emit("law:bust", { outcome: r.outcome === "free" ? "free" : "ticket", reason: rt, tactic: "kugelFund" });
                await f.sleep(1.9, true);
                check(f);
                UI.caption("");
                if (r.outcome === "free") { release(); return; }
                st.keepCop = true;
                law.arrest(r.charges, { fromBust: true });
                return;
            }
        }
        // SHE picks how to play it
        const pool = BUST_TACTICS.filter(t => t.id !== "honest").sort(() => Math.random() - 0.5).slice(0, 3);
        pool.push(BUST_TACTICS.find(t => t.id === "honest"));
        // (features/react: pull rank / say what she really thinks — decided by the officer's nature + the facts, no dice)
        if (ctx.react && ctx.react.on) for (const s of ctx.react.stances("trafficCop", { only: ["rank", "truth"] })) pool.splice(pool.length - 1, 0, { id: "react:" + s.id, label: `${s.icon} ${s.label}`, react: s.id });
        // (features/weave: a card in her bag with somebody else's name on it; its own odds, its own words)
        const card = ctx.weave && ctx.weave.card ? ctx.weave.card() : null; if (card) pool.splice(pool.length - 1, 0, card);
        st.talking = false;
        const i = await ask(f, "lulu", "How do you play this, Lulu?", pool.map(t => t.label));
        tactic = pool[i] || pool[0];
        if (tactic.react) {
            const r = ctx.react.stop(tactic.react);
            outcome = FORCE.bustOutcome || (r.ok ? "free" : "ticket");
            scene = { title: r.title, lines: r.lines };
        } else {
            // 🪟 she does it, while he writes (window.js): the right moment, the wrong one, or she keeps it to herself and comes clean
            const how = await moment(f, tactic.id);
            if (how === "kept") tactic = BUST_TACTICS.find(t => t.id === "honest");
            const odds = (paper && paper.mul || 1) * tactic.free * (how === "good" ? WINDOW.good : how === "bad" ? WINDOW.bad : 1);
            outcome = FORCE.bustOutcome || (Math.random() < odds ? "free" : "ticket");
            const match = COP_SCENES.filter(s => s.outcome === outcome && s.tactic === tactic.id);
            scene = tactic.scene ? tactic.scene(outcome) : pick(match.length ? match : COP_SCENES.filter(s => s.outcome === outcome));
        }
    }
    // (he already said why, and had her papers — data.beat: not from the top again)
    const AGAIN = data.beat && data.beat.length ? { "Know why I pulled you over?": "And do you know what ELSE you did?", "License and registration.": "Anything to say for yourself?" } : {};
    for (const [who, line0] of scene.lines) {
        const text = AGAIN[line0] || line0;
        st.talking = who === "cop";
        await line(f, who, text, { auto: COP_LINE_DUR + text.length / 55 });
    }
    st.talking = false;
    // 4 — the outcome lands, holds a beat
    const sub = outcome === "free" ? "Back on the road! 🚗" : outcome === "walk" ? "No car? She'll WALK to Bubbe's..." : `Booked for ${rt}!`;
    UI.header("");
    UI.caption(scene.title, sub);
    if (outcome === "free") X.lost(); else X.wompWomp();
    rumble(outcome === "free" ? 0.2 : 0.6, 0.5, 300, true);
    emit("law:bust", { outcome, reason: rt, tactic: tactic && tactic.id });
    await f.sleep(1.9, true);
    check(f);
    UI.caption("");
    // 5 — resolve
    if (data.fugitive) { st.keepCop = true; law.arrest(["ESCAPE FROM CUSTODY", "RESISTING ARREST"], { fromBust: true }); return; }
    if (outcome === "free") { release(); return; }
    if (outcome === "walk") {
        restoreRoad();
        endUnit();
        if (ctx.foot && ctx.foot.start) { ctx.foot.start("copWalk"); return; }
        H.toast("🚧 The tow truck's busy — drive it home, Lulu!", "pink");
        release();
        return;
    }
    const wasBribe = /BRIBE/.test(scene.title);
    let ch = data.charges && data.charges.length ? data.charges.slice()
        : wasBribe ? ["ATTEMPTED BRIBERY", rt === "RECKLESS DRIVING" ? "SPEEDING" : rt]
        : rt === "SPEEDING" || rt === "RECKLESS DRIVING" ? ["SPEEDING", "RECKLESS DRIVING"] : [rt, "RECKLESS DRIVING"];
    for (const c of data.extra || []) if (!ch.includes(c)) ch.push(c);
    st.keepCop = true;
    law.arrest(ch, { fromBust: true });
}

function endUnit() {
    const u = cast.unit;
    if (u && u.car) { u.mode = "giveup"; u.siren = false; u.t = 0; }
    cast.unit = null;
}
/** Let off: the officer heads back, Lulu pulls out with a breather. */
function release() {
    restoreRoad();
    endUnit();
    L.grace = 6;
    L.apbCool = Math.max(L.apbCool, 8);
    ctx.G.invT = Math.max(ctx.G.invT, 2.5);
    setState("playing");
    H.toast("🍀 Drive safe, Lulu!", "gold");
}

async function ensureCop() {
    const { ensureModels } = await import("../../models.js");
    try { await ensureModels(["copPerson"]); } catch (e) { /* falls back to Lulu's model */ }
}

// ── copStop: Lulu in a cruiser pulls someone over ────────────────────────
let sflow = null, ss = null;
export function pullOver() {
    if (ctx.state !== "playing") return false;
    const car = ctx.car;
    const D = travelDir();              // (somebody ahead of her, going her way: down the lap too)
    let best = null, bd = 1e9;
    // (a 🎉 party's shared car can't just stop — it's a pure function of the party clock — so features/party CLAIMS it:
    // it pulls over the same way on every friend's screen; a car she already claimed counts too)
    const shared = c => !!(c.data && ((c.data.party && ctx.party && ctx.party.canClaim && ctx.party.canClaim(c)) || (c.data.partyClaim && c.data.local)));
    for (const c of ctx.traffic.cars) {
        const sh = shared(c);
        if (c.hit || (c.immune && !sh) || (c.data && (c.data.law || (c.data.party && !sh) || (c.data.partyClaim && !sh))) || c.dir !== D) continue;
        const gap = (c.s - car.s) * D;
        if (gap > 4 && gap < 60 && gap < bd) { bd = gap; best = c; }
    }
    if (best && best.data && best.data.party && !ctx.party.claim(best, { L: Math.max(14, best.speed * best.speed / 18), how: "stop" })) best = null;
    if (!best) { UI.say("🚨 No one to bust!", ""); X.deny(); return false; }
    setState("lawStop", { target: best });
    return true;
}
/** She is the law: the car she stopped stands in FRONT of her — from behind her own, past her shoulder, on to it (the shot for when she is
 *  pulled over looks back at the cruiser behind her: whoever she talked to was never in the picture). */
function theirsShot(dt, c) {
    const car = ctx.car, h = car.h, dx = c ? c.x - car.pos.x : 0, dz = c ? c.z - car.pos.z : 0, L = Math.hypot(dx, dz), ok = L > 2 && L < 40, tall = ctx.camera.aspect < 1;
    const fx = ok ? dx / L : Math.sin(h), fz = ok ? dz / L : Math.cos(h), lx = fz, lz = -fx, side = tall ? 2.3 : 3.4, back = tall ? 8.8 : 7, on = ok ? Math.min(L, 12) * 0.7 : 5;
    ctx.cam.cinematic(_a.set(car.pos.x - fx * back + lx * side, 3.6, car.pos.z - fz * back + lz * side), _b.set(car.pos.x + fx * on, 1.0, car.pos.z + fz * on), dt, 2, 46);
}
registerState("lawStop", {
    hud: false, touch: false, pausable: true, driving: true, skip: true,
    enter(data) {
        const c = data.target;
        const r = Math.random();
        const outcome = r < 0.35 ? "bribe" : r < 0.70 ? "jail" : r < 0.90 ? "letgo" : "runs";
        const sc = pick(COP_STOP_SCENES.filter(s => s.outcome === outcome));
        ss = { c, sc, outcome, t: 0 };
        const D = c.dir;
        c.ai = (dt, car) => {        // the busted car drifts onto the shoulder and stops
            const pd = pullDAt(car.s);
            car.dTarget = pd;
            car.d += Math.sign(pd - car.d) * Math.min(Math.abs(pd - car.d), 2.2 * dt);
            if (!ss || ss.outcome !== "runs" || !ss.bolt) car.speed = Math.max(0, car.speed - 9 * dt);
            else car.speed = Math.min(40, car.speed + 14 * dt);
            car.s += D * car.speed * dt;
        };
        quietRoad();
        X.chirp();
        UI.header("🚨 YOU'RE THE LAW 🚨<small>Pulling them over…</small>");
        sflow = runFlow(f => stopScript(f), () => setState("playing"));
    },
    exit() { if (sflow) sflow.kill(); sflow = null; UI.hideAll(); restoreRoad(); if (ss && ss.c && ss.c.ai) ss.c.ai = null; ss = null; },
    update(dt, P) {
        if (!ss) return;
        ss.t += dt;
        const c = ss.c, car = ctx.car;
        const gap = (c.s - car.s) * travelDir();
        autoLulu(dt, pullDAt(car.s), gap < 9 || ss.t > 5);
        if (sflow) sflow.tick(dt, P);
    },
    camera(dt) { theirsShot(dt, ss && ss.c); return true; },
});
async function stopScript(f) {
    await f.until(() => ss.t > 1.4 && ss.c.speed < 0.5, 5);
    for (const [who, text] of ss.sc.lines) await line(f, who === "lulu" ? "lulu" : "driver", text, { auto: COP_LINE_DUR + text.length / 55 });
    UI.header("");
    if (ss.sc.reward > 0) { addCoins(ss.sc.reward, "copStop"); X.coins(); }
    if (ss.outcome === "runs") ss.bolt = true;
    UI.caption(ss.sc.title, ss.sc.reward > 0 ? `+${ss.sc.reward} 💰` : ss.outcome === "jail" ? "⭐ Justice served!" : ss.outcome === "runs" ? "💨 Gone!" : "");
    await f.sleep(1.8, true);
    check(f);
    UI.caption("");
    if (ss.c && ss.outcome === "jail") ctx.traffic.remove(ss.c);
    setState("playing");
}
