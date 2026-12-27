// features/story/door.js — the entry on the title, fetched only on the website with the switch on (features/webdoor). It imports nothing of the game.
// Story Mode is a page of its own (3d/story.html): the open world is really gone meanwhile, and its save, law, presence and voice can't be reached from there.
import { give } from "./gifts.js";
const PAGE = "story.html";
export function hang({ ctx, addMenuItem, setState, TILE_FIRST, allowed, shared, wallet, ownSave, save }) {
    if (!TILE_FIRST.includes("story")) TILE_FIRST.unshift("story");
    let going = false, away = false;
    addMenuItem("title", { id: "story", order: 7, group: "play", label: "📖 Story Mode", sub: () => (away ? "It can't be reached right now. Try again in a moment." : "Lulu's family, a long time ago. It's sad in places."), visible: allowed, action: go });
    if (ctx.state === "title") setState("title");
    // 🧺 what she brought home from a chapter is in her closet and her house, before she presses ▶ PLAY (gifts.js: once, for good)
    try {
        if (ownSave()) give(localStorage.getItem("lulu3dStory"), {
            given: () => shared.peek().storyGifts, mark: id => { if (!ownSave()) return false; shared.update(s => { (s.storyGifts = s.storyGifts || {})[id] = 1; }); return true; },
            has: x => (x.wear ? !!(ctx.clothes && ctx.clothes.pieces.some(p => p.id === x.wear)) : x.home ? !!(ctx.decor && ctx.decor.slots.some(q => q.id === x.home[0] && q.opts.some(o => o.id === x.home[1]))) : true),
            clothes: id => ctx.clothes.give(id), decor: (slot, id) => ctx.decor.grant(slot, id), coins: n => wallet.add(n),
        });
        save();
    } catch (e) { console.error("[story] gifts", e); }
    async function go() {
        if (going || !allowed()) return; going = true;
        // (is it there at all? without a line the browser would show its own empty page)
        const there = await Promise.race([fetch(PAGE, { cache: "no-cache" }).then(r => r.ok, () => false), new Promise(r => setTimeout(() => r(false), 8000))]);
        if (!there) { going = false; away = true; if (ctx.state === "title") setState("title"); return; }
        // what she looks like goes along, as a small copy: the story only reads it
        try { const s = shared.peek(); sessionStorage.setItem("lulu3dStoryLook", JSON.stringify({ hair: s.luluHair || null, style: s.luluHairStyle || null })); } catch (e) { /* the plain Lulu, then */ }
        try { if (ctx.party && ctx.party.active && ctx.party.leave) ctx.party.leave(false); } catch (e) { console.warn("[story] group", e); }
        save();
        // (in place of this page, not after it: a page a browser may go "back" to is kept in memory, whole)
        location.replace(PAGE + location.search.replace(/([?&])(party|friend|with)=[^&]*/g, "$1"));
    }
    // (kept all the same, and come back to: start over, never two halves of a world)
    window.addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
}
