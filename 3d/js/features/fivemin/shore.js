// features/fivemin/shore.js — THE SHEET FROM CLOSE BY: what stands round the empty highway when one isn't above it. The tower at its foot with its light going round, the sky it's dark in.
// The same place and the same lamp as in sheet.js (LAMP); the road itself is drawn there.
//   const w = makeShore(S); w.tick(dt, a, cam, k): a: which way the light points, k: 0 down here … 1 straight above (then there's nothing of it to be seen)
import * as THREE from "three";
import * as P from "./props.js";
import { LAMP, at } from "./sheet.js";
import { cone, wallR } from "./storm.js";
import { gfx } from "../../core/quality.js";
/** How high the lamp is (m); how far the light leans down: it meets the road a good way off (rad). */
export const TOWER = { lamp: 26.4, lean: 0.085 };
const TAU = Math.PI * 2, V3 = THREE.Vector3;
/** The sun coming up over the sea, ahead on the left (5.6 only; uDawn 0: nothing of it, and nobody else's sky is another one). The same sky as over the lighthouse (holdset.js), seen from down here. */
const DAWN = `uniform float uDawn;uniform vec3 uSun;vec3 dawning(vec3 d){float u=max(0.,d.y),k=.5+.5*dot(d.xz/(length(d.xz)+1e-4),vec2(.60,-.80)),q=k*k*k;vec3 c=mix(mix(vec3(.26,.19,.27),vec3(.92,.29,.055),q),mix(vec3(.13,.14,.26),vec3(.52,.20,.18),q),smoothstep(0.,.17,u));return mix(c,vec3(.050,.085,.19),smoothstep(.07,.60,u));}
`;
export function makeShore(S) {
    const set = S.set, g = new THREE.Group(); g.name = "smShore"; set.scene.add(g); const own = o => { o.traverse(q => { if (q.isMesh || q.isPoints) { set.own(q.geometry, q.material); q.frustumCulled = false; } }); return o; }, add = (o, to = g) => { to.add(own(o)); return o; };
    // the sky: as good as black, a little less so where the sea ends; and stars, as many as there are when nobody has a lamp on
    const sky = add(new THREE.Mesh(new THREE.SphereGeometry(600, 24, 14), new THREE.ShaderMaterial({ uniforms: { uDawn: S.U.uDawn, uSun: S.U.uSun }, side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 p;${DAWN}void main(){vec3 d=normalize(p);float u=max(0.,d.y);vec3 c=mix(vec3(.0050,.0078,.0165),vec3(.0014,.0024,.0064),smoothstep(0.,.45,u))+vec3(.007,.011,.016)*exp(-u*13.)*smoothstep(.5,-.8,d.z);if(uDawn>0.){float s=max(0.,dot(d,normalize(uSun)));c=mix(c,dawning(d)+vec3(.75,.27,.05)*pow(s,32.)*.55+vec3(5.,2.9,1.1)*smoothstep(.9991,.9994,s),uDawn);}gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` }))); sky.renderOrder = -9;
    { const n = gfx.tier === "low" ? 420 : 900, p = new Float32Array(n * 3), k = new Float32Array(n); let s = 41; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const a = r() * TAU, y = 0.02 + r() ** 1.35 * 0.9, q = Math.sqrt(Math.max(0, 1 - y * y)); p.set([Math.cos(a) * q * 560, y * 560, Math.sin(a) * q * 560], i * 3); k[i] = 0.3 + r() ** 5 * 1.7; }
        const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.BufferAttribute(p, 3)); q.setAttribute("k", new THREE.BufferAttribute(k, 1)); S.U.uPx = { value: 1 }; const m = new THREE.Points(q, new THREE.ShaderMaterial({ uniforms: { uT: S.U.uT, uPx: S.U.uPx, uDawn: S.U.uDawn }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "attribute float k;uniform float uT,uPx,uDawn;varying float a;void main(){a=k*(.75+.25*sin(uT*(1.+k)+k*50.))*(1.-uDawn);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=uPx*(2.1+k*1.7);}", fragmentShader: "varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.85,.91,1.)*a*smoothstep(.5,.1,r),1.);}" })); m.renderOrder = -8; sky.add(own(m)); }
    // the tower (its bands, its gallery, its little roof: storm.js has the same one from right beside it)
    const T = new THREE.Group(); T.position.copy(at(LAMP.u, LAMP.v)); g.add(T); const cv = document.createElement("canvas"); cv.width = 256; cv.height = 1024;
    { const x = cv.getContext("2d"); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "#e9e5da" : "#a92f27"; x.fillRect(0, 1024 - (i + 1) * 128, 256, 129); } for (let y = 0; y < 1024; y += 32) { x.fillStyle = "rgba(10,8,12,.18)"; x.fillRect(0, y, 256, 2); } for (let i = 0; i < 20; i++) { const y = (i * 157) % 900, q = x.createLinearGradient(0, y, 0, y + 170); q.addColorStop(0, "rgba(70,40,24,.34)"); q.addColorStop(1, "rgba(70,40,24,0)"); x.fillStyle = q; x.fillRect((i * 97) % 256, y, 4 + i % 5, 170); } }
    const tex = set.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4; const dim = (c, o) => P.M(c, Object.assign({ roughness: 0.7 }, o)), iron = dim("#23262d"), wall = add(new THREE.Mesh(new THREE.CylinderGeometry(wallR(24), wallR(1.2), 22.8, 36, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, color: "#8d8f98", emissive: "#5a6480", emissiveMap: tex, emissiveIntensity: 0.17 })), T); wall.position.y = 12.6;
    add(P.cyl(3.5, 4.6, 1.3, P.M("#5c5a57", { roughness: 0.8, emissive: "#20242e", emissiveIntensity: 0.5 }), 0, 0.6, 0, 28), T); add(P.cyl(3.15, 2.0, 0.5, iron, 0, 24.2, 0, 28), T); add(P.cyl(3.15, 3.15, 0.16, iron, 0, 24.52, 0, 28), T); const door = add(P.box(0.12, 2.1, 1.1, dim("#5b2019"), 3.18, 2.25, 0), T); door.rotation.z = 0.056;
    for (const y of [25.05, 25.55]) { const q = add(new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.035, 5, 40), iron), T); q.rotation.x = Math.PI / 2; q.position.y = y; } for (let k = 0; k < 14; k++) add(P.box(0.05, 1, 0.05, iron, Math.cos(k / 14 * TAU) * 3.05, 25.05, Math.sin(k / 14 * TAU) * 3.05), T); for (let k = 0; k < 8; k++) add(P.box(0.09, 3.3, 0.09, iron, Math.cos((k + 0.5) / 8 * TAU) * 2.45, 26.25, Math.sin((k + 0.5) / 8 * TAU) * 2.45), T);
    const roof = add(new THREE.Mesh(new THREE.ConeGeometry(2.75, 1.9, 24), dim("#6e211b")), T); roof.position.y = 28.85; const room = add(new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 2.7, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#ffcf7c", transparent: true, opacity: 0.30, side: THREE.DoubleSide, depthWrite: false })), T); room.position.y = 26.3; const lamp = add(new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 4.8, 2.8) })), T); lamp.position.y = TOWER.lamp;
    // what it throws
    const head = new THREE.Group(); head.position.y = TOWER.lamp; T.add(head); const beam = add(cone(300, 0.7, 17, 0.26, "#ffe6ae", 1), head); beam.rotation.x = TOWER.lean;
    const glare = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "varying vec2 p;void main(){p=uv*2.-1.;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*length(modelMatrix[0].xyz);m.z+=3.;gl_Position=projectionMatrix*m;}", fragmentShader: "uniform float k;varying vec2 p;void main(){float r=length(p),a=exp(-r*r*7.)*.8+exp(-r*r*60.)*1.4;a*=smoothstep(1.,.6,r);gl_FragColor=vec4(vec3(1.,.86,.58)*a*k,1.);}" })), T); glare.position.y = TOWER.lamp; glare.renderOrder = 5;
    const sun = new THREE.DirectionalLight("#ffdf9f", 0); sun.position.copy(T.position).setY(TOWER.lamp); sun.target.position.set(LAMP.u + 40, 0, 0); set.scene.add(sun, sun.target); const _d = new V3();
    return { g, T, sun,
        /** by how much the light points at a place on the road, 0 … 1 */
        on(a, u, v, wide = LAMP.wide * 1.6) { const d = Math.atan2(-(v - LAMP.v), u - LAMP.u) - a, w = Math.atan2(Math.sin(d), Math.cos(d)); return Math.exp(-w * w / (wide * wide)); },
        /** f: [u, v] of those who stand in it */
        tick(dt, a, cam, k, f) {
            g.visible = k < 0.995; sun.intensity = g.visible ? 5.5 * this.on(a, f[0], f[1]) * (1 - k) : 0; if (!g.visible) return; sky.position.copy(cam.position); S.U.uPx.value = innerHeight / 844 * Math.min(2, devicePixelRatio || 1); head.rotation.y = Math.PI / 2 - a; _d.set(f[0], 0.8, -f[1]); sun.target.position.copy(_d);
            const e = this.on(a, cam.position.x, -cam.position.z, 0.22); glare.scale.setScalar(9 + 34 * e * e); glare.material.uniforms.k.value = 0.5 + 0.7 * e;
        } };
}
