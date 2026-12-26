// Shared Road — other players in the 3D world, drawn SOLID like friends (stage 3 of roadmap 25, "no ghosts", owner
// 2026-11-27): her own convertible in her paint + hair colour (party/remote.js' CarVisual, baked into one mesh)
// or a walking Lulu in her own outfit (d.hc / d.ot; an old client without them: a top in her skin colour). The file
// keeps its old name. Originally: other riders as translucent ghosts — their ride
// in their own skin colour (Lulu's convertible, a borrowed sedan / van / truck,
// a cop car, the school bus, an ambulance, the steamroller) or a walking Lulu
// when they're on foot — plus a nametag, emoji bursts (📣 honk, 👋 wave, the six
// emotes), the red TAG halo on whoever is IT, and the same halo / burst over
// Lulu's own car. Placed on the 3D road from the relayed 2D coordinates
// (see net.js for the scale).
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { models, registerModels, ensureModels, cloneWithColors, findNodes } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { SKINS, KITS } from "../../car.js";
import { MP, DI_PER_M, X_PER_M, X_MID, VIS_M, lapNear, ENC_REG } from "./net.js";
import { kindSpec } from "../../traffic.js";
import { nameSprite } from "../parking/lot.js";
import { CarVisual, NameTag, Bubble, personKey, carHairKey, LOOKS, poseWalker, decorOk, decorReady } from "../party/remote.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { bakeGeometry } from "../../merge.js";
import { tone } from "../parking/sfx.js";

registerModels({
    multiplayer_bus: "multiplayer_bus", multiplayer_ambulance: "multiplayer_ambulance",
    multiplayer_dozer: "multiplayer_dozer", multiplayer_flag: "multiplayer_flag",
});
const EXTRA = { bus: "multiplayer_bus", ambulance: "multiplayer_ambulance", dozer: "multiplayer_dozer" };
const BORROWED = ["sedan", "sedan", "sedan", "van", "sedan", "van", "truck", "sedan", "van"];

const ghosts = {};
let self = null;
const tmp = {}, v = new THREE.Vector3();

// her foot look (d.f[1]): 0 her own clothes · 1 the jumpsuit · 2 old lady · 3 old man (party/remote.js LOOKS)
const lookOf = p => p.f ? p.f[1] : 0;
// (the new Lulu wears her own clothes at the wheel too: lulu/little.js; "" until they can be drawn, and for today's)
const carOt = p => { const W = ctx.lulu && ctx.lulu.inCar; return W && p.ot && ctx.clothes && W.ready(p.ot, carHairKey(p.hs) ? p.hs : "sheitel") ? p.ot : ""; };
function kindOf(p) {
    if (p.m === 1) return "foot:" + p.sk + ":" + (p.hc || "") + ":" + (lookOf(p) ? "" : p.ot || "") + ":" + personKey(p.hs) + ":" + lookOf(p);
    if (!p.vk || p.vk === "car") return "car:" + p.sk + ":" + (p.hc || "") + ":" + (carHairKey(p.hs) || "") + ":" + (decorOk(p.dc) && decorReady() ? p.dc : "") + ":" + (p.ev ? p.ev.join(".") : "") + ":" + (p.cc ? p.cc[0] : 0) + ":" + (p.cc ? p.cc[1] : 0) + ":" + (p.cc && p.cc[2] || 0) + ":" + carOt(p);
    if (p.vk === "borrowed") return "borrowed:" + (p.ct || 0) + ":" + (p.co || "");
    if (p.vk === "cop" || EXTRA[p.vk]) return p.vk;
    return "car:" + p.sk;
}

// Another player's RIDE is baked into one solid vertex-coloured mesh (shared per model + paint + hair colour): 1 draw
// call instead of a model's ~22, so the nearest 6 on a busy road cost ~6 calls, not ~130 (a phone). Her paint, her
// hair colour and the visible hairdo are baked in; the wheels don't turn (hard to see at road speed). Glass is left out.
const MERGED = new Map(), KEPT = 24;
let SOLID_MAT = null;
const _inv = new THREE.Matrix4(), _mm = new THREE.Matrix4(), _cc = new THREE.Color();
const shownIn = (o, top) => { for (let x = o; x && x !== top; x = x.parent) if (!x.visible) return false; return true; };
function bakedRide(src, key) {
    let geo = MERGED.get(key);
    if (!geo) {
        if (!src) return null;
        src.updateMatrixWorld(true);
        _inv.copy(src.matrixWorld).invert();
        const list = [];
        src.traverse(o => {
            if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || !shownIn(o, src) || !o.geometry || !o.geometry.attributes.position) return;
            const m = o.material;
            if (!m || Array.isArray(m) || m.map || !m.color || /Glass|Taillight/i.test(m.name || "") || m.transparent) return;
            const b = bakeGeometry(o.geometry, _mm.multiplyMatrices(_inv, o.matrixWorld), _cc.copy(m.color)); list.push(b);
            if (m.userData.little) { const a = b.attributes.color.array, q = o.geometry.attributes.color.array; for (let i = 0; i < a.length; i++) a[i] *= q[i]; }          // (the new Lulu at the wheel: lulu/little.js)
        });
        geo = list.length ? mergeGeometries(list, false) : null;
        for (const g of list) g.dispose();
        if (!geo) return null;
        geo.computeBoundingSphere();
        MERGED.set(key, geo);
        if (MERGED.size > KEPT) for (const [k, g] of MERGED) { if (MERGED.size <= KEPT) break; if (k !== key && !Object.values(ghosts).some(x => x && x.body && x.body.geometry === g)) { MERGED.delete(k); g.dispose(); } }          // (an evening of strangers, each in her own clothes: the card keeps the last few)
    }
    if (!SOLID_MAT) SOLID_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.1 });
    const mesh = new THREE.Mesh(geo, SOLID_MAT);
    mesh.castShadow = false; mesh.receiveShadow = false;
    return mesh;
}

/** Another player's car the way she sees it: her skin's body kit (a Mazelati's spoiler, a Tushla in HER paint + wheels —
 *  dealers' otherKit, never mine) and her dirt on the paint (car care). */
function dressCar(model, p) {
    const sk = SKINS[p.sk];
    if (sk && sk.kit && KITS[sk.kit]) {
        const anchors = {};
        model.traverse(o => { if (o.name && o.name.startsWith("Anchor_")) anchors[o.name.slice(7).replace(/\d+$/, "")] = o; });
        try {
            if (sk.kit === "tushla" && ctx.dealers && ctx.dealers.otherKit) ctx.dealers.otherKit(model, anchors, sk, p.ev ? { paint: p.ev[0], wheels: p.ev[1], interior: p.ev[2] } : null);
            else KITS[sk.kit](model, anchors, sk);
        } catch (e) { console.warn("[mp] kit", sk.kit, e); }
    }
    if (p.cc && (p.cc[0] || p.cc[2]) && ctx.carcare && ctx.carcare.dressOther) ctx.carcare.dressOther(model, p.cc[0], 0, p.cc[2] || 0);
}
/** The improved convertible's root name under a model ("LookCar…"), or "". */
function lookRoot(src) { let n = ""; src.traverse(o => { if (!n && /^LookCar/.test(o.name || "")) n = o.name; }); return n; }
function buildGhost(p) {
    const sk = SKINS[p.sk] || SKINS.pink;
    const g = { kind: kindOf(p), obj: new THREE.Group(), mats: [], wheels: [], person: null, burst: null, burstKey: "" };
    let body;
    if (p.m === 1) {
        // her own clothes (features/clothes) + hair; an old client sends neither: a top in her car's colour
        // (the jumpsuit / a disguise: its colours over everything, the way friends see it)
        const look = lookOf(p), ot = !look && p.ot && ctx.clothes && ctx.clothes.decode ? p.ot : "";
        const colors = Object.assign(p.hc ? { Hair: p.hc } : {}, ot || look ? {} : { Top: sk.body }, LOOKS[look]);
        g.person = spawnPerson(personKey(p.hs), { colors, outfit: ot ? ctx.clothes.decode(ot) : false });
        body = g.person.obj;
    } else {
        let src, key = g.kind;
        if (EXTRA[p.vk]) {
            const k = EXTRA[p.vk];
            if (models[k]) src = cloneWithColors(models[k]);
            else { ensureModels([k]).then(() => { if (ghosts[p.id]) ghosts[p.id].kind = "stale"; }).catch(() => {}); src = cloneWithColors(models.sedan, { Paint: "#F9A825" }); key += ":stand-in"; }
        } else if (p.vk === "cop") src = cloneWithColors(models.cop);
        else if (p.vk === "borrowed") src = cloneWithColors(models[BORROWED[(p.ct || 0) % BORROWED.length]], { Paint: p.co || "#E53935" });
        else if (!MERGED.has(key)) {
            // her own car: the friends' car visual (her skin, the shown hairdo, her hair colour), baked solid once per look
            const cv = new CarVisual(p.sk);
            if (p.hc) cv.setHair(p.hc);
            cv.setStyle(p.hs);                              // (her salon hairdo, once its piece has loaded)
            { const W = ctx.lulu && ctx.lulu.inCar, ot = W && carOt(p); if (ot) W.dress(cv.model, ot, carHairKey(p.hs) ? p.hs : "sheitel", true); }
            cv.setDecor(p.dc);                              // (her bling, baked in still — the friends' car animates it)
            src = cv.model;
            dressCar(src, p);                               // (her kit — a Tushla in HER configuration — + her dirt)
            const baked = bakedRide(src, key);
            if (baked && /^LookCar/.test(lookRoot(src))) baked.geometry.userData.doorKind = "lulu";      // (her convertible's door: ctx.carDoors)
            cv.dispose();
            if (baked) body = baked;
        } else body = bakedRide(null, key);
        if (!body) body = bakedRide(src, key) || src;
        // her dents: decals over the baked body (none on a clean car — a dented one costs a few draws)
        if ((!p.vk || p.vk === "car") && p.cc && p.cc[1] && ctx.carcare && ctx.carcare.dressOther) ctx.carcare.dressOther(body, 0, p.cc[1]);
        if (body === src) { src.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); g.wheels = findNodes(src, "Wheel_"); }
    }
    g.obj.add(body);
    g.body = body;
    // (stage 3: the same name tag friends get — a dark pill with a dot in her car's colour)
    g.nt = new NameTag();
    g.nt.set(p.name || "Rider", sk.body, {});
    g.tag = g.nt.sp;
    g.tag.position.y = p.m === 1 ? 2.35 : EXTRA[p.vk] ? 3.9 : 2.75;
    g.obj.add(g.tag);
    g.tagName = p.name;
    // the TAG halo (hidden unless this peer is IT)
    g.ring = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.5, 40), new THREE.MeshBasicMaterial({ color: "#FF1744", transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }));
    g.ring.rotation.x = -Math.PI / 2;
    g.ring.position.y = 0.06;
    g.ring.visible = false;
    g.obj.add(g.ring);
    g.obj.visible = false;
    ctx.scene.add(g.obj);
    return g;
}

function disposeGhost(g) {
    ctx.scene.remove(g.obj);
    g.nt.dispose();
    g.ring.geometry.dispose(); g.ring.material.dispose();
    if (g.burst) disposeBurst(g.burst);
    if (g.bub) g.bub.dispose();
}

// ── emoji bursts (canvas sprite, redrawn only when the emoji changes) ──────
function makeBurst() {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.renderOrder = 11;
    return { sp, c, tex, emoji: "" };
}
function setBurst(b, emoji) {
    if (b.emoji === emoji) return;
    b.emoji = emoji;
    const g = b.c.getContext("2d");
    g.clearRect(0, 0, 128, 128);
    g.font = "96px 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(emoji, 64, 70);
    b.tex.needsUpdate = true;
}
function disposeBurst(b) { b.sp.removeFromParent(); b.tex.dispose(); b.sp.material.dispose(); }
/** life 1.1 → 0 (like 2D mpDrawEmojiBurst): rise, pop, fade. */
function drawBurst(holder, g, emoji, life, baseY, scale = 1) {
    if (!emoji || life <= 0) { if (g.burst) g.burst.sp.visible = false; return; }
    if (!g.burst) { g.burst = makeBurst(); holder.add(g.burst.sp); }
    setBurst(g.burst, emoji);
    const p = Math.max(0, Math.min(1, 1 - life / 1.1));
    const s = (1.3 + Math.sin(p * Math.PI) * 0.6) * scale;
    g.burst.sp.visible = true;
    g.burst.sp.position.set(0, baseY + p * 1.4, 0);
    g.burst.sp.scale.set(s, s, 1);
    g.burst.sp.material.opacity = Math.max(0, Math.min(1, 1.15 - p));
}

/** At most this many other riders are drawn at once — the nearest ones (see ARCHITECTURE › Everyone in one world):
 *  a ghost car is ~10 draw calls + a name sprite, so 6 keeps a busy road under ~70 extra calls on a phone. The
 *  rest cost nothing: no model, no sprite, until they're among the nearest. */
export const CAP = 6;
const KEEP = 3;                         // seconds a ghost that dropped out of the nearest few stays built (no churn)
let lastShown = 0;
export const ghostStats = () => {
    // (stage 3: no see-through bodies — count any shown body mesh that's still transparent)
    let seeThrough = 0;
    const kinds = [];
    for (const id in ghosts) {
        const g = ghosts[id];
        if (!g || !g.shown) continue;
        kinds.push(g.person ? "foot" : g.kind.split(":")[0]);
        g.body.traverse(o => { if (o.isMesh && o.visible && o.material && o.material.transparent && o.material.opacity < 0.9 && !/Glass|Flame/i.test(o.material.name || "")) seeThrough++; });
    }
    const hands = Object.values(ghosts).filter(g => g && g.shown && g.person && g.person.obj.userData.hiHand).length;
    const styled = Object.values(ghosts).filter(g => g && g.shown && /cameos_hair|luluPerson_/.test(g.kind)).length;   // (a salon hairdo drawn)
    const feet = Object.keys(ghosts).filter(id => ghosts[id] && ghosts[id].shown && ghosts[id].person).map(id => (MP.peers[id] && MP.peers[id].f) || [0, 0, 0]);   // (their foot codes)
    const gestures = Object.values(ghosts).reduce((n, g) => n + ((g && g.gestures) || 0), 0);   // (strangers' gestures played)
    const decked = Object.keys(ghosts).filter(id => { const G = ghosts[id], p = MP.peers[id]; return G && G.shown && p && decorOk(p.dc) && G.kind.includes(":" + p.dc + ":"); }).length;   // (her bling drawn)
    const skinned = Object.values(ghosts).filter(g => g && g.shown && g.person && g.person.mixer).length;   // (🎞️ drawn as the animated Lulu: features/lulu)
    return { built: Object.keys(ghosts).length, shown: lastShown, cap: CAP, kinds, seeThrough, hands, styled, feet, decked, gestures, skinned, chaseCops: CH.cops.length };
};

/** Where to draw peer p (→ out {x, z, h}, or false). */
function placeOf(p, me, road, out) {
    if (p.in) return false;                             // (inside a room: drawn in that room, not on the street)
    const W = p.w && MP.clock - p.w.at < 4 ? p.w : null;
    if (W) {
        if (W.z === "~" || W.z !== me.zone) return false;
        if (W.z === "") {
            if (!road) return false;
            road.point(lapNear(W.ca, me.s || 0), W.cb, tmp);     // (on HER lap: the same lap metre is the same place)
            out.x = tmp.x; out.z = tmp.z; out.h = tmp.h + (W.h || 0);
        } else {
            const T = ctx.town, O = T && T.active && T.plan && T.plan.ORIGIN;
            if (!O) return false;
            out.x = O.x + W.ca; out.z = O.z + W.cb; out.h = W.h || 0;
        }
        out.mps = Math.min(30, Math.hypot(W.va, W.vb));
        return true;
    }
    if (me.zone !== "" || !road) return false;          // a 2D rider is on the highway
    const s = me.s + p.rel / DI_PER_M, d = (p.x - X_MID) / X_PER_M;
    road.point(s, d, tmp);
    out.x = tmp.x; out.z = tmp.z; out.h = tmp.h;
    out.mps = (p.sp || 0) / DI_PER_M;
    return true;
}

const near = [], at = {};
const LOT_R = 16;           // (m around the family house where strangers aren't drawn)
/** Ghosts are drawn while she's out in the world (driving or walking), not on the title or indoors. */
export function updateGhosts(dt, me, show) {
    const road = ctx.world && ctx.world.road;
    const camPos = ctx.camera.position;
    const T = MP.tag;
    // the nearest CAP riders in range (a little stickiness so two at the same distance don't flicker)
    near.length = 0;
    if (show) for (const id in MP.peers) {
        const p = MP.peers[id];
        p.onScreen = false;
        if (!p.seen || p.vis <= 0.01 || Math.abs(p.rel) / DI_PER_M >= VIS_M) continue;
        near.push([Math.abs(p.rel) * (ghosts[id] && ghosts[id].shown ? 0.85 : 1), id]);
    }
    else for (const id in MP.peers) MP.peers[id].onScreen = false;
    near.sort((a, b) => a[0] - b[0]);
    if (near.length > CAP) near.length = CAP;
    let shown = 0;
    for (const [, id] of near) {
        const p = MP.peers[id];
        if (!placeOf(p, me, road, at)) continue;
        // (roadmap 23: everyone's day starts on the same porch — STRANGERS on Ima's lot aren't drawn: ctx.home.near.
        //  A FRIEND is: two friends who press PLAY together stand on that porch, and each saw an empty lot — "we
        //  weren't in the same server", the owner 2026-12-15. She told me which player she is, sealed: friends › byMp)
        if (ctx.home && ctx.home.near && ctx.home.near(at.x, at.z, LOT_R) && !(ctx.friends && ctx.friends.byMp && ctx.friends.byMp(p.id, p.sid))) continue;
        let g = ghosts[id];
        // 🚪 her door on this screen (ci/cardoors — her foot code 8 = into / out of a car, no extra message): stepping OUT
        // leaves her car standing a moment with its door swinging; getting IN, the car appears with its door shutting
        let beat = 0;
        if (g && g.kind !== kindOf(p)) {
            const wasCar = /^car:/.test(g.kind), toFoot = p.m === 1;
            if (wasCar && toFoot && p.f && p.f[0] === 8 && g.body && g.shown && ctx.carDoors) ctx.carDoors.leaveBeat(g.body);
            if (!wasCar && g.person && (g.lastA === 8 || g.lastA === 3) && p.m !== 1) beat = 1;
            disposeGhost(g); g = ghosts[id] = null;
        }
        if (!g) { g = ghosts[id] = buildGhost(p); if (beat && g.body && ctx.carDoors) ctx.carDoors.arriveBeat(g.body); }
        g.seenAt = MP.clock; g.mark = true;
        if (g.tagName !== p.name) { g.nt.set(p.name || "Rider", (SKINS[p.sk] || SKINS.pink).body, {}); g.tagName = p.name; }
        g.obj.visible = true; g.shown = true; p.onScreen = true; shown++;
        // (up in the air: features/roadster — eased between two updates)
        if (p.jy || g.jy) { g.jy = (g.jy || 0) + ((p.jy || 0) - (g.jy || 0)) * 0.16; if (!p.jy && g.jy < 0.03) g.jy = 0; if (ctx.roadster && g.body) ctx.roadster.friend(g.obj, g.jy); }
        g.obj.position.set(at.x, g.jy || 0, at.z);
        g.obj.rotation.y = at.h;
        p.drawnX = at.x; p.drawnZ = at.z;          // (where she's drawn on THIS screen — a honk scatters the pigeons there: life/pigeons.js)
        p.drawnMps = at.mps || 0; p.drawnFoot = p.m === 1;     // (…and running / driving fast through a flock scatters it: ctx.mp.drawnPeers)
        p.ws = at.x; p.wd = at.z;
        const mps = at.mps;
        // one emote system: a gesture (p.emG — the party's 8, party/emotes.js) → her walker plays its pose, its FIXED phrase
        // pops over her (car or foot), its emoji in the burst; an older client's plain emoji just bursts
        if (g.emSeq !== p.emSeq) {
            const fresh = g.emSeq !== undefined || p.emT > 0;
            g.emSeq = p.emSeq;
            const E = fresh && p.emG >= 0 && ctx.emotes && ctx.emotes.EMOTES ? ctx.emotes.EMOTES[p.emG] : null;
            if (E) {
                p.emEmoji = E.e;
                if (g.person) g.emote = { i: p.emG, t: 0, dur: E.dur || 2.6, pose: E.pose, hop: E.hop || 0 };
                if (!g.bub) { g.bub = new Bubble(); g.obj.add(g.bub.sp); }
                g.bub.show(E.say === E.e ? E.e : E.say);
                g.gestures = (g.gestures || 0) + 1;
            }
        }
        if (g.emote) { g.emote.t += dt; if (g.emote.t > g.emote.dur || (p.f && p.f[0])) g.emote = null; }
        if (g.bub) g.bub.update(dt, g.person ? 2.6 : 3.3);
        if (g.person) {
            // her move (a roll, a slide, a vault, dancing…) the way friends see it — party/remote.js poseWalker
            const f = p.f;
            g.lastA = f ? f[0] : 0;
            poseWalker(g, g.person, dt, f && f[0] ? mps : Math.min(3, mps), f ? f[0] : 0, f ? f[2] / 10 : 0, p.waveT > 0, f && f.length > 3 ? f[3] : -1);
            if (g.tilted || g.tagUp) { g.tagUp = g.tilted; g.tag.position.y = 2.35 + (g.seatY || 0); }          // (a seat that carries her: features/coneypark)
            if (ctx.houseitems && ctx.houseitems.dressOther) ctx.houseitems.dressOther(g.person, lookOf(p) ? null : p.hi, lookOf(p) ? null : p.hw);
            if (p.ha && !lookOf(p) && ctx.houseitems && ctx.houseitems.playOther) ctx.houseitems.playOther(g.person, p.ha, p.hi);   // (her prop action: the swing / the give / the squeak)
        }
        for (const w of g.wheels) w.rotation.x += mps * dt / 0.34;
        // (solid, like friends: no see-through fade — she's drawn once she's really there, gone once she isn't)
        g.obj.visible = p.vis > 0.35;
        // nametag stays readable at distance
        const dist = (g.tilted ? g.tag.getWorldPosition(v) : v.copy(g.obj.position)).distanceTo(camPos);      // (in a ride's seat her name is up there with her, not where her feet were)
        const k = dist < 8 ? Math.max(0.15, dist / 8) : Math.max(1, Math.min(6, dist / 15));      // (right at the lens, beside her in a train's seat, a 2.7 m tag was the whole screen)
        g.tag.scale.set(2.7 * k, 2.7 * k * 112 / 512, 1);
        g.tag.material.opacity = p.vis;
        // emoji bursts: emote > honk > wave
        const em = p.emT > 0 ? [p.emEmoji || "❤️", p.emT] : p.honkT > 0 ? ["📣", p.honkT] : p.waveT > 0 ? ["👋", p.waveT] : null;
        drawBurst(g.obj, g, em && em[0], em ? em[1] : 0, g.tag.position.y + 0.6 * k, Math.min(3, k));
        // TAG halo
        const isIt = T && !T.over && !T.itIsMe && T.itPeer === id;
        g.ring.visible = !!isIt;
        if (isIt) { const hp = 0.5 + 0.5 * Math.sin(MP.clock * 7); g.ring.scale.setScalar(1 + hp * 0.15); g.ring.material.opacity = 0.35 + 0.4 * hp; }
    }
    lastShown = shown;
    for (const id of Object.keys(ghosts)) {
        const g = ghosts[id];
        if (g && g.mark) { g.mark = false; continue; }
        if (g) { g.obj.visible = false; g.shown = false; }
        if (!MP.peers[id] || !g || MP.clock - (g.seenAt || 0) > KEEP) { if (g) disposeGhost(g); delete ghosts[id]; }
    }
    chaseTick(dt, show);
    encTick(dt, show);
    updateSelf(dt, show);
}

// ── another player in a POLICE CHASE (d.ch = her heat 1–5): the cruisers on her tail, on every screen near her ─────
// Nobody sends where those cops are: each screen draws them itself, following her recent path (one cruiser ~10 m
// behind, a second ~18 m from 3★), light bars flashing, a quiet wail close by. Cosmetic only — they never touch
// anyone. Only the nearest chase is drawn (budget: a baked cop body = 1 draw + its light glow; nothing when nobody's
// wanted).
const CH = { id: null, cops: [], trail: [], acc: 0, wail: 0 };
const CH_GAP = [10, 18];
function chaseCop() {
    const src = models.cop ? cloneWithColors(models.cop) : null;
    if (!src) return null;
    const obj = new THREE.Group();
    obj.add(bakedRide(src, "chasecop") || src);
    const bar = ctx.law && ctx.law.lightBar ? ctx.law.lightBar(obj) : null;
    ctx.scene.add(obj);
    return { obj, bar, placed: false };
}
function chaseClear() {
    for (const c of CH.cops) { c.obj.removeFromParent(); }
    CH.cops.length = 0; CH.trail.length = 0; CH.id = null;
}
function chaseTick(dt, show) {
    // the nearest drawn player who's being chased
    let best = null, bd = Infinity;
    if (show) for (const id in ghosts) {
        const g = ghosts[id], p = MP.peers[id];
        if (!g || !g.shown || !g.obj.visible || !p || !(p.ch > 0)) continue;
        const d = g.obj.position.distanceToSquared(ctx.camera.position);
        if (d < bd) { bd = d; best = id; }
    }
    if (!best) { if (CH.cops.length || CH.id) chaseClear(); return; }
    const g = ghosts[best], p = MP.peers[best], at = g.obj.position;
    if (CH.id !== best) { chaseClear(); CH.id = best; }
    // her path: a point every ~1.5 m (≤ 40 m of it)
    const T = CH.trail, last = T[T.length - 1];
    if (!last || Math.hypot(at.x - last.x, at.z - last.z) > 1.5) { T.push({ x: at.x, z: at.z }); if (T.length > 30) T.shift(); }
    const n = p.ch >= 3 ? 2 : 1;
    while (CH.cops.length < n) { const c = chaseCop(); if (!c) break; CH.cops.push(c); }
    while (CH.cops.length > n) CH.cops.pop().obj.removeFromParent();
    const now = MP.clock;
    CH.cops.forEach((c, i) => {
        // walk back along her path to this cruiser's gap (no path yet: straight behind her)
        let want = CH_GAP[i], px = at.x, pz = at.z, tx = at.x - Math.sin(g.obj.rotation.y) * want, tz = at.z - Math.cos(g.obj.rotation.y) * want, hx = px, hz = pz;
        for (let k = T.length - 1; k >= 0; k--) {
            const q = T[k], seg = Math.hypot(px - q.x, pz - q.z);
            if (seg >= want) { const u = want / Math.max(1e-6, seg); tx = px + (q.x - px) * u; tz = pz + (q.z - pz) * u; hx = px; hz = pz; want = -1; break; }
            want -= seg; hx = px; hz = pz; px = q.x; pz = q.z;
        }
        const o = c.obj, k = c.placed ? Math.min(1, dt * 6) : 1;
        o.position.x += (tx - o.position.x) * k; o.position.z += (tz - o.position.z) * k; o.position.y = 0;
        const h = Math.atan2(hx - tx, hz - tz);
        if (Number.isFinite(h) && Math.hypot(hx - tx, hz - tz) > 0.2) { let dh = ((h - o.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI; o.rotation.y += c.placed ? dh * Math.min(1, dt * 5) : dh; }
        c.placed = true;
        if (c.bar) c.bar.set(true, now + i * 0.27);
    });
    // a quiet wail while the chase is close (her own sirens are law's — this is somebody else's)
    if ((CH.wail -= dt) <= 0 && bd < 60 * 60 && !(ctx.law && ctx.law.chasing)) {
        CH.wail = 2.6;
        tone(720, 0.6, "sine", 0.035, 980); tone(980, 0.6, "sine", 0.035, 720, 0.62);
    }
}

// ── 🎭 another player's ENCOUNTER (d.ec — shared everything step B): the road-rager tailing her, the gang cars, the crooked
// cop, a robbery's getaway car, the cab job's mark, Avigail's coupe — drawn where she says they are around her, as scenery
// (no collisions, nothing to earn: her business). ≤ ENC_MAX puppets for the nearest players (one baked draw each).
const ENC = new Map(), ENC_MAX = 4;
function encPuppet(kind) {
    const reg = ENC_REG.get(kind);
    if (!reg) return null;                         // (a kind this copy doesn't know: never drawn)
    const sp = kindSpec(kind), mk = reg.model || (kind === "cop" ? "cop" : (sp && sp.model) || kind);
    if (!models[mk]) { ensureModels([mk]).catch(() => { }); return null; }
    const src = cloneWithColors(models[mk], reg.colors || (sp && sp.colors));
    const obj = new THREE.Group();
    obj.add(bakedRide(src, "enc:" + kind) || src);
    const bar = reg.bar && ctx.law && ctx.law.lightBar ? ctx.law.lightBar(obj) : null;
    ctx.scene.add(obj);
    return { obj, bar, kind, placed: false, seen: 0 };
}
function encTick(dt, show) {
    const want = [];
    if (show) for (const id in ghosts) {
        const g = ghosts[id], p = MP.peers[id];
        if (!g || !g.shown || !g.obj.visible || !p || !p.ec) continue;
        const d = g.obj.position.distanceToSquared(ctx.camera.position);
        for (let i = 0; i < p.ec.length; i += 4) want.push({ key: id + ":" + (i / 4), g, e: p.ec.slice(i, i + 4), d });
    }
    want.sort((a, b) => a.d - b.d);
    const keep = new Set();
    for (const w of want.slice(0, ENC_MAX)) {
        const kind = w.e[0];
        if (!ENC_REG.has(kind)) continue;
        let P = ENC.get(w.key);
        if (P && P.kind !== kind) { P.obj.removeFromParent(); ENC.delete(w.key); P = null; }
        if (!P) { P = encPuppet(kind); if (!P) continue; ENC.set(w.key, P); }
        keep.add(w.key);
        const at = w.g.obj.position, tx = at.x + w.e[1] / 10, tz = at.z + w.e[2] / 10, h = w.e[3] / 100;
        const o = P.obj, k = P.placed ? Math.min(1, dt * 6) : 1;
        o.position.x += (tx - o.position.x) * k; o.position.z += (tz - o.position.z) * k; o.position.y = (ENC_REG.get(kind).y || 0);      // (y: a thing in the air)
        let dh = ((h - o.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        o.rotation.y += P.placed ? dh * Math.min(1, dt * 5) : dh;
        P.placed = true;
        if (P.bar) P.bar.set(true, MP.clock);
    }
    for (const [key, P] of ENC) if (!keep.has(key)) { P.obj.removeFromParent(); ENC.delete(key); }
}
function encClear() { for (const P of ENC.values()) P.obj.removeFromParent(); ENC.clear(); }
/** Every ghost with its peer: fn(id, peer, ghost) — read-only (features/pets/net.js draws each player's pet beside her). */
export function eachGhost(fn) { for (const id in ghosts) { const g = ghosts[id], p = MP.peers[id]; if (g && p) fn(id, p, g); } }
export const encDebug = () => [...ENC.entries()].map(([k, P]) => ({ key: k, kind: P.kind, x: +P.obj.position.x.toFixed(1), z: +P.obj.position.z.toFixed(1), y: +P.obj.position.y.toFixed(1) }));

/** Where a shown ghost's name tag is on screen (client px) + its half size, or null. */
export function tagOnScreen(id) {
    const g = ghosts[id], cam = ctx.camera, cv = ctx.renderer && ctx.renderer.domElement;
    if (!g || !g.shown || !g.obj.visible || !g.tag || !cam || !cv) return null;
    const R = cv.getBoundingClientRect();
    g.tag.getWorldPosition(v);
    const dist = v.distanceTo(cam.position);
    v.project(cam);
    if (v.z > 1 || v.z < -1 || dist < 0.5) return null;
    const ppu = R.height / (2 * dist * Math.tan((cam.fov || 60) * Math.PI / 360));
    return { x: R.left + (v.x + 1) / 2 * R.width, y: R.top + (1 - v.y) / 2 * R.height, hw: Math.max(28, g.tag.scale.x * 0.4 * ppu), hh: Math.max(14, g.tag.scale.y * 0.5 * ppu + 8) };
}
/** The ghost whose name tag is under a tap (client px) → its peer id, or null. */
export function ghostAt(cx, cy) {
    let best = null, bd = Infinity;
    for (const id in ghosts) {
        const s = tagOnScreen(id);
        if (!s) continue;
        const dx = Math.abs(cx - s.x), dy = Math.abs(cy - s.y);
        if (dx <= s.hw && dy <= s.hh && dx + dy < bd) { bd = dx + dy; best = id; }
    }
    return best;
}

export function clearGhosts() {
    chaseClear();
    encClear();
    for (const id of Object.keys(ghosts)) { if (ghosts[id]) disposeGhost(ghosts[id]); delete ghosts[id]; }
}

// my own IT halo + emote burst over Lulu's car
function updateSelf(dt, show) {
    const car = ctx.car;
    if (!car) return;
    if (!self) {
        self = { obj: new THREE.Group(), burst: null };
        self.ring = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.65, 40), new THREE.MeshBasicMaterial({ color: "#FF1744", transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }));
        self.ring.rotation.x = -Math.PI / 2;
        self.ring.position.y = 0.07;
        self.obj.add(self.ring);
        self.itTag = nameSprite("🏷 IT", 1.4);
        self.itTag.position.y = 3.0;
        self.obj.add(self.itTag);
        ctx.scene.add(self.obj);
    }
    self.obj.position.set(car.pos.x, 0, car.pos.z);
    const T = MP.tag, it = show && T && !T.over && T.itIsMe;
    self.ring.visible = self.itTag.visible = !!it;
    if (it) { const hp = 0.5 + 0.5 * Math.sin(MP.clock * 7); self.ring.scale.setScalar(1 + hp * 0.12); self.ring.material.opacity = 0.35 + 0.4 * hp; }
    const b = MP.myBurst;
    drawBurst(self.obj, self, show && b ? b.emoji : null, b ? b.t : 0, 2.9, 1.5);
}
export const ghostMake = p => buildGhost(p);          // (tests + pictures: one friend as she would be drawn)
