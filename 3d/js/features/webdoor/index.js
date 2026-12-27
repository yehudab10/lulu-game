// features/webdoor — the only lines about Story Mode in the game players load (and so in the iPhone app, whose page is the same file for file): on the
// website, with the switch on, the door is fetched from features/story/. The address is put together here so that no packer, bundle or check follows it.
// The door gets what it needs handed to it: in the pack an import of its own would be a second copy of the game's modules. Test: scripts/tests3d/storydoor.js.
import { ctx, on, addMenuItem, setState } from "../../core/ctx.js";
import { TILE_FIRST } from "../../core/screens.js";
import { shared, wallet, flushShared, saveNow, ownSave } from "../../core/save.js";
import { storyAllowed } from "./gate.js";

on("boot", () => {
    if (!storyAllowed()) return;
    const at = new URL(["..", "story", "door.js"].join("/"), import.meta.url).href;
    import(at).then(m => m.hang({ ctx, addMenuItem, setState, TILE_FIRST, allowed: storyAllowed, shared, wallet, ownSave, save: () => { flushShared(); saveNow(); } })).catch(e => console.warn("[webdoor]", e));
});
