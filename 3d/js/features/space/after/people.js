// features/space/after/people.js: 👋 how people greet her when she has been up: on the street, over a counter, at home, at dinner, on the talk station. Everybody through the door they already speak by; each has a line once.
import { ctx, on } from "../../../core/ctx.js";
import { saveSoon } from "../../../core/save.js";
import { HOOKS as CROWD } from "../../homes/crowd.js";
import * as R from "./rules.js";
import { TUNE, STREET, ROOMS, TEXT, DINNER, RADIO, FOUND } from "./after-data.js";

export const P = { S: null, quiet: () => true, now: () => Date.now(), roll: Math.random, last: null };
const news = days => !P.quiet() && R.fresh(P.S.last, days, P.now());
const say = (voice, table, o) => { const t = R.next(voice, table, P.S.last, P.S.said, o); if (t) { P.last = { voice, t }; saveSoon(); } return t; };

/** A passer-by who brings it up without being asked (react asks `when` often and reads the line only when somebody says it). */
const street = { at: 0, line: "" };
const passing = () => { street.line = R.next("street", STREET, P.S.last, P.S.said.slice(), { any: false }) || ""; return !!street.line; }, passed = () => { if (ctx.time - street.at > 2 || ctx.time < street.at) { street.at = ctx.time; street.line = say("street", STREET, { any: false }) || street.line; } return street.line; };
const DOORS = [["pizza", "pizza", "shopsPizza", ["server"]], ["baker", "baker", "shopsBakery", ["server"]], ["sol", "sol", "bar", ["bartender"]], ["desk", "desk", "police", ["deskcop"]], ["clerk", "clerk", "clothesShop", ["clerk"]], ["ima", "ima", "luluHome", ["ima"]]];
export function wire() {
    const prev = CROWD.sayHi; CROWD.sayHi = (p, town) => { if (news(TUNE.street) && p.look !== "kid" && P.roll() < TUNE.hi) { const t = say("street", STREET, { any: false }); if (t) return t; } return prev ? prev(p, town) : null; };
    if (ctx.react && ctx.react.addLine) ctx.react.addLine({ when: () => news(TUNE.street) && passing(), get line() { return passed(); } });
    // (a counter: `said` is spent only when they really say it, so `when` only looks)
    if (ctx.connect && ctx.connect.add) for (const [id, who, where, person] of DOORS) ctx.connect.add({ id: "space:" + id, who, where, person, cap: { days: 2 }, when: () => news(TUNE.room) && !!R.next(id, ROOMS[id], P.S.last, P.S.said.slice(), {}), line: () => say(id, ROOMS[id], {}) || "", effect() {}, knows: () => (P.S.n === 1 ? "She went up once. They still talk about it." : `She went up ${P.S.n} times. They stopped counting. No, they didn't.`) });
    // (something from the rocket place's shop: Ima finds it, the next time she's home)
    on("space:souvenir", e => { const id = e && e.id; if (!P.S || !FOUND[id] || P.S.got.includes(id) || P.S.said.includes("found:" + id)) return; P.S.got.push(id); saveSoon(); });
    if (ctx.connect && ctx.connect.add) ctx.connect.add({ id: "space:found", who: "ima", where: "luluHome", person: ["ima"], cap: { days: 1 }, when: () => !P.quiet() && !!P.S.got.length, line: () => { const id = P.S.got.shift(); if (!id) return ""; P.S.said.push("found:" + id); P.last = { voice: "ima", t: FOUND[id] }; saveSoon(); return FOUND[id]; }, effect() {}, knows: () => "She buys things at the rocket place. Her mother finds them." });
    if (ctx.houseHours && ctx.houseHours.words) ctx.houseHours.words.unshift(() => { const l = P.S.last; if (!news(TUNE.dinner) || P.S.dinner === l.n) return ""; const w = R.next("dinner", DINNER, l, P.S.said, { any: false }); if (!w) return ""; P.S.dinner = l.n; saveSoon(); return w[1] ? { line: w[0], then: w[1] } : w[0]; });
    if (ctx.hustle && ctx.hustle.radio && ctx.hustle.radio.topical) ctx.hustle.radio.topical(st => (st && st.id === "talk" && news(TUNE.radio) && P.roll() < TUNE.radioOdds ? say("radio", RADIO, { any: false }) : null));
}
/** She has a jar, and it has been at home long enough for Ima. */
const jarred = () => P.S.n >= 2 && !P.S.said.includes("ima:jar:0");
/** Ima writes a little after she's on the grass (or didn't leave at all). */
export function text(l, back) { const t = back ? TEXT.back[0] : jarred() && l.n % 2 === 0 ? (P.S.said.push("ima:jar:0"), ROOMS.ima.jar[0]) : R.next("text", TEXT, l, P.S.said, { any: false, again: true }); if (!t) return ""; try { ctx.phone.text({ from: "IMA", emoji: "👩", msg: t, dur: 5 }); } catch (e) { /* no phone */ } P.last = { voice: "text", t }; saveSoon(); return t; }
