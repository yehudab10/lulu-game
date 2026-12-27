// features/piano — 🎹 EVERY PIANO IS REALLY PLAYED (the owner 2026-12-27: "start working on things already in the game to make them playable").
// One engine for every piano, keyboard and guitar in the world. This file is all that is loaded with the game: a room that has one says where it
// stands (`ctx.piano.add`) and the rest (play.js: the keys, the sheet music, the sound, who listens, friends) is fetched when she comes near it.
//
//   ctx.piano.add(rt, P) → { label, open }      P: { id (unique in the room, the same on every screen), seat { x, z, ry (she faces the keys) },
//        kind "piano" | "keys" | "guitar", name (on the strip), stand (no bench: she plays standing), cols [ids of the colliders she sits inside],
//        house { V, bang() } (homes: who hears it), key (whose piano: they remember), before(rt) → false (somebody says no),
//        after(rt, stars, gotUp), rest() (true: not now, e.g. Shabbos by that place's own clock) }
//   ctx.piano.play → play.js once it's there (tests)
//
// Nothing pays. Shabbos / Yom Tov: it rests. Dina's mode has none. Save: store("piano") { best, known, n, duets, who }.
// Event: piano:played { tune, stars, two, heard }. Friends: d.x.pn (net.js). ARCHITECTURE › The piano; test `piano`, `pianorules`, `pianopair`.
import { ctx } from "../../core/ctx.js";
import { store } from "../../core/save.js";
import { holyNow } from "../storefronts/hours.js";

export const S = store("piano", { best: {}, known: {}, n: 0, duets: 0, who: {} });
let M = null, coming = null;
const load = () => coming || (coming = import("./play.js").then(m => (ctx.piano.play = M = m), e => { coming = null; throw e; }));
const inParty = () => !!(ctx.party && ctx.party.active);

function add(rt, P) {
    if (!rt || !P || !P.seat || (ctx.G && ctx.G.mode === "dina")) return null;
    const L = rt.data.pianos || (rt.data.pianos = []); L.push(P);
    // (friends in the room may be playing: listened for only in a group, and only in a room that has a piano)
    if (L.length === 1) rt.timers.push({ min: 0.1, max: 0.1, t: 0.4, gate: false, mine: true, fn: () => { if (!inParty()) return; if (M) M.hearFriends(rt, L); else load(); } });
    const word = P.kind === "guitar" ? "🎸 Play the guitar" : "🎹 Play the piano";
    return {
        // (the ✋ asks for its words only when she is beside it: that is when the rest is fetched)
        label: () => { load().catch(() => 0); return P.word || word; },
        open: () => {
            if (P.rest ? P.rest() : holyNow()) { rt.bubble("It's Shabbos. The piano rests too.", rt.lulu.obj, 3); return Promise.resolve(); }
            rt.data.played = (rt.data.played | 0) + 1;
            return load().then(m => m.sit(rt, P, S), e => console.warn("[piano]", e));
        },
    };
}
/** She has come in: a family she once played for says something (a guest only). */
function recall(rt, P) { if (S.who && P.key && S.who[P.key]) load().then(() => import("./room.js")).then(m => m.remembered(rt, P, S)).catch(() => 0); }
ctx.piano = { add, recall, S, load, play: null };
