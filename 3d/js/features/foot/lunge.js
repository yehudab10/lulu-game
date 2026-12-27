// features/foot — 🙅‍♀️ THE COP'S LUNGE (ci/roll): the cop on her tail doesn't just run into her any more — once he's close
// he GRABS for her: a short wind-up (he plants his feet, leans back, palms out, "GOTCHA—"; the chase box says ROLL;
// a light rumble) then a committed dive at where she stood. Caught by the dive = caught, as before. A dodge (the moves
// button: a roll / slide / vault — a foot script with `dodge: true`) STARTED inside his lunge (from the wind-up to the
// end of the dive) makes him miss: he sprawls face-first on the pavement, stars over his head, for LUNGE.fall s — her
// gap. Roll-spam doesn't work: a roll that was already running when he wound up doesn't count, and after one sprawl he
// won't lunge again for LUNGE.again s (he just runs her down, and the old touch-catch still works). A lunge that misses
// without a roll (she sprinted clear) only costs him a stumble (LUNGE.miss s). Cartoon only; no coins (moves scores a
// "DODGED!" in the style combo, whose coins are capped per day).
// The cop is her own (a personal chase, like the rest of the foot chase): nothing here goes on the wire.
import * as THREE from "three";
import { ctx, emit, pick } from "../../core/ctx.js";
import { rumble } from "../../input.js";
import * as A from "../../audio.js";
import { bubble } from "./bubbles.js";
import { tween, stopTweens } from "../../core/tween.js";

/** Tune here. r: how close he has to be to lunge (m) · wind / dive: the wind-up + the dive (s) · v: dive speed (m/s) ·
 *  fall: down after a dodge (s) · miss: the stumble after a plain miss (s) · cool: between lunges (s) · again: no lunge
 *  after a sprawl (s) · grab: the dive's reach (m) · near: a dodge that ends further than this from him is just a miss. */
export const LUNGE = { r: 2.5, wind: 0.32, dive: 0.42, v: 9.5, fall: 2.3, miss: 0.55, cool: 1.3, again: 6, grab: 1.15, near: 4 };
const WIND_LINES = ["GOTCHA—", "Hold it right—", "C'mere—", "I got y—"];
const FALL_LINES = ["OOF!", "My knee!!", "Who put the sidewalk THERE?!", "*face in the sidewalk* …I'm fine.", "Not again…"];
// one shared ring of stars (built on first use, re-parented onto whichever cop is down; never one per sprawl)
let starRing = null;
function stars() {
    if (starRing) return starRing;
    const g = new THREE.Group(), geo = new THREE.OctahedronGeometry(0.09, 0), m = new THREE.MeshBasicMaterial({ color: "#FFD740" });
    for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(geo, m); s.position.set(Math.cos(i / 5 * Math.PI * 2) * 0.34, 0, Math.sin(i / 5 * Math.PI * 2) * 0.34); g.add(s); }
    g.name = "lungeStars";
    return (starRing = g);
}
/** The same ring over somebody who got a bonk (she stands: over the head, flat), turning, then gone. */
export function seeStars(obj, secs = 2.4) {
    if (!obj) return false;
    const s = stars();
    s.position.set(0, 1.95, 0); s.rotation.set(0, 0, 0); obj.add(s);
    tween(s, { "rotation.y": secs * 6 }, { dur: secs, ease: "linear", key: "stars", onDone: () => { if (s.parent === obj) dropStars(); } });
    return true;
}
function dropStars() { if (starRing && starRing.parent) starRing.parent.remove(starRing); }

/** Counters for tests + the report. */
export const LG = { lunges: 0, dodged: 0, missed: 0, grabbed: 0 };

/** A dodge (moves' roll / slide / vault) running now that STARTED inside this lunge? */
function dodgedIn(F, ch) {
    return F.phase === "script" && !!F.script && F.script.dodge === true && F.scriptAt != null && F.scriptAt >= ch.lgAt - 0.02;
}

/**
 * Once per frame of an active foot chase (after giveUp). Returns true while the lunge owns the cop's body this frame
 * (the caller then skips its own run / catch). catchFn() = she's caught.
 */
export function lungeTick(F, ch, dt, dist, catchFn) {
    const o = ch.p.obj;
    if (ch.lg == null) { ch.lg = 0; ch.lgT = 0; ch.lgCool = 0; ch.again = 0; }
    ch.lgCool -= dt; ch.again -= dt;
    switch (ch.lg) {
        case 0: {       // running: close enough (and not shy after a sprawl) → wind up
            // (only while the moves are on — the ⚙️ Moves switch, and ?test runs without &enable=moves: no roll to beat
            //  it with, so the old touch-catch alone, exactly as before)
            if (dist < LUNGE.r && ctx.moves && ctx.moves.on &&ch.lgCool <= 0 && ch.again <= 0 && !(ch.stunT > 0) && F.phase !== "knock" && !F.air) {
                ch.lg = 1; ch.lgT = 0; ch.lgAt = ctx.time;
                o.rotation.order = "YXZ";
                LG.lunges++;
                bubble(o, pick(WIND_LINES), 0.9, { cls: "cop" });
                rumble(0.12, 0.3, 120);
                emit("foot:lunge", { phase: "wind" });
                return true;
            }
            return false;
        }
        case 1: {       // the wind-up: feet planted, leaning back, palms out — the tell
            ch.lgT += dt;
            const k = Math.min(1, ch.lgT / 0.2);
            ch.p.face(F.pos.x, F.pos.z, dt, 10);
            o.rotation.x = -0.32 * k;
            ch.p.update(dt, { stop: true });
            if (ch.lgT >= LUNGE.wind) {
                ch.lg = 2; ch.lgT = 0;
                // committed: at where she is NOW (a roll / a sidestep beats it)
                const dx = F.pos.x - o.position.x, dz = F.pos.z - o.position.z, d = Math.hypot(dx, dz) || 1;
                ch.lgX = dx / d; ch.lgZ = dz / d;
                if (!ctx.skipping) A.sfxJump(0.6);
            }
            return true;
        }
        case 2: {       // the dive
            ch.lgT += dt;
            const k = Math.min(1, ch.lgT / LUNGE.dive);
            const v = LUNGE.v * (1 - 0.5 * k);
            o.position.x += ch.lgX * v * dt; o.position.z += ch.lgZ * v * dt;
            o.rotation.x = 0.95 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2);
            o.position.y = 0.05 + Math.sin(k * Math.PI) * 0.35;
            ch.p.update(dt, { stop: true });
            const d = Math.hypot(F.pos.x - o.position.x, F.pos.z - o.position.z);
            ch.dist = d;
            if (d < LUNGE.grab) {
                // (a dodge started inside this lunge beats it even if it's just ended as he arrives: she rolled early in his
                //  wind-up, he dove at where she was rolling to — he still lands on his face, not on her)
                if (dodgedIn(F, ch) || (F.dodgeAt != null && F.dodgeAt >= ch.lgAt - 0.02)) { sprawl(F, ch); return true; }
                if (F.phase === "walk") { LG.grabbed++; stand(o); ch.lg = 0; catchFn(); return true; }
            }
            if (ch.lgT >= LUNGE.dive) {
                if (dodgedIn(F, ch) || (F.dodgeAt != null && F.dodgeAt >= ch.lgAt - 0.02 && d < LUNGE.near)) sprawl(F, ch);
                else { ch.lg = 4; ch.lgT = 0; LG.missed++; }
            }
            return true;
        }
        case 3: {       // DODGED: flat on his face, stars, then up
            ch.lgT += dt;
            const up = LUNGE.fall - 0.45;
            if (ch.lgT < 0.25) { const k = ch.lgT / 0.25; o.position.x += ch.lgX * 3 * (1 - k) * dt; o.position.z += ch.lgZ * 3 * (1 - k) * dt; }
            o.rotation.x = ch.lgT < up ? Math.min(1.45, 0.95 + ch.lgT * 4) : 1.45 * (1 - (ch.lgT - up) / 0.45);
            o.position.y = ch.lgT < up ? 0.12 : 0.05;
            if (starRing && starRing.parent === o) starRing.rotation.y += dt * 6;     // (XYZ order: the spin, then the tip)
            if (ch.lgT >= up) dropStars();
            ch.p.update(dt, {});
            if (ch.lgT >= LUNGE.fall) { stand(o); ch.lg = 0; ch.lgCool = LUNGE.cool; ch.again = LUNGE.again; }
            return true;
        }
        case 4: {       // a plain miss: he stumbles, rights himself
            ch.lgT += dt;
            const k = Math.min(1, ch.lgT / LUNGE.miss);
            o.rotation.x = 0.95 * (1 - k);
            o.position.y = 0.05;
            ch.p.update(dt, { walk: 1.5 });
            if (ch.lgT >= LUNGE.miss) { stand(o); ch.lg = 0; ch.lgCool = LUNGE.cool; }
            return true;
        }
    }
    return false;
}
function stand(o) { o.rotation.x = 0; o.position.y = 0.05; dropStars(); }
function sprawl(F, ch) {
    const o = ch.p.obj;
    ch.lg = 3; ch.lgT = 0;
    LG.dodged++;
    const s = stars(); stopTweens(s, "stars");
    // (half a metre over his head as he lies face down, tipped 1.45 rad forward: his local +Y now runs along the ground —
    //  the ring is tipped back the same amount so it spins flat)
    s.position.set(0, 1.65, -0.3); s.rotation.set(-1.45, 0, 0);
    o.add(s);
    bubble(o, pick(FALL_LINES), 1.8, { cls: "cop" });
    if (!ctx.skipping) { A.sfxBump(); A.sfxCloseCall(7); }
    rumble(0.35, 0.6, 180, true);
    if (ctx.G) ctx.G.shake = Math.max(ctx.G.shake || 0, 0.15);
    emit("foot:dodge", { kind: "cop" });
    emit("stat", { id: "copDodges", n: 1 });
}
/** The chase ended (caught / given up / cleared): no stars left on a removed cop. */
export function lungeClear(ch) { if (ch && ch.p) stand(ch.p.obj); dropStars(); }
