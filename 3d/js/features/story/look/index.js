// THE LOOK OF THE STORY, one door to all of it.   const look = await makeLook(renderer, { tier, base });
//   await look.place("yard/yard") · const oro = await look.person("oro", { gait }) · look.moment("dusk", "night", .3) · look.talk(oro, mose) · look.frame(dt) · look.dispose()
// Nothing here knows the open world and nothing of the open world is touched: own scene, own shaders, own shadow pictures. dispose() gives every byte back.
import * as THREE from "three";
import { U, moment, MOMENTS, lamp, lampList, tick } from "./light.js";
import { loadPerson } from "./person.js";
import { loadPlace, loadThings, surfaces, dropSurfaces } from "./world.js";
import { makeSky, SKY } from "./sky.js";
import { makeShadows } from "./shadow.js";
import { makePost } from "./post.js";
import { makeFlames } from "./flame.js";
import { loadCrowd } from "./crowd.js";
import { makeSmoke } from "./smoke.js";
import { makeDust } from "./dust.js";
import { Actor } from "./moves.js";
import { setPack, PACK, prepare, LATE, later } from "./pack.js";
/** what a chapter will need, packed ahead of time (call it from the room before): prepareLook(renderer, { tier, base, people: ["oro", …] }) */
export async function prepareLook(renderer, { tier = "medium", base = "assets/story/", people = [], surf = "surf/surf" } = {}) { const T = TIERS[tier]; setPack(renderer, T.pack); await prepare([base + surf + "_c", base + surf + "_n"], { size: T.surf, layers: 8 }); await prepare(people.flatMap(p => [`${base}people/${p}_c`, `${base}people/${p}_n`]), { size: T.tex }); }
export { PACK, moment, MOMENTS, lamp, lampList, Actor, U };
// what each level pays for. LOW has no shadow picture drawn every frame: the place's own is drawn once a moment, people darken the ground by a formula.
export const TIERS = {
    high: { mesh: "", pack: false, ratio: 2, tex: 1, surf: 1, shadow: 2048, lampShadow: true, soft: true, post: true, dof: true, samples: 4, dust: 260 },
    medium: { mesh: "_m", pack: true, ratio: 1.5, tex: 1, surf: 1, shadow: 1024, lampShadow: true, soft: false, post: true, dof: true, samples: 4, dust: 140 },
    low: { mesh: "_m", pack: false, ratio: 1.25, tex: .5, surf: .5, shadow: 1024, lampShadow: false, soft: false, post: false, dof: false, samples: 0, dust: 60, once: true },
};
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** small ones: their own body throws their shadow, no second one is fetched for it */
const LIGHT = new Set(["yose1", "maid", "oldman", "athenian", "uncle", "kohen", "torchman", "levi"]);
export async function makeLook(renderer, { tier = "medium", base = "assets/story/", width = innerWidth, height = innerHeight, ratio = devicePixelRatio, fov = 38, scene = null, own = true, surf = "surf/surf", things = "things/things", late = false, /* nothing over the finished picture: for places that bring their own */ flat = false } = {}) {
    LATE.on = late;
    const T = flat ? { ...TIERS[tier], post: false, dof: false } : TIERS[tier], S = scene || new THREE.Scene(), cam0 = new THREE.PerspectiveCamera(fov, width / height, .08, 260), pr = Math.min(T.ratio, ratio), keep = { ratio: renderer.getPixelRatio(), cs: renderer.outputColorSpace, auto: renderer.autoClear, tone: renderer.toneMapping, size: renderer.getSize(new THREE.Vector2()) }; if (own) { renderer.setPixelRatio(pr); renderer.setSize(width, height, false); } const buf = renderer.getDrawingBufferSize(new THREE.Vector2()), pw = own ? width * pr | 0 : buf.x, ph = own ? height * pr | 0 : buf.y; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.autoClear = false; renderer.toneMapping = THREE.NoToneMapping;
    setPack(renderer, T.pack); const defines = T.soft ? { SOFT: 1 } : T.once ? {} : { SHADOWED: 1 }, sh = makeShadows(renderer, T.shadow), post = T.post ? makePost(renderer, pw, ph, { samples: T.samples }) : null, sky = makeSky(), flames = makeFlames(), dust = makeDust(T.dust), smoke = makeSmoke(); S.add(sky, flames, dust, smoke); if (own) S.matrixWorldAutoUpdate = false; const people = [], places = [], lamps = [], crowds = []; let focus = v(0, 0, 0), stale = true, m0 = "dusk", span = 7.5; U.uVig.value = T.post || flat ? 0 : .32; U.uScreen.value.set(pw, ph);
    const L = {
        tier, T, base, surf, scene: S, camera: cam0, people, places, sky, dust, post, focus, blur: 0, shadowLamp: null, shadowFrom: null, beasts: [],
        async place(id, { at = [0, 0, 0] } = {}) { const p = await loadPlace(base + id, surfaces(base + surf, T.surf), { defines, light: 1 }); p.mesh.position.set(...at); p.mesh.updateMatrixWorld(); S.add(p.mesh); places.push(p); stale = true; return p; },
        async person(id, o = {}) { const p = await loadPerson(base + "people/" + id, { size: T.tex * (o.far || o.small ? .5 : 1), defines, tints: o.tints, smooth: !!o.smooth, mesh: o.far ? "_s" : o.close ? "" : T.mesh, shadow: !T.once && (LIGHT.has(id) ? false : tier === "high" ? "_m" : "_s") }), a = new Actor(p, o); a.id = id; S.add(p.obj); people.push(a); if (o.laps !== false && !o.small && !o.far) { if (o.laps) await p.laps(); else later(() => p.gone || p.laps()); }          /* (what they wear when they sit: on its way before anybody sits) */ return a; },
        /** Tomorrow, or another small animal (lamb.js): it takes the light of the place like the people do */
        async lamb(o = {}) { const { loadLamb } = await import("./lamb.js"), a = await loadLamb(base + (o.url || "people/lamb"), { size: T.tex, defines, mesh: o.far ? "_s" : o.close ? "" : T.mesh, shadow: !T.once, ...o }); S.add(a.obj); L.beasts.push(a); return a; },
        async things() { return L._t || (L._t = await loadThings(base + things + ".things", surfaces(base + surf, T.surf), { defines })); },
        /** a street full of people in one draw (crowd.js) */
        async crowd({ max = 40, shadow = tier === "high", file = "crowd", shod = false } = {}) { const c = await loadCrowd(base + `people/${file}.crowd`, { max, defines, shadow, shod }); S.add(c.obj); crowds.push(c); return c; },
        /** over a hearth, out of a chimney, from a pinched wick (smoke.js) */
        smoke(at, o) { return smoke.userData.add(at, o); },
        lamp(at, o) { const l = lamp(at, o); lamps.push(l); return l; },
        moment(a, b = a, t = 0) { moment(a, b, t); m0 = [a, b, t]; const s = k => ({ night: 1, late: .45 })[k] || 0; SKY.uStars.value = s(a) * (1 - t) + s(b) * t; stale = true; },
        /** shaders + pictures ready before the first frame anyone sees (a phone would stand still in the middle of a scene) */
        async warm() { L.frame(0, true); if (renderer.compileAsync) await renderer.compileAsync(S, L.camera); L.frame(0); },
        frame(dt, dry) {
            tick(dt); if (people[0]) focus.copy(L.center || people[0].obj.position); for (const a of [...people, ...L.beasts]) if (a.obj.visible !== false) a.update(dt); L.draw(places[0], dry, dt); },
        /** the picture alone (somebody else moves the people). here = the place whose air they stand in */
        draw(here, dry, dt = 1 / 30) {
            const cam = L.camera, c = focus; if (!own) { const p = people.find(a => a.obj.visible); if (L.center) focus.copy(L.center); else if (p) focus.copy(p.obj.position); tick(dt); } if (here) for (const a of [...people, ...L.beasts]) if (a.obj.visible) a.p.lightAt(here, dt || 1, a.isLamb ? .4 : 1.1); for (const c of crowds) c.update(dry ? 0 : dt, here); caps(people); S.updateMatrixWorld(); cam.updateMatrixWorld(); for (const a of [...people, ...L.beasts]) if (a.obj.visible) a.p.film(cam); flames.userData.sync(); dust.userData.sync(cam); smoke.userData.sync(dry ? 0 : dt, cam);
            /* (a place with a sun and a picture of its own, look/mount.js: it draws everybody) */ if (L.paint) { if (!dry) L.paint(S, cam); return; }
            const l = L.shadowLamp || lampList[0]; if (T.once) { if (stale) { const all = [...people, ...L.beasts]; /* (whoever the camera has sent out of the picture stays out) */ const were = all.map(a => a.obj.visible); all.forEach(a => a.obj.visible = false); sh.render(S, v(0, 0, 0), { span: 9 }); all.forEach((a, i) => a.obj.visible = were[i] && !a.hidden); stale = false; } U.uLampShadowOn.value = 0; } else sh.render(S, c, { span: L.span || span, far: true, lamp: T.lampShadow && l && l.on > .02 ? L.shadowFrom || l.p : null, lampAt: L.lampAt || v(c.x, .9, c.z) }); if (dry) return;
            if (post) { post.u.focus.value.z = T.dof ? L.blur : 0; post.render(S, cam); } else { renderer.setRenderTarget(null); renderer.clear(); renderer.render(S, cam); }
        },
        info() { return { ...renderer.info.render, programs: renderer.info.programs.length, ...renderer.info.memory, pictures: +(PACK.bytes / 1048576).toFixed(1) }; },
        async dispose() { for (const a of [...people, ...L.beasts]) a.p.dispose(); for (const p of places) p.dispose(); L._t && L._t.dispose(); for (const c of crowds) c.dispose();  sh.dispose(); post && post.dispose(); for (const o of [sky, flames, dust, smoke]) { o.geometry.dispose(); o.material.dispose(); o.children.forEach(c => c.material.dispose()); } lamps.forEach(l => l.out()); if (own) { renderer.setPixelRatio(keep.ratio); renderer.setSize(keep.size.x, keep.size.y, false); } else for (const o of [sky, flames, dust, smoke]) o.removeFromParent(); renderer.outputColorSpace = keep.cs; renderer.autoClear = keep.auto; renderer.toneMapping = keep.tone; renderer.setRenderTarget(null); dropSurfaces(); },
    }; L.moment("dusk"); return L;
}
/** everybody as a soft upright shape: what they keep from the ground and the wall beside them */
function caps(people) { const A = U.uCapA.value, B = U.uCapB.value; for (let i = 0; i < A.length; i++) { const a = people[i]; if (!a || a.obj.visible === false || typeof a.p.halved === "string") { /* (under a blanket nobody stands there) */ A[i].set(0, -99, 0, 0); B[i].set(0, -98, 0, 0); continue; } const k = a.k, p = a.obj.position, h = a.rig.B.hips.matrixWorld.elements, c = a.rig.B.head.matrixWorld.elements; A[i].set((p.x + h[12]) / 2, p.y + .18 * k, (p.z + h[14]) / 2, .235 * k); B[i].set(c[12], c[13] + .07 * k, c[14], .125 * k); } }
