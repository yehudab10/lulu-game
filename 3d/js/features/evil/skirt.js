// features/evil/skirt.js — 👗 a woman who sits down keeps her skirt over her knees: the people's sit lifts the legs and leaves the skirt hanging, so on a chair they came out beside it and on a low
// pillow through it. A lap in the skirt's own color, moving with her. low: on a pillow on the floor (it spreads) · else on a chair (over the knees, down to the shins).
import { readableSkirt } from "../../core/people.js";
import { Kit } from "../decor/props.js";

/** v: { key, colors, name } · person: the Person → the lap (its geometry is the caller's to free), or null for somebody in trousers. */
export function lap(person, v, low = false) {
    if (v.key !== "npcWoman") return null;
    const c = (readableSkirt(v.key, v.colors, v.name) || v.colors).Bottom, k = new Kit();
    if (low) { k.ball(1, c, 0, 0.32, 0.19, { sx: 0.36, sy: 0.25, sz: 0.45 }, 22); k.cyl(0.33, 0.47, 0.3, c, 0, 0.25, 0.22, { sz: 1.24 }, 26); }
    else { k.ball(1, c, 0, 0.5, 0.24, { sx: 0.3, sy: 0.12, sz: 0.31 }, 22); k.cyl(0.295, 0.325, 0.42, c, 0, 0.3, 0.27, { sz: 0.95 }, 24); }
    const o = k.build("Lap"); person.obj.add(o); return o;
}
