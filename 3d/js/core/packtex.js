// core/packtex.js — A PAINTED SHEET THAT STAYS SMALL ON THE GRAPHICS CARD.
//
// A canvas texture is 4 bytes a pixel there (+ a third for its mip levels): a 2048 × 2048 sheet of signs = 21 MB. Here a
// worker packs each 4 × 4 block of it into 16 bytes the device's own chip reads: 1 byte a pixel, a quarter of the memory.
//   ASTC 4 × 4   every iPhone / iPad since 2014, Android since ~2015, Apple-chip Macs
//   BPTC (BC7)   computers
// Both keep two full 8-bit colours a block and the steps between them, so a letter's edge between any two colours stays an
// edge (the older ETC2 / DXT formats smear or round exactly that: a device with only those keeps the plain sheet).
//
//   packSheet(mat | [mats], renderer) → { state, ready (promise → packed?), use(mat) (one more material shows this sheet), dispose() }
// The material shows its canvas as before until the packed one is ready; then map (+ emissiveMap, when it's the same picture)
// change over and the canvas is let go. Use it only for a sheet NOBODY DRAWS ON AGAIN. No format / no worker / anything goes
// wrong → the plain canvas stays, as before. The canvas is handed over in strips, so no frame carries the whole picture.
// `?packtex=0` plain sheets · `?packtex=astc|bptc` that format or none.   PACK: what happened (tests + 3d/docs/next/ci-smooth.md)
import * as THREE from "three";

/* c8 ignore start — runs inside the worker */
function workerCode() {
    const px = new Uint8Array(64), W = new Float64Array(16), idx = new Uint8Array(16), bestIdx = new Uint8Array(16);
    const A = new Float64Array(4), B = new Float64Array(4), v = new Float64Array(4), mean = new Float64Array(4), cov = new Float64Array(16);
    const E = new Int32Array(8), bestE = new Int32Array(8), pal = new Float64Array(64);
    const clamp = x => (x < 0 ? 0 : x > 255 ? 255 : x);
    const BC7W = [0, 4, 9, 13, 17, 21, 26, 30, 34, 38, 43, 47, 51, 55, 60, 64], W8 = [0, 9, 18, 27, 37, 46, 55, 64], W4 = [0, 21, 43, 64];
    let out = null, at = 0, bit = 0;
    const put = (val, n) => { for (let i = 0; i < n; i++, bit++) if (val >> i & 1) out[at + (bit >> 3)] |= 1 << (bit & 7); };

    /** The two end colours as the format can hold them → E (r g b a, r g b a). */
    function quantise(bptc, opaque) {
        for (let e = 0; e < 2; e++) {
            const C = e ? B : A, o = e * 4;
            if (!bptc) { for (let c = 0; c < 4; c++) E[o + c] = Math.round(clamp(C[c])); continue; }
            let best = 1e9;          // (7 bits a channel + one shared lowest bit)
            for (let p = opaque ? 1 : 0; p < 2; p++) {
                let err = 0; const q = [];
                for (let c = 0; c < 4; c++) { const k = Math.max(0, Math.min(127, Math.round((clamp(C[c]) - p) / 2))) * 2 + p; q.push(k); err += (k - C[c]) ** 2; }
                if (err < best) { best = err; for (let c = 0; c < 4; c++) E[o + c] = q[c]; }
            }
        }
    }
    /** Each pixel's nearest step between E's two colours → idx; returns the squared error. */
    function assign(T) {
        const n = T.length; let err = 0;
        for (let k = 0; k < n; k++) for (let c = 0; c < 4; c++) pal[k * 4 + c] = Math.round(E[c] + (E[4 + c] - E[c]) * T[k] / 64);
        for (let i = 0; i < 16; i++) {
            let q = 1e9, b = 0; const s = i * 4;
            for (let k = 0; k < n; k++) {
                const p = k * 4, r = px[s] - pal[p], g = px[s + 1] - pal[p + 1], bl = px[s + 2] - pal[p + 2], a = px[s + 3] - pal[p + 3], d = r * r + g * g + bl * bl + a * a;
                if (d < q) { q = d; b = k; if (!d) break; }
            }
            idx[i] = b; err += q;
        }
        return err;
    }
    function writeAstc(opaque) {
        // (one part, a weight a pixel; blue contraction is the decoder's sign that the ends are swapped: keep sum0 ≤ sum1)
        const top = opaque ? 7 : 3, swap = bestE[0] + bestE[1] + bestE[2] > bestE[4] + bestE[5] + bestE[6], a = swap ? 4 : 0, b = swap ? 0 : 4;
        put(opaque ? 0x53 : 0x42, 11); put(0, 2); put(opaque ? 8 : 12, 4);
        for (let c = 0; c < (opaque ? 3 : 4); c++) { put(bestE[a + c], 8); put(bestE[b + c], 8); }
        const n = opaque ? 3 : 2;          // (the weights fill the block from its last bit backwards)
        for (let i = 0; i < 16; i++) { const w = swap ? top - bestIdx[i] : bestIdx[i]; for (let k = 0; k < n; k++) if (w >> k & 1) { const p = 127 - (i * n + k); out[at + (p >> 3)] |= 1 << (p & 7); } }
    }
    function writeBptc() {
        // (mode 6; the first pixel's step has no top bit, so it must be in the lower half)
        const swap = bestIdx[0] > 7, a = swap ? 4 : 0, b = swap ? 0 : 4;
        put(64, 7); for (let c = 0; c < 4; c++) { put(bestE[a + c] >> 1, 7); put(bestE[b + c] >> 1, 7); }
        put(bestE[a] & 1, 1); put(bestE[b] & 1, 1);
        for (let i = 0; i < 16; i++) put(swap ? 15 - bestIdx[i] : bestIdx[i], i ? 4 : 3);
    }
    /** px → 16 bytes at `at`; returns the squared error. */
    function block(bptc) {
        let flat = true, minA = 255; for (let i = 0; i < 64; i += 4) { if (px[i] !== px[0] || px[i + 1] !== px[1] || px[i + 2] !== px[2] || px[i + 3] !== px[3]) flat = false; if (px[i + 3] < minA) minA = px[i + 3]; }
        const opaque = minA === 255, T = bptc ? BC7W : opaque ? W8 : W4; bit = 0;
        if (flat) { for (let c = 0; c < 4; c++) A[c] = B[c] = px[c]; quantise(bptc, opaque); const e = assign(T); bestE.set(E); bestIdx.set(idx); bptc ? writeBptc() : writeAstc(opaque); return e; }
        mean.fill(0); cov.fill(0);
        for (let i = 0; i < 64; i++) mean[i & 3] += px[i] / 16;
        for (let i = 0; i < 64; i += 4) for (let a = 0; a < 4; a++) { const x = px[i + a] - mean[a]; for (let b = a; b < 4; b++) cov[a * 4 + b] += x * (px[i + b] - mean[b]); }
        for (let a = 1; a < 4; a++) for (let b = 0; b < a; b++) cov[a * 4 + b] = cov[b * 4 + a];
        let m = 0; for (let c = 1; c < 4; c++) if (cov[c * 5] > cov[m * 5]) m = c; for (let c = 0; c < 4; c++) v[c] = cov[m * 4 + c];
        for (let k = 0; k < 6; k++) { let L = 0; const n = [0, 0, 0, 0]; for (let a = 0; a < 4; a++) { for (let b = 0; b < 4; b++) n[a] += cov[a * 4 + b] * v[b]; L = Math.max(L, Math.abs(n[a])); } if (!L) break; for (let a = 0; a < 4; a++) v[a] = n[a] / L; }
        const L2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2] + v[3] * v[3] || 1; let lo = 1e9, hi = -1e9;
        for (let i = 0; i < 16; i++) { let t = 0; for (let c = 0; c < 4; c++) t += (px[i * 4 + c] - mean[c]) * v[c]; t /= L2; if (t < lo) lo = t; if (t > hi) hi = t; }
        for (let c = 0; c < 4; c++) { A[c] = mean[c] + v[c] * lo; B[c] = mean[c] + v[c] * hi; }
        let best = 1e12;
        for (let pass = 0; pass < 3; pass++) {
            quantise(bptc, opaque); const e = assign(T); if (e < best) { best = e; bestE.set(E); bestIdx.set(idx); } else break; if (e < 48) break;
            // (the best two ends for these steps: least squares)
            let aa = 0, ab = 0, bb = 0; const ax = [0, 0, 0, 0], bx = [0, 0, 0, 0];
            for (let i = 0; i < 16; i++) { const w = T[idx[i]] / 64, u = 1 - w; aa += u * u; ab += u * w; bb += w * w; for (let c = 0; c < 4; c++) { ax[c] += u * px[i * 4 + c]; bx[c] += w * px[i * 4 + c]; } }
            const det = aa * bb - ab * ab; if (Math.abs(det) < 1e-6) break;
            for (let c = 0; c < 4; c++) { A[c] = clamp((ax[c] * bb - bx[c] * ab) / det); B[c] = clamp((bx[c] * aa - ax[c] * ab) / det); }
        }
        bptc ? writeBptc() : writeAstc(opaque); return best;
    }

    const lin = new Float32Array(256), srgb = new Uint8Array(4097);
    for (let i = 0; i < 256; i++) { const x = i / 255; lin[i] = x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }
    // (dark steps are finer than 1/4096 of the light: looked up on a square-root scale)
    for (let i = 0; i <= 4096; i++) { const x = (i / 4096) ** 2; srgb[i] = Math.round(255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055)); }
    const toS = x => srgb[Math.round(Math.sqrt(x) * 4096)];

    let S = null;
    /** h rows of w pixels → blocks in M.data from block row `by`. */
    function encode(d, w, h, M, by) {
        const u32 = new Uint32Array(d.buffer, d.byteOffset, d.byteLength >> 2), P = new Uint32Array(px.buffer), bw = Math.max(1, w + 3 >> 2), bh = Math.max(1, h + 3 >> 2); let err = 0, last = 0, lastAt = -1, lastE = 0; out = M.data;
        for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
            at = ((by + j) * bw + i) * 16; let same = true; const c0 = u32[Math.min(h - 1, j * 4) * w + Math.min(w - 1, i * 4)];
            for (let y = 0; y < 4; y++) { const r = Math.min(h - 1, j * 4 + y) * w; for (let x = 0; x < 4; x++) { const c = u32[r + Math.min(w - 1, i * 4 + x)]; P[y * 4 + x] = c; if (c !== c0) same = false; } }
            if (same && lastAt >= 0 && last === c0) { out.copyWithin(at, lastAt, lastAt + 16); err += lastE; continue; }
            const e = block(S.bptc); err += e; if (same) { last = c0; lastAt = at; lastE = e; }
        }
        return err;
    }
    /** Half the size, averaged in light (what the graphics card does for an sRGB texture). */
    function halve(d, w, h) {
        const nw = Math.max(1, w >> 1), nh = Math.max(1, h >> 1), n = new Uint8ClampedArray(nw * nh * 4), sx = w > 1 ? 4 : 0, sy = h > 1 ? w * 4 : 0, q = new Uint32Array(d.buffer, d.byteOffset, d.byteLength >> 2), o = new Uint32Array(n.buffer);
        for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
            const s = ((h > 1 ? y * 2 : 0) * w + (w > 1 ? x * 2 : 0)) * 4, a = s + sx, b = s + sy, c = b + sx, t = (y * nw + x) * 4;
            if (q[s >> 2] === q[a >> 2] && q[s >> 2] === q[b >> 2] && q[s >> 2] === q[c >> 2]) { o[t >> 2] = q[s >> 2]; continue; }
            for (let k = 0; k < 3; k++) n[t + k] = toS((lin[d[s + k]] + lin[d[a + k]] + lin[d[b + k]] + lin[d[c + k]]) / 4);
            n[t + 3] = (d[s + 3] + d[a + 3] + d[b + 3] + d[c + 3] + 2) >> 2;
        }
        return n;
    }
    onmessage = m => {
        try {
            const D = m.data;
            if (D.start) {
                S = { bptc: D.kind === "bptc", w: D.w, h: D.h, row: 0, mips: [], err: 0, ms: 0, half: new Uint8ClampedArray((D.w >> 1) * (D.h >> 1) * 4) };
                for (let w = D.w, h = D.h; ; w = Math.max(1, w >> 1), h = Math.max(1, h >> 1)) { S.mips.push({ data: new Uint8Array(Math.max(1, w + 3 >> 2) * Math.max(1, h + 3 >> 2) * 16), width: w, height: h }); if (w === 1 && h === 1) break; }
                S.cv = new OffscreenCanvas(D.w, D.strip); S.g = S.cv.getContext("2d", { willReadFrequently: true }); return;
            }
            // (strips come from the canvas's LAST row up, each drawn upside down: a packed texture can't be flipped on its way in)
            const t0 = performance.now(), h = D.bm.height; S.g.setTransform(1, 0, 0, 1, 0, 0); S.g.clearRect(0, 0, S.w, h); S.g.setTransform(1, 0, 0, -1, 0, h); S.g.drawImage(D.bm, 0, 0); D.bm.close();
            const d = S.g.getImageData(0, 0, S.w, h).data;
            S.err += encode(d, S.w, h, S.mips[0], S.row >> 2); S.half.set(halve(d, S.w, h), (S.row >> 1) * (S.w >> 1) * 4); S.row += h;
            if (S.row >= S.h) { let p = S.half; for (let k = 1; k < S.mips.length; k++) { const M = S.mips[k]; encode(p, M.width, M.height, M, 0); if (k + 1 < S.mips.length) p = halve(p, M.width, M.height); } }
            S.ms += performance.now() - t0;
            if (S.row >= S.h) postMessage({ mips: S.mips, rms: Math.sqrt(S.err / (S.w * S.h * 4)), ms: Math.round(S.ms) }, S.mips.map(q => q.data.buffer)); else postMessage({ next: 1 });
        } catch (e) { postMessage({ err: String(e && e.stack || e) }); }
    };
}
/* c8 ignore stop */

const KNOB = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("packtex");
const STRIP = 256;
/** What the packer did this page: how many sheets, the last one's worker ms, its error (rms, 0–255) and the longest moment on the game's thread. */
export const PACK = { done: 0, kind: null, ms: 0, rms: 0, mainMs: 0, err: null };

/** "astc" | "bptc" | null (this device gets the plain sheet). */
export function packFormat(renderer) {
    if (KNOB === "0" || !renderer || typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined" || typeof createImageBitmap === "undefined") return null;
    const X = n => renderer.extensions.has(n);
    if (KNOB !== "bptc" && X("WEBGL_compressed_texture_astc")) return "astc";
    if (KNOB !== "astc" && X("EXT_texture_compression_bptc")) return "bptc";
    return null;
}

/** One sheet changes over a frame, never two. */
const line = [];
function turn(fn) { line.push(fn); if (line.length === 1) requestAnimationFrame(next); }
function next() { const fn = line[0]; try { fn(); } finally { line.shift(); if (line.length) requestAnimationFrame(next); } }

export function packSheet(mat, renderer, opts = {}) {          // (opts.kind: that format — tests)
    const mats = [].concat(mat), old = mats[0].map, canvas = old && old.image, kind = opts.kind || packFormat(renderer), H = { state: "plain", ready: null, map: old, use: m => { mats.push(m); show(m); return m; }, dispose: null };
    const show = m => { if (m.emissiveMap && m.emissiveMap === m.map) m.emissiveMap = H.map; m.map = H.map; };
    let w = null, url = null, dead = false;
    const stop = () => { if (w) w.terminate(); if (url) URL.revokeObjectURL(url); w = url = null; };
    H.dispose = () => { dead = true; stop(); H.map.dispose(); if (H.finish) H.finish(false); };          // (whichever picture it is by then goes with it)
    if (!kind || !canvas || !canvas.getContext || (canvas.width & 3) || (canvas.height & 3) || canvas.width < 4 || canvas.height < 4) { H.ready = Promise.resolve(false); return H; }
    H.state = "packing";
    H.ready = new Promise(res => {
        H.finish = res;
        const fail = e => { stop(); if (!dead) { H.state = "plain"; PACK.err = String(e && e.message || e); console.warn("[packtex] plain sheet:", PACK.err); } res(false); };
        let y = canvas.height;
        const send = async () => {
            const h = Math.min(STRIP, y); y -= h;
            const t0 = performance.now(), p = createImageBitmap(canvas, 0, y, canvas.width, h, { premultiplyAlpha: "default" }); PACK.mainMs = Math.max(PACK.mainMs, performance.now() - t0);
            const bm = await p; if (dead) { bm.close(); return; } w.postMessage({ bm }, [bm]);
        };
        try {
            url = URL.createObjectURL(new Blob([`(${workerCode})()`], { type: "text/javascript" })); w = new Worker(url);
            w.onerror = e => fail(e.message || "worker");
            w.onmessage = e => {
                const D = e.data; if (dead) return; if (D.err) return fail(D.err); if (D.next) return void send().catch(fail);
                stop();
                const t = new THREE.CompressedTexture(D.mips, canvas.width, canvas.height, kind === "astc" ? THREE.RGBA_ASTC_4x4_Format : THREE.RGBA_BPTC_Format);
                t.colorSpace = old.colorSpace; t.anisotropy = old.anisotropy; t.wrapS = old.wrapS; t.wrapT = old.wrapT; t.magFilter = old.magFilter; t.minFilter = old.minFilter; t.name = old.name || "sheet"; t.needsUpdate = true;
                turn(() => {
                if (dead) return;
                H.map = t; for (const m of mats) show(m); if (renderer.initTexture) renderer.initTexture(t);          // (sent now, between two pictures)
                old.dispose(); canvas.width = canvas.height = 1;          // (its 16 MB of memory go now, not when the browser gets to it)
                H.state = "packed"; PACK.done++; PACK.kind = kind; PACK.ms = D.ms; PACK.rms = D.rms; res(true);
                });
            };
            w.postMessage({ start: 1, kind, w: canvas.width, h: canvas.height, strip: STRIP }); send().catch(fail);
        } catch (e) { fail(e); }
    });
    return H;
}
