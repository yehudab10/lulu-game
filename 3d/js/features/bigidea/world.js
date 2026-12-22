// features/bigidea/world.js — 🌍 THE TOWN FEELS IT (roadmap 88, step 2): feel.js' rules on her save, for the features that own a
// price, a rent, a fare, a lever or a ballot. Each of them asks with ONE line through ctx.bigidea (nothing standing, nothing
// moved, or switched off → exactly the number it always had):
//   shops/kit.js         till(n, "slice" | "bagels" | "food")   the goods people eat, on the card and at the till
//   purpose/groceries.js till(n, "food")                         groceries for the week
//   realestate/rent.js   price("rent", town).x                   what her tenants pay · playershops: her shop's lease
//   coach/index.js       till(n, "fare", town)                   the coach
//   careers/govern.js    lever(town, key)                        meters, road crews, patrols (ctx.policy.of)
//   careers/election.js  record(town)                            the next election
import { ctx } from "../../core/ctx.js";
import * as I from "./ideas.js";
import * as E from "./engine.js";
import * as F from "./feel.js";

const ASIS = { x: 1, do: "", say: "", tag: "" };
const idle = () => !E.all().length && !Object.keys(E.S.nums).length;
const day = () => { try { return (ctx.worldDate ? ctx.worldDate() : new Date()).getDay(); } catch (e) { return new Date().getDay(); } };
let n = 0;
/** (own: other players' laws don't count. What her tenants pay is between her and her town.) What `key` (feel.js › KEYS) costs in `town` today → { x (×), do, run?, say (the reason, out loud), tag (the chip) } */
export function price(key, town = E.hereTown(), own = false) {
    if (idle() || !E.live()) return ASIS;
    const f = F.price(key, own ? E.S.runs : E.all(), E.nums(town), town, day());
    return f.do ? Object.assign(f, { tag: F.TAG[f.do] || "", get say() { return F.why(key, f, n++); } }) : ASIS;
}
/** A price at a till → { n, was (null = as always), do, tag, say } */
export function till(coins, key, town) { const f = price(key, town), c = F.coins(coins, f); return c === coins ? { n: coins, was: null, do: "", tag: "", say: "" } : { n: c, was: coins, do: f.do, tag: f.tag, get say() { return f.say; } }; }
export const lever = (town, key) => (idle() || !E.live() ? 1 : F.lever(key, E.all(), E.nums(town), town, day()));
export const record = town => (idle() || !E.live() ? { mood: 0, endorse: 0, against: 0, why: "" } : F.record(E.nums(town)));
export const TOWN = { midwood: "Midwood", lakewood: "Lakewood", coney: "Coney Island", manhattan: "Manhattan" };
/** Her ideas in this town that hang on a sign: what stands, and what they're fighting about. (What features/works builds has its own
 *  fence, crowd and picket line: works/mood.js.) */
export const signs = town => (idle() || !E.live() ? [] : E.all().filter(r => r.site == null && I.WHERE[r.idea.where].town === town).map(r => ({ run: r, lines: F.signOf(r, TOWN[town] || "") })).filter(s => s.lines));
