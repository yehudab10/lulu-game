// features/artblock — PICTURES THAT STAY SMALL ON THE GRAPHICS CARD. A .webp is small to download and 4 bytes a pixel once it's a
// texture. Here a worker unpacks it, makes its mip levels and packs each 4 × 4 block into the format this device's chip reads
// (ETC2 + EAC on phones, S3TC / DXT5 on computers): 1 byte a pixel, no extra download, nothing on the game's own thread.
// No such format, no worker canvas, or anything goes wrong → the plain texture, as before.   squeeze(source, renderer, opts) → Texture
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
    onmessage = async m => {
        try {
            const { blob, bitmap, kind, half, paint } = m.data, bm = bitmap || await createImageBitmap(blob, { premultiplyAlpha: "none", colorSpaceConversion: "none" }); let w = bm.width >> (half ? 1 : 0), h = bm.height >> (half ? 1 : 0); const cv = new OffscreenCanvas(w, h), g = cv.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(bm, 0, 0, w, h); let d = g.getImageData(0, 0, w, h).data; if (bm.close) bm.close(); const mips = [], mask = [], lin = new Float32Array(256), B = paint ? 8 : 16; for (let i = 0; i < 256; i++) lin[i] = (i / 255) ** 2.2;
            const pack = (d, w, h, flat) => {
                const bw = Math.max(1, w + 3 >> 2), bh = Math.max(1, h + 3 >> 2), o = new Uint8Array(bw * bh * B); let at = 0;
                for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) { for (let y = 0; y < 4; y++) { const yy = Math.min(h - 1, by * 4 + y) * w; for (let x = 0; x < 4; x++) { const s = (yy + Math.min(w - 1, bx * 4 + x)) * 4, t = (y * 4 + x) * 4; if (flat) { px[t] = px[t + 1] = px[t + 2] = clamp(d[s + 3] * 2 - 255); } else { px[t] = d[s]; px[t + 1] = d[s + 1]; px[t + 2] = d[s + 2]; px[t + 3] = d[s + 3]; } } } if (paint) { if (kind === "etc") etc(o, at); else dxtC(o, at); } else if (kind === "etc") { eac(o, at); etc(o, at + 8); } else dxt(o, at); at += B; }
                return { data: o, width: w, height: h };
            }, W0 = w;
            for (;;) {
                mips.push(pack(d, w, h)); if (paint === "mask" && (w < W0 || W0 === 1)) mask.push(pack(d, w, h, true)); if (w === 1 && h === 1) break; const nw = Math.max(1, w >> 1), nh = Math.max(1, h >> 1), n = new Uint8ClampedArray(nw * nh * 4), sx = w > 1 ? 1 : 0, sy = h > 1 ? w : 0;
                for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) { const s = ((y * (h > 1 ? 2 : 1)) * w + x * (w > 1 ? 2 : 1)) * 4, a = s + sx * 4, b = s + sy * 4, c = b + sx * 4, t = (y * nw + x) * 4; for (let k = 0; k < 3; k++) n[t + k] = 255 * ((lin[d[s + k]] + lin[d[a + k]] + lin[d[b + k]] + lin[d[c + k]]) / 4) ** (1 / 2.2); n[t + 3] = (d[s + 3] + d[a + 3] + d[b + 3] + d[c + 3]) / 4; } d = n; w = nw; h = nh;
            }
            postMessage({ mips, mask }, [...mips, ...mask].map(q => q.data.buffer));
        } catch (e) { postMessage({ err: String(e) }); }
    };
}
/* c8 ignore stop */
const FORCE = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("artblocktex");      // (etc | dxt | raw: tests)
export function formatOf(renderer) {
    const X = n => renderer.extensions.has ? renderer.extensions.has(n) : !!renderer.extensions.get(n); if (FORCE === "raw") return null;
    if (FORCE !== "dxt" && X("WEBGL_compressed_texture_etc")) return "etc"; if (FORCE !== "etc" && X("WEBGL_compressed_texture_s3tc") && X("WEBGL_compressed_texture_s3tc_srgb")) return "dxt"; return null;
}
export const SQ = { ms: [], kind: "raw", err: null };
/** src: a URL or a canvas. → a texture (sRGB, not flipped).
 *  paint: "plain" = nothing see-through or tinted in it: colour alone, half a byte a pixel (the shop signs) · "mask" = the same, and its alpha (which only says WHERE the
 *  tint goes) as a second, half-size picture in t.userData.mask, .r = clamp(alpha × 2 − 1): 0.63 byte a pixel instead of 1, the colours to the bit the same (the block's sheet). */
export async function squeeze(src, renderer, { aniso = 1, nearMip = false, half = false, paint = "" } = {}) {
    const kind = formatOf(renderer), t0 = performance.now(), url = typeof src === "string"; const dress = t => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = aniso; t.minFilter = nearMip ? THREE.LinearMipmapNearestFilter : THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; };
    if (kind && typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" && typeof createImageBitmap !== "undefined") {
        let w = null, u = null; try {
            const msg = { kind, half, paint }; if (url) { const r = await fetch(src); if (!r.ok) throw new Error(src + " " + r.status); msg.blob = await r.blob(); } else msg.bitmap = await createImageBitmap(src, { premultiplyAlpha: "none" });
            u = URL.createObjectURL(new Blob([`(${workerCode})()`], { type: "text/javascript" })); w = new Worker(u); const out = await new Promise((ok, no) => { const k = setTimeout(() => no(new Error("squeeze: too slow")), 20000); w.onmessage = e => { clearTimeout(k); e.data.err ? no(new Error(e.data.err)) : ok(e.data); }; w.onerror = e => { clearTimeout(k); no(new Error(e.message || "worker")); }; w.postMessage(msg, msg.bitmap ? [msg.bitmap] : []); });
            const F = paint ? (kind === "etc" ? THREE.RGB_ETC2_Format : THREE.RGB_S3TC_DXT1_Format) : kind === "etc" ? THREE.RGBA_ETC2_EAC_Format : THREE.RGBA_S3TC_DXT5_Format, make = l => { const t = new THREE.CompressedTexture(l, l[0].width, l[0].height, F); t.magFilter = THREE.LinearFilter; return dress(t); }, t = make(out.mips); if (out.mask.length) { const q = make(out.mask); q.colorSpace = THREE.NoColorSpace; t.userData.mask = q; t.addEventListener("dispose", () => q.dispose()); } SQ.kind = kind; SQ.ms.push(Math.round(performance.now() - t0)); return t;
        } catch (e) { SQ.err = String(e); console.warn("[artblock] plain texture:", e); } finally { if (w) w.terminate(); if (u) URL.revokeObjectURL(u); }
    }
    return dress(url ? await new THREE.TextureLoader().loadAsync(src) : new THREE.CanvasTexture(src));
}
