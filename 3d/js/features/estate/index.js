// features/estate — 📜 the registry of what happens to everything about her if the town thinks she's gone (roadmap 112, ci/latelulu). Nothing here is seen or happens by itself: features/latelulu uses it.
//   map.js the answers, one line a saved namespace · rules.js the engine, pure · items: what each thing is called and worth
// ctx.estate = { list() → everything she'd leave, dearest first [{ id, name, worth }], worth() → { net, … }, says(key) → the one line about it, answer(key, m) (a feature from outside answers for its own save),
//                take({ keep, hold(r) = written down in the same save }) → { snap, left }, give(snap, id) = one thing back, undo(snap), back(snap), away(id), letGo(ids), unanswered() → saved and nobody said, debug }
import { ctx, emit } from "../../core/ctx.js";
import { save3d, blanks, shared, saveNow, flushShared } from "../../core/save.js";
import { MAP, MAP2 } from "./map.js";
import * as R from "./rules.js";
import { nameOf, worthOf } from "./items.js";
import { fresh as careersBlank } from "../careers/rules.js";

blanks.careers = careersBlank();          // (the one namespace that isn't made by store(): careers/engine.js cleans save3d.f.careers itself)

const q = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } };
const OUT = [];
const run = fn => { flushShared(); let out = null; shared.update(s2 => { out = fn(save3d.f, s2); }); saveNow(); emit("estate:changed", {}); return out; };
ctx.estate = {
    list: () => R.things(save3d.f, shared.get()).map(t => ({ id: t.id, key: t.key, name: q(() => nameOf(t), t.id), worth: Math.max(0, Math.round(q(() => worthOf(t), 0))) })).sort((a, b) => b.worth - a.worth),
    worth: () => q(() => ctx.bank.worth(), { net: 0 }),
    blank: key => blanks[key] || {},
    /** features/latelulu says which things are out of her hands right now: fn(id) → bool. away(id) = is this one? (whoever would hand it back, like the world's property registry, asks first) */
    outWhen(fn) { OUT.push(fn); }, away: id => OUT.some(f => q(() => f(id), false)),
    /** Really sold: whatever is also written down outside her save lets go of it. */
    letGo(ids) { for (const id of ids) { const [k, f, ...s] = String(id).split(":"), sub = s.join(":"); if (k === "realestate" && f === "owned") q(() => ctx.realestate.letGo(sub)); if (k === "playershops" && f === "shops") q(() => ctx.playershops.letGo(sub)); } },
    says: key => (key === "2d" ? MAP2.say : MAP[key] && MAP[key].say) || "",
    answer(key, m) { if (typeof key === "string" && m) MAP[key] = m; },
    take: (o = {}) => run((f, s2) => { const r = R.take(f, s2, blanks, o); if (o.hold) o.hold(r); return r; }), give: (snap, id) => run((f, s2) => R.give(f, s2, snap, id)), undo: snap => run((f, s2) => R.undo(f, s2, snap)), back: snap => run((f, s2) => R.back(f, s2, snap)),
    unanswered: () => Object.keys(save3d.f).filter(k => !MAP[k]),
    debug: { MAP, MAP2, R, saves: () => ({ f: structuredClone(save3d.f), s2: shared.get() }) },
};
