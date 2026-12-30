// features/fivemin/crowd.js — A CROWD (season 2): the sidewalk full of people, seen from above or from across the street. crowd({ n, area, cast }) → c. One mesh (3d/blender/fivemin/crowd.py), one draw for each way of being dressed: ten for a hundred people, and one more for each of the cast. Not used by the game yet.
//   crowd({ n: 100, area: [x0, x1, z0, z1], things: [{ x, z, r } | { x, z, w, d, ry, sit }], cast: ["barber", …], seed, shadow: true })
//     area: where they walk, metres. things: what stands there (they walk between it, stop and look at it; sit: 0.47 = somebody may sit down on it)
//     cast: a name, or { name, p: its parts, top, bottom, hair, acc, skin, s } for somebody new. By name: barber (waves) · paddler · brother1 … brother5 · popcorn (paper hat) · bellboy · sorry (both hands at her face). c.cast.barber = a person as below; they stay where they're put: c.put(person, x, z, yaw)
//   c.first(point, near)       ONE looks up at `point` (a world point): whoever's nearest to near = [x, z], else somebody in the middle. Returns the person
//   c.all(point, secs = 2.4)   then all of them, from the first one outward like a ring in water; mouths fall open, some point, some shade their eyes. c.back() they go on shopping
//   c.wave(person, secs) · c.push = [{ x, z, r }]  they step aside for it and close up behind it (each picture; a truck, a hook, Lulu running)
//   c.set(person | "all", { stride, pitch, yaw, armL, armR, sit, gape, lean }, secs)      anything else: arms 0 hanging … 1.57 straight ahead … 3 up. "free" to let go: c.free(person | "all")
//   person: { x, z, y, yaw, … }: y for a roof or a step. c.update(dt)
import * as THREE from "three";
import { registerModels, ensureModels, models } from "../../models.js";
registerModels({ fiveCrowd: "fivemin/crowd" });
export const readyCrowd = () => ensureModels(["fiveCrowd"]);
const PARTS = ["body", "trousers", "dress", "short", "bob", "bun", "tail", "cloud", "wreath", "cap", "sunhat", "paperhat", "pillbox", "scarf", "fedora", "beard", "mustache", "glasses", "bag", "paddle", "apron", "blouse", "coat"];
const M = "body trousers blouse ", W = "body dress ";
/** how many of a hundred, what they've got on */
const LOOKS = [[20, M + "short"], [12, M + "short cap"], [8, M + "wreath mustache glasses"], [7, "body trousers coat fedora beard"], [15, W + "bob"], [9, W + "bun bag"], [10, M + "cloud"], [6, W + "scarf"], [5, W + "sunhat bob"], [8, M + "tail", 1]];
const CAST = { barber: { p: "body trousers coat short mustache", top: "#f7f3ea", hair: "#2c2220", acc: "#3f7fb8", bottom: "#3a3d45" }, paddler: { p: M + "wreath cap beard paddle", top: "#d9a33a", hair: "#e4e0da", acc: "#2f4f78", bottom: "#4a5a50", s: 0.96, armR: 0.35 }, popcorn: { p: M + "paperhat short apron", top: "#d8483a", hair: "#5a3a26", bottom: "#33415c" }, bellboy: { p: M + "pillbox short", top: "#b3262f", acc: "#b3262f", hair: "#3a2a20", bottom: "#2a2430", s: 0.94 }, sorry: { p: W + "bob bag", top: "#8a5ab0", bottom: "#8a5ab0", hair: "#4a2c1c", acc: "#e8b43a", armL: 2.45, armR: 2.45, lean: 0.12 } };
for (let i = 1; i <= 5; i++) CAST["brother" + i] = { p: M + "short", top: ["#e0782c", "#e8b43a", "#4f9a62", "#3f7fb8", "#c94f64"][i - 1], hair: "#7a3f1c", bottom: "#5a5148", skin: "#efbd98", s: [1.08, 1.04, 1, 0.93, 0.84][i - 1] };
const SKINS = ["#f2c9a6", "#e9b88f", "#d9a077", "#c48a60", "#a56c49", "#8a5638", "#6e4530", "#efbd98"], HAIRS = ["#2a1c18", "#3f2b23", "#5a3a26", "#7a4a26", "#a8703a", "#c9a05a", "#8f8a86", "#d4d0ca", "#1d1718"], TOPS = ["#e2653a", "#f0b53a", "#4f9a62", "#3f7fb8", "#c94f64", "#f3ead6", "#7a5aa8", "#2f8c98", "#a9d3ea", "#d98aa0", "#d8d2c4", "#8c2f3c"], LOWS = ["#33415c", "#4a5a50", "#5a5148", "#7a6a52", "#2f3036", "#cdb48a", "#48607e"], DRESS = ["#e2567a", "#f4b93c", "#3f7fb8", "#4f9a62", "#e2653a", "#f3ead6", "#8a5ab0", "#2f8c98", "#c0392f", "#a9d3ea"], ACCS = ["#c0392f", "#2f4f78", "#e8b43a", "#f6efdf", "#4f9a62", "#e2653a"], SHOES = ["#2a2420", "#6b4a30", "#f3ead6", "#a03a2c"];
const GL = `
attribute vec2 stuff;attribute vec4 iA,iB,iC,iD;
vec3 cwCol(float c){vec3 v=vec3(floor(c/65536.),mod(floor(c/256.),256.),mod(c,256.))/255.;v=v*v*(v*.32+.68);return mix(v,vec3(dot(v,vec3(.3,.59,.11))),.16);}
void cwX(inout vec3 p,inout vec3 n,float y,float z,float a){float c=cos(a),s=sin(a);vec2 d=p.yz-vec2(y,z);p.yz=vec2(y,z)+vec2(d.x*c-d.y*s,d.x*s+d.y*c);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
void cwMove(inout vec3 p,inout vec3 n){
int j=int(mod(stuff.x+.5,16.));float w=iA.x,amp=iA.y,sw=sin(w)*amp,sit=iB.z,gape=iB.w;bool up=j==0||j==1||j==2||j==3||j==7||j==8;
if(j==8){p.y=1.385+(p.y-1.385)*(1.+4.*gape)-.020*gape;p.x*=1.-.30*gape;p.z-=.05*max(0.,1.375-p.y);}
if(j==7){float bl=step(.965,fract(iD.y*.013+cwT*.23+iC.z*.0137));p.y=1.485+(p.y-1.485)*(1.+.22*gape)*(1.-.92*bl);}
if(j==1||j==7||j==8){p=vec3(0.,1.30,0.)+(p-vec3(0.,1.30,0.))*iD.z;cwX(p,n,1.33,-.01,iA.z);float c=cos(iA.w),s=sin(iA.w);p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c);n.xz=vec2(n.x*c+n.z*s,-n.x*s+n.z*c);}
if(j==2){cwX(p,n,1.215,0.,sw*.55-iB.x);p.x+=.03*iB.x*(1.-min(1.,iB.x/2.6));}
if(j==3){cwX(p,n,1.215,0.,-sw*.55-iB.y);p.x-=.03*iB.y*(1.-min(1.,iB.y/2.6));}
if(up)cwX(p,n,.80,0.,iD.w);
if(j==4||j==9){float a=-sw*.52-1.46*sit;if(j==9)cwX(p,n,.45,0.,max(0.,cos(w))*amp*.85+1.46*sit);cwX(p,n,.79,0.,a);}
if(j==5||j==10){float a=sw*.52-1.46*sit;if(j==10)cwX(p,n,.45,0.,max(0.,-cos(w))*amp*.85+1.46*sit);cwX(p,n,.79,0.,a);}
if(j==6){float t=.93-p.y,f=smoothstep(-.12,.12,p.z);p.z+=sw*.10*t*sign(p.x+.0001)*.6;p=mix(p,vec3(p.x,.90-mix(t*.42,max(0.,t-.34)*.95,f),p.z*.8+min(t,.36)*f),sit);}
p.y+=(abs(cos(w))-.6)*.030*amp-.275*sit;}
`;
let mat = null, dark = null; const T = { value: 0 };
function mats() {
    if (mat) return; mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }); mat.name = "Crowd";
    mat.onBeforeCompile = s => { s.uniforms.cwT = T; s.vertexShader = "uniform float cwT;" + GL + s.vertexShader.replace("#include <color_vertex>", `#include <color_vertex>
{int k=int(stuff.y+.5);vec3 c=k==0?cwCol(iC.x):k==1?cwCol(iC.y):k==2?cwCol(iC.z):k==3?cwCol(iC.w):k==4?cwCol(iD.y):k==5?cwCol(iD.x):vec3(1.);vColor.rgb*=c;}`).replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nvec3 cwP=position;cwMove(cwP,objectNormal);").replace("#include <begin_vertex>", "vec3 transformed=cwP;"); };
    dark = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); dark.onBeforeCompile = s => { s.uniforms.cwT = T; s.vertexShader = "uniform float cwT;" + GL + s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed=position,cwN=vec3(0.,1.,0.);cwMove(transformed,cwN);"); };
    mat.customProgramCacheKey = dark.customProgramCacheKey = () => "crowd";
}
const cuts = new Map();
/** the triangles of these parts */
function cut(names) { if (cuts.has(names)) return cuts.get(names); const g = src(), ix = g.index.array, st = g.attributes.stuff, want = new Set(names.trim().split(" ").map(p => PARTS.indexOf(p))), r = []; for (let i = 0; i < ix.length; i += 3) if (want.has(Math.floor((st.getX(ix[i]) + 0.5) / 16))) r.push(ix[i], ix[i + 1], ix[i + 2]); const a = new THREE.BufferAttribute(new Uint16Array(r), 1); cuts.set(names, a); return a; }
let geo = null; const src = () => { if (!geo) { models.fiveCrowd.traverse(o => { if (o.isMesh) geo = o.geometry; }); if (!geo.attributes.stuff) { geo.setAttribute("stuff", geo.attributes.uv); geo.deleteAttribute("uv"); } geo.userData.kept = true; } return geo; };
const hex = c => parseInt(c.slice(1), 16), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), PI = Math.PI, near = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const KEYS = ["stride", "pitch", "yaw", "armL", "armR", "sit", "gape", "lean"], RATE = [7, 6, 6, 7, 7, 4, 7, 5], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
class Crowd {
    constructor({ n = 100, area = [-10, 10, 0, 4], things = [], cast = [], seed = 7, shadow = true } = {}) {
        mats(); let s = seed; const R = this.rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }, pick = a => a[Math.floor(R() * a.length)]; this.area = area; this.things = things; this.push = []; this.people = []; this.cast = {}; this.groups = []; this.obj = new THREE.Group(); this.obj.name = "Crowd"; this.t = 0; this.seen = null;
        const body = (o, kid) => Object.assign({ x: 0, z: 0, y: 0, yaw: R() * 2 * PI, ph: R() * 6, s: 1, k: [0, 0, 0, 0, 0, 0, 0, 0], w: [0, 0, 0, 0, 0, 0, 0, 0], own: null, t: R() * 3, does: "", kid: !!kid, head: 1, mind: R() }, o);
        const total = LOOKS.reduce((a, l) => a + l[0], 0); let left = n; LOOKS.forEach(([k, parts, kid], i) => { const m = i === LOOKS.length - 1 ? left : Math.min(left, Math.round(k / total * n)); left -= m; if (m <= 0) return; const L = []; for (let j = 0; j < m; j++) { const dress = parts.includes("dress"), coat = parts.includes("coat"), old = parts.includes("wreath"), d = pick(DRESS), p = body({ s: kid ? 0.62 + 0.20 * R() : 0.93 + 0.13 * R(), head: kid ? 1.22 : 1, col: [pick(SKINS), old ? HAIRS[6 + Math.floor(R() * 2)] : coat ? HAIRS[Math.floor(R() * 5)] : pick(HAIRS), dress ? d : coat ? "#24242c" : pick(TOPS), dress ? (R() < 0.6 ? d : pick(DRESS)) : coat ? "#24242c" : pick(LOWS), coat ? "#24242c" : pick(ACCS), pick(SHOES)] }, kid); this.place(p); L.push(p); } this.group(parts, L); });
        for (const who of cast) { const c = typeof who === "string" ? CAST[who] : who, n_ = who.name || who; if (!c) { console.error("[crowd] nobody called", n_); continue; } const p = body({ s: c.s || 1, name: n_, still: true, col: [c.skin || pick(SKINS), c.hair, c.top, c.bottom, c.acc || "#c0392f", "#2a2420"], base: { armL: c.armL || 0, armR: c.armR || 0, lean: c.lean || 0 } }); this.place(p); this.cast[n_] = p; this.group(c.p, [p], n_); }
        for (const g of this.groups) g.castShadow = shadow; for (let i = 0; i < 90; i++) this.step(1 / 15); this.draw();
    }
    group(parts, L) {
        const g = new THREE.BufferGeometry(), b = src(); for (const k in b.attributes) g.setAttribute(k, b.attributes[k]); g.setIndex(cut(parts)); const n = L.length, C = new Float32Array(n * 4), D = new Float32Array(n * 4);
        L.forEach((p, i) => { for (let j = 0; j < 4; j++) C[i * 4 + j] = hex(p.col[j]); D[i * 4] = hex(p.col[4]); D[i * 4 + 1] = hex(p.col[5]); D[i * 4 + 2] = p.head; });
        const at = (k, a, dyn) => { const q = new THREE.InstancedBufferAttribute(a, 4); if (dyn) q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, q); return q; }; const m = new THREE.InstancedMesh(g, mat, n); m.name = "Crowd_" + parts.trim().replace(/ /g, "_"); m.customDepthMaterial = dark; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.receiveShadow = true; m.userData = { L, A: at("iA", new Float32Array(n * 4), true), B: at("iB", new Float32Array(n * 4), true), D: at("iD", D, true) }; at("iC", C); this.groups.push(m); this.obj.add(m); for (const p of L) this.people.push(p); return m;
    }
    /** how far to the next thing (minus: inside it), and the way out */
    gap(x, z, out) {
        let d = 9; for (const l of [this.things, this.push]) for (const o of l) { let q, nx, nz; if (o.r) { nx = x - o.x; nz = z - o.z; const h = Math.hypot(nx, nz) || 1e-3; q = h - o.r; nx /= h; nz /= h; } else { const c = Math.cos(o.ry || 0), s = Math.sin(o.ry || 0), dx = x - o.x, dz = z - o.z, u = dx * c - dz * s, v = dx * s + dz * c, a = Math.abs(u) - o.w / 2, b = Math.abs(v) - o.d / 2; let lx, lz; if (a > 0 && b > 0) { q = Math.hypot(a, b); lx = Math.sign(u) * a / q; lz = Math.sign(v) * b / q; } else if (a > b) { q = a; lx = Math.sign(u); lz = 0; } else { q = b; lx = 0; lz = Math.sign(v); } nx = lx * c + lz * s; nz = -lx * s + lz * c; } if (q < d) { d = q; if (out) { out.x = nx; out.z = nz; out.o = o; } } } return d;
    }
    spot(p, far = 99) { const [a, b, c, d] = this.area, R = this.rnd; for (let i = 0; i < 40; i++) { const x = a + R() * (b - a), z = c + R() * (d - c); if (Math.hypot(x - p.x, z - p.z) < far && this.gap(x, z) > 0.30) return [x, z]; } return [p.x, p.z]; }
    place(p) { const [x, z] = this.spot(p); p.x = x; p.z = z; }
    put(p, x, z, yaw = 0, y = 0) { Object.assign(p, { x, z, yaw, y, still: true, to: null }); return p; }
    // ── what somebody does next: stroll, look at something, chat, sit down
    next(p) {
        const R = this.rnd, q = R(); p.to = null; p.chat = null; if (p.seat) { p.seat.taken = null; p.x += Math.sin(p.yaw) * 0.45; p.z += Math.cos(p.yaw) * 0.45; p.seat = null; p.y = 0; }
        if (q < 0.42) { p.does = "walk"; p.to = this.spot(p, 7); p.t = 9; p.v = (p.kid ? 1.15 : 0.62) + 0.35 * R(); return; }
        if (q < 0.76) { const o = {}; this.gap(p.x, p.z, o); p.does = "see"; p.of = o.o; p.t = 2 + 5 * R(); p.pose = [0, 0.18 + 0.16 * R(), 0, 0, 0, 0, 0, 0.05 + 0.10 * R()]; if (R() < 0.45) p.pose[R() < 0.5 ? 3 : 4] = 0.9 + 0.5 * R(); return; }
        if (q < 0.90) { let b = null, d = 2.2; for (const o of this.people) if (o !== p && !o.still && o.does !== "walk" && !o.chat) { const h = Math.hypot(o.x - p.x, o.z - p.z); if (h < d) { d = h; b = o; } } if (b) { p.does = b.does = "chat"; p.chat = b; b.chat = p; p.t = b.t = 3 + 5 * R(); p.pose = [0, 0, 0, 0.5 * R(), 0.9 * R(), 0, 0.1, 0]; b.pose = [0, 0, 0.1, 0, 0.4 * R(), 0, 0, 0]; return; } }
        const s = this.things.find(o => o.sit && !o.taken && Math.hypot(o.x - p.x, o.z - p.z) < 2.5); if (s && !p.kid) { s.taken = p; p.seat = s; p.does = "sit"; p.t = 6 + 8 * R(); p.pose = [0, 0, 0, 0.75, 0.75, 1, 0, -0.04]; p.x = s.x; p.z = s.z; p.yaw = s.yaw || 0; p.y = (s.sit - 0.47) || 0; return; }
        p.does = "stand"; p.t = 1 + 3 * R(); p.pose = [0, 0.05, (R() - 0.5) * 1.2, 0, 0, 0, 0, 0];
    }
    step(dt) {
        const R = this.rnd, out = {}, S = this.seen; this.t += dt;
        for (const p of this.people) {
            const w = p.w; let yaw = p.yaw, v = 0; const late = S && (S.one === p ? 0 : S.all ? (p.late === undefined ? 99 : p.late) : 99), up = S && this.t - S.t > late;
            for (let i = 0; i < 8; i++) w[i] = 0; if (p.base) { w[3] = p.base.armL; w[4] = p.base.armR; w[7] = p.base.lean; }
            if (up) { const P = S.p, dx = P.x - p.x, dz = P.z - p.z, a = Math.atan2(P.y - p.y - 1.45 * p.s, Math.hypot(dx, dz)), t = this.t - S.t - late; if (!p.seat) yaw = Math.atan2(dx, dz); w[1] = -clamp(a * 0.80, -0.5, 0.92); w[7] = -clamp(a - 0.75, 0, 0.26); w[2] = clamp(near(p.yaw, Math.atan2(dx, dz)), -1, 1); w[6] = t > 0.35 ? 0.35 + 0.55 * p.mind : 0; if (p.seat) { w[5] = 1; w[3] = w[4] = 0.75; } else if (t > 0.9 + p.mind * 1.5) { const h = (p.mind * 7.3) % 1; if (h < 0.16) w[4] = clamp(1.5 + a * 0.85, 0, 2.6); else if (h < 0.28) w[3] = 2.55; } if (p.base) { w[3] = Math.max(w[3], p.base.armL * (p.name === "sorry" ? 1 : 0)); w[4] = Math.max(w[4], p.base.armR); } }
            else if (!p.still) {
                p.t -= dt; if (p.t <= 0) this.next(p); if (p.does === "walk") {
                    let dx = p.to[0] - p.x, dz = p.to[1] - p.z; const d = Math.hypot(dx, dz); if (d < 0.15) p.t = 0; else { dx /= d; dz /= d; const g = this.gap(p.x, p.z, out); if (g < 0.42) { const k = 1.6 * (1 - g / 0.42), side = dx * -out.z + dz * out.x > 0 ? 1 : -1; dx += out.x * k - out.z * side * 0.9; dz += out.z * k + out.x * side * 0.9; } for (const o of this.people) if (o !== p) { const ax = p.x - o.x, az = p.z - o.z, h = ax * ax + az * az; if (h < 0.36 && h > 1e-6) { const q = (0.36 - h) * 2.6 / Math.sqrt(h); dx += (ax - az * 0.6) * q; dz += (az + ax * 0.6) * q; } } yaw = Math.atan2(dx, dz); v = p.v; }
                } else { if (p.pose) for (let i = 0; i < 8; i++) w[i] = p.pose[i]; if (p.does === "see" && p.of) yaw = Math.atan2(p.of.x - p.x, p.of.z - p.z); if (p.does === "chat" && p.chat) { yaw = Math.atan2(p.chat.x - p.x, p.chat.z - p.z); const k = Math.sin(this.t * 7 + p.ph * 5); w[6] = p.mind > 0.5 ? Math.max(0, k) * 0.35 : 0; w[4] *= 0.7 + 0.5 * Math.sin(this.t * 2.3 + p.ph); } }
            }
            if (p.wave > 0) { p.wave -= dt; w[4] = 2.75 + 0.32 * Math.sin(this.t * 9 + p.ph); w[6] = 0.2; } if (p.own) for (const i in p.own) w[i] = p.own[i];
            // (nobody stands in anything, or in anybody)
            if (!p.seat) { const g = this.gap(p.x, p.z, out); if (g < 0.24) { const q = Math.min(0.24 - g, dt * 2.4); p.x += out.x * q; p.z += out.z * q; if (this.push.includes(out.o)) v = Math.max(v, 1.1); } p.x = clamp(p.x, this.area[0], this.area[1]); p.z = clamp(p.z, this.area[2], this.area[3]); }
            const turn = near(p.yaw, yaw); p.yaw += clamp(turn, -dt * 5, dt * 5); if (v) { const k = Math.max(0, Math.cos(turn)); p.x += Math.sin(p.yaw) * v * k * dt; p.z += Math.cos(p.yaw) * v * k * dt; } w[0] = Math.max(w[0], clamp(v * 1.15, 0, 1)); p.ph += dt * (v || 0.9 * w[0]) * 7.2 / p.s; for (let i = 0; i < 8; i++) p.k[i] += (w[i] - p.k[i]) * (1 - Math.exp(-dt * RATE[i] * (up ? 0.75 + 0.6 * p.mind : 1)));
        }
    }
    draw() { for (const m of this.groups) { const { L, A, B, D } = m.userData; L.forEach((p, i) => { const k = p.k; m.setMatrixAt(i, _m.compose(_p.set(p.x, p.y, p.z), _q.setFromAxisAngle(_up, p.yaw), _s.setScalar(p.s))); A.setXYZW(i, p.ph, k[0], k[1], k[2]); B.setXYZW(i, k[3], k[4], k[5], k[6]); D.setW(i, k[7]); }); m.instanceMatrix.needsUpdate = A.needsUpdate = B.needsUpdate = D.needsUpdate = true; } }
    first(point, at) { const [a, b, c, d] = this.area, x = at ? at[0] : (a + b) / 2, z = at ? at[1] : (c + d) / 2; let r = null, h = 1e9; for (const p of this.people) { const q = Math.hypot(p.x - x, p.z - z); if (q < h && !p.seat && !p.still) { h = q; r = p; } } this.seen = { p: this.here(point), one: r, t: this.t, all: false }; return r; }
    here(v) { this.obj.updateWorldMatrix(true, false); return this.obj.worldToLocal(new THREE.Vector3().copy(v)); }
    all(point, secs = 2.4) { const one = this.seen && this.seen.one || this.first(point); let far = 0; for (const p of this.people) far = Math.max(far, p.late = Math.hypot(p.x - one.x, p.z - one.z)); for (const p of this.people) p.late = 0.12 + secs * (0.82 * p.late / far + 0.18 * p.mind); one.late = 0; this.seen = { p: this.here(point), one, t: this.t, all: true }; one.late = 0; return this; }
    back() { this.seen = null; for (const p of this.people) if (!p.still) p.t = p.mind * 2.5; return this; }
    wave(p, secs = 3) { p.wave = secs; return this; }
    who(p) { return p === "all" ? this.people : [p]; }
    set(p, o) { for (const q of this.who(p)) { q.own = q.own || {}; for (const k in o) { const i = KEYS.indexOf(k); if (i >= 0) q.own[i] = typeof o[k] === "function" ? o[k](q) : o[k]; } } return this; }
    free(p) { for (const q of this.who(p)) q.own = null; return this; }
    update(dt) { dt = Math.min(dt, 0.1); T.value += dt; this.step(dt); this.draw(); return this; }
    dispose() { for (const m of this.groups) { m.dispose(); for (const k of ["iA", "iB", "iC", "iD"]) m.geometry.deleteAttribute(k); m.geometry.dispose(); } this.obj.removeFromParent(); }
}
export const crowd = o => new Crowd(o);
