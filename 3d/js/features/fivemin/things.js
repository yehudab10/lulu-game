// features/fivemin/things.js — WHAT STANDS IN HER APARTMENT, THE SAME IN BOTH WORLDS. Read here from the regular save as it's on disk (never written) and from the ledger (door.js), if the regular game hasn't
// been told yet; written into the ledger only. The regular game puts it into her save the next time it's looked at.
//     things()              { id, got: [names], at: { name: [cm, cm, degrees …] }, moved, decor: { slot: option }, owned: { slot: [options] }, has: { play, gold } } | null: she has no apartment at all
//     brought(names)        these are hers now, for good (the hook)
//     put({ at, moved, decor })      everything that stands somewhere, all of it, every time something has been put down · decor: what she has taken out of a box
// Names and numbers: features/apartments/stuff.js. In the rooms' own meters, whichever side one looks from.
import { ctx } from "../../core/ctx.js";
import { ledger, write, thingsDue, parse as read, HERS } from "./door.js";
import { ORDER, CHOSEN, placesOf } from "../apartments/stuff.js";
import { SLOTS } from "../decor/data.js";
import { hers } from "./flat.js";
const obj = o => (o && typeof o === "object" && !Array.isArray(o) ? o : {}), disk = k => { try { return read(localStorage.getItem(k)); } catch (e) { return null; } }, regular = () => obj(obj(disk("lulu3dSave")).f);
const mine = t => (t && t.who === ctx.player.id() ? t : null);

export function things() {
    const h = hers(); if (!h) return null; const id = h.id, f = regular(), R = obj(f.realestate), X = obj(R.stuff), t = mine(thingsDue(ledger(), disk(HERS))), here = t && t.id === id ? t : null, D = obj(obj(R.decor)[id]), O = obj(obj(f.decor).owned);
    const owned = {}; for (const s of SLOTS) if (CHOSEN[s.id]) owned[s.id] = s.opts.filter((o, i) => i && o.id !== "none" && Array.isArray(O[s.id]) && O[s.id].includes(o.id)).map(o => o.id);
    const decor = {}; for (const [slot, opt] of Object.entries(Object.assign({}, D, here && here.decor))) if (slot === "wallpaper" || CHOSEN[slot]) decor[slot] = opt;
    // (what the ledger of an earlier apartment says about what she has brought home counts all the same)
    const L = mine(ledger().things), got = ORDER.filter(k => (Array.isArray(X.got) && X.got.includes(k)) || (L && L.got.includes(k)));
    return { id, real: h.real, got, at: here ? placesOf(here.at) : placesOf(obj(X.at)[id]), moved: !!(here ? here.moved || obj(X.in)[id] : obj(X.in)[id]), decor, owned, has: { play: !!(D.play && D.play !== "none"), gold: !!obj(f.chopper).toilet } };
}
function change(f) {
    const now = things(); if (!now) return false; const l = ledger(), b = obj(obj(disk(HERS)).storyBooked), was = mine(thingsDue(l, disk(HERS))), t = { n: Math.max(+b.things || 0, l.things ? l.things.n : 0) + 1, id: now.id, who: ctx.player.id(), got: now.got, at: now.at, moved: now.moved, decor: was && was.id === now.id ? was.decor : {}, when: Date.now() }; f(t); l.things = t; return write(l);
}
export const brought = names => change(t => { t.got = ORDER.filter(k => t.got.includes(k) || names.includes(k)); });
export const put = ({ at, moved, decor }) => change(t => { if (at) t.at = placesOf(at); if (moved) t.moved = true; if (decor) t.decor = Object.assign({}, t.decor, decor); });
