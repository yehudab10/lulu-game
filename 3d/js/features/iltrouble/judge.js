// features/iltrouble/judge.js — ⚖️ THE JUDGE. Shoshi turns the sign around and the table is a court. Judge Pilpel comes in with a sandwich, makes a point, and wants to
// be argued with. She picks what to say (the judge's mood and the hole in the judge's own point decide how it lands), and then has to get it IN: the judge talks,
// takes a breath, talks — ✋ in the breath. Talking over her is a sin, except on the days she wants a fight.
import { ctx, css } from "../../core/ctx.js";
import { tone } from "../interiors/fx.js";
import { TUNE, JUDGE, STYLES, MOODS, REPLY, VERDICT, BENCH, COURTUP } from "./data.js";
import { pointsFor, score, verdict } from "./rules.js";
import { S, V, save, log, pick } from "./state.js";
import { frame, up } from "./ask.js";

css("ilbreath", `
#ilBreath { position: fixed; left: 50%; bottom: calc(max(20px, env(safe-area-inset-bottom)) + 96px); width: min(520px, 90vw); height: 62px; transform: translateX(-50%); border-radius: 22px; background: #FFF8EE; box-shadow: var(--shadow, 0 4px 0 rgba(43,27,46,.35)); overflow: hidden; pointer-events: none; opacity: 0; transition: opacity .16s; z-index: 40; }
#ilBreath.on { opacity: 1; }
#ilBreath .run { position: absolute; top: 0; bottom: 0; left: 0; display: flex; align-items: center; white-space: nowrap; will-change: transform; }
#ilBreath .w { flex: none; box-sizing: border-box; height: 38px; padding: 0 14px; border-radius: 13px; background: #4E342E; color: #FFE9B0; font: 700 17px/38px var(--font, Fredoka), Arial, sans-serif; overflow: hidden; text-align: center; }
#ilBreath .g { flex: none; box-sizing: border-box; height: 38px; border-radius: 13px; border: 3px dashed #43C463; background: rgba(67,196,99,.16); }
#ilBreath .pin { position: absolute; left: 30%; top: 0; bottom: 0; width: 6px; margin-left: -3px; background: #FF4F9A; border-radius: 3px; } #ilBreath .pin::before { content: ""; position: absolute; left: 50%; top: -1px; transform: translateX(-50%); border: 9px solid transparent; border-top-color: #FF4F9A; }
#ilBreath.good { background: #DDF7E3; } #ilBreath.bad { background: #FFDCD6; }
@media (min-aspect-ratio: 1/1) and (max-height: 480px) { #ilBreath { bottom: calc(max(12px, env(safe-area-inset-bottom)) + 104px); height: 54px; } }
body.tv #ilBreath { width: 900px; height: 90px; } body.tv #ilBreath .w { font-size: 28px; }
`);
const MUTTER = ["and ANOTHER thing", "in MY day", "a person comes, a person goes", "I said to my sister", "twenty-six years on this chair", "and who cleans it up?", "don't make that face", "I know that face", "it's always the quiet ones", "and with NO hat", "you think I'm finished?", "I'm not finished"];
/** The judge talks: words going by, a breath, words. ✋ in the breath. → "in" | "over" | "late" */
function breath(rt, round) {
    const el = document.createElement("div"), run = document.createElement("div"), pin = document.createElement("div"); el.id = "ilBreath"; run.className = "run"; pin.className = "pin"; el.append(run, pin); document.body.appendChild(el);
    const W = Math.min(520, innerWidth * 0.9) * (document.body.classList.contains("tv") ? 1.7 : 1), v = W * 0.36, gaps = []; let x = W * 0.62; const words = MUTTER.slice().sort(() => Math.random() - 0.5);
    for (let i = 0; i < TUNE.breath.tries; i++) { const w = document.createElement("div"), g = document.createElement("div"), ww = v * (TUNE.breath.say + (i % 2) * 0.35 + Math.random() * 0.4), gw = v * (TUNE.breath.gap - round * 0.09); w.className = "w"; w.style.width = ww + "px"; w.textContent = words[i]; g.className = "g"; g.style.width = gw + "px"; run.append(w, g); gaps.push([x + ww, x + ww + gw]); x += ww + gw; }
    const z = document.createElement("div"); z.className = "w"; z.style.width = v * 1.4 + "px"; z.textContent = "AND THAT'S THAT"; run.append(z); requestAnimationFrame(() => el.classList.add("on"));
    let t = 0, got = "", hold = 0, beat = 0; const at = W * 0.3, x0 = W * 0.62;
    return rt.runMode({
        tap: true, prompt: () => (got ? "" : "Say it when she breathes"),
        update(r, dt, P) {
            t += dt; const pos = at + v * t, inGap = gaps.some(([a, b]) => pos >= a - v * 0.05 && pos <= b + v * 0.07);
            if (!got) { run.style.transform = `translateX(${x0 - v * t}px)`; if ((beat -= dt) <= 0 && !inGap && pos > x0) { beat = 0.16 + Math.random() * 0.07; tone(200 + Math.random() * 90, 0.07, "sawtooth", 0.035, 180); const j = r.byId.judge.p; if (j.act && Math.random() < 0.12) j.act("gab"); } }
            if (!got && t > 0.35 && (P.interact || P.confirm)) got = pos < x0 ? "over" : inGap ? "in" : "over";
            if (!got && pos > gaps[gaps.length - 1][1] + v * 0.3) got = "late";
            if (got && !hold) { el.classList.add(got === "in" ? "good" : "bad"); if (got === "in") { tone(660, 0.1, "triangle", 0.12); tone(990, 0.16, "triangle", 0.12, 0, 0.08); } else tone(190, 0.2, "square", 0.07, 140); r.lulu.act && r.lulu.act(got === "in" ? "point" : "flinch"); }
            if (got) return (hold += dt) > 0.65; return false;
        },
        stop() { el.classList.remove("on"); setTimeout(() => el.remove(), 200); },
    }).then(() => got || "late");
}

/** The whole hearing. → "free" | "half" | "full" | null (the room is gone) */
export async function hearing(rt, C) {
    const d = rt.data, J = rt.byId.judge, o = { emoji: JUDGE.emoji, color: JUDGE.color, person: J }, M = MOODS[C.mood] || MOODS.bored; d.play = "court"; rt.busy = true;
    try {
        // the sign, the tablecloth, the sandwich, the judge
        d.asCourt = true; rt.byId.clerk.p.act && rt.byId.clerk.p.act("reach"); tone(300, 0.12, "square", 0.05); rt.bubble(COURTUP[S.n % 2], rt.byId.clerk.p.obj, 2.8);
        J.p.obj.visible = true; J.p.obj.position.set(-4.3, 0, 3.6); const go = rt.walkTo(0.35, 1.0, 5); d.court.visible = true;
        await new Promise(res => { d.step = dt => { const p = J.p.obj.position, dx = 0 - p.x, dz = 3.38 - p.z, l = Math.hypot(dx, dz); if (l < 0.08 || rt.disposed) { d.step = null; return res(); } const s = Math.min(l, dt * 2.5) / l; p.x += dx * s; p.z += dz * s; J.p.obj.rotation.y = Math.atan2(dx, dz); J.pose = { walk: 2 }; }; });
        if (rt.disposed) return null; J.p.obj.rotation.y = Math.PI; J.p.obj.position.set(0, 0, 3.46); J.pose = { sit: true }; await go; rt.lulu.obj.rotation.y = 0; rt.faceTo = { x: 0, z: 3.4 }; frame(rt, "judge");
        for (let i = 0; i < 2; i++) tone(140, 0.09, "square", 0.14, 70, i * 0.22);
        await rt.say(JUDGE.name, M.open[S.n % M.open.length], o); if (rt.disposed) return null;
        const pts = pointsFor(C.kind, S.last.points), used = [], facts = C.facts.slice(); let sum = 0;
        // (ctx.guys: somebody who owes her one and knows the judge — said once, before the arguing: it's worth a good answer, or costs one)
        const G = ctx.guys; if (G && G.drop && !d.dropped && G.all && G.all().some(q => (q.does || []).includes("judge") && G.owes(q.id))) { d.dropped = 1; let r = null; try { r = await G.drop("judge", { name: JUDGE.name, emoji: JUDGE.emoji, color: JUDGE.color, person: J }); } catch (e) { console.error("[iltrouble] guys", e); } if (rt.disposed) return null; if (r) { sum += r.ok ? 3 : -1; log("name", { ok: !!r.ok }); } }
        for (let i = 0; i < pts.length; i++) {
            const p = pts[i], order = STYLES.slice().sort(() => Math.random() - 0.5), rows = order.map(s => [p.a[s], s]), B = facts.length ? BENCH.find(b => b.id === facts[0]) : null; if (B) rows.unshift([`“${B.fact}”`, "fact"]);
            J.p.act && J.p.act("point"); let k = await rt.choose(JUDGE.name, p.say, rows.map(r => r[0]), o); if (rt.disposed) return null; if (k < 0) k = 0; const style = rows[k][1]; if (style === "fact") facts.shift();
            const gap = V.force.gap || await breath(rt, i); if (rt.disposed) return null;
            const r = score({ mood: C.mood, style, point: p, used, worn: S.last.styles }, gap); sum += r.n; used.push(style); log("argued", { point: p.id, style, gap, n: r.n });
            const says = style === "fact" ? B.hit : pick(REPLY[r.why.includes("again") ? "again" : r.why.includes("over") && !M.fight ? "over" : r.why.includes("weak") ? "weak" : r.why.includes("mood") ? "mood" : r.why.includes("sour") ? "sour" : r.why.includes("lastTime") ? "lastTime" : gap === "late" ? "late" : gap === "in" ? "in" : "ok"]);
            J.p.act && J.p.act(r.n >= 2 ? "laugh" : r.n >= 1 ? "nod" : r.n < 0 ? "no" : "shrug"); if (r.n >= 2) rt.burst({ x: 0, y: 1.75, z: 3.1 }, ["#FFD54F", "#FFF59D"], 12, 1.8, 0.05);
            await rt.say(JUDGE.name, says, o); if (rt.disposed) return null;
        }
        S.last = { points: pts.map(p => p.id), styles: used.filter(s => s !== "fact") }; save(); const v = V.force.verdict || verdict(sum, C.word || 0); log("verdict", { v, sum, word: C.word }); for (let i = 0; i < 3; i++) tone(140, 0.09, "square", 0.14, 70, i * 0.16);
        if (v === "free") { J.p.act && J.p.act("wave"); await rt.say(JUDGE.name, pick(VERDICT.free), o); if (rt.disposed) return null; }
        return v;
    } finally { d.play = null; if (!rt.disposed) { up(rt); rt.busy = !!rt.active; } }
}
