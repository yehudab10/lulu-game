// one picture, three ways: ?dir=a painted film | b carved | c block print   &m=dusk|late|night   (the pictures of DIRECTION.md)
import * as THREE from "three";
import { U, moment, lamp, tick } from "look/light.js";
import { loadPerson } from "look/person.js";
import { loadPlace, surfaces } from "look/world.js";
import { makeSky, SKY } from "look/sky.js";
import { makeShadows } from "look/shadow.js";
import { makePost } from "look/post.js";
import { Rig } from "look/rig.js";
import { makeFlames } from "look/flame.js";
const q = new URLSearchParams(location.search), num = (k, d) => q.has(k) ? +q.get(k) : d, dir = q.get("dir") || "a", A = q.get("base") || "/_s/", dpr = num("dpr", Math.min(devicePixelRatio, 2)), R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight); document.body.append(R.domElement); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = false;
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(num("fov", 34), innerWidth / innerHeight, .1, 200), W = innerWidth * dpr | 0, H = innerHeight * dpr | 0, defines = dir === "c" ? { BLOCK: 1, SOFT: 1 } : { SOFT: 1 }, set = { a: "film", b: "carved", c: "plain" }[dir];
const m = q.get("m") || "dusk"; moment(m); SKY.uStars.value = m === "night" ? 1 : m === "late" ? .5 : 0;
const [p, place] = await Promise.all([loadPerson(A + set + "/first", { defines, tints: {} }), loadPlace(A + "court/court", surfaces(A + (dir === "a" ? "court" : "court" + dir) + "/surf"), { defines })]); const sky = makeSky(); if (dir === "c") sky.material.defines.BLOCK = 1; const flames = makeFlames(); S.add(place.mesh, p.obj, sky, flames);
const L1 = lamp(place.lamps[0], { k: num("l1", m === "dusk" ? 9 : 8), flicker: .6 }), L2 = lamp(place.lamps[1], { k: num("l2", 5), flicker: .5 }), rig = new Rig(p), sh = makeShadows(R, 1024 * (dpr > 1 ? 2 : 1)), post = makePost(R, W, H);
const at = (q.get("at") || "-.42,-2.45").split(",").map(Number); p.obj.position.set(at[0], 0, at[1]); p.obj.rotation.y = num("ry", .75); const eye = (q.get("eye") || ".62,1.42,-.55").split(",").map(Number), look = (q.get("look") || "-.78,1.36,-3.2").split(",").map(Number); cam.position.set(...eye); cam.lookAt(...look); post.u.focus.value.set(Math.hypot(eye[0] - at[0], eye[2] - at[1]), dir === "b" ? .35 : 1.2, dir === "b" ? 1 : dir === "a" ? .45 : 0); if (dir === "c") post.u.bloom.value = 0;
// she stands with her weight on one leg, a shawl's end in her hands, and looks toward the lane
const s = rig.S; s.hip.set(.018, -.012, 0); s.hipR.z = -.03; s.spine.z = .035; s.chest.set(.03, .06, .01); s.neck.y = .10; s.head.set(.04, num("hy", -.05), -.03); s.hand.L.set(.055, .985, .235); s.hand.R.set(-.045, .965, .225); s.elbow.L.set(1, -.35, -.5); s.elbow.R.set(-1, -.35, -.5); s.grip.L = .55; s.grip.R = .62; s.thumb.L = s.thumb.R = .5; s.foot.L.set(.12, 0, .06); s.footR.L.y = .3; s.footR.R.y = -.12;
window.P = p; window.THREE = THREE; window.R = R; let n = 0, t0 = performance.now();
function draw(now) { const dt = Math.min(.04, Math.max(0, now - t0) / 1000); t0 = now; tick(dt, q.has("still") ? 1.3 : null); flames.userData.sync(); rig.apply(dt); p.lightAt(place, dt); S.updateMatrixWorld(); sh.render(S, p.obj.position, { span: 7, lamp: L1.p, lampAt: new THREE.Vector3(L1.p.x + .3, 1, L1.p.z + 3) }); post.render(S, cam); if (++n === 4) window.READY = true; requestAnimationFrame(draw); } requestAnimationFrame(draw);
