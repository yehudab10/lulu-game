// features/fivemin/door.js — THE REGULAR GAME'S ONE DOOR TO STORY MODE (engine.md 3): the second button on the title, and what she brings home. With the switch off (data.js) nothing here runs.
import { ctx, on, addMenuItem } from "../../core/ctx.js";
import { TILE_FIRST } from "../../core/screens.js";
import { shared, ownSave, flushShared, saveNow } from "../../core/save.js";
import { open } from "./data.js";
import { ledger, due, book } from "./purse.js";

/** What she picked up over there goes into her wallet: once per coin, only in the tab that owns the save, in one write together with the list of what's in already. */
export function bring() {
    try { const l = ledger(), d = due(l, shared.peek()); if ((!d.coins && !d.bought.length) || !ownSave()) return 0; let r = null; shared.update(s => { r = book(l, s); }); return r ? r.coins : 0; } catch (e) { console.error("[story] purse", e); return 0; }
}
function go() { flushShared(); saveNow(); location.href = "storymode.html" + (new URLSearchParams(location.search).has("storymode") ? "?storymode=1" : ""); }
if (open()) {
    TILE_FIRST.unshift("storymode"); addMenuItem("title", { id: "storymode", order: 7, group: "play", label: "Story Mode", action: go });
    on("boot", bring); document.addEventListener("visibilitychange", () => { if (!document.hidden) bring(); }); window.addEventListener("pageshow", e => { if (e.persisted) bring(); });
    ctx.storyDoor = { bring };
}
