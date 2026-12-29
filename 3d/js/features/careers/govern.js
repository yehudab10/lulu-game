// features/careers/govern.js — 🏛️ THE MAYOR GOVERNS (roadmap 64 › the mayor governs; the rules: policy.js). While she holds
// her town's office she sets its POLICY at her desk: the budget split (roads · safety · services) and her direct levers
// (property tax, meter fines, speed-camera fines) — each a picked step inside its band. The town's own features read it
// with ONE line each through `ctx.policy.of(town, key)` (1 = as before, for every town without her as mayor):
//   repairs/index.js  a crew's job in her town takes `dur / roads`          (road crews faster / slower)
//   cityhall/tax.js   her homes' tax × `tax`                               (the band ×0.8–1.2)
//   cameras/index.js  a camera's fine × `cameraFine`
//   crime/corrupt.js  Malka's ticket × `meters` (0 = free parking: she doesn't write one)
//   law/cops.js       the chance a patrol turns up × `patrol`
//   cityhall/lobby.js the NOW SERVING ding comes `permits` times as often
// RESIDENTS ANSWER (policy.js › mood): a protest outside City Hall about what she actually did (cityhall/protest.js ›
// TOPIC_HOOK), people bringing it up when she says hi, and her numbers at the next election (election.js reads the mood).
// Golden rule 11: her own town's term today; with the relay on, the town's policy is the server's (civic.js).
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import * as P from "./policy.js";
import { TOPIC_HOOK } from "../cityhall/protest.js";
import { C, pos, on_ } from "./election.js";
import { leverCut } from "./crooked.js";
import * as NETC from "./civic.js";

export const GV = { force: {}, stats: { sets: 0 } };
const isMayorHere = town => { if (!on_()) return false; const c = C(), p = pos(); return !!(c.office && c.office.town === town && c.office.term === p.term); };
/** Her town's policy (cleaned), or null when she isn't its mayor. */
export function policyOf(town) {
    if (GV.force.policy && GV.force.policy.town === town) return GV.force.policy;
    if (!isMayorHere(town)) return null;
    return C().policy || { budget: P.BUDGET.def, levers: {} };
}
const cache = { key: "", v: P.NEUTRAL };
/** A lever's multiplier in `town` (1 when nobody but the NPC governs it). */
export function leverOf(town, key) { const b = ctx.bigidea && ctx.bigidea.lever ? ctx.bigidea.lever(town, key) : 1; return leverHers(town, key) * b; }      // (features/bigidea: a law on the meters, a pothole crew, a night watch)
function leverHers(town, key) {
    const pol = town ? policyOf(town) : null;
    if (!pol) { const np = town ? NETC.policyOf(town) : null; return np && typeof np[key] === "number" ? np[key] : 1; }      // (the shared ballot: another player's policy, for everyone there)
    const k = town + JSON.stringify(pol);
    if (cache.key !== k) { cache.key = k; cache.v = P.derived(pol); }
    const v = cache.v[key], cut = leverCut(town);
    return (typeof v === "number" ? v : 1) * (cut && cut[key] ? cut[key] : 1);      // (crooked.js: a kickback's crew works slowly this week)
}
ctx.policy = {
    /** The multiplier of lever `key` in `town` (tax · meters · cameraFine · roads · patrol · permits). 1 = as always. */
    of: (town, key) => { try { return leverOf(town, key); } catch (e) { return 1; } },
    /** …in the town she's in now (1 out of town). */
    here: key => { try { return ctx.town && ctx.town.active ? leverOf(ctx.town.id, key) : 1; } catch (e) { return 1; } },
    LEVERS: P.LEVERS,
};

// ── her desk: the policy paper ──
const PRESETS = [
    { id: "roads", t: "🚧 Roads first", b: { roads: 52, safety: 24, services: 24 } },
    { id: "safety", t: "🚓 Safety first", b: { roads: 24, safety: 52, services: 24 } },
    { id: "services", t: "🗂️ Services first", b: { roads: 24, safety: 24, services: 52 } },
    { id: "even", t: "⚖️ An even split", b: P.BUDGET.def },
];
const fmt = x => `×${(Math.round(x * 100) / 100).toString()}`;
/** The policy paper at her desk (mayoroffice.js asks it). → true when something changed. */
export async function policyDesk(rt, who, o) {
    const c = C(), town = c.office && c.office.town;
    if (!town || !isMayorHere(town)) return false;
    let changed = false;
    for (;;) {
        const pol = c.policy || { budget: P.BUDGET.def, levers: {} }, v = P.derived(pol), B = P.cleanBudget(pol.budget);
        const rows = [`💰 The budget · roads ${B.roads} · safety ${B.safety} · services ${B.services}`];
        const keys = Object.keys(P.LEVERS).filter(k => !P.LEVERS[k].derived);
        for (const k of keys) rows.push(`${k === "tax" ? "🏠" : k === "meters" ? "🅿️" : "📸"} ${P.LEVERS[k].name} · ${v[k] === 0 ? "off" : fmt(v[k])}`);
        const i = GV.force.pick != null ? GV.force.pick.shift() : await rt.choose(who, `The town's policy. ×1 is normal, more is faster. Road crews ${fmt(v.roads)}, police ${fmt(v.patrol)}, the Permits line ${fmt(v.permits)}. What do we change?`, rows.concat(["Done"]), o);
        if (i == null || i < 0 || i >= rows.length) break;
        if (i === 0) {
            const j = GV.force.pick != null ? GV.force.pick.shift() : await rt.choose(who, "Where does the money go? More for one means less for the others.", PRESETS.map(x => x.t).concat(["Not now"]), o);
            if (j == null || j < 0 || j >= PRESETS.length) continue;
            set({ budget: PRESETS[j].b });
        } else {
            const k = keys[i - 1], L = P.LEVERS[k], steps = [];
            for (let x = L.band[0]; x <= L.band[1] + 1e-9; x += L.step) steps.push(Math.round(x * 100) / 100);
            const j = GV.force.pick != null ? GV.force.pick.shift() : await rt.choose(who, `${L.name}. ${L.hint}`, steps.map(x => (x === 0 ? "Off" : fmt(x)) + (Math.abs(x - v[k]) < 1e-9 ? " · now" : "")).concat(["Not now"]), o);
            if (j == null || j < 0 || j >= steps.length) continue;
            set({ levers: Object.assign({}, pol.levers, { [k]: steps[j] }) });
        }
        changed = true;
    }
    return changed;
}
function set(part) {
    const c = C(), pol = c.policy || { budget: P.BUDGET.def, levers: {} };
    c.policy = { budget: P.cleanBudget(part.budget || pol.budget), levers: P.cleanLevers(part.levers || pol.levers), at: Date.now() };
    saveSoon();
    GV.stats.sets++;
    emit("careers:mayor", { a: "policy", policy: c.policy });
    if (c.office) NETC.sendPolicy(c.office.town, c.policy);          // (the shared ballot: the town's policy is the relay's)
    // (roadmap 72: more money for roads = a road contract goes out, honestly — the paving company's books listen)
    if (part.budget && c.policy.budget.roads > P.cleanBudget(pol.budget).roads) emit("careers:contract", { town: c.office ? c.office.town : null, by: "mayor", kind: "road", kick: 0, crooked: false });
}
export const setPolicy = set;

// ── residents answer: a protest about what she did (cityhall's protests), what people say ──
const GRIPES = {
    tax: { signs: ["TAX THE MAYOR'S HAT", "WE PAID LAST WEEK", "LOWER IT, LULU"], chant: ["WHAT DO WE WANT?", "LOWER TAX!", "WHEN DO WE WANT IT?", "BEFORE LUNCH!"], about: "The mayor raised the property tax. The porches are furious.", say: "The tax went UP. My porch noticed." },
    meters: { signs: ["METERS ARE NOT A HOBBY", "FREE THE CURB", "MALKA, PLEASE"], chant: ["WHOSE CURB?", "OUR CURB!", "WHAT'S IT COST?", "TOO MUCH!"], about: "The mayor doubled the meter fines. Malka has a new pen.", say: "The meter fines! I parked for ONE knish." },
    cameras: { signs: ["SLOW DOWN THE FINES", "THE CAMERA HATES ME", "SAY CHEESE, MAYOR"], chant: ["CLICK CLICK!", "NO NO!", "WHO GETS A FINE?", "EVERYONE!"], about: "Speed-camera fines went up. The cameras look smug.", say: "The camera fines went up. The camera smiled at me." },
    roads: { signs: ["FIX THE POTHOLE", "IT'S BEEN THREE WEEKS", "WE HAVE A SHOVEL"], chant: ["WHAT DO WE WANT?", "ROADS!", "WHEN DO WE WANT THEM?", "SMOOTH!"], about: "The road crews got cut. The potholes are throwing a party.", say: "The pothole outside my house has a NAME now." },
    permits: { signs: ["NOW SERVING: NOBODY", "THE LINE GOES TO QUEENS", "37 FOREVER"], chant: ["WHAT NUMBER?", "37!", "SINCE WHEN?", "CHANUKAH!"], about: "The Permits window slowed to a crawl. People brought folding chairs.", say: "I took a number at Permits. My grandson will collect it." },
};
/** Her town's gripe today (the protest topic), or null when the town's fine with her. */
export function gripe(town) {
    const pol = policyOf(town);
    if (!pol) return null;
    const m = P.mood(pol);
    return m.gripe && m.mood < 0 ? m.gripe : null;
}
TOPIC_HOOK.mayor = town => { const g = gripe(town); const G = g && GRIPES[g]; return G ? { id: "mayor:" + g, at: "cityhall", signs: G.signs, chant: G.chant, about: G.about } : null; };
TOPIC_HOOK.byId = id => { const g = /^mayor:(\w+)$/.exec(id || ""); const G = g && GRIPES[g[1]]; return G ? { id, at: "cityhall", signs: G.signs, chant: G.chant, about: G.about } : null; };
/** A line a passer-by says about her policy (mayoroffice.js' sayHi chain), or null. */
export function gripeLine(town) { const g = gripe(town); return g ? GRIPES[g].say : null; }
/** What her policy did to her numbers at the next election: { endorse, against } (an incumbent's record — vote.js' appeal). */
export function record(town) {
    const pol = C().policy;
    if (!pol) return { endorse: 0, against: 0 };
    const m = P.mood(pol).mood;
    return { endorse: m >= 1.5 ? 1 : 0, against: m <= -1.5 ? 2 : m <= -0.5 ? 1 : 0 };
}
on("careers:role", e => { if (e && e.role === "mayor" && e.how !== "elected" && !(C().office)) { C().policy = null; saveSoon(); } });      // (out of office: the NPC's town again)

export const governDebug = { GV, policyOf, leverOf, policyDesk, set, gripe, gripeLine, record, GRIPES, PRESETS };
