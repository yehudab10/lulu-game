// ─────────────────────────────────────────────────────────────────────────
//  features/ilbeach — 🏖️ THE BEACH CHAIR BOSS (roadmap 108, ci/il-trouble; 3d/docs/next/ISRAEL2.md › 9). Gordon Beach is free. She buys two chairs from old Zalman, sets them
//  down with her own hands, puts a rope round them, and it's Row A. Whoever stops at the rope is somebody: what they look like says what they'll pay and where they want to
//  sit. More chairs = more people and more eyes; the lifeguard says so on the megaphone; Nachum puts towels on whatever is empty; and when the inspector whistles she has
//  twenty seconds to make it a birthday. A real paper from Window 4 covers one row (ctx.misrad "beach"). A bad birthday ends at Sergeant Mizrahi's (ctx.abroad.trouble).
//    data.js numbers + words · rules.js the arithmetic + the long run, pure · state.js the save + what's out · sand.js everything drawn (instanced) · folk.js who walks
//    boss.js chairs, rope, haggling, lifeguard, Nachum, Zalman · birthday.js the twenty seconds
//  Nothing earns while she isn't there: coins come only from a chair she sells in person. Solo money; friends on the sand put hats on people too. Shut on Shabbos, at night, in
//  the rain; nothing in Dina's mode. `?ilbeach=0` off; tests &enable=…ilbeach.
//  ctx.ilbeach = { on, open, chairs, rows, debug } · events ilbeach:start · open · sold { n, price } · whistle · party { chairs } · busted { lose } · over { how } · close { how, took }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on } from "../../core/ctx.js";
import { KEEP } from "../telaviv/beach.js";
import { LOT, TUNE, TYPES, PIN, SWITCH } from "./data.js";
import * as R from "./rules.js";
import { S, V, live, here, chairsOut, rowsOut, seated, save } from "./state.js";
import { SD } from "./sand.js";
import { FK } from "./folk.js";
import { debug as boss, spot, closeUp, openUp, setDown, takeUp, tick, isLegal } from "./boss.js";
import { whistle } from "./birthday.js";

// (beach.js leaves its umbrellas + towels out of her stretch while this is on)
KEEP.push((x, z) => live() && x > LOT.x0 - 2.2 && x < LOT.x1 + 7.5 && z > LOT.z0 - 1 && z < LOT.z1 + 1);
on("boot", () => { if (ctx.pins && ctx.pins.add && !ctx.pins.get(PIN.id)) { ctx.pins.add({ id: PIN.id, name: PIN.name, icon: PIN.icon, cat: "town", town: LOT.town, local: [LOT.zalman.x, LOT.zalman.z], essential: true, hidden: () => !here() }); if (ctx.pins.good) ctx.pins.good(PIN.id, PIN.good); } });
ctx.ilbeach = {
    get on() { return live(); }, get open() { return V.open; }, get chairs() { return chairsOut(); }, get rows() { return rowsOut().length; },
    debug: { S, V, R, TUNE, TYPES, LOT, SWITCH, SD, FK, boss, spot, closeUp, openUp, setDown, takeUp, tick, whistle, isLegal, chairsOut, rowsOut, seated,
        /** Tests: n chairs out, k of them taken. */ fillUp(n, k = 0) { V.slots.fill(null); for (let i = 0; i < n; i++) V.slots[i] = { towel: 0, who: i < k ? { type: "reader", until: 1e9, hat: 0, k: 1, top: "#42A5F5", bot: "#1A237E", skin: "#E0B48C", price: 5 } : null }; S.own = Math.max(S.own, n); S.met = 1; V.dirty = true; return n; },
        reset() { Object.assign(S, { own: 0, umb: 0, cart: 0, met: 0, days: 0, sold: 0, made: 0, best: 0, nach: 0, deal: 0, cold: 0, parties: 0, lost: 0, tip: 0, play: 0, away: 0, told: {} }); V.slots.fill(null); V.carry = 0; V.open = false; V.insp = null; V.q.length = 0; V.eye = 0; V.dirty = true; save(); return true; } },
};
