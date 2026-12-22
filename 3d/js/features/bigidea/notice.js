// features/bigidea/notice.js — 👀 WHO NOTICES (roadmap 88: "npcs would need to notice it and depending on the size of the change would
// need to be more noticeable"). PURE: from a run (an idea somebody started) + its size → who knows about it now, what they say, what
// they DO. ties.js hands the answers to the things that exist (the street, the paper, the group chat, the radio, protests).
//   size 1 whoever walks past · 2 the block · 3 the town, a small piece in the paper · 4 the front page, the radio, a picket line ·
//   5 every town. The feeling moves: shock → argument → used to it → "it was always here" → missing it when it's gone.
import * as I from "./ideas.js";

/** How long each feeling lasts, in beats of its life (contested beats, then calm ones). */
export const FEEL = { shock: 1, used: 4, always: 14, gone: 6 };
/** What each size reaches. talk = the share of what passers-by say here that is about it. */
export const REACH = [null,
    { block: true, talk: 0.35 }, { block: true, talk: 0.6 }, { talk: 0.6, paper: true, chat: true },
    { talk: 0.85, paper: true, chat: true, radio: true, protest: true }, { talk: 1, paper: true, chat: true, radio: true, protest: true, everywhere: true }];
/** The street's name in the town's own words, for things only its block knows about. */
export const STREET = { mw_j: "Avenue J", mw_m: "Avenue M", mw_kings: "Kings Hwy", mw_cia: "Coney Island Ave", mw_ocean: "Ocean Pkwy", mw_34: "E 34th St", lw_9: "Route 9", lw_main: "Main St", lw_minivan: "Minivan Way", ci_surf: "Surf Ave", mh_broadway: "Broadway", mh_wall: "Wall St" };

const L = {
    shock: ["Did you hear? {Gist}. {Where}!", "Whose idea was {gist}? …HERS? Of course it's hers.", "Wait. {Gist}? {Where}? Say it slower.", "I stopped walking when I heard. {Gist}. The man behind me also stopped. Into me."],
    used: ["{Gist}. I walked right past and forgot to be upset.", "People got so angry about {gist}. I was people.", "My cousin came to see {gist}. He said, \"That's it?\" That's IT, he says.", "I still say no to {gist}. I say it more quietly now. I had plans."],
    always: ["{Gist}? That was always here. Wasn't that always here?", "My grandson asked who thought of {gist}. I said, \"Nobody. It's like weather.\"", "You can't touch {gist}. That's TRADITION. It's from last week."],
    gone: ["I miss it, you know. {Gist}. I was against it. I miss being against it.", "Remember {gist}? Those were the days. It was Monday.", "They got rid of it, and now what do I complain about? My KNEES?"],
    far: ["In {Town} they have {gist}. And what do WE have? A light that blinks.", "My sister called from {Town}. {Gist}. She held the phone out the window.", "I'm driving to {Town} on Sunday to see. {Gist}. I'm bringing a chair."],
};
const DO_ = { shock: ["stop", "point", "photo"], argument: ["argue", "photo", "sign"], used: ["look", "pass"], always: ["pass"], gone: ["look"] };
const TOWN = { midwood: "Midwood", lakewood: "Lakewood", coney: "Coney Island", manhattan: "Manhattan" };

export function phase(run) {
    const age = run.age || 0;
    if (run.st === "fell" || run.st === "over") return age <= FEEL.gone ? "gone" : "";
    if (run.st === "done") return age <= FEEL.used ? "used" : "";
    if (run.st === "stands") return age >= FEEL.always ? "always" : "used";
    return run.b - run.b0 <= FEEL.shock ? "shock" : "argument";
}
/** How big it feels NOW: its size, a little more while people fight over it, a little less every while once they're used to it. */
export function loud(run, world) {
    const p = phase(run), s = I.size(run.idea, world, run);
    return !p ? 0 : p === "always" ? Math.max(1, s - 2) : p === "used" || p === "gone" ? Math.max(1, s - 1) : s;
}
/** Somebody else's idea is his, not hers. */
const HIS = { shock: ["Did you hear? {Gist}. {Where}!", "Whose idea was {gist}? …{Name}'s? Of course it's {Name}'s.", "{Name} wants {gist}. I heard it twice. Once from the top of a chair.", "Wait. {Gist}? {Where}? Did anybody ask Lulu?"] };
const fill = (s, idea, name = "") => { s = s.split("{Name}").join(name); const g = I.gist(idea), P = I.WHERE[idea.where]; return s.split("{gist}").join(g).split("{Gist}").join(I.cap(g)).split("{Where}").join(I.cap(P.say)).split("{Town}").join(TOWN[P.town]); };
/** Does somebody standing here (a town, a street) know about it? */
export function knows(run, world, at) {
    const n = loud(run, world), P = I.WHERE[run.idea.where], R = REACH[n];
    if (!R) return false;
    if (at.town !== P.town) return !!R.everywhere;
    return !(R.block && P.kind === "street") || !at.street || at.street === STREET[run.idea.where];
}
/** What the k-th person says about it here, and what they do. → { say, who (an interest | ""), side (1 | −1 | 0), act } | null */
export function person(run, world, at, k) {
    if (!knows(run, world, at)) return null;
    const p = phase(run), i = run.idea, n = loud(run, world), far = at.town !== I.WHERE[i.where].town;
    if (I.roll(run.id, "talk", k) >= REACH[n].talk) return null;
    const one = list => fill(list[Math.floor(I.roll(run.id, p, k) * list.length)], i, run.name);
    if (far) return { say: one(L.far), who: "", side: 0, act: "look" };
    const act = DO_[p][k % DO_[p].length];
    if (p === "argument" || (p === "shock" && k % 2)) {                      // (in their own order: the one it touches most comes first; for and against in turn)
        const V = I.voices(Object.assign({}, i, { seed: i.seed + k }), world).filter(v => !v.fill && Math.abs(v.score) >= I.TUNE.care), side = k % 2 ? 1 : -1, S = V.filter(v => Math.sign(v.score) === side), v = (S.length ? S : V)[(k >> 1) % Math.max(1, (S.length ? S : V).length)];
        if (v) return { say: v.say, who: v.who, name: v.name, side: Math.sign(v.score), act };
    }
    return { say: one((run.by && HIS[p]) || L[p] || L.shock), who: "", side: 0, act };
}
/** A picket line about it (cityhall/protest.js' topic), or null: a big one, or one somebody is picketing. */
export function topic(run, world) {
    const n = loud(run, world), i = run.idea, street = run.st === "on" && run.fights.some(f => f.on && f.left && I.FIGHTS[f.k].street);
    if (run.st !== "on" || !(REACH[n].protest || (street && n >= 3))) return null;
    return topicOf(i);
}
const short = i => (I.WHAT[i.what].card || "").replace(/^(A|An|The) /, "").toUpperCase();
/** The same signs and chant on every screen, from the idea alone (its id travels between friends). */
export function topicOf(i) {
    const X = short(i), less = I.signOf(i) < 0;
    return { id: `mayor:idea.${i.do}.${i.what}.${i.where}.${i.how}`, at: "cityhall", signs: less ? [`HANDS OFF ${X}`, "PUT IT BACK", "WE LIKED IT WRONG"] : [`NO TO ${X}`, "WHO ASKED?", "WE WERE FINE"],
        chant: ["WHAT DO WE WANT?", less ? "THE OLD WAY!" : "NOT THAT!", "WHEN DO WE WANT IT?", "AFTER LUNCH!"], about: fill("{Gist}. {Where}. Half the town's against it. The other half brought chairs.", i) };
}
export function topicFrom(id) {
    const m = /^mayor:idea\.(\w+)\.(\w+)\.([\w:]+)\.(\w+)$/.exec(id || ""), i = m && I.clean({ do: m[1], what: m[2], where: m[3], how: m[4], seed: 1 });
    return i ? topicOf(i) : null;
}
