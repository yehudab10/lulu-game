// features/richcrime/run.js — ✉️ CARRYING OTHER PEOPLE'S UMBRELLAS: once she has an island, Mr. Feifer now and then has somebody's envelope for it. She takes
// it past Kalman (every bite comes off the pay), and lands back in his office, where he pays her, or where Agent Ziffer is admiring the mailboxes.
// How warm it is = how much she's carried lately; it cools while she plays anything else (half in fifteen minutes), and he SAYS how warm it is before she
// takes one. A hat and another name helps. Careful does well, careless breaks even, one after the other loses (rules.js › simRun). Nobody else's wallet.
import { ctx, emit } from "../../core/ctx.js";
import { tone } from "../interiors/fx.js";
import { S, live, holy, saveSoon, wallet, roll, warrant, owe, did, note, onSecond } from "./state.js";
import { RUN, RUN_L as L, FEIFER as F, ZIF, SWITCH } from "./data.js";
import * as R from "./rules.js";
import * as M from "./hidden.js";

export const warm = () => S.warm || 0;
onSecond(dt => { if (S.warm) S.warm = R.coolRun(S.warm, dt); if (S.runWait > 0) S.runWait -= dt; });
/** S.run = { size, hat, p, u (drawn when she takes it: a reload changes nothing), state: "out" | "posted" | "eaten", bites } */
export const carrying = () => !!(S.run && S.run.state === "out");
export function take(size, hat) {
    if (S.run || !M.open()) return false; if (hat && !wallet.spend(RUN.hat)) hat = false;
    S.run = { size, hat: !!hat, p: R.runP(size, warm(), hat), u: roll(), state: "out", bites: 0 }; S.warm = warm() + RUN.sizes[size][2]; saveSoon(); note("run", { size, hat, p: S.run.p }); emit("richcrime:run", { phase: "out", size }); return true;
}
export function posted(bites) { if (S.run) { S.run.state = "posted"; S.run.bites = bites; saveSoon(); } }
export function swallowed() { if (S.run) { S.run.state = "eaten"; saveSoon(); } }
function done(how, n) { S.run = null; S.runWait = RUN.wait; saveSoon(); note("runDone", { how, n }); emit("richcrime:run", { phase: how, n }); }

/** His row, once there is an island to carry to. go(): off to the seaplane and back into this room. */
export function rows(rt, go) {
    if (!live() || !SWITCH.run || holy() || !M.open() || M.isle().found || M.isle().frozen) return [];
    if (carrying()) return [{ label: L.still, run: async () => go() }];
    return [{ label: L.row, run: async (rt2, o) => {
        if (S.runWait > 0) { await rt2.say(F.name, L.wait, o); return true; } const p = rt2.byId.feifer.p; p.act("look"); await rt2.say(F.name, L.quiet.find(q => warm() < q[1])[0], o);
        const i = await rt2.choose(F.name, L.ask, RUN.sizes.map((x, k) => `${x[0]} · pays ${R.runPay(k)}`).concat(["Not today"]), o); if (i < 0 || i >= RUN.sizes.length || rt2.disposed) return true;
        const j = await rt2.choose(F.name, L.hatAsk, L.hatOpts(RUN.hat), o); if (j < 0 || rt2.disposed) return true; const poor = j === 0 && wallet.coins < RUN.hat; if (poor) await rt2.say(F.name, F.broke, o);
        if (!take(i, j === 0 && !poor)) return true; p.act("give"); if (S.run.hat) await rt2.say(F.name, L.hatOn, o); await rt2.say(F.name, L.off, o); return go();
    } }];
}
/** She's back in his office: paid, or somebody is admiring the mailboxes. */
export async function settle(rt) {
    const r = S.run; if (!r || r.state === "out") return; const o = { emoji: F.emoji, color: F.color, person: rt.byId.feifer }, p = rt.byId.feifer.p; rt.busy = true;
    try {
        if (r.state === "eaten") { p.act("sigh"); await rt.say(F.name, L.lost, o); return done("eaten", 0); }
        const pay = R.runPay(r.size, r.bites), fine = R.runFine(r.size);
        const paid = async () => { wallet.add(pay); tone(660, 0.1, "triangle", 0.1); p.act("give"); done("paid", pay); did("run", { crooked: 1 }, [], "trade"); if (!rt.disposed) await rt.say(F.name, L.paid(M.fmt(pay), r.bites), o); };
        if (r.u >= r.p) return await paid();
        // (his briefcase was in the corner the whole time)
        const z = rt.person("rcZif", "npcMan", { x: 1.7, z: -0.75, ry: -2.2 }, { name: ZIF.name, colors: { Top: "#4E5B66", Bottom: "#37424A", Hair: "#3E3A36" }, collide: false }), zo = { emoji: ZIF.emoji, color: ZIF.color, person: z }; p.act("hide"); tone(220, 0.35, "sawtooth", 0.05, 160);
        const i = await rt.choose(ZIF.name, L.caught(M.fmt(fine)), L.caughtOpts(fine), zo);
        if (i === 1) { rt.lulu.act("panic"); if (roll() < RUN.run) { S.warm = warm() + RUN.runWarm; z.p.act("look"); await rt.say(ZIF.name, L.ran, zo); z.p.obj.visible = false; return await paid(); } owe(fine, "an envelope"); warrant(RUN.charge); S.warm = warm() / 2; done("closet", -fine); z.p.act("no"); if (!rt.disposed) await rt.say(ZIF.name, L.fell, zo); }
        else { owe(fine, "an envelope"); S.warm = warm() / 2; done("caught", -fine); rt.lulu.act("give"); z.p.act("nod"); if (!rt.disposed) await rt.say(ZIF.name, L.gave, zo); }
        z.p.obj.visible = false;
    } finally { if (!rt.disposed) rt.busy = false; }
}
