// features/cinema/screen.js — 📽️ THE PICTURE ON THE SCREEN: the film is drawn into one small picture 24 times a second (a film IS 24 pictures a second;
// that is also what makes it cheap), then the screen shows it through an old projector: a warm grade, grain, dust, a jumpy gate, and what goes wrong.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
export const TUNE = { low: { h: 324, fps: 15, samples: 0 }, medium: { h: 540, fps: 24, samples: 2 }, high: { h: 720, fps: 24, samples: 4 } };
export const ASPECT = 1.85;
const tier = () => TUNE[(ctx.gfx && ctx.gfx.tier) || "medium"] || TUNE.medium;
const FRAG = `
uniform sampler2D map, card; uniform float cardK, over, black, t, jump, dark, blur, burn, sat, con, vig, snow; uniform vec3 tint; varying vec2 vUv;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
vec3 film(vec2 u) { vec3 c = texture2D(map, u).rgb; if (blur > .001) { c *= .28; for (int k = 0; k < 6; k++) { float a = float(k) * 1.047; c += texture2D(map, u + vec2(cos(a), sin(a) * 1.85) * blur).rgb * .12; } } return c; }
void main() {
  float f = floor(t * 24.); vec2 u = vUv; u.y = u.y + jump; u += (vec2(h(vec2(f, 1.)), h(vec2(f, 2.))) - .5) * .0011; float bar = 1.; float fy = fract(u.y); if (abs(jump) > .001) bar = smoothstep(0., .018, fy) * smoothstep(0., .018, 1. - fy); u.y = clamp(fy, .001, .999);
  vec3 c = film(u) * tint; c = c * 1.12; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); c = mix(c, sqrt(c), .22); float g = dot(c, vec3(.3, .59, .11)); c = mix(vec3(g), c, sat); c = pow(max(c, 0.), vec3(1. / 2.2)); c = (c - .5) * con + .5; c *= black;
  vec4 k = texture2D(card, u); c = mix(c, k.rgb, clamp(cardK * (over > .5 ? k.a : 1.), 0., 1.));
  vec2 q = vUv - .5; c *= 1. - vig * dot(q, q) * 1.5; c += (h(vUv * vec2(640., 346.) + f) - .5) * (.012 + .03 * g); c *= .972 + .028 * h(vec2(f, 5.));
  float sx = h(vec2(floor(f / 9.), 7.)); if (h(vec2(floor(f / 9.), 8.)) > .74) c += .10 * smoothstep(.0012, 0., abs(vUv.x - sx + .002 * sin(vUv.y * 9. + f)));
  vec2 dp = vec2(h(vec2(f, 11.)), h(vec2(f, 12.))); if (h(vec2(f, 13.)) > .8) c -= .35 * smoothstep(.006, .003, length((vUv - dp) * vec2(1.85, 1.)));
  c *= bar; if (burn > 0.) { float b = ns(vUv * 5. + 3.) * .55 + ns(vUv * 13.) * .25 + length(q * vec2(1.6, 1.)) * .9, e = b - burn * 1.5; c = mix(vec3(1., .86, .55) * 1.15, c * mix(.35, 1., smoothstep(0., .25, e)), smoothstep(-.03, .02, e)); c += vec3(1., .42, .05) * smoothstep(.09, 0., abs(e)) * .8; }
  c = mix(c, vec3(.96, .93, .84) * (.9 + .06 * h(vUv * 300. + f)), snow); c *= dark;
  gl_FragColor = vec4(pow(max(c, 0.), vec3(2.2)), 1.);
#include <colorspace_fragment>
}`;
export class Screen {
    /** The screen mesh w metres wide; hang it up yourself. */
    constructor(w) {
        const T = this.T = tier(); this.rt = new THREE.WebGLRenderTarget(Math.round(T.h * ASPECT), T.h, { type: THREE.HalfFloatType, samples: T.samples }); this.cv = document.createElement("canvas"); this.cv.width = 1024; this.cv.height = Math.round(1024 / ASPECT); this.g = this.cv.getContext("2d"); this.tx = new THREE.CanvasTexture(this.cv);
        this.u = { map: { value: this.rt.texture }, card: { value: this.tx }, cardK: { value: 0 }, over: { value: 0 }, black: { value: 0 }, t: { value: 0 }, jump: { value: 0 }, dark: { value: 1 }, blur: { value: 0 }, burn: { value: 0 }, snow: { value: 0 }, sat: { value: 1 }, con: { value: 1.06 }, vig: { value: 0.9 }, tint: { value: new THREE.Color("#fff") } };
        this.mat = new THREE.ShaderMaterial({ uniforms: this.u, toneMapped: false, vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: FRAG }); this.geo = new THREE.PlaneGeometry(w, w / ASPECT); this.mesh = new THREE.Mesh(this.geo, this.mat); this.last = -1; this.drawn = null; this.frames = 0;
    }
    /** Draw film f's picture for second t if it's time for the next one (now = always). */
    show(f, t, dt, now = false) {
        const u = this.u, n = Math.floor(t * this.T.fps); this.acc = (this.acc || 0) + dt; u.t.value = t; if (n === this.last && !now) return false; this.last = n; f.set(t, this.acc); this.acc = 0;
        const g = f.grade || {}; u.tint.value.set(g.tint || "#fff").multiplyScalar(g.exp || 1); u.sat.value = g.sat != null ? g.sat : 1.08; u.con.value = g.con || 1.06; u.vig.value = g.vig != null ? g.vig : 0.9; u.black.value = f.black; u.cardK.value = f.cardK; u.over.value = f.card && f.card.over ? 1 : 0;
        if (f.card !== this.drawn) { this.drawn = f.card; if (f.card) { const G = this.g, W = this.cv.width, H = this.cv.height; G.setTransform(1, 0, 0, 1, 0, 0); G.globalAlpha = 1; G.clearRect(0, 0, W, H); f.card.draw(G, W, H); this.tx.needsUpdate = true; } }
        if (f.card && !f.card.over && f.cardK >= 1) return true;       // (a title card covers it all: nothing to draw behind it)
        const R = ctx.renderer, was = R.getRenderTarget(), sa = R.shadowMap.autoUpdate, sc = R.info.autoReset; R.shadowMap.autoUpdate = false; R.setRenderTarget(this.rt); R.clear(); R.render(f.scene, f.cam); R.setRenderTarget(was); R.shadowMap.autoUpdate = sa; R.info.autoReset = sc; this.frames++; return true;
    }
    dispose() { this.rt.dispose(); this.tx.dispose(); this.mat.dispose(); this.geo.dispose(); }
}
