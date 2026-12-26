// core/portrait.js — THE SPEAKER'S OWN FACE in the dialogue box (ci/icons, 2026-12-05). The coordinator: "the speaker's
// portrait is an emoji face in a white tile — the single most prototype thing on screen when anyone talks".
//
//   portrait(name, opts) → a <canvas> with the speaking person's head (their model, hair, hat, colours, the place behind
//   them), or null (then the dialogue draws a fallback from the icon set). One small extra draw of the scene when a line
//   opens (cached per person for PORTRAIT_TTL s) — nothing per frame.
//   Who: opts.person (a Person or an Object3D) when the caller knows; else the nearest person in view who is close to
//   the camera's subject (a person a step or two from Lulu, facing her, or the one a scene's camera frames). A speaker
//   named Lulu → a Lulu model. A phone call / a sign / a note (opts.emoji is not a face) never guesses a person.
import * as THREE from "three";
import { ctx } from "./ctx.js";
import { livePeople } from "./people.js";

const SIZE = 132;                 // CSS px of the square drawn (the box shows it at 64–88 px: crisp on a 2× phone)
const PORTRAIT_TTL = 25;          // s: the same person's face is reused this long
const cache = new WeakMap();      // Person | Object3D → { cv, t }
const pcam = new THREE.PerspectiveCamera(28, 1, 0.04, 60);
const _v = new THREE.Vector3(), _f = new THREE.Vector3(), _h = new THREE.Vector3(), _c = new THREE.Vector3(), _l = new THREE.Vector3();
const _q = new THREE.Quaternion(), _u = new THREE.Vector3(), _z = new THREE.Vector3(), _sc0 = new THREE.Color(), _rc = new THREE.Color(), _vp = new THREE.Vector4(), _sc = new THREE.Vector4(), _box = new THREE.Box3();
export const PS = { drawn: 0, cached: 0, none: 0, last: "" };

// emoji that stand for a PERSON (a face, a person, a profession): only then may a nearby person be guessed
const FACE = /[\u{1F600}-\u{1F64F}\u{1F466}-\u{1F487}\u{1F574}-\u{1F575}\u{1F645}-\u{1F64E}\u{1F6B4}-\u{1F6B6}\u{1F90C}-\u{1F93E}\u{1F9D1}-\u{1F9DF}\u{1F470}-\u{1F478}\u{1F481}-\u{1F482}\u{1F486}-\u{1F487}\u{1F92A}-\u{1F92F}\u{1F970}-\u{1F97A}\u{1F9B8}-\u{1F9B9}\u{1F635}\u{1F974}\u{1F976}\u{1F975}\u{1FAE0}-\u{1FAE8}]/u;
// the family + regulars have their own model: a line from "Ima" shows imaPerson or nobody — never a stranger's face
const NAMED = ["lulu", "ima", "dina", "avigail", "heshy", "bubbe", "abba", "fayge"];
const namedOf = name => { const w = (/[a-z]+/.exec(String(name || "").toLowerCase()) || [""])[0]; return NAMED.includes(w) ? w : null; };
const keyNamed = o => { const k = String(o.userData.personKey || "").toLowerCase(); return NAMED.find(n => k.startsWith(n)) || null; };

function shown(o, scene) {
    let n = o;
    for (; n.parent; n = n.parent) if (!n.visible) return false;
    return n === scene && n.visible !== false;
}
function headOf(p) {
    const obj = p.obj || p;
    const head = (p.limbs && p.limbs.Head) || obj.getObjectByName && obj.getObjectByName("Head");
    return { obj, head };
}
/** The person speaking right now: opts.person, or a guess (see the top). */
// what a caller passes as `person`: a Person (.obj), an interiors actor record (.p = the Person), or an Object3D
const asPerson = q => { if (!q) return null; if (q.p && q.p.obj) return q.p; if (q.obj && q.obj.isObject3D) return q; return q.isObject3D ? q : null; };
export function speaker(name, opts = {}, scene, cam) {
    if (opts.person) { const q = asPerson(opts.person); if (q) return q; }
    if (opts.noPerson) return null;
    const want = namedOf(name);
    if (!want && (opts.emoji && !FACE.test(opts.emoji) || !/\p{L}/u.test(String(name || "")))) return null;          // (a note, a phone, a sign, a line with nobody's name: not a person)
    cam.getWorldPosition(_c); cam.getWorldDirection(_l);
    let best = null, bs = Infinity;
    const L = !ctx.view && !want && ctx.foot && ctx.foot.active && ctx.foot.pos; let near = 0;
    for (const p of livePeople()) {
        const o = p.obj;
        if (!o || !o.parent || !shown(o, scene)) continue;
        if (keyNamed(o) !== want) continue;                                   // (Ima → Ima's model; a stranger → never a named one)
        if (!want && /baby|stroller/i.test(o.userData.personKey || "")) continue;          // (a grown-up's line never comes with a baby's face)
        o.getWorldPosition(_v);
        if (L && Math.hypot(L.x - _v.x, L.z - _v.z) < 4.5) near++;
        _f.subVectors(_v, _c);
        const d = _f.length();
        if (d > 22) continue;
        const ahead = _f.dot(_l) / Math.max(0.01, d);
        if (ahead < 0.35) continue;                                          // (not in the camera's view)
        const s = d * (1.6 - ahead);
        if (s < bs) { bs = s; best = p; }
    }
    // a guess must be close: in a room / a set the camera frames her; in the street she's a step or two from Lulu
    if (best && !ctx.view && !want) {
        if (near > 1) best = null;          // (several strangers round her on the street and nobody said who speaks: a drawing, not somebody else's face)
        else if (L) { best.obj.getWorldPosition(_v); if (Math.hypot(L.x - _v.x, L.z - _v.z) > 4.5) best = null; }
        else if (bs > 12) best = null;
    }
    // (behind the wheel she's part of her car, not a person: her own face all the same, not the stand-in drawing)
    if (!best && want === "lulu" && !ctx.view && !(ctx.foot && ctx.foot.active) && ctx.banter && ctx.banter.driverFace) return ctx.banter.driverFace();
    return best;
}

const _ray = new THREE.Raycaster(), _o = new THREE.Vector3(), _d = new THREE.Vector3(), _side = new THREE.Vector3(), _hits = [];
const SIDES = [0.32, -0.32, 0, 0.8, -0.8];
/** In a room: turn _f (the way she faces) to the side of her face the lens sees best; → how far (m) it is clear in front of
 *  her head there. (Somebody right at a wall, a shelf or a curtain spoke with a picture of that wall for a face.) */
function clearSide(scene, obj, hh, dist) {
    const things = [];
    (function walk(o) { if (!o.visible || o === obj) return; if (o.isMesh && !o.isSkinnedMesh && o.layers.mask) things.push(o); for (const c of o.children) walk(c); })(scene);
    let best = SIDES[0], bd = -1;
    for (const a of SIDES) {
        _d.copy(_f).applyAxisAngle(THREE.Object3D.DEFAULT_UP, a); _side.set(_d.z, 0, -_d.x);
        let near = dist;
        for (const k of [-0.42, -0.21, 0, 0.21, 0.42]) {
            _ray.set(_o.copy(_h).addScaledVector(_side, hh * k), _d); _ray.near = 0; _ray.far = dist;
            _hits.length = 0; _ray.intersectObjects(things, false, _hits);
            if (_hits.length) near = Math.min(near, _hits[0].distance);
        }
        if (near > bd + 0.05) { bd = near; best = a; }
        if (bd >= dist * 0.38) break;                  // (the cut in front of the face takes care of the rest)
    }
    _f.applyAxisAngle(THREE.Object3D.DEFAULT_UP, best);
    return bd;
}

/** _box = all of obj. (A skinned mesh keeps the box it was first measured with: measured in the frame she is set down somewhere it stood
 *  metres from her, and her face was a piece of wall for the whole visit. Not round her head = measured again.) */
function wholeBox(obj, head) {
    _box.setFromObject(obj);
    if (!head || _box.isEmpty()) return;
    head.getWorldPosition(_o); _box.getCenter(_d);
    if (Math.hypot(_o.x - _d.x, _o.z - _d.z) < 0.4 && _o.y < _box.max.y + 0.05 && _o.y > _box.max.y - 0.9) return;
    obj.traverse(m => { if (m.isSkinnedMesh) m.boundingBox = null; });
    _box.setFromObject(obj);
}

/** A canvas with the speaker's head, or null. */
export function portrait(name, opts = {}) {
    const r = ctx.renderer;
    const scene = ctx.view ? ctx.view.scene : ctx.scene, cam = ctx.view ? ctx.view.camera : ctx.camera;
    if (!r || !scene || !cam || typeof document === "undefined") { PS.last = "no renderer"; return null; }
    let p;
    try { p = speaker(name, opts, scene, cam); } catch (e) { p = null; }
    if (!p) { PS.none++; PS.last = ""; return null; }
    const key = p.obj || p, now = performance.now() / 1000;
    const c = cache.get(key);
    if (c && now - c.t < PORTRAIT_TTL) { PS.cached++; PS.last = "cached"; return c.cv; }
    try {
        const { obj, head } = headOf(p);
        obj.updateWorldMatrix(true, false); obj.updateMatrixWorld(true);          // (the second, not updateWorldMatrix(…, true): a skinned mesh follows its own move only there; somebody who has just walked up: measured a step behind, the picture was cut through the middle of their head)
        if (head && obj.userData.doll) { head.getWorldPosition(_h); const k = obj.scale ? obj.scale.y : 1; _box.min.set(_h.x - 0.2 * k, _h.y - 0.07 * k, _h.z - 0.2 * k); _box.max.set(_h.x + 0.2 * k, _h.y + 0.43 * k, _h.z + 0.2 * k); }          // (the new Lulu: one mesh, her head is a bone)
        else if (head) _box.setFromObject(head); else _box.makeEmpty();
        // (a townsperson with a broom, a shopping cart, a fishing rod: measured with it, the middle of the picture was the thing. Their own body only)
        const q = p.p || p, skin = q && q.npc && obj.children[0] && obj.children[0].name === "NpcSkin" ? obj.children[0] : null;
        if (skin && !head) { const G = skin.geometry; if (!G.boundingBox) G.computeBoundingBox(); _box.copy(G.boundingBox); const H = _box.max.y - _box.min.y; if (H < 1.45) _box.max.y -= H * 0.06; _box.min.y = _box.max.y - H * (H < 1.45 ? 0.24 : 0.2); }
        if (_box.isEmpty() || _box.max.y - _box.min.y < 0.05) { const off = obj.userData.portraitHide; if (off) { _box.makeEmpty(); for (const k of obj.children) if (!off.includes(k)) _box.expandByObject(k); } if (!off || _box.isEmpty()) wholeBox(obj, head);      /* (what isn't in the picture doesn't say where the head is: a balloon high over a boy) */ const H = _box.max.y - _box.min.y; if (H < 1.45) _box.max.y -= H * 0.06; _box.min.y = _box.max.y - H * (H < 1.45 ? 0.24 : 0.2); }      // (a child is a third head: Dina at the table was a parting and a wall)
        if (_box.isEmpty()) { PS.last = "empty"; return null; }
        PS.who = obj.userData.personKey || "?";
        _box.getCenter(_h);
        const k0 = skin && !head && obj.scale ? obj.scale.y : 1, hh = Math.max(0.12, Math.min(0.9, (_box.max.y - _box.min.y) * k0));
        if (skin && !head) obj.localToWorld(_h);
        _h.y -= hh * 0.04;
        if (PS.who === "bubbe") _h.y -= hh * 0.5;          // (her bun is a head of its own on top of her head: the picture was the bun)
        // (a SEATED townsperson's figure lowers itself in its shader — features/lulu/npc.js — so its drawn head is 0.35 m
        //  under where its geometry says: without this a seated person's portrait was the wall above their head)
        //  … and bends forward in it too (Mr. Tunkel with a plate: his head is over the table, the picture was the wallpaper over his shoes)
        { const q = p.p || p, B = q && q.npc && q.limbs && q.limbs.Body, v = q && q.piv && q.piv.Body;
          if (B && v) { B.updateMatrix(); const y = q.neck + 0.2; _v.set(-v.x, y - v.y, -v.z).applyMatrix4(B.matrix); _v.y -= y; if (q.idleSit && _v.y > -0.3) _v.y = -0.35; obj.getWorldQuaternion(_q); _h.add(_v.multiplyScalar(obj.scale ? obj.scale.y : 1).applyQuaternion(_q)); } }
        obj.getWorldDirection(_f); _f.y = 0;
        if (_f.lengthSq() < 1e-6) _f.set(0, 0, 1);
        _f.normalize();
        // (their face is where their HEAD looks: somebody at the stove who looks round at her showed the back of it, and it was kept for the whole talk)
        { const q = p.p || p; if (q && q.npc && q.from && q.from.a) _f.applyAxisAngle(THREE.Object3D.DEFAULT_UP, (q.from.a[8] || 0) + (q.headOwn && q.vis ? q.vis[0] || 0 : 0)); }
        let dist = hh * 3.5, free = dist;
        pcam.up.set(0, 1, 0);
        // (somebody lying in a bed looks at the ceiling: from over their face, the top of the head up. It was a blur of blanket)
        obj.getWorldQuaternion(_q); _u.set(0, 1, 0).applyQuaternion(_q);
        const lies = _u.y < 0.5 && _z.set(0, 0, 1).applyQuaternion(_q).y > 0.7;
        if (lies) { const k = obj.scale ? obj.scale.y : 1; if (head) head.getWorldPosition(_h).addScaledVector(_u, 0.18 * k); else obj.getWorldPosition(_h).addScaledVector(_u, 1.5 * k); dist = free = 0.5 * k * 3.5; _f.copy(_z).addScaledVector(_u, -0.25).normalize(); pcam.up.copy(_u); }
        else if (ctx.view) free = clearSide(scene, obj, hh, dist); else _f.applyAxisAngle(THREE.Object3D.DEFAULT_UP, 0.32);   // (0.32: a three-quarter view, friendlier than a mugshot)
        pcam.position.copy(_h).addScaledVector(_f, dist); if (!lies) pcam.position.y += hh * 0.08;
        // (anything between the lens and her face — a porch post, the wall she stands at — is cut away)
        pcam.near = lies ? Math.max(0.02, dist * 0.62) : Math.max(0.02, dist * 0.62, Math.min(dist - hh * 0.55, dist - free + 0.02));
        pcam.far = scene === ctx.scene ? 1200 : 60;      // (out of doors as far as the sky: on the open sea a face hung in a black square)
        pcam.lookAt(_h); pcam.updateProjectionMatrix(); pcam.updateMatrixWorld();
        // draw into the corner of the real canvas (so the picture gets the game's own tone mapping + colours), copy it
        // out at once, put everything back: the next frame paints over it
        const pr = r.getPixelRatio(), cv = r.domElement;
        const px = Math.min(Math.floor(cv.width / pr), Math.floor(cv.height / pr), SIZE);
        if (px < 24) { PS.last = "small " + cv.width + "x" + cv.height; return null; }
        r.getViewport(_vp); r.getScissor(_sc); const st = r.getScissorTest(), rt = r.getRenderTarget();
        r.setRenderTarget(null); r.setViewport(0, 0, px, px); r.setScissor(0, 0, px, px); r.setScissorTest(true);
        // (a speaker can name things that are NOT its backdrop — a wall of small print right behind a bench: userData.portraitHide)
        const hide = (obj.userData.portraitHide || []).filter(m => m && m.visible);
        scene.traverseVisible(m => { if (m.isSprite) hide.push(m); });          // (the bubble over her own head: it was in the picture, a white sheet across her face)
        // (somebody standing right by them, nearer the lens: Lulu's hair hung across the face of the one who spoke. Left out of this one picture)
        if (!lies) for (const w of livePeople()) {
            const o = w.obj; if (!o || o === obj || !o.visible || !o.parent) continue;
            let kin = false; for (let n = o.parent; n; n = n.parent) if (n === obj) kin = true; for (let n = obj.parent; n; n = n.parent) if (n === o) kin = true;
            if (kin) continue;
            o.getWorldPosition(_v).sub(pcam.position); _v.y = 0; const to = -(_v.x * _f.x + _v.z * _f.z), aside = Math.abs(_v.x * _f.z - _v.z * _f.x);
            if (to > -0.3 && to < dist + 0.3 && aside < 0.75) hide.push(o);
        }
        for (const m of hide) m.visible = false;
        // (somebody right at the lens is left out of the frame by their layers — core/lensfolk.js; they start to speak in that very
        //  frame, and their portrait was the wall behind them)
        const lost = []; obj.traverse(m => { if (m.isMesh && m.layers.mask === 0) { lost.push(m); m.layers.mask = 1; } });
        // (…and somebody a room has made see-through for the lens — engine.js › fadeObj — is solid in her own picture: the box was the wall behind her)
        const ghost = []; obj.traverse(m => { const f = m.isMesh && m.userData.selfFade; if (f && m.material === f.mat) { ghost.push(m); m.material = f.m0; } });
        // (after dark everybody who spoke was a black oval: their own little lamp, for this one picture)
        const sky = scene === ctx.scene && ctx.lights && ctx.lights.hemi, sky0 = sky ? sky.intensity : 0;
        // (…under any dark sky, a purple evening too: hers was a black square)
        const night = !!(ctx.atmos && ctx.atmos.night > 0.12), gloom = sky && !night && (sky.color.r * 0.3 + sky.color.g * 0.6 + sky.color.b * 0.1) * sky0 < 0.4;
        if (gloom) { _sc0.copy(sky.color); sky.color.set("#FFF1DE"); }
        // (…and by day somebody in the shade of a roof or a ship was nearly one: a little of it)
        if (sky) sky.intensity = Math.max(sky0, night ? 2.6 : gloom ? 1.9 : 1.8);
        // (…and in a room with its lights down — a theater after the show, a cinema — the same)
        const room = !sky && scene.children.find(o => o.isHemisphereLight), room0 = room ? room.intensity : 0, dim = room && room0 < 1.1;
        if (dim) { _rc.copy(room.color); room.intensity = 1.9; room.color.set("#FFF1DE"); }
        // (somebody looking down at his papers lifts his head for it: Sergeant Mizrahi was the top of his cap for the whole talk)
        const nod = p.p || p, V = nod && nod.npc && nod.headOwn && nod.livelyFace && nod.vis, bend = V && nod.limbs.Body ? nod.limbs.Body.rotation.x : 0, v1 = V ? V[1] : 0, up = V && v1 + bend > 0.12;
        if (up) { V[1] = -Math.min(0.7, Math.max(0, bend)); nod.livelyFace(); }
        try { ctx.drawCorner(scene, pcam, Math.round(px * pr)); } finally { if (up) { V[1] = v1; nod.livelyFace(); } if (sky) sky.intensity = sky0; if (gloom) sky.color.copy(_sc0); if (dim) { room.intensity = room0; room.color.copy(_rc); } for (const m of hide) m.visible = true; for (const m of lost) m.layers.mask = 0; for (const m of ghost) m.material = m.userData.selfFade.mat; }
        const out = (c && c.cv) || document.createElement("canvas");
        out.width = out.height = Math.round(px * pr);
        out.className = "dlg-face";
        out.getContext("2d").drawImage(cv, 0, cv.height - out.height, out.width, out.height, 0, 0, out.width, out.height);
        r.setViewport(_vp); r.setScissor(_sc); r.setScissorTest(st); r.setRenderTarget(rt);
        if (ctx.uncorner) ctx.uncorner();
        cache.set(key, { cv: out, t: now });
        PS.drawn++; PS.last = "drawn";
        return out;
    } catch (e) { console.error("[portrait]", e); return null; }
}
