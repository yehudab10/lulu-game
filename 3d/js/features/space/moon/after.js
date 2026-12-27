// features/space/moon/after.js: 📰 what it changes down here that she had lunch on the moon: what people say, what Ima writes, a checkered spot on the moon in the sky, a stone on her shelf. Light, there from the start; everybody speaks
// through the door they already speak by (as space/after/people.js does), each line once, for a few days. An ordinary flight says what it always said.
import { ctx, on, hook } from "../../../core/ctx.js";
import { saveSoon } from "../../../core/save.js";
import { HOOKS as CROWD } from "../../homes/crowd.js";
import { current } from "../../interiors/engine.js";
import { moonTex } from "../../atmos/common.js";
import { Kit, BUILD } from "../../decor/props.js";
import { optOf, slotById } from "../../decor/data.js";
import { say as getzel, fieldDebug } from "../../roadster/field.js";
import { LD } from "../ways/load.js";
import { SWITCH } from "./moon-data.js";
import { AFTER as A, DAYS, STONE } from "./there-data.js";

export const MA = { S: null, api: null, t: 0, drawn: false, last: null, roll: Math.random, now: () => Date.now() };
const DAY = 86400000, W = () => MA.S.w, quiet = () => !MA.api || !MA.api.live() || ctx.space.clock.rest();
const news = days => !!MA.S && !quiet() && MA.S.n > 0 && W().last > 0 && MA.now() - W().last < days * DAY && MA.now() >= W().last - DAY;
const look = v => { const L = [].concat(A[v] || []), S = W().said; const i = L.findIndex((x, k) => !S.includes(v + k)); return i < 0 ? null : [v + i, L[i]]; };
const say = v => { const q = look(v); if (!q) return null; W().said.push(q[0]); MA.last = { voice: v, t: q[1] }; saveSoon(); return q[1]; };

/** What somebody at the site has for her instead of hello (asked more than once while she stands there: the same line, spent once). */
const word = { id: "", at: -9, t: "" };
export const hello = id => { if (word.id === id && Math.abs(ctx.time - word.at) < 20) return word.t; if (!news(DAYS.street) || !A[id]) return null; const t = say(id); if (t) Object.assign(word, { id, at: ctx.time, t }); return t; };
const passer = { at: -9, t: "" }, DOORS = [["pizza", "pizza", "shopsPizza", ["server"]], ["baker", "baker", "shopsBakery", ["server"]], ["desk", "desk", "police", ["deskcop"]]];
function wire() {
    const prev = CROWD.sayHi; CROWD.sayHi = (p, town) => { if (p.look !== "kid" && news(DAYS.street) && MA.roll() < 0.3) { const t = say("street"); if (t) return t; } return prev ? prev(p, town) : null; };
    if (ctx.react && ctx.react.addLine) ctx.react.addLine({ when: () => news(DAYS.street) && !!look("street"), get line() { if (Math.abs(ctx.time - passer.at) > 2) { passer.at = ctx.time; passer.t = say("street") || passer.t; } return passer.t; } });
    if (ctx.connect && ctx.connect.add) { for (const [v, who, where, person] of DOORS) ctx.connect.add({ id: "moon:" + v, who, where, person, cap: { days: 2 }, when: () => news(DAYS.room) && !!look(v), line: () => say(v) || "", effect() {}, knows: () => A.knows }); ctx.connect.add({ id: "moon:stone", who: "ima", where: "luluHome", person: ["ima"], cap: { days: 1 }, when: () => !quiet() && !!W().stone && !!look("stone"), line: () => say("stone") || "", effect() {}, knows: () => A.knows }); }
    if (ctx.houseHours && ctx.houseHours.words) ctx.houseHours.words.unshift(() => { if (!news(DAYS.dinner) || W().dinner === MA.S.n) return ""; const q = say("dinner"); if (!q) return ""; W().dinner = MA.S.n; saveSoon(); return { line: q[0], then: q[1] }; });
    if (ctx.hustle && ctx.hustle.radio && ctx.hustle.radio.topical) ctx.hustle.radio.topical(st => (st && st.id === "talk" && news(DAYS.radio) && MA.roll() < 0.5 ? say("radio") : null));
}

// ── Ima writes, and Mr. Vayter ──
on("space:home", e => {
    if (!e || e.to !== "moon" || e.how !== "home" || !MA.S) return; const first = MA.S.n === 1; MA.t = 20 + MA.roll() * 8; MA.v = first ? 95 : 0;
    // (the ordinary text about "up there" isn't sent on top: after's own clock is set in this same event, a moment later)
    Promise.resolve().then(() => { try { ctx.space.after.debug.W.t = 0; } catch (x) { /* no such part */ } spot(); });
});
hook("tick", dt => {
    if (!MA.S || !(MA.t > 0 || MA.v > 0 || (MA.g = (MA.g || 0) - dt) < 0)) return; if (MA.g < 0) { MA.g = 1.5; field(); }
    if (quiet() || !["playing", "footRun"].includes(ctx.state) || ctx.dialogOpen || (ctx.space.ride && ctx.space.ride.busy)) return;
    if (MA.t > 0 && (MA.t -= dt) <= 0) { const t = say("ima"); if (t) try { ctx.phone.text({ from: "IMA", emoji: "👩", msg: t, dur: 5 }); } catch (e) { /* no phone */ } }
    if (MA.v > 0 && (MA.v -= dt) <= 0) try { ctx.phone.text({ from: "Mr. Vayter", emoji: "🛰️", msg: A.vayter, dur: 6 }); } catch (e) { /* no phone */ }
});
/** Getzel, when she comes by his field: he counts. */
function field() { if (!news(14) || !look("getzel")) return; const m = fieldDebug.B.man, p = ctx.state === "footRun" ? ctx.foot.pos : ctx.state === "playing" && ctx.car.speed < 14 ? ctx.car.pos : null; if (!m || !p || !MA.S.met || MA.hit === MA.S.n) return; if (Math.hypot(m.obj.position.x - p.x, m.obj.position.z - p.z) < 18) { MA.hit = MA.S.n; getzel(say("getzel"), 6); } }

// ── the moon in the sky has a tablecloth on it ──
/** Four by four checks of a tablecloth on the disc everybody sees at night (only on her screen, only since she left one there). The disc is so bright that a cloth's own red burns out to white: this one is nearly black, and comes out a pale violet. */
export function spot() { if (MA.drawn || !MA.S || !MA.S.ate) return false; const t = moonTex(), c = t.image; if (!c || !c.getContext) return false; const g = c.getContext("2d"), s = c.width / 128, x = 67, y = 64, n = 4, q = 8; g.save(); g.scale(s, s); g.translate(x, y); g.rotate(-0.2); g.fillStyle = "#A8685C"; g.fillRect(-0.8, -0.8, n * q + 1.6, n * q + 1.6); g.fillStyle = "#480000"; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2 === 0) g.fillRect(i * q, j * q, q, q); g.restore(); t.needsUpdate = true; return (MA.drawn = true); }

// ── the stone ──
/** A stone that looks like a potato. (x, y, z = the middle of its foot) */
export function potato(k, x, y, z, s = 1) { k.ball(0.07 * s, "#8C8A86", x, y + 0.052 * s, z, { sx: 1.35, sy: 0.78, rz: 0.12 }, 14); k.ball(0.05 * s, "#96948F", x + 0.042 * s, y + 0.058 * s, z + 0.012 * s, { sx: 1.1, sy: 0.86 }, 12); for (const [a, b, c] of [[-0.05, 0.075, 0.048], [0.01, 0.05, 0.068], [0.066, 0.078, 0.044], [-0.02, 0.1, 0.03]]) k.ball(0.008 * s, "#5E5C59", x + a * s, y + b * s, z + c * s, { sz: 0.5 }, 6); }
if (SWITCH.on) { const S = slotById("shelf"), G = BUILD.inside.shelf; if (S && G && !optOf(S, STONE.id)) { S.opts.push({ id: STONE.id, icon: "🥔", name: STONE.name, price: 0, earned: true, desc: STONE.desc }); G[STONE.id] = k => { k.cyl(0.13, 0.15, 0.05, "#5D4037", 2.4, 0.595, -2.5, {}, 18); potato(k, 2.4, 0.62, -2.5, 2.2); }; } }
export function stone() { const w = W(); if (w.stone) return false; w.stone = 1; try { ctx.decor.grant("shelf", STONE.id); } catch (e) { /* no house */ } saveSoon(); return true; }
on("interior:enter", e => { if (!e || e.id !== "luluHome" || !MA.S || !W().stone || !MA.api.live() || (ctx.party && ctx.party.active)) return; const rt = current(); if (!rt || !rt.def || rt.def.id !== e.id) return; try { const k = new Kit(); potato(k, 8.86, 1.67, -2.44, 1.1); const g = k.build("Moon_potato"); g.traverse(o => { if (o.isMesh) rt.own(o.geometry); }); rt.add(g); } catch (x) { console.warn("[space moon] shelf", x); } });

export function init(S, api) { MA.S = S; MA.api = api; if (!SWITCH.on) return; on("boot", () => { LD.then.push(m => { const was = m.FK.sore; m.FK.sore = id => (was && was(id)) || hello(id); }); setTimeout(() => { try { wire(); spot(); } catch (e) { console.error("[space moon] after", e); } }, 160); }); }
export const afterDebug = { MA, hello, say, look, news, spot, stone, field, wire };
