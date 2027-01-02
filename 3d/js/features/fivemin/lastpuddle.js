// features/fivemin/lastpuddle.js — THE LAST PUDDLE (chapter 3, the drive behind the truck): it lies in the parking lot on East 8th, before the doorstep nobody took out (lot.js), and in it stands a green door. Nobody says anything about it.
// There's no second picture drawn for it: the water follows each look down to where it comes up again, and asks a small painted door what it meets there. One draw, and nothing at all when it isn't in the picture.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { LOT } from "./lot.js";
/** In the lot's own metres: its middle (x, z out to the street) and how long and wide it is; how big the painted piece of wall is, in metres, and the height over the ground. */
export const LAST = { at: [1.0, 5.3], size: [10.6, 8.6], wall: [4.6, 4.4], y: 0.064 };
/** The door, a bulb over it, a piece of its wall and a box of flowers, as it was; toward its edges the wall is gone. */
function painted() {
    const n = 256, c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d"), [w, h] = LAST.wall, k = n / w, q = n / h, B = (col, cx, y0, bw, bh) => { x.fillStyle = col; x.fillRect(n / 2 + (cx - bw / 2) * k, n - (y0 + bh) * q, bw * k, bh * q); };
    B("#8a4a38", 0, 0, w, h); for (let j = 0; j < 30; j++) { x.fillStyle = `rgba(${j % 3 ? "60,26,18" : "190,120,96"},.20)`; x.fillRect(0, j * n / 30, n, 1.2); }
    B("#efe3c8", 0, 0, 1.75, 2.75); B("#2f7d4d", 0, 0.1, 1.35, 2.48); for (const [y, t] of [[0.3, 0.8], [1.35, 0.95]]) for (const s of [-0.31, 0.31]) { B("#1f5836", s, y, 0.48, t); B("#3a8f5b", s + 0.02, y, 0.42, t - 0.05); } B("#c9b79a", 0, 0, 2.2, 0.16); B("#a3532f", -1.55, 0, 0.7, 0.45);
    for (let j = 0; j < 7; j++) { x.fillStyle = ["#e2433c", "#f3c33c", "#ee7fa6", "#4f9a3c"][j % 4]; x.beginPath(); x.arc(n / 2 + (-1.84 + j * 0.1) * k, n - (0.56 + 0.1 * (j % 2)) * q, 5, 0, 7); x.fill(); }
    const dot = (cx, y, r, a, b) => { const g = x.createRadialGradient(n / 2 + cx * k, n - y * q, 0, n / 2 + cx * k, n - y * q, r * k); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, n, n); }; dot(0, 3.15, 1.3, "rgba(255,220,140,.75)", "rgba(255,200,110,0)"); x.fillStyle = "#fff3cf"; x.beginPath(); x.arc(n / 2, n - 3.15 * q, 0.15 * k, 0, 7); x.fill(); x.fillStyle = "#f0c34e"; x.beginPath(); x.arc(n / 2 + 0.52 * k, n - 1.28 * q, 0.07 * k, 0, 7); x.fill();
    x.globalCompositeOperation = "destination-in"; for (const [x0, y0, x1, y1] of [[0, 0, 0.16 * n, 0], [n, 0, 0.84 * n, 0], [0, 0, 0, 0.16 * n]]) { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "#000"); x.fillStyle = g; x.fillRect(0, 0, n, n); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** L: the lot (lot.js). → { m, at: where one looks, dispose } */
export function lastPuddle(L) {
    const t = painted(), [w, d] = LAST.size, u = { door: { value: t }, t: { value: 0 }, sky: { value: new THREE.Color("#b9c6d6") }, box: { value: new THREE.Vector4(LAST.at[0], LAST.at[1], w / 2, d / 2) }, sill: { value: new THREE.Vector2(LOT.sill[0], LOT.sill[1]) }, wall: { value: new THREE.Vector2(...LAST.wall) } };
    const mat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5,
        vertexShader: "varying vec3 p;varying vec3 eye;void main(){p=position;eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `uniform sampler2D door;uniform float t;uniform vec3 sky;uniform vec4 box;uniform vec2 sill,wall;varying vec3 p;varying vec3 eye;
const float tall=1.7;      // (the door is as tall in it as one remembers it: the lens is low, and there'd only be half of it)
float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
void main(){
  // its edge, as water leaves it
  vec2 e=p.xz/box.zw;float a=atan(e.y,e.x),r=length(e)+.05*sin(a*3.+1.)+.04*sin(a*5.+2.)+.02*sin(a*11.);float in_=.90-r;if(in_<-.06)discard;float w=smoothstep(0.,.014,in_),damp=smoothstep(-.06,.0,in_);
  vec3 v=p-eye;float d=length(v);v/=d;vec2 q=p.xz+box.xy;
  vec2 g=vec2(n2(q*1.6+vec2(t*.5,t*.2))-n2(q*1.6+vec2(.35-t*.3,t*.4)),n2(q*1.4+vec2(9.,t*.45))-n2(q*1.4+vec2(9.3,.3-t*.35)))*.010;
  vec3 k=normalize(vec3(v.x+g.x,-v.y+g.y*.5,v.z));
  vec3 c=mix(sky*vec3(.50,.64,.84),sky*vec3(.16,.32,.66),smoothstep(.02,.50,k.y));c*=.92+.16*n2(k.xz/(k.y+.15)*1.6);
  if(k.z<-.01){float s=(sill.y-q.y)/k.z;vec2 o=vec2(q.x+k.x*s-sill.x,k.y*s*tall)/wall;if(s>0.&&abs(o.x)<.5&&o.y<1.){vec4 b=texture2D(door,vec2(o.x+.5,o.y));c=mix(c,b.rgb*1.15,b.a);}}
  float graze=pow(1.-abs(v.y),2.5);c=mix(vec3(.030,.032,.038),c,clamp(.50+.5*graze,0.,1.));c+=.10*smoothstep(.03,.0,in_)*w;
  gl_FragColor=vec4(mix(vec3(.02,.02,.024),c,w),max(w*.97,damp*.45));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat), at = new THREE.Object3D(); m.name = "smLastPuddle"; m.position.set(LAST.at[0], LAST.y, LAST.at[1]); at.position.set(LOT.sill[0] - LAST.at[0], 0, -0.6); m.add(at); L.g.add(m);
    m.onBeforeRender = () => { u.t.value = ctx.time || 0; const f = ctx.scene.fog; if (f) u.sky.value.copy(f.color); };
    return { m, at, dispose() { m.removeFromParent(); m.geometry.dispose(); mat.dispose(); t.dispose(); } };
}
