// PICTURES THAT STAY SMALL ON THE CARD: 1 byte a pixel instead of 4, no decoder to download. A worker joins colour + "how open" (two small .webp), makes the smaller
// sizes and packs every 4 × 4 block for this chip: ETC2 (every iPhone and Android since 2014) or DXT5 (computers). The block packers are the game's own (artblock/squeeze.js);
// they are copied, not imported, because the story loads nothing from outside its folder. No format, no worker → the plain picture.
import { need } from "../net.js";
import * as THREE from "three";
/* c8 ignore start — runs inside the worker */
function workerCode() {
    const clamp = v => (v < 0 ? 0 : v > 255 ? 255 : v), T1 = [[2, 8], [5, 17], [9, 29], [13, 42], [18, 60], [24, 80], [33, 106], [47, 183]];
    const EA = [[-3, -6, -9, -15, 2, 5, 8, 14], [-3, -7, -10, -13, 2, 6, 9, 12], [-2, -5, -8, -13, 1, 4, 7, 12], [-2, -4, -6, -13, 1, 3, 5, 12], [-3, -6, -8, -12, 2, 5, 7, 11], [-3, -7, -9, -11, 2, 6, 8, 10], [-4, -7, -8, -11, 3, 6, 7, 10], [-3, -5, -8, -11, 2, 4, 7, 10], [-2, -6, -8, -10, 1, 5, 7, 9], [-2, -5, -8, -10, 1, 4, 7, 9], [-2, -4, -8, -10, 1, 3, 7, 9], [-2, -5, -7, -10, 1, 4, 6, 9], [-3, -4, -7, -10, 2, 3, 6, 9], [-1, -2, -3, -10, 0, 1, 2, 9], [-4, -6, -8, -9, 3, 5, 7, 8], [-3, -5, -7, -9, 2, 4, 6, 8]];
    const px = new Uint8Array(64), half = [[], []];      // half[flip][s] = the pixels of each half
    for (const f of [0, 1]) for (const s of [0, 1]) { const l = []; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((f ? y >> 1 : x >> 1) === s) l.push(y * 4 + x); half[f][s] = l; }
    const r = { e: 0, t: 0, s: new Uint8Array(8) }, r2 = { e: 0, t: 0, s: new Uint8Array(8) }, cand = new Uint8Array(8);
    function fit(l, R, G, B, out) {          // the best of the eight brightness tables for one half round one colour
        out.e = 1e9; for (let t = 0; t < 8; t++) { const a = T1[t][0], b = T1[t][1]; let e = 0; for (let i = 0; i < 8 && e < out.e; i++) { const p = l[i] * 4, dr = px[p] - R, dg = px[p + 1] - G, db = px[p + 2] - B, d = (dr * 2 + dg * 4 + db) / 7; let k = d >= 0 ? (d > (a + b) / 2 ? 1 : 0) : (-d > (a + b) / 2 ? 3 : 2); const m = k === 0 ? a : k === 1 ? b : k === 2 ? -a : -b; const er = px[p] - clamp(R + m), eg = px[p + 1] - clamp(G + m), eb = px[p + 2] - clamp(B + m); e += er * er * 2 + eg * eg * 4 + eb * eb; cand[i] = k; } if (e < out.e) { out.e = e; out.t = t; out.s.set(cand); } }
    }
    function etc(o, at) {
        let best = 1e9; const w = new Uint8Array(8);
        for (const f of [0, 1]) {
            const A = [0, 0, 0, 0, 0, 0]; for (const s of [0, 1]) for (const i of half[f][s]) { A[s * 3] += px[i * 4]; A[s * 3 + 1] += px[i * 4 + 1]; A[s * 3 + 2] += px[i * 4 + 2]; } for (let i = 0; i < 6; i++) A[i] /= 8;
            const q5 = A.map(v => Math.round(v * 31 / 255)), d = [q5[3] - q5[0], q5[4] - q5[1], q5[5] - q5[2]], diff = d.every(v => v >= -4 && v <= 3); const q = diff ? q5 : A.map(v => Math.round(v * 15 / 255)), x = diff ? q.map(v => (v << 3) | (v >> 2)) : q.map(v => v * 17);
            fit(half[f][0], x[0], x[1], x[2], r); if (r.e >= best) continue; fit(half[f][1], x[3], x[4], x[5], r2); if (r.e + r2.e >= best) continue; best = r.e + r2.e;
            if (diff) for (let i = 0; i < 3; i++) w[i] = (q[i] << 3) | (d[i] & 7); else for (let i = 0; i < 3; i++) w[i] = (q[i] << 4) | q[i + 3];
            w[3] = (r.t << 5) | (r2.t << 2) | (diff ? 2 : 0) | f; let hi = 0, lo = 0; for (const [s, R] of [[0, r], [1, r2]]) half[f][s].forEach((i, k) => { const b = (i & 3) * 4 + (i >> 2), v = R.s[k]; lo |= (v & 1) << b; hi |= (v >> 1) << b; }); w[4] = hi >> 8; w[5] = hi & 255; w[6] = lo >> 8; w[7] = lo & 255;
        }
        o.set(w, at);
    }
    function eac(o, at) {
        let a = 255, b = 0; for (let i = 3; i < 64; i += 4) { const v = px[i]; if (v < a) a = v; if (v > b) b = v; } let bt = 13, bm = 1, bb = a, be = 1e9; const span = b - a;
        if (span) for (let t = 0; t < 16; t++) { const T = EA[t], lo = T[3], hi = T[7]; const m = Math.max(1, Math.min(15, Math.round(span / (hi - lo)))); for (const mm of m < 15 ? [m, m + 1] : [m]) { const base = Math.max(0, Math.min(255, Math.round((a - lo * mm + b - hi * mm) / 2))); let e = 0; for (let i = 3; i < 64 && e < be; i += 4) { let q = 1e9; for (let k = 0; k < 8; k++) { const d = px[i] - clamp(base + T[k] * mm); if (d * d < q) q = d * d; } e += q; } if (e < be) { be = e; bt = t; bm = mm; bb = base; } } if (be === 0) break; }
        o[at] = bb; o[at + 1] = (bm << 4) | bt; const T = EA[bt]; let acc = 0, n = 0, j = at + 2; for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { const v = px[(y * 4 + x) * 4 + 3]; let k = 4, q = 1e9; for (let c = 0; c < 8; c++) { const d = Math.abs(v - clamp(bb + T[c] * bm)); if (d < q) { q = d; k = c; } } acc = (acc << 3) | k; n += 3; while (n >= 8) { o[j++] = (acc >> (n - 8)) & 255; n -= 8; } acc &= (1 << n) - 1; }
    }
    function dxt(o, at) { dxtA(o, at); dxtC(o, at + 8); }
    function dxtA(o, at) {
        let a = 255, b = 0; for (let i = 3; i < 64; i += 4) { const v = px[i]; if (v < a) a = v; if (v > b) b = v; } o[at] = b; o[at + 1] = a; let bits = 0, n = 0, j = at + 2; for (let i = 3; i < 64; i += 4) { let k = b > a ? Math.round((b - px[i]) * 7 / (b - a)) : 0; k = k === 0 ? 0 : k === 7 ? 1 : k + 1; bits |= k << n; n += 3; while (n >= 8) { o[j++] = bits & 255; bits >>= 8; n -= 8; } }
    }
    function dxtC(o, at) {
        // colour: the ends of the block's main axis
        let mr = 0, mg = 0, mb = 0; for (let i = 0; i < 64; i += 4) { mr += px[i]; mg += px[i + 1]; mb += px[i + 2]; } mr /= 16; mg /= 16; mb /= 16; let xx = 0, xy = 0, xz = 0, yy = 0, yz = 0, zz = 0; for (let i = 0; i < 64; i += 4) { const x = px[i] - mr, y = px[i + 1] - mg, z = px[i + 2] - mb; xx += x * x; xy += x * y; xz += x * z; yy += y * y; yz += y * z; zz += z * z; }
        let vx = 1, vy = 1, vz = 1; for (let k = 0; k < 4; k++) { const x = vx * xx + vy * xy + vz * xz, y = vx * xy + vy * yy + vz * yz, z = vx * xz + vy * yz + vz * zz, L = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) || 1; vx = x / L; vy = y / L; vz = z / L; } const L2 = vx * vx + vy * vy + vz * vz || 1; let lo = 1e9, hi = -1e9; for (let i = 0; i < 64; i += 4) { const t = ((px[i] - mr) * vx + (px[i + 1] - mg) * vy + (px[i + 2] - mb) * vz) / L2; if (t < lo) lo = t; if (t > hi) hi = t; } const ins = (hi - lo) / 20; lo += ins; hi -= ins;
        const p565 = t => (Math.round(clamp(mr + vx * t) * 31 / 255) << 11) | (Math.round(clamp(mg + vy * t) * 63 / 255) << 5) | Math.round(clamp(mb + vz * t) * 31 / 255); let c0 = p565(hi), c1 = p565(lo); if (c0 < c1) { const t = c0; c0 = c1; c1 = t; } const un = c => [(c >> 11) * 255 / 31, ((c >> 5) & 63) * 255 / 63, (c & 31) * 255 / 31], A = un(c0), B = un(c1), P = [A, B, A.map((v, i) => (2 * v + B[i]) / 3), A.map((v, i) => (v + 2 * B[i]) / 3)];
        o[at] = c0 & 255; o[at + 1] = c0 >> 8; o[at + 2] = c1 & 255; o[at + 3] = c1 >> 8; for (let y = 0; y < 4; y++) { let w = 0; for (let x = 0; x < 4; x++) { const i = (y * 4 + x) * 4; let k = 0, q = 1e9; for (let c = 0; c < 4; c++) { const r3 = px[i] - P[c][0], g = px[i + 1] - P[c][1], b3 = px[i + 2] - P[c][2], e = r3 * r3 * 2 + g * g * 4 + b3 * b3; if (e < q) { q = e; k = c; } } w |= k << (x * 2); } o[at + 4 + y] = w; }
    }
    const get = async b => createImageBitmap(b, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
    onmessage = async m => {
        try {
            const { a, b, kind, size, layers } = m.data, A = await get(a), B = await get(b), W = Math.max(4, Math.round(A.width * size)), H = Math.round(A.height * W / A.width), cv = new OffscreenCanvas(W, H), x = cv.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(A, 0, 0, W, H); const D = x.getImageData(0, 0, W, H).data; x.drawImage(B, 0, 0, W, H); const q = x.getImageData(0, 0, W, H).data; for (let i = 3; i < D.length; i += 4) D[i] = q[i - 3]; A.close(); B.close(); if (!kind) { postMessage({ raw: D, w: W, h: H }, [D.buffer]); return; }
            const pack = (d, w, h) => { const bw = Math.max(1, w + 3 >> 2), bh = Math.max(1, h + 3 >> 2), o = new Uint8Array(bw * bh * 16); let at = 0; for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) { for (let y = 0; y < 4; y++) { const yy = Math.min(h - 1, by * 4 + y) * w; for (let x = 0; x < 4; x++) { const s = (yy + Math.min(w - 1, bx * 4 + x)) * 4, t = (y * 4 + x) * 4; px[t] = d[s]; px[t + 1] = d[s + 1]; px[t + 2] = d[s + 2]; px[t + 3] = d[s + 3]; } } if (kind === "etc") { eac(o, at); etc(o, at + 8); } else dxt(o, at); at += 16; } return o; };
            const h0 = H / layers, mips = []; for (let L = 0; L < layers; L++) { let d = D.subarray(L * h0 * W * 4, (L + 1) * h0 * W * 4), w = W, h = h0, k = 0; for (;;) { const o = pack(d, w, h); if (!mips[k]) mips[k] = { data: new Uint8Array(o.length * layers), width: w, height: h }; mips[k].data.set(o, o.length * L); k++; if (w === 1 && h === 1) break; const nw = Math.max(1, w >> 1), nh = Math.max(1, h >> 1), n = new Uint8ClampedArray(nw * nh * 4), sx = w > 1 ? 1 : 0, sy = h > 1 ? w : 0; for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) { const s = ((y * (h > 1 ? 2 : 1)) * w + x * (w > 1 ? 2 : 1)) * 4, t = (y * nw + x) * 4; for (let c = 0; c < 4; c++) n[t + c] = (d[s + c] + d[s + sx * 4 + c] + d[s + sy * 4 + c] + d[s + sy * 4 + sx * 4 + c] + 2) / 4; } d = n; w = nw; h = nh; } }
            postMessage({ mips }, mips.map(q => q.data.buffer));
        } catch (e) { postMessage({ err: String(e) }); }
    };
}
/* c8 ignore stop */
export const PACK = { kind: null, ms: [], kept: 0, bytes: 0, err: null };
export function setPack(renderer, on = true) { const X = n => renderer.extensions.has(n), f = new URLSearchParams(location.search).get("pack"); PACK.kind = !on || f === "raw" ? null : f !== "dxt" && X("WEBGL_compressed_texture_etc") ? "etc" : X("WEBGL_compressed_texture_s3tc") ? "dxt" : null; return PACK.kind; }
let url = null;
function ask(msg) { if (!url) url = URL.createObjectURL(new Blob([`(${workerCode})()`], { type: "text/javascript" })); return new Promise((ok, no) => { const w = new Worker(url), k = setTimeout(() => { w.terminate(); no(new Error("too slow")); }, 40000); w.onmessage = e => { clearTimeout(k); w.terminate(); e.data.err ? no(new Error(e.data.err)) : ok(e.data); }; w.onerror = e => { clearTimeout(k); w.terminate(); no(new Error(e.message || "worker")); }; w.postMessage(msg); }); }
/* What was packed once stays packed: the browser's own store, one entry a picture, named by its size, the format and the file's own length, so a new picture is packed anew. */
const STORE = "lulu-story-packed-1", shelf = async () => { try { return typeof caches === "undefined" ? null : await caches.open(STORE); } catch { return null; } };
const head = (kind, m) => new TextEncoder().encode(JSON.stringify([kind, m.map(q => [q.width, q.height, q.data.length])]).padEnd(1024, " "));
async function kept(key) { try { const c = await shelf(), r = c && await c.match(key); if (!r) return null; const b = await r.arrayBuffer(), [kind, L] = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 0, 1024))); let o = 1024; return { kind, mips: L.map(([width, height, n]) => { const d = new Uint8Array(b, o, n); o += n; return { width, height, data: d }; }) }; } catch { return null; } }
async function keep(key, kind, mips) { try { const c = await shelf(); if (c) await c.put(key, new Response(new Blob([head(kind, mips), ...mips.map(m => m.data)]))); } catch { /* full or forbidden: it's packed again next time */ } }
const busy = new Map(); let queue = Promise.resolve();
/** the packed picture's levels: from the store, or packed now (one after the other, so the page keeps its other cores) */
function packed(base, size, layers, a, b, kind) {
    const key = new URL(base, location.href).href + `?${kind}-${size}-${layers}-${a.size}-${b.size}`; if (busy.has(key)) return busy.get(key); const p = (async () => { const k = await kept(key); if (k && k.kind === kind) { PACK.kept++; return k.mips; } const t0 = performance.now(), r = await (queue = queue.catch(() => 0).then(() => ask({ a, b, kind, size, layers }))); PACK.ms.push(Math.round(performance.now() - t0)); const copy = r.mips.map(m => ({ ...m, data: m.data.slice() })); keep(key, kind, copy); return r.mips; })(); busy.set(key, p); p.finally(() => busy.delete(key)); return p;
}
const blob = async u => (await need(u)).blob(), pair = base => Promise.all([blob(base + ".webp"), blob(base + "a.webp")]);
/** done ahead of time, while she's busy somewhere else: nothing goes to the card, the result waits in the store */
export async function prepare(bases, { size = 1, layers = 1 } = {}) { if (!PACK.kind) return; for (const u of bases) { const [a, b] = await pair(u); await packed(u, size, layers, a, b, PACK.kind).catch(() => 0); } }
/* WHAT CAN COME A MOMENT LATER: how a fold or a wall is rough isn't needed to stand in the doorway. A picture asked for with late: true is a smooth one of a single point at first, and is only fetched when somebody says so (release) */
let open; const door = new Promise(r => open = r);
/** the first picture of the story stands: now the rest may come */
export const release = () => open();
/** something that can wait until then */
export const later = fn => (LATE.on ? door.then(fn) : fn());
/** on: this look lets its rough pictures come late (makeLook({ late: true })) */
export const LATE = { on: false };
/** whoever shows a picture gets each better one that comes for it: set(new) */
export function follow(t, gone, set) { if (t.userData.better) t.userData.better.then(b => { if (!b) return; if (gone()) return b.dispose(); set(b); t.dispose(); follow(b, gone, set); }); }
export const smooth = (layers, repeat) => { const d = new Uint8Array(4 * layers); for (let i = 0; i < layers; i++) d.set([128, 128, layers > 1 ? 255 : 128, 96], i * 4);         /* a wall: straight out of it · a person: nothing, and person.js takes the body's own shape */ const t = layers > 1 ? new THREE.DataArrayTexture(d, 1, 1, layers) : new THREE.DataTexture(d, 1, 1, THREE.RGBAFormat); if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; };
/** base + ".webp" (colour) and base + "a.webp" (the fourth number) → one texture. layers > 1: a book of square pages, one under the other.
 *  Nobody waits for the packing: if it isn't in the store yet, a plain picture of a quarter the size stands in and the packed one takes its place when it's ready (t.userData.better = a promise of it). */
export async function picture(base, { size = 1, layers = 1, repeat = false, plain = false, late = false } = {}) {
    if (late && LATE.on && !plain) { const t = smooth(layers, repeat); let gone = false; t.addEventListener("dispose", () => gone = true); t.userData.better = door.then(() => gone ? null : picture(base, { size, layers, repeat })).catch(() => null); return t; }
    const [a, b] = await pair(base), dress = t => { t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; PACK.bytes += t.userData.bytes; t.addEventListener("dispose", () => PACK.bytes -= t.userData.bytes); return t; };
    const flat = async s => { const r = await ask({ a, b, kind: null, size: s, layers }), d = new Uint8Array(r.raw.buffer), t = layers > 1 ? new THREE.DataArrayTexture(d, r.w, r.h / layers, layers) : new THREE.DataTexture(d, r.w, r.h, THREE.RGBAFormat); t.generateMipmaps = true; t.userData.bytes = d.length * 4 / 3; return dress(t); }, tight = (m, kind) => { const F = kind === "etc" ? THREE.RGBA_ETC2_EAC_Format : THREE.RGBA_S3TC_DXT5_Format, t = layers > 1 ? new THREE.CompressedArrayTexture(m, m[0].width, m[0].height, layers, F) : new THREE.CompressedTexture(m, m[0].width, m[0].height, F); t.userData.bytes = m.reduce((s, q) => s + q.data.length, 0); return dress(t); };
    const kind = PACK.kind; if (!kind || plain) return flat(size); const key = new URL(base, location.href).href + `?${kind}-${size}-${layers}-${a.size}-${b.size}`, k = await kept(key); if (k) { PACK.kept++; return tight(k.mips, kind); }
    const t = await flat(size / 2); let gone = false; t.addEventListener("dispose", () => gone = true); /* (whoever left before it was packed gets no picture sent after them: nobody would throw it away) */ t.userData.better = packed(base, size, layers, a, b, kind).then(m => gone ? null : tight(m, kind)).catch(e => { PACK.err = String(e); return null; }); return t;
}
