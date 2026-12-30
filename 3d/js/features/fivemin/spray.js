// features/fivemin/spray.js — what the wheels throw up, seen from as near as the story's lens is: fine and as dark as the hour. The game's own puffs (car.js, atmos/weather.js) are made to be seen in passing; stood behind for a minute, upright and at night, they were white balls. Only on the story's page.
import { ctx, hook } from "../../core/ctx.js";
export const SPRAY = { smoke: 0.34, mist: 0.2, night: 0.66 };          // how big, of what the game draws; and how much darker in the night
let mist = null, fx = null, next = 0; const dim = () => 1 - SPRAY.night * Math.min(1, (ctx.atmos && ctx.atmos.night) || 0);
hook("prerender", dt => {
    const f = ctx.car && ctx.car.fx; if (f && f !== fx) { fx = f; const e = f.emit; f.emit = function (x, y, z, vx, vy, vz, size, life, c) { const k = dim(); e.call(this, x, y, z, vx, vy, vz, size * SPRAY.smoke, life, [c[0] * k, c[1] * k, c[2] * k]); }; }
    if (!mist) { if ((next -= dt) > 0) return; next = 1; mist = ctx.scene.children.find(o => o.isPoints && o.material.uniforms && o.material.uniforms.uHalfH && o.geometry.attributes.aCol) || null; }
    if (mist && ctx.renderer) mist.material.uniforms.uHalfH.value = ctx.renderer.domElement.height / 2 * SPRAY.mist;
}, 5);
