// features/fivemin/schlepin.js — THE SCHLEP-IN STANDS IN THE SEA (chapter 6.3, after the bagel; on sealine.js): the drive-in from the side of the highway, up to its screen in black water, and the picture is still running (landmarks/quiet.js › frameOf: the same movie). The water has it once more, upside down.
// The line drives right through the chase: behind every car the picture breaks, and comes together again. Then, above and below: INTERMISSION.
// To do: ✋ drive in. Whoever does nothing is there in a moment anyway.
import * as THREE from "three";
import { opens, need as all, when, wait, cut, hand, fade, X, LINE, cl, lerp, ease, tau, sea } from "./sealine.js";
import { frameOf, DRIVEIN } from "../landmarks/quiet.js";
import { END, NOISE } from "./storm.js";
import { WATER, HIT } from "./bagelset.js";
import * as P from "./props.js";
const V = THREE.Vector3, PI = Math.PI;
/** z: where the road is nearest to it · at: the middle of the screen from there [x, z], low: how high its lower edge is · n: which way it looks · slows: how fast they go while they look, waits: till they drive in by themselves · hush: when the noise goes away (s) · movie: from … to (s), and from where the word is */
export const FILM = { z: -120, at: [26, -16], low: 1.3, n: [-0.80, 0.60], slows: 3.4, waits: 5, movie: [4.3, 13.4, 13.5, 18], hush: 1.7 };
const cam = (d, h, s = 0) => [FILM.at[0] + FILM.n[0] * d + FILM.n[1] * s, h, FILM.at[1] + FILM.n[1] * d - FILM.n[0] * s];
const SHOT = {
    sees: { rel: "car", t: [[-1.5, 3.5, -7.8], [4.6, 2.4, 14], 58], w: [[-1.0, 2.7, -7.2], [3.6, 2.4, 14], 44], go: { secs: 5, late: 1.0, t: [[-1.7, 3.3, -7.4], [7.0, 2.9, 14], 56], w: [[-1.2, 2.5, -6.8], [5.6, 2.8, 14], 42] } },
    in: { rel: "car", t: [[-2.3, 1.75, 4.6], [0.15, 0.95, -0.6], 46], w: [[-2.6, 1.45, 4.0], [0.5, 1.05, -0.4], 36] },
    across: { rel: "at", t: [cam(92, 14.0), [11, 1.0, -4.5], 35], w: [cam(80, 11.0), [10, 2.6, -4], 25], drift: [-0.12, 0, -0.16] },
    word: { rel: "at", t: [cam(84, 13.0), [15.5, 1.2, -8], 33], w: [cam(74, 10.0), [14.5, 2.0, -7.4], 26], drift: [0.12, 0, -0.09] },
};
Object.assign(X.NEEDS, { schlep: ["rain-roof", "rain-ground", "tires-wet", "wipers", "sea-storm", "wind-low", "coin", "water-run"] });
export const need = () => { X.load("schlep"); return all(); };
const CARS = 12;

const DEF = {
    id: "schlep", SHOT, end: 420, from: 42, tower: [-60, 900], gold: [0, 60],
    x: z => { const d = z - FILM.z; return -13 * (1 - Math.cos(cl(d, -140, 200) / 82)); },
    make(N) {
        const S = N.S, [cx, dz] = FILM.at, cz = FILM.z + dz, h = Math.atan2(...FILM.n), D = DRIVEIN, G = new THREE.Group(); G.position.set(cx, 0, cz); G.rotation.y = h; N.scene.add(G); N.at.set(0, 0, FILM.z);
        const cv = document.createElement("canvas"); cv.width = 256; cv.height = 138; const tex = N.set.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; N.film = { g: cv.getContext("2d"), tex, at: -1, t: FILM.movie[0], word: false, col: new THREE.Color("#c98a6a") }; frameOf(N.film.g, N.film.t);
        const own = m => { N.set.own(m.geometry, m.material); m.frustumCulled = false; return m; }, y = FILM.low + D.h / 2, pic = own(new THREE.Mesh(new THREE.PlaneGeometry(D.w, D.h), new THREE.MeshBasicMaterial({ map: tex, fog: false }))); pic.position.set(0, y, 0); G.add(pic);
        // the wall it runs on, the poles, a row of lamps along the top; and the little posts with the loudspeakers, as far as the water leaves them
        const B = (w, hh, l, x, yy, z) => new THREE.BoxGeometry(w, hh, l).translate(x, yy, z), L = [[B(D.w + 1.4, D.h + 1.2, 0.7, 0, y, -0.45), "#f3efe6"]]; for (const o of [-1, -0.33, 0.33, 1]) L.push([B(0.6, FILM.low + D.h, 0.6, o * D.w * 0.45, (FILM.low + D.h) / 2, -1.2), "#8a4b3a"]);
        for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const x = (k - 2.5) * 4.6 + (r % 2) * 1.4, z = 8 + r * 7; if ((r * 6 + k) % 5 === 3) continue; const a = 0.05 * Math.sin(r * 5 + k * 3); L.push([B(0.10, 1.2, 0.10, 0, 0.45, 0).rotateZ(a).translate(x, 0, z), "#7d7a72"], [B(0.28, 0.30, 0.18, 0, 1.08, 0).rotateZ(a).translate(x, 0, z), "#d8d3c8"]); }
        const wall = P.fuse(L, { roughness: 0.9 }); wall.castShadow = false; G.add(own(wall)); const bulbs = P.fuse(Array.from({ length: 25 }, (_, i) => [new THREE.IcosahedronGeometry(0.17, 0).translate((i / 24 - 0.5) * (D.w + 1.4), FILM.low + D.h + 0.75, 0), i % 2 ? "#ffd86b" : "#ff7a5c"])); bulbs.material.dispose(); bulbs.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); bulbs.castShadow = false; G.add(own(bulbs));
        // …and in the water. uCar: whoever drives through it (x, z, which way, how fast)
        N.cars = Array.from({ length: CARS }, () => new THREE.Vector4(0, 1e4, 0, 0)); const wet = own(new THREE.Mesh(new THREE.PlaneGeometry(D.w, D.h, 1, 1), new THREE.ShaderMaterial({ defines: { OCT: 2 }, uniforms: Object.assign({}, S.U, { tMap: { value: tex }, uCar: { value: N.cars } }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, vertexShader: `uniform vec3 uCam;varying vec3 vW;varying vec2 vU;void main(){vU=uv;${WATER}}`, fragmentShader: `uniform vec3 uCam;uniform float uT;uniform sampler2D tMap;uniform vec4 uCar[${CARS}];varying vec3 vW;varying vec2 vU;
${NOISE}${HIT}
void main(){vec3 p=hit();vec2 q=p.xz;float D=length(p-uCam),torn=0.,foam=0.;
// (behind a car it's in pieces; the further back, the more it's a picture again)
for(int i=0;i<${CARS};i++){vec4 c=uCar[i];vec2 d=q-c.xy;if(dot(d,d)>400.)continue;vec2 f=vec2(sin(c.z),cos(c.z));float al=-dot(d,f),ac=abs(dot(d,vec2(f.y,-f.x)));float w=1.25+max(0.,al)*.17,k=smoothstep(-2.9,-1.6,al)*exp(-max(0.,al-2.)*.26)*(1.-smoothstep(w*.75,w*1.35,ac))*c.w;torn=max(torn,k);foam=max(foam,exp(-pow((ac-w)*2.6,2.))*smoothstep(-2.6,0.,al)*exp(-max(0.,al)*.22)*c.w);}
float a=vn(q*vec2(1.3,1.7)+vec2(uT*.7,-uT*.5)),b=vn(q*vec2(3.3,2.6)-uT*1.1),e=vn(q*6.5+uT*2.3),g=vn(q*2.1+vec2(-uT*1.9,uT*1.3));
vec2 u=vU+vec2((a-.5)*.012+(b-.5)*.010,(a-.5)*.040+(b-.5)*.030)+torn*vec2((g-.5)*.34+(e-.5)*.16,(e-.5)*.50+(g-.5)*.34);
vec2 in_=smoothstep(vec2(0.),vec2(.012),u)*smoothstep(vec2(0.),vec2(.012),1.-u);vec3 c=texture2D(tMap,u).rgb;float gr=1.-clamp(uCam.y/max(D,.1),0.,1.),F=.24+.62*gr*gr;
float hole=1.-torn*.62*smoothstep(.35,.62,e*.5+g*.5);c=c*in_.x*in_.y*F*hole+c*foam*(.25+.9*e)*.55+vec3(.5,.55,.6)*foam*e*e*.22;gl_FragColor=vec4(c,1.);${END}}` }))); wet.position.copy(pic.position); wet.renderOrder = 1; G.add(wet);
        N.key = new THREE.Color("#c9d6ff");
    },
    tick(N, dt) {
        const f = N.film, [a, b, c, d] = FILM.movie; f.t += dt; if (f.word) { if (f.t >= d) f.t = c + 0.01; } else if (f.t >= (N.whole ? b : 8.95)) f.t = a; const k = Math.floor(f.t * 12); if (k !== f.at) { f.at = k; frameOf(f.g, f.t); f.tex.needsUpdate = true; } f.col.lerp(COL.set(f.word ? "#7fa0b8" : f.t < 9 ? "#d08a66" : "#a9d3ea"), tau(dt, 5));
        // they come with all their noise; and then it goes away
        if (N.t > FILM.hush) N.still = lerp(N.still || 0, 1, tau(dt, 3));
        const L = N.list, C = N.cars; let n = 0; for (let i = 0; i < L.length && n < CARS; i++) { const q = L[i]; if (q.z > FILM.z + 46 || q.z < FILM.z - 40) continue; C[n++].set(q.x, q.z, q.h, cl((i ? N.T.v[i] : N.v) / 5)); } while (n < CARS) C[n++].set(0, 1e4, 0, 0);
    },
    lights(N) { const s = N.set.sun, near = cl(1.35 - Math.hypot(N.me.x - FILM.at[0], N.me.z - FILM.z - FILM.at[1]) / 90), wob = 0.88 + 0.12 * Math.sin(N.t * 9.3) * Math.sin(N.t * 5.1); s.color.copy(N.film.col); if (!/across|word/.test(N.shot)) { s.position.set(FILM.at[0] - N.me.x, 9, FILM.z + FILM.at[1] - N.me.z); s.intensity = 2.3 * near * wob; N.set.hemi.intensity = 1.25; } else { s.position.set(-FILM.n[0], 0.7, -FILM.n[1]); s.intensity = 1.7 * wob; N.set.hemi.intensity = 0.55; } },
};
const COL = new THREE.Color();
export const enter = () => { const N = opens(DEF); N.ears = N.rain = 1; };

export async function movie() {
    const N = sea.st, alive = () => sea.st === N; N.eyes = new V(FILM.at[0], FILM.low + 6, FILM.z + FILM.at[1]); cut("sees"); N.want = FILM.slows; N.hard = 1.5; await wait(3.4); if (!alive()) return;
    N.pedal = "gas"; await hand("in", FILM.waits); if (!alive()) return; N.pedal = null; N.want = LINE.v; await when(() => N.me.z < FILM.z + 33, 6); cut("in"); await when(() => N.me.z < FILM.z + 14, 5); if (!alive()) return;
    N.whole = true; N.film.t = 9.02; cut("across"); await when(() => N.film.t > 13.3, 8); if (!alive()) return; N.film.word = true; N.film.t = FILM.movie[2] + 0.01; await wait(1.2); cut("word"); await wait(3.6); void fade(1, 1.1); await wait(1.15);
}
export const COND = {}, PLACES = {}, SETS = { schlep: { need, enter } }, ACT = { bgmovie: movie };
export const BEATS = [{ id: "movie", cut: true, from: { set: "schlep", mirel: "none" }, steps: [["do", "bgmovie"]] }];
