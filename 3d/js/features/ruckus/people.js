// features/ruckus — 👥 WHO can be in a fight, and who NEVER is. An allow-list: the engine only sees the bodies `offers()` hands it, and
// each is asked NEVER again. Children, animals, Ima's family, Dina, soldiers, friends and other players are offered by nobody.
import { ctx } from "../../core/ctx.js";
import { C as CR } from "../homes/crowd.js";
import { livePeople } from "../../core/people.js";
import { NATURES, ONLOOKERS, TUNE } from "./data.js";

/** The crowd's grown-ups on their own feet (homes' `type`): anyone else on the street isn't one of the kinds below. */
const GROWN = new Set(["man", "woman", "bochur", "mail", "shopper"]);
/** Why this person can never be hit → a word (tests list them) | "". Asked of everyone, every time. */
export function never(p) {
    if (!p) return "nobody";
    if (p.guest) return p.role !== "cop" && p.role !== "crook" ? "not a kind we know" : KID.test((p.person && p.person.obj.userData.personKey) || "") ? "child" : p.alive() ? "" : "gone";
    if (p.look === "kid" || (p.buddy && p.buddy.look === "kid")) return "child";
    if (p.type === "stroller") return "child";                 // (a baby's in it)
    if (p.type === "scooter" || p.ball || p.lemonade || p.mate) return "child";
    if (p.type === "dog") return "animal";                     // (they hold the leash)
    if (p.type === "bus" || p.kind === "bike") return "riding";
    if (p.buddy) return "with a friend";                       // (arm in arm: two people drawn as one)
    if (p.pray) return "praying";
    if (p.quiet) return "quiet";
    if (p.yard || p.scrub || p.water || p.read || p.sit) return "busy at home";      // (at their own front door, with their family)
    if (p.kind === "porch") return "at home";
    if (p.kind === "walker" && !GROWN.has(p.type)) return "not a kind we know";
    if (p.kind !== "walker" && p.kind !== "stander") return "not a kind we know";
    return "";
}
export const isKid = p => { const w = p && never(p); return w === "child"; };
export const peds = () => (CR.on ? CR.peds : []);

/** Who `who` is, for good: from their own seed. */
const h01 = (s, k) => { let h = 2166136261 ^ k; const t = String(s); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
function pickBy(tbl, key, r) { const E = Object.entries(tbl), sum = E.reduce((a, [, v]) => a + (v[key] || 0), 0); let x = r * sum; for (const [id, v] of E) { x -= v[key] || 0; if (x < 0) return id; } return E[0][0]; }
const seedOf = p => (p.blk ? "b" + p.id : p.home ? p.home.key + p.look : (p.id | 0) + ":" + ((p.rnd || 0) * 1e6 | 0));
export const natureOf = p => (p.rkNature || (p.rkNature = pickBy(NATURES, p.look === "woman" ? "w" : "m", h01(seedOf(p), 7))));
export const watcherOf = p => pickBy(ONLOOKERS, "w", h01(seedOf(p), 19));

/** Everyone who could be hit near (x, z), nearest first: [{ p, d }] */
export function offers(x, z, r) {
    const out = [];
    for (const p of peds()) {
        if (p.stunt || p.out === false || p.x == null) continue;
        const d = Math.hypot(p.x - x, p.z - z);
        if (d < r && !never(p)) out.push({ p, d });
    }
    return out.sort((a, b) => a.d - b.d);
}
/** A child this near: nothing starts. */
export function childNear(x, z, r = TUNE.kids) {
    for (const p of peds()) if (p.out !== false && p.x != null && Math.hypot(p.x - x, p.z - z) < r && isKid(p)) return true;
    return otherKid(x, z, r);
}
/** The children who aren't the sidewalk's: on a ride, in its queue, at a booth, in a parade, a family's own (any figure drawn from a child's
 *  model, wherever a feature put it). Only asked when she's about to start something — never every frame. */
const KID = /kid|dina|child|baby/i;
function otherKid(x, z, r) {
    for (const p of livePeople()) {
        const o = p.obj; if (!o || !KID.test(o.userData.personKey || "")) continue;
        let q = o, seen = true; while (q.parent) { if (!q.visible) seen = false; q = q.parent; }
        if (!seen || q !== ctx.scene) continue;
        const e = (o.updateWorldMatrix(true, false), o.matrixWorld.elements); if (Math.hypot(e[12] - x, e[14] - z) < r) return true;
    }
    let hit = false;
    ctx.scene.traverseVisible(g => {                                           // (instanced children: a parade, a holiday's groups)
        if (hit || !g.name || !g.name.startsWith("HomesRig:") || !/kid/i.test(g.name)) return;
        g.traverse(im => { if (hit || !im.isInstancedMesh) return; const a = im.instanceMatrix.array; for (let i = 0; i < im.count; i++) if (Math.hypot(a[i * 16 + 12] - x, a[i * 16 + 14] - z) < r) { hit = true; return; } });
    });
    return hit;
}

// ── where nothing starts ─────────────────────────────────────────────────
const HOLY = /shul|shtiebel|school|yeshiva|mikv|cemet|kotel|college|kollel|playground|hall$/i;
let hs = { id: "", list: [] };
/** Every shul / school / yeshiva (…) of the town she's in: [{ k, x, z }] */
export function quietPlaces() {
    const T = ctx.town;
    if (!T || !T.active || !T.spots) return [];
    if (hs.id === T.id && hs.n === Object.keys(T.spots).length) return hs.list;
    hs = { id: T.id, n: Object.keys(T.spots).length, list: Object.keys(T.spots).filter(k => HOLY.test(k)).map(k => Object.assign({ k }, T.spot(k))).filter(s => s.x != null) };
    return hs.list;
}
/** Is she anywhere it could be at all (cheap: asked while she walks)? */
export const inTownHere = () => !!(ctx.town && ctx.town.active);
/** "" = fine here · else why not: "holy" | "abroad" | "kids" | "day" | "dina" | "town" */
export function placeSays(x, z) {
    if (!ctx.town || !ctx.town.active) return "town";
    if (ctx.G && ctx.G.mode === "dina") return "dina";
    if (ctx.region && ctx.region.abroad) return "abroad";          // (Israel: soldiers, the Kotel… never)
    if (quietDay()) return "day";
    for (const s of quietPlaces()) if (Math.hypot(s.x - x, s.z - z) < TUNE.quiet) return "holy";
    if (childNear(x, z)) return "kids";
    return "";
}
export const FORCE = { day: null };
export function quietDay() {
    if (FORCE.day != null) return FORCE.day;
    try { const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; if (d) return !!(d.shabbos || d.yomtov); } catch (e) { /* */ }
    const n = new Date(), D = n.getDay(), h = n.getHours() + n.getMinutes() / 60;
    return (D === 5 && h > 17) || (D === 6 && h < 20);
}
