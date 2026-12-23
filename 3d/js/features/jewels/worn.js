// features/jewels/worn.js — WHAT SHE WEARS, ON HER. A set is a short code ("n3e2r2" = a letter for the place, a number for the piece), so it can travel at the end of an outfit (clothes/wear.js › the compact form:
// one more field, which older clients leave unread). On the new Lulu (lulu/doll.js) the pieces become part of her one mesh, at the level she's drawn in: not one draw more, whatever she puts on; built the first
// time that set is worn over those clothes (a few ms) and kept with them. Today's skinned Lulu gets one small mesh on the same skeleton.
// Nothing here loads the pieces' shapes (pieces.js) until somebody wears or tries one.
import * as THREE from "three";
import { MAKERS, material, geometryOf } from "../lulu/doll.js";
import { Bucket, Body } from "./fit.js";
export const PLACES = ["n", "e", "h", "p", "b", "w", "r"];                 // neck, ears, hair, chest (a pin), wrist, watch, ring
const CODE = /([nehpbwr])(\d{1,2})/g; let M = null, coming = null;
export const shapesHere = () => !!M;
export const loadPieces = () => coming || (coming = import("./pieces.js").then(m => { M = m; return m; }).catch(e => { coming = null; throw e; }));
/** "n3e2" → { n: 3, e: 2 } (anything that isn't one of ours is left out) */
export function parse(code) { const o = {}; if (typeof code === "string") for (const [, p, n] of code.slice(0, 40).matchAll(CODE)) if (PLACES.includes(p) && +n > 0) o[p] = +n; return o; }
export const codeOf = o => PLACES.filter(p => o && o[p]).map(p => p + (o[p] | 0)).join("");
export const cleanCode = c => codeOf(parse(c));
const HEADS = { sheitel: 1, bouncy: 1, avigail: 1 }, NO = { all: [0, 0] };
/** the parts of her that pieces lie on, from her own shapes (levelOf: lulu/doll.js) */
export function measure(parts, lod, levelOf) {
    const b = { neck: new Bucket(), wristL: new Bucket(), wristR: new Bucket(), handL: new Bucket(), handR: new Bucket(), head: new Bucket() }; let hair = "sheitel";
    for (const [s, hide] of parts) {
        if (s.startsWith("jw:")) continue; const h = s.replace(/B$|A$/, ""); if (HEADS[s]) hair = s; if (/^(legs|aline|flats|sneakers|loafers|sensible|lightup|coffee|pocketbook|shades|enormes)$/.test(s)) continue;
        const L = levelOf(s, lod), k = 2.5 / 32767, own = HEADS[s] || s === "head" || /^(cap|visor|strawhat|headset|crown|headband)/.test(s);
        for (const [bit, [from, n]] of Object.entries(L.bits)) {
            if (hide.includes(bit) || bit === "topshades") continue;
            for (let t = from; t < from + n; t += 3) {
                const v = [L.I[t], L.I[t + 1], L.I[t + 2]], P = v.map(i => [L.P[i * 4] * k, L.P[i * 4 + 1] * k, L.P[i * 4 + 2] * k]), y0 = Math.min(P[0][1], P[1][1], P[2][1]), y1 = Math.max(P[0][1], P[1][1], P[2][1]); if (y1 < 0.72) continue;
                let arm = 0, hd = 0, hang = 0; for (const i of v) for (let e = 0; e < 4; e++) { const j = L.J[i * 4 + e], w = L.W[i * 4 + e] / 765; if (j > 4 && j < 9) arm += w; else if (j === 4) hd += w; else if (j > 18) hang += w; } if (hang > 0.1) continue;
                const x = (P[0][0] + P[1][0] + P[2][0]) / 3, put = q => q.add(P, v.map(i => [L.N[i * 4] / 127, L.N[i * 4 + 1] / 127, L.N[i * 4 + 2] / 127]), v.map(i => [L.J[i * 4], L.J[i * 4 + 1], L.J[i * 4 + 2], L.J[i * 4 + 3]]), v.map(i => [L.W[i * 4] / 255, L.W[i * 4 + 1] / 255, L.W[i * 4 + 2] / 255, L.W[i * 4 + 3] / 255]));
                if (arm > 0.5) { if (y0 < 0.93) { if (y1 > 0.80) put(x > 0 ? b.wristL : b.wristR); if (s === "head" && y0 < 0.80) put(x > 0 ? b.handL : b.handR); } continue; }
                if (own && !(s === "head" && hd < 0.6)) { if (y1 > 1.36) put(b.head); if (hd < 0.6 && !HEADS[s] && y1 > 1.02) put(b.neck); continue; } if (arm < 0.3 && y1 > 1.0 && y0 < 1.42) put(b.neck);
            }
        }
    }
    return new Body(b, { head: 4, chest: 2, foreL: 6, foreR: 8 }, hair);
}
export const STATS = { made: 0, ms: 0, tris: 0, last: null };
/** lulu/doll.js asks for the shape "jw:<code>" as she's being put together: over these parts, at this level */
const now = () => (typeof window !== "undefined" && window.__luluRealNow ? window.__luluRealNow() : performance.now());
export function make(name, parts, lod, levelOf) {
    const t0 = now(), set = parse(name.slice(3)), w = M ? new M.Work(lod) : null; if (!w) return { n: 0, bits: NO, P: [], I: [] }; const body = measure(parts, lod, levelOf), hat = parts.some(([s]) => /^(cap|visor|strawhat|headset|crown|headband)/.test(s)), scarf = parts.some(([s]) => /^wrap/.test(s));
    for (const p of PLACES) { if (!set[p] || (p === "h" && hat) || (p === "n" && scarf && set[p] !== 6)) continue; const f = M.MAKE[p + set[p]]; if (f) try { f(w, body); } catch (e) { console.error("[jewels]", p + set[p], e); } }
    const L = w.done(); STATS.made++; STATS.ms = now() - t0; STATS.tris = L.I.length / 3; STATS.last = [name, lod, STATS.tris, Math.round(STATS.ms * 10) / 10]; return L;
}
MAKERS.set("jw", { ready: shapesHere, load: loadPieces, make });

// ── today's skinned Lulu (a phone that hasn't timed the new one yet: lulu/device.js) ──
const HUNG = new Map(); let mat = null;
/** what this model is made of, in its rest pose: its skinned parts, and what the shops hung on its limbs (a coat) */
function measureOld(obj, skin) {
    const b = { neck: new Bucket(), wristL: new Bucket(), wristR: new Bucket(), handL: new Bucket(), handR: new Bucket(), head: new Bucket() }, at = n => skin.skeleton.bones.findIndex(q => q.name === n), B = { head: at("Head"), chest: at("Chest"), foreL: at("ForeArmL"), foreR: at("ForeArmR") }, arms = new Set(["UpperArmL", "UpperArmR", "ForeArmL", "ForeArmR"].map(at)), low = new Set(["ThighL", "ThighR", "ShinL", "ShinR", "Lap", "LapF", "Hem"].map(at)), v = new THREE.Vector3(), n = new THREE.Vector3();
    obj.traverse(o => {
        if (!o.isMesh || o.userData.jewels || (!o.isSkinnedMesh && !o.userData.outfit) || !o.geometry.attributes.normal) return; const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, X = g.index, c = X ? X.count : P.count, S = o.isSkinnedMesh, off = o.parent && o.parent.name === "Arm_L" ? [0.22, 1.30] : o.parent && o.parent.name === "Arm_R" ? [-0.22, 1.30] : [0, 0], J1 = [o.parent && o.parent.name === "Arm_L" ? B.foreL : o.parent && o.parent.name === "Arm_R" ? B.foreR : B.chest, 0, 0, 0], name = (Array.isArray(o.material) ? o.material[0] : o.material).name || "", I = g.attributes.skinIndex, W = g.attributes.skinWeight; if (S && (!I || !W || o.castShadow)) return;
        for (let t = 0; t < c; t += 3) {
            const i = [0, 1, 2].map(k => (X ? X.getX(t + k) : t + k)), p = i.map(k => { v.fromBufferAttribute(P, k); if (S) v.applyMatrix4(o.bindMatrix); return [v.x + off[0], v.y + off[1], v.z]; }), y1 = Math.max(p[0][1], p[1][1], p[2][1]), y0 = Math.min(p[0][1], p[1][1], p[2][1]); if (y1 < 0.72) continue;
            const nn = i.map(k => { n.fromBufferAttribute(N, k); if (S) n.transformDirection(o.bindMatrix); return [n.x, n.y, n.z]; }), j = i.map(k => (S ? [0, 1, 2, 3].map(e => I.getComponent(k, e)) : J1)), w = i.map(k => (S ? [0, 1, 2, 3].map(e => W.getComponent(k, e)) : [1, 0, 0, 0])); let arm = 0, hd = 0, leg = 0; for (let k = 0; k < 3; k++) for (let e = 0; e < 4; e++) { if (arms.has(j[k][e])) arm += w[k][e] / 3; if (j[k][e] === B.head) hd += w[k][e] / 3; if (low.has(j[k][e])) leg += w[k][e] / 3; } if (leg > 0.5) continue; const x = (p[0][0] + p[1][0] + p[2][0]) / 3;
            if (arm > 0.5) { if (y0 < 0.93) { b[x > 0 ? "wristL" : "wristR"].add(p, nn, j, w); if (name === "Skin" && y0 < 0.80) b[x > 0 ? "handL" : "handR"].add(p, nn, j, w); } } else if (hd > 0.5 || (y0 > 1.42 && !S)) b.head.add(p, nn, j, w); else if (y1 > 1.0 && y0 < 1.42 && name !== "Hair") b.neck.add(p, nn, j, w);
        }
    });
    return new Body(b, B, (/bouncy|avigail/.exec(obj.userData.personKey || "") || ["sheitel"])[0]);
}
/** Put a set on her (or take it off: ""). lod 0 for a mirror. */
export function hang(obj, code, lod = 1) {
    if (obj.userData.doll) return; let skin = null, had = null; obj.traverse(o => { if (o.userData.jewels) had = o; else if (o.isSkinnedMesh && !skin) skin = o; }); if (!skin) return; const key = code ? [code, lod, obj.userData.outfitKey, obj.userData.personKey, skin.geometry.uuid].join("|") : ""; if ((had ? had.userData.jewels : "") === key) return; if (!code) { had.removeFromParent(); return; }
    if (!M) { loadPieces().then(() => { if (obj.userData.jwWant === code) hang(obj, code, lod); }).catch(() => { }); obj.userData.jwWant = code; return; } obj.userData.jwWant = code;
    let geo = HUNG.get(key); if (!geo) { const w = new M.Work(lod), body = measureOld(obj, skin), set = parse(code), acc = (obj.userData.outfitKey || "").split(",")[5] || ""; for (const p of PLACES) if (set[p] && M.MAKE[p + set[p]] && !(p === "h" && /headband|crown|_cap|career|^cop_|^fin_/.test(acc))) try { M.MAKE[p + set[p]](w, body); } catch (e) { console.error("[jewels]", p, e); } geo = geometryOf(w.done()); HUNG.set(key, geo); if (HUNG.size > 14) HUNG.delete(HUNG.keys().next().value); }
    if (!mat) { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255, 0, 0, 0, 0]), 1, 2);          /* (the doll's picture in two dots: a plain color, and "no face here") */ t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; mat = material(t, false); mat.userData.U.luFace.value.set(-1, -1); mat.name = "Jewels"; }
    const m = new THREE.SkinnedMesh(geo, mat); m.name = "Jewels"; m.userData.jewels = key; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; m.bind(skin.skeleton, new THREE.Matrix4()); if (had) had.removeFromParent(); (skin.parent || obj).add(m);
}
