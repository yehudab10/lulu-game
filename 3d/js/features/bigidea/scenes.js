// features/bigidea/scenes.js — 🎭 WHAT PEOPLE DO ABOUT IT (roadmap 88, step 2). PURE: an idea, how loud it is now and who's fighting
// it → a scene on the pavement: who stands where, how, with what in their hands, and the thing they brought along. street.js puts it
// there with the town's own crowd. Nobody writes a scene for an idea: the scene comes from HOW they fight, from the feeling
// (notice.js) and, for a one-day thing, from what kind of day it is.
//   A scene = { people: [{ look, u, d, face, pose, chat, sit, side, who?, name?, top? }], loop?: { n, a, b, hold }, props: [id], signs: [no, no, yes] }
//   u = metres along the street from the board, d = metres in from it (away from the road); face: "board" | "her" | a number (radians
//   from "looking at the road").
import * as I from "./ideas.js";
import * as N from "./notice.js";

/** How many people a loudness brings, by feeling. */
export const CROWD = { shock: [0, 1, 3, 5, 8, 10], argument: [0, 1, 3, 6, 9, 12], used: [0, 0, 1, 2, 3, 4], always: [0, 0, 0, 1, 1, 1], gone: [0, 0, 0, 0, 1, 1] };
const LADY = /^(mrs\.?|raya|frieda|a lady|the twins' mother|shprintza|yenta|ima|toby|blimi)\b/i, WOMEN = { tenants: 1, paper: 1, union: 1, parents: 1, ima: 1 }, MEN = /^(zev|mr\.?|uncle|fima|the man|a man)\b/i;
/** The body the crowd draws a person with. */
export const lookOf = (who, name = "") => (who === "kids" ? "kid" : LADY.test(name) || (WOMEN[who] && !MEN.test(name)) ? "woman" : "man");
/** The shirt each of them wears (the same as their drawn face). */
export const SHIRT = { tenants: "#7B1FA2", landlords: "#1565C0", shops: "#D84315", paper: "#455A64", inspector: "#6D4C41", captain: "#0D47A1", family: "#263238", union: "#FF8F00", parents: "#AD1457", kids: "#1E88E5", pickle: "#43A047", birds: "#8D6E63", oldtimers: "#1565C0", drivers: "#3E2723", mayor: "#4E342E", grump: "#33691E", ima: "#7E57C2" };

/** What each way of fighting looks like: the thing they brought, how they stand, how many came. */
export const FIGHT = {
    petition: { props: ["table"], pose: "", n: 2 }, lawsuit: { props: ["papers"], pose: "", n: 2 }, pricewar: { props: ["sale"], pose: "hold", n: 2 }, shutters: { props: ["chairs"], sit: 1, n: 3 },
    column: { props: ["papers"], pose: "photo", n: 2 }, speech: { props: ["crate"], pose: "", up: 0.34, n: 4 }, glare: { props: ["chairs"], sit: 1, n: 1 }, letter: { props: ["table"], sit: 1, n: 1 },
    stopwork: { props: ["cones"], pose: "", n: 2 }, inspection: { props: ["cones"], pose: "photo", n: 2 }, note: { props: ["brick"], pose: "", n: 2 }, herring: { props: ["herring"], pose: "", n: 3 },
    picket: { loop: 7, n: 7 }, slowdown: { props: ["cones"], pose: "", n: 4, sit: 0 }, strollers: { props: ["strollers"], pose: "", n: 4 }, chalk: { props: ["chalk"], pose: "", n: 3 }, barrels: { props: ["barrels"], pose: "", n: 2 },
    flock: { props: ["crumbs"], pose: "", n: 1 }, honk: { props: ["cones"], pose: "", n: 2 },
};
/** What each one-day thing looks like. */
export const DAY = {
    parade: { march: 14, pose: "cheer", watch: 5, props: [] }, cookoff: { props: ["pots"], n: 7, chat: 1 }, onesong: { props: ["stage"], n: 8, pose: "cheer", singer: 1 }, picklefest: { props: ["barrels", "pots"], n: 8, chat: 1 },
    nap: { props: ["chairs"], n: 6, sit: 1, pose: "nap" }, fireworks: { props: ["rockets"], n: 7, pose: "photo" }, feast: { props: ["longtable"], n: 10, sit: 1, chat: 1 }, petshow: { props: ["chairs"], n: 8, pose: "cheer", chat: 1 },
};
const R = (...a) => I.roll(...a);
/** Is this one-day thing happening now? (while it's on, and for a good while after it was carried) */
export const dayOn = run => !!I.DO[run.idea.do].once && I.WHAT[run.idea.what].kind === "event" && (run.st === "on" || (run.st === "done" && (run.age || 0) < 1));
/** The fight that stands on this corner: the one she could answer that shows the most. */
export const fightAt = (run, k = 0) => { const L = (run.fights || []).filter(f => f.on && f.left && run.st === "on"); return L.length ? L.slice().sort((a, b) => (I.FIGHTS[b.k].street ? 1 : 0) - (I.FIGHTS[a.k].street ? 1 : 0) || b.push * b.left - a.push * a.left)[k % L.length] : null; };
const ANY = ["man", "woman", "woman", "man", "kid"];

/** The scene at board number k of this idea (0 = the main one: the others get a smaller crowd). thin: fewer people (a slow phone). */
export function scene(run, world, k = 0, thin = 1) {
    const S = scene_(run, world, k, thin); if (I.WHAT[run.idea.what].kind === "camp" && N.phase(run) !== "gone" && N.phase(run)) S.props = S.props.concat(run.idea.what);      // (what she put up stands there, whoever else does)
    return S;
}
function scene_(run, world, k, thin) {
    const i = run.idea, seed = run.id + ":" + k, S = { people: [], loop: null, props: [], signs: N.topicOf(i).signs, fight: null, day: "" };
    const add = o => S.people.push(Object.assign({ look: ANY[Math.floor(R(seed, "l", S.people.length) * ANY.length)], u: 0, d: 1.6, face: "board", pose: "", chat: false, sit: false, side: 0 }, o));
    const cut = n => Math.max(1, Math.round(n * thin));
    if (dayOn(run)) {
        const D = DAY[i.what]; if (!D) return S; S.day = i.what; S.props = D.props.slice();
        if (D.march) { S.loop = { n: cut(D.march), a: 12, b: 0.75, hold: 0.25, cheer: 1, band: 1 };      // (in a bunch, not strung out: a parade has a front)
            for (let q = 0; q < cut(D.watch); q++) add({ u: -5 + q * 2.6, d: 2.9 + R(seed, q) * 0.4, face: 0, pose: q % 3 === 1 ? "photo" : "", cheer: q % 3 !== 1, side: 1 }); return S; }
        const long = i.what === "feast", n = cut(D.n);
        for (let q = 0; q < n; q++) {
            if (D.sit && long) { const row = q % 2; add({ u: 2.4 + (q >> 1) * 0.95, d: 1.05 + row * 1.5, face: row ? 0 : Math.PI, sit: true, chat: true, side: 1, look: q % 5 === 4 ? "kid" : q % 2 ? "woman" : "man" }); continue; }
            if (D.sit) { add({ u: 2 + (q % 3) * 1.15, d: 1.2 + Math.floor(q / 3) * 1.15, face: 0, sit: true, pose: D.pose || "", side: 1, look: q % 2 ? "woman" : "man" }); continue; }
            if (D.singer && q === 0) { add({ u: 3.2, d: 2.4, face: 0, y: 0.34, pose: "", cheer: 1, chat: true, side: 1, look: "man", who: "singer", name: "The singer" }); continue; }
            const a = -1.35 + (q / Math.max(1, n - 1)) * 2.7; add({ u: 3.2 + Math.sin(a) * 2.6, d: (D.singer ? 0.4 : 1.5) + (D.singer ? 0 : Math.cos(a) * 1.3), face: "prop", pose: D.pose === "cheer" ? "" : D.pose || "", cheer: D.pose === "cheer", chat: !!D.chat, side: 1 });
        }
        return S;
    }
    const p = N.phase(run), loud = N.loud(run, world), f = fightAt(run, k);
    if (run.by && !run.foreign && run.st === "on" && !k) add({ u: -1.5, d: 1.2, face: "her", who: run.by, name: run.name, side: 1, look: lookOf(run.by, run.name), top: SHIRT[run.by], pose: "hold" });      // (his own idea: he stands at his sign)
    let n = p ? CROWD[p][loud] || 0 : 0; if (k) n = Math.ceil(n * 0.4); n = n ? cut(n) : 0;
    if (f) {
        const F = FIGHT[f.k] || {}; S.fight = f; S.props = (F.props || []).slice();
        if (F.loop) { S.loop = { n: cut(k ? 4 : F.loop), a: 2.5, b: 0.62, hold: 1 }; add({ u: 3.6, d: 1.4, face: "her", who: f.who, name: f.name, side: -1, look: lookOf(f.who, f.name), top: SHIRT[f.who] }); return S; }
        add({ u: 1.9, d: 1.35, face: "her", who: f.who, name: f.name, side: -1, look: lookOf(f.who, f.name), top: SHIRT[f.who], sit: !!F.sit, y: F.up || 0, chat: f.k === "speech", pose: F.pose === "photo" ? "" : F.pose || "" });
        for (let q = 1; q < Math.min(F.n || 1, Math.max(1, n + 1)); q++) add({ u: 1.9 + (q % 2 ? 1 : -1) * (0.75 + (q >> 1) * 0.8), d: 2.2 + R(seed, "fd", q) * 0.5, face: f.k === "speech" ? "prop" : "her", side: -1, look: f.who === "kids" ? "kid" : undefined, sit: !!F.sit, pose: q === 1 ? F.pose || "" : "" });
        n = Math.max(0, n - S.people.length);
    }
    // the rest: they stop in front of it in a loose half ring, two of them argue, one of them films the two
    for (let q = 0; q < n; q++) {
        const pr = N.person(run, world, { town: I.WHERE[i.where].town }, q + k) || { act: "look", side: 0 }, a = -0.95 + (n < 2 ? 0.4 : (q / (n - 1)) * 1.9), r = 2 + R(seed, "r", q) * 0.8;
        const argue = pr.act === "argue" && q + 1 < n;
        add({ u: -0.6 - Math.sin(a) * r - (f ? 1.2 : 0), d: 0.5 + Math.cos(a) * r * 0.85, face: "board", pose: pr.act === "photo" ? "photo" : pr.act === "sign" ? "hold" : "", point: pr.act === "point", chat: argue || pr.act === "stop", side: pr.side || (q % 2 ? 1 : -1), argue });
    }
    if (p === "always" && !f) for (const x of S.people) { x.sit = true; x.pose = "nap"; x.look = "man"; S.props = ["chairs"]; }
    for (const x of S.people) if (!x.look) x.look = ANY[Math.floor(R(seed, x.u) * ANY.length)];
    return S;
}
