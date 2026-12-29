// features/fivemin/data.js — every switch and number of Story Mode (3d/docs/next/five/engine.md). Imports nothing: the page and the regular game's door both read it.
/** THE SWITCH: off until the owner has played it. `?storymode=1` opens it for one page (the public word: what the story is called is a secret until the end of chapter 3, so no address, title, loading text or card may say it). */
export const SWITCH = false;
export function open() { const q = new URLSearchParams(location.search).get("storymode"); return SWITCH ? q !== "0" : q === "1"; }
/** The coins of the story, beat by beat: what each one is worth, by its number. A coin pays ONCE per saved game, whoever plays the chapter how often (golden rule 5): the ledger holds
 *  numbers, and only numbers that stand here count. Take none away and move none once players have it; new ones go at the end. */
const row = (n, v = 1) => Array(n).fill(v);
export const COINS = { "1.1": [...row(8), ...row(8), ...row(8, 2), ...row(12), ...row(8), ...row(8), ...row(56)],
    "1.2": row(9) };      // (eight along the kerb of East 15th, the ninth on Bubbe's step)
/** What the story sells: story things only, nothing the regular game buys back (engine.md › One purse). { id: price } */
export const SHOP = {};
