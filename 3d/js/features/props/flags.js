// 🎞️ City hall's two flags WAVE (ci/animate — they were stiff boxes baked into the hall's merged model). Real cloth now:
// a plane per flag beside each pole top, rippling in the vertex shader (more toward the free end, a little droop), one
// shared clock. The hall model (cityhall/models.js) no longer bakes the boxes; these stand exactly where they were.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { needs } from "../../core/ahead.js";

const FL = { group: null, town: null };
const U = { uT: { value: 0 } };
const GEO = new THREE.PlaneGeometry(1.7, 1.1, 12, 3).rotateY(-Math.PI / 2).translate(0, 0, 0.85);    // (the hoist edge at z 0, the fly end at z 1.7)
const MATS = new Map();
function flagMat(color) {
    if (MATS.has(color)) return MATS.get(color);
    const m = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.85 });
    m.onBeforeCompile = sh => {
        sh.uniforms.uT = U.uT;
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;")
            .replace("#include <begin_vertex>", `vec3 transformed = position;
float fl = clamp(position.z / 1.7, 0.0, 1.0);
transformed.x += sin(position.z * 3.1 - uT * 5.2 + position.y * 1.2) * 0.14 * fl + sin(uT * 1.3) * 0.05 * fl;
transformed.y -= 0.06 * fl * fl;`);
    };
    m.customProgramCacheKey = () => "propsFlag1";
    MATS.set(color, m);
    return m;
}
needs("play", () => new THREE.Mesh(GEO, flagMat("#C62828")));
function build() {
    drop();
    const T = ctx.town, sp = T && T.active && T.spot && T.spot("cityhall");
    if (!sp || sp.cx == null) return;
    const g = new THREE.Group();
    g.name = "PropsFlags";
    g.position.set(sp.cx, 0, sp.cz); g.rotation.y = sp.rot || 0;
    for (const [sx, fc] of [[-1, "#C62828"], [1, "#1565C0"]]) {
        const f = new THREE.Mesh(GEO, flagMat(fc));
        f.position.set(sx * 8.2, 8.2, 7.05); f.castShadow = true; f.frustumCulled = false;
        f.name = "PropsFlag"; g.add(f);
    }
    ctx.scene.add(g);
    FL.group = g; FL.town = T.id;
}
function drop() { if (FL.group && FL.group.parent) FL.group.parent.remove(FL.group); FL.group = null; FL.town = null; }
on("town:enter", build);
on("town:leave", drop);
hook("tick", dt => { U.uT.value += ctx.stillInfo && ctx.stillInfo.on ? 0 : dt || 0; if (FL.group && !(ctx.town && ctx.town.active && ctx.town.id === FL.town)) drop(); });
export const flags = FL;
