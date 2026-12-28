// features/story/stage.js — 📖 THE STAGE: one renderer, one map at a time. A map is put up from its chapter.js, played by run.js, and taken down whole before the next one is asked for.
// What a chapter may use is `G` below (3d/docs/story/ENGINE.md). Nothing of the open world is on this page: no coins, no law, no friends, no clock of its own that runs on.
import { acting } from "./look/acting.js";
import { again as insist } from "./net.js";
import * as THREE from "three";
import { input, updateInput, bindTouch, rumble } from "../../input.js";
import { ledger } from "./ledger.js";
import { saveStore, write, gameSettings, herLook } from "./drawer.js";
import { pushOut, RAD } from "./solids.js";
import { grayPerson, grayCrowd } from "./figure.js";
import { makeLight } from "./light.js";
import { makeCamera } from "./camera.js";
import { makeLoader, frameNaps, fetchVoice, fetchSound } from "./load.js";
import { makeRun } from "./run.js";
import { makeSteps, stepsOf } from "./steps.js";
import { makeLife, lifeOf } from "./life.js";
import { makeAhead } from "./ahead.js";
import { sound } from "./sound.js";
import { hold } from "./hold.js";
import { makeSpin, drawSpin } from "./spin.js";
import { hint } from "./hint.js";
import { talk } from "./talk.js";
import { menu } from "./menu.js";
import { makePet } from "./pet.js";
import { dedication } from "./dedication.js";
import { makeClose } from "./close.js";
import { check } from "./check.js";
import { MAPS, START } from "./chapters.js";

const $ = id => document.getElementById(id), TEST = /[?&]test\b/.test(location.search), S = saveStore("story"), GAME = gameSettings(), GONE = Symbol("gone");
const veil = $("veil"), hand = $("hand"), enough = $("enough"), ring = $("mark"), spinCv = $("spin"), gapEl = $("gap"), glintEl = $("glint"), canvas = $("scene"), body = document.body;
const low = GAME.quality === "low" || (GAME.quality !== "high" && matchMedia("(pointer: coarse)").matches && (navigator.hardwareConcurrency || 4) < 6);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }); renderer.debug.checkShaderErrors = TEST;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = !low; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
/** How the renderer stands when no map is up. A chapter may set all of it (features/story/look does); it's put back at its end. */
const PLAIN = { toneMapping: renderer.toneMapping, toneMappingExposure: 1, outputColorSpace: renderer.outputColorSpace, autoClear: true, sortObjects: true, localClippingEnabled: false }, SHADOW = { enabled: renderer.shadowMap.enabled, type: renderer.shadowMap.type, autoUpdate: true };
const plain = () => { Object.assign(renderer, PLAIN); Object.assign(renderer.shadowMap, SHADOW); renderer.setRenderTarget(null); renderer.setScissorTest(false); renderer.setClearColor(0, 1); size(); };
let ratio = Math.min(devicePixelRatio || 1, low ? 1 : 1.5); const upright = () => innerHeight > innerWidth;
function size() { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); if (cur) cur.camera.size(innerWidth, innerHeight); }

/** THE BUDGET a map (3d/docs/story/ENGINE.md › Memory): MB on the card, MB of decoded sound. */
export const BUDGET = { tex: 90, geo: 30, sound: 20 };
const T = { frames: 0, time: 0, maps: [], waits: [], over: [], lost: 0, slips: [], swept: [], /* (what a close-up that never came whole left behind: freed the same way, nobody's mistake) */ loose: [], left: 0 };
let cur = null, paused = false, busy = false, fadeAt = 1, fadeTo = 1, fadeV = 1, lostAt = 0, slow = 0;

function put(map) {
    const scene = new THREE.Scene(), chapter = map, script = chapter.script, light = makeLight(renderer, SHADOW.enabled), camera = makeCamera(), waits = new Set(); camera.size(innerWidth, innerHeight); light.into(scene); if (chapter.start) chapter.start(renderer, scene);
    const loader = makeLoader({ renderer, scene, camera: camera.cam, chapter, sound }), folk = new Map(), things = new Map(); let near = null, sceneV = null, dead = false, walking = false, offered = null, people = null, crowd = null, shot = null, shownIn = "";
    const person = spec => { const p = chapter.person ? chapter.person(spec, { THREE, models: people ? people.models : {}, G }) : grayPerson(spec); scene.add(p.obj); return p; };
    const G = {
        THREE, scene, chapter, light: (id, s) => { const d = (chapter.lights || {})[id]; if (!d) return slip(new Error(`no light "${id}"`)); light.set(id, d, s); G.lightIs = id; if (chapter.light) chapter.light(id, s); }, /** toward another light, as far as q, while somebody says so (light.js › toward) */ glow(id, q, ls) { const d = (chapter.lights || {})[id]; if (!d) return; light.toward(id, d, q, ls); if (chapter.glow) chapter.glow(id, q, ls); }, camera, folk, things, herLook: herLook(), home: {}, carry: [], set: S.set, facts: (S.facts[chapter.id] = S.facts[chapter.id] || {}), mark: null, glint: null, stir: null, seen: 0, used: false, solids: [], spots: {},
        // ── time: every wait is counted on the stage's clock, stands still in a pause and ends with the map ──
        until: fn => new Promise((res, rej) => { if (dead) return rej(GONE); waits.add({ fn, res, rej }); }), sleep: s => { let t = 0; return G.until(dt => (t += dt) >= s); }, read: () => (dead ? Promise.reject(GONE) : Promise.resolve()),
        fade(v, s = 1) { fadeTo = v; fadeV = s; if (!(s > 0)) fadeAt = v; return G.until(() => fadeAt === fadeTo); }, fadeNow(v) { fadeAt = fadeTo = v; },
        // ── her hands ──
        spin: null, spinning(on) { on ? G.spin.start() : G.spin.stop(); spinCv.hidden = !on; }, /** It lies there and her fingers know the way; she won't. For `s` seconds, or (0) under what is said, until spin: false. */ async refuse(s) { G.spin.refuse(true); spinCv.hidden = false; if (!s) return; await G.sleep(s); G.spin.refuse(false); spinCv.hidden = true; },
        child: null, stick(on) { body.classList.toggle("lean", on); }, gap(v) { gapEl.style.opacity = v.toFixed(2); sound.near(1 - v); }, nearCrowd: (x, z) => (crowd && crowd.near ? crowd.near(x, z) : null), binThing: id => { const had = G.carry.includes(id); if (had) { G.carry = G.carry.filter(k => k !== id); hands(); } bin(id); },
        pulled: 0, noise(id, on) { const L = G.noises || (G.noises = new Set()); on ? L.add(id) : L.delete(id); sound.layer(id, on ? (chapter.noises || {})[id] : null); },
        // ── places ──
        at(s) { if (Array.isArray(s)) return s; if (s === "her") return [G.her.x, G.her.z, G.her.face / RAD]; const f = folk.get(s); if (f) return [f.x, f.z, f.h / RAD]; const p = G.spots[s]; if (!p && things.has(s)) { const o = things.get(s).obj, q = o.getWorldPosition(new THREE.Vector3()); return [q.x, q.z, 0, q.y - G.y(q.x, q.z)]; } if (!p) { slip(new Error(`no spot "${s}"`)); return G.spots[G.lastAt] || [G.her.x, G.her.z, G.her.face / RAD]; } G.lastAt = s; return p; }, slip, over: e => e === GONE || dead,
        /** How high the ground is there (piece.height(x, z, y): y = where the one who asks stands, for a house with an upper floor). */
        y: (x, z, y = 0) => (G.piece && G.piece.height ? G.piece.height(x, z, y) : 0),
        /** Can that point [x, y, z] be seen on the screen now (not whether something stands in front of it)? */
        /** Fetch a close-up of the chapter's (chapter.close[id]) while she's busy here. → it (close.js) */
        closeUp(id) { const f = (chapter.close || {})[id]; if (!f) return null; return near || (near = makeClose(renderer, () => f(renderer, { tier: low ? "low" : "medium", ratio: ratio, width: innerWidth, height: innerHeight }))); },
        closeNow: () => near,
        inView(p) {
            const C = camera.cam.position, dx = p[0] - C.x, dz = p[2] - C.z, L = dx * dx + dz * dz, q = ((G.her.x - C.x) * dx + (G.her.z - C.z) * dz) / L;       // (what she herself stands in front of isn't seen)
            if (q > 0 && q < 1 && Math.hypot(C.x + dx * q - G.her.x, C.z + dz * q - G.her.z) < 0.3 && C.y + (p[1] - C.y) * q < 1.75) return false;
            const v = new THREE.Vector3(...p).project(camera.cam); return v.z < 1 && Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.85; },
        // ── an animal (pet.js) ──
        wide: () => !upright(), pet: null, petting(id, o = {}) { if (!id) { G.pet = null; return; } const f = folk.get(id); if (G.pet && G.pet.f === f) { G.pet.stay = !!o.stay; G.pet.t = 0; return; } G.pet = makePet({ f, her: () => G.her, solids: () => G.solids, wants: (o.wants || []).map(s => G.at(s)), seen: G.inView }); G.pet.stay = !!o.stay; G.pet.def = { pet: id, wants: o.wants, stay: !!o.stay }; },
        thingOf: id => thing(id),
        shake(k) { rumble(0.5 * k, 0.8 * k, 180); if (navigator.vibrate && input.device === "touch") navigator.vibrate(60); },
        toward(a, to) { const p = G.at(to); return Math.atan2(p[0] - a.x, p[1] - a.z); },
        // ── people ──
        /** She is somebody else from here on (a child lives on, and the story with her): `id` stands there already; who she was stays there as `was`. No cut: the picture stays, the camera comes down to her. */
        become(id, was) { const f = folk.get(id), h = G.her, old = herP; if (!f) throw new Error(`"${id}" isn't here`); G.halt(f); folk.delete(id); if (was) folk.set(was, { id: was, p: old, x: h.x, y: h.y, z: h.z, h: h.face, to: null, posed: "stand", pose(n) { this.posed = n; old.pose(n); } }); else old.dispose(); old.hold(null); herP = h.p = f.p; h.x = f.x; h.y = f.y; h.z = f.z; h.face = f.h; h.posed = null; h.speed = 0; me(id); hands(); },
        stand(id, at, pose) { let f = folk.get(id); if (!f) { const p = person({ id, ...script.cast[id] }); folk.set(id, f = { id, p, x: 0, y: 0, z: 0, h: 0, to: null, pose(n) { f.posed = n; p.pose(n); } }); } const p = at === id && G.spots[id] || G.at(at); /* (her own name as a place is the place, not herself) */ f.to = null; f.x = p[0]; f.z = p[1]; f.y = p[4] ?? 0; f.h = (p[2] || 0) * RAD; f.spot = at; f.pose(pose || "stand"); f.p.obj.visible = true; seat(f); return f; },
        leave(id) { const f = folk.get(id); if (f) { folk.delete(id); if (f.to) f.to.res(); f.p.dispose(); } }, halt(f) { if (f.to) { const t = f.to; f.to = null; t.res(); } },
        stroll(f, at, speed) { const p = G.at(at); G.halt(f); return new Promise((res, rej) => { f.to = { x: p[0], z: p[1], turn: p[2], v: speed, res, rej, t: 0 }; if (f.pose && f !== G.her) f.pose("walk"); }); },
        speaks(id, on) { const f = id === "her" ? G.her : folk.get(id); if (f) f.p.talk(on); }, turnTo(id) { const f = folk.get(id); if (f) { G.her.p.look(f.x, f.y + 1.5, f.z); f.p.look(G.her.x, G.her.y + 1.5, G.her.z); } },
        crowd(d) { if (crowd) { crowd.dispose(); crowd = null; } G.crowdIs = d || null; if (!d) return; crowd = (chapter.crowd || grayCrowd)({ ...d, path: d.path.map(s => G.at(s)), y: G.y }); scene.add(crowd.obj); if (crowd.eye) crowd.eye(camera.cam.position); },
        // ── things: in a place, or in her hands (two at the most) ──
        take(id) { if (!G.carry.includes(id)) G.carry.push(id); thing(id).at = null; hands(); }, drop(id, at) { G.carry = G.carry.filter(x => x !== id); lay(id, at); hands(); },
        // ── the glass ──
        walk(on) { walking = on; body.classList.toggle("walk", on); }, get walking() { return walking; },
        offer(id, label, go, key) { if (!go && talk.asideText) return this.unoffer(id); if (offered && offered.id !== id && offered.id === "use") return; if (!offered || offered.label !== label) { hand.textContent = ""; if (input.device !== "touch" && go) { const k = document.createElement("kbd"); k.textContent = key || (input.device === "gamepad" ? (input.padKind === "ps" ? "✕" : "A") : "E"); hand.appendChild(k); } hand.append(label); hand.hidden = false; } offered = { id, label, go }; },
        unoffer(id) { if (offered && offered.id === id) { offered = null; hand.hidden = true; hand.textContent = ""; } }, get offered() { return offered && offered.label; }, press() { const o = offered; if (o && o.go) { hand.hidden = true; hand.textContent = ""; offered = null; o.go(); return true; } return false; },
        /** Something she plays with somebody: what they say stands in one line at the top, never over her hands (story.css, .toy). enough(fn) = the quiet way out in the corner, always there from then on (○ / B, Backspace) */
        playing(on) { body.classList.toggle("toy", on); if (!on) G.enough(null); }, enough(fn, label = "That's enough") { enough.onclick = fn ? e => { e.stopPropagation(); fn(); } : null; if (fn && enough.hidden) { enough.textContent = ""; if (input.device !== "touch") { const k = document.createElement("kbd"); k.textContent = input.device === "gamepad" ? (input.padKind === "ps" ? "○" : "B") : "⌫"; enough.appendChild(k); } enough.append(label); } enough.hidden = !fn; },
        shot(d0, s) { shot = d0; const HP = (d0 && d0.hide) || []; for (const [k, f] of [["her", G.her], ...G.folk]) if (f && (HP.includes(k) || f.hid)) { f.hid = HP.includes(k); f.p.obj.visible = !f.hid; } if (G.piece && G.piece.root) { const h = d0 && d0.hide || null; if (h || G.hid) G.piece.root.traverse(o => { if (o.userData.hide) o.userData.hide(h); else if (h && o.isMesh && h.some(q => o.name.startsWith(q))) { o.visible = false; (G.hid = G.hid || []).push(o); } }); if (!h && Array.isArray(G.hid)) for (const o of G.hid) o.visible = true; G.hid = h ? G.hid || true : null; } let seen = null; const d = d0 && d0.up && upright() ? { ...d0, ...d0.up } : d0; camera.hold(d ? { ...d, at: () => { if (typeof d.at !== "string") return d.at; try { const p = G.at(d.at); seen = [p[0], G.y(p[0], p[1], p[4]) + (p[3] ?? 1.35), p[1]]; } catch (e) { if (!seen) throw e; /* (it has gone: she goes on looking at where it was) */ } return seen; } } : null, s); }, music(id, s) { const d = id ? (chapter.music || {})[id] : null; if (id && !d) return slip(new Error(`no music "${id}"`)); G.musicIs = id || null; if (!S.set.sound || !GAME.sound) return; G.tuneDue = sound.music(id || null, d, s) ? () => fetchSound(chapter.folder, d.file).then(ab => { if (!dead && G.musicIs === id) sound.tuneIs(id, ab); }) : null; /* (fetched when the picture is there, never before it) */ }, bed(id, s) { const d = id ? (chapter.beds || {})[id] : null; if (id && !d) return slip(new Error(`no bed "${id}"`)); G.bedIs = id || null; sound.bed(id || "", d, s); },
        ahead(piece) { loader.want(piece).catch(e => { if (!dead) console.warn("[story] next piece", piece, e); }); },
        // ── the save: only here, only at a quiet moment ──
        quiet(scene, i) { S.at = { map: chapter.id, scene, i, her: [+G.her.x.toFixed(2), +G.her.z.toFixed(2), +G.her.face.toFixed(2), +G.her.y.toFixed(2)], carry: [...G.carry], things: Object.fromEntries([...things].map(([k, t]) => [k, t.at])), home: { ...G.home }, folk: Object.fromEntries([...folk].map(([k, f]) => [k, [+f.x.toFixed(2), +f.z.toFixed(2), +(f.h / RAD).toFixed(0), f.posed, +f.y.toFixed(2)]])), light: light.id, bed: G.bedIs || null, music: G.musicIs || null, shot, crowd: G.crowdIs || null, who: G.who, walking, spin: G.spin.on, child: G.child ? G.child.def : null, pet: G.pet ? { ...G.pet.def, stay: G.pet.stay } : null, noises: [...(G.noises || [])] }; write(); T.quiet = (T.quiet || 0) + 1; },
        async setScene(id, s, stood) {
            G.walk(false); G.playing(false); G.unoffer("use"); G.mark = null; talk.goal(""); if (fadeAt < 1) await G.fade(1, 0.6); if (sceneIs && sceneIs !== id && !stood) G.facts["been_" + sceneIs] = 1; G.sceneIs = sceneIs = id; if (!stood && s.set) for (const [k, v] of Object.entries(s.set)) G.facts[k] = Number(v); const t0 = performance.now(), had = loader.has(s.piece);
            if (chapter.pieces.people) people = await loader.want("people"); const P = await loader.want(s.piece); G.models = Object.assign({}, people ? people.models : {}, P.models); if (dead) throw GONE; /* (who she is here may hang on what was chosen: as: { fact, is, then, else }) */ const AS = s.as && s.as.fact ? (String(G.facts[s.as.fact]) === String(s.as.is) ? s.as.then : s.as.else) : s.as, who = stood ? stood.who || "her" : AS || "her"; if (herP === nobody || G.who !== who) { herP.dispose(); herP = G.her.p = person({ id: who, color: "#a07a6c", ...(who === "her" ? script.her : script.cast[who]) }); me(who); } T.waits.push([`${chapter.id}/${id}`, Math.round(performance.now() - t0), had]); loader.show([s.piece], ["people", s.next, ...(s.keep || [])].filter(Boolean)); if (shownIn !== s.piece) { shownIn = s.piece; } G.solids = P.solids; G.spots = P.spots; G.piece = P;
            sound.voices(null); const turnV = sceneV = {}, voice = s.voice && S.set.sound && S.set.voices && GAME.sound ? fetchVoice(chapter.folder, s.voice === true ? id : s.voice, () => !dead && sceneV === turnV).then(v => v && sound.voices(...v)) : null;
            const sounds = Promise.all(sound.scene(S.set.sound && GAME.sound ? [...(s.sounds || []), ...stepsOf(chapter, s.piece, s.feet), ...lifeOf(chapter, s)] : null).map(k => fetchSound(chapter.folder, k).then(ab => (dead || sceneV !== turnV ? null : sound.own(k, ab))))).then(() => { const bd = (chapter.beds || {})[G.bedIs]; if (!dead && sceneV === turnV && bd && bd.file) G.bed(G.bedIs, 1.2); });
            for (const k of [...(G.noises || [])]) G.noise(k, false); for (const k of stood ? stood.noises || [] : s.noises || []) G.noise(k, true); G.child = G.pet = null; Object.assign(G.facts, script.switches || {}); for (const k of (new URLSearchParams(location.search).get("off") || "").split(",")) if (k in (script.switches || {})) G.facts[k] = 0; G.stick(false); G.gap(0); for (const k of [...folk.keys()]) G.leave(k); G.crowd(null); const keep = stood || {}; for (const [w, a] of Object.entries(stood ? keep.folk : s.people || {})) stood ? G.stand(w, a, a[3]) : Array.isArray(a) && typeof a[0] === "string" ? G.stand(w, a[0], a[1]) : G.stand(w, a);
            if (!stood) { const T1 = Object.fromEntries(Object.entries(s.things || {}).map(([k, a]) => [k, where(a)]).filter(e => e[1])); for (const [k, a] of Object.entries(T1)) if (!G.carry.includes(k)) { G.home[k] = a; lay(k, a); } for (const k of [...things.keys()]) if (!(k in T1) && !G.carry.includes(k)) bin(k); } else { G.home = { ...keep.home }; for (const [k, a] of Object.entries(keep.things || {})) a ? lay(k, a) : thing(k); G.carry = [...(keep.carry || [])]; }
            const h = stood ? [keep.her[0], keep.her[1], keep.her[2] / RAD, 0, keep.her[3]] : G.spots[s.her] || G.at(s.her); /* (a walk that wasn't waited for ends with its scene) */ G.halt(G.her); G.her.y = h[4] ?? 0; G.her.put(h[0], h[1], (h[2] || 0) * RAD); G.her.pose(null); G.her.p.look(null); if (G.act) G.act.scene(id); hands(); camera.behind(G.her.face); G.light(stood ? keep.light : s.light, 0); G.bed(stood ? keep.bed : s.bed, 1.5); { const m = stood && "music" in keep ? keep.music : s.music; if (m !== undefined || !chapter.music) G.music(m || null, s.musicSecs); } G.shot(stood ? keep.shot : s.cam && s.cam !== "free" ? s.cam : null, 0); if (stood ? keep.crowd : s.crowd) G.crowd(stood ? keep.crowd : s.crowd);
            G.spinning(!!(stood ? keep.spin : s.spin)); if (stood && keep.child && folk.has(keep.child.hand)) G.handBack(keep.child); if (stood && keep.pet && folk.has(keep.pet.pet)) G.petting(keep.pet.pet, keep.pet); if (stood && keep.walking) G.walk(true); await loader.settle(); if (dead) throw GONE; await Promise.race([Promise.all([voice, sounds]), new Promise(r => setTimeout(r, 2500))]); if (P.waitFor) /* (a piece may have something of its own to wait for: a painting) */ await Promise.race([P.waitFor(G), new Promise(r => setTimeout(r, 12000))]); if (dead) throw GONE; spend(); if (first) await begin(chapter); else await firstTouch(chapter, id); if (dead) throw GONE; if (!s.dark) G.fade(0, 0.9).catch(() => { }); if (s.next) G.ahead(s.next); if (s.close) G.closeUp(s.close);
        },
    };
    let sceneIs = "", buzz = 0; if (!Array.isArray(G.facts.thread)) G.facts.thread = [];
    if (chapter.acting) G.act = acting(G, chapter.acting);
    G.spin = makeSpin({ thread: G.facts.thread, gentle: () => S.set.gentle, own: () => S.set.spins, feel(k) { if (k === "shake") { if ((buzz -= 1) <= 0) { buzz = 6; rumble(0.12, 0.35, 90); if (navigator.vibrate && input.device === "touch") navigator.vibrate(25); } return; } if (k === "wind") { sound.one("cloth", 0.25); return; } rumble(0.3, 0.6, k === "knot" ? 60 : 160, true); if (navigator.vibrate && input.device === "touch") navigator.vibrate(k === "knot" ? 30 : 70); if (k === "knot" || k === "lump") sound.one("step", 0.5); } }); const nobody = { obj: new THREE.Group(), pose() { }, talk() { }, look() { }, hold() { }, update() { }, dispose() { } }; let herP = nobody;      // (she is made with the first scene: her model comes with the map)
    G.her = { p: herP, x: 0, y: 0, z: 0, face: 0, speed: 0, posed: null, put(x, z, f) { this.x = x; this.z = z; this.face = f; this.speed = 0; seat(this); }, pose(n) { this.posed = n === "stand" ? null : n; } };
    function me(id) { G.who = sound.me = id; G.her.tall = ((id === "her" ? script.her : script.cast[id]) || {}).h || 1.65; }
    /** Where a thing lies when a scene opens: a spot, or { if: { fact: value }, at, else } (left out = it isn't there). */
    const where = a => (a && typeof a === "object" && !Array.isArray(a) ? Object.entries(a.if).every(([k, v]) => (G.facts[k] ?? 0) === Number(v)) ? a.at : a.else : a);
    function seat(f) { const o = f.p.obj; f.y = G.y(f.x, f.z, f.y); o.position.set(f.x, f.y, f.z); o.rotation.y = f.h ?? f.face; }
    function thing(id) { let t = things.get(id); if (!t) { const d = script.things[id], o = chapter.thing ? chapter.thing(id, d, { THREE, models: people ? people.models : {} }) : new THREE.Mesh(new THREE.BoxGeometry(...(d.size || [0.26, 0.18, 0.2])), new THREE.MeshStandardMaterial({ color: d.color || "#c9b48a", roughness: 0.9 })); o.castShadow = true; things.set(id, t = { id, obj: o, at: null }); } return t; }
    function lay(id, at) { const t = thing(id), p = G.at(at); t.at = at; scene.add(t.obj); t.obj.position.set(p[0], G.y(p[0], p[1], p[4]) + (p[3] ?? 0.12), p[1]); t.obj.rotation.set(0, (p[2] || 0) * RAD, 0); }
    function bin(id) { const t = things.get(id); if (!t) return; things.delete(id); t.obj.removeFromParent(); if (t.obj.userData.kept) return; t.obj.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [].concat(o.material || [])) m.dispose(); }); }
    function hands() { const L = G.carry.map(k => thing(k).obj); if (!L.length) return herP.hold(null); const g = new THREE.Group(); L.forEach((o, i) => { g.add(o); { const h = o.userData.held || [0, 0, 0]; o.position.set((i - (L.length - 1) / 2) * 0.3 + h[0], h[1], h[2]); } o.rotation.set(0, 0, 0); if (o.userData.front) g.userData.front = true; if (o.userData.onHead && herP.actor) { g.userData.onHead = o.userData.onHead; o.position.set(0, 0, 0); } }); herP.hold(g); }
    /** The next scene has another look (gray here, real there): the map is put up anew, with everything that has been remembered. */
    G.other = id => !!chapter.real && isReal(chapter, id) !== (chapter.isReal || "");
    /** where one looks up: the piece says it, skyward: [{ in: [x0, z0, x1, z1], y?: [from, to], up, draw, toward }] */
    const skyAt = () => { const L = G.piece && G.piece.skyward, h = G.her; return (L && L.find(q => h.x >= q.in[0] && h.x <= q.in[2] && h.z >= q.in[1] && h.z <= q.in[3] && (!q.y || h.y >= q.y[0] && h.y <= q.y[1]))) || null; };
    /** how near and how far one sees: a piece's own, or 8 cm to 160 m */
    const sight = () => { const [a, b] = (G.piece && G.piece.sight) || [0.08, 160], c = camera.cam; if (c.near !== a || c.far !== b) { c.near = a; c.far = b; c.updateProjectionMatrix(); } };
    const steps = makeSteps({ chapter, G, sound }), life = makeLife({ chapter, G, sound, talk, dark: () => fadeAt > 0.5 || sound.isStill }); G.touch = b => life.touch(b); const ahead = makeAhead({ chapter, tier: () => new URLSearchParams(location.search).get("look") || (renderer.shadowMap.enabled ? "medium" : "low") });
    /** Is this map still inside its budget? (a test shouts; a player's page only says so in the console) */
    function spend() { const m = ledger.sum(chapter.id), snd = sound.mb(), B = { ...BUDGET, ...(chapter.budget || {}) }; T.most = { tex: Math.max(m.tex, (T.most || {}).tex || 0), geo: Math.max(m.geo, (T.most || {}).geo || 0), sound: Math.max(snd, (T.most || {}).sound || 0) }; for (const [k, v] of [["tex", m.tex], ["geo", m.geo], ["sound", snd]]) if (v > B[k]) { T.over.push(`${chapter.id}: ${v} MB of ${k} (≤ ${B[k]})`); console.warn("[story] over the budget:", T.over.at(-1)); } }
    function move(f, dt) { const t = f.to; if (!t) { f.p.obj.userData.speed = 0; return; } const dx = t.x - f.x, dz = t.z - f.z, q = Math.hypot(dx, dz), st = t.v * dt; t.t += dt; if (q <= st || t.t > 40) { f.x = t.x; f.z = t.z; f.to = null; if (t.turn != null) f.h = t.turn * RAD; if (f.pose) f.pose("stand"); t.res(); } else { f.x += dx / q * st; f.z += dz / q * st; const h = Math.atan2(dx, dz); f.h += Math.atan2(Math.sin(h - f.h), Math.cos(h - f.h)) * Math.min(1, dt * 8); f.p.obj.userData.speed = t.v; } seat(f); }
    return {
        G, scene, camera, id: chapter.id, loader, get scene_() { return sceneIs; }, get waiting() { return waits.size; },
        /** The phone was turned: a held picture that has another frame for upright takes it. */
        turned() { if (shot && shot.up) G.shot(shot, 0); },
        update(dt, P) {
            hold.update(S.set.tap, dt); if (!talk.telling) G.spin.step(dt, hold.down, hold.edge); hint.step(dt, talk.telling ? "tell" : G.spin.on && !talk.asking ? "spin" : "", hold.down, G.spin, S.set, write); const under = G.spin.on && !talk.asking ? { wound: hold.edge } : null, words = talk.update(dt, P, hold.down, under), her = G.her; if ((!words || (words === "note" && offered && offered.go)) && offered && offered.id !== "or" && (P.interact || P.confirm)) G.press();
            let mx = 0, mz = 0; if (walking && !talk.open && !her.to) { const m = Math.min(1, Math.hypot(input.moveX, input.moveY)); if (m > 0.05) { const a = Math.atan2(input.moveX, -input.moveY), y = camera.yaw - a, v = (her.tall < 1.4 ? 1.15 : 1.5) * m * (G.carry.length > 1 || (G.child && G.child.held) ? 0.8 : 1) * (G.pet ? G.pet.slow : 1) * (G.slow || 1); mx = Math.sin(y) * v; mz = Math.cos(y) * v; } }
            if (her.to) { her.h = her.face; move(her, dt); her.face = her.h; her.h = undefined; her.speed = her.to ? her.p.obj.userData.speed : 0; } else {
                const x0 = her.x, z0 = her.z; if (mx || mz) { const ring = [...folk.values()].filter(f => !f.walks && (!G.child || f !== G.child.f) && (!G.pet || f !== G.pet.f) && !f.p.flat).map(f => ({ x: f.x, z: f.z, y: f.y, w: 0.3, d: 0.3, h: 1.6 })); [her.x, her.z] = pushOut(G.solids.concat(ring), her.x + mx * dt, her.z + mz * dt, 0.28, her.y); const edge = (x, z) => Math.abs(G.y(x, z, her.y) - her.y) > 0.4; if (edge(her.x, her.z)) { if (!edge(her.x, z0)) her.z = z0; else if (!edge(x0, her.z)) her.x = x0; else { her.x = x0; her.z = z0; } }      /* (a drop or a ledge she wouldn't take: along it, or not at all) */ const h = Math.atan2(mx, mz); her.face += Math.atan2(Math.sin(h - her.face), Math.cos(h - her.face)) * Math.min(1, dt * 9); if (her.posed === "crouch") her.posed = null; }
                const v = Math.hypot(her.x - x0, her.z - z0) / dt; her.speed += (v - her.speed) * Math.min(1, dt * 10); if (her.speed < 0.02) her.speed = 0; if (her.led) her.speed = her.led; her.p.obj.userData.speed = her.speed; }
            her.p.pose(her.posed || (her.speed > 0.05 ? "walk" : "stand")); seat(her); her.p.update(dt); if (G.child) G.child.step(dt); if (G.pet && !G.pet.f.to) G.pet.step(dt); for (const f of folk.values()) { move(f, dt); if (G.pet && G.pet.f === f && !f.to) { seat(f); f.p.obj.userData.speed = G.pet.speed; f.p.hop && f.p.hop(G.pet.hop); } if (f.walks || G.child && G.child.f === f) { seat(f); f.p.obj.userData.speed = f.pace || 0; if (f.twist) f.p.obj.rotation.y = f.h + f.twist; } else if (!f.to && !f.p.flat) { /* told to face somebody while they stand or sit: the body comes round */ const o = f.p.obj, d = Math.atan2(Math.sin(f.h - o.rotation.y), Math.cos(f.h - o.rotation.y)); if (Math.abs(d) > 0.003) o.rotation.y += d * Math.min(1, dt * 5); } f.p.update(dt); } if (crowd) crowd.update(dt); if (G.piece && G.piece.update) G.piece.update(dt, G);
            if (near && near.on) near.step(dt); if (fadeAt < 0.05 && sceneIs) ahead.scene(sceneIs); if (G.tuneDue && fadeAt < 1) { const f = G.tuneDue; G.tuneDue = null; f(); } { const s = script.scenes[sceneIs]; steps(dt, s && s.feet); life.step(dt, s); } if (G.company) G.company.step(dt); for (const w of [...waits]) { let r; try { r = w.fn(dt); } catch (e) { waits.delete(w); w.rej(e); continue; } if (r) { waits.delete(w); w.res(r); } }
        },
        look(dt) { const inv = GAME.invertLook ? -1 : 1; sight(); camera.update(dt || 1e-3, G.her, { x: paused ? 0 : input.lookDX + input.lookX * dt * 2.2, y: paused ? 0 : (input.lookDY + input.lookY * dt * 1.4) * inv }, G.solids, G.her.posed === "crouch" || G.her.posed === "stoop", upright(), G.y, skyAt()); { const c = camera.cam.position, near2 = !camera.held && Math.hypot(c.x - G.her.x, c.y - (G.her.y + 1.4 * (G.her.tall || 1.65) / 1.65), c.z - G.her.z) < 0.95; if (near2 !== !!G.her.off) { G.her.off = near2; G.her.p.obj.visible = !near2; } } light.update(dt, G.her);
            const m = G.mark; if (m && walking && fadeAt < 0.5) { const v = new THREE.Vector3(m[0], G.y(m[0], m[1], G.her.y) + 0.5, m[1]).project(camera.cam), back = v.z > 1; let x = back ? -v.x : v.x, y = back ? -1 : v.y; x = Math.max(-0.92, Math.min(0.92, x)); y = Math.max(-0.8, Math.min(0.8, y)); ring.hidden = false; ring.style.transform = `translate(${((x + 1) / 2 * innerWidth).toFixed(0)}px, ${((1 - y) / 2 * innerHeight).toFixed(0)}px)`; } else ring.hidden = true;
            const g = G.glint, on = g && walking && !talk.open && G.inView(g); glintEl.hidden = !on; if (on) { const v = new THREE.Vector3(...g).project(camera.cam); glintEl.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(0)}px, ${((1 - v.y) / 2 * innerHeight).toFixed(0)}px)`; } },
        draw() { if (near && near.on) return near.draw(); if (!spinCv.hidden) drawSpin(spinCv, G.spin, T.time); if (chapter.draw) chapter.draw(renderer, scene, camera.cam); else renderer.render(scene, camera.cam); },
        get close() { return near; },
        end() { dead = true; if (near) { near.end(); near = null; } const W = [...waits]; waits.clear(); for (const w of W) w.rej(GONE); for (const k of [...folk.keys()]) G.leave(k); G.crowd(null); herP.hold(null); for (const k of [...things.keys()]) bin(k); herP.dispose(); loader.end(); sound.clear(bound === chapter.id); hint.clear(); talk.clear(); G.walk(false); G.playing(false); offered = null; hand.hidden = true; ring.hidden = glintEl.hidden = true; spinCv.hidden = true; G.child = null; G.stick(false); G.gap(0); if (chapter.end) chapter.end(G); light.dispose(); scene.fog = scene.background = null; scene.clear(); },
    };
}

/** The first touch belongs to the story: a new page may make no sound before one (an iPhone never does). One line in the dark, while her place is already being put up behind it. */
let touched = null;
const firstTouch = (chapter, scene) => touched || (touched = new Promise(res => { if (sound.ready || !S.set.sound || !GAME.sound || (navigator.userActivation && navigator.userActivation.hasBeenActive)) return res(); asked = res; talk.note(!scene || scene === chapter.script.first ? chapter.opening || chapter.title : chapter.title, chapter.id === START ? 1e9 : 5);      /* (somebody who comes straight to a chapter by its address: a few seconds, not for ever) */ }));
let asked = null;
/** The very first evening: the owner's dedication (up while the kitchen is fetched behind it), the opening line, then black without a sound, and only then the kitchen. */
let first = null, hush = 0; const until = f => new Promise(res => { asked = res; asked.when = f; });
async function begin(chapter) {
    await first; if (!first) return firstTouch(chapter); S.set.knows.words = 1; write(); if (!sound.ready && S.set.sound && GAME.sound && !(navigator.userActivation && navigator.userActivation.hasBeenActive)) await firstTouch(chapter); else { touched = Promise.resolve(); talk.note(chapter.opening || chapter.title, 3.5); await until(() => !talk.noteUp()); }
    hush = 1.8; await until(() => hush <= 0); first = null; sound.still(false);
}

/** Take the map that is up down, whole. → is the page as it was before it? */
/* close-ups somebody walked away from that are still fetching: on a slow machine that outlasts the next map as well, and what they bring by then is theirs, not its */
let trail = 0;
function strike(loose = false) {
    loose = loose || trail > 0;
    if (!cur) return true; const id = cur.id, C = cur; cur = null; try { C.end(); } catch (e) { console.error("[story] end of", id, e); } plain(); const r = ledger.close(id); renderer.renderLists.dispose(); (loose ? T.loose : T.swept).push(...r.swept.map(s => `${id}: ${s}`)); T.left += r.left; if (r.swept.length && !loose) console.warn(`[story] ${id} left ${r.swept.length} thing(s) behind (freed now): ${r.swept.slice(0, 5).join(", ")}`);
    const m = renderer.info.memory; T.after = { geo: m.geometries, tex: m.textures, prog: renderer.info.programs ? renderer.info.programs.length : 0 }; return !r.left && m.textures <= 3 && m.geometries <= 3;
}
const isReal = (chapter, scene) => (!/[?&]gray\b/.test(location.search) && chapter.real.scenes[scene]) || "";      // (the name of its set: the same people, the same light)
/** To another map. Where she's going is written first: whatever happens on the way, she arrives there. */
let after = null;       // (asked for while another was on its way: the last word counts)
let bound = null;          // (the map she is on her way to)
async function go(id, stood = null) {
    if (busy) { after = [id, stood]; return; } busy = true;
    try {
        if (!MAPS[id]) throw new Error(`no map "${id}"`); if (!stood) { S.at = { map: id }; write(); } fadeAt = fadeTo = 1; paint(); bound = id; const near = cur && cur.close, loose = !!near && await near.quit(); if (loose) { trail++; near.done.finally(() => trail--); } const clean = strike(loose); if (!clean && T.maps.length) return again("something of the last map is still here");
        // (spots that come with a file are only known once it's there: then the check leaves them out)
        const m = await insist(MAPS[id]), as = m.default, sc = stood && as.script.scenes[stood.scene] ? stood.scene : S.done[id] && as.script.again || as.script.first, chapter = as.real && isReal(as, sc) ? await as.real.make(as, isReal(as, sc)) : as; if (TEST) { const own = Object.values(chapter.pieces).every(p => p.spots || p === chapter.pieces.people), spots = own ? Object.assign({}, ...Object.values(chapter.pieces).map(p => p.spots || {})) : null, bad = check(chapter.script, spots); if (bad.length) slip(new Error(`${id}: ${bad.join(" | ")}`)); }
        ledger.open(id); T.maps.push(id); sound.alias(chapter.sounds); const C = cur = put(chapter), scenes = chapter.script.scenes, run = makeRun(C.G), ok = stood && scenes[stood.scene] && stood.her && stood.i <= scenes[stood.scene].beats.length; if (!stood) { for (const k of Object.keys(C.G.facts)) delete C.G.facts[k]; C.G.spin.thread.length = 0; C.G.facts.thread = C.G.spin.thread; } if (!ok && stood && stood.carry) C.G.carry = stood.carry.filter(k => k in chapter.script.things);
        busy = false; (ok ? run.play(stood.scene, stood.i, stood) : run.play(stood && scenes[stood.scene] ? stood.scene : S.done[id] && chapter.script.again || chapter.script.first)).then(r => over(C, chapter, r)).catch(e => { if (e !== GONE && cur === C) trouble(e); });
    } catch (e) { trouble(e); } finally { busy = false; if (after) { const a = after; after = null; go(...a); } }
}
async function over(C, chapter, r) {
    if (cur !== C) return; await C.G.fade(1, 1.4); if (r[0] === "scene") { S.at = { map: chapter.id, scene: r[1], i: 0, carry: [...C.G.carry] }; /* (what she carries comes along into the other look) */ write(); return go(chapter.id, S.at); } if (r[0] === "map") { S.done[chapter.id] = Date.now(); return go(r[1]); } S.done[chapter.id] = Date.now(); S.at = { map: START }; write(); if (chapter.soon) return menu.show(chapter.soon.title, chapter.soon.text, [{ t: "Back to the game", go: leave }, { t: "Once more from the beginning", go: () => { delete S.done[chapter.id]; delete S.facts[chapter.id]; go(chapter.id); } }], null); const T0 = chapter.truth, last = async () => { strike(); sound.clear(); await dedication.show({ hold: true }); leave(); }; if (!T0) return chapter.last ? last() : go(START);
    menu.show(T0.title || "What is true", [].concat(T0.text, chapter.credits || []), chapter.last ? [{ t: "Go on", go: last }] : [{ t: "Go on", go: () => go(START) }, { t: "Leave the story", go: leave }], null);      // (the last chapter of all: the facts and the credits, then the dedication, and out)
}
/** A file that never came, a bug: she's told in one line and never stuck. */
/** A place, a person, a light that isn't there: for a player the story goes on without it (it's written down in T.slips); for a test it's an error (&soft = as for a player). */
const STRICT = TEST && !/[?&]soft\b/.test(location.search);
function slip(e) { if (STRICT) throw e; console.warn("[story] went on without:", e); if (T.slips.length < 50) T.slips.push(String(e && e.message || e)); }
function trouble(e) { console.error("[story]", e); T.trouble = String(e && e.message || e); fadeAt = fadeTo = 1; menu.show("The story stopped.", navigator.onLine === false ? "The connection is gone. Your place is kept." : "Something didn't arrive. Your place is kept.", [{ t: "Try again", go: () => again("asked") }, { t: "Leave the story", go: leave }], null); }
function again(why) { T.again = why; write(); if (!TEST || /[?&]reload\b/.test(location.search)) location.reload(); }

/** The page of sources: what the sources tell and what is ours, a page for each scene that has been played to its end (never one still to come). */
const known = () => (cur && cur.G.chapter.from || []).filter(f => S.done[cur.id] || cur.G.facts["been_" + f.after]);
function sources() { menu.show(`Where this comes from`, "", [...known().map(f => ({ t: f.title, go: () => menu.show(f.title, [...f.from.map(l => "· " + l), "Ours: " + f.ours], [{ t: "Back", go: sources }], sources) })), { t: "Back", go: pause }], pause); }
function pause() {
    if (menu.open || leaving) return; paused = true; sound.hush(true); const SIZES = [1, 1.25, 1.5];
    menu.show("Pause", "", [{ t: "Go on", go: resume },
        { t: () => `Text: ${["normal", "large", "very large"][Math.max(0, SIZES.indexOf(S.set.text))]}`, stay: true, go: () => { S.set.text = SIZES[(SIZES.indexOf(S.set.text) + 1) % 3]; write(); dress(); } }, { t: () => `Sound: ${S.set.sound ? "on" : "off"}`, stay: true, go: () => { S.set.sound = !S.set.sound; write(); sound.enable(S.set.sound); if (S.set.sound && cur && cur.G.musicIs) cur.G.music(cur.G.musicIs, 2); } }, ...(sound.voiced || !S.set.voices ? [{ t: () => `Voices: ${S.set.voices ? "on" : "off"}`, stay: true, go: () => { S.set.voices = !S.set.voices; write(); sound.voicesOn(S.set.voices); } }] : []),
        { t: () => `Hiding: ${S.set.gentle ? "more time" : "normal"}`, stay: true, go: () => { S.set.gentle = !S.set.gentle; write(); } }, { t: () => `Her hands spin: ${S.set.spins ? "by themselves" : "with the button"}`, stay: true, go: () => { S.set.spins = !S.set.spins; write(); } }, { t: () => `The button: ${S.set.tap ? "tap" : "hold"}`, stay: true, go: () => { S.set.tap = !S.set.tap; hold.release(); write(); } }, ...(cur && cur.id !== START ? [{ t: "Start this chapter over", go: () => { const id = cur ? cur.id : START; resume(); go(id); } }] : []), ...(known().length ? [{ t: `Where this comes from`, go: sources }] : []), { t: "Leave the story", go: leave }], resume);
}
function resume() { menu.hide(); paused = false; sound.hush(false); }
let leaving = false, inside = false;
/** Out, from anywhere: dark at once, her place is the last quiet moment. The game starts anew on its own page (first asked for: without a line there is nothing to go back to). */
async function leave() {
    bound = null;
    if (leaving) return; leaving = true; T.leaving = true; menu.hide(); talk.note("", 0); fadeAt = fadeTo = 1; paint();
    const there = await Promise.race([fetch("./index.html", { method: "HEAD", cache: "no-store" }).then(r => r.ok, () => false), new Promise(r => setTimeout(() => r(false), 8000))]);
    if (!there) { leaving = T.leaving = false; paused = true; fadeAt = fadeTo = 0; return menu.show("No connection.", "The way back to the game needs one. Your place is kept.", [{ t: "Try again", go: leave }, { t: "Stay in the story", go: resume }], resume); }
    try { strike(); renderer.dispose(); renderer.forceContextLoss(); } catch (e) { /* leaving anyway */ }
    const go = () => location.replace("./" + location.search); if (!inside) return go();
    addEventListener("popstate", go); setTimeout(go, 400); history.back();      // (our own step in the browser's list goes too: "back" on the title must not open the story again)
}
/** The browser's "back" (a swipe on a phone): the pause card, and with that open: out. */
function backStep() { const step = () => { history.pushState({ story: 1 }, ""); inside = true; }; if (!(history.state && history.state.story)) step(); else inside = true; addEventListener("popstate", () => { if (leaving) return; inside = false; if (menu.open) return leave(); step(); pause(); }); }
const dress = () => document.documentElement.style.setProperty("--t", S.set.text);

function paint() { const o = fadeAt >= 1 ? 1 : fadeAt * fadeAt * (3 - 2 * fadeAt); if (paint.was !== o) { paint.was = o; veil.style.opacity = o; } veil.classList.toggle("slow", slow > 1.2); }
/** One step of the stage. `draw` false = everything but the picture (tests). */
function frame(dt, draw = true) {
    frameNaps(); updateInput(dt); const P = input.pressed; T.frames++; T.time += dt; if (P.confirm || P.interact || P.start) sound.wake(); if (!menu.open && !paused && !leaving) { dedication.step(dt, P); if (hush > 0) hush -= dt; } if (asked && !menu.open && !paused && (asked.when ? asked.when() : !talk.noteUp())) { const a = asked; asked = null; a(); } if (menu.open) menu.update(P); else if (P.pause) pause(); else if (P.back && !paused && enough.onclick) enough.click();
    if (lostAt) { slow = 2; paint(); if (performance.now() - lostAt > 5000 && !T.again) again("the graphics didn't come back"); return; }
    if (!paused && !leaving && !(menu.open && !cur)) { if (fadeAt !== fadeTo) { const d = dt / Math.max(0.01, fadeV); fadeAt = Math.abs(fadeTo - fadeAt) <= d ? fadeTo : fadeAt + Math.sign(fadeTo - fadeAt) * d; } if (cur) cur.update(dt, P); }
    slow = fadeAt >= 1 && !menu.open && !dedication.up && !first && (asked || !talk.noteUp()) ? slow + dt : 0; paint(); if (!cur) return; cur.look(paused ? 0 : dt); if (draw && fadeAt < 1 && !(paused && still++ > 2)) cur.draw(); if (!paused) still = 0;
}
let still = 0, last = 0, bad = 0;
function loop(now) { requestAnimationFrame(loop); const ms = now - last; last = now; if (ms <= 0) return; try { frame(Math.min(0.05, ms / 1000)); loop.bad = 0; } catch (e) { /* (one bad step isn't the end; two seconds of them are) */ if (!STRICT && (loop.bad = (loop.bad || 0) + 1) < 120) { if (loop.bad === 1) slip(e); } else if (!T.err) { T.err = e; console.error("[story] frame", e); trouble(e); } } if (!paused && fadeAt < 0.1 && !document.hidden) { bad = ms > 24 ? bad + 1 : Math.max(0, bad - 1); if (bad > 90 && ratio > 0.75) { bad = 0; ratio = Math.max(0.75, ratio - 0.25); size(); } } }

export function open() {
    dress(); sound.enable(S.set.sound && GAME.sound); sound.voicesOn(S.set.voices); bindTouch(); input.foot = false; const dev = () => body.classList.toggle("dev-touch", input.device === "touch"); dev(); input.onDeviceChange = dev; size(); renderer.setClearColor(0, 1);
    input.stick2d = true;          // (whoever walks here walks up and down the picture as well: the knob on the glass goes along with the thumb)
    addEventListener("resize", () => { size(); still = 0; if (cur) cur.turned(); if (cur && cur.close) cur.close.turned(innerWidth / innerHeight); }); document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); }); for (const e of ["pointerdown", "touchend", "keydown", "click"]) addEventListener(e, () => sound.wake(), { capture: true, passive: true });
    $("pauseBtn").addEventListener("click", () => (menu.open ? menu.back() : pause())); let pressed = 0; const press = () => cur && !paused && cur.G.press();      // (a finger: the moment it's down, a browser may make no click of a tap beside a thumb on the stick)
    hand.addEventListener("pointerdown", e => { if (e.pointerType === "touch") { pressed = performance.now(); press(); } }); hand.addEventListener("click", () => { if (performance.now() - pressed > 700) press(); });
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); lostAt = performance.now(); T.lost++; }); canvas.addEventListener("webglcontextrestored", () => { lostAt = 0; still = 0; });
    addEventListener("pageshow", e => { if (e.persisted) location.reload(); }); backStep();
    const q = new URLSearchParams(location.search), to = q.get("map");
    // (&fresh=1, for testers: the way in from its first evening again. Only the story's own place and what it knows of her kitchen; chapters lived and gifts stay. Once: a refresh goes on from where she is)
    if (q.get("fresh") === "1") { S.at = null; delete S.done[START]; delete S.facts[START]; delete S.set.knows.words; write(); q.delete("fresh"); history.replaceState(history.state, "", `${location.pathname}?${q}`); }
    if (!to && !S.set.knows.words && !S.done[START] && !(S.at && S.at.scene)) { sound.still(true); first = dedication.show(); }
    if (to && MAPS[to] && q.get("scene")) go(to, { scene: q.get("scene"), i: 0 }); else if (to && MAPS[to] && !(S.at && S.at.map === to)) go(to); else if (S.at && MAPS[S.at.map]) go(S.at.map, S.at.scene ? S.at : null); else go(START);
    if (!TEST) { last = performance.now(); requestAnimationFrame(loop); }
    window.__story = { T, S, input, renderer, ledger, talk, menu, dedication, sound, hold, hint, go, leave, pause, resume, get cur() { return cur; }, get G() { return cur && cur.G; }, get at() { return cur ? `${cur.id}/${cur.scene_}` : ""; }, get fade() { return fadeAt; }, get paused() { return paused; }, get ratio() { return ratio; }, BUDGET, THREE, check,
        /** Tests: n steps of 1/30 s, its scripts and loads given their turn after each; the last one is drawn (every = −1: none). */
        async step(n = 1, every = 0) { for (let i = 0; i < n; i++) { frame(1 / 30, every >= 0 && (i === n - 1 || (every && i % every === 0))); for (let k = 0; k < 12; k++) await null; if (i % 4 === 3 || slow || first || dedication.up || (cur && cur.close && !cur.close.ready && !cur.close.err)) await new Promise(r => setTimeout(r, 0)); } return T.frames; } };
}
