// features/ilstreet/sneak.js — 🌙 the street after eleven: the stands are shut, and one man from the municipality walks his
// round with a flashlight. What she does out here (a sign off its hooks, a page out of a drawer) is done by HOLDING ✋ — and
// only while his light isn't on her. hold(o) → a promise of "done" | "seen" | "left".
import * as THREE from "three";
import { ctx, css, hook } from "../../core/ctx.js";
import { input, rumble } from "../../input.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { toWorld } from "../town/plan.js";
import { tone } from "../interiors/fx.js";

css("il-sneak", `#ilHold { position: fixed; left: 50%; bottom: 26%; transform: translateX(-50%); z-index: 38; pointer-events: none; text-align: center; color: #fff; font: 700 15px var(--font); }
#ilHold div { width: min(240px, 56vw); height: 14px; margin: 6px auto 0; border-radius: 999px; background: rgba(29,21,48,.75); border: 3px solid #FFF8EE; overflow: hidden; } #ilHold i { display: block; height: 100%; width: 0; background: #ffc62b; }
#ilHold span { background: rgba(29,21,48,.82); padding: 6px 14px; border-radius: 999px; white-space: nowrap; } body.touch #ilHold { bottom: 37%; } @media (max-width: 600px) { body.touch #ilHold { bottom: max(37%, calc(env(safe-area-inset-bottom, 0px) + 236px)); } } #ilHold.warn div { border-color: #ff4b4b; }`);

/** His round: both sidewalks by the stands, over the tracks at each end (town metres). */
const ROUND = [[9.7, 34], [9.7, 70], [-9.7, 70], [-9.7, 36]];
export const NG = { on: () => false, p: null, i: 0, x: 0, z: 0, h: 0, beam: null, wait: 0, hold: null, force: null };
const _w = {};
function drop() { if (NG.p) { NG.p.obj.removeFromParent(); NG.p = null; } if (NG.beam) { NG.beam.removeFromParent(); NG.beam.geometry.dispose(); NG.beam.material.dispose(); NG.beam = null; } }
/** Is his light on this place (local metres)? In front of him, within its reach. */
export function lit(lx, lz) {
    if (NG.force != null) return NG.force;
    if (!NG.p) return false;
    const dx = lx - NG.x, dz = lz - NG.z, d = Math.hypot(dx, dz);
    return d < 1.2 || (d < 15 && (dx * Math.sin(NG.h) + dz * Math.cos(NG.h)) / d > 0.8);
}
export function tickGuard(dt) {
    if (!NG.on()) { if (NG.p) drop(); return; }
    if (!NG.p) {
        if (!models.npcMan) { ensureModels(["npcMan"]).catch(() => { }); return; }
        NG.p = spawnPerson("npcMan", { colors: { Top: "#37474F", Bottom: "#263238", Hair: "#9E9E9E" } }); NG.p.obj.name = "IlNightMan"; ctx.scene.add(NG.p.obj);
        [NG.x, NG.z] = ROUND[1]; NG.i = 2;
        const g = new THREE.ConeGeometry(3.1, 11, 14, 1, true); g.translate(0, -5.5, 0); g.rotateX(-Math.PI / 2);
        NG.beam = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#FFF1B8", transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, fog: false })); NG.beam.name = "IlNightBeam"; ctx.scene.add(NG.beam);
    }
    const [tx, tz] = ROUND[NG.i], dx = tx - NG.x, dz = tz - NG.z, d = Math.hypot(dx, dz);
    if (NG.wait > 0) NG.wait -= dt;
    else if (d < 0.2) { NG.i = (NG.i + 1) % ROUND.length; NG.wait = 1.6; }
    else { const s = Math.min(d, 1.7 * dt), want = Math.atan2(dx, dz); let a = want - NG.h; a = Math.atan2(Math.sin(a), Math.cos(a)); NG.h += a * Math.min(1, dt * 3); NG.x += dx / d * s; NG.z += dz / d * s; }
    toWorld(NG.x, NG.z, _w); NG.p.obj.position.set(_w.x, 0, _w.z);
    const e = toWorld(NG.x + Math.sin(NG.h), NG.z + Math.cos(NG.h), {}); NG.p.obj.rotation.y = Math.atan2(e.x - _w.x, e.z - _w.z);
    NG.p.update(dt, { walk: NG.wait > 0 ? 0 : 1.1 });
    NG.beam.position.set(_w.x + Math.sin(NG.p.obj.rotation.y) * 0.4, 1.25, _w.z + Math.cos(NG.p.obj.rotation.y) * 0.4); NG.beam.rotation.set(0.08, NG.p.obj.rotation.y, 0, "YXZ");
}
/** Hold ✋ for `secs` at { x, z } (local), facing { fx, fz }: o = { label, x, z, fx, fz, secs, extra(k) } */
export function hold(o) {
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, L = F && F.lulu;
    if (!L || NG.hold) return Promise.resolve("left");
    return new Promise(resolve => {
        const el = document.createElement("div"); el.id = "ilHold"; el.innerHTML = `<span>${o.label}</span><div><i></i></div>`; document.body.appendChild(el);
        const st = NG.hold = { k: 0, t: 0, tick: 0, lit: 0 }, f = toWorld(o.fx, o.fz, {}), bar = el.querySelector("i");
        const end = r => { if (!NG.hold) return; NG.hold = null; el.remove(); L.hand = null; resolve(r); };
        const ok = ctx.foot.script({
            hand: true, handWord: "hold", noPickups: true,
            update(dt, P) {
                st.t += dt; const on = lit(o.x, o.z), held = input.interactHeld || (NG.auto && !on); el.classList.toggle("warn", on);
                L.face(f.x, f.z, dt, 8); L.hand = { x: f.x, y: 1.75, z: f.z, w: held ? 1 : 0, lean: 0.05 }; L.update(dt, { walk: 0 });
                if (held) { st.k += dt / (o.secs || 2.4); if ((st.tick -= dt) < 0) { st.tick = 0.3; tone(210 + st.k * 160, 0.05, "square", 0.03); } st.lit = on ? st.lit + dt : 0; if (st.lit > 0.35) { rumble(0.7, 0.5, 250); tone(130, 0.35, "sawtooth", 0.08, 85); end("seen"); return false; } }
                bar.style.width = Math.min(100, st.k * 100) + "%"; if (o.extra) o.extra(st.k);
                if (st.k >= 1) { tone(700, 0.08, "triangle", 0.08); end("done"); return false; }
                if (P && (P.back || (st.t > 0.6 && !held && Math.hypot(input.moveX, input.moveY) > 0.5))) { P.back = false; end("left"); return false; }
                return true;
            },
            abort() { end("left"); },
        });
        if (!ok) end("left");
    });
}
hook("hud", dt => { try { tickGuard(dt || 1 / 60); } catch (e) { console.error("[ilstreet] guard", e); } });
export const dropGuard = drop;
