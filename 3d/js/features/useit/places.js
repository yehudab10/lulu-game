// features/useit — the highway's PLACES on foot (ci/useit, batch 1):
//   🔭 ENJOY THE VIEW  the Lookout's coin-op binoculars (features/world's world_lookout): she bends to the eyepieces and
//                      says what she sees (free — the coin slot has been jammed since 1987); the Lookout's bench is a seat
//   🏀 SHOOT A HOOP    the hoop over Lulu's garage at home: a set shot — in (a swish, a little cheer) or off the rim
// Model frames: the place's spot (x, z, rot; model +z = the road) / the house object's own matrix. Firsts are earn "firsts".
import * as THREE from "three";
import { ctx, emit, pick } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { home } from "../world/home.js";
import { addUse, facing, useAt, U, cue } from "./index.js";

const say = (o, text, dur = 2.6) => { if (o && ctx.foot.say) ctx.foot.say(o, text, dur); };
const first = (id, text) => { if (ctx.earn && ctx.earn.first) ctx.earn.first(id, text); };
const at = (sp, mx, mz) => { const c = Math.cos(sp.rot), s = Math.sin(sp.rot); return { x: sp.x + mx * c + mz * s, z: sp.z - mx * s + mz * c }; };
const HOME = store("worldHome");      // (features/world/depart.js counts her drives)
const lookouts = () => (ctx.places && ctx.places.live ? ctx.places.live("lookout") : []);

// ── 🔭 the Lookout ─────────────────────────────────────────────────────
// (assets_world.py › build_lookout: the binoculars at model (3.0, −1.6), the bench seat centred (−3.5, −1.5) facing the road)
const SCOPE = { x: 3.0, z: -1.6, stand: -0.85 };
const LVIEW = ["Is that… Heshy? In the lake? In NOVEMBER?", "Ducks. Hills. A man fishing with no fish. Peace.", "I can see Lakewood from here. It's honking.", "Wow. Okay. I'm a nature person now.", "Somebody's dock has a hot tub. Of course it does."];
function scopeSpot() {
    const P = ctx.foot.pos;
    for (const sp of lookouts()) {
        if (Math.hypot(sp.x - P.x, sp.z - P.z) > 30) continue;
        const a = at(sp, SCOPE.x, SCOPE.z), w = at(sp, SCOPE.x, SCOPE.stand);
        if (Math.hypot(w.x - P.x, w.z - P.z) > 2.3 || !facing(a.x, a.z, 0.2)) continue;
        return { x: w.x, z: w.z, px: a.x, pz: a.z };
    }
    return null;
}
addUse({ id: "view", short: "VIEW", label: "🔭 ENJOY THE VIEW", find: scopeSpot, act(c) {
    let said = false;
    useAt(c, { g: "place", at: 0.3, dur: 3.4, kind: "peek",
        beat(t, o) {
            // (bent to the eyepieces for a while: the "place" lean held)
            const F = ctx.foot.debug && ctx.foot.debug.F, L = F && F.lulu;
            if (L && t > 0.65 && t < 2.6 && L.act && !L._peek) { L._peek = true; L.act("place", 2.0); }
            if (!said && t > 1.4) { said = true; say(o, pick(LVIEW), 2.4); }
        },
        end(o) {
            const F = ctx.foot.debug && ctx.foot.debug.F; if (F && F.lulu) F.lulu._peek = false;
            if (!o) return;
            emit("useit:view", {});
            emit("stat", { id: "useitViews", n: 1 });
            first("view", "Your first look through the binoculars");
        } });
} });
// the Lookout's bench: a seat (ids 2000 + the lap's chunk — the same bench on every lap and every screen)
if (ctx.useit && ctx.useit.seats) ctx.useit.seats(() => lookouts().map(sp => {
    const b = at(sp, -3.5, -1.5);
    return { x: b.x, z: b.z, rot: sp.rot, kind: "bench", id: 2000 + ((Math.floor(sp.s / 200) % 80) + 80) % 80 };
}));

// ── 🏀 the garage hoop at home ─────────────────────────────────────────
// (assets_world.py › build_home: the hoop ring at house-local (−7.7, 3.25 up, 3.39 out), the board just behind; she shoots
//  from the driveway beside where the car parks)
const HOOP = new THREE.Vector3(-7.7, 3.25, 3.39), STAND = new THREE.Vector3(-5.3, 0, 6.6);
const SAVE = store("useitHoop", { made: 0, shots: 0, streak: 0, best: 0 });
const LHOOP = { in: ["Nothing but net!", "SWISH. Dina, did you SEE that?", "And the crowd goes wild. The crowd is Mr. Pinsky."], out: ["Brick.", "The rim is crooked. Since forever.", "That was a warm-up shot."], streak: ["That's {n} in a row! Call the Nets!", "{n} straight! I'm on FIRE!"] };
const _h = new THREE.Vector3(), _s = new THREE.Vector3();
/** How much she's turned towards (x, z): 1 = straight ahead, −1 = behind her. */
function toward(x, z) {
    const P = ctx.foot.pos, fh = typeof ctx.foot.facing === "number" ? ctx.foot.facing : 0, dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz) || 1;
    return (dx * Math.sin(fh) + dz * Math.cos(fh)) / d;
}
function hoopSpot() {
    if (ctx.ball && ctx.ball.on) return null;          // (features/ball: the ball on the driveway, shot by hand. This is what was here before it, `?ball=0`)
    if (!home.house || !home.ready || !home.house.visible) return null;
    const P = ctx.foot.pos;
    home.house.updateMatrixWorld();
    home.house.localToWorld(_s.copy(STAND));
    if (Math.hypot(_s.x - P.x, _s.z - P.z) > 2.4) return null;
    // (her own car parked in the driveway right under the hoop: facing the car, its ✋ GET IN wins — the hoop's spot is
    //  right where she stands, so by distance it beat the car at every step and the day couldn't start; ci/friendsfix triage:
    //  sweepphone "DRIVE vs OWN", qaweekend "GET IN")
    home.house.localToWorld(_h.copy(HOOP));
    // (…the hoop only when she's squarely turned to it: "whichever she's turned towards more" was a coin toss at the car's door, and a new
    //  player's first ✋ at her own car shot a basket — ci/polish-connect)
    const pc = ctx.foot.parkedCar;
    // (…and never before her first drive: a new player who walked to her car, as she's told to, was handed a basketball — ci/polish-connect)
    if (pc && Number.isFinite(pc.x) && Math.hypot(pc.x - P.x, pc.z - P.z) < (+HOME.drives > 0 ? 3.6 : 9) && (!(+HOME.drives > 0) || toward(_h.x, _h.z) < 0.9 || toward(pc.x, pc.z) + 0.15 > toward(_h.x, _h.z))) return null;
    if (!facing(_h.x, _h.z, 0.3)) return null;
    return { x: _s.x, z: _s.z, px: _h.x, pz: _h.z, hy: _h.y };
}
let ballGeo = null, ballMat = null;
function shoot(c) {
    ballGeo = ballGeo || new THREE.SphereGeometry(0.12, 12, 8);
    ballMat = ballMat || new THREE.MeshStandardMaterial({ color: "#E65100", roughness: 0.8 });
    const ball = new THREE.Mesh(ballGeo, ballMat); ball.visible = false; ctx.scene.add(ball);
    const made = Math.random() < 0.55;
    const dx = c.px - c.x, dz = c.pz - c.z, dl = Math.hypot(dx, dz) || 1, ux = dx / dl, uz = dz / dl;
    // the flight: from her hands (1.9 m) up and in; a make drops through the ring, a miss hits the rim and kicks off sideways
    const RELEASE = 0.55, FLY = 0.85;
    const end = made ? { x: c.px, z: c.pz } : { x: c.px - ux * 0.22 + uz * 0.12, z: c.pz - uz * 0.22 - ux * 0.12 };
    let said = false, vy = 0, bx = 0, bz = 0, by = 0, vx = 0, vz = 0, phase = 0;
    SAVE.shots++;
    if (made) { SAVE.made++; SAVE.streak++; SAVE.best = Math.max(SAVE.best, SAVE.streak); } else SAVE.streak = 0;
    saveSoon();
    useAt(c, { g: "shoot", at: 0.1, dur: 3.0, cheer: made ? 1.8 : 0, kind: "shoot",
        beat(t, o, fdt) {
            const k = (t - RELEASE) / FLY;
            if (k < 0) return;
            if (k <= 1) {
                // a high arc from her hands to the rim
                const sx = o.position.x + ux * 0.3, sz = o.position.z + uz * 0.3;
                ball.visible = true;
                ball.position.set(sx + (end.x - sx) * k, 1.95 + (c.hy + 0.15 - 1.95) * k + 4 * 1.1 * k * (1 - k), sz + (end.z - sz) * k);
                return;
            }
            if (phase === 0) {
                phase = 1; bx = ball.position.x; by = ball.position.y; bz = ball.position.z;
                if (made) { vx = 0; vz = 0; vy = -1.2; }
                else { vx = -ux * 1.6 + uz * 0.9; vz = -uz * 1.6 - ux * 0.9; vy = 1.8; }
            }
            const dt = Math.min(0.05, fdt || 1 / 60);
            vy -= 9.8 * dt; bx += vx * dt; by += vy * dt; bz += vz * dt;
            if (by < 0.12) { if (vy < -1.5) cue("bounce"); by = 0.12; vy = Math.abs(vy) * 0.55; vx *= 0.7; vz *= 0.7; }
            ball.position.set(bx, by, bz);
            if (!said && k > 1.25) {
                said = true;
                const n = SAVE.streak;
                say(o, made && n >= 3 ? pick(LHOOP.streak).replace("{n}", n) : pick(made ? LHOOP.in : LHOOP.out), 2.2);
            }
        },
        end(o) {
            ball.removeFromParent();
            if (!o) return;
            emit("useit:hoop", { made });
            emit("stat", { id: "useitHoops", n: 1 });
            first("hoop", "Your first shot at the garage hoop");
        } });
}
addUse({ id: "hoop", short: "SHOOT", label: "🏀 SHOOT A HOOP", find: hoopSpot, act: shoot });

export const placesDebug = { scopeSpot, hoopSpot, SAVE, SCOPE, HOOP, STAND, U };
