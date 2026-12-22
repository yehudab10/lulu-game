// features/bigidea/ideas.js — 📐 THE BIG IDEA, THE CONTRACT (roadmap 88). PURE: no ctx, no THREE, no DOM — the game, features/works,
// the tests and (one day) the relay read the same file. An idea is a SENTENCE of blocks (blocks.js); the PEOPLE want things
// (people.js); what happens is worked out here from the two. Nothing below knows any one idea.
//
//   Idea  = { v: 1, seed, do, what, where, how, opts }       ids of blocks.js + small numbers
//           opts (all optional): size 0 | 1 | 2 · tue 1 ("on Tuesdays") · permit "none" | "bent" (nothing = asked for)
//           · name (from a word list) · features/works' own (move, theme, speed, safety…): carried through untouched
//   World = { town?, mayor: "" | a town's id, rung 0–5, fame 0–3, fear 0–3, chest (the town's coins), nums: { rents… } }   all optional
//   Run   = an idea that has been started: { v, idea, id, b0, b, up, st, fights, had }
//           up 0–100 = who's winning · st: "on" (being fought over) → "stands" (it's here to stay) | "fell" (they won) | "done" (one day only)
//   A BEAT = a morning or an evening of the game's own day (≈ 15 minutes of play). Two make a day.
//
//   check(idea)               → "" (fine) or why it isn't a sentence     clean(raw) → a safe Idea or null (a save, a friend's note)
//   sentence(idea, world)     → the sentence     words(idea, world) → its blocks [{ slot, text }] for the screen
//   price(idea, world)        → { hers, town, keep: { hers, town }, brings, beats, till }
//   answer(idea, world)       → { for: [Voice], against: [Voice], risks, odds, start, push }      Voice = { who, name, icon, score, tag, say, fight?, how? }
//   start(idea, world, beat)  → a Run          step(run, world, beat) → { run, events, bill, till }   one beat later (never changes `run` itself)
//   acts(run, who, world)     → what she can do about one fight    act(run, who, act, world, roll) → { run, ok, say, cost }
//   change(idea, who, world)  → the same sentence with ONE block changed so that they're no longer against it
//   drift(nums, runs, world)  → { nums, said } the town's numbers a beat later
// WITH features/works (ci/works): an idea with needsWorks(idea) stands on a lot = its `where` (a WHERE row of kind "lot"; works adds
// its own with addWhere at load). bigidea keeps the Run and calls ctx.works.raise(idea, lot) when it starts, works shows it for
// price(idea).beats beats; run.st "stands" = opening day, "fell" = ctx.works.remove(id). opts.permit "none" / "bent" = no permit.
// Same idea + same world + same beat = the same answer on every machine. Change this file ONLY by adding to it.
import { DO, WHAT, WHERE, HOW, GROUP, KINDS, FEELS, REACH, SIZES, TUESDAYS, PERMIT, TAG_PUSH, NUMBERS, RIPPLES } from "./blocks.js";
import { INTERESTS, FIGHTS, RISKS } from "./people.js";
export { DO, WHAT, WHERE, HOW, KINDS, NUMBERS, INTERESTS, FIGHTS, RISKS, RIPPLES };

export const V = 1;
export const TUNE = {
    list: 3,                               // how many voices on each side are shown (all of them count)
    care: 0.9,                             // below this somebody shrugs and says nothing
    lift: 1.5, drag: 1.1,                 // how much a voice for / against moves the start
    help: 0.3,                            // what a voice for it adds each beat while it's being decided
    push: [0.35, 1.3],                     // a fight's push × (how much they mind it / 3.6), inside these
    luck: 40,                              // how much the mood that week matters (± half of it)
    maxFights: 4,                          // so many fight; the rest only talk
    payback: 240,                          // beats till a shop she paid for has earned back what SHE paid (a rate on her own coins, never on others')
    more: 0.94,                            // each further shop earns this × the one before (golden rule 14: always more, a little less each)
    pull: 0.25,                            // how fast the town's numbers move to where they're pushed
    act: { talk: 0, pay: 60, lean: 0 },
};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const r1 = x => Math.round(x * 10) / 10;
const has = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k);
/** A seeded number 0–1 from anything (the same on every machine). */
export function roll(...parts) {
    let h = 2166136261;
    for (const c of parts.join("|")) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pickOf = (list, ...seed) => list[Math.floor(roll(...seed) * list.length) % list.length];

// ── the sentence ─────────────────────────────────────────────────────────────────────────────────────────────
/** features/works adds a lot: addWhere("coney:extra", { town, kind: "lot", card, say, tags }). Additive; the same id = the same lot. */
export function addWhere(id, row) { if (typeof id === "string" && row && row.town && row.say) WHERE[id] = Object.assign({ kind: "lot", tags: [], card: row.say }, row); return WHERE[id] || null; }
/** The town (or "") she's the mayor of → is this idea in it? */
export const mayorOf = (idea, world) => !!(world && world.mayor && WHERE[idea.where] && WHERE[idea.where].town === world.mayor);
export const canSize = idea => /^an? /.test((WHAT[idea.what] || {}).a || "") && ["fund", "open", "build", "throw"].includes(idea.do) && WHAT[idea.what].kind !== "service";
export const canTue = idea => ["freeze", "cut", "free", "ban", "allow", "guard"].includes(idea.do);
/** Does something have to be built for it? (features/works raises it) */
export const needsWorks = idea => !!(DO[idea.do].needs === "works" || (KINDS[WHAT[idea.what].kind] || {}).works || WHERE[idea.where].kind === "lot");
/** Do these three go together? */
export function fits(d, w, p) {
    const D = DO[d], T = WHAT[w], P = WHERE[p];
    return !!(D && T && P && D.kinds.includes(T.kind) && D.at.includes(P.kind) && KINDS[T.kind].at.includes(P.kind) && (!T.towns || T.towns.includes(P.town)));
}
export function check(idea) {
    if (!idea || typeof idea !== "object") return "no idea";
    if (!has(DO, idea.do)) return "do"; if (!has(WHAT, idea.what)) return "what"; if (!has(WHERE, idea.where)) return "where"; if (!has(HOW, idea.how)) return "how";
    if (!fits(idea.do, idea.what, idea.where)) return "doesn't go together";
    const o = idea.opts || {};
    if (o.size != null && !(SIZES[o.size] && (o.size === 1 || canSize(idea)))) return "size";
    if (o.tue && !canTue(idea)) return "tue";
    if (o.permit && !(has(PERMIT, o.permit) && needsWorks(idea))) return "permit";
    return "";
}
/** Anything (a save, a friend's note) → a legal Idea with only what belongs in it, or null. */
export function clean(raw) {
    if (!raw || typeof raw !== "object") return null;
    const o = raw.opts && typeof raw.opts === "object" ? raw.opts : {}, opts = {};
    for (const k of Object.keys(o).slice(0, 12)) { const v = o[k]; if (k.length <= 12 && ((typeof v === "number" && isFinite(v)) || (typeof v === "string" && v.length <= 40))) opts[k] = v; }
    const idea = { v: V, seed: (Number(raw.seed) >>> 0) || 1, do: raw.do, what: raw.what, where: raw.where, how: raw.how, opts };
    if (check(idea)) { delete opts.size; delete opts.tue; delete opts.permit; }
    return check(idea) ? null : idea;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
/** The thing as this sentence names it. */
export function thing(idea) {
    const T = WHAT[idea.what], s = T[DO[idea.do].form] || T.the, z = SIZES[(idea.opts || {}).size == null ? 1 : idea.opts.size];
    return (z && z.word && canSize(idea) ? s.replace(/^an? /, "a " + z.word + " ") : s) + (DO[idea.do].after ? " " + DO[idea.do].after : "");
}
export function howSay(idea, world) {
    const H = HOW[idea.how], g = GROUP[idea.do], S = H.not && !mayorOf(idea, world) ? H.not : H.say;
    return S[g] || S.any;
}
export function words(idea, world) {
    const o = idea.opts || {}, L = [{ slot: "do", text: DO[idea.do].word.toLowerCase() }, { slot: "what", text: thing(idea) }, { slot: "where", text: WHERE[idea.where].say }];
    if (o.tue) L.push({ slot: "tue", text: TUESDAYS.say });
    L.push({ slot: "how", text: howSay(idea, world) });
    if (o.permit) L.push({ slot: "permit", text: PERMIT[o.permit] });
    return L;
}
export const sentence = (idea, world) => "I'm going to " + words(idea, world).map(w => w.text).join(" ") + ".";

// ── what there's more of, and less of ────────────────────────────────────────────────────────────────────────
/** More of the thing (+) or less (−) afterwards (a free service is MORE of it; a free price is a price gone). */
export const signOf = idea => { const D = DO[idea.do], k = (D.signs || {})[(WHAT[idea.what] || {}).kind]; return k == null ? D.sign : k; };
/** An idea → { tag: how much more (+) or less (−) }. */
export function effects(idea, world) {
    const D = DO[idea.do], T = WHAT[idea.what], P = WHERE[idea.where], H = HOW[idea.how], o = idea.opts || {}, e = {};
    const add = (tags, k) => { for (const t in tags) e[t] = (e[t] || 0) + tags[t] * k; };
    const k = (SIZES[o.size == null ? 1 : o.size] || SIZES[1]).tags * (o.tue ? TUESDAYS.tags : 1);
    add(T.tags, signOf(idea) * k); add(D.adds, o.tue ? 0.6 : 1); add(H.adds, 1);
    if (H.forged && !mayorOf(idea, world)) add(H.forged.adds, 1);
    if (o.permit) add({ shady: o.permit === "none" ? 1.5 : 1 }, 1);
    for (const f of P.tags) for (const t in FEELS[f] || {}) if (e[t]) e[t] *= FEELS[f][t];
    e.fresh = 1;
    for (const t in e) { e[t] = r1(e[t]); if (!e[t]) delete e[t]; }
    return e;
}
/** An idea that stands → how far it pushes each of the town's numbers. */
export function pushes(idea, world) {
    const D = DO[idea.do], T = WHAT[idea.what], o = idea.opts || {}, out = {};
    const k = (SIZES[o.size == null ? 1 : o.size] || SIZES[1]).tags * (o.tue ? TUESDAYS.tags : 1) * (REACH[WHERE[idea.where].kind] || 1);
    for (const n in T.push) out[n] = (out[n] || 0) + T.push[n] * signOf(idea) * k;
    for (const src of [D.adds, HOW[idea.how].adds, HOW[idea.how].forged && !mayorOf(idea, world) ? HOW[idea.how].forged.adds : {}]) for (const t in src) for (const n in TAG_PUSH[t] || {}) out[n] = (out[n] || 0) + TAG_PUSH[t][n] * src[t] * 0.6;
    for (const n in out) { out[n] = clamp(r1(out[n]), -30, 30); if (!out[n]) delete out[n]; }
    return out;
}

// ── what it costs ────────────────────────────────────────────────────────────────────────────────────────────
const five = x => (x <= 0 ? 0 : Math.max(20, Math.round(x / 5) * 5));      // (nothing is free: a sign costs a sign)
export const isBusiness = idea => ["open", "build", "buy"].includes(idea.do) && ["shop", "ride", "rival"].includes(WHAT[idea.what].kind);
export function price(idea, world) {
    const D = DO[idea.do], T = WHAT[idea.what], H = HOW[idea.how], o = idea.opts || {};
    const k = (SIZES[o.size == null ? 1 : o.size] || SIZES[1]).cost * (o.tue ? TUESDAYS.cost : 1) * (REACH[WHERE[idea.where].kind] === 1 ? 1 : 0.7);
    const all = T.cost * D.cost * k, keep = T.keep * D.keep * k, shop = isBusiness(idea);
    const hers = five(all * H.pay), town = five(all * (H.chest || 0));
    return {
        hers, town,
        keep: { hers: shop ? 0 : Math.round(keep * H.pay), town: Math.round(keep * (H.chest || 0)) },       // each beat, while it stands (a shop pays its own way)
        brings: idea.do === "tax" ? Math.round(T.cost * 0.08 * k) : 0,                                         // into the TOWN's purse each beat, never hers
        beats: Math.max(1, Math.round(D.days * 2 * (o.size === 2 ? 1.5 : o.size === 0 ? 0.6 : 1))),             // till it's there
        till: shop ? Math.round(tillOf(hers, 0)) : 0,                                                                        // coins a beat from customers, once it stands
    };
}
/** Coins a beat from a business she put `paid` of her own coins into, when she already has `n` others. Always more, a little less each. */
export const tillOf = (paid, n) => Math.round((paid / TUNE.payback) * Math.pow(TUNE.more, Math.max(0, n | 0)) * 100) / 100;      // (≈ 1.7 % of what she put in for an hour of play: near a house, far under an honest hour)

// ── who's for it, who's against it ───────────────────────────────────────────────────────────────────────────
export const faceOf = (who, town) => { const I = INTERESTS[who]; return I ? (I.faces && I.faces[town]) || I.name : who; };
const lineOf = (l, idea, who) => (Array.isArray(l) ? pickOf(l, idea.seed, who, idea.do, idea.what, idea.where, "l") : l);
/** Everybody's mind: [Voice], the ones who care most first. */
export function voices(idea, world) {
    const e = effects(idea, world), town = WHERE[idea.where].town, T = WHAT[idea.what], out = [];
    for (const who in INTERESTS) {
        const I = INTERESTS[who];
        if ((I.towns && !I.towns.includes(town)) || (I.office && mayorOf(idea, world))) continue;
        let score = 0; const parts = [];
        for (const t in I.want) if (e[t]) { const s = e[t] * I.want[t][0]; score += s; parts.push([s * (T.tags[t] ? 2 : DO[idea.do].adds[t] ? 1.3 : 1), t]); }      // (people talk about the thing before the way it's done)
        score = r1(score);
        if (!score) continue;
        const side = Math.sign(score), top = parts.filter(p => Math.sign(p[0]) === side).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))[0];
        const tag = top[1], less = e[tag] < 0 ? 1 : 0;
        const own = T.say && T.say[who], mine = Array.isArray(own) ? own[signOf(idea) < 0 ? 1 : 0] : own;
        const say = mine || (I.lines ? pickOf(I.lines, idea.seed, who, idea.do, idea.what, idea.where) : lineOf(I.want[tag][1 + less], idea, who));
        const v = { who, name: faceOf(who, town), group: I.who, icon: I.icon, score, tag, less: !!less, say, fill: !!I.fill };
        if (score < 0) { v.fight = pickOf(I.fight, idea.seed, who, idea.do, idea.what, idea.where, idea.how); v.how = FIGHTS[v.fight].how; }
        out.push(v);
    }
    return out.sort((a, b) => Math.abs(b.score) - Math.abs(a.score));
}
function sides(idea, world) {
    const all = voices(idea, world), side = s => {
        const real = all.filter(v => Math.sign(v.score) === s && !v.fill && Math.abs(v.score) >= TUNE.care);
        const L = real.length >= 2 ? real : real.concat(all.filter(v => Math.sign(v.score) === s && v.fill));      // (there's always somebody)
        const first = L.find(v => v.tag === "shady");
        return first ? L.filter(v => v === first || v.tag !== "shady").concat(L.filter(v => v !== first && v.tag === "shady")) : L;      // (one of them about HOW she does it is enough; then the rest)
    };
    return { yes: side(1), no: side(-1) };
}
const nameIn = (s, name) => String(s).split("{name}").join(name);
/** What could go wrong with it, said before she does it. */
export function risksOf(idea, world) {
    const e = effects(idea, world), may = mayorOf(idea, world);
    return Object.keys(RISKS).filter(k => { const w = RISKS[k].when; return w.tag ? (e[w.tag] || 0) >= w.over : w.how.includes(idea.how) && (w.mayor == null || w.mayor === may); }).map(k => ({ id: k, say: RISKS[k].say, p: RISKS[k].p }));
}
/** How far it starts, 0–100: how she does it, who she is, who's with her. */
export function startAt(idea, world, S) {
    const H = HOW[idea.how], w = world || {}, s = S || sides(idea, world), sum = l => l.reduce((a, v) => a + Math.min(5, Math.abs(v.score)), 0);
    let up = H.pull + (H.forged && !mayorOf(idea, world) ? H.forged.pull : 0);
    for (const k in H.by) up += H.by[k] * (k === "trust" ? ((w.nums || {}).trust || 0) : Math.max(0, w[k] || 0));
    return clamp(Math.round(up + sum(s.yes) * TUNE.lift - sum(s.no) * TUNE.drag), 6, 94);
}
export const ODDS = [[0.85, "It'll probably work."], [0.6, "It might well work."], [0.4, "It could go either way."], [0.15, "It'll be hard."], [0, "Nobody has ever pulled this off."]];
export const oddsSay = p => (ODDS.find(o => p >= o[0]) || ODDS[ODDS.length - 1])[1];
/** Her chance if she only starts it and walks away: it's played out, `n` times, with the real rules. */
export function odds(idea, world, n = 40) {
    let won = 0;
    for (let i = 0; i < n; i++) { let run = start(idea, world, 0, "odds" + i); for (let b = 1; b < 40 && run.st === "on"; b++) run = step(run, world, b).run; if (run.st !== "fell" && run.st !== "on") won++; }
    return won / n;
}
export function answer(idea, world, n) {
    const s = sides(idea, world), p = odds(idea, world, n);
    return { for: s.yes.slice(0, TUNE.list), against: s.no.slice(0, TUNE.list), counts: [s.yes.length, s.no.length], risks: risksOf(idea, world), start: startAt(idea, world, s), odds: p, say: oddsSay(p), push: pushes(idea, world) };
}

// ── a run: what happens, beat by beat ────────────────────────────────────────────────────────────────────────
export function start(idea, world, beat = 0, id = "") {
    const s = sides(idea, world), foes = s.no.slice(0, TUNE.maxFights);
    return {
        v: V, idea, id: id || String(idea.seed), b0: beat, b: beat, up: clamp(Math.round(startAt(idea, world, s) + (roll(id || idea.seed, idea.do, idea.what, "luck") - 0.5) * TUNE.luck), 4, 96), st: "on",
        help: r1(Math.min(6, s.yes.reduce((a, v) => a + Math.min(4, v.score), 0) * TUNE.help)),
        fights: foes.map((v, i) => ({ who: v.who, name: v.name, k: v.fight, at: beat + 1 + (i >> 1), left: FIGHTS[v.fight].beats, push: r1(FIGHTS[v.fight].push * clamp(-v.score / 3.6, TUNE.push[0], TUNE.push[1])), on: 0 })),
        had: [],
    };
}
export const beatsOf = idea => price(idea, null).beats;
/** One beat later. `beat` must be run.b + 1 or later (a longer time away counts as one beat: the world waits for her). */
export function step(run0, world, beat) {
    const run = Object.assign({}, run0, { fights: run0.fights.map(f => Object.assign({}, f)), had: run0.had.slice(), b: Math.max(run0.b + 1, beat | 0) }), ev = [], idea = run.idea, n = run.b - run.b0;
    const out = { run, events: ev, bill: { hers: 0, town: 0 }, brings: 0, till: 0 };
    if (run.st === "fell" || run.st === "done") return out;
    const P = price(idea, world);
    if (run.st === "stands") { out.bill = P.keep; out.brings = P.brings; out.till = P.till; return out; }
    let last = null;
    run.up += run.help;
    for (const f of run.fights) {
        if (!f.left || f.at > run.b) continue;
        const F = FIGHTS[f.k];
        if (!f.on) { f.on = 1; ev.push({ t: "fight", who: f.who, name: f.name, k: f.k, text: nameIn(F.starts, f.name) }); }
        run.up -= f.push * (0.3 + 1.4 * roll(run.id, idea.seed, run.b, f.who)); f.left--; last = f;
        if (run.up <= 0) break;
        if (!f.left) ev.push({ t: "over", who: f.who, name: f.name, k: f.k, text: nameIn(F.ends, f.name) });
    }
    if (run.up > 0) for (const R of risksOf(idea, world)) if (!run.had.includes(R.id) && roll(run.id, idea.seed, run.b, R.id) < R.p) {
        run.had.push(R.id); run.up -= RISKS[R.id].hit; ev.push({ t: "risk", id: R.id, tie: RISKS[R.id].tie, text: RISKS[R.id].then });
        if (run.up <= 0) break;
    }
    run.up = clamp(r1(run.up), 0, 100);
    if (run.up <= 0) { run.st = "fell"; for (const f of run.fights) f.left = 0; ev.push({ t: "fell", who: last ? last.who : "", k: last ? last.k : "", text: last ? nameIn(FIGHTS[last.k].win, last.name) : "It fell apart by itself." }); return out; }
    if (n >= P.beats && !run.fights.some(f => f.left)) {
        const once = !!DO[idea.do].once; run.st = once ? "done" : "stands";
        ev.push({ t: once ? "done" : "stands", text: once ? "It happened. People are still talking about it." : "They've stopped fighting it. It's just how things are now." });
    }
    return out;
}

// ── what she can do about a fight ────────────────────────────────────────────────────────────────────────────
/** The ways to answer one of them: [{ id, label, cost, p }]. p = how likely it is that it works (said in words on the screen). */
export function acts(run, who, world) {
    const f = run.fights.find(x => x.who === who && x.left), I = INTERESTS[who], w = world || {};
    if (!f || !I) return [];
    const N = I.nature, tried = f.tried || 0, L = [];
    const p = x => clamp(r1((x - tried * 0.12) * 100) / 100, 0.03, 0.97);
    L.push({ id: "talk", label: "Talk to them", cost: 0, p: p(N.talk + (w.fame || 0) * 0.06) });
    L.push({ id: "pay", label: "Pay them", cost: five(TUNE.act.pay + f.push * f.left * 6), p: p(N.pay + (w.rung || 0) * 0.04) });
    if (change(run.idea, who, world)[0]) L.push({ id: "change", label: "Meet them halfway", cost: 0, p: 1 });
    L.push({ id: "lean", label: "Lean on them", cost: 0, p: p(N.lean + (w.fear || 0) * 0.12) });
    return L;
}
export function act(run0, who, id, world, r, pick = 0) {
    const A = acts(run0, who, world).find(a => a.id === id);
    if (!A) return { run: run0, ok: false, say: "", cost: 0 };
    const run = Object.assign({}, run0, { fights: run0.fights.map(f => Object.assign({}, f)) }), f = run.fights.find(x => x.who === who);
    const ok = (r == null ? roll(run.id, run.b, who, id, f.tried || 0) : r) < A.p;
    f.tried = (f.tried || 0) + 1;
    if (id === "change") { const C = change(run.idea, who, world), idea = C[pick] || C[0]; run.idea = idea; f.left = 0; run.up = clamp(run.up + 4, 1, 100); return { run, ok: true, say: "", cost: 0, idea }; }
    if (ok) { f.left = 0; run.up = clamp(r1(run.up + (id === "talk" ? 6 : id === "pay" ? 3 : 0)), 1, 100); } else if (id === "lean") { f.push = r1(f.push * 1.4); f.left += 1; } else if (id === "pay") f.push = r1(f.push * 1.1);
    return { run, ok, say: "", cost: A.cost };
}
/** The same sentence with one block changed so that `who` isn't against it any more (≤ 3; the one that costs the idea least first). */
export function change(idea, who, world) {
    const score = i => { const v = voices(i, world).find(x => x.who === who); return v ? v.score : 0; }, now = score(idea), o = idea.opts || {}, L = [];
    if (now >= 0) return [];
    const tryIt = (part, block) => { const i = Object.assign({}, idea, part); i.opts = Object.assign({}, o, part.opts); if (i.opts.size != null && !canSize(i)) delete i.opts.size; if (i.opts.tue && !canTue(i)) delete i.opts.tue; if (!needsWorks(i)) delete i.opts.permit; if (!check(i)) { const s = score(i); if (s > -TUNE.care || ((block === "tue" || block === "size") && s > now * 0.6)) L.push([i, block, s]);      // (Tuesdays only, or a small one: it still stings, but it is halfway)
    } };
    if (canTue(idea) && !o.tue) tryIt({ opts: { tue: 1 } }, "tue");
    if (canSize(idea) && o.size !== 0) tryIt({ opts: { size: 0 } }, "size");
    if (o.permit) tryIt({ opts: { permit: undefined } }, "permit");
    for (const p in WHERE) if (p !== idea.where && WHERE[p].town === WHERE[idea.where].town) tryIt({ where: p }, "where");
    for (const h of ["own", "favour", "backers"]) if (h !== idea.how) tryIt({ how: h }, "how");
    for (const w in WHAT) if (w !== idea.what && WHAT[w].kind === WHAT[idea.what].kind) tryIt({ what: w }, "what");
    const seen = {};      // (one of each block, so the offers differ)
    return L.filter(x => !seen[x[1]] && (seen[x[1]] = 1)).slice(0, 3).map(x => { const i = x[0]; for (const k in i.opts) if (i.opts[k] === undefined) delete i.opts[k]; return i; });
}

// ── the town remembers ───────────────────────────────────────────────────────────────────────────────────────
/** The town's numbers a beat later: they move to where everything that stands pushes them, and home again when it's gone. */
export function drift(nums, runs, world) {
    const goal = {}, out = {}, said = [];
    for (const n in NUMBERS) goal[n] = 0;
    for (const run of runs || []) { const k = run.st === "stands" ? 1 : run.st === "on" ? 0.4 : 0; if (k) { const p = pushes(run.idea, world); for (const n in p) goal[n] += p[n] * k; } }
    const now = n => (nums && isFinite(nums[n]) ? nums[n] : 0);
    for (const id in RIPPLES) { const R = RIPPLES[id], x = now(R.when[0]); if (R.when[1] < 0 ? x <= R.when[1] : x >= R.when[1]) { said.push({ id, say: R.say }); for (const n in R.push) goal[n] += R.push[n]; } }
    for (const n in NUMBERS) { const g = 100 * Math.tanh(goal[n] / 100), d = (g - now(n)) * TUNE.pull; out[n] = clamp(r1(now(n) + (Math.abs(d) < 0.1 ? g - now(n) : d)), -100, 100); }
    return { nums: out, said };
}
/** One day's worth (a parade, a rumour): pushed once, then the town drifts home. */
export function bump(nums, idea, world) { const p = pushes(idea, world), out = Object.assign({}, nums); for (const n in p) out[n] = clamp(r1((out[n] || 0) + p[n]), -100, 100); return out; }

// ── the screen's helpers ─────────────────────────────────────────────────────────────────────────────────────
/** Every legal idea without opts, one by one (the every-sentence test; `o.works: false` = only what needs no building). */
export function* every(o = {}) {
    for (const d in DO) for (const w in WHAT) for (const p in WHERE) if (fits(d, w, p)) {
        const i = { v: V, seed: 1, do: d, what: w, where: p, how: "own", opts: {} };
        if (o.works === false && needsWorks(i)) continue;
        for (const h in HOW) yield Object.assign({}, i, { how: h, opts: {}, seed: 1 + Math.floor(roll(d, w, p, h) * 1e9) });
    }
}
/** What can stand in this slot (the rest of the sentence bends to it): ids. o: { town, works } */
export function choices(slot, idea, o = {}) {
    const ok = i => (o.works !== false || !needsWorks(i)), near = p => !o.town || WHERE[p].town === o.town;
    const any = (d, w, ps) => ps.some(p => fits(d, w, p) && ok({ do: d, what: w, where: p }));
    const ps = Object.keys(WHERE).filter(near);
    if (slot === "do") return Object.keys(DO).filter(d => Object.keys(WHAT).some(w => any(d, w, ps)));
    if (slot === "what") return Object.keys(WHAT).filter(w => any(idea.do, w, ps));
    if (slot === "where") return ps.filter(p => fits(idea.do, idea.what, p) && ok({ do: idea.do, what: idea.what, where: p }));
    if (slot === "how") return Object.keys(HOW);
    return [];
}
/** Put a card in its slot; the later blocks bend so that it's always a sentence. → a legal idea (a new seed) */
export function put(idea, slot, id, o = {}) {
    const i = Object.assign({}, idea, { [slot]: id, opts: Object.assign({}, idea.opts) });
    i.seed = 1 + Math.floor(roll(idea.seed, slot, id) * 1e9);
    if (slot === "do") { const L = choices("what", i, o); if (!L.includes(i.what)) i.what = pickOf(L, i.seed, "w"); }
    if (slot !== "how") { const L = choices("where", i, o); if (!L.includes(i.where)) { const same = L.filter(p => WHERE[p].town === WHERE[idea.where].town); i.where = pickOf(same.length ? same : L, i.seed, "p"); } }
    if (!canSize(i)) delete i.opts.size; if (!canTue(i)) delete i.opts.tue; if (!needsWorks(i)) delete i.opts.permit;
    return i;
}
/** 🎲 A whole sentence out of nothing. o: { town, works, how, where } */
export function surprise(seed, o = {}) {
    const ds = choices("do", null, o).filter(d => !o.where || Object.keys(WHAT).some(w => fits(d, w, o.where)));
    const i = { v: V, seed: 1 + Math.floor(roll(seed, "s") * 1e9), do: pickOf(ds, seed, "d"), opts: {} };
    const ws = choices("what", i, o).filter(w => !o.where || fits(i.do, w, o.where));
    i.what = pickOf(ws, seed, "w");
    i.where = o.where || pickOf(choices("where", i, o), seed, "p");
    i.how = o.how || pickOf(Object.keys(HOW), seed, "h");
    if (canTue(i) && roll(seed, "t") < 0.12) i.opts.tue = 1;
    if (canSize(i) && roll(seed, "z") < 0.25) i.opts.size = roll(seed, "zz") < 0.5 ? 0 : 2;
    return { v: V, seed: i.seed, do: i.do, what: i.what, where: i.where, how: i.how, opts: i.opts };
}
export { cap };
