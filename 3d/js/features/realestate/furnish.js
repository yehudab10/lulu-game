// features/realestate/furnish.js — what she placed in a home of hers, put into its rooms: features/decor's catalogue + models, drawn from the saved choice and
// nothing else (no wallet, no shop), so whoever has the rooms and the choices sees the same place: her own house (house.js), a friend's, features/apartments/flat.js on
// Story Mode's own page.  V = { B: rooms(), lx: the living room's middle, bx: the bedroom's, bz: the back wall, wallM: the bedroom's wall, couchX?, mattress?: [mesh], cache: {} }
import { slotById, optOf } from "../decor/data.js";
import { buildOption, wallTex, couchCover, Kit } from "../decor/props.js";

/** A model's named materials, made its own (recoloured per house). */
export function ownMats(R, obj, names) {
    const out = {};
    obj.traverse(o => { if (!o.isMesh || !o.material || !names.includes(o.material.name)) return; if (!out[o.material.name]) { out[o.material.name] = o.material.clone(); R.own(out[o.material.name]); } o.material = out[o.material.name]; });
    return out;
}
/** Show option `opt` (null = nothing) of `slot`. R = { own(x), add(object) }: a Room, a set. */
export function furnish(R, V, slot, opt) {
    const sl = slotById(slot); if (!sl || !V.cache) return;
    if (slot === "couch") {
        const o = opt && optOf(sl, opt), c = (o && o.couch) || null;
        if (!c) { if (V.couch) V.couch.visible = false; if (V.cover) V.cover.visible = false; return; }
        if (!V.couch) { V.couch = V.B.put("Couch", V.couchX != null ? V.couchX : V.lx - 0.6, V.bz + 0.75, 0, 2.2, 0.9); V.couchM = ownMats(R, V.couch, ["Fabric", "Cushion"]); }
        V.couch.visible = true;
        if (V.couchM.Fabric) V.couchM.Fabric.color.set(c.fab || "#7E57C2");
        if (V.couchM.Cushion) V.couchM.Cushion.color.set(c.cush || "#9575CD");
        if (c.cover && !V.cover) { const k = new Kit(); couchCover(k, V.couch.position.x, V.couch.position.z); V.cover = k.build("CouchCover"); R.add(V.cover); }
        if (V.cover) V.cover.visible = !!c.cover;
        return;
    }
    if (slot === "wallpaper") {
        const o = opt && optOf(sl, opt);
        V.wallM.map = o ? wallTex(o.wall) : null; V.wallM.color.set(o ? "#ffffff" : V.wallC || "#FAFAFA"); V.wallM.needsUpdate = true;
        return;
    }
    const cache = V.cache[slot] || (V.cache[slot] = {});
    if (opt && !(opt in cache)) {
        const obj = buildOption("inside", slot, opt);
        if (obj) { obj.position.x = V.bx; R.add(obj); }
        cache[opt] = obj;
    }
    for (const k of Object.keys(cache)) if (cache[k]) cache[k].visible = k === opt;
    if (slot === "bed" && V.mattress) for (const m of V.mattress) m.visible = !opt;
}
