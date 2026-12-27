// features/space/moon/town-ask.js: 🏘️🗣️ before she goes: "You don't come to a house with empty hands. It's a moon. Same thing." She picks one thing, pays what it costs in the shop, and it's in the ship with her. Fetched when she is about to fly (ways.js › fly).
import { ask, tell } from "../ways/talk.js";
import { ctx } from "../../../core/ctx.js";
import { wallet } from "../../../core/save.js";
import { ASK, GOODS, SHELVES } from "./town-data.js";
import { buy, D, price } from "./town-list.js";
import { kindOf } from "./town-rules.js";

const cap = s => s.replace(/^an? /, "").replace(/^./, c => c.toUpperCase());
/** t = the way she goes. Whatever happens in here, she flies: no answer is an answer, too (then Mrs. Besen has put something in the ship: town.js) */
export async function before(t) {
    if (t.way === "test" || D().bag || !ctx.space.moon.live()) return; const who = t.way === "crooked" ? "zanvil" : "besen"; let first = true;
    for (let g = 0; g < 40; g++) {
        const a = await ask(who, first ? ASK[who] : ASK.which, [...SHELVES.map(s => s[0]), ASK.none]); first = false; if (a == null || a < 0) return; if (a >= SHELVES.length) { await tell(who, ASK.hands, "no"); return; }
        const L = SHELVES[a][1].map(kindOf), b = await ask(who, ASK.which, [...L.map(k => `${cap(GOODS[SHELVES[a][1][L.indexOf(k)]][0])} · ${price(k)} 💰`), ASK.back]); if (b == null || b < 0) return; if (b >= L.length) continue;
        const k = L[b]; if (wallet.coins < price(k) || !buy(k)) { await tell(who, ASK.poor, "shrug"); continue; } await tell(who, price(k) >= 320 ? ASK.big : ASK.got, "nod"); return;
    }
}
