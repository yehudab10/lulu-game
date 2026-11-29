// features/multiplayer — 🧠 A ROOM REMEMBERS (golden rule 11 (d); the relay's room notes, step 5). A public room's owner calls
// one helper when something in the room changed that everyone walking in for a while should see — the cups table folded
// after a report, the 1994 trophy back in the lanes' case — and says how long, and what puts it right:
//
//   ctx.roomMemory.remember(room, key, data, { mins = 10 })    "room's state `key` is now `data` for `mins` minutes"
//       room = the public room + its instance ("lanes:midwood", "cups:lakewood"); key a short name ("trophy", "folded");
//       data = a small object (≤ ~150 bytes). Online (the relay's memory on): a room note — everyone in that place gets it,
//       now and in the hello of whoever comes later; offline / memory off: kept on this screen only. Same key again =
//       a new state + a new clock.
//   ctx.roomMemory.recall(room, key)  → { data, since, until, mine } | null     what a room shows when it's built / entered
//   ctx.roomMemory.onRestore(room, fn(key, data, rec))   the way BACK TO NORMAL — called once at `until` on every screen
//       with the record (near or far): the room's owner stages its staff putting it right if she's there (Sheldon carries
//       the trophy to the back; the cups guy unfolds his table), never a silent reset
//   events: "room:mem" { room, key, data, until } (data null = back to normal)
// Messages: 1 note per remember() (online), 0 otherwise; ≤ 30 min (the relay's cap).
import { ctx, on, emit } from "../../core/ctx.js";
import { memKey } from "./memory.js";

const REC = new Map(), HANDLERS = new Map();
const now = () => (ctx.worldClock && ctx.worldClock.synced ? ctx.worldClock.now() : Date.now());
const fullKey = (room, key) => memKey("rm", String(room) + "_" + String(key));

function store(room, key, data, since, until, mine) {
    const fk = fullKey(room, key);
    if (!fk) return null;
    const rec = { room: String(room), key: String(key), data, since, until, mine: !!mine };
    REC.set(fk, rec);
    emit("room:mem", { room: rec.room, key: rec.key, data, until });
    return rec;
}
export function remember(room, key, data, o = {}) {
    if (!room || !key || !data || typeof data !== "object") return null;
    const mins = Math.max(0.2, Math.min(30, +o.mins || 10));
    const t = Math.round(now()), until = t + Math.round(mins * 60000);
    const rec = store(room, key, data, t, until, true);
    if (rec && ctx.mp && ctx.mp.memoryOn && ctx.mp.memoryOn() && JSON.stringify(data).length <= 150) {
        ctx.mp.note(fullKey(room, key), { rm: [String(room).slice(0, 24), String(key).slice(0, 16)], v: data, a: t, b: until }, until - t + 30000);
    }
    return rec;
}
export function recall(room, key) {
    const r = REC.get(fullKey(room, key));
    return r && now() < r.until ? { data: r.data, since: r.since, until: r.until, mine: r.mine } : null;
}
export function onRestore(room, fn) { if (room && typeof fn === "function") HANDLERS.set(String(room), fn); }

// somebody else's room note (or one in a hello) → the same state here
on("mp:note", ({ k, d, mine }) => {
    if (!d || !Array.isArray(d.rm) || d.rm.length !== 2 || !d.v || !(d.b > 0) || mine) return;
    if (fullKey(d.rm[0], d.rm[1]) !== k) return;
    const old = REC.get(k);
    if (old && old.until >= d.b) return;
    store(d.rm[0], d.rm[1], d.v, d.a || now(), d.b, false);
});
// the way back to normal: at `until`, the room's owner puts it right (on every screen with the record)
// (a plain 1 s timer: rooms, the title, a pause — the clock goes on everywhere)
setInterval(() => {
    if (!REC.size) return;
    const t = now();
    for (const [fk, r] of [...REC]) {
        if (t < r.until) continue;
        REC.delete(fk);
        const fn = HANDLERS.get(r.room);
        if (fn) { try { fn(r.key, r.data, r); } catch (e) { console.error("[roomMemory] restore", r.room, e); } }
        emit("room:mem", { room: r.room, key: r.key, data: null, until: r.until, restored: true });
    }
}, 1000);

ctx.roomMemory = { remember, recall, onRestore, debug: { REC } };
