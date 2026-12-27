// features/story/gifts.js — 🧺 WHAT COMES HOME WITH HER (the owner, 2026-12-27; the list: 3d/docs/story/script/1-the-way-in.md): after a chapter some things are hers in the open world. ONE WAY: the story's page only writes down
// which chapters she has lived (drawer.js › done); this runs on the GAME's page (door.js, website only), reads that note and gives each thing once, through the game's own ways.
// The note is not trusted (anybody can write in their own browser's storage): only chapters and gifts of this table count, what a gift is and how many coins stands here, and what was given is marked in
// the game's own save, thing by thing, in the same breath. So a replay, a refresh, two tabs, a wiped story save or the 💾 code on another device give nothing twice. No price, no counter, no pop-up.
// A gift the game doesn't know yet (its piece isn't built) waits and is not marked. Nothing after the chapter on Europe, by the brief. Pure but for give(): test storygifts.
const V = 1;
export const GIFTS = {
    egypt: [{ id: "scarf", wear: "st_scarf" }, { id: "doughbowl", home: ["shelf", "st_doughbowl"] }],
    jerusalem: [{ id: "clasp", wear: "st_clasp" }, { id: "saltbowl", home: ["shelf", "st_saltbowl"] }],
    spain: [{ id: "belt", wear: "st_belt" }, { id: "pot", home: ["shelf", "st_pot"] }],
    kishinev: [{ id: "cardigan", wear: "st_cardigan" }, { id: "tin", home: ["shelf", "st_tin"] }],
    brooklyn: [{ id: "coat", wear: "st_coat" }, { id: "shade", home: ["shelf", "st_shade"] }],
};
/** The coins: once, when every chapter has been lived. From Bubbe, in the pocket of the coat. */
export const WHOLE = ["egypt", "jerusalem", "spain", "kishinev", "europe", "brooklyn"], COINS = { id: "envelope", coins: 1800 };
/** What the note says she has lived → what is still to be given. note: the raw text of the story's drawer. given: { id: 1 } from the game's save. */
export function due(note, given) {
    let o; try { o = JSON.parse(note || "null"); } catch (e) { return []; }
    if (!o || typeof o !== "object" || o.v !== V || !o.done || typeof o.done !== "object" || Array.isArray(o.done)) return []; const g = given && typeof given === "object" ? given : {}, did = c => Object.hasOwn(o.done, c) && Number(o.done[c]) > 0;
    const out = []; for (const c of Object.keys(GIFTS)) if (did(c)) for (const x of GIFTS[c]) if (!Object.hasOwn(g, x.id)) out.push(x); if (WHOLE.every(did) && !Object.hasOwn(g, COINS.id)) out.push(COINS); return out;
}
/** Give what is due. game: { given() → {}, mark(id), has(gift) → can the game give it?, clothes, decor, coins } → ids given. */
export function give(note, game) { const out = []; for (const x of due(note, game.given())) { if (!game.has(x)) continue; if (!game.mark(x.id)) break; if (x.wear) game.clothes(x.wear); else if (x.home) game.decor(...x.home); else if (x.coins) game.coins(x.coins); out.push(x.id); } return out; }
