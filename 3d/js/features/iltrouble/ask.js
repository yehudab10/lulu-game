// features/iltrouble/ask.js — ☕ THE QUESTIONS, and the four ways out. Mizrahi asks about what she really did, remembers what she said last time, and puts in a word
// for her (or doesn't). Then: the judge (judge.js) · the crates in the shuk (scrub.js) · somebody who signs for her (vouch.js) · the cake (cake.js).
import { ctx, emit } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { TUNE, MIZ, CLERK, HELLO, ASK, RECALL, CHANGED, WHO, MOTHER, SEEDS, WAYS, BENCH, HINT, SCRUBASK, SCRUBYES, VERDICT, OUT, TEXTS } from "./data.js";
import { S, V, save, log, pick, fill, tire, stage, shabbos, homeHour, text } from "./state.js";
import { hearing } from "./judge.js";
import { friends, callFriend } from "./vouch.js";
import { goCrates, goBack, goPlane, placeName } from "./go.js";

const mo = rt => ({ emoji: MIZ.emoji, color: MIZ.color, person: rt.byId.miz });
const say = (rt, t) => rt.say(MIZ.name, t, mo(rt));
/** Is she not free to go? */
export const held = () => !!(S.case && !S.case.wait && (S.case.phase === "ask" || S.case.phase === "ways"));

/** The first thing that happens in the room, however she got here. */
export async function arrive(rt) {
    const d = rt.data; let C = S.case;
    if (C && shabbos()) { if (!C.wait) { C.wait = true; save(); } rt.busy = true; try { await rt.wait(0.8); if (!rt.disposed) await say(rt, ctx.il.restSay(HELLO.shabbos[S.n > 1 ? 1 : 0])); } finally { rt.busy = false; } log("shabbos"); return; }
    if (!C && S.slip && !shabbos()) { C = S.case = Object.assign({ what: "eating cake and running", kind: "any", cost: TUNE.fine.cost, phase: "ask" }, S.slip.case || {}, { phase: "ask", cake: true, facts: [], word: 0 }); S.slip = null; save(); }
    if (!C || C.phase === "scrub") { await rt.wait(1.2); if (!rt.disposed && !rt.busy) rt.bubble(C ? "The crates are in the SHUK, motek. These are chairs." : S.n ? "Look who came to visit! Shoshi! Without handcuffs!" : pick(HELLO.walkIn), rt.byId.miz.p.obj, 4); return; }
    const old = C.wait; C.wait = false; save(); rt.busy = true;
    try {
        d.sitting = true; await rt.wait(0.5); if (rt.disposed) return;
        await rt.walkTo(2.3, -0.15, 5); if (rt.disposed) return; await rt.walkTo(2.3, 0.36, 2); if (rt.disposed) return;
        rt.lulu.obj.rotation.y = Math.PI / 2; rt.luluPose = { sit: true }; rt.faceTo = { x: 4.4, z: 0.4 }; frame(rt, "miz");
        if (C.phase === "ask") await questions(rt, C, old);
        if (!rt.disposed && held()) await menu(rt);
    } finally { if (!rt.disposed) { up(rt); rt.busy = false; } }
}
/** Off the chair, the lens hers again. */
export function up(rt) { rt.luluPose = null; rt.camFn = null; rt.faceTo = null; rt.data.sitting = false; }
/** The lens: over her shoulder at whoever she talks to, both of them above the words. */
export function frame(rt, who) {
    const A = who === "judge" ? { from: [2.05, 1.9, -0.75], look: [-0.25, 0.98, 2.75], tall: [2.7, 2.35, -2.2] } : { from: [0.7, 1.75, -1.75], look: [3.35, 0.82, 0.45], tall: [-0.35, 2.2, -2.9] };
    let cut = true;      // (a cut, not a glide: on the way it went through her head)
    rt.camFn = (r, dt, snap) => { if (cut) { cut = false; snap = true; } const c = r.set.camera, up_ = innerWidth < innerHeight, f = up_ ? A.tall : A.from, k = snap ? 1 : 1 - Math.exp(-dt * 3.2); c.position.x += (f[0] - c.position.x) * k; c.position.y += (f[1] - c.position.y) * k; c.position.z += (f[2] - c.position.z) * k; r.camLook.x += (A.look[0] - r.camLook.x) * k; r.camLook.y += (A.look[1] - (up_ ? 0.45 : 0.1) - r.camLook.y) * k; r.camLook.z += (A.look[2] - r.camLook.z) * k; c.lookAt(r.camLook); return !r.disposed; };
}
async function questions(rt, C, old) {
    const n = S.n, st = stage(); let word = 0; const act = g => { const p = rt.byId.miz.p; if (p.act) p.act(g); };
    const hi = C.cake ? HELLO.slipped : n <= 1 ? HELLO.first : st >= 2 ? HELLO.tired : HELLO.again;
    if (n <= 1 && !C.cake) { for (const l of hi) { await say(rt, l); if (rt.disposed) return; } } else await say(rt, st >= 3 && !C.cake ? hi[1] : hi[n % hi.length]);
    if (rt.disposed) return; if (old || C.more) { await say(rt, old ? HELLO.owed : `And that's on top of the other thing. ${C.more > 1 ? "THINGS. There's a pile." : "I had it right here."}`); if (rt.disposed) return; }
    // what did she do
    const list = ASK[C.kind] || ASK.any, [q, opts] = list[n % list.length], last = S.said[C.kind];
    if (last && RECALL[last]) { log("recall", { tag: last }); await say(rt, RECALL[last]); if (rt.disposed) return; }
    const i = await rt.choose(MIZ.name, fill(q, { what: C.what }), opts.map(o => o[0]).concat(ASK.hush[0]), mo(rt)); if (rt.disposed) return;
    const quiet = i < 0 || i >= opts.length, tag = quiet ? "hush" : opts[i][1];
    if (tag === "truth") { word += 1; act("nod"); } else if (tag === "blame") { word -= 1; tire("lied"); act("shrug"); } else if (tag === "hush") word += last === "hush" ? 0 : 1; else act("laugh");
    await say(rt, quiet ? ASK.hush[1][last === "hush" ? 1 : 0] : opts[i][2]); if (rt.disposed) return;
    if (last && last !== tag && (last === "blame" || tag === "blame")) { word -= 0.5; await say(rt, pick(CHANGED)); if (rt.disposed) return; }
    S.said[C.kind] = tag; C.word = word; save(); log("said", { kind: C.kind, tag });
    // one more thing: whoever called it in, or her mother (the first time both; later one, in turn)
    if (C.who && (n <= 1 || n % 2 === 0)) { const j = await rt.choose(MIZ.name, fill(WHO.line, { who: C.who }), WHO.opts.map(o => o[0]), mo(rt)); if (rt.disposed) return; if (j === 0) word += 0.5; const w = WHO.opts[Math.max(0, j)]; await say(rt, w[2]); if (rt.disposed) return; if (n > 1) { C.word = word; C.phase = "ways"; return save(); } }
    if (n <= 1 || n % 3 !== 1) {
        const T = homeHour(), j = await rt.choose(MIZ.name, MOTHER.ask, MOTHER.opts, mo(rt)); if (rt.disposed) return;
        if (j === 0) { word += 1; tone(440, 0.25, "sine", 0.06); tone(440, 0.25, "sine", 0.06, 0, 0.5); for (const l of MOTHER.call) { if (/^IMA/.test(l)) await rt.say("IMA", l.slice(5), { emoji: "👩", color: "#EC407A" }); else await say(rt, l); if (rt.disposed) return; } if (!S.out.ima) { S.out.ima = 1; setTimeout(() => text(TEXTS.ima), 90000); } }
        else if (j === 1) { word += T.asleep ? 1 : -1; await say(rt, fill(T.asleep ? MOTHER.nightTrue : MOTHER.nightFalse, { t: T.say })); } else await say(rt, MOTHER.side);
    } else { rt.bubble(pick(SEEDS), rt.byId.miz.p.obj, 4); await rt.wait(1.6); }
    if (rt.disposed) return; C.word = Math.max(-1, Math.min(2, word)); C.phase = "ways"; save();
}
/** "So how do we finish this?" */
export async function menu(rt) {
    const C = S.case; if (!held() || rt.data.play) return; const F = friends(), last = stage() >= 3;
    const rows = [[WAYS.judge, "judge"], [SCRUBASK, "scrub"]]; if (F.length) rows.push([WAYS.friend, "friend"]); rows.push([WAYS.look, "look"]);
    if (rt.data.sitting) frame(rt, "miz"); const i = await rt.choose(MIZ.name, WAYS.ask[S.n > 1 ? 1 : 0], rows.map(r => r[0]), mo(rt)); if (rt.disposed) return;
    const what = rows[i] ? rows[i][1] : "look"; log("way", { what });
    if (what === "look") { up(rt); await say(rt, WAYS.look2); return; }
    if (what === "scrub") { await say(rt, pick(SCRUBYES)); if (!rt.disposed) crates(rt, last ? TUNE.crates.last : TUNE.crates.asked); return; }
    if (what === "friend") { up(rt); if (await callFriend(rt) && !rt.disposed) free(rt, "vouched", { lift: false }); return; }
    up(rt); const v = await hearing(rt, C); if (rt.disposed || !v) return;
    if (v === "free") return free(rt, "free");
    if (last) { await rt.say("Judge Pilpel", VERDICT.plane, { emoji: "⚖️", color: "#4E342E", person: rt.byId.judge }); if (rt.disposed) return; log("plane"); const c = S.case; S.case = null; S.w = TUNE.weary.known; S.wt = Date.now(); next(); emit("iltrouble:free", { how: "plane", kind: c.kind, cost: c.cost }); return goPlane(rt); }
    const fine = Math.max(5, Math.round(C.cost * (v === "half" ? TUNE.fine.half : 1))), n = v === "half" ? TUNE.crates.half : TUNE.crates.full, jo = { emoji: "⚖️", color: "#4E342E", person: rt.byId.judge };
    const k = await rt.choose("Judge Pilpel", fill(pick(VERDICT[v]), { fine }), [fill(VERDICT.pay, { fine }), VERDICT.scrub], jo); if (rt.disposed) return;
    if (k === 0) { if (rt.pay(fine)) { await say(rt, pick(VERDICT.paid)); if (!rt.disposed) free(rt, "fined"); return; } await rt.say("Judge Pilpel", VERDICT.broke, jo); if (rt.disposed) return; }
    crates(rt, n);
}
const next = () => { S.bench = (S.bench + 1) % BENCH.length; save(); };
/** Sentenced (or volunteered) to the shuk. */
function crates(rt, n) { const C = S.case; if (!C) return; C.phase = "scrub"; C.left = n; C.all = n; next(); log("crates", { n }); up(rt); goCrates(rt); }
/** Done with. how: free | fined | vouched | slipped */
export async function free(rt, how, { lift = true } = {}) {
    const C = S.case; if (!C) return; S.case = null; tire(how); next(); log("free", { how }); emit("iltrouble:free", { how, kind: C.kind, cost: C.cost }); emit("stat", { id: "ilStationOut", n: 1 }); up(rt); rt.data.asCourt = false;
    if (how !== "slipped") { rt.burst({ x: rt.lulu.obj.position.x, y: 1.7, z: rt.lulu.obj.position.z }, ["#90CAF9", "#FFF59D", "#FFFFFF"], 16, 2, 0.05); [523, 659, 784].forEach((f, i) => tone(f, 0.14, "triangle", 0.09, 0, i * 0.1)); }
    const place = lift && C.back && C.back.dest && C.back.dest !== "jerusalem" ? placeName(C.back.dest) : "";
    if (place) { const i = await rt.choose(MIZ.name, pick(OUT.lift), [fill(OUT.liftOpts[0], { place }), OUT.liftOpts[1]], mo(rt)); if (rt.disposed) return; if (i === 0) return goBack(rt, C.back); }
    if (how !== "slipped") H.toast("🚓 You're free to go", "gold", { key: "iltrouble" });
}
// ── whoever else is here ──
export async function benchTalk(rt) {
    const B = rt.data.who, C = S.case, o = { emoji: "💬", color: "#6D4C41", person: rt.byId.perp }, k = "met" + B.id;
    if (!rt.data[k]) { rt.data[k] = 1; await rt.say(B.name, pick(B.hi), o); if (rt.disposed) return; }
    if (held() && !C.facts.includes(B.id)) { await rt.say(B.name, B.got, o); if (rt.disposed) return; C.facts.push(B.id); save(); tone(880, 0.1, "triangle", 0.08); rt.lulu.act && rt.lulu.act("whisper"); log("fact", { id: B.id }); }
    else rt.bubble(held() ? "Say it like you just thought of it." : pick(B.hi), rt.byId.perp.p.obj, 3.6);
}
export async function clerkTalk(rt) {
    const o = { emoji: CLERK.emoji, color: CLERK.color, person: rt.byId.clerk }, C = S.case;
    await rt.say(CLERK.name, held() && C.mood && HINT[C.mood] ? HINT[C.mood] : pick(HINT.idle), o); if (held()) log("hint");
}
void ctx; void V;
