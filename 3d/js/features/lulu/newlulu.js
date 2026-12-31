// features/lulu/newlulu.js — THE NEW LULU IN THE GAME (?newlulu=1; OFF for players): a person like today's skinned one (person.js: the same bones, sockets, poses, gestures), drawn by a
// Doll (doll.js) instead of eleven named meshes. Here: how she's made, dressed (clothes/wear.js calls obj.userData.dress), how near she is, her blinking and talking, and what a job's
// uniform nobody has modelled for her (ACC_SHAPES, drawn for today's body; wardrobe.js › JOB has the ones with a shape of their own) becomes on hers.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { Doll, material, loadShapes, has, addShape, DIR } from "./doll.js";
import { lookOf, HAIRS, jobShape } from "./wardrobe.js";
import { pieceById } from "../clothes/data.js";
import { lookPerson } from "./person.js";
import { clothOf } from "./cloth.js";
import { squeeze } from "../artblock/squeeze.js";
let map = null;
/** her picture: packed on the device (features/artblock/squeeze.js: 1.3 MB on the card instead of 5.3), half size on LOW; the few frames it takes she waits for (ready()) */
let coming = null;
const picture = () => map; export const getPicture = () => coming || (coming = squeeze(DIR + "lulu.webp", ctx.renderer, { aniso: 4, half: !!(ctx.gfx && ctx.gfx.tier === "low") }).then(t => { map = t; }));
/** what she needs before she can be shown at all: herself in her own clothes, and in what she has on */
export const preload = hair => Promise.all([loadShapes([...lookOf({}).parts, ...lookOf(ctx.clothes ? ctx.clothes.current() : {}, { hair: HAIRS[hair] ? hair : "sheitel" }).parts].map(p => p[0]).filter((s, i, l) => l.indexOf(s) === i)), new Promise(r => { const f = () => (ctx.renderer ? r(getPicture()) : setTimeout(f, 30)); f(); })]);
/** Her model has just come: it gets the material she'll be drawn with (over a dot of a picture), so the warm-up builds HER shader in the background, not one for the file's own stand-in */
export function dressBase(root) { const soft = !!(ctx.gfx && ctx.gfx.tier === "low"), dot = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); dot.colorSpace = THREE.SRGBColorSpace; dot.needsUpdate = true; root.traverse(o => { if (o.isSkinnedMesh) { o.material = material(dot, soft); o.receiveShadow = !soft; o.castShadow = true; } }); }
/** (she was only timed: her picture leaves the card again) */
export const dropPicture = () => { if (map) map.dispose(); map = coming = null; };
export const pictureNow = () => map;
export const ready = () => !!map && lookOf({}).parts.every(p => has(p[0]));
/** key "luluPerson_bouncy" → "bouncy" */
export const hairOf = key => { const h = String(key).split("_")[1] || "sheitel"; return HAIRS[h] ? h : "sheitel"; };
const NOPE = new THREE.Color(), AT = { Skin: 1, Hair: 2, Top: 3, Bottom: 4, Tights: 5, Shoes: 6 };
export function newLulu(template, clips, key, opts, dresser) {
    const { scale = 1, outfit } = opts, colors = opts.colors ? { ...opts.colors } : {}, soft = !!(ctx.gfx && ctx.gfx.tier === "low"), p = lookPerson(template, clips, { scale, outfit: false, doll: true }), obj = p.obj, mesh = obj.getObjectByProperty("isSkinnedMesh", true), d = new Doll(mesh, picture(), soft), hair = hairOf(key);
    mesh.receiveShadow = !soft; mesh.castShadow = true; mesh.frustumCulled = false; p.shadow = mesh; p.isNew = true; p.doll = obj.userData.doll = d; p.cloth = clothOf(obj); p.hair = hair;
    if (colors.Eye && colors.Eye === colors.Skin) d.blank = true;          // (a shop window's dummy has no face)
    obj.userData.dress = (o, extra) => { const l = lookOf(o, { hair, colors }); if (extra && !jobShape(pieceById(o.acc))) uniform(l, extra, o); obj.userData.hem = l.hem; obj.userData.trousers = l.trousers; obj.userData.knee = l.hem > 0.4 ? l.knee : 0; obj.userData.carries = l.carries; if (!d.look && l.parts.some(q => !has(q[0]))) d.wear({ ...lookOf({}, { colors }), pal: l.pal }); d.wear(l)          /* (never nobody: her own clothes until the files are here) */.catch(e => console.error("[lulu] dress", e)); };
    if (dresser && outfit !== false && !colors.Top) dresser(obj, outfit); else obj.userData.dress({});
    // (a feature that looks for her hair's material to change its colour — the salon, a friend's look — gets the colour itself)
    d.paint = name => { const c = d.U.luPal.value[AT[name]] || NOPE; return { name, color: { set(v) { if (v == null) delete colors[name]; else colors[name] = "#" + c.set(v).getHexString(); const l = d.look; if (l && AT[name]) { const q = lookOf({}, { hair, colors }).pal[AT[name] - 1]; if (name === "Hair" || name === "Skin") l.pal[AT[name] - 1] = q; c.set(name === "Hair" || name === "Skin" ? q : colors[name] || l.pal[AT[name] - 1]); } return this; }, getHexString: () => c.getHexString() }, dispose() { } }; };
    d.eye = 1.2 + Math.random() * 3; d.t = Math.random() * 9; return p;
}
/** → her model for a picture: close-up shapes, standing easily, the skirt hung */
export async function still(template, clips, key, colors) {
    const p = newLulu(template, clips, key, { colors }, colors && colors.Top ? null : ctx.clothes ? ctx.clothes.dress : null), d = p.doll; await loadShapes((d.look || lookOf(ctx.clothes ? ctx.clothes.current() : {}, { hair: p.hair, colors })).parts.map(q => q[0]).filter(q => !q.startsWith("job:") && !q.startsWith("jw:")), 0);
    await new Promise(r => setTimeout(r, 0)); d.lod(0); d.face(0, 8); p.obj.updateMatrixWorld(true); p.cloth(0.03); return p.obj;
}
// ── every frame, before she is drawn ──
const _p = new THREE.Vector3(), SAY = [1, 0, 5, 3, 1, 5, 0, 3, 1, 4, 5, 2];
/** how big she is in the picture → which of the three levels (a level is left only when she's a tenth past its line, so it never flickers) */
function level(p, d) {
    const cam = (ctx.view && ctx.view.camera) || ctx.camera; if (!cam) return; const q = cam.projectionMatrix.elements[5] / Math.max(0.3, p.obj.getWorldPosition(_p).distanceTo(cam.getWorldPosition(_c))), low = ctx.gfx && ctx.gfx.tier === "low", a = low ? 1.5 : 0.85, b = low ? 0.42 : 0.26, k = l => (d.level <= l ? 0.9 : 1);
    d.lod(q > a * k(0) ? 0 : q > b * k(1) ? 1 : 2);
}
const _c = new THREE.Vector3();
export function tickDoll(p, dt) {
    const d = p.doll; if (!d || !d.look) return; level(p, d); if (d.blank) { d.face(-1, -1); return; } if (p.still) { d.face(0, 8); return; }          // (features/bunker: a face that doesn't move)
    d.t += dt; d.eye -= dt; if (d.eye < -0.16) d.eye = 1.7 + ((d.t * 7.3) % 1) * 3.6;
    const o = p.lastOpts || {}, laugh = o.cheer || o.dance || o.mood === "laugh"; let e = d.eye < 0 ? (d.eye > -0.035 || d.eye < -0.125 ? 1 : 2) : 0, m = o.wave || o.mood === "smile" ? 8 : o.mood === "oops" || o.cuffed ? 7 : 0;
    if (o.facepalm || o.mood === "sleep") e = 2; else if (laugh) { e = 3; m = 6; } if (o.air || o.mood === "wow") { e = 4; m = 3; }
    if (o.talk) { const k = Math.floor(d.t * 8.5); m = SAY[(k * 5 + (k >> 2)) % 12]; } d.face(e, m);
}
// ── a uniform, drawn in today's body's metres, on hers: every ring round her keeps its distance from what is under it, a cap moves to her head, and it all bends with her ──
const TODAY = [[1.36, 0.10, 0.09], [1.30, 0.165, 0.117], [1.25, 0.175, 0.135], [1.20, 0.18, 0.146], [1.10, 0.18, 0.146], [1.0, 0.18, 0.155], [0.90, 0.203, 0.174], [0.80, 0.235, 0.202], [0.60, 0.262, 0.226], [0.45, 0.288, 0.248], [0.1, 0.33, 0.29]], NEWER = [[1.36, 0.10, 0.082], [1.30, 0.172, 0.104], [1.25, 0.190, 0.122], [1.20, 0.186, 0.134], [1.10, 0.166, 0.148], [1.0, 0.155, 0.134], [0.90, 0.182, 0.158], [0.80, 0.206, 0.182], [0.60, 0.236, 0.216], [0.45, 0.264, 0.244], [0.1, 0.32, 0.30]];
const at = (T, y, th) => { let i = 0; while (i < T.length - 2 && y < T[i + 1][0]) i++; const [a, b] = [T[i], T[i + 1]], k = Math.min(1, Math.max(0, (a[0] - y) / (a[0] - b[0]))), rx = a[1] + (b[1] - a[1]) * k, rz = a[2] + (b[2] - a[2]) * k; return 1 / Math.hypot(Math.sin(th) / rx, Math.cos(th) / rz); };
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, HIPS = 0, SPINE = 1, CHEST = 2, NECK = 3, HEAD = 4;
function bodyW(y, x, z) {
    if (y > 1.44) return [[HEAD, 1]]; if (y > 1.36) return [[NECK, 1]]; if (y > 1.13) return [[CHEST, 1]]; if (y > 0.99) { const k = S(0.99, 1.13, y); return [[CHEST, k], [SPINE, 1 - k]]; } if (y > 0.93) return [[SPINE, 1]]; if (y > 0.88) { const k = S(0.85, 0.93, y); return [[SPINE, k], [HIPS, 1 - k]]; }
    const up = 1 - S(0.745, 0.8625, y), low = 1 - S(0.372, 0.505, y), f = S(-0.8, 0.8, z / Math.max(1e-6, Math.hypot(x, z))); return [[HIPS, 1 - up], [15, up * (1 - low) * f], [17, up * (1 - low) * (1 - f)], [16, up * low * f], [18, up * low * (1 - f)]].sort((a, b) => b[1] - a[1]).slice(0, 4);
}
function uniform(look, parts, o) {
    const coat = look.parts.some(([s]) => s === "camel" || s === "wool" || s === "mustard" || s === "trench" || s === "puffer"), id = "job:" + o.acc + (coat ? ":coat" : ""), out = coat ? 0.022 : 0;
    if (!has(id)) {
        const R = parts(), V = [], I = []; let cap = false; const v = new THREE.Vector3();
        for (const [k, l] of Object.entries(R)) for (const g of l) {
            const b = V.length, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, sg = k === "armL" ? 1 : -1;
            for (let i = 0; i < P.count; i++) {
                v.fromBufferAttribute(P, i); let w;
                if (k === "body") { if (v.y > 1.44) { cap = cap || v.y > 1.7; { const face = v.z > 0.1 && v.y < 1.66, brow = v.z > 0.1 && !face && v.y < 1.74; v.set(v.x * 1.06, 1.594 + (v.y - 1.562) * 1.10 - (face ? 0.022 : 0), v.z * 1.09 + (brow ? 0.045 : 0.006)); }          /* (her eyes sit a little lower, her fringe comes further out) */ w = [[HEAD, 1]]; } else { const th = Math.atan2(v.x, v.z), r = Math.hypot(v.x, v.z), q = r > 0.05 ? Math.max(0.02, r - at(TODAY, v.y, th) + at(NEWER, v.y, th) + (v.y < 1.36 ? out : 0)) / r : 1; w = bodyW(v.y, v.x, v.z); v.x *= q; v.z *= q; } }
                else { w = [[(v.y > -0.21 ? 5 : 6) + (k === "armL" ? 0 : 2), 1]]; v.x += sg * 0.221; v.y += 1.30; }
                V.push({ p: v.toArray(), n: [N.getX(i), N.getY(i), N.getZ(i)], c: C ? [C.getX(i), C.getY(i), C.getZ(i)] : [1, 1, 1], w });
            }
            if (g.index) for (let i = 0; i < g.index.count; i++) I.push(b + g.index.getX(i)); else for (let i = 0; i < P.count; i++) I.push(b + i); g.dispose();
        }
        addShape(id, V, I, { cap });
    }
    look.parts.push([id, []]); if (addShape.info[id].cap) { const h = look.parts.find(q => q[0] === HAIRS[look.hair]); if (h && !h[1].includes("topshades")) h[1] = [...h[1], "topshades"]; }
}
