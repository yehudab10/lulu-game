// ─────────────────────────────────────────────────────────────────────────
//  features/roll — 🤸 A ROLL WORTH PRESSING (ci/roll2; the owner: "Rolling still doesn't seem to have a great use case
//  most of the time"). The roll itself is features/moves/foot.js (one button: roll · slide · vault); this feature gives
//  it uses in ORDINARY minutes on foot and makes them visible:
//
//   • THE BUTTON TELLS HER — when a roll would do something right now, the roll button lights up with one word
//     (DODGE · TUMBLE · HIDE), like ✋ names what it will do: the touch 🤸 button's label + a glow; on a pad /
//     keys a small chip "□ DODGE" above the ✋ prompt. Nothing in reach → a plain ROLL, no chip. No pop-ups.
//   • 🚗 DODGE a car — a car about to clip her (today = a lost heart): a roll in the last moment = a NEAR MISS, no heart
//     lost, a style callout (the roll's i-frames + a short shield while that car is still on her).
//   • 🙅‍♀️ DODGE a cop's grab — the lunge (features/foot/lunge.js) already does it; the button now says so.
//   • 🛬 TUMBLE — coming down hard (off a car roof, a porch, a wall) is a STUMBLE now (her speed drops, a longer crouch)
//     unless she rolls out of it (pressed in the air or just after touchdown): no stumble, she keeps her speed.
//   • 🌳 HIDE — a cop on her tail, well back, and cover beside her (a tree, a wall, a house, a parked car): roll in behind
//     it (stick idle: aimed for her) and he loses her — he walks to where he last saw her, looks round, gives up in ~2.6 s
//     (foot's chase asks ctx.roll.hidden every frame); she moves off, he walks right up, or the cover's no longer
//     between them → spotted, the chase is back on.
//   • ⚡ THE CHAIN — a roll → her run is a little faster for a moment (foot's FAST list, so with ☕ coffee it still never
//     passes the 1.25× cap); a breath between moves (TUNE.cool) so rolling / sliding is never faster than running.
//
//  Every use + number is DATA in ./data.js (USES, TUNE). moves/foot.js calls ctx.roll.begin / step / finish around each
//  move. Service: ctx.roll { use (the id lit now | null), word, begin, step, finish, debug }. Event: roll:use { id }.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { input, glyph } from "../../input.js";
import { USES, TUNE } from "./data.js";
import { JUMP, LOW } from "../foot/jump.js";

const LULU_R = 0.32;
const R = {
    use: null, word: "", shown: null,
    threat: null,              // the car that would clip her now (DODGE lit)
    dodge: null,               // { car, hit } — a move started with that car on its way
    landV: 0, landSpeed: 0, armed: false, stumbleT: 0, tumbling: false,
    chainT: 0, coolT: 0,
    aim: null,                 // { dx, dz } — someone else's pick of where an idle-stick roll goes (underworld: away from a pickpocket's reach)
    cover: null,               // the cover a HIDE roll would use now: { x, z, r, px, pz } (px/pz: the spot behind it)
    hiding: null,              // a HIDE roll under way: { c, seenX, seenZ }
    hide: null,                // hidden: { c, x, z, seenX, seenZ, t }
    n: {},                     // uses that paid off, by id (this session; tests read it)
    stumbles: 0,
};
const footF = () => (ctx.foot && ctx.foot.active && ctx.foot.debug && ctx.foot.debug.F) || null;
const movesOn = () => !!(ctx.moves && ctx.moves.on);

// ── the detectors (USES[].test) ────────────────────────────────────────
/** Where a traffic car is going: speed + unit direction (a car knocked loose slides on its own velocity). */
function carVel(c, out) {
    let vx, vz;
    if (c.hit) { vx = c.vx || 0; vz = c.vz || 0; }
    else { const sp = c.speed || 0; vx = Math.sin(c.h) * sp; vz = Math.cos(c.h) * sp; }
    const sp = Math.hypot(vx, vz);
    out.sp = sp; out.ux = sp > 1e-3 ? vx / sp : 0; out.uz = sp > 1e-3 ? vz / sp : 0;
    return out;
}
const _cv = { sp: 0, ux: 0, uz: 0 };
/** Is she inside this car's path / footprint? → { lon, lat, half, hw } in the car's frame (lon > 0 = ahead of its middle). */
const _rel = { lon: 0, lat: 0, half: 0, hw: 0 };
function rel(c, x, z) {
    carVel(c, _cv);
    const ox = x - c.x, oz = z - c.z;
    _rel.lon = ox * _cv.ux + oz * _cv.uz;
    _rel.lat = Math.abs(-ox * _cv.uz + oz * _cv.ux);
    _rel.half = ((c.spec && c.spec.len) || 4.4) / 2;
    _rel.hw = (c.spec && (c.spec.halfW || c.spec.r)) || 1;
    return _rel;
}
/** The car that will clip her within TUNE.car.warn s if nobody moves (or null). */
function carThreat(F) {
    const T = ctx.traffic;
    if (!T || !T.cars || F.y > 0.5) return null;
    const C = TUNE.car, r2 = C.range * C.range;
    let best = null, bt = C.warn;
    for (const c of T.cars) {
        const dx = c.x - F.pos.x, dz = c.z - F.pos.z;
        if (dx * dx + dz * dz > r2 || !c.spec) continue;
        const q = rel(c, F.pos.x, F.pos.z);
        if (_cv.sp < C.minV) continue;
        if (q.lon < -q.half || q.lat > q.hw + LULU_R + C.pad) continue;
        const t = (q.lon - q.half - LULU_R) / _cv.sp;
        if (t < bt) { bt = t; best = c; }
    }
    return best;
}
/** Coming down faster than a stumble (or just landed in one, still in time to roll out of it). */
function hardLanding(F) {
    if (R.stumbleT > 0) return true;
    if (!F.air || !(F.vy < 0)) return false;
    const h = Math.max(0, (F.y || 0) - (F.ground || 0));
    return Math.sqrt(F.vy * F.vy + 2 * JUMP.fallG * h) > TUNE.stumble.v;
}
/** Solid cover she could roll in behind, hidden from (ox, oz): a tree, a wall, a house, a parked car. → the best one in a
 *  roll's reach ({ x, z, r, px, pz } — px/pz the spot right behind it), or null. (Benches, rails, posts: too low / thin.) */
const _cov = { x: 0, z: 0, r: 0, px: 0, pz: 0 };
function findCover(F, ox, oz) {
    const H = TUNE.hide, p = F.pos;
    let best = null, bd = H.reach;
    const consider = (x, z, r) => {
        const ex = x - p.x, ez = z - p.z;
        if (ex * ex + ez * ez > (H.reach + r + 1) * (H.reach + r + 1)) return;
        let nx = x - ox, nz = z - oz;
        const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
        const px = x + nx * (r + H.behind), pz = z + nz * (r + H.behind);
        const d = Math.hypot(px - p.x, pz - p.z);
        if (d < bd) { bd = d; best = _cov; _cov.x = x; _cov.z = z; _cov.r = r; _cov.px = px; _cov.pz = pz; }
    };
    for (const ch of ctx.world.activeChunks()) {
        if (Math.abs(ch.s0 + 100 - F.s) > 220) continue;
        for (const c of ch.colliders) {
            if (c.off || c.r < H.minR || (LOW[c.kind] && c.kind !== "car")) continue;
            if (Math.abs(c.x - p.x) > H.reach + c.r + 1 || Math.abs(c.z - p.z) > H.reach + c.r + 1) continue;
            consider(c.x, c.z, c.r);
        }
    }
    for (const pc of F.parked || []) if (pc && pc.x != null) consider(pc.x, pc.z, (pc.r || 1) + 0.6);
    return best;
}
/** Does the cover (x, z, r) stand between (ax, az) and (bx, bz)? */
function blocks(c, ax, az, bx, bz) {
    const vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz || 1;
    const k = Math.max(0, Math.min(1, ((c.x - ax) * vx + (c.z - az) * vz) / l2));
    return Math.hypot(ax + vx * k - c.x, az + vz * k - c.z) < c.r + TUNE.hide.edge;
}
const chaser = F => (F.chase && !F.chase.giveUp && F.chase.p) ? F.chase : null;
const DETECT = {
    copLunge: F => !!(F.chase && !F.chase.giveUp && (F.chase.lg === 1 || F.chase.lg === 2)),
    carThreat: F => !!(R.threat = carThreat(F)),
    thiefReach: () => !!R.aim,
    hardLanding,
    cover: F => {
        const ch = chaser(F);
        R.cover = null;
        if (!ch || ch.lg || R.hide || !(ch.dist >= TUNE.hide.copMin)) return false;
        const o = ch.p.obj.position;
        return !!(R.cover = findCover(F, o.x, o.z));
    },
};

// ── the button's label ─────────────────────────────────────────────────
let cue = null, tRollSmall = null, tRoll = null;
function ui() {
    if (cue) return;
    const st = document.createElement("style");
    st.textContent = `
#rollCue { position: absolute; left: 50%; transform: translateX(-50%); bottom: calc(max(14px, env(safe-area-inset-bottom)) + 92px);
  background: rgba(0, 151, 167, 0.92); color: #fff; border-radius: 999px; padding: 6px 16px; font-weight: 800; font-size: 17px;
  letter-spacing: .06em; white-space: nowrap; pointer-events: none; box-shadow: 0 0 0 3px rgba(255,255,255,.55), 0 4px 14px rgba(0,0,0,.35); z-index: 5; }
#rollCue .glyph { background: #fff; color: #00616b; margin-right: 6px; }
#rollCue.hidden { display: none; }
body.touch #rollCue { display: none; }
body.tv #rollCue { font-size: 22px; padding: 8px 22px; }
#tRoll.lit { background: radial-gradient(circle at 40% 30%, #FFF59D, #FFB300 70%); color: #2b1b2e; box-shadow: 0 0 0 4px rgba(255,255,255,.8), 0 0 22px rgba(255,193,7,.9); }
#tRoll.lit small { font-weight: 900; }`;
    document.head.appendChild(st);
    cue = document.createElement("div");
    cue.id = "rollCue"; cue.className = "hidden";
    (document.getElementById("hud") || document.body).appendChild(cue);
    tRoll = document.getElementById("tRoll");
    tRollSmall = tRoll && tRoll.querySelector("small");
}
function show(use) {
    const key = use ? use.id + input.device + input.padKind : "";
    if (key === R.shown) return;
    R.shown = key;
    ui();
    if (tRoll) tRoll.classList.toggle("lit", !!use);
    if (tRollSmall) tRollSmall.textContent = use ? use.word : "ROLL";
    if (use) cue.innerHTML = `${glyph("footMove")}${use.icon} ${use.word}`;
    cue.classList.toggle("hidden", !use);
}

hook("hud", dt => {
    if (R.chainT > 0) R.chainT -= dt;
    if (R.stumbleT > 0) R.stumbleT -= dt;
    const F = ctx.state === "footRun" && !ctx.paused ? footF() : null;
    let use = null;
    R.threat = null;
    if (R.dodge && F && F.phase !== "script") { R.dodge.t += dt; track(F); }
    if (F && movesOn() && (F.phase === "walk") && !ctx.dialogOpen) {
        for (const u of USES) { const fn = DETECT[u.test]; if (fn && fn(F)) { use = u; break; } }
    }
    R.use = use ? use.id : null; R.word = use ? use.word : "";
    show(use);
});
on("state", ({ to }) => { if (to !== "footRun") { R.hide = null; R.hiding = null; R.dodge = null; R.armed = false; R.stumbleT = 0; R.chainT = 0; show(null); } });

// ── 🛬 a hard landing: a STUMBLE, unless a roll is on its way ──────────
on("foot:land", () => {
    const F = footF();
    if (!F || !movesOn() || !(R.landV > TUNE.stumble.v) || F.ground > 0.3) return;    // (landing ON something: foot's own stick)
    R.landSpeed = Math.hypot(F.vel.x, F.vel.z);
    if (ctx.moves.footPending && ctx.moves.footPending()) { R.armed = true; return; }   // pressed in the air: it rolls out
    F.vel.x *= TUNE.stumble.keep; F.vel.z *= TUNE.stumble.keep;
    F.landT = Math.max(F.landT || 0, TUNE.stumble.t); F.landHard = true;
    R.stumbleT = TUNE.stumble.late; R.stumbles++;
});

// ── moves/foot.js calls these around every move ────────────────────────
/** A move starts (kind: roll | slide | vault). → { v } to raise its speed, or null. */
function begin(kind, F, idle) {
    let out = null;
    R.tumbling = false;
    if ((R.armed || R.stumbleT > 0) && kind !== "vault") {
        R.tumbling = true; R.armed = false; R.stumbleT = 0;
        F.landT = 0;
        out = { v: Math.max(R.landSpeed, 0) };
    }
    const car = R.threat || carThreat(F);
    R.dodge = car ? { car, t: 0, ok: false } : null;
    // 🌳 HIDE: rolling in behind cover with the cop well back (the stick left alone: straight to the spot behind it)
    R.hiding = null;
    const ch = kind !== "vault" && !car ? chaser(F) : null;
    if (ch && !R.hide && !ch.lg && ch.dist >= TUNE.hide.copMin) {
        const o = ch.p.obj.position, c = R.cover || findCover(F, o.x, o.z);
        if (c) {
            const bx = F.pos.x - o.x, bz = F.pos.z - o.z, bl = Math.hypot(bx, bz) || 1;
            R.hiding = { c: { x: c.x, z: c.z, r: c.r }, seenX: F.pos.x - bx / bl * TUNE.hide.seenBack, seenZ: F.pos.z - bz / bl * TUNE.hide.seenBack };
            if (idle) {
                let tx = c.px, tz = c.pz;
                // (straight through the trunk? round its side instead — the side she's already on)
                if (blocks({ x: c.x, z: c.z, r: c.r - TUNE.hide.edge + 0.3 }, F.pos.x, F.pos.z, tx, tz)) {
                    let nx = c.x - o.x, nz = c.z - o.z; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
                    const sd = (F.pos.x - c.x) * -nz + (F.pos.z - c.z) * nx >= 0 ? 1 : -1;
                    tx = c.x - nz * sd * (c.r + 0.4); tz = c.z + nx * sd * (c.r + 0.4);
                }
                const dx = tx - F.pos.x, dz = tz - F.pos.z, l = Math.hypot(dx, dz);
                if (l > 0.3) out = Object.assign(out || {}, { dx: dx / l, dz: dz / l, len: l });     // (she stops right there)
            }
        }
    }
    // the stick left alone: a DODGE goes sideways, out of the car's path (to the side of it she's already on)
    if (car && idle) {
        carVel(car, _cv);
        const side = (-(F.pos.x - car.x) * _cv.uz + (F.pos.z - car.z) * _cv.ux) >= 0 ? 1 : -1;
        out = Object.assign(out || {}, { dx: -_cv.uz * side, dz: _cv.ux * side });
    }
    // 🫳 a pickpocket's reach (ci/thieves): the stick left alone rolls her AWAY from his hand
    if (R.aim && idle && !(out && out.dx != null)) out = Object.assign(out || {}, { dx: R.aim.dx, dz: R.aim.dz });
    return out;
}
/** The car she rolled from: has it gone by (its middle past her, close beside her) without knocking her down? */
function track(F) {
    const d = R.dodge;
    if (!d || d.ok) return;
    if (!ctx.traffic.cars.includes(d.car) || F.phase === "knock" || d.t > 2.5) { R.dodge = null; return; }
    const q = rel(d.car, F.pos.x, F.pos.z);
    if (q.lon < -0.3 && q.lat < q.hw + TUNE.car.by) {
        d.ok = true;
        if (F.phase !== "script") { R.dodge = null; nearMiss(); }    // (gone by after the roll: its own callout)
    }
}
/** Each frame of a move. */
function step(dt, F) { track(F); }
function nearMiss() {
    const u = paid("carDodge"), mv = ctx.moves;
    if (mv && mv.save && mv.save.q) mv.save.q.carDodge = (mv.save.q.carDodge || 0) + 1;
    if (mv && mv.addMove) mv.addMove("roll", u.pts, u.call, { foot: true, color: "gold" });
}
function paid(id) {
    R.n[id] = (R.n[id] || 0) + 1;
    emit("roll:use", { id });
    return USES.find(u => u.id === id);
}
/** The move ends. → { id, name, pts, color } for the style callout, or null (moves' own). */
function finish(kind, F) {
    let out = null;
    const d = R.dodge;
    if (d) {
        const q = ctx.traffic.cars.includes(d.car) ? rel(d.car, F.pos.x, F.pos.z) : null;
        // still on her (a slow van) or still on its way (she rolled a beat early): the shield holds until it's past
        if (q && q.lon > -q.half - 0.6 && q.lat < q.hw + LULU_R + 0.3) {
            carVel(d.car, _cv);
            const left = Math.max(0, (q.lon + q.half + 0.6) / Math.max(_cv.sp, 1));
            if (left < TUNE.car.hold + 0.6) { const G = ctx.G; G.invT = Math.max(G.invT || 0, Math.min(TUNE.car.hold + 0.6, left + 0.15)); G.invSoft = true; }
        }
        // gone by during the move: the move's own callout is the NEAR MISS (moves counts save.q.carDodge); else it's pending
        if (d.ok) { R.dodge = null; const u = paid("carDodge"); out = { id: "carDodge", name: u.call, pts: u.pts, color: "gold" }; }
    }
    // 🌳 she came out of it behind the cover, the cop on the other side: he's lost her
    const hg = R.hiding;
    R.hiding = null;
    const ch = hg ? chaser(F) : null;
    if (ch) {
        const c = hg.c, o = ch.p.obj.position;
        const edge = Math.hypot(F.pos.x - c.x, F.pos.z - c.z) - c.r;
        if (edge < TUNE.hide.close && blocks(c, o.x, o.z, F.pos.x, F.pos.z)) {
            R.hide = { ch, c, x: F.pos.x, z: F.pos.z, seenX: hg.seenX, seenZ: hg.seenZ, t: 0 };
            const u = paid("hide");
            if (!out) out = { id: "hide", name: u.call, pts: u.pts, color: "#A5D6A7" };
        }
    }
    const tumbled = R.tumbling;
    if (tumbled) {
        R.tumbling = false;
        const u = paid("tumble");
        if (!out) out = { id: "tumble", name: u.call, pts: u.pts, color: "#80DEEA" };
    }
    if (kind === "roll" || tumbled) R.chainT = TUNE.chain.dur;
    return out;
}

// ── ⚡ the chain: foot's FAST list (capped with everything else at 1.25×) ──
on("boot", () => {
    try { const B = ctx.foot && ctx.foot.bounds; if (B && B.fast) B.fast.push(() => (R.chainT > 0 ? TUNE.chain.mul : 1)); }
    catch (e) { console.warn("[roll] chain", e); }
});

/** foot's chase asks every frame (ch = F.chase): is she hidden from him? → seconds hidden (0 = he can see her; then the
 *  hide is over). He walks to where he last saw her (seen) and looks round; she breaks cover (moves off), he walks
 *  right up to her, or the cover isn't between them any more → spotted. */
function hidden(F, ch, dt) {
    const h = R.hide;
    if (!h) return 0;
    if (h.ch !== ch) { R.hide = null; return 0; }          // (an old hide from another chase)
    const o = ch.p.obj.position, H = TUNE.hide;
    const moved = Math.hypot(F.pos.x - h.x, F.pos.z - h.z) > H.stay;
    const near = Math.hypot(F.pos.x - o.x, F.pos.z - o.z) < H.spotR;
    if (moved || near || !blocks(h.c, o.x, o.z, F.pos.x, F.pos.z)) { R.hide = null; R.spotted = (R.spotted || 0) + 1; emit("roll:spotted", {}); return 0; }
    h.t += dt;
    return h.t;
}

ctx.roll = {
    get use() { return R.use; },
    get word() { return R.word; },
    begin, step, finish, hidden,
    /** ci/thieves: aim an idle-stick roll ({ dx, dz } unit, or null) — the pickpocket's reach lights DODGE and rolls her AWAY. */
    get aim() { return R.aim; }, set aim(v) { R.aim = v && Number.isFinite(v.dx) && Number.isFinite(v.dz) ? { dx: v.dx, dz: v.dz } : null; },
    /** Where the cop on her tail thinks she was (he searches there while she's hidden). */
    get seen() { return R.hide ? { x: R.hide.seenX, z: R.hide.seenZ } : null; },
    get searchFor() { return TUNE.hide.search; },
    /** The chase ended (he gave up / caught her): the hide is over. */
    endHide() { R.hide = null; R.hiding = null; },
    /** jump.js tells the landing speed (m/s down) before foot:land. */
    landV(v) { R.landV = v; },
    get cool() { return TUNE.cool; },
    debug: { R, USES, TUNE, carThreat: () => { const F = footF(); return F ? carThreat(F) : null; } },
};
