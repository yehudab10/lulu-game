// features/fivemin/velvet.js — THE GREEN VELVET COUCH (season 2): 3.3 m long, front to +z, feet on the ground, the seat 0.50 high. couch() → c. Made in 3d/blender/fivemin/velvet.py: one draw (the slings: one more). Not used by the game yet.
//   c.obj
//   c.press(i, x, z, depth, r)     somebody sits at (x, z): a dent of so many metres, r wide. i: 0 … 3, whose. depth 0: gone. (couple.js does it by itself; lounge() too)
//   c.slings(on)     two straps under it, up to a ring at (0, RING, 0): that's where the hook goes in
//   lounge(lulu, c, side = 1)     Lulu full length on it, her head at that end, and there's room left
import * as THREE from "three";
import { registerModels, ensureModels, models } from "../../models.js";
registerModels({ fiveVelvetcouch: "fivemin/velvetcouch", fiveVelvetslings: "fivemin/velvetslings" });
export const readyCouch = () => ensureModels(["fiveVelvetcouch", "fiveVelvetslings"]), RING = 2.70, SEAT = 0.505;
const V = THREE.Vector3;
/** Velvet: dark where one looks straight into it, light along every edge, and lying a little differently wherever a hand went over it. */
function velvet(dents) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }); m.name = "Velvet";
    m.onBeforeCompile = s => {
        s.uniforms.uDent = { value: dents };
        s.vertexShader = "attribute vec2 stuff;varying float vKd;varying vec3 vRest;uniform vec4 uDent[4];\n" + s.vertexShader
            .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
float dW=smoothstep(.34,.49,position.y)*step(position.y,.56)*step(-.30,position.z),dY=0.;vec2 dG=vec2(0.);for(int i=0;i<4;i++){vec2 q=position.xz-uDent[i].xy;float r=max(uDent[i].w,.01),e=uDent[i].z*exp(-dot(q,q)/(r*r));dY-=e;dG+=e*2.*q/(r*r);}
objectNormal=normalize(objectNormal-vec3(dG.x,0.,dG.y)*dW*step(.2,objectNormal.y));`)
            .replace("#include <begin_vertex>", "#include <begin_vertex>\nvKd=stuff.y;vRest=position;transformed.y+=dY*dW;");
        s.fragmentShader = `varying float vKd;varying vec3 vRest;
float vh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vh(i),vh(i+vec2(1.,0.)),f.x),mix(vh(i+vec2(0.,1.)),vh(i+1.),f.x),f.y);}
` + s.fragmentShader
            .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nint kd=int(vKd+.5);roughnessFactor=kd==5?.32:kd==6?.36:.92;")
            .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
if(kd==28){float n=clamp(dot(normal,normalize(vViewPosition)),0.,1.),e=pow(1.-n,2.1);vec2 q=vec2(vRest.x,vRest.y*1.2+vRest.z);float hand=vn(q*vec2(3.1,6.3)+vn(q*2.)*2.),fine=(vn(q*vec2(210.,170.))-.5)*(1.-smoothstep(.3,1.2,fwidth(q.x)*210.));
diffuseColor.rgb*=.70+.20*smoothstep(.25,.75,hand)+.22*fine+1.9*e;diffuseColor.rgb+=vec3(.13,.21,.09)*e;}
else if(kd==5)totalEmissiveRadiance+=diffuseColor.rgb*.14;`);
    };
    m.customProgramCacheKey = () => "velvet"; return m;
}
function part(src, name, mat) { let g; src.traverse(o => { if (o.isMesh) g = o.geometry; }); if (!g.attributes.stuff) { g.setAttribute("stuff", g.attributes.uv); g.deleteAttribute("uv"); } g.userData.kept = true; const m = new THREE.Mesh(g, mat); m.name = name; m.castShadow = m.receiveShadow = true; return m; }
class Couch {
    constructor() { this.dents = [0, 0, 0, 0].map(() => new THREE.Vector4(0, 0, 0, 0.2)); this.obj = new THREE.Group(); this.obj.name = "VelvetCouch"; this.mat = velvet(this.dents); this.obj.add(this.mesh = part(models.fiveVelvetcouch, "VelvetCouch", this.mat)); this.straps = null; }
    press(i, x, z, depth, r = 0.19) { this.dents[i].set(x, z, depth, r); return this; }
    slings(on = true) { if (on && !this.straps) this.obj.add(this.straps = part(models.fiveVelvetslings, "Slings", this.mat)); if (this.straps) this.straps.visible = !!on; return this; }
    dispose() { this.mat.dispose(); this.obj.removeFromParent(); }
}
export const couch = () => new Couch();
const LIE = { stiff: true, sit: true, hips: [0, 0, 0], spine: [0.04, 0, 0], chest: [0.06, 0, 0], neck: [0.20, 0, 0], head: [0.16, 0, 0], fL: [0.030, 0.02, 0.03, 0.25, 0.55], fR: [-0.035, 0.02, 0.09, 0.15, 0.55], L: { h: [0.13, 1.42, -0.06], e: [1, 0.1, -0.1], f: [-0.8, 0.3, -0.1], p: [0, 0, 1], g: 0.3 }, R: { h: [-0.13, 1.40, -0.07], e: [-1, 0.1, -0.1], f: [0.8, 0.3, -0.1], p: [0, 0, 1], g: 0.3 } };
export function lounge(l, c, side = 1) {
    l.def.poses.lounge = LIE; l.pose("lounge", 0); const o = l.obj; o.rotation.set(0, 0, 0); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V(0, 0, side), new V(side, 0, 0), new V(0, 1, 0).multiplyScalar(1)));
    if (o.quaternion.lengthSq() < 0.5) o.quaternion.identity(); o.position.set(-side * 0.55, SEAT + 0.13, 0.06); c.obj.add(o); c.press(0, side * 0.22, 0.06, 0.030, 0.26); c.press(1, side * 0.95, 0.06, 0.020, 0.17); return l;
}
