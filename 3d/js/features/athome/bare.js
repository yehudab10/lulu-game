// features/athome/bare.js — 1.4 NOTHING IN IT (chapter 1, docs/next/home/key.md): storymode.html?storymode=1&athome=empty · &from=door | rooms | window · &id=midwood:9010:3
// The door opens and the light falls into the hall. Three empty rooms, evening sun across the floor, one big window; and below it a sidewalk full of furniture.
// ONE WORLD: her rooms as the still picture has them (flatroom.js, the window at +z), behind their door the regular game's hall (apartments/parts.js), before their window the house's front, thirty meters of air and Bulk Night (front.js, sidewalk.js). Only one side of the window is drawn at a time: out(true | false).
// THE LIGHT: there's nothing in here but light, so it's worked out, not baked: every wall and floor asks whether the sun reaches it, through the four panes, past Lulu, and out in the hall through the door as far as it's open. The same on every device.
// THE HANDS   the stick walks her, every step answers · ✋ at the stove: the pot · ✋ anywhere else: "Hello!" · ✋ at the window (both hands free) · ✋ the sash. Whoever does nothing: she does it all by herself, one after the other, and down there the couple gets up and takes the couch by its ends (they do that anyhow; then one sees it).
import { steady } from "../fivemin/steady.js";
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { ensureModels } from "../../models.js";
import { rumble } from "../../input.js";
import { buildHall, plate, DOORS } from "../apartments/parts.js";
import { parse } from "../apartments/data.js";
import { readyPieces, makePiece } from "../apartments/pieces.js";
import { STUFF } from "../apartments/stuff.js";
import { Kit } from "../decor/props.js";
import * as PP from "../fivemin/people.js";
import * as NB from "../fivemin/neighbors.js";
import * as FLAT from "../fivemin/flat.js";
import { readyCrowd } from "../fivemin/crowd.js";
import { couple, readyCouple } from "../fivemin/couple.js";
import { STREET } from "./hookrig.js";
import { makeFlat } from "./flatroom.js";
import { Front, H } from "./front.js";
import { Sidewalk, Z } from "./sidewalk.js";
import { Scene, V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { pot, key } from "./lobbythings.js";
import { bareears } from "./homeears.js";
import { tone } from "./sound.js";
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
/** Seconds: idle: nobody touches anything, then she goes by herself · sash: so long the ✋ waits at the window */
export const T = { idle: 4, sash: 5 };
/** Where the sun stands (a direction, from in here out to it): low, a little to one side, so that it goes in at the window and out at the door */
export const SUN = new V3(-3, 19, 66).normalize();
const DZ = -2.0, FACE = -3.1, WIN = { y: 1.55, w: 4.3, h: 1.7 }, OUT = new V3(0.15, -H.top, 3.16);
export const need = () => Promise.all([ensureModels(["homesKit", "lulu"]), PP.ready("lulu", "homeThings"), NB.luluReady(), readyPieces(STREET.map(s => s[0])), readyCrowd(), readyCouple()]);
export async function open(o = {}) { await need(); return new Bare(o); }

const SUNNY = `
uniform float uRest; uniform vec3 uSun; uniform vec4 uWin; uniform vec4 uGap; uniform vec3 uHer; varying vec3 vSunP;
float sunny(vec3 p) {
    float t = (2.8 - p.z) / uSun.z; vec3 q = p + uSun * t; float e = 0.012 + 0.006 * t, u = (q.x - uWin.x) / uWin.y * 4.0;
    float a = smoothstep(-e, e, q.x - uWin.x) * smoothstep(-e, e, uWin.x + uWin.y - q.x) * smoothstep(-e, e, q.y - uWin.z) * smoothstep(-e, e, uWin.w - q.y);
    a *= smoothstep(0.035 - e, 0.035 + e, abs(fract(u + 0.5) - 0.5) * uWin.y / 4.0 + step(u, 0.5) + step(3.5, u)) * smoothstep(0.035 - e, 0.035 + e, abs(q.y - ${WIN.y.toFixed(3)}));
    if (abs(p.x) > 3.05) a = 0.0;
    if (p.z < -2.9) { float s = max(0.0, (-2.95 - p.z) / uSun.z); vec3 r = p + uSun * s; float f = 0.01 + 0.012 * s; a *= smoothstep(-f, f, r.x - uGap.x) * smoothstep(-f, f, uGap.y - r.x) * smoothstep(-f, f, uGap.z - r.y); }
    vec2 d = uHer.xy - p.xz, s = uSun.xz; float l = dot(s, s), k = dot(d, s) / l; if (k > 0.0) { float o = abs(d.x * s.y - d.y * s.x) / sqrt(l), y = p.y + k * uSun.y, r = y < 0.92 ? mix(0.27, 0.15, y / 0.92) : y < 1.24 ? 0.20 : y < 1.62 ? 0.215 * sqrt(max(0.0, 1.0 - pow((y - 1.40) / 0.23, 2.0))) : 0.0; a *= 1.0 - uHer.z * smoothstep(-0.03 - 0.012 * k, 0.03 + 0.012 * k, r - o) * step(y, 1.63); }
    return a;
}
// The side rooms get no sun, only what the big room's floor sends in at the door: warm, and less and less of it. Their corners are darker, and so is the floor before stove and counter.
vec3 bounced(vec3 p, vec3 c) {
    float x = abs(p.x); if (x < 3.09 || x > 9.3 || p.z < -2.9 || p.z > 2.9) return c;
    vec3 d = vec3(x - 3.1, p.y - 0.5, p.z + 0.62); float l = dot(d, d);
    vec3 h = vec3(9.2 - x, x - 3.1, min(2.8 - p.z, p.z + 2.8)), w = vec3(min(h.x, h.y), h.z, min(p.y, 2.71 - p.y)); float lo = min(w.x, min(w.y, w.z)), hi = max(w.x, max(w.y, w.z)), mid = w.x + w.y + w.z - lo - hi;
    float o = 1.0 - 0.34 * exp(-max(0.0, mid) / 0.30);
    if (p.x > 8.49 && p.z > -1.67) { o = mix(0.35, 1.0, smoothstep(0.0, 0.20, p.y)); }
    else if (p.x > 0.0 && p.y < 0.05) { vec2 q = vec2(max(0.0, 8.50 - p.x), max(0.0, -1.66 - p.z)); o *= 1.0 - 0.52 * exp(-length(q) / 0.20); }
    else if (p.x > 0.0 && p.x > 9.0 && p.y > 0.9) o *= 1.0 - 0.25 * exp(-(p.y - 0.9) / 0.12);
    return c * vec3(0.75, 0.67, 0.58) * o + vec3(1.0, 0.62, 0.34) * (4.4 * uRest / (1.0 + l * 0.16)) * o;
}
`;

export class Bare extends Scene {
    constructor(o) {
        super(o); this.from = o.from || Q.get("from") || "door"; const h = FLAT.hers(), id = o.id || Q.get("id") || (h && h.id) || "midwood:9010:3"; this.id = parse(id) && parse(id).front ? id : "midwood:9010:3"; this.apt = parse(this.id); this.lit = [];
        const low = gfx.tier === "low", s = this.room = makeSet({ light: "day", shadows: gfx.T.shadows }), own = this.own = x => { s.own(x); return x; }; s.keyLevel = 0; Object.assign(s.sun.shadow.camera, { near: 5, far: 150, left: -17, right: 17, top: 17, bottom: -17 }); s.sun.shadow.camera.updateProjectionMatrix(); s.sun.shadow.bias = -0.0009; s.sun.shadow.normalBias = 0.04; s.camera.far = 480;
        this.U = { uSun: { value: SUN }, uWin: { value: new THREE.Vector4(0.15 - WIN.w / 2, WIN.w, WIN.y - WIN.h / 2, WIN.y + WIN.h / 2) }, uGap: { value: new THREE.Vector4(0, 0, 2.1, 0) }, uHer: { value: new V3(0, 0, 1) }, uRest: { value: 1 } };          // (uRest: how much of the sun gets into the side rooms)
        this.rooms(); this.corridor(); this.below(low); this.people(); this.shots(); this.out(false); steady(s.scene, 12); this.use(s, this.walls); this.go(() => this.plays());
    }
    /** A copy of what it's made of that knows where the sun gets in */
    sunny(root, more = "") {
        const M = new Map(), U = this.U; root.traverse(o => { if (!o.isMesh || !o.material.isMeshStandardMaterial || o.material.transparent) return; let m = M.get(o.material); if (!m) { m = this.own(o.material.clone()); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = "varying vec3 vSunP;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvSunP = (modelMatrix * vec4(transformed, 1.0)).xyz;"); s.fragmentShader = SUNNY + s.fragmentShader.replace("void main() {", "void main() {\n" + more).replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin.replace("getDirectionalLightInfo( directionalLight, directLight );", `getDirectionalLightInfo( directionalLight, directLight );\n#if UNROLLED_LOOP_INDEX == 0\ndirectLight.color *= ${more ? "3.4" : "2.0"} * sunny(vSunP);\n#endif\n`) + (more ? "" : "\n#if defined( RE_IndirectDiffuse )\nirradiance = bounced(vSunP, irradiance);\n#endif\n")); }; m.customProgramCacheKey = () => "sunny" + more; M.set(o.material, m); } o.material = m; o.receiveShadow = false; });
    }
    rooms() {
        const g = this.g = new THREE.Group(), own = this.own; this.set = this.room; const F = this.flat = makeFlat({ own, add: o => g.add(o) }, { id: this.id }), V = F.V; if (F.shade) F.shade.visible = F.shade.castShadow = false; if (F.patch) F.patch.visible = false; this.room.add(g); this.X = -F.plan.doorX;
        // the window's wall is there again, and what one sees through it. (Turned half round: the opening has to know)
        this.front_ = F.g.children.filter(o => o === V.pane || o === V.view.g || o.isMesh && o.name !== "Rooms" && o.position.z < -2.5); const w = V.win; V.view.g.traverse(o => { const u = o.isMesh && o.material.uniforms; if (u && u.hole) { u.hole.value.set(-w.x - w.w / 2, -w.x + w.w / 2, w.y - w.h / 2, w.y + w.h / 2); u.zw.value = 2.87; } }); V.view.set(17.35);
        // her door is the hall's: the model's leaf isn't needed. A ceiling; the bar across the panes
        for (const o of [...F.door.children]) if (o.name === "Leaf" || (!o.isMesh && Math.abs(o.position.x + 0.48) < 0.01)) o.visible = false; const k = new Kit(); k.box(19, 0.14, 5.9, "#F3ECDF", 0, 2.78, 0); this.roof = k.build("Ceiling", { shadow: false }); const b = new Kit(); b.box(WIN.w, 0.06, 0.08, "#FBFAF6", 0.15, WIN.y, 2.86); this.bar = b.build("Bar", { shadow: false }); for (const o of [this.roof, this.bar]) { o.traverse(m => m.geometry && own(m.geometry)); g.add(o); } this.front_.push(this.bar);
        this.stove = (() => { const s = F.plan.kitchen.find(q => q.name === "Stove") || { x: -8.86, z: 1.24 }; return [-s.x, 0.93, -s.z]; })(); F.g.traverse(o => { if (o.isMesh && (o.material.name === "PotRed" || o.material.name === "Mezuzah")) o.visible = false; });          // (somebody else's pot stands on the regular game's stove; there's nothing in here. And the mezuzah one sees is the one on the hall's side, on the right as one comes in)
        this.sunny(F.g); this.sunny(this.roof);
    }
    /** The regular game's hall, stood so that its door is hers; the leaf is cut out of it and hangs on hinges */
    corridor() {
        const own = this.own, a = this.apt, d = DOORS[a.unit - 1], h = this.hall = buildHall(own, a.floor); h.g.position.set(this.X - d.x, 0, DZ); this.g.add(h.g); const cut = `if (abs(vSunP.x - ${this.X.toFixed(3)}) < 0.4605 && vSunP.y > 0.006 && vSunP.y < 2.101 && vSunP.z > -3.24 && vSunP.z < -2.90) discard;`; h.g.updateMatrixWorld(true); this.sunny(h.g, cut);
        // (its color: what the hall painted it)
        let col = "#5A2A2A"; { const c = ["#4B2F24", "#5A2A2A", "#2F4B43", "#33415C", "#6B4A2B"]; const m = h.g.children.find(o => o.isMesh && o.name === "" && o.geometry.attributes.color && (() => { const P = o.geometry.attributes.position, C = o.geometry.attributes.color; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i) - d.x) < 0.4601 && Math.abs(P.getX(i) - d.x) > 0.4599 && P.getY(i) < 2.11 && Math.abs(P.getZ(i) - d.z + 0.05) < 0.001) { col = "#" + new THREE.Color(C.getX(i), C.getY(i), C.getZ(i)).getHexString(); return true; } return false; })()); void m; void c; }
        const L = this.leaf = new THREE.Group(), k = new Kit(), dark = "#" + new THREE.Color(col).multiplyScalar(0.8).getHexString(), m = { m: "shiny" }; k.box(0.905, 2.07, 0.055, col, 0.4525, 1.06, 0); for (const [y, q] of [[0.55, 0.62], [1.5, 0.72]]) k.box(0.62, q, 0.072, dark, 0.4525, y, 0); for (const s of [-1, 1]) { k.ball(0.042, "#C99F45", 0.80, 1.02, s * 0.075, m); k.cyl(0.013, 0.013, 0.07, "#C99F45", 0.80, 1.02, s * 0.04, { ...m, rx: PI / 2 }, 8); } k.cyl(0.018, 0.018, 0.09, "#222222", 0.4525, 1.72, 0, { rx: PI / 2 }, 8);
        const o = k.build("Leaf", { shadow: true }); o.traverse(q => q.geometry && own(q.geometry)); L.add(o); const n = plate(own, 0.30, 0.15, 128, (g, W, HH) => { g.fillStyle = "#B8923F"; g.fillRect(0, 0, W, HH); g.fillStyle = "#1E1A15"; g.fillRect(4, 4, W - 8, HH - 8); g.fillStyle = "#F3E3B4"; g.font = "700 44px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(a.floor + a.letter, W / 2, HH / 2 + 2); }); n.position.set(0.4525, 1.88, -0.040); n.rotation.y = PI; L.add(n); L.position.set(this.X - 0.4525, 0, DZ - 1.12); this.g.add(L); this.sunny(o); this.swing(0);
        // (the hall's leaf was a finger wider than this one: all of it is cut out, or its edges would stand there with light behind them; between leaf and frame there's wood)
        const J = new Kit(), wd = "#CFC4AE"; for (const s of [-1, 1]) J.box(0.022, 2.11, 0.09, wd, s * 0.4645, 1.055, 0); J.box(0.95, 0.022, 0.09, wd, 0, 2.107, 0); const jo = J.build("Jamb", { shadow: true }); jo.traverse(q => q.geometry && own(q.geometry)); jo.position.set(this.X, 0, DZ - 1.12); this.g.add(jo); this.sunny(jo);
        this.hl = new THREE.PointLight("#FFE8C4", 5, 12, 1.4); this.hl.position.set(this.X - 1.5, 2.1, -4.6); this.g.add(this.hl); this.glow = new THREE.PointLight("#FFC98A", 5, 10, 1.3); this.glow.position.set(0.2, 0.7, -0.9); this.g.add(this.glow);
    }
    /** The door, 0 … 1: in it goes, and the light with it */
    swing(k) { this.ajar = k; const a = -k * 1.72; this.leaf.rotation.y = a; const x0 = this.X - 0.4525; this.U.uGap.value.set(k < 0.004 ? 90 : Math.max(x0, x0 + 0.905 * Math.cos(a)), this.X + 0.4525, 2.09, 0); }
    /** The front of the house and Bulk Night, seen from her window */
    below(low) {
        const own = this.own, F = this.house = new Front(own, this.room, { low }), g = F.g; g.position.copy(OUT); g.updateMatrixWorld(true); this.bg = this.room.scene.background; const pick = PP; void pick;
        this.pieces = STREET.map(([id, x]) => { const S = STUFF[id], q = makePiece(id), p = new THREE.Group(); p.add(q.obj); q.obj.traverse(m => { if (m.isMesh && !(m.material.transparent && m.material.opacity < 0.9)) m.castShadow = m.receiveShadow = true; }); if (id === "carpet") { q.rolled = 1; q.tick(0, 0); const b = new THREE.Box3().setFromObject(q.obj), c = b.getCenter(new V3()), w = new THREE.Group(); q.obj.position.set(-c.x, -b.min.y, -c.z); w.add(q.obj); if (b.max.z - b.min.z > b.max.x - b.min.x) w.rotation.y = PI / 2; p.add(w); } else if (S.how !== "floor") { const b = new THREE.Box3().setFromObject(q.obj); q.obj.position.y -= b.min.y; } p.position.set(x, 0, Z); g.add(p); return { id, x, hx: id === "carpet" ? 1.02 : S.hx, at: "street", q, g: p }; });
        this.walk = new Sidewalk(own, g, this.pieces, { n: low ? 60 : 100 }); this.walk.film(true); const v = this.velvet = this.pieces.find(p => p.id === "velvet"); this.two = couple(); this.two.on(v.q.couch || v.q).do("bounce");
        // the left-hand pane goes up: the glass there is two halves, and the lower one is hers
        F.leafPane.visible = F.leafGlass.visible = false; F.bounce.intensity = 5; F.bounce.position.set(-0.8, H.top + 1.9, -2.6); const w = WIN.w / 4, S = this.sash = new THREE.Group(), k = new Kit(), c = "#F4ECDA"; for (const s of [-1, 1]) { k.box(0.05, WIN.h / 2, 0.045, c, s * (w / 2 - 0.06), 0, 0); k.box(w - 0.07, s < 0 ? 0.085 : 0.05, 0.045, c, 0, s * (WIN.h / 4 - 0.03), 0); } k.box(0.16, 0.02, 0.05, "#C99F45", 0, -WIN.h / 4 + 0.085, 0.02, { m: "shiny" }); const o = k.build("Sash", { shadow: true }); o.traverse(q => q.geometry && own(q.geometry)); const gl = own(new THREE.MeshStandardMaterial({ color: "#DCEBF2", transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false })), pg = own(new THREE.PlaneGeometry(w - 0.07, WIN.h / 2 - 0.04)); S.add(o, new THREE.Mesh(pg, gl)); for (let i = 0; i < 4; i++) for (const q of i ? [-1, 1] : [1]) { const o = new THREE.Mesh(pg, gl); o.position.set((i - 1.5) * w, H.top + WIN.y + q * WIN.h / 4, -0.17); g.add(o); } S.position.set(-WIN.w * 0.375, H.top + WIN.y - WIN.h / 4, -0.235); g.add(S); this.sy = S.position.y; this.WX = OUT.x - WIN.w * 0.375;
    }
    /** Which side of the window is on: the rooms, or what's below them */
    out(on) {
        this.isOut = on; const s = this.room; this.house.g.visible = on; for (const o of this.front_) o.visible = !on; this.roof.visible = true;   this.hl.intensity = on || this.inside ? 0 : 1.6; this.glow.intensity = on ? 0 : 5; s.sun.color.set(on ? "#FFCB8C" : "#FFB870"); s.sun.intensity = on ? 3.3 : 5.2; s.hemi.color.set(on ? "#E9DEE6" : "#FFE9D2"); s.hemi.groundColor.set(on ? "#8A6E5C" : "#B08A66"); this.hemi = s.hemi.intensity = on ? 1.15 : 1.85; /* (counted as one that throws shadows all the time, or every shader in here is made anew when she looks out: inside it only never does) */ { const q = s.sun.shadow; s.sun.castShadow = gfx.T.shadows; q.intensity = on ? 1 : 0; q.autoUpdate = on; q.needsUpdate = on; } const t = on ? OUT : new V3(); s.sun.position.set(t.x + (on ? -21 : -3), t.y + (on ? 18 : 19), t.z + 66); s.sun.target.position.set(t.x, t.y + (on ? 1 : 0), t.z + (on ? 4 : 0)); s.sun.target.updateMatrixWorld(); this.snap = true;
    }
    people() {
        const L = this.L = this.person("lulu", NB.lulu(), this.room); L.f.obj.traverse(q => { if (q.isMesh) q.castShadow = true; }); this.pot = pot(this.own); this.pot.traverse(o => { if (o.isMesh) { o.material = this.own(o.material.clone()); o.material.color.setRGB(0.70, 0.95, 1.38); } });          // (the evening is orange, the pot stays gray-blue)
        this.key = key(this.own, this.apt.label); this.key.rotation.set(0, PI, 0); this.g.add(this.key); this.key.visible = false;
        this.E = bareears(); L.steps = () => this.E.step(this.inside); if (this.from === "door") { L.put(this.X + 0.44, -3.66, 0); this.holds(true); } else { this.swing(0); this.inside = true; L.put(this.X + 0.70, -0.85, 0); this.holds(true); if (this.from === "window") { this.down(); L.put(0.9, 1.2, 0); } } this.solid = this.flat.walls.map(q => ({ ...q })); this.bounds = null;
    }
    holds(on) { const p = this.pot; if (on) { this.L.f.obj.add(p); p.position.set(0.045, 1.015, 0.255); p.rotation.set(0, 0.3, 0); this.L.pose("coatarm", 0.3); } else { this.g.add(p); this.L.pose("stand", 0.4); } this.arm = on; }
    down() { this.holds(false); this.pot.position.set(...this.stove); this.pot.rotation.set(0, PI / 2, 0); this.potOn = true; }
    walls = L => { const x = L.x, r = x < -3.1 ? [-9.15, -3.25] : x > 3.1 ? [3.25, 9.15] : [-2.95, 2.95]; if (L.z < -2.7) return null; const across = this.F && Math.abs(this.c.x) > 3.1 !== Math.abs(x) > 3.1; if (Math.abs(Math.abs(x) - 3.1) < (across ? 1.3 : 0.55) && L.z > -1.4 && L.z < 0.2) { r[0] = Math.min(r[0], x - 4); r[1] = Math.max(r[1], x + 4); r[0] = Math.max(-9.1, r[0]); r[1] = Math.min(9.1, r[1]); return { x0: r[0], x1: r[1], z0: Math.max(-1.15, L.z - 0.7), z1: Math.min(0, L.z + 0.7) }; } return { x0: r[0], x1: r[1], z0: -2.6, z1: 2.55 }; };

    shots() {
        const X = this.X, cx = OUT.x - 1.4, cy = -H.top, cz = OUT.z + Z, wx = 0.69; this.SHOTS = {
            // in the hall: a dark door, and then it isn't
            hall: { up: [X - 1.55, 2.25, -5.82, X + 0.12, 0.78, -3.6, 58], wide: [X - 1.9, 2.05, -5.85, X + 0.35, 0.92, -3.4, 46], to: { up: [X - 1.35, 2.15, -5.82, X + 0.10, 0.84, -3.4, 56], wide: [X - 1.65, 1.95, -5.85, X + 0.33, 0.95, -3.2, 44] }, sec: 4.5, about: ["L"] },
            // from the window back: all that floor, and she's in the door
            rooms: { up: [1.55, 2.20, 2.55, -0.75, 0.72, -2.4, 62], wide: [2.55, 1.95, 2.50, -0.75, 0.80, -2.0, 50], to: { up: [1.35, 1.95, 2.55, -0.80, 0.78, -2.2, 61], wide: [2.35, 1.75, 2.50, -0.75, 0.82, -1.9, 48] }, sec: 5, about: ["L"] },
            // beside her, over the counter: the pot in her hands, and then on the stove
            stove: { up: [8.10, 1.52, 0.90, 8.62, 1.10, -1.24, 48], wide: [8.20, 1.50, 0.70, 8.52, 1.14, -1.24, 36], about: ["L"] },
            hello: { up: [0.0, 1.35, 2.3, 0.0, 1.10, -1.2, 50], wide: [0.0, 1.35, 2.3, 0.0, 1.1, -1.2, 42] },
            // the glass: the whole Parkway down to the line at the end; and then what's right under it
            glass: { up: [wx, 1.86, 2.38, wx + 0.1, 1.80, 8, 66], wide: [wx, 1.80, 2.30, wx + 0.1, 1.78, 8, 50] }, glass2: { up: [wx, 1.78, 2.66, wx + 0.1, -2.6, 8, 66], wide: [wx, 1.74, 2.66, wx + 0.1, -2.2, 8, 50] },
            down: { up: [cx + 0.4, 0.4, OUT.z + 1.9, cx + 0.4, cy, cz + 1.2, 46], wide: [cx + 0.4, 0.4, OUT.z + 1.9, cx + 0.4, cy, cz + 1.4, 36] }, couch: { up: [cx + 1.1, cy + 9.2, cz + 11.2, cx, cy + 0.65, cz, 29], wide: [cx + 1.6, cy + 7.6, cz + 11.5, cx, cy + 0.6, cz, 19] },
            ends: { up: [cx + 0.5, cy + 8.6, cz + 12.2, cx, cy + 0.7, cz, 42], wide: [cx + 1.2, cy + 7.6, cz + 12, cx, cy + 0.7, cz, 24] },
            sash: { up: [this.WX + 0.55, 1.12, OUT.z + 2.45, this.WX + 0.04, 1.30, OUT.z - 0.4, 46], wide: [this.WX + 1.0, 1.10, OUT.z + 2.3, this.WX + 0.30, 1.32, OUT.z - 0.4, 37], about: ["L"] },
            shout: { up: [this.WX + 0.45, 1.02, OUT.z + 2.5, this.WX + 0.04, 1.30, OUT.z + 0.1, 41], wide: [this.WX + 0.95, 1.0, OUT.z + 2.4, this.WX + 0.42, 1.30, OUT.z, 34], about: ["L"] },
            // over the awning, from her side of the street: all those faces, and two of them with their hands under a couch
            heard: { up: [cx - 4.5, cy + 6.6, OUT.z + 2.3, cx + 0.05, cy + 0.7, cz, 43], wide: [cx - 4.0, cy + 6.6, OUT.z + 3.6, cx - 0.30, cy + 0.6, cz, 37], to: { up: [cx - 4.6, cy + 6.4, OUT.z + 2.4, cx + 0.05, cy + 0.7, cz, 41], wide: [cx - 4.1, cy + 6.4, OUT.z + 3.7, cx - 0.30, cy + 0.6, cz, 35.5] }, sec: 4 },
        };
        this.on.echohello = () => { this.L.f.feel("laugh"); this.L.f.look(null); for (const [d, v] of [[0.55, 0.05], [0.95, 0.028], [1.4, 0.014]]) { tone(520, 0.32, "triangle", v, 400, d); } }; this.on.thatsmine = () => { this.L.f.feel("surprised"); this.shouts = this.t; };
    }

    async plays() {
        const { L } = this; if (this.from === "door") { this.dark = 1; this.cut("hall"); await this.wait(0.9); this.E.play("door-opens", { vol: 0.8 }); L.hand = { x: this.X + 0.35, y: 1.04, z: FACE - 0.10, w: 1, left: false }; await this.Z.over(1.9, k => { this.swing(soft(k)); if (k > 0.25) L.hand = null; }); this.swing(1); L.hand = null; L.f.feel("awe"); await this.wait(1.3); this.inside = true; this.dim = 0; const go = L.go([[this.X + 0.05, -3.45], [this.X, -2.2], [this.X + 0.70, -0.85]], 0.95); await this.when(() => L.z > -3.25, 4); this.cut("rooms"); this.dark = 0; await this.when(() => L.z > -1.9, 4); this.Z.over(0.55, k => this.swing(1 - k * k)).then(() => { this.swing(0); this.E.echo("door-shuts", { vol: 0.8 }); this.shake = 0.006; }); await go; await this.wait(0.9); }
        this.bounds = this.flat.bounds; this.follow({ yaw: 0, over: this.from === "door" ? 0.01 : 0 }); this.idle = 0; if (this.from !== "window") await this.about(); else this.greeted = true; await this.window();
    }
    /** Three rooms with nothing in them. Till she's at the window with her hands free and says so (✋), or till she has gone there by herself */
    async about() {
        const { L } = this, S = this.stove, at = [S[0] - 0.62, S[2]]; this.free = true; this.roam = true; let own = 0; this.toWin = false; await this.when(() => {
            if (this.toWin) return true; if (this.busy || L.way.length) return false; if (this.idle < T.idle) { own = 0; return false; } own += 1; if (own > 1 && this.t < this.next) return false; this.next = this.t + 0.6;
            if (!this.potOn) { const way = L.x < 2.6 ? [[2.55, -0.62], [3.7, -0.62], at] : [at]; L.go(way, 1.25, PI / 2).then(ok => { if (ok) this.puts(); }); } else if (!this.greeted) { if (L.x > 2.6) L.go([[3.7, -0.62], [2.4, -0.62], [0.6, -0.5]], 1.25, 0.5).then(ok => { if (ok) this.greets(); }); else this.greets(); } else L.go([[-0.6, 1.9]], 1.2, 0).then(ok => { if (ok) this.toWin = true; }); return false;
        }); this.roam = false; this.free = false; this.spot = null;
    }
    async puts() { if (this.busy || this.potOn) return; this.busy = true; this.free = false; const L = this.L, S = this.stove; L.h = L.turn = Math.atan2(S[0] - L.x, S[2] - L.z); L.f.look(new V3(...S)); const p = this.pot; const a = p.getWorldPosition(new V3()), b = new V3(...S), up = new V3(a.x + 0.07, a.y + 0.06, S[2]); this.holds(false); p.position.copy(a); L.pose("hold", 0.2);
        const both = () => { for (const [k, s] of [["hand", 1], ["hand2", -1]]) L[k] = { x: p.position.x - 0.01, y: p.position.y + 0.12, z: p.position.z + s * 0.165, w: 1, left: s < 0 }; }; p.rotation.set(0, PI / 2, 0); both(); this.cut("stove");
        await this.Z.over(0.35, k => { p.position.lerpVectors(a, up, soft(k)); both(); }); await this.wait(0.55); await this.Z.over(0.60, k => { p.position.lerpVectors(up, b, soft(k)); p.position.y += Math.sin(k * PI) * 0.05; L.bow = 0.10 * soft(k); both(); }); this.down(); this.E.echo("tray-lands", { vol: 1.1, rate: 0.86 }); tone(1240, 0.7, "sine", 0.02, 1230); rumble(0.3, 0.2, 60); await this.wait(0.25); L.hand = L.hand2 = null; L.pose("stand", 0.4); L.f.feel("proud"); await this.Z.over(0.4, k => { L.bow = 0.10 * (1 - soft(k)); }); await this.wait(0.6); L.f.look(null); L.f.feel("calm"); this.follow({ yaw: L.h }); this.busy = false; this.free = true; this.idle = Math.min(this.idle, T.idle); }
    /** The rooms say it, too; then somebody under them does */
    async greets() {
        if (this.busy) return; this.busy = true; this.greeted = true; this.free = false; const L = this.L; L.stop(); L.f.feel("smile"); L.f.look(null); await this.say("echohello"); await this.wait(1.5); L.f.feel("calm"); for (let i = 0; i < 3; i++) { tone(92, 0.13, "sine", 0.20, 58); this.E.broom(); rumble(0.4, 0.3, 70); this.shake = 0.011; this.hop = 1; if (i === 0) { L.f.feel("surprised"); L.f.look(new V3(L.x + Math.sin(L.h) * 0.4, 0, L.z + Math.cos(L.h) * 0.4)); } await this.wait(0.33); } await this.wait(0.9); L.f.look(null); L.f.feel("calm"); this.busy = false; this.free = true; this.idle = Math.min(this.idle, T.idle - 1);
    }
    async window() {
        const { L } = this; await L.go([[-0.6, 1.95]], 1.3, 0); L.f.look(null); this.cut("glass", 1.3); await this.wait(0.62); L.f.obj.visible = false; await this.wait(2.2); this.murmur = 1; this.cut("glass2", 1.25); await this.wait(1.15); this.out(true); this.murmur = 2; L.put(this.WX, 2.42, 0); this.cut("down"); await this.wait(0.7); this.cut("couch", 3.4); await this.wait(5.0);
        // that's what she looks like from out there
        L.f.obj.visible = true; L.f.feel("awe"); L.f.look(new V3(OUT.x - 1.4, -9, OUT.z + 5)); this.cut("sash"); L.hand = this.at(-0.20, 0); L.hand2 = this.at(0.20, 0); let ok = await this.hand(() => new V3(this.WX, WIN.y - WIN.h / 2 + 0.10, OUT.z), T.sash);
        this.two.do("lift"); if (ok) this.hurry = 1.55; else { this.cut("ends"); await this.wait(4.7); this.cut("sash"); await this.wait(0.35); }
        this.E.play("window-up", { vol: 1.4 }); rumble(0.4, 0.3, 160); await this.Z.over(0.62, k => { this.up = soft(k) * 0.80; L.hand = this.at(-0.20, this.up); L.hand2 = this.at(0.20, this.up); }); this.E.play("sash", { vol: 0.35, secs: 0.4 }); this.murmur = 3; L.hand = L.hand2 = null; await this.Z.over(0.35, k => { this.lean = soft(k); }); this.cut("shout"); L.hand = { x: this.WX - 0.30, y: 0.78, z: OUT.z + 0.02, w: 1, left: false }; L.hand2 = { x: this.WX + 0.30, y: 0.78, z: OUT.z + 0.02, w: 1, left: true };
        const c = this.walk.c, me = c.here(new V3(this.WX, 1.4, OUT.z + 0.3)); const p = this.say("thatsmine"); await this.wait(1.25); c.first(me, [-1.4, Z]); await this.wait(0.15); this.hushed = true; c.all(me, 1.1); for (const q of ["her", "him"]) this.two[q].feel("caught"); this.two.look(new V3(this.WX, 1.4, OUT.z + 0.3)); await p; await this.when(() => this.two.done, 2); this.hurry = 1; this.cut("heard"); await this.wait(3.6); this.done = true; if (this.o.then) this.o.then(this);
    }
    /** her hands on the sash */
    at(dx, y) { return { x: this.WX + dx, y: WIN.y - WIN.h / 2 + 0.10 + y, z: OUT.z - 0.33, w: 1, left: dx > 0 }; }

    every(dt, use) {
        const L = this.L, S = this.stove; this.spot = null; if (this.roam && !this.busy) { const s = !this.potOn && Math.hypot(L.x - S[0], L.z - S[2]) < 1.25, w = this.potOn && L.z > 1.35 && L.x > -2.4 && L.x < 2.6; if (s) { this.spot = new V3(S[0], S[1] + 0.10, S[2]); if (use) void this.puts(); } else if (w) { this.spot = new V3(cl(L.x, -1.4, 1.7), 1.30, 2.75); if (use) this.toWin = true; } else if (!this.greeted) { this.spot = new V3(L.x, 2.02, L.z); if (use) void this.greets(); } else if (use && this.t > (this.again || 0)) { this.again = this.t + 1.6; for (const [d, v] of [[0, 0.05], [0.3, 0.028], [0.62, 0.014]]) tone(520, 0.3, "triangle", v, 400, d); } }
        this.U.uHer.value.set(L.x, L.z, L.f.obj.visible && !this.isOut ? 1 : 0); if (this.isOut) { this.walk.update(dt, { cam: this.room.camera }); this.two.update(dt * (this.hurry || 1)); if (this.sash) this.sash.position.y = this.sy + (this.up || 0); }
        if (!this.isOut) { this.dk = this.dk == null ? this.dark || 0 : this.dk + ((this.dark || 0) - this.dk) * tau(dt, 30); this.room.hemi.intensity = lerp(this.hemi, 0.62, this.dk); this.glow.intensity = 5 * (1 - this.dk); }
        if (this.hop > 0) { this.hop = Math.max(0, this.hop - dt * 6); if (this.potOn) this.pot.position.y = S[1] + 0.012 * Math.sin(this.hop * PI); } const q = this.murmur || 0; if (this.shot === "couch" && this.murmur && (this.mn = (this.mn || 0) - dt) < 0) { this.mn = 0.95; this.E.play("cushion", { vol: 0.8, rate: 1.1 }); } this.E.update(dt, { hall: !this.inside, out: !!this.isOut, crowd: [0, 0.35, 0.75, 1][q], hz: [500, 420, 5000, 9000][q], hush: this.hushed ? 1 : 0 });
    }
    late(dt) { if (this.lean) { const sh = this.shouts && this.t - this.shouts < 2.4 ? Math.sin((this.t - this.shouts) * 17) * 0.018 : 0; this.L.bow = this.lean * (0.50 + sh); } void dt; }
    lens(dt) { super.lens(dt); if (!this.isOut) { const c = this.room.camera, v = this.fake || (this.fake = { position: new V3() }); v.position.set(-c.position.x, c.position.y, -c.position.z); this.flat.V.view.update(dt, v); } }
    away() { this.E.stop(); this.walk.c.dispose(); this.two.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); for (const p of this.pieces) if (p.q.free) p.q.free(); this.room.dispose(); void lerp; void tau; }
}
