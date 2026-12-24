// features/evil/engine.js — ⏱️ time, the dial, the till, the ends, and the service ctx.evil (header: index.js).
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { SWITCH, TUNE, CHARGE } from "./data.js";
import * as R from "./rules.js";
import { SCHEMES, ORDER, S, EV, log, live, holy, running, nameFor, save, text, fmt, onFoot } from "./state.js";

const W = { t: 0, listeners: {} };
const today = () => { try { return ctx.realestate.today(); } catch (e) { return Math.floor(Date.now() / 864e5); } };

/** The key is hers: scheme `id` opens behind front `front`. → "" | why not ("coins" | "open") */
export function open(id, front = null) {
    if (!SCHEMES[id] || SWITCH[id] === false) return "off";
    if (S.runs[id]) return "open";
    if (!wallet.spend(TUNE.start[id])) return "coins";
    delete S.after[id];
    { const f = SCHEMES[id].fixed && ctx.evil.debug.front && ctx.evil.debug.front.fixed(id); if (f) front = f.id; }
    const r = S.runs[id] = R.blank(id, `${id}|${++S.n}|${today()}`, S.played);
    r.front = front; r.stock = 4;       // (a few to start with, so somebody comes in while she's still looking round)
    if (SCHEMES[id].opened) SCHEMES[id].opened(r);
    save(); log("open", { id });
    emit("stat", { id: "evilOpened", n: 1 }); emit("evil:open", { id });
    return "";
}
/** The dial goes one notch round. */
export function dial(id) {
    const r = S.runs[id]; if (!r) return 0;
    r.greed = r.greed % 5 + 1; save(); log("dial", { id, greed: r.greed }); emit("evil:dial", { id, greed: r.greed });
    return r.greed;
}
/** Her hands did something: there's something to sell again. bonus: beats more or less for how well she did it. */
export function worked(id, bonus = 0) {
    const r = S.runs[id]; if (!r) return;
    r.stock += Math.max(6, TUNE.batch + bonus); save(); log("work", { id, bonus });
    emit("evil:work", { id, bonus });
}
/** The till → her pocket. → coins */
export function empty(id) {
    const r = S.runs[id]; if (!r || r.till <= 0) return 0;
    const n = r.till; r.till = 0; r.taken += n; wallet.add(n); save(); log("till", { id, n });
    return n;
}
/** The second act. → "" | "coins" */
export function second(id) {
    const r = S.runs[id]; if (!r || r.turn) return "no";
    if (!wallet.spend(TUNE.turn.cost)) return "coins";
    r.turn = 1; save(); log("turn", { id }); return "";
}
/** It's over. how: raid | mob | sold | closed | sorry. o.n: what a buyer pays. → { text, back } */
export function end(id, how, o = {}) {
    const r = S.runs[id], X = SCHEMES[id]; if (!r) return null;
    const out = { how, back: 0, got: 0, near: !!o.near };
    if (how === "closed" || how === "sold") { out.got = r.till + (how === "sold" ? o.n || 0 : 0); r.taken += r.till; r.till = 0; if (out.got > 0) wallet.add(out.got); }
    else if (how === "raid") { out.back = Math.min(wallet.coins | 0, R.backOf(r)); if (out.back > 0) wallet.spend(out.back); r.till = 0; }
    else if (how === "sorry") { out.back = R.sorryCost(r); if (!wallet.spend(out.back)) return null; r.till = 0; }
    R.nameAfter(S, id, how, R.paidShare(r));
    delete S.runs[id]; S.after[id] = { front: r.front, how, day: S.played };
    if (S.task && S.task.id === id) S.task = null;
    if (id === "holes" && how === "sorry") S.holes = [];
    S.done.push([id, how, Math.round(r.gross), S.played]); while (S.done.length > 12) S.done.shift();
    save(); log("end", { id, how, back: out.back, got: out.got });
    if (how === "raid") { try { ctx.law.addWanted([CHARGE[id]]); } catch (e) { /* no law */ } }
    mark(id, how, r);
    emit("stat", { id: how === "sorry" ? "evilSorry" : "evilEnds", n: 1 });
    emit("evil:end", { id, how, name: X.name, gross: Math.round(r.gross), back: out.back, got: out.got, front: r.front, near: out.near });
    if (!o.quiet) text(Object.assign({ emoji: X.emoji }, X.who), X.ends[how].text);
    if (out.got) H.toast(`+${fmt(out.got)} 💰`, "gold"); else if (out.back) H.toast(`−${fmt(out.back)} 💰`, "red");
    return out;
}
/** What the street makes of it, and the paper if it was big. */
function mark(id, how, r) {
    const M = { raid: { crooked: 2, wild: 1 }, mob: { crooked: 2, wild: 2 }, sold: { crooked: 1 }, closed: { crooked: 1 }, sorry: { kind: 2, generous: 1 } }[how];
    try { ctx.react.did("evil:" + how, M, ["feldman", "gold"], "street"); } catch (e) { /* no react */ }
    if ((how === "raid" || how === "mob") && r.gross > 250) try { ctx.power.scandal({ head: { cure: "IT WAS PICKLE JUICE", holes: "SHE DUG IT, THEN SHE FIXED IT", loans: "900 PERCENT AND A COUCH", aunts: "IT WAS A TRIANGLE", geese: "ONE GOOSE, FOUR CHANDELIERS", cells: "LOCKED UP FOR HUMMING", balloons: "SHE SOLD TO BOTH SIDES OF THE HEDGE", potatoes: "SHE HAD ALL THE POTATOES", faces: "THE DOCTOR IS A CEREAL BOX", retreat: "31 MINIVANS, BREATHING" }[id], size: r.gross > 900 ? 3 : 2, src: "evil" }); } catch (e) { /* no paper */ }
}

// ── time ──
/** Somebody who works in a shop tells her what she can't see from where she is: hers to hear, once each. */
function tell(id, k, msg) { const r = S.runs[id]; if (!r || (r.told || (r.told = {}))[k]) return; r.told[k] = 1; text(Object.assign({ emoji: SCHEMES[id].emoji }, SCHEMES[id].who), msg); }
/** Who rents from her (features/landlady): one of them may turn out to be a customer. */
const tenants = () => { try { return ctx.landlady && ctx.landlady.on ? Object.values(ctx.landlady.debug.S.homes).map(h => h.who) : []; } catch (e) { return []; } };
/** One customer's worth of time for one scheme. */
export function beat(id) {
    const r = S.runs[id]; if (!r) return null;
    const had = r.stock, det0 = R.stage(r.heat), X = SCHEMES[id], e = (X.beat || R.beat)(r, nameFor(id));      // (X.beat: a scheme that lives off her hands, drlulu/rules.js)
   
    if (had && !r.stock) tell(id, "empty" + r.beats, X.empty);
    if (e.visit && X.comes) r.visit = X.comes(r); else if (e.visit) { const L = r.seenVisits % 3 === 0 ? tenants() : []; r.visit = L.length ? "t" + L[r.seenVisits % L.length] : r.seenVisits % X.visitors.length; }
    if (e.offer) { r.visit = "offer"; r.bid = e.offer; }
    // (the notebook: whoever it is starts asking when the file gets thicker, and goes on standing there)
    if (R.stage(r.heat) > det0 && R.stage(r.heat) >= 2) r.asks = R.stage(r.heat);
    save();
    if (e.end) finish(id, e.end);
    return e;
}
/** A raid / the customers, all together: seen, when she's there; told, when she isn't. */
export function finish(id, how) {
    // (busy with her hands, running from somebody, or in the middle of a word: she's told, nothing is staged over it)
    const F = ctx.evil.debug.front, near = onFoot() && ctx.foot.phase === "walk" && !ctx.foot.chasing && F.dist(id) < 34 && !ctx.dialogOpen;
    if (near) F.finale(id, how); else end(id, how);
}
const playing = () => /^(footRun|playing|interior)$/.test(ctx.state || "") && !ctx.dialogOpen;
export function tick(dt) {
    if (!live()) return;
    const d = today();
    if (S.day !== d) {
        if (S.day != null) { S.played++; R.lieLow(S); for (const k in S.after) if (S.played - S.after[k].day >= 2) delete S.after[k]; }
        S.day = d; save();
    }
    if (!running().length || !playing() || holy()) return;
    if ((W.t += dt) < TUNE.beat) return;
    W.t = 0;
    for (const id of running()) beat(id);
}
hook("hud", dt => { try { tick(dt); } catch (e) { console.error("[evil] tick", e); } });

ctx.evil = {
    get on() { return live(); },
    open, running: () => running(), get name() { return S.name; },
    /** Coins lying in her tills right now. */
    get till() { return running().reduce((n, id) => n + S.runs[id].till, 0); },
    debug: { S, EV, R, W, TUNE, SCHEMES, ORDER, beat, end, finish, open, dial, worked, empty, second, today, front: null, scenes: {} },
};
