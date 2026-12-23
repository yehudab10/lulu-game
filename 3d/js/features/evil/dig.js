// features/evil/dig.js — 🕳️ THE SHOVEL (Fixler's Tires): a chalk X on a perfectly good road. ✋ = a shovelful. Headlights = a lady admiring the asphalt.
// Nine shovelfuls; whoever drives by while she digs remembers her. By day everybody drives by. The hole stays in the road (front.js), and she can drive into it.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { input, glyph } from "../../input.js";
import { models, cloneWithColors } from "../../models.js";
import { Kit, disposeObj } from "../decor/props.js";
import { tone } from "../interiors/fx.js";
import { PL, toLocal, toWorld } from "../town/plan.js";
import { TOWN } from "./data.js";
import { S, SCHEMES, inTown, onFoot, herPos, herSay, holy, night, save, pick, log } from "./state.js";
import { holeGeo } from "./front.js";

export const NEED = 9;
export const G = { mark: null, key: "", sc: null, force: {} };
const FR = () => ctx.evil.debug.front;
const SAY = { seen: ["Is that a SHOVEL?", "Lady! What are you PLANTING?", "I'm not stopping. But I'm looking!"], look: ["*hums* Lovely asphalt.", "Just looking for my earring. In the road. With a shovel.", "Good evening! Nice road! …Good evening!"], done: ["It's beautiful. It's awful. It's beautiful.", "Somebody's going to say a word when they find that. A long one."], day: "In broad daylight. In front of everybody. This is the bravest dumb thing I've ever done." };

/** Kalman's perfectly good piece of road: a free stretch of the parking lane not far from the shop. */
export function ready() {
    const f = FR().frontOf("holes"), near = f && f.door ? { x: f.door.x, z: f.door.z } : null; let k = null;
    for (const o of [{ minD: 12, maxD: 70 }, { minD: 6, maxD: 160 }, { minD: 0, maxD: 400 }]) if (!k && ctx.town && ctx.town.curbSpot) k = ctx.town.curbSpot(Object.assign({ len: 10, near, still: true }, o));
    if (!k) k = { x: near.x + f.nx * 6.6, z: near.z + f.nz * 6.6, h: Math.atan2(f.ux, f.uz) };
    const l = toLocal(k.x, k.z, {}), q = toLocal(k.x + Math.sin(k.h), k.z + Math.cos(k.h), {});
    S.task = { id: "holes", x: +l.x.toFixed(2), z: +l.z.toFixed(2), hx: +(q.x - l.x).toFixed(3), hz: +(q.z - l.z).toFixed(3) };
    pin(S.task.x, S.task.z, "🕳️", "A very smooth piece of road", "bring the shovel"); save(); log("ready", { id: "holes" });
}
export function pin(x, z, icon, name, sub) { try { ctx.pins.remove("midwood:evil_task"); ctx.pins.add({ id: "midwood:evil_task", town: TOWN, local: [Math.round(x), Math.round(z)], cat: "town", icon, name, sub }); ctx.pins.ping("midwood:evil_task", { from: "evil" }); } catch (e) { /* no map */ } }
export const unpin = () => { try { ctx.pins.remove("midwood:evil_task"); } catch (e) { /* */ } };
/** Where the job is, in the world: { x, z, dx, dz (the way the street runs), cx, cz (toward the curb) } | null */
const place = () => { const T = S.task; if (!T || T.id !== "holes" || !inTown()) return null; const w = toWorld(T.x, T.z, {}), q = toWorld(T.x + T.hx, T.z + T.hz, {}), dx = q.x - w.x, dz = q.z - w.z; return { x: w.x, z: w.z, dx, dz, cx: -dz, cz: dx }; };
function chalk() {
    const p = place(), key = p && onFoot() && !G.sc ? `${Math.round(p.x)},${Math.round(p.z)}` : "";
    if (key === G.key) return; G.key = key; if (G.mark) { disposeObj(G.mark); G.mark = null; } if (!key) return;
    const k = new Kit(); for (const s of [-1, 1]) k.box(1.5, 0.012, 0.15, "#FFF8E1", 0, 0, 0, { ry: s * 0.78 }); G.mark = k.build("EvilChalk"); G.mark.position.set(p.x, 0.06, p.z); ctx.scene.add(G.mark);
}
const shovel = () => { const k = new Kit(); k.cyl(0.02, 0.022, 1.15, "#A1724A", 0, 0.78, 0); k.box(0.2, 0.05, 0.04, "#6D4C41", 0, 1.36, 0); k.box(0.21, 0.27, 0.03, "#90A4AE", 0, 0.1, 0); k.cone(0.1, 0.12, "#78909C", 0, -0.09, 0, { rx: Math.PI, sz: 0.3 }, 4); return k.build("Shovel", { shadow: true }); };
/** Two headlights and the light they throw on the road. */
function lights() {
    const g = new THREE.Group(), k = new Kit(); for (const s of [-0.62, 0.62]) k.ball(0.12, "#FFFBE0", s, 0.68, 0, { m: "glow" }, 12); g.add(k.build("Lamps"));
    const c = document.createElement("canvas"); c.width = c.height = 128; const q = c.getContext("2d"), gr = q.createRadialGradient(64, 20, 2, 64, 64, 64); gr.addColorStop(0, "rgba(255,248,210,.4)"); gr.addColorStop(1, "rgba(255,248,210,0)"); q.fillStyle = gr; q.fillRect(0, 0, 128, 128);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 11), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.06, 6); m.name = "Beam"; g.add(m);
    if (models.sedan) { const car = cloneWithColors(models.sedan, { Paint: "#455A64" }), b = new THREE.Box3().setFromObject(car); car.position.z = -b.max.z + 0.02; car.traverse(o => { if (o.isMesh) o.castShadow = false; }); g.add(car); }
    return g;
}
export function start() {
    const p = place(); if (!p || G.sc || holy()) return false;
    const dark = night(), sc = G.sc = { n: 0, cool: 0, seen: 0, car: 2.4, ph: -1, over: 0, dig: 0, innocent: 0 }, up = new THREE.Vector3(), aim = new THREE.Vector3(), root = new THREE.Group();
    const hole = (() => { const k = new Kit(); holeGeo(k, 0.8, S.holes.length); return k.build("NewHole"); })(), pile = (() => { const k = new Kit(); for (let i = 0; i < 9; i++) k.ball(0.17 + (i % 3) * 0.05, i % 2 ? "#4A423B" : "#5B5148", Math.cos(i * 2.2) * 0.26 * (i > 5 ? 0.4 : 1), i > 5 ? 0.24 : 0.07, Math.sin(i * 2.2) * 0.26 * (i > 5 ? 0.4 : 1), {}, 6); return k.build("Dirt", { shadow: true }); })(), sh = shovel(), L = lights();
    root.name = "EvilDig"; root.add(hole, pile, sh, L); ctx.scene.add(root);
    hole.position.set(p.x, 0.05, p.z); hole.scale.setScalar(0.001); pile.position.set(p.x + p.dx * -1.35 + p.cx * 0.25, 0.02, p.z + p.dz * -1.35 + p.cz * 0.25); pile.scale.setScalar(0.001); L.visible = false;
    const st = { x: p.x + p.cx * 1.12, z: p.z + p.cz * 1.12 }, yaw = Math.atan2(-p.cx, -p.cz);
    if (ctx.cam.blend) ctx.cam.blend(0.6);
    if (!dark) herSay(SAY.day, 4);
    const quit = why => { root.removeFromParent(); root.traverse(o => { if (o.isMesh && (o.userData.ownGeometry || o.name === "Beam")) { o.geometry.dispose(); if (o.name === "Beam") { o.material.map.dispose(); o.material.dispose(); } } }); G.sc = null; G.key = ""; H.prompt(""); log("dug", { why, n: sc.n, seen: sc.seen }); };
    const ok = ctx.foot.script({
        tap: true,
        update(dt, P, F) {
            F.pos.x = st.x; F.pos.z = st.z; F.vel.set(0, 0, 0); if (F.lulu) { F.lulu.obj.position.set(st.x, 0.04, st.z); F.lulu.obj.rotation.y = yaw; F.lulu.update(dt, { walk: 0, wave: sc.innocent > 0 }); }
            // the car: far off, then here, then past. `ph` 0…1; what can see her: 0.3…0.8
            if (sc.ph < 0) { if ((sc.car -= dt) <= 0) { sc.ph = 0; sc.busted = false; tone(90, 1.6, "sawtooth", 0.035, 150); } }
            else { sc.ph += dt / 2.5; const u = -26 + sc.ph * 46; L.visible = true; L.position.set(p.x + p.dx * u - p.cx * 2.9, 0, p.z + p.dz * u - p.cz * 2.9); L.rotation.y = Math.atan2(p.dx, p.dz); if (sc.ph >= 1) { sc.ph = -1; L.visible = false; sc.car = (dark ? 2.6 : 1.1) + Math.random() * (dark ? 2.6 : 1.2); } }
            const lit = sc.ph > 0.14 && sc.ph < 0.72; sc.lit = lit;
            sc.cool -= dt; sc.dig = Math.max(0, sc.dig - dt / 0.42); sc.innocent = Math.max(0, sc.innocent - dt);
            if (sc.over) { if ((sc.over -= dt) <= 0) { finish(); return false; } }
            else if ((P.interact || P.confirm) && sc.cool <= 0) {
                sc.cool = 0.42; sc.dig = 1; sc.n++; if (F.lulu && F.lulu.act) F.lulu.act("dig", 0.5); tone(150 + Math.random() * 40, 0.09, "square", 0.08, 60); tone(900, 0.03, "sawtooth", 0.03, 300, 0.02);
                if (lit && !sc.busted) { sc.busted = true; sc.seen++; tone(420, 0.35, "square", 0.08); tone(530, 0.35, "square", 0.08); ctx.foot.say(L, pick(SAY.seen), 2.6, { own: true }); }
                if (sc.n >= NEED) { sc.over = 1.7; herSay(pick(SAY.done), 3); tone(330, 0.12, "triangle", 0.1); tone(262, 0.3, "triangle", 0.1, 0, 0.12); }
            }
            else if (lit && sc.innocent <= 0 && !sc.said) { sc.said = 1; sc.innocent = 1.3; herSay(pick(SAY.look), 2); }
            if (!lit && sc.ph < 0) sc.said = 0;
            const s = Math.min(1, sc.n / NEED), e = dt * 7; hole.scale.x += (0.25 + 0.75 * s - hole.scale.x) * Math.min(1, e) * (sc.n ? 1 : 0); hole.scale.y = 1; hole.scale.z = hole.scale.x; pile.scale.setScalar(Math.max(0.001, pile.scale.x + ((sc.n ? 0.35 + s * 1.05 : 0) - pile.scale.x) * Math.min(1, e)));
            const w = Math.sin((1 - sc.dig) * Math.PI) * (sc.dig > 0 ? 1 : 0); sh.visible = sc.innocent <= 0; sh.position.set(p.x + p.cx * (0.32 + w * 0.12), 0.05 + w * 0.42, p.z + p.cz * (0.32 + w * 0.12)); sh.rotation.set(0, yaw, 0); sh.rotateX(-0.42 + w * 0.75);
            H.prompt(sc.over ? "" : lit ? "Headlights! Look innocent" : `${glyph("interact")} Dig`);
            // (walking off is walking off: the stick, on anything she plays on)
            sc.off = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.6 ? (sc.off || 0) + dt : 0; if (sc.off > 0.35 && !sc.over) { quit("left"); return false; }
            return true;
        },
        // (from along the curb, low: the hole in front, her behind it, and the headlights coming up the road)
        camera(dt) { const tall = ctx.camera.aspect < 1, b = tall ? 4.6 : 3.7; up.set(p.x + p.dx * b - p.cx * 1.5, tall ? 3.0 : 2.55, p.z + p.dz * b - p.cz * 1.5); aim.set(p.x + p.cx * 0.2, tall ? 0.35 : 0.5, p.z + p.cz * 0.2); ctx.cam.cinematic(up, aim, dt, 4, tall ? 52 : 46, { see: aim }); return true; },
        abort() { if (G.sc) quit("abort"); },
    });
    function finish() {
        const T = S.task; S.holes.push([T.x, T.z, 0.8]); while (S.holes.length > 6) S.holes.shift();      // (the city does fill one in, now and then)
        S.task = null; unpin(); const r = S.runs.holes; if (r) r.heat = Math.min(100, r.heat + sc.seen * 4 + (dark ? 0 : 3));
        ctx.evil.debug.worked("holes", sc.seen ? -Math.min(4, sc.seen * 2) : 2); quit("done"); FR().F.holesKey = "";
    }
    if (!ok) quit("no"); return ok;
}
const spot = { r: 2.3, first: true, short: "DIG", pos: () => (G.sc || !onFoot() ? null : place()), label: () => (night() ? "🕳️ DIG HERE" : "🕳️ DIG HERE, IN BROAD DAYLIGHT"), act: () => start() };
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });
let t = 0; hook("hud", dt => { if ((t -= dt) > 0) return; t = 0.6; try { chalk(); } catch (e) { console.error("[evil] chalk", e); } });
on("town:leave", () => { G.key = ""; if (G.mark) { disposeObj(G.mark); G.mark = null; } });
ctx.evil.debug.scenes.holes = { ready, start, G, place, spot, NEED };
