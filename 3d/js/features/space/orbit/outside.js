// features/space/orbit/outside.js: 🌌 everything that is not in the room: Earth, the stars, the sun, the moon, the booster that falls away. Its own scene, so the towns are not drawn; the camera is the game's own.
// The scene carries the same lamps as the world has (as many of each), so what was built for the world is ready here and the change in the cloud costs nothing.
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import { makeEarth } from "./earth.js";
import { skySteps } from "./sky.js";
import { altitude, sunOf, sunTurn, track } from "./orbit.js";
import * as Light from "./light.js";
import { CLOUDS } from "./orbit-data.js";
import { makeDeck } from "./below.js";

const MOON = new THREE.Vector3(-0.34, 0.20, -1).normalize(), _q = new THREE.Quaternion(), V = new THREE.Vector3(), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Seconds since dt frames were good: long ones make Earth plainer (a number), good ones bring it back. */
class Ease { constructor(E) { this.E = E; this.bad = 0; this.good = 0; } frame(ms) { if (ms > 34) { this.bad++; this.good = 0; } else { this.good++; if (this.good > 20) this.bad = 0; } if (this.bad > 24) { this.E.full(false); this.bad = 0; } if (this.good > 900 && !this.E.isFull) { this.E.full(true); this.good = 0; } } }
export function* outsideSteps({ tier = "medium" } = {}) {
    const scene = new THREE.Scene(), E = makeEarth({ tier }), K = yield* skySteps({ tier }), room = new THREE.Group(), way = {}, st = { alt: 0.0034, day: 1, sun: new THREE.Vector3(0, 1, 0), sunK: 1, sunC: new THREE.Color(1, 1, 1), edge: 1, o: 0, turn: 0, side: 0.62, ready: false }, lamps = []; scene.name = "Space"; scene.background = new THREE.Color("#000000"); scene.userData.warm = true;
    if (ctx.scene.fog) scene.fog = ctx.scene.fog.isFogExp2 ? new THREE.FogExp2("#000", 0) : new THREE.Fog("#000", 1e6, 2e6);
    ctx.scene.traverseVisible(o => { if (!o.isLight) return; const c = o.clone(false); c.userData = {}; if (c.shadow) { c.shadow.autoUpdate = false; c.shadow.needsUpdate = false; } if (c.target) { c.target = new THREE.Object3D(); scene.add(c.target); } lamps.push([o, c]); scene.add(c); });
    room.name = "Space_room"; scene.add(room, E.obj, K.obj); const ease = new Ease(E), deck = (yield, makeDeck(tier)); scene.add(deck.mesh); let gone = null; const jet = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 14, 1, true).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.62, 0.25), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })); jet.name = "Space_jet"; jet.visible = false; jet.frustumCulled = false; scene.add(jet);
    return {
        scene, room, earth: E, sky: K, st, way,
        async load(slice) { await E.load(slice); for (let i = 0; i < 9; i++) { await slice(); if (!E.upload(ctx.renderer, i)) break; } st.ready = true; return true; },
        /** o = seconds of orbit, T = seconds since liftoff (how high), night 0..1 (it left in the dark) */
        at(o, T, night = 0, turn = null, side = null) { if (side != null) st.side = side; st.o = o; st.alt = altitude(T); track(o, way); st.turn = turn != null ? turn : sunTurn(o, night); sunOf(st.turn, st.sun, st.side); const q = Light.see(st.alt, st.sun); st.sunK = q.k; st.sunC = q.c; st.disc = q.disc; st.edge = q.edge; st.day = Light.day(st.alt, st.sun); },
        /** The booster lets go: a copy of it, on its own way back. t = seconds since */
        booster(ship, t) { if (!gone && t >= 0 && t < 17 && ship) { gone = ship.booster.clone(true); gone.name = "Space_booster"; gone.traverse(m => { if (m.isMesh && m.material.transparent) m.visible = false; }); scene.add(gone); } if (!gone) return; if (t > 17) { jet.visible = false;  gone.removeFromParent(); gone = null; return; }
            // it slides out from under the floor, ahead and down, and turns over once, slowly, on its way to the blue
            const u = Math.max(0, t), b = clamp((u - 6.5) / 10), s = u * u * 0.055 + u * 0.9; gone.position.set(-3.2 - u * 0.62, -26 - s * 2.4 - 260 * b * b, -13 - u * 3.4 - s * 1.7 - 420 * b * b * (1.6 - 0.6 * b));
            // little puffs turn it over, the engines light for the way back, and it is a spark, and then it isn't there
            const f = clamp((u - 1.2) / 5), turn = f * f * (3 - 2 * f); gone.rotation.set(-0.62 - 2.05 * turn, 0.25 * turn, -0.12 * u * 0.2); const e = clamp((u - 6.2) / 0.7) * clamp((16.6 - u) / 1.2); jet.visible = e > 0.01; if (jet.visible) { const L = (3.6 + 5 * b) * (0.88 + 0.12 * Math.sin(u * 47)), w = (0.9 + 2.6 * b) * e; jet.quaternion.copy(gone.quaternion); V.set(0, -1, 0).applyQuaternion(gone.quaternion); jet.position.copy(gone.position).addScaledVector(V, L * 0.5); jet.scale.set(w, L * e, w); } },
        /** Every frame, when the camera stands where it will: */
        draw(camera, dt, T) {
            for (const [a, b] of lamps) { b.color.copy(a.color); if (a.isHemisphereLight) { b.intensity = 0.55; b.color.setRGB(0.25, 0.28, 0.36); b.groundColor.setRGB(0.35, 0.55, 0.9).multiplyScalar(st.day); } else if (a.isDirectionalLight) { b.intensity = 3.0 * st.sunK; b.color.setRGB(st.sunC.x, st.sunC.y, st.sunC.z); b.position.copy(st.sun).multiplyScalar(50); } else b.intensity = 0; }
            { const k = clamp((44 - T) / 9), D = deck.U; deck.mesh.visible = k > 0.01; if (deck.mesh.visible) { const h = (st.alt - 0.0021) * 1000; D.uY.value = -h; D.uGo.value = st.o * 0.9; D.uK.value = k; D.uSun.value.copy(st.sun); D.uSunC.value.copy(st.sunC).multiplyScalar(2.4 * st.sunK); D.uSkyC.value.set(0.20, 0.32, 0.55).multiplyScalar(0.12 + st.day); D.uFogC.value.set(0.34, 0.52, 0.80).multiplyScalar(0.05 + st.day); } }
            ease.frame(dt * 1000); E.set(camera, { pos: V.set(0, 1 + st.alt, 0), rot: way.rot, sun: st.sun, t: st.o }); E.U.uTurn.value = CLOUDS + st.o * 0.00016; const air = clamp((0.02 - st.alt) / 0.014);
            K.set({ camera, turn: _q.copy(way.rot).invert(), sun: st.sun, moon: MOON, day: Math.max(st.day, air), sunK: st.sunK, sunC: st.sunC, disc: st.disc, px: ctx.renderer.getPixelRatio(), hide: air });
        },
        get lit() { return st.day; }, dispose() { E.dispose(); K.dispose(); deck.dispose(); jet.geometry.dispose(); jet.material.dispose(); if (gone) gone.removeFromParent(); for (const [, b] of lamps) if (b.dispose) b.dispose(); scene.clear(); },
    };
}
