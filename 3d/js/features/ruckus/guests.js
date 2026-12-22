// features/ruckus — 👮🦹 THE ONES A FEATURE MOVES ITSELF: the cop on her tail, a pickpocket, a porch pirate. Each has an owner (foot's chase,
// underworld, crime) whose code says where they are; a GUEST borrows them for the length of a tumble and hands them back on their feet.
//   { guest, role: "cop" | "crook", person, x, z, alive(), can(), hold(on), set(x, z), struck(W, power) } — the engine treats it as a `p`.
// Another feature with a crook of its own: ctx.ruckus.addGuest(() => a guest made with `guest(key, o)` | null).
import { ctx } from "../../core/ctx.js";
import { UW } from "../underworld/common.js";
import { foil, tackle as pickTackle } from "../underworld/pickpocket.js";
import { PORCH, tackle as porchTackle } from "../crime/porch.js";

const MADE = new WeakMap(), SRC = [];
export const addGuest = fn => { if (typeof fn === "function") SRC.push(fn); };
/** One guest per event (`key` = the owner's own object), so a second hit finds the same actor. */
export function guest(key, o) {
    let g = MADE.get(key); if (g) return g;
    g = Object.assign({ guest: true, kind: "guest", id: 1, look: "man", stunt: null, y0: 0, can: () => true, hold() { }, struck() { } }, o);
    Object.defineProperties(g, { x: { get: () => g.person.obj.position.x }, z: { get: () => g.person.obj.position.z }, h: { get: () => g.person.obj.rotation.y } });
    MADE.set(key, g); return g;
}
const F = () => (ctx.foot && ctx.foot.debug && ctx.foot.debug.F) || null;
// 🚓 the cop on her tail: he stops being the chase's while he's in the air, then he's after her again (his hat straight)
addGuest(() => {
    const f = F(), ch = f && f.chase; if (!ch || !ch.p) return null;
    return guest(ch, {
        role: "cop", person: ch.p, y0: 0.05,
        alive: () => { const q = F(); return !!(q && q.chase === ch); }, can: () => !ch.giveUp && !ch.held && !ch.sprayed && ch.lg !== 3,
        hold(on) { ch.ruckus = on; if (!on) { ch.lgCool = 1.1; ch.stunT = Math.max(ch.stunT || 0, 0.5); } },
        struck(W, power) { ch.hitN = (ch.hitN | 0) + 1; const c = power < 0.3 ? "SHOVING AN OFFICER" : W.charge.replace(/^ASSAULT WITH/, "ASSAULTING AN OFFICER WITH").replace(/^DISTURBING.*$/, "PUNCHING AN OFFICER"); if (!ch.charges) ch.charges = []; if (!ch.charges.includes(c) && ch.charges.length < 4) ch.charges.push(c); },
    });
});
// 🫳 the pickpocket, his hand out or on the run
addGuest(() => {
    const E = UW.enc; if (!E || E.kind !== "pickpocket" || !E.p) return null;
    return guest(E, { role: "crook", person: E.p, alive: () => UW.enc === E && !!E.p, can: () => E.phase === "reach" || E.phase === "run", set(x, z) { E.x = x; E.z = z; },
        hold(on) { E.ruckus = on; if (!on) E.pt = 2.6; }, struck() { if (E.phase === "reach") foil(E, "bonk"); else pickTackle(E, "bonk"); } });
});
// 📦 the porch pirate with somebody's parcel
addGuest(() => {
    const E = PORCH.E; if (!E || !E.p) return null;
    return guest(E, { role: "crook", person: E.p, alive: () => PORCH.E === E && !!E.p, can: () => E.phase === "run", set(x, z) { E.x = x; E.z = z; },
        hold(on) { E.ruckus = on; if (!on) E.pt = 2.4; }, struck() { porchTackle("lulu"); } });
});
/** Everyone borrowed or borrowable near (x, z): [{ p, d }] */
export function guests(x, z, r) {
    const out = [];
    for (const fn of SRC) { try { const g = fn(); if (g && !g.stunt && g.alive() && g.can()) { const d = Math.hypot(g.x - x, g.z - z); if (d < r) out.push({ p: g, d }); } } catch (e) { /* its owner's bug never breaks the button */ } }
    return out;
}
