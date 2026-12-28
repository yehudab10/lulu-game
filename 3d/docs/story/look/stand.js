// the bench: one person on a plain floor, to look at closely. ?who=…&at=face|bust|full|hand&yaw=…&m=dusk|late|night|noon
import * as THREE from "three";
import { U, moment, lamp, tick } from "look/light.js";
import { loadPerson } from "look/person.js";
const q = new URLSearchParams(location.search), num = (k, d) => q.has(k) ? +q.get(k) : d, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(num("dpr", Math.min(devicePixelRatio, 2))); R.setSize(innerWidth, innerHeight); document.body.append(R.domElement); R.outputColorSpace = THREE.LinearSRGBColorSpace;
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, .05, 200); S.background = new THREE.Color(q.get("bg") || "#30303c"); moment(q.get("m") || "dusk"); if (q.get("lamp")) lamp(q.get("lamp").split(",").map(Number), { k: num("lk", 2.4) });
const p = await loadPerson(q.get("url") || "../../../assets/story/people/" + (q.get("who") || "first"), {}); S.add(p.obj);
const AT = { face: [1.5, .55, 24], bust: [1.38, 1.15, 28], full: [.82, 4.4, 26], hand: [.86, 1.0, 26], head: [1.5, .8, 24], mouth: [1.43, .3, 20], eye: [1.51, .3, 20] }, [y, r, f] = AT[q.get("at") || "full"], yaw = num("yaw", 25) * Math.PI / 180, pi = num("pitch", 6) * Math.PI / 180, cx = num("cx", 0), cy = num("cy", 0);
cam.fov = f; cam.updateProjectionMatrix(); cam.position.set(cx + Math.sin(yaw) * Math.cos(pi) * r, y + cy + Math.sin(pi) * r, Math.cos(yaw) * Math.cos(pi) * r); cam.lookAt(cx, y + cy, 0);
if (q.has('cloth')) p.head('cloth'); if (q.has('wire')) p.mesh.material.wireframe = true;
window.NOLOOK = q.has('profile'); const { act } = await import("./bench-act.js").catch(() => ({})); window.P = p; window.THREE = THREE; let t = performance.now(), n = 0;
function draw(now) { const dt = Math.min(.05, (now - t) / 1000); t = now; if (act) act(p, dt, q, cam); tick(dt, q.has("still") ? num("still", 1) : null); R.render(S, cam); if (++n === 3) window.READY = true; requestAnimationFrame(draw); } requestAnimationFrame(draw);
