// features/careers/sedan.js — 🚗 THE GREY SEDAN (ci/careers-world; plan §6.8 "the family remembers"). After she QUITS the
// Shpilkis family — or TALKED in court (family.js: S.n.famTalked) — a grey sedan turns up now and then, parked across the
// street from wherever she is on foot in a town: two shapes in the front seats (the nephews, Benny + Mottel), a copy of
// the Shmooze held up with two eye holes in it. It does nothing. It's there; then it isn't. ✋ at its window: one line
// (a talker gets a colder one) and it pulls out and drives off. A consequence the world SHOWS (golden rule 14), not a
// screen, not a fine, not a chase: nothing here moves her coins, her heat or her record.
//   • when: on foot in a town, careers' family switch on (live("mafia")), not a member now, quit or talked; never on
//     Shabbos / Yom Tov, abroad, in Dina's mode (live) or mid-chase; at most SEDAN.perDay a real day, SEDAN.gap apart,
//     a chance each SEDAN.every seconds; it leaves after SEDAN.stay s or once she's SEDAN.far m away
//   • where: the parking lane ACROSS the street from her (the street's own kerb distance), a gap between parked cars
// Her screen only (her past is her own business: nothing is sent).
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { ensureModels, models, cloneWithColors } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { S, K, live, now, has } from "./engine.js";
import { kerbClear } from "./scene.js";

export const SEDAN = { every: 30, chance: 0.22, gap: 40 * 60000, perDay: 2, stay: 150, far: 70, ahead: [0, 4, -4, 8, -8, 12, -12], colors: { Paint: "#8A9097" } };
const LINES = {
    quit: ["Benny rolls the window down an inch. \"Nice day. We're just parked. Parking is legal.\"",
        "Mottel lowers the paper. \"The Don says hello. Just hello. That's the whole message.\"",
        "\"Go about your day, Lulu. We'll be here. Or somewhere. Somewhere is very big.\""],
    talked: ["Mottel looks at her over the paper. Then he lifts it again. Slowly.",
        "Benny: \"We don't know you. We're two guys in a car. Reading.\" The paper is upside down.",
        "\"Aunt Frumie says the herring misses you.\" A pause. \"The herring does not miss you.\""],
};
export const SD = { car: null, tick: 0, lastAt: null, force: {}, stats: { shown: 0, talked: 0, gone: 0 } };
const famOn = () => { try { return live("mafia"); } catch (e) { return false; } };
const shabbos = () => { if (K.force.shabbos != null) return !!K.force.shabbos; const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; return !!(d && (d.shabbos || d.yomtov)); };
const abroad = () => (K.force.abroad != null ? !!K.force.abroad : !!(ctx.region && ctx.region.abroad));
const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
/** Why the family keeps an eye on her: "talked" | "quit" | null (a member now, never in, or the family off). */
export function why() {
    if (!famOn() || has("mafia")) return null;
    const s = S();
    if ((s.n && s.n.famTalked | 0) > 0) return "talked";
    return s.past && s.past.mafia ? "quit" : null;
}
/** May it turn up right now (the gates above, the day's count, the gap)? */
function due() {
    if (!why() || !onFoot() || !(ctx.town && ctx.town.active) || ctx.dialogOpen || shabbos() || abroad()) return false;
    if (ctx.law && (ctx.law.chasing || ctx.law.fugitive)) return false;
    // (the day's count is saved as numbers — rules.js keeps S.n numeric: the real day's number + how many; the gap is this visit's)
    const s = S(), t = now(), day = Math.floor(t / 864e5);
    if ((s.n.famSedanDay | 0) === day && (s.n.famSedanN | 0) >= SEDAN.perDay) return false;
    return !(t - (SD.lastAt || -1e15) < SEDAN.gap);
}
/** The parking lane across the street from her, a gap between the parked cars → { x, z, h } | null. */
export function across(p) {
    const rd = ctx.world && ctx.world.road;
    if (!rd || !rd.nearest || !rd.point) return null;
    const n = rd.nearest(p.x, p.z, ctx.car ? ctx.car.s : 0, {}), side = -(Math.sign(n.d) || 1);
    const pd = (n.street && n.street.parkLane && n.street.park) || 4.7;
    for (const a of SEDAN.ahead) {
        const q = rd.point(n.s + a, side * pd, {}), h = q.h + (side > 0 ? 0 : Math.PI);
        if (kerbClear(q, h)) return { x: q.x, z: q.z, h };
    }
    return null;
}
/** A copy of the Shmooze, held up, two eye holes. */
function paper() {
    const c = document.createElement("canvas"); c.width = 128; c.height = 96;
    const g = c.getContext("2d");
    g.fillStyle = "#F5F1E6"; g.fillRect(0, 0, 128, 96);
    g.fillStyle = "#263238"; g.font = "700 15px Georgia, serif"; g.textAlign = "center"; g.fillText("THE SHMOOZE", 64, 18);
    g.fillRect(8, 24, 112, 2);
    g.fillStyle = "#90A4AE"; for (let y = 34; y < 92; y += 7) { g.fillRect(8, y, 50, 3); g.fillRect(70, y, 50, 3); }
    g.fillStyle = "#111"; g.beginPath(); g.ellipse(48, 50, 7, 5, 0, 0, 7); g.ellipse(80, 50, 7, 5, 0, 0, 7); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.38), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide }));
    m.name = "SedanPaper";
    return m;
}
function show(k) {
    const obj = cloneWithColors(models.sedan, SEDAN.colors);
    obj.position.set(k.x, 0, k.z); obj.rotation.y = k.h; obj.name = "GreySedan";
    // (its glass, this one car's own copy, see-through enough that the two shapes inside read from across the street)
    obj.traverse(o => {
        if (!o.isMesh) return;
        o.castShadow = true; o.receiveShadow = true;
        if (o.material && o.material.name === "GlassTint") { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.38; o.material.depthWrite = false; o.userData.sedanGlass = true; }
    });
    // the nephews in the front seats (sitting, a little small for the car: heads in the windows), the paper up on the right
    const crew = [];
    for (const [x, top] of [[0.36, "#263238"], [-0.36, "#37474F"]]) {
        try {
            const p = spawnPerson("npcMan", { colors: { Top: top, Bottom: "#212121", Hair: "#212121" } });
            p.obj.position.set(x, 0.2, -0.12); p.obj.scale.setScalar(0.86); p.obj.rotation.y = 0;
            p.update(0.016, { sit: true });
            obj.add(p.obj); crew.push(p);
        } catch (e) { /* the car alone */ }
    }
    const pp = paper(); pp.position.set(-0.36, 1.2, 0.3); obj.add(pp);
    ctx.scene.add(obj);
    SD.car = { obj, crew, x: k.x, z: k.z, h: k.h, t: 0, leaving: 0, why: why(), said: false };
    const s = S(), t = now(), day = Math.floor(t / 864e5);
    if ((s.n.famSedanDay | 0) !== day) { s.n.famSedanDay = day; s.n.famSedanN = 0; }
    s.n.famSedanN = (s.n.famSedanN | 0) + 1; SD.lastAt = t;
    SD.stats.shown++;
    K.log.push({ ev: "famSedan", why: SD.car.why, at: t });
    emit("careers:sedan", { on: true, why: SD.car.why });
}
export function drop() {
    const c = SD.car;
    if (!c) return;
    SD.car = null;
    c.obj.removeFromParent();
    c.obj.traverse(o => { if (o.name === "SedanPaper") { o.material.map.dispose(); o.material.dispose(); o.geometry.dispose(); } else if (o.userData.sedanGlass) o.material.dispose(); });
    SD.stats.gone++;
}
/** It pulls out and drives off along the street (then it's gone). */
function leave() { if (SD.car && !SD.car.leaving) SD.car.leaving = 0.01; }
hook("hud", dt => {
    const c = SD.car;
    if (c) {
        c.t += dt;
        for (const p of c.crew) try { p.update(dt, { sit: true }); } catch (e) { /* */ }
        if (c.leaving) {
            c.leaving += dt;
            const v = Math.min(9, c.leaving * 4);
            c.x += Math.sin(c.h) * v * dt; c.z += Math.cos(c.h) * v * dt; c.obj.position.set(c.x, 0, c.z);
            if (c.leaving > 4.5) drop();
            return;
        }
        const p = onFoot() ? ctx.foot.pos : null;
        if (!p || !(ctx.town && ctx.town.active) || c.t > SEDAN.stay || Math.hypot(p.x - c.x, p.z - c.z) > SEDAN.far) { if (c.t > SEDAN.stay && p && Math.hypot(p.x - c.x, p.z - c.z) < 40) leave(); else drop(); }
        return;
    }
    if ((SD.tick -= dt) > 0) return;
    SD.tick = SEDAN.every;
    if (!SD.force.now && (!due() || Math.random() > SEDAN.chance)) return;
    SD.force.now = false;
    if (!models.sedan || !models.npcMan) { ensureModels(["sedan", "npcMan"]).catch(() => {}); SD.tick = 2; return; }
    const k = across(ctx.foot.pos);
    if (k) try { show(k); } catch (e) { console.error("[careers] sedan", e); drop(); }
});
const spot = {
    r: 3.6, short: "WINDOW",
    pos() { const c = SD.car, p = onFoot() ? ctx.foot.pos : null; return c && !c.leaving && p && Math.hypot(c.x - p.x, c.z - p.z) < 5 ? { x: c.x, z: c.z } : null; },
    label() { return "🚗 Knock on the window"; },
    act() {
        const c = SD.car;
        if (!c || c.leaving) return;
        const L = LINES[c.why] || LINES.quit, line = L[SD.stats.talked % L.length];
        SD.stats.talked++; c.said = line;
        try { if (ctx.foot && ctx.foot.say) ctx.foot.say(c.obj, line, 4.5, { own: true }); } catch (e) { /* */ }
        setTimeout(leave, 2600);
    },
};
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });
on("town:leave", drop);
on("title", drop);
on("careers:role", e => { if (e && e.role === "mafia" && e.rank > 0) drop(); });

export const sedanDebug = { SD, SEDAN, LINES, why, due, across, drop, leave, spot };
