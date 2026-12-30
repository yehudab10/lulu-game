// features/fivemin/cartmodel.js — THE COIN CART as it really looks (3d/blender/fivemin/cart.py). Two draws: the cart on a few bones, and the gold in it.
//   await cartReady();  const { g, body, flap, wheels, gold, cog } = cartModel();
// The same parts, names, places and measures as the gray box in cart.js had, so its tick() goes on as it was: g "smCart" on the ground, looking along +z · body: hops, leans · flap "smFlap", hinged at its upper edge ·
// wheels [FL, FR, BL, BR], "smWheelFL" …: each steers, its children[0] rolls (FL is the red one that squeaks) · gold "smGold": one unit wide and high, the cart scales it. The cog turns with the red wheel by itself.
// Not loaded yet: the same bones, and the cart appears on them when it's here. cartGlow(k): how much the gold shines by itself, 1 as it is.
import * as THREE from "three";
import { registerModels, ensureModels, models } from "../../models.js";
import { folkMaterial } from "./acting.js";
registerModels({ fiveCart: "fivemin/cart" });
export const cartReady = () => ensureModels(["fiveCart"]);
const AT = { FL: [0.19, 0.31], FR: [-0.19, 0.31], BL: [0.19, -0.31], BR: [-0.19, -0.31] }, R = 0.09, GLOW = { value: 1 };
export const cartGlow = k => { GLOW.value = k; };
let shape = null, coins = null, bones = null, mat = null;
/** one geometry for every cart there is: each point belongs to one bone */
function shapes() {
    if (shape) return; const root = models.fiveCart, a = root.getObjectByName("Cart"), b = root.getObjectByName("Gold"); shape = a.geometry; coins = b.geometry; bones = a.userData.bones; const n = shape.attributes.position.count, ix = new Uint8Array(n * 4), w = new Uint8Array(n * 4); let i = 0; bones.forEach(([, , c], k) => { for (const e = i + c; i < e; i++) { ix[i * 4] = k; w[i * 4] = 255; } });
    shape.setAttribute("skinIndex", new THREE.BufferAttribute(ix, 4)); shape.setAttribute("skinWeight", new THREE.BufferAttribute(w, 4, true)); for (const q of [shape, coins]) { q.setAttribute("stuff", q.attributes.uv); q.deleteAttribute("uv"); q.userData.kept = true; }
    // (gold: lit from below by all the other gold, and now and then one of them catches the light)
    mat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.32, roughness: 0.36, emissive: "#ffae2b" }); mat.name = "Coins"; mat.userData.shared = true;
    mat.onBeforeCompile = s => {
        s.uniforms.uGlow = GLOW; s.vertexShader = "attribute vec2 stuff;varying float vWho;varying vec3 vAt,vOut;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvWho=stuff.x;vOut=normal;vAt=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));");
        s.fragmentShader = `uniform float uGlow;varying float vWho;varying vec3 vAt,vOut;vec4 who;
vec3 h3(vec2 p){return fract(sin(vec3(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)),dot(p,vec2(419.2,371.9))))*43758.5453);}
` + s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
who=vec4(0.,0.,0.,vWho);if(vWho<.01){vec3 a=abs(normalize(vOut));float top=-9.,r=1.;
 for(int j=0;j<3;j++){float w=j==0?a.y-max(a.x,a.z):j==1?a.x-max(a.y,a.z):a.z-max(a.x,a.y);if(w<-.24)continue;vec2 q=(j==0?vAt.xz:j==1?vAt.zy+7.:vAt.xy+13.)/.062,c=floor(q);          // (three sides to draw on; where two meet, whole coins of the one lie over the other's)
 for(int i=0;i<9;i++){vec2 k=c+vec2(float(i%3)-1.,float(i/3)-1.);vec3 h=h3(k);float d=length(q-k-.5-(h.xy-.5)*.7)/.74,z=h.z+w*5.;if(d<1.&&z>top){top=z;r=d;who=vec4(h-.5,h.x*.9+.05);}}}
 float far=smoothstep(3.,8.,length(vViewPosition));diffuseColor.rgb*=mix(top<-8.?.34:(.74+.44*h3(who.xy*9.).x)*(r>.90?.62:r>.74?1.18:1.),.86,far);who.xyz*=1.-far;}`)
            .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal=normalize(normal+who.xyz*.75);")
            .replace("#include <emissivemap_fragment>", "float tw=pow(max(0.,sin(who.w*39.+dot(normalize(vViewPosition),vec3(13.,9.,5.))*(2.+who.w*3.))),30.);totalEmissiveRadiance*=(.36*diffuseColor.g+.8*tw*step(.01,who.w))*uGlow;");
    };
}
export function cartModel() {
    const bone = (n, up, x = 0, y = 0, z = 0) => { const b = new THREE.Bone(); b.name = n; b.position.set(x, y, z); up.add(b); return b; }, g = new THREE.Group(); g.name = "smCart";
    const body = bone("smBody", g), flap = bone("smFlap", body, 0, 0.62, 0.46), cog = bone("smCog", body, 0.262, 0.505, 0.300), wheels = Object.entries(AT).map(([n, [x, z]]) => { const f = bone("smWheel" + n, g, x, R, z); bone("smTire" + n, f); return f; }), gold = new THREE.Mesh(new THREE.BufferGeometry()); gold.name = "smGold"; gold.castShadow = gold.receiveShadow = true; body.add(gold);
    const red = wheels[0].children[0]; cog.updateMatrix = function () { this.rotation.x = red.rotation.x * 0.5; THREE.Object3D.prototype.updateMatrix.call(this); };
    const put = () => {
        shapes(); gold.geometry = coins; gold.material = mat; const list = [body, flap, cog, ...wheels, ...wheels.map(w => w.children[0])], m = new THREE.SkinnedMesh(shape, folkMaterial()); m.name = "smCartBody"; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.material.userData.shared = true;
        m.bind(new THREE.Skeleton(list, bones.map(([, p]) => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2]))), new THREE.Matrix4()); g.add(m); g.addEventListener("removed", () => m.skeleton.dispose());
    };
    if (models.fiveCart) put(); else cartReady().then(put); return { g, body, flap, wheels, gold, cog };
}
