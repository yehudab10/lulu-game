// ─────────────────────────────────────────────────────────────────────────
//  features/gone — 🧳 WHO HAS VANISHED, AND WHERE THEY REALLY ARE (roadmap 113, ci/vanish; 3d/docs/next/DARK.md). One small saved list every dark story puts its people
//  in. Nobody died and nobody was hurt: they're selling corn in Tel Aviv. At a real place there's a little cart, and whoever is in the list stands behind it with a
//  mustache and a silly new name. She meets them there; they ask her not to tell.
//    rules.js pure (Node test `gonerules`) · data.js the places + the words · carts.js the carts + what they wear · stage.js stands them up, ✋, the talk
//  ctx.gone = { on, add(who) → row | null, at(place) → [rows], found(id) → row, get(id), all(by?), move(id, place), back(id, how), handle(by, fn), addPlace(id, place),
//               places(), spawn(id) → Person, talk(id, io?), debug }           the contract, with an example: 3d/docs/next/ci-vanish.md
//  events gone:add { id, by, name, place } · gone:found { id, by, name, newName, place } · gone:back { id, by, name, how }
//  Hers alone (a friend sees nobody at the cart); nothing in Dina's mode; Shabbos: the cart stands, nobody's at it. `?gone=0` off; tests &enable=…gone.
// ─────────────────────────────────────────────────────────────────────────
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import * as R from "./rules.js";
import { ID, SWITCH, PLACES, NAMES } from "./data.js";
import { dress } from "./carts.js";

{ const q = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get(ID); if (q === "0" || q === "off") SWITCH.on = false; }
/** list: the rows (rules.js › clean) · n: how many ever · m: how many she has met. */
export const S = store(ID, { list: [], n: 0, m: 0 });
S.n = S.n | 0; S.m = S.m | 0; S.list = R.heal(S.list, null, NAMES);          // (where they are is looked at when the page is up: another feature may own the place)
export const HANDLE = {};
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && ctx.enabled(ID) && !dina();
export const get = id => S.list.find(e => e.id === id) || null;
const copy = e => (e ? JSON.parse(JSON.stringify(e)) : null);

function add(who) {
    if (!live()) return null; const r = R.add(S.list, who, PLACES, { NAMES, n: S.n }); if (!r) { console.warn("[gone] nobody we can stand up:", who && who.name, who && who.key); return null; }
    S.n++; saveSoon(); emit("gone:add", { id: r.e.id, by: r.e.by, name: r.e.name, place: r.e.place }); for (const o of r.out) emit("gone:back", { id: o.id, by: o.by, name: o.name, how: "moved on" }); return copy(r.e);
}
export function found(id) { const e = get(id); if (!e) return null; e.met++; if (!e.found) { e.found = ++S.m; saveSoon(); emit("gone:found", { id, by: e.by, name: e.name, newName: e.newName, place: e.place }); emit("stat", { id: "goneFound", n: 1 }); } saveSoon(); return copy(e); }
function move(id, place) { const e = get(id); if (!e) return null; e.place = R.placeFor(S.list.filter(x => x !== e), PLACES, place, id); saveSoon(); return copy(e); }
/** They're not vanished any more (home, caught, tired of corn). */
function back(id, how = "home") { const i = S.list.findIndex(e => e.id === id); if (i < 0) return null; const e = S.list.splice(i, 1)[0]; saveSoon(); emit("gone:back", { id, by: e.by, name: e.name, how }); return e; }
/** A place of another feature: { name, town?, region, x, z, h, cart, as, does, act, wear } like data.js › PLACES; `room: true` = a room its owner fills itself (at() + spawn()). */
function addPlace(id, p) { if (!id || !p) return false; PLACES[id] = Object.assign({ name: id, region: "il", as: ["SOMEBODY", "SOMEBODY"], does: "", act: "", wear: [] }, p); return true; }
/** Their figure, dressed for hiding (the model has to be in: await ctx.gone.ready(id) first, or it's the crowd's man / woman). */
export function spawn(id) { const e = typeof id === "string" ? get(id) : id; if (!e) return null; const P = PLACES[e.place] || {}, key = models[e.key] ? e.key : e.lady ? "npcWoman" : "npcMan"; if (!models[key]) return null; const p = spawnPerson(key, { colors: Object.keys(e.colors).length ? e.colors : null }); let w = e.wear.length ? e.wear : P.wear || []; if (e.lady) w = w.filter(x => x !== "mustache"); dress(p, w); return p; }
export const ready = async id => { const e = get(id); if (!e) return false; try { await ensureModels([e.key]); } catch (err) { try { await ensureModels([e.lady ? "npcWoman" : "npcMan"]); } catch (e2) { return false; } } return true; };

ctx.gone = {
    get on() { return live(); }, add, found, move, back, addPlace, spawn, ready, get: id => copy(get(id)), at: place => (live() ? R.at(S.list, place).map(copy) : []), all: by => S.list.filter(e => !by || e.by === by).map(copy),
    /** fn(row, io) → true = the feature did the talking itself (io: { say, choose, person }); anything else = the ordinary talk. */ handle(by, fn) { HANDLE[by] = fn; },
    places: () => Object.keys(PLACES), place: id => PLACES[id] || null, talk: async () => false,
    debug: { S, R, PLACES, SWITCH, HANDLE, reset() { S.list.length = 0; S.n = S.m = 0; saveSoon(); },
        /** One look for a page: somebody at every place. */ sample() { const M = [["Herschel Pomerantz", "npcMan", { Top: "#8E24AA" }], ["Mrs. Zelda Kanner", "npcWoman", { Top: "#00897B" }]]; Object.keys(PLACES).filter(p => !PLACES[p].room).forEach((p, i) => { const m = M[i % 2]; add({ id: "sample:" + p, name: m[0], key: m[1], colors: m[2], by: "sample", place: p, why: "To see how it looks." }); }); return S.list.length; } },
};
