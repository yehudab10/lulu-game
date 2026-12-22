// features/bigidea/ideas.js — 📐 THE BIG IDEA, THE CONTRACT (roadmap 88). PURE: no ctx, no THREE, no DOM — the game, features/works,
// the tests and (one day) the relay read the same file. An idea is a SENTENCE of blocks (blocks.js); the PEOPLE want things
// (people.js); what happens is worked out here from the two. Nothing below knows any one idea.
//
//   Idea  = { v: 1, seed, do, what, where, how, opts }       ids of blocks.js + small numbers
//           opts (all optional): size 0 | 1 | 2 · tue 1 ("on Tuesdays") · permit "none" | "bent" (nothing = asked for)
//           · vs (the id of the run it goes up against) + vb (the interest that minds: it fights back)   · name (from a word list) · features/works' own (move, theme, speed, safety…): carried through untouched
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
import { DO, WHAT, WHERE, HOW, GROUP, KINDS, TAGS, FEELS, REACH, SIZES, TUESDAYS, PERMIT, TAG_PUSH, NUMBERS, RIPPLES } from "./blocks.js";
import { INTERESTS, FIGHTS, RISKS, NAMED } from "./people.js";
export { DO, WHAT, WHERE, HOW, KINDS, TAGS, NUMBERS, INTERESTS, FIGHTS, RISKS, RIPPLES };

export const V = 1;
export const TUNE = {
    list: 3,                               // how many voices on each side are shown (all of them count)
    care: 0.9,                             // below this somebody shrugs and says nothing
    lift: 1.5, drag: 1.1,                 // how much a voice for / against moves the start
    help: 0.3,                            // what a voice for it adds each beat while it's being decided
    push: [0.35, 1.3],                     // a fight's push × (how much they mind it / 3.6), inside these
    luck: 40,                              // how much the mood that week matters (± half of it)
    big: [0, -2, 2, 11, 19, 28], bigPush: [1.1, 1.1, 1.15, 1.4, 1.5, 1.85],            // a bigger idea starts further back: it needs her
    grace: 4,                              // nobody wins before this beat: she hears of a fight before she can lose to it
    earnest: 42,                            // a big thing built all on her own money starts this much further on: they can see she means it
    maxFights: 4,                          // so many fight; the rest only talk
    payback: 240,                          // beats till a shop she paid for has earned back what SHE paid (a rate on her own coins, never on others')
    more: 0.94,                            // each further shop earns this × the one before (golden rule 14: always more, a little less each)
    pull: 0.25,                            // how fast the town's numbers move to where they're pushed
    act: { talk: 0, pay: 60, lean: 0 },
    noPermit: { cost: 0.9, red: -2.6, none: 14, bent: 6, asked: -0.6, late: 0.25, night: 0.78, seized: 0.5 },      // no fees and half of it up before anybody hears · a permit bought late, × its price · carrying on after dark, how likely nobody hears · how often the town keeps it for itself
    mate: { share: 0.25, least: 40, up: 8, help: 0.5 },       // a partner: her part of the price (hers to pay, on her own phone) · what two people behind it are worth the beat she joins, and each one after
    duel: [4, 1.6, 0.6, 0.65],           // building against an npc's idea: a beat takes this much off it + this × its size · × while people still fight over hers · × for each further one
    forged: 0.1, forgedPush: 1.8,         // signed for a mayor she isn't: each answer is that much harder, each fight pushes that much more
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
    if (!RUN_ID.test(opts.vs || "") || !minds(opts.vb)) { delete opts.vs; delete opts.vb; }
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
    if (o.vs && minds(o.vb)) L.push({ slot: "vs", text: "and just to annoy " + faceOf(o.vb, WHERE[idea.where].town) });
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
    if (o.permit) add({ shady: o.permit === "none" ? 0.6 : 0.5 }, 1);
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
    const k = (SIZES[o.size == null ? 1 : o.size] || SIZES[1]).cost * (o.permit === "none" ? TUNE.noPermit.cost : 1) * (o.tue ? TUESDAYS.cost : 1) * (REACH[WHERE[idea.where].kind] === 1 ? 1 : 0.7);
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
/** The idea in a breath, as people say it: "a pickle shop", "no more pigeons", "cheaper bagels", "a tax on Tuesdays". */
export function gist(idea) {
    const T = WHAT[idea.what], d = idea.do, x = Object.assign({}, idea, { do: "fund" }), a = canSize(idea) ? thing(Object.assign(x, { do: idea.do })) : T.a, s = {
        freeze: `${T.free || T.bare} at one price`, cut: T.less || `cheaper ${T.free}`, raise: T.more || `dearer ${T.free}`, free: T.free ? `free ${T.free}` : `${T.a}, for free`, ban: `no more ${T.bare}`, allow: `${T.bare}, as much as anybody likes`, tax: `a tax on ${T.bare}`,
        guard: `a guard next to ${T.the}`, close: `no more ${T.bare.replace(/^the /, "")}`, buy: `${T.the}, bought up`, rename: `a new name for ${T.the}`, paint: `${T.the}, painted`, move: `${T.the}, six feet over`, tear: `no more ${T.the.replace(/^the /, "")}`, spread: `the talk that ${T.bare}`,
    }[d] || a;
    return s + ((idea.opts || {}).tue ? ", on Tuesdays" : "");
}
/** One of a person's lines, filled in. "@…" = only the interest's first face says it. */
function lineOf(l, idea, who, town) {
    const own = faceOf(who, town) === INTERESTS[who].name, L = [].concat(l || []).filter(x => x && (own || x[0] !== "@")).map(x => x.replace(/^@/, ""));
    return L.length ? pickOf(L, idea.seed, who, idea.do, idea.what, idea.where, "l") : "";
}
const says = (s, idea) => { const g = gist(idea), w = WHERE[idea.where].say; return s.split("{gist}").join(g).split("{Gist}").join(cap(g)).split("{where}").join(w).split("{Where}").join(cap(w)); };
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
        const own = T.say && T.say[who], mine = lineOf(Array.isArray(own) ? own[signOf(idea) < 0 ? 1 : 0] : own, idea, who, town);
        const named = lineOf((NAMED[who] || [])[side > 0 ? 0 : 1], idea, who, town), byName = named && roll(idea.seed, who, idea.do, idea.what, idea.where, "n") < 0.5;
        const say = mine || (byName && says(named, idea)) || (I.lines ? pickOf(I.lines, idea.seed, who, idea.do, idea.what, idea.where) : lineOf(I.want[tag][1 + less], idea, who, town)) || says(named, idea);
        const v = { who, name: faceOf(who, town), group: I.who, icon: I.icon, score, tag, less: !!less, say, fill: !!I.fill };
        if (score < 0) { v.fight = pickOf(I.fight, idea.seed, who, idea.do, idea.what, idea.where, idea.how); v.how = FIGHTS[v.fight].how; }
        out.push(v);
    }
    return out.sort((a, b) => Math.abs(b.score) - Math.abs(a.score));
}
/** HOW BIG IT IS, 1–5: what it costs, how far it reaches, how loud / tall / strange it is, and who's doing it (a mayor's or a famous
 *  person's small thing is a bigger thing). 1 whoever walks past · 2 the block · 3 the town · 4 the front page · 5 every town.
 *  run (optional): it grows while people fight over it. */
export function size(idea, world, run) {
    const T = WHAT[idea.what], D = DO[idea.do], P = WHERE[idea.where], o = idea.opts || {}, z = SIZES[o.size == null ? 1 : o.size] || SIZES[1], w = world || {}, e = effects(idea, world);
    let s = Math.log2(1 + T.cost * D.cost * z.cost / 200) * 0.52 + { town: 2.3, street: 0.95, shore: 1, lot: 0.2 }[P.kind];
    if (T.kind === "price") s += Math.abs(signOf(idea)) * 0.75;                                             // (a price nobody pays any more is news)
    for (const t of ["loud", "tall", "silly", "crowd", "danger"]) s += Math.min(3, Math.abs(e[t] || 0)) * 0.09;
    if (["ban", "allow", "tax"].includes(idea.do)) s += 0.3;
    if (T.kind === "rumour") s -= 1.3;
    if (o.tue) s -= 1;
    if (mayorOf(idea, w)) s += 0.35;
    s += Math.max(w.fame || 0, w.fear || 0) * 0.12 + (w.rung || 0) * 0.06;
    if (run && run.st === "on") s += Math.min(0.8, run.fights.filter(f => f.on && f.left).length * 0.25);
    return clamp(Math.round(s), 1, 5);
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
    return Object.keys(RISKS).filter(k => { const w = RISKS[k].when; return w.permit ? w.permit === (idea.opts || {}).permit : w.tag ? (e[w.tag] || 0) >= w.over : w.how.includes(idea.how) && (w.mayor == null || w.mayor === may); }).map(k => ({ id: k, say: RISKS[k].say, p: RISKS[k].p }));
}
/** How far it starts, 0–100: how she does it, who she is, who's with her. */
export function startAt(idea, world, S) {
    const H = HOW[idea.how], w = world || {}, s = S || sides(idea, world), sum = l => l.reduce((a, v) => a + Math.min(5, Math.abs(v.score)), 0);
    let up = H.pull + (H.forged && !mayorOf(idea, world) ? H.forged.pull : 0);
    for (const k in H.by) up += H.by[k] * (k === "trust" ? ((w.nums || {}).trust || 0) : Math.max(0, w[k] || 0));
    if (idea.do === "build" && idea.how === "own" && size(idea, {}) >= 4) up += TUNE.earnest;
    up += (TUNE.noPermit[(idea.opts || {}).permit] || 0) * (idea.how === "nerve" ? 1 : TUNE.noPermit.asked);      // (half of it's up before anybody hears: if she really told nobody)
    return clamp(Math.round(up + sum(s.yes) * TUNE.lift - sum(s.no) * TUNE.drag - TUNE.big[size(idea, {})]), 6, 94);
}
export const ODDS = [[0.85, "It'll probably work."], [0.6, "It might well work."], [0.4, "It could go either way."], [0.15, "It'll be hard."], [0, "They'll stop it."]];
export const oddsSay = p => (ODDS.find(o => p >= o[0]) || ODDS[ODDS.length - 1])[1];
/** One whole idea played to its end. how: 0 = she starts it and walks away · 1 = she answers one of them each beat, the likeliest way
 *  she can afford (`purse` coins for answers) — a reasonable player, not a clever one. → { st, run, spent, idea } */
export function play(idea, world, id, how = 0, purse = 600) {
    let run = start(idea, world, 0, id), spent = 0;
    for (let b = 1; b < 60 && run.st === "on"; b++) {
        run = step(run, world, b).run;
        if (!how || run.st !== "on") continue;
        const f = run.fights.filter(x => x.on && x.left).sort((a, c) => c.push * c.left - a.push * a.left)[0];
        if (!f) continue;
        const A = acts(run, f.who, world).filter(a => a.cost + spent <= purse && a.id !== "change" && !a.place && a.p >= 0.3).sort((a, c) => c.p - a.p)[0] || acts(run, f.who, world).find(a => a.id === "change");
        if (A) { const r = act(run, f.who, A.id, world); run = r.run; spent += r.cost; }
    }
    return { st: run.st, run, spent, idea: run.idea };
}
/** Her chance if she FIGHTS for it (played out by a reasonable player). Never 0, never 1: nobody knows that much. */
export const oddsFought = (idea, world, n = 40) => { let won = 0; for (let i = 0; i < n; i++) { const r = play(idea, world, "odds" + i, 1); if (r.st === "stands" || r.st === "done") won++; } return clamp(won / n, 0.03, 0.97); };
/** Her chance if she only starts it and walks away: it's played out, `n` times, with the real rules. */
export function odds(idea, world, n = 40) {
    let won = 0;
    for (let i = 0; i < n; i++) { let run = start(idea, world, 0, "odds" + i); for (let b = 1; b < 40 && run.st === "on"; b++) run = step(run, world, b).run; if (run.st !== "fell" && run.st !== "on") won++; }
    return clamp(won / n, 0.03, 0.97);
}
export function answer(idea, world, n) {
    const s = sides(idea, world), p = odds(idea, world, n);
    const vb = (idea.opts || {}).vs && minds(idea.opts.vb) ? idea.opts.vb : "";      // (the one it's put up against, and the man with the red paper, speak first)
    s.no = foesOf(idea, vb, s.no).map(v => { if (v.say) return v; const L = lineOf((NAMED[v.who] || [])[1], idea, v.who, WHERE[idea.where].town); return Object.assign(v, { icon: INTERESTS[v.who].icon, tag: v.who === vb ? "rival" : "shady", say: L ? says(L, idea) : "And nobody asked ME?", how: FIGHTS[v.fight].how }); });
    return { for: s.yes.slice(0, TUNE.list), against: s.no.slice(0, TUNE.list), counts: [s.yes.length, s.no.length], risks: risksOf(idea, world), start: startAt(idea, world, s), odds: p, say: oddsSay(p), size: size(idea, world), push: pushes(idea, world) };
}

// ── a run: what happens, beat by beat ────────────────────────────────────────────────────────────────────────
export function start(idea, world, beat = 0, id = "") {
    const s = sides(idea, world), z = size(idea, {}), vb = (idea.opts || {}).vs && minds(idea.opts.vb) ? idea.opts.vb : "", foes = foesOf(idea, vb, s.no).slice(0, TUNE.maxFights), forged = HOW[idea.how].forged && !mayorOf(idea, world);
    return {
        v: V, idea, id: id || String(idea.seed), b0: beat, b: beat, up: clamp(Math.round(startAt(idea, world, s) + (roll(id || idea.seed, idea.do, idea.what, "luck") - 0.5) * TUNE.luck), 4, 96), st: "on",
        help: r1(Math.min(6, s.yes.reduce((a, v) => a + Math.min(4, v.score), 0) * TUNE.help / TUNE.bigPush[z])),      // (the bigger it is, the less friends alone can carry it)
        fights: foes.map((v, i) => ({ who: v.who, name: v.name, k: v.fight, at: beat + 1 + (i >> 1), left: FIGHTS[v.fight].beats, push: r1(FIGHTS[v.fight].push * clamp(-v.score / 3.6, TUNE.push[0], TUNE.push[1]) * TUNE.bigPush[z] * (forged ? TUNE.forgedPush : 1)), on: 0 })),
        had: [],
    };
}
export const beatsOf = idea => price(idea, null).beats;
/** How long a beat lasts (seconds of HER play) while people fight over it: small things are settled in minutes, big ones take
 *  hours, so she's told and has time to do something. A one-day thing doesn't wait. (A building goes up on its own clock: BEAT_MS.) */
export const PACE = [180, 180, 180, 360, 1500, 1800];
export const paceOf = idea => (DO[idea.do].once ? PACE[1] : onLot(idea) ? Math.max(PACE[4], PACE[size(idea, {})]) : PACE[size(idea, {})]);
/** What stands on a lot cost real coins: a beat there is never short, and never comes sooner than LOT_MS of REAL time after the one
 *  before (the engine and the relay keep the clocks, step() doesn't): nothing on a lot can fall in the evening it was started. */
export const onLot = idea => WHERE[idea.where].kind === "lot", LOT_MS = 2 * 3600000;
/** One beat later. `beat` must be run.b + 1 or later (a longer time away counts as one beat: the world waits for her). */
export function step(run0, world, beat) {
    const run = Object.assign({}, run0, { fights: run0.fights.map(f => Object.assign({}, f)), had: run0.had.slice(), b: Math.max(run0.b + 1, beat | 0) }), ev = [], idea = run.idea, n = run.b - run.b0;
    const out = { run, events: ev, bill: { hers: 0, town: 0 }, brings: 0, till: 0 };
    if (run.st === "fell" || run.st === "done") return out;
    const P = price(idea, world);
    if (run.st === "stands") { out.bill = P.keep; out.brings = P.brings; out.till = P.till; return out; }
    let last = null; const floor = n < TUNE.grace ? 3 : -999;
    run.up += run.help;
    for (const f of run.fights) {
        if (!f.left || f.at > run.b) continue;
        const F = FIGHTS[f.k];
        if (!f.on) { f.on = 1; ev.push({ t: "fight", who: f.who, name: f.name, k: f.k, text: nameIn(F.starts, f.name) }); }
        run.up -= f.push * (0.3 + 1.4 * roll(run.id, idea.seed, run.b, f.who)); f.left--; last = f; run.up = Math.max(run.up, floor);
        if (run.up <= 0) break;
        if (!f.left) ev.push({ t: "over", who: f.who, name: f.name, k: f.k, text: nameIn(F.ends, f.name) });
    }
    if (run.up > 0) for (const R of risksOf(idea, world)) if (!run.had.includes(R.id) && roll(run.id, idea.seed, run.b, R.id) < R.p) {
        run.had.push(R.id); run.up = Math.max(run.up - RISKS[R.id].hit, floor); ev.push({ t: "risk", id: R.id, tie: RISKS[R.id].tie, text: RISKS[R.id].then });
        if (run.up <= 0) break;
    }
    run.up = clamp(r1(run.up), 0, 100);
    if (run.up <= 0 && last && last.k === "stopwork" && (idea.opts || {}).permit && roll(run.id, idea.seed, "seized") < TUNE.noPermit.seized) run.seized = 1;
    if (run.up <= 0) { run.st = "fell"; for (const f of run.fights) f.left = 0; ev.push({ t: "fell", who: last ? last.who : "", k: last ? last.k : "", text: run.seized ? "The town took it, finished it and cut the ribbon. It's the mayor's now. He says it was his idea." : last ? nameIn(FIGHTS[last.k].win, last.name) : "It fell apart by itself." }); return out; }
    if (n >= P.beats && !run.fights.some(f => f.left)) {
        const once = !!DO[idea.do].once; run.st = once ? "done" : "stands";
        ev.push({ t: once ? "done" : "stands", text: once ? "It happened. People are still talking about it." : (idea.opts || {}).permit ? "It's been standing so long that nobody dares ask for the permit. That's called \"grandfathered.\" Nobody's grandfather was asked." : "They've stopped fighting it. It's just how things are now." });
    }
    return out;
}

// ── what she can do about a fight ────────────────────────────────────────────────────────────────────────────
/** The ways to answer one of them: [{ id, label, cost, p }]. p = how likely it is that it works (said in words on the screen). */
export function acts(run, who, world) {
    const f = run.fights.find(x => x.who === who && x.left), I = INTERESTS[who], w = world || {};
    if (!f || !I) return [];
    const N = I.nature, tried = f.tried || 0, L = [], shaky = HOW[run.idea.how].forged && !mayorOf(run.idea, w) ? TUNE.forged : 0;      // (an order she had no right to give: every one of them asks who she is)
    const p = x => clamp(r1((x - tried * 0.12 - shaky) * 100) / 100, 0.03, 0.97);
    L.push({ id: "talk", label: "Talk to them", cost: 0, p: p(N.talk + (w.fame || 0) * 0.06) });
    if (!I.spare) L.push({ id: "pay", label: "Pay them", cost: five(TUNE.act.pay + f.push * f.left * 6), p: p(N.pay + (w.rung || 0) * 0.04) });
    if (change(run.idea, who, world)[0]) L.push({ id: "change", label: "Meet them halfway", cost: 0, p: 1 });
    if (f.k === "stopwork" && needsWorks(run.idea)) {      // (the red paper is on the fence)
        if ((run.idea.opts || {}).permit) L.unshift({ id: "late", label: "Buy the permit now", cost: Math.max(60, five(price(run.idea, w).hers * TUNE.noPermit.late)), p: 1 });
        if (run.night !== run.b) L.push({ id: "night", label: "Carry on after dark", cost: 0, p: p(TUNE.noPermit.night - Math.max(0, effects(run.idea, w).loud || 0) * 0.06 - size(run.idea, {}) * 0.03) });
    }
    if (FIGHTS[f.k].court) L.push({ id: "court", label: "See them in court", cost: 0, p: p(0.35 + (w.rung || 0) * 0.03), place: "court" });      // (played in Courtroom 2B, not on the screen: court.js; pick = which defence)
    if (!I.spare) L.push({ id: "lean", label: "Lean on them", cost: 0, p: p(N.lean + (w.fear || 0) * 0.12) });
    return L;
}
export function act(run0, who, id, world, r, pick = 0) {
    const A = acts(run0, who, world).find(a => a.id === id);
    if (!A) return { run: run0, ok: false, say: "", cost: 0 };
    const run = Object.assign({}, run0, { fights: run0.fights.map(f => Object.assign({}, f)) }), f = run.fights.find(x => x.who === who);
    const ok = (r == null ? roll(run.id, run.b, who, id, f.tried || 0) : r) < (id === "court" ? clamp(A.p + (defences(run, who, world)[pick] || {}).add, 0.03, 0.97) || A.p : A.p);
    f.tried = (f.tried || 0) + 1;
    if (id === "change") { const C = change(run.idea, who, world), idea = C[pick] || C[0]; run.idea = idea; f.left = 0; run.up = clamp(run.up + 4, 1, 100); return { run, ok: true, say: "", cost: 0, idea }; }
    if (id === "late") { run.idea = Object.assign({}, run.idea, { opts: Object.assign({}, run.idea.opts) }); delete run.idea.opts.permit; }
    if (id === "night") { if (ok) { run.night = run.b; f.left = Math.max(0, f.left - 1); run.up = clamp(r1(run.up + 4), 1, 100); } else { f.push = r1(f.push * 1.25); f.left += 1; run.caught = (run.caught || 0) + 1; } return { run, ok, say: "", cost: 0 }; }
    if (ok) { f.left = 0; run.up = clamp(r1(run.up + (id === "talk" ? 6 : id === "court" ? 8 : id === "pay" ? 3 : 0)), 1, 100); } else if (id === "lean") { f.push = r1(f.push * 1.4); f.left += 1; } else if (id === "pay" || id === "court") f.push = r1(f.push * 1.1);
    return { run, ok, say: "", cost: A.cost };
}
/** THE RED PAPER (the contract with features/works): → null | { who, name, night }. While it's up and it isn't `night`, nobody works on it
 *  and no ribbon is cut; night 1 = she told the crew to carry on after dark, till the next beat. From replay(row) on every screen. */
export function paperOf(run) {
    const f = run && run.st === "on" && needsWorks(run.idea) && run.fights.find(x => x.k === "stopwork" && x.on && x.left);
    return f ? { who: f.who, name: f.name, night: run.night === run.b ? 1 : 0 } : null;
}
/** Her three defences against a lawsuit → [{ tag, add }]: one of them is about what they're really afraid of (whoever read what
 *  they said knows which), and that's the one a judge listens to. The same three, in the same order, on every machine. */
export function defences(run, who, world) {
    const v = voices(run.idea, world).find(x => x.who === who), tag = v ? v.tag : "fresh", I = INTERESTS[who];
    const others = Object.keys(TAGS).filter(t => t !== tag && t !== "fresh" && !(I && I.want[t])).sort((a, b) => roll(run.id, who, a) - roll(run.id, who, b)).slice(0, 2);
    return [tag].concat(others).sort((a, b) => roll(run.id, who, "d", a) - roll(run.id, who, "d", b)).map(t => ({ tag: t, add: t === tag ? 0.4 : -0.15 }));
}
/** The same sentence with one block changed so that `who` isn't against it any more (≤ 3; the one that costs the idea least first). */
export function change(idea, who, world) {
    const score = i => { const v = voices(i, world).find(x => x.who === who); return v ? v.score : 0; }, now = score(idea), o = idea.opts || {}, L = [];
    if (now >= 0) return [];
    const tryIt = (part, block) => { const i = Object.assign({}, idea, part); i.opts = Object.assign({}, o, part.opts); if (i.opts.size != null && !canSize(i)) delete i.opts.size; if (i.opts.tue && !canTue(i)) delete i.opts.tue; if (!needsWorks(i)) delete i.opts.permit; if (!check(i)) { const s = score(i); if (s > -TUNE.care || ((block === "tue" || block === "size") && s > now * 0.6)) L.push([i, block, s]);      // (Tuesdays only, or a small one: it still stings, but it is halfway)
    } };
    if (canTue(idea) && !o.tue) tryIt({ opts: { tue: 1 } }, "tue");
    if (canSize(idea) && o.size !== 0) tryIt({ opts: { size: 0 } }, "size");
    for (const p in WHERE) if (p !== idea.where && WHERE[p].town === WHERE[idea.where].town) tryIt({ where: p }, "where");
    for (const h of ["own", "favour", "backers"]) if (h !== idea.how) tryIt({ how: h }, "how");
    for (const w in WHAT) if (w !== idea.what && WHAT[w].kind === WHAT[idea.what].kind) tryIt({ what: w }, "what");
    const seen = {};      // (one of each block, so the offers differ)
    return L.filter(x => !seen[x[1]] && (seen[x[1]] = 1)).slice(0, 3).map(x => { const i = x[0]; for (const k in i.opts) if (i.opts[k] === undefined) delete i.opts[k]; return i; });
}

// ── SOMEBODY ELSE'S IDEA (an npc's, another player's): she backs it or fights it with the same people and the same numbers ─────
/** Who'd come up with this himself: the interest it helps most (never a child, never Ima: theirs are theirs to say, not to fight over). */
export const OWNERS = { landlords: "own", tenants: "crowd", shops: "own", pickle: "own", birds: "nerve", oldtimers: "crowd", parents: "crowd", drivers: "crowd", union: "crowd", family: "family", mayor: "order" };
/** An idea of `who`'s own for this town: the one of `n` sentences he'd love most that somebody else would hate. → Idea | null */
export function ideaOf(who, town, seed, o = {}, n = 60) {
    let best = null, bs = 2.2; const w = who === "mayor" ? { mayor: town } : {};
    for (let k = 0; k < n; k++) {
        const i = surprise(`${seed}:${who}:${k}`, Object.assign({}, o, { town, how: OWNERS[who] }));
        if (WHERE[i.where].town !== town || ["buy", "rename", "paint", "spread"].includes(i.do) || (i.do === "free" && ["rents", "groceries"].includes(i.what)) || i.what === "statue") continue;      // (nobody else empties the town's pockets, or puts HER name on anything)
        const V = who === "mayor" ? null : voices(i, w), me = V ? (V.find(v => v.who === who) || {}).score || 0 : voices(i, w).reduce((a, v) => Math.max(a, v.score), 0), foes = (V || voices(i, w)).filter(v => v.score <= -1.5 && !v.fill).length;
        const s = me + Math.min(3, foes) * 0.5 + roll(seed, who, k, "own") * 1.5; if (me >= 1.5 && foes && s > bs) { bs = s; best = i; }
    }
    return best;
}
/** What she can do about his idea: [{ id, side (1 back · −1 fight), label, cost, p, by (how far it moves it) }]. One answer a beat each. */
export function sides_(run, world) {
    const w = world || {}, N = (INTERESTS[run.by] || {}).nature || { talk: 0.4, pay: 0.4, lean: 0.3 }, z = size(run.idea, {}), done = run.did || {}, spare = (INTERESTS[run.by] || {}).spare, c = k => clamp(r1(k * 100) / 100, 0.03, 0.97);
    const law = run.st === "stands", L = [
        { id: "yes", side: 1, label: "Say yes, out loud", cost: 0, p: 1, by: 5 + (w.fame || 0) * 2 },
        { id: "coins", side: 1, label: "Put coins in it", cost: five(40 + z * 40), p: 1, by: 12 },
        { id: "sign", side: -1, label: "Sign the petition", cost: 0, p: 1, by: 5 + (w.fame || 0) * 2 },
        { id: "argue", side: -1, label: "Talk them out of it", cost: 0, p: c(N.talk * 0.7 + (w.fame || 0) * 0.06), by: 16 },
    ];
    if (!spare) L.push({ id: "drop", side: -1, label: "Pay them to drop it", cost: five(80 + z * 70), p: c(N.pay * 0.8 + (w.rung || 0) * 0.04), by: 30 }, { id: "lean", side: -1, label: "Lean on them", cost: 0, p: c(N.lean * 0.8 + (w.fear || 0) * 0.12), by: 30 });
    return L.filter(a => !done[a.id] && !(law && a.side > 0));
}
/** She does it → { run, ok, cost }. A standing law can still be fought: enough of it and it falls ("repealed"). */
export function side(run0, id, world, r) {
    const A = sides_(run0, world).find(a => a.id === id); if (!A) return { run: run0, ok: false, cost: 0 };
    const run = Object.assign({}, run0, { did: Object.assign({}, run0.did, { [id]: 1 }) }), ok = (r == null ? roll(run.id, run.b, id, "side") : r) < A.p;
    run.up = clamp(r1(run.up + (ok ? A.side * A.by : id === "lean" ? 8 : id === "drop" ? 3 : 0)), 0, 100); run.her = (run.her || 0) + A.side;
    if (run.up <= 0) { run.st = "fell"; run.fights = run.fights.map(f => Object.assign({}, f, { left: 0 })); }
    return { run, ok, cost: A.cost };
}

// ── BUILDING AGAINST IT: her own thing across from somebody's idea. Theirs is never touched by hers (golden rule 14: what protects
// other players); an npc's loses people to it (duel), a player's gets her one "no" (the relay), and whoever loves theirs fights hers. ──
const RUN_ID = /^[io][a-z0-9]{4,30}$/;
/** Can this one be annoyed? (never a child, never Ima, nobody who's only there to fill the bench) */
const minds = who => has(INTERESTS, who) && !INTERESTS[who].spare && !INTERESTS[who].fill;
/** Who fights it, in order: whoever it's put up against, then the man with the red paper if nobody asked him, then everybody else. */
const foesOf = (idea, vb, no) => {
    const o = idea.opts || {}, L = vb ? [answerBack(idea, vb)] : [], who = o.permit && vb !== "inspector" ? "inspector" : "";
    if (who && (o.permit === "none" || roll(idea.seed, "bent") < 0.6)) L.push({ who, name: faceOf(who, WHERE[idea.where].town), score: TUNE.noPermit.red, fight: "stopwork" });
    return L.concat(no.filter(v => !L.some(x => x.who === v.who)));
};
const answerBack = (idea, vb) => ({ who: vb, name: faceOf(vb, WHERE[idea.where].town), score: -3.6, fight: pickOf(INTERESTS[vb].fight, idea.seed, vb, "vs") });
const OPPOSITE = { ban: "allow", allow: "ban", tax: "allow", raise: "cut", cut: "raise", freeze: "raise", free: "raise" };
/** What could go up against a run: ≤ 3 sentences, each one hers to change. o.can(idea): what features/works can raise. */
export function rivals(run, world, o = {}) {
    const i = run.idea, T = WHAT[i.what], P = WHERE[i.where], e = effects(i, world), L = [], town = P.town, vb = minds(run.by) ? run.by : (voices(i, world).filter(v => minds(v.who)).sort((a, b) => b.score - a.score)[0] || {}).who || "paper";      // (whoever likes it best; nobody does → the Shmooze loves a fight)
    if (T.kind === "rumour" || !RUN_ID.test(run.id)) return [];
    const near = Object.keys(WHERE).filter(p => WHERE[p].town === town && ["street", "shore"].includes(WHERE[p].kind)), at = near.includes(i.where) ? i.where : pickOf(near, run.id, "vs");
    const add = (d, what, where, opts = {}) => { const x = clean({ do: d, what, where, how: "own", seed: 1 + Math.floor(roll(run.id, d, what) * 1e9), opts: Object.assign({ vs: run.id, vb }, opts) }); if (x && x.opts.vs && L.length < 3 && !(x.do === i.do && x.what === i.what) && (!needsWorks(x) || (o.can && o.can(x))) && !L.some(y => y.what === x.what)) L.push(x); };
    if (OPPOSITE[i.do]) add(OPPOSITE[i.do], i.what, i.where);
    if (T.kind === "ride" || P.kind === "lot") for (const lot of Object.keys(WHERE).filter(p => WHERE[p].town === town && WHERE[p].kind === "lot" && p !== i.where)) for (const w of Object.keys(WHAT).filter(w => WHAT[w].kind === T.kind && w !== i.what).sort((a, b) => roll(run.id, a) - roll(run.id, b))) if (!L.length) add("build", w, lot, { size: 0 });
    if (T.kind === "shop") for (const w of Object.keys(WHAT).filter(w => WHAT[w].kind === "shop" && w !== i.what).sort((a, b) => WHAT[a].cost - WHAT[b].cost)) if (!L.length) add("open", w, at);
    const camp = { stand: (e.rival || 0) + (e.dear || 0) + (e.sweet || 0) + (e.crowd || 0) * 0.5, quiet: (e.loud || 0) * 1.2, garden: 0.9 + (e.tall || 0) + (e.traffic || 0) * 0.5 };
    for (const w of Object.keys(camp).sort((a, b) => camp[b] - camp[a])) add("put", w, at);
    return L;
}
/** What her things across the street take off an npc's idea in one beat (each further one a little less). */
export const duel = list => r1((list || []).map(r => (TUNE.duel[0] + TUNE.duel[1] * size(r.idea, {})) * (r.st === "on" ? TUNE.duel[2] : 1)).sort((a, b) => b - a).reduce((s, x, k) => s + x * Math.pow(TUNE.duel[3], k), 0));

/** What going in on it costs a partner: a part of the price, paid once on her own phone. No coins go from one player to the other. */
export const shareOf = (idea, world) => Math.max(TUNE.mate.least, five(price(idea, world).hers * TUNE.mate.share));

// ── ONE ROW FOR EVERYBODY (server/ideas.mjs keeps it; features/works' buildings and laws are the same row) ─────────────────
// Row = { v, id, by (player id), n (username), town, i: [do, what, where, how, seed, opts], w: [mayor 0|1, rung, fame, fear, trust] (who she was that day),
//         t (ms, started), b (beats it has lived: her client counts them while she plays; the relay allows ≤ 1 per BEAT_MS since t),
//         s: [rush, open] (only what gets built; ms, 0 = not yet: she paid overtime / cut the ribbon — a building's stage comes from t, not b),
//         p: [[beat, who, act, pick]] (her partner's: said now, counted on the next beat), m (the partner's username), j (the beat she joined),
//         a: [[beat, who, act, pick]] (her answers), c: [[beat, yes, no]] (what other players added by that beat) }
// No text, no coins. replay(row) works out the whole run from it, the same on every machine and on the relay: whether an answer WORKED is
// never sent, it is rolled here. One answer per player per idea is the relay's to keep.
/** What a partner can answer with (the sentence itself, and the judge, are the owner's). */
export const MATE_ACTS = ["talk", "pay", "lean", "night"];
export const BEAT_MS = 150000, ROW = { a: 40, c: 60, b: 4000, votes: 40 };
/** The answers this copy of the rules knows. One it doesn't know (a newer phone's) is left out, never a reason to end anything. */
export const ANSWERS = ["talk", "pay", "change", "lean", "court", "late", "night"];
/** Which rules these are: a number made of the data + CODE (count it up when the WORKING of a beat changes, not only a row). A phone and
 *  a relay with different ones can replay the same row to different ends: then the relay ends nothing by itself (server/ideas.mjs). */
const CODE = 4;
export const RULES = Math.floor(roll(CODE, JSON.stringify([TUNE, DO, WHAT, HOW, KINDS, FEELS, SIZES, TUESDAYS, INTERESTS, FIGHTS, RISKS])) * 1e9);
export const worldFor = row => { const p = WHERE[row.i[2]], w = row.w; return { town: p.town, mayor: w[0] ? p.town : "", rung: w[1], fame: w[2], fear: w[3], nums: { trust: w[4] } }; };
export const packWorld = (idea, world) => { const w = world || {}, n = (x, m) => clamp(Math.round(Number(x) || 0), 0, m); return [mayorOf(idea, w) ? 1 : 0, n(w.rung, 5), n(w.fame, 3), n(w.fear, 3), clamp(Math.round((w.nums || {}).trust || 0), -100, 100)]; };
export const rowIdea = row => clean({ do: row.i[0], what: row.i[1], where: row.i[2], how: row.i[3], seed: row.i[4], opts: row.i[5] });
/** Anything claiming to be a row → a safe one, or null. (Paying or leaning on a child or on family is not an answer: dropped here too.) */
export function cleanRow(raw) {
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.i) || !Array.isArray(raw.w)) return null;
    const idea = clean({ do: raw.i[0], what: raw.i[1], where: raw.i[2], how: raw.i[3], seed: raw.i[4], opts: raw.i[5] });
    if (!idea) return null;
    const int = (x, a, b) => clamp(Math.round(Number(x) || 0), a, b), town = WHERE[idea.where].town, b = int(raw.b, 0, ROW.b), str = (x, n) => String(x == null ? "" : x).slice(0, n);
    const a = (Array.isArray(raw.a) ? raw.a : []).filter(x => Array.isArray(x) && has(INTERESTS, x[1]) && ANSWERS.includes(x[2]) && !(INTERESTS[x[1]].spare && (x[2] === "pay" || x[2] === "lean"))).slice(0, ROW.a).map(x => [int(x[0], 0, b), x[1], x[2], int(x[3], 0, 2)]);
    const p = (Array.isArray(raw.p) ? raw.p : []).filter(x => Array.isArray(x) && has(INTERESTS, x[1]) && MATE_ACTS.includes(x[2]) && !(INTERESTS[x[1]].spare && (x[2] === "pay" || x[2] === "lean")) && x[0] <= b).slice(0, ROW.a).map(x => [int(x[0], 1, ROW.b), x[1], x[2], 0]), M = p.length || raw.m || raw.j ? { p: p.sort((x, y) => x[0] - y[0]), m: str(raw.m, 24), j: int(raw.j, 0, ROW.b) } : {};
    const c = (Array.isArray(raw.c) ? raw.c : []).filter(Array.isArray).slice(0, ROW.c).map(x => [int(x[0], 0, b), int(x[1], 0, 999), int(x[2], 0, 999)]);
    const W = raw.w, t0 = Math.max(0, Number(raw.t) || 0), s = Array.isArray(raw.s) && raw.s.length === 2 && raw.s.every(x => typeof x === "number" && isFinite(x) && (x === 0 || x >= t0)) ? { s: [raw.s[0], raw.s[1]] } : {};
    return Object.assign({ v: V, id: str(raw.id, 32), by: str(raw.by, 40), n: str(raw.n, 24), town, i: [idea.do, idea.what, idea.where, idea.how, idea.seed, idea.opts], w: [W[0] ? 1 : 0, int(W[1], 0, 5), int(W[2], 0, 3), int(W[3], 0, 3), int(W[4], -100, 100)], t: t0, b, a: a.sort((x, y) => x[0] - y[0]), c: c.sort((x, y) => x[0] - y[0]) }, M, s);
}
/** What other players' answers do on one beat: each counts, each a little less than the one before, so a crowd of friends can't own it. */
export const tilt = (yes, no) => { const f = x => 5 * Math.log2(1 + Math.max(0, x)); return r1(clamp(f(yes) - f(no), -18, 18)); };
/** One beat with everything the row says about it: → the same shape as step(). */
export function rowBeat(run, row, world, b) {
    const r = step(run, world, b);
    if (r.run.st === "on") for (const x of row.c) if (x[0] === b) r.run.up = clamp(r1(r.run.up + tilt(x[1], x[2])), 1, 100);
    if (r.run.st === "on" && row.j === b) { r.run.up = clamp(r1(r.run.up + TUNE.mate.up), 1, 100); r.run.help = r1(r.run.help + TUNE.mate.help); }      // (two people behind it from now on)
    if (r.run.st === "on") for (const x of row.p || []) if (x[0] === b) { const q = act(r.run, x[1], x[2], world, undefined, 0); if (q.run !== r.run) { const f = r.run.fights.find(y => y.who === x[1]); r.events.push({ t: "mate", who: x[1], name: f ? f.name : "", act: x[2], ok: q.ok }); } r.run = q.run; }
    if (r.run.st === "on") for (const x of row.a) if (x[0] === b) r.run = act(r.run, x[1], x[2], world, undefined, x[3]).run;
    return r;
}
/** The row → the run as it is now (null = not a row). Stops counting once it stands: nothing changes after that but its age. */
export function replay(raw) {
    const row = cleanRow(raw); if (!row) return null;
    const W = worldFor(row); let run = start(rowIdea(row), W, 0, row.id);
    for (let b = 1; b <= row.b && run.st === "on"; b++) run = rowBeat(run, row, W, b).run;
    return run;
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
/** What can stand in this slot (the rest of the sentence bends to it): ids. o: { town, works: false = nothing built, can(idea) → bool (what features/works can raise) } */
export function choices(slot, idea, o = {}) {
    const ok = i => (o.works !== false || !needsWorks(i)) && (!o.can || o.can(i)), near = p => !o.town || WHERE[p].town === o.town;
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
    if (WHERE[i.where].town !== WHERE[idea.where].town) { delete i.opts.vs; delete i.opts.vb; }
    return i;
}
/** 🎲 A whole sentence out of nothing. o: { town, works, how, where } */
export function surprise(seed, o = {}) {
    const good = (d, w) => !o.where || (fits(d, w, o.where) && (o.works !== false || !needsWorks({ do: d, what: w, where: o.where })) && (!o.can || o.can({ do: d, what: w, where: o.where })));
    const all = choices("do", null, o).filter(d => Object.keys(WHAT).some(w => good(d, w))), ds = all.length ? all : choices("do", null, o);
    if (!all.length) o = Object.assign({}, o, { where: "" });
    const i = { v: V, seed: 1 + Math.floor(roll(seed, "s") * 1e9), do: pickOf(ds, seed, "d"), opts: {} };
    const ws = choices("what", i, o).filter(w => !o.where || good(i.do, w));
    i.what = pickOf(ws, seed, "w");
    i.where = o.where || pickOf(choices("where", i, o), seed, "p");
    i.how = o.how || pickOf(Object.keys(HOW), seed, "h");
    if (canTue(i) && roll(seed, "t") < 0.12) i.opts.tue = 1;
    if (canSize(i) && roll(seed, "z") < 0.25) i.opts.size = roll(seed, "zz") < 0.5 ? 0 : 2;
    return { v: V, seed: i.seed, do: i.do, what: i.what, where: i.where, how: i.how, opts: i.opts };
}
export { cap };
