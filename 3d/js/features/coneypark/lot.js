// features/coneypark/lot.js — 🚧 the empty plot: a fenced lot that has been about to become something since 1974. makeLot(words):
// Mr. Fink's other ones (features/works) are the same with another sign.
import { Kit } from "../decor/props.js";
import * as K from "./kit.js";
import { LOT } from "./data.js";

export function makeLot(T = LOT) {
    const S = { group: null, sign: null };
    function build(group) {
        S.group = group; const k = new Kit(), W = 13, Z = 13;
        // a low picket fence along the front, a gap nobody uses with a chain, two benches facing the sea, a barrel, a small tree in a tub
        for (let i = 0; i <= 52; i++) { const x = -W + i * 0.5; if (Math.abs(x - 8) < 1.2) continue; k.box(0.16, 0.9 + (i % 3) * 0.05, 0.05, i % 7 === 3 ? "#F5C542" : "#FFF3DC", x, 0.5, Z); }
        k.box(19.8, 0.07, 0.04, "#C9A27A", -3.1, 0.35, Z - 0.05); k.box(19.8, 0.07, 0.04, "#C9A27A", -3.1, 0.75, Z - 0.05); k.box(3.8, 0.07, 0.04, "#C9A27A", 11.1, 0.35, Z - 0.05); k.box(3.8, 0.07, 0.04, "#C9A27A", 11.1, 0.75, Z - 0.05); k.box(2.4, 0.05, 0.05, "#90A4AE", 8, 0.62, Z, { rz: 0.05 });
        for (const x of [-9, 3.5]) { k.box(2.2, 0.09, 0.5, "#2E7D6B", x, 0.5, Z + 1.6); k.box(2.2, 0.5, 0.07, "#2E7D6B", x, 0.86, Z + 1.36, { rx: -0.12 }); for (const s of [-0.9, 0.9]) k.box(0.09, 0.5, 0.45, "#37474F", x + s, 0.25, Z + 1.6); }
        k.cyl(0.42, 0.36, 0.7, "#8D6E63", 11.8, 0.35, Z - 1.4, {}, 12); k.cyl(0.07, 0.09, 1.5, "#6D4C41", 11.8, 1.3, Z - 1.4, {}, 6); k.ball(0.75, "#4E8B57", 11.8, 2.5, Z - 1.4, { sy: 0.9 }, 9); k.ball(0.5, "#5FA069", 12.2, 2.9, Z - 1.2, {}, 8);
        for (let i = 0; i < 3; i++) k.box(3.4, 0.16, 0.3, ["#EFE0C0", "#DEC898", "#E7D4AE"][i], -8 + i * 0.2, 0.1 + i * 0.17, 4 + i * 0.1, { ry: 0.2 + i * 0.06 });
        for (const x of [-4.1, 3.1]) k.box(0.2, 4.4, 0.2, "#5D4037", x - 0.5, 2.2, Z - 2.1); k.box(8.3, 2.7, 0.12, "#5D4037", -1, 3.3, Z - 2.0);
        S.all = k.build("lot"); group.add(S.all);
        S.sign = K.sign(8, 2.4, 768, (g, w, h) => {
            g.fillStyle = "#FFF3DC"; g.fillRect(0, 0, w, h); g.strokeStyle = "#D63A34"; g.lineWidth = 9; g.strokeRect(10, 10, w - 20, h - 20);
            K.words(g, T.name, w / 2, h * 0.3, 60, "#D63A34", { w: w - 70 }); K.words(g, T.tag, w / 2, h * 0.58, 34, "#2B1B2E", { w: w - 80 }); K.words(g, T.small, w / 2, h * 0.81, 24, "#7A5A3A", { w: w - 90 });
        });
        S.sign.position.set(-1, 3.3, Z - 1.92); group.add(S.sign);
    }
    /** Out of the way while Mr. Fink unrolls a plan (features/works). */
    function hide(on) { for (const o of [S.all, S.sign]) if (o) o.visible = !on; }
    function update() { if (S.sign) S.sign.material.emissiveIntensity = K.isNight() ? 0.6 : 0.12; }
    function dispose() { S.group = S.sign = S.all = null; }
    return { build, hide, update, dispose };
}
const one = makeLot();
export const build = one.build, hide = one.hide, update = one.update, dispose = one.dispose;
export const solids = [...Array(14)].map((_, i) => [-13 + i * 2, 12.4, 1.05]);
export const actions = [];
