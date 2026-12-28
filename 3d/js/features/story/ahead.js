// features/story/ahead.js — THE NEXT SCENE'S FILES, WHILE THIS ONE IS PLAYED: into the browser's own store, one after another, behind everything else. So that nobody waits in the dark where a chapter goes from one look into the next
// (inside one look the loader does it by itself: `next`). In chapter.js: ahead: () => import("./ahead.js"), a table { low | medium | high: { scene: [paths under assets/story/] } } = what is asked for first in the scene AFTER this one;
// made by `node scripts/story/ahead.mjs <chapter>` from a run through it. A file that isn't there any more is no harm: it's asked for when it's needed, as always. Test: storyahead.
const BASE = new URL("../../../assets/story/", import.meta.url).href, had = new Set(), log = [];          // (one set for the page: a chapter that goes into another look is put up anew)
export function makeAhead({ chapter, tier, get = u => fetch(u, { priority: "low", signal: AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined /* (one that never answers doesn't hold up the rest) */ }).then(r => r.arrayBuffer()) }) {
    let table = null, now = "";
    return {
        log,
        /** this scene is up: what does the next one need? */
        async scene(id) {
            if (!chapter.ahead || now === id) return; now = id; const c = navigator.connection; if (c && c.saveData) return;
            try { table = table || (await chapter.ahead()).default; const T = table[tier()] || table.medium || {}, all = Object.keys(T), i = all.indexOf(id), L = i < 0 ? [] : all.slice(i, i + 3).flatMap(k => T[k]); /* (and when those are here, the two scenes after it: some scenes are short, and a slow line needs the time) */ for (const p of L) { if (now !== id) return; if (had.has(p)) continue; had.add(p); log.push(p); await get(BASE + p).catch(() => had.delete(p)); } } catch (e) { /* then nothing is there early */ }
        },
        end() { now = ""; },
    };
}
