// features/story/door.js — the entry on the title, fetched only on the website with the switch on (features/webdoor). It imports nothing.
// Story Mode is a page of its own (3d/story.html): the open world is really gone meanwhile, and its save, law, presence and voice can't be reached from there.
const PAGE = "story.html";
export function hang({ ctx, addMenuItem, setState, TILE_FIRST, allowed }) {
    if (!TILE_FIRST.includes("story")) TILE_FIRST.unshift("story");
    addMenuItem("title", { id: "story", order: 7, group: "play", label: "📖 Story Mode", sub: "A serious story, in another time.", visible: allowed, action: go });
    if (ctx.state === "title") setState("title");
    function go() {
        if (!allowed()) return;
        // (in place of this page, not after it: a page a browser may go "back" to is kept in memory, whole)
        location.replace(PAGE + location.search);
    }
    // (kept all the same, and come back to: start over, never two halves of a world)
    window.addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
}
