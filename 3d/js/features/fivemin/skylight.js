// features/fivemin/skylight.js — A LIGHT IN THE WET AIR OVER THE ROOFS, on one side: as far as it can be seen that's where a lamp is. For a drive on which nobody says anything (3.9): no arrow, no word, only a little more light there than elsewhere.
//   const S = skylight(color); S.tick(dt, k, x, z): k = how much (0…1, it comes and goes slowly), x z = the way there from the camera (world); S.k: how much there is; S.free()
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
/** far: how far away the air is that it stands in (m) · in, out: seconds it takes to come and to go */
export const SKY = { far: 700, high: 420, in: 5, out: 2.5 };
export function skylight(color = "#fff1d6") {
    const c = new THREE.Color(color), u = { k: { value: 0 }, to: { value: new THREE.Vector2(0, 1) }, c: { value: c } }, m = new THREE.Mesh(new THREE.CylinderGeometry(SKY.far, SKY.far, SKY.high, 48, 1, true), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: u,
        vertexShader: "varying float v;varying vec2 p;void main(){v=uv.y;p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: "varying float v;varying vec2 p;uniform float k;uniform vec2 to;uniform vec3 c;void main(){float q=max(0.,dot(normalize(p),to)),u=1.-v;gl_FragColor=vec4(c*k*(.52*pow(u,2.2)*pow(q,26.)+.16*pow(u,3.)*pow(q,5.)),1.);\n#include <colorspace_fragment>\n}" }));
    m.frustumCulled = false; m.renderOrder = -2; m.name = "smSkylight"; m.visible = false; ctx.scene.add(m);
    return { m, k: 0, n: 0, tick(dt, k, x, z) { this.k += Math.max(-dt / SKY.out, Math.min(dt / SKY.in, k - this.k)); u.k.value = this.k * this.k * (3 - 2 * this.k); m.visible = this.k > 0.004 || this.n++ < 3; /* (the first frames it's there with no light in it: then its shader is built before she drives, and not in the middle of the way) */ if (!m.visible) return; const l = Math.hypot(x, z) || 1; u.to.value.set(x / l, z / l); m.position.set(ctx.camera.position.x, SKY.high / 2 - 40, ctx.camera.position.z); }, free() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } };
}
