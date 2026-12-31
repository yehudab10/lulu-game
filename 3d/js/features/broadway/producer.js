// features/broadway/producer.js — 🎬 LULU PRESENTS. Morty Schmaltz owns the building and a drawer full of plays. She picks one, a lead, a set and how loud to be about it, pays,
// and it opens (shows/hers.js on the same stage: she's in it if she cast herself, else she stands at the back and suffers). The critic, a run that fades, a box of money
// at Bluma's. And what Morty calls "the other paperwork": the envelope, tickets that aren't, a house that's full and empty, a box for somebody important. Numbers: hershow.js.
import { ctx, emit, on } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import { dissolve } from "../../core/transition.js";
import { payCareer } from "../careers/engine.js";
import { S, R, state } from "./room.js";
import { force } from "./clock.js";
import { put, score, SHOWS } from "./shows/index.js";
import { PLAYS, hers } from "./shows/hers.js";
import * as M from "./hershow.js";
import * as Stage from "./onstage.js";
import { auto } from "./play.js";
import { SFX, applause } from "./sound.js";

export const WHO = "Morty Schmaltz (owns the place)";
const pick = a => a[Math.floor(Math.random() * a.length)], fmt = n => Math.round(n).toLocaleString("en-US"), day = () => Math.floor(Date.now() / 86400000);
export const D = { r1: null, r2: null, roll: null, err: null };
const roll = () => (D.roll != null ? D.roll : Math.random());
const row = p => PLAYS.find(x => x.id === p) || PLAYS[0];
/** Her show while it runs (S.prod: { id, lead, set, stars, total, at (ms), got, noise, over }). */
export const running = () => { const p = S.prod; return p && !p.over && M.days(p.at, Date.now()) < M.RUN ? p : null; };
export const box = () => { const p = S.prod; if (!p) return 0; return Math.max(0, M.taken(p.total, p.over ? p.over - 1 : M.days(p.at, Date.now())) - p.got); };
/** What the marquee says between the others. */
export const bulbs = () => { const p = running(); return p ? { a: row(p.id).title.toUpperCase(), b: p.stars >= 3 ? `LULU PRESENTS · "${row(p.id).quote}"` : "LULU PRESENTS · SEATS AVAILABLE" } : null; };
export function mount(p) { const P = row(p.id); put("hers", { id: "hers", title: P.title, bulbs: P.title.toUpperCase(), sub: "LULU PRESENTS", dry: true, len: 0, make: () => hers(P, M.SETS[p.set].k, ["Lulu", "Fraydel Fink", "Hershel"][p.lead | 0]) }); SHOWS.hers.len = score("hers").len; return P; }
export function part(P) { const wrong = [...P.a, ...P.z].filter(r => r[0] === "star" && r[3]); return { who: "star", name: "the lead", wear: ["boa", "flower"], every: 2, say: `Your show, your lead, your problem. ${P.title}. Break something. Not the door, the door's rented.`, segs: S_ => [[1.5, S_.len - 13.2]], lines: wrong.map((r, i) => [{ test: s => s === r[1] }, r[3], i ? "c" : "b", i ? "That's not what she says at home." : "She means something else. She wrote it. She should know."]) }; }

/** Rows at Bluma's (onstage.js › bluma asks). */
export function extras(rt) {
    const out = [], b = box(), p = running(); if (b > 0) out.push([`My show's box · ${fmt(b)} 💰`, () => collect(rt)]); if (p) out.push(["My show…", () => mine(rt)]); else if (S.due && row(S.due.id)) out.push(["It's my opening night", () => opening(rt, S.due, true)]); else out.push(["I want my OWN show", () => pitch(rt)]); return out;
}
const say = (rt, t, e = "🎩") => rt.say(WHO, t, { emoji: e });
export function take() { const b = box(); if (b > 0) { S.prod.got += b; addCoins(b, "her show's box"); saveSoon(); emit("broadway:box", { coins: b }); } return b; }
async function collect(rt) { const b = take(), p = S.prod, left = p.total - p.got; return rt.say(Stage.WHO, `${fmt(b)}. Count it. I did, twice, it doesn't grow. ${running() ? (left > 60 ? "A little less every night. That's a run. It runs away." : "It's down to family now. They come for the heat.") : "That's all of it. It closed. The goat went to a good home."}`, { emoji: "💰", person: rt.byId.bluma }); }

const HINT = { big: "This week they want NOISE. Somebody has to fall over something.", dry: "This week they want it quiet. Clever. They want to feel they got it first.", sweet: "This week everybody's sentimental. Somebody hugs, they cry, they buy a second ticket." };
async function pitch(rt) {
    if (ctx.scandal && ctx.scandal.herHeat && ctx.scandal.herHeat() > 0.55) return say(rt, "With your name in the paper like THAT? The seats would get up and leave. Let it blow over. Then we'll talk.", "📰");
    const o = {}, w = Math.floor(Date.now() / M.WEEK), off = (w * 5 + (S.puts || 0)) % PLAYS.length, L = [0, 1, 2].map(i => PLAYS[(off + i) % PLAYS.length]); await say(rt, `So you want to lose money in PUBLIC. Come, I've got a drawer. ${HINT[M.mood(Date.now())]}`);
    let i = await rt.choose(WHO, L.map(P => `${P.title}: ${P.say}`).join(" "), [...L.map(P => P.title), "Not now"], { emoji: "📜" }); if (!L[i]) return; const P = L[i]; o.id = P.id;
    i = await rt.choose(WHO, "Who's the lead?", [...M.LEADS.map(l => l.name + (l.cost ? ` · ${l.cost} 💰` : "")), "Not now"], { emoji: "🌟" }); if (!M.LEADS[i]) return; o.lead = i; await say(rt, M.LEADS[i].say);
    i = await rt.choose(WHO, "What's on the stage?", [...M.SETS.map(l => `${l.name} · ${fmt(l.cost)} 💰`), "Not now"], { emoji: "🔨" }); if (!M.SETS[i]) return; o.set = i;
    i = await rt.choose(WHO, "And who do we tell?", [...M.NOISE.map(l => l.name + (l.cost ? ` · ${l.cost} 💰` : "")), "Not now"], { emoji: "📣" }); if (!M.NOISE[i]) return; o.noise = i;
    const cost = M.costOf(o), again = before(); i = await rt.choose(WHO, `${P.title}. That's ${fmt(cost)}.${again ? " They've already seen a lot of you this week, I'm just saying." : ""} The critic from the Shmooze has row C. He likes an envelope. He also likes writing about envelopes.`, [`Open it · ${fmt(cost)} 💰`, `…and an envelope for the critic · ${fmt(cost + M.ENVELOPE.cost)} 💰`, "Not now"], { emoji: "🧾" }); if (!(i === 0 || i === 1)) return;
    if (!rt.pay(cost + (i ? M.ENVELOPE.cost : 0))) return say(rt, "With THAT? With that I can give you the curtain. Closed."); if (i) o.env = 1; S.due = Object.assign({}, o); saveSoon(); return opening(rt, o);
}
const before = () => (S.opens || (S.opens = [])).filter(t => Date.now() - t < M.WEEK).length;
/** Opening night. o: { id, lead, set, noise, env, quiet }. (paid already: S.due keeps it until the night is
 *  written down — called away, or the app shut, in the middle: the coins were gone and there was no show. `again` = such a night: with
 *  her in the lead it went on without her, half as good as it could be, so a bad night can't be played over.) */
export async function opening(rt, o, again = false) {
    const P = mount(o), me = M.LEADS[o.lead].id === "me"; let night = M.LEADS[o.lead].k; saveSoon();
    if (me && again) { night = 0.5; await watch(rt); } else if (me) { const r = await Stage.goOn(rt, { show: "hers", rung: Math.max(2, Stage.car().r), part: part(P), own: true, quiet: o.quiet }); night = r ? r.k : 0.1; } else { night = Math.max(0.05, Math.min(1, night + (roll() - 0.5) * 0.4)); await watch(rt); }
    let env = 0, caught = false; if (o.env) { if (roll() < M.ENVELOPE.odds) env = M.ENVELOPE.up; else { env = M.ENVELOPE.down; caught = true; } }
    const n = before(), res = M.open({ lead: o.lead, set: o.set, noise: o.noise, taste: P.taste, night, fame: Stage.fame(), ms: Date.now(), before: n, envelope: env }, D.r1 != null ? D.r1 : Math.random(), D.r2 != null ? D.r2 : Math.random());
    const left = box(); if (left) take(); S.opens = S.opens.filter(t => Date.now() - t < M.WEEK).concat(Date.now()); S.puts = (S.puts || 0) + 1; S.due = null; S.prod = { id: o.id, lead: o.lead, set: o.set, noise: o.noise, stars: res.stars, total: res.total, at: Date.now(), got: 0, over: 0 }; Stage.seen((me ? 9 : 5) * (0.3 + res.stars / 5), 92); saveSoon(); screen(); emit("broadway:opened", { id: o.id, stars: res.stars, total: res.total, caught }); emit("stat", { id: "ownShows", n: 1 }); if (caught) shame("LULU PAID FOR A GOOD REVIEW. WE KEPT THE ENVELOPE.");
    if (!o.quiet) { applause(1.6, 0.4); const st = res.stars === 0.5 ? "Half a star" : "★".repeat(Math.floor(res.stars)) + (res.stars % 1 ? "½" : "") || "No stars"; await rt.say("The Midwood Shmooze, page 9", caught ? `${st}. "The best thing in it was the envelope I was handed in the lobby. It's a nice envelope. It's in evidence."` : review(P, res.stars, st), { emoji: "🗞️" }); await say(rt, res.stars >= 4 ? "Do you hear that? That's a LINE. Outside! People! For US! Bluma will keep your box." : res.stars >= 2.5 ? "It'll run. It'll limp, but it'll run. Bluma keeps your box." : "You know what we do with a review like that? We put it on the marquee, very small. Bluma keeps your box. It's a small box."); }
    return Object.assign(res, { night, caught });
}
const review = (P, s, st) => `${st}. ` + (s >= 4.5 ? `"I came to hate it. I brought a pen for it. ${P.quote}. Go. Take your mother."` : s >= 3.5 ? `"I laughed twice and I don't laugh. ${P.quote}."` : s >= 2.5 ? `"It has a beginning and an end. In between there's a middle. The chairs are good."` : s >= 1.5 ? `"I looked at my watch. My watch was the better show."` : `"The fire exit was clearly marked. I was grateful to it."`);
/** She isn't in it: from the back of the house, the short of it. */
export async function watch(rt) {
    const B = rt.data.bw, len = SHOWS.hers.len; let t = 0; rt.busy = true; try { B.private = true; force.t = { show: "hers", t: 0, n: 950000 + (S.puts || 0) }; await new Promise(r => dissolve(r)); const c = {}; let skip = 0; B.role = { who: "star", play: {}, tick() { const a = B.st.A.star; if (a) { B.role.x = a.p.obj.position.x * 0.5; B.role.z = 7; } } }; rt.camFn = (r, dt, sn) => Stage.camera(r, dt, sn, c); document.body.classList.add("bw-seat");
        await rt.runMode({ up: "SKIP", update(r, dt, P) { t += dt * auto.speed; force.t = { show: "hers", t, n: 950000 + (S.puts || 0) }; if (P.back || P.confirm || P.interact) skip++; return t > len - 5 || skip > 1; } }); await new Promise(r => dissolve(r)); } finally { force.t = null; B.private = false; B.role = null; rt.camFn = null; rt.busy = false; document.body.classList.remove("bw-seat"); }
}
// ── a screen on the square, for a week ──
const AD_AT = "waist-east"; let up = false;
function screen() { const T = ctx.timessq, p = running(); if (!T || !T.show) return; const want = !!(p && p.noise === 2); if (want) { const P = row(p.id); up = T.show(AD_AT, { id: "hershow", art: "star", name: P.title.toUpperCase().slice(0, 18), line: "LULU PRESENTS", c1: P.col[1], c2: P.col[0], ink: "#FFFFFF", pat: 3 }) || up; } else if (up) { T.release(AD_AT); up = false; } }
on("timessq:built", () => setTimeout(screen, 400)); on("timessq:gone", () => { up = false; });

// ── the other paperwork ──
function shame(headline) { try { if (ctx.power && ctx.power.scandal) ctx.power.scandal({ head: headline, size: 1 }); } catch (e) { console.warn("[broadway] scandal", e); } }
function close(why) { const p = S.prod; if (!p || p.over) return; p.over = Math.max(1, Math.min(M.RUN, M.days(p.at, Date.now())) + 1); p.why = why; saveSoon(); screen(); emit("broadway:closed", { why }); }
/** One trick: → { ok, coins | cost, spared }. */
export function trick(id) {
    const T = M.TRICKS[id], b = S.bent || (S.bent = {}), k = M.risk(T, b[id], day()); if (roll() >= k.risk) { b[id] = { n: k.n + 1, day: day() }; const p = payCareer(T.coins, id === "fakes" ? "very similar tickets" : "a full, empty house"); saveSoon(); return { ok: true, coins: p.n }; }
    if (S.owed) { S.owed = 0; saveSoon(); return { ok: false, spared: true, cost: 0 }; } const cost = Math.min(wallet.coins, M.caughtCost(T, k.n)); if (cost) wallet.spend(cost); b[id] = { n: 0, day: day() }; saveSoon(); close(id); shame(id === "fakes" ? "TWO PEOPLE, ONE SEAT: LULU'S SHOW SOLD ROW C TWICE" : "SOLD OUT! NOBODY CAME! WHO PAID FOR LULU'S EMPTY HOUSE?"); return { ok: false, cost };
}
async function mine(rt) {
    const p = running(); if (!p) return; const P = row(p.id), d = M.days(p.at, Date.now()), i = await rt.choose(WHO, `${P.title}. Night ${d + 1}. ${d < 3 ? "They're still coming." : d < 8 ? "The back's a little empty. We call it airy." : "Last night there were nine. One was asleep. One was me."}`, [M.LEADS[p.lead].id === "me" ? "I'll go on tonight" : "Who else needs to know about this?", "The other paperwork…", "Not now"], { emoji: "🎩" });
    if (i === 0) { if (M.LEADS[p.lead].id !== "me") return say(rt, "Everybody who's coming knows. It's the others I can't reach."); mount(p); return Stage.goOn(rt, { show: "hers", rung: Math.max(2, Stage.car().r), part: part(P) }); }
    if (i !== 1) return; const j = await rt.choose(WHO, "I don't know anything. I'm only going to list some things I don't know.", ["Print row C twice", "Sell out an empty house", `A box for somebody important · ${M.BOX.cost} 💰`, "Not now"], { emoji: "🤫" });
    if (j === 0 || j === 1) { const id = j ? "empty" : "fakes", r = trick(id); if (r.ok) return say(rt, j ? `A man I've never met bought every seat. Nobody came. Best audience we ever had. ${r.coins} for you.` : `Two Mr. Kleins in one chair. They're cousins now. ${r.coins} for you.`, "💰"); if (r.spared) return say(rt, "There was a man at the door with a badge. Then his PHONE rang, and he saluted it, and he left. Who do you know?!", "📞"); SFX.gong && SFX.gong(); return say(rt, `${j ? "They counted the coats. There were no coats." : "Two Mr. Kleins. Not cousins. Row C is a BOXING ring."} We're closed, there's a fine, it's ${fmt(r.cost)}, and you're in the paper.`, "🚨"); }
    if (j === 2) { if (!rt.pay(M.BOX.cost)) return say(rt, "A box costs what a box costs. Even for a favor."); if (roll() < M.BOX.seen) { shame("WHO WAS IN LULU'S BOX? THE CAPTAIN SAYS HE LIKES THE THEATER"); return say(rt, "He came. He laughed. He also got photographed. Tomorrow you're both on page one.", "📸"); } S.owed = 1; saveSoon(); if (ctx.law && ctx.law.wanted > 0 && !ctx.law.chasing && ctx.law.clearHeat) { S.owed = 0; ctx.law.clearHeat("🎭 The captain loved the second act. He's forgotten what he was looking for."); } return say(rt, `Captain Ostrow. Second act, he CRIED. ${S.owed ? "He says if anything ever comes up with the… counting, it'll get lost." : "He says he's forgotten what he was looking for."}`, "🎖️"); }
}
/** Now and then: a scandal about her closes the show; a run that's over takes its picture down. */
export function tick() { const p = running(); if (p && ctx.scandal && ctx.scandal.herHeat && ctx.scandal.herHeat() > 0.7) close("scandal"); else if (!p && up) screen(); }
void R; void state; void pick;
