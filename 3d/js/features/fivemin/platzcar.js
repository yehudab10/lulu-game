// features/fivemin/platzcar.js — COMMISSIONER PLATZ'S CAR (season 2): small, old, gray, waxed. platzCar() → c. Made in 3d/blender/fivemin/platzcar.py: two draws, the car and its glass. Not used by the game yet.
//   c.obj          front to +z, the wheels on the ground, the driver's side x > 0. 3.3 long, 1.5 wide, 1.5 high
//   c.driver, c.passenger, c.back    empty groups to put somebody in: platz().in(c, "driver"), luluIn(lulu, c)
//   c.door(1 | -1, k) · c.trunk(k) · c.glove(k)     0 shut … 1 open (c.open.… holds where they are; ease it yourself or c.to("doorL", 1, .6))
//   c.steer (-1 … 1) · c.roll += metres driven · c.lights(0 … 1, inside 0 … 1) · c.blink = 0 | 1 (left) | -1 (right) | 2 (both) · c.brake · c.speed (the needle, 0 … 1) · c.clock(hours, minutes)
//   c.glazed(false)     no glass, for a camera right before the windshield
//   c.sky({ top, low, ground, gloss })     what the wax and the glass show: the same colours as the scene's sky. At night: dark ones
//   c.update(dt) once a picture
import * as THREE from "three";
import { registerModels, ensureModels, models } from "../../models.js";
import * as SK from "three/addons/utils/SkeletonUtils.js";
registerModels({ fivePlatzcar: "fivemin/platzcar" });
export const readyCar = () => ensureModels(["fivePlatzcar"]);
const V = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), PI = Math.PI;
const ENV = `uniform vec3 uTop,uLow,uGround;uniform float uGloss;
vec3 pcEnv(vec3 r){float h=r.y;vec3 c=mix(uLow,uTop,smoothstep(.02,.55,h));return mix(uGround,c,smoothstep(-.06,.03,h));}
`, REFL = "vec3 pcV=normalize(vViewPosition),pcR=inverseTransformDirection(reflect(-pcV,normal),viewMatrix);float pcF=pow(1.-clamp(dot(normal,pcV),0.,1.),4.);";
/** the wax: a sky above, the street below, as three colours */
function look(U) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }); m.name = "PlatzCar";
    m.onBeforeCompile = s => {
        Object.assign(s.uniforms, U); s.vertexShader = "attribute vec2 stuff;varying float vKd;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvKd=stuff.y;");
        s.fragmentShader = "varying float vKd;uniform float uLamp,uIn,uL,uR,uStop;\n" + ENV + s.fragmentShader
            .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nint kd=int(vKd+.5);roughnessFactor=kd==20?.30:kd==21?.22:kd==6||(kd>21&&kd<27)?.32:kd==27?.70:kd==2?.95:roughnessFactor;")
            .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
{${REFL}vec3 e=pcEnv(pcR);if(kd==20)totalEmissiveRadiance+=e*(.10+.62*pcF)*uGloss*smoothstep(.0,.25,vColor.r+vColor.g);else if(kd==21){diffuseColor.rgb*=.42;totalEmissiveRadiance+=e*(.42+.5*pcF)*uGloss*smoothstep(.0,.4,vColor.g);}
else if(kd==22)totalEmissiveRadiance+=diffuseColor.rgb*(.18+1.6*uLamp)+e*.12*uGloss;else if(kd==23)totalEmissiveRadiance+=diffuseColor.rgb*(.10+.9*uLamp+2.2*uStop);else if(kd==24)totalEmissiveRadiance+=diffuseColor.rgb*(.12+2.4*uL);else if(kd==25)totalEmissiveRadiance+=diffuseColor.rgb*(.12+2.4*uR);else if(kd==26)totalEmissiveRadiance+=diffuseColor.rgb*(.10+1.1*uIn);}`);
    };
    m.customProgramCacheKey = () => "platzcar"; return m;
}
function pane(U) {
    const m = new THREE.MeshStandardMaterial({ color: "#cfe0e4", roughness: 0.08, transparent: true, opacity: 0.06, depthWrite: false }); m.name = "PlatzGlass";
    m.onBeforeCompile = s => {
        Object.assign(s.uniforms, U); s.vertexShader = "attribute vec2 stuff;varying float vSt;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvSt=stuff.x;");
        s.fragmentShader = "varying float vSt;\n" + ENV + s.fragmentShader.replace("#include <opaque_fragment>", `{${REFL}vec3 e=pcEnv(pcR);float a=fract(vSt*1.15+.12),st=smoothstep(.30,.36,a)*(1.-smoothstep(.52,.60,a))+.6*smoothstep(.66,.69,a)*(1.-smoothstep(.72,.75,a));float k=clamp(.03+.62*pcF+.12*st,0.,.8)*uGloss;outgoingLight=mix(outgoingLight,e,k/(k+diffuseColor.a));diffuseColor.a=clamp(diffuseColor.a+k,0.,1.);}
#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => "platzglass"; return m;
}
const _q = new THREE.Quaternion(), CLOSE = { doorL: 0, doorR: 0, trunk: 0, glove: 0 };
class Car {
    constructor() {
        const root = SK.clone(models.fivePlatzcar), U = this.U = { uTop: { value: new THREE.Color("#8fc4ee") }, uLow: { value: new THREE.Color("#f3f6f4") }, uGround: { value: new THREE.Color("#4b4a4c") }, uGloss: { value: 1 }, uLamp: { value: 0 }, uIn: { value: 0 }, uL: { value: 0 }, uR: { value: 0 }, uStop: { value: 0 } };
        this.obj = new THREE.Group(); this.obj.name = "PlatzCar"; this.obj.add(root); this.B = {}; this.mats = [look(U), pane(U)]; root.traverse(o => { if (o.userData && o.userData.axis) this.axis = new V(...o.userData.axis); if (o.isBone) this.B[o.name] = o; if (!o.isMesh) return; const g = o.geometry, gl = o.name === "Glass"; if (!g.attributes.stuff) { g.setAttribute("stuff", g.attributes.uv); g.deleteAttribute("uv"); } g.userData.kept = true; o.frustumCulled = false; o.material = this.mats[gl ? 1 : 0]; o.castShadow = !gl; o.receiveShadow = !gl; if (gl) { o.renderOrder = 3; this.pane = o; } else this.mesh = o; });
        const at = (n, x, y, z) => { const g = this[n] = new THREE.Group(); g.name = "Seat_" + n; g.position.set(x, y, z); this.B.body.add(g); g.position.sub(this.B.body.position); return g; }; at("driver", 0.33, 0.275, -0.10); at("passenger", -0.33, 0.275, -0.10); at("back", 0, 0.445, -0.78);
        this.rim = new V(0.33, 0.835, 0.275); this.steer = 0; this.roll = 0; this.blink = 0; this.brake = 0; this.speed = 0; this.t = 0; this.open = Object.assign({}, CLOSE); this.go = {}; this.clock(4, 2); this.update(0);
    }
    door(side, k) { this.open[side > 0 ? "doorL" : "doorR"] = k; return this; }
    trunk(k) { this.open.trunk = k; return this; }
    glove(k) { this.open.glove = k; return this; }
    /** "doorL", "doorR", "trunk", "glove": there in `secs` (update brings it) */
    to(what, k, secs = 0.6) { this.go[what] = { from: this.open[what], k, t: 0, secs }; return this; }
    /** without its glass, for a camera that looks in through the windshield */
    glazed(on = true) { this.pane.visible = on; return this; }
    lights(k, inside = k * 0.6) { this.U.uLamp.value = k; this.U.uIn.value = inside; return this; }
    sky(o) { for (const [k, u] of [["top", "uTop"], ["low", "uLow"], ["ground", "uGround"]]) if (o[k]) this.U[u].value.set(o[k]); if (o.gloss !== undefined) this.U.uGloss.value = o.gloss; return this; }
    clock(h, m) { this.B.hourhand.rotation.z = ((h % 12) + m / 60) / 12 * 2 * PI; this.B.minutehand.rotation.z = m / 60 * 2 * PI; return this; }
    update(dt) {
        this.t += dt; const B = this.B, O = this.open; for (const n in this.go) { const g = this.go[n]; g.t = Math.min(1, g.t + dt / g.secs); O[n] = g.from + (g.k - g.from) * g.t * g.t * (3 - 2 * g.t); if (g.t >= 1) delete this.go[n]; }
        B.doorL.rotation.y = -O.doorL * 1.12; B.doorR.rotation.y = O.doorR * 1.12; B.trunk.rotation.x = O.trunk * 1.05; B.glove.rotation.x = -O.glove * 1.45;
        B.steer.quaternion.copy(_q.setFromAxisAngle(this.axis, this.steer * 1.9)); const a = this.roll / 0.27; for (const n of ["wheelFL", "wheelFR", "wheelRL", "wheelRR"]) { B[n].rotation.order = "YXZ"; B[n].rotation.set(a, n[5] === "F" ? this.steer * 0.48 : 0, 0); }
        B.needle.rotation.z = -2.2 + 4.4 * clamp(this.speed); const on = this.blink && this.t % 0.84 < 0.42 ? 1 : 0; this.U.uL.value = this.blink === 1 || this.blink === 2 ? on : 0; this.U.uR.value = this.blink === -1 || this.blink === 2 ? on : 0; this.U.uStop.value = this.brake; return this;
    }
    dispose() { for (const m of this.mats) m.dispose(); this.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); this.obj.removeFromParent(); }
}
export const platzCar = () => new Car();
