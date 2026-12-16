// features/shops/carpic.js — a car's picture for a buy card (lookpass4): her car model in that paint (+ its marque's body
// kit), nobody at the wheel, drawn ONCE (core/thumbs.js) — the lot's tiles, the garage at home, the dealers' cards.
// Three-quarter view from the front, a touch above.
import { models, cloneWithColors, findNodes } from "../../models.js";
import { SKINS, KITS } from "../../car.js";

const anchorsOf = obj => { const a = {}; obj.traverse(o => { if (o.name && o.name.startsWith("Anchor_")) a[o.name.slice(7).replace(/\d+$/, "")] = o; }); return a; };
/** The car `k` as a fresh model (its paint, its kit, the driver hidden); `dress(model)` changes it further. */
export function carObj(k, dress = null) {
    const sk = SKINS[k];
    if (!sk || !models.lulu) return null;
    const o = cloneWithColors(models.lulu, { Body: sk.body, BodyLight: sk.light, BodyDark: sk.dark });
    for (const n of findNodes(o, "Driver")) n.visible = false;
    for (const n of findNodes(o, "Hair_")) n.visible = false;
    if (sk.kit && KITS[sk.kit]) { try { KITS[sk.kit](o, anchorsOf(o), sk); } catch (e) { /* (a kit that needs the road: the bare car) */ } }
    if (dress) dress(o);
    return o;
}
export const CAR_SHOT = { px: 256, yaw: 0.78, elev: 0.3, fit: 0.86 };
/** A buy-card tile's `pic` for car `k` (null before the models load). key: what makes this picture different. */
export function carPic(k, { key = "", dress = null, opts = null } = {}) {
    if (!SKINS[k] || !models.lulu) return null;
    return { key: "car:" + k + (key ? ":" + key : ""), build: () => carObj(k, dress), opts: opts || CAR_SHOT };
}
