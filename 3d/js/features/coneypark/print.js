// features/coneypark/print.js — 🖼️ the picture at the drop, as a PRINT for her wall: 3 coins at the board (a sink), one read-back
// of the picture the board already shows, a small JPEG in her own save (store "coneypark"). It hangs in decor's picture spot
// (slot "art", "coney_photo", features/decor/props.js asks ctx.coneypark.picture()). The newest print is the one that hangs.
// Another player in her house sees the frame with the drawn coaster: a picture of hers is never sent anywhere.
import { ctx } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";

export const W = 440, H = 280;
const S = store("coneypark", { print: "", n: 0 });
const P = { img: null, of: "" };
const ok = s => typeof s === "string" && s.length < 90000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s);
/** Her print as an image that's ready to draw, or null. */
export function picture() {
    if (!ok(S.print)) return null;
    if (P.of !== S.print) { P.of = S.print; P.img = new Image(); P.img.src = S.print; }
    return P.img.complete && P.img.naturalWidth ? P.img : null;
}
export const printNo = () => S.n | 0;
export const canPrint = () => !!(ctx.decor && ctx.decor.grant);
/** The board's texture → her save → a frame for her wall. → true */
export function makePrint(target, bright = 1.3) {
    if (!target || !canPrint()) return false;
    try {
        const px = new Uint8Array(W * H * 4); ctx.renderer.readRenderTargetPixels(target, 0, 0, W, H, px);
        const lut = new Uint8Array(256); for (let i = 0; i < 256; i++) { const l = Math.min(1, i / 255 * bright); lut[i] = Math.round(255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055)); }
        const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), d = g.createImageData(W, H);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = ((H - 1 - y) * W + x) * 4, b = (y * W + x) * 4; d.data[b] = lut[px[a]]; d.data[b + 1] = lut[px[a + 1]]; d.data[b + 2] = lut[px[a + 2]]; d.data[b + 3] = 255; }
        g.putImageData(d, 0, 0);
        const s = c.toDataURL("image/jpeg", 0.82); if (!ok(s)) return false;
        S.print = s; S.n = (S.n | 0) + 1; saveSoon(); picture();
        ctx.decor.grant("art", "coney_photo");
        return ctx.decor.owns("art", "coney_photo");
    } catch (e) { console.error("[coneypark] print", e); return false; }
}
