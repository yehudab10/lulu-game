// features/friends — 🩺 THE FRIENDS CHECK (ci/presence; the owner, 2026-12-21: "says he's not playing even tho he is").
// A few lines of plain text the player can copy and send us (👯 › ⚙️ Settings › Friends check; also in the 🐞 bug
// report's details), so the next "my friend shows as not playing" report says WHY. Nothing in it that she doesn't
// already see: no player ids, no doorbells, no secrets, no keys — her friends by the name 👯 shows, and yes / no / ages.
//   me      account ok? · online play on (or why not) · my doorbell open · when the relay last answered it · clock
//   friend  their card (can I ring their doorbell?) · their key known · last answer from them · what the last knock found
import { ctx } from "../../core/ctx.js";
import * as ST from "./store.js";
import * as BL from "./bell.js";

const ago = ms => (ms == null || ms < 0 ? "never" : ms < 60000 ? `${Math.round(ms / 1000)} s ago` : ms < 3600000 ? `${Math.round(ms / 60000)} min ago` : `${Math.round(ms / 3600000)} h ago`);
const WHY = { away: "nobody at their doorbell (not playing)", quiet: "their doorbell didn't answer", net: "couldn't reach the relay", card: "no card from them yet" };
const tryGet = (fn, d = "?") => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } };

/** → the check, as lines of text. names: false → "friend 1", "friend 2"… (the 🐞 bug report is a PUBLIC page) */
export function lines({ names = true } = {}) {
    const L = [], t = Date.now();
    const A = ctx.accounts, M = ctx.mp, W = ctx.worldClock;
    L.push(`Friends check · ${new Date(t).toISOString().slice(0, 16).replace("T", " ")}Z${tryGet(() => (ctx.native && ctx.native.ota && ctx.native.ota.active ? " · app" : " · web"), "")}`);
    const acct = !A ? "none" : A.off ? "deleted" : A.on ? (A.name ? "ok" : "ok, no name yet") : `not reached${A.fails ? ` (${A.fails} ${+A.fails === 1 ? "try" : "tries"})` : ""}`;
    L.push(`account: ${acct} · last answer ${ago(tryGet(() => A.helloAge, -1))}`);
    const why = [];
    if (tryGet(() => ctx.native.ota.solo, false)) why.push("playing solo (app update)");
    if (!tryGet(() => M.allowed, false)) why.push("online play not available");
    if (ST.S.hidden) why.push("appear offline is on");
    if (!(globalThis.crypto && globalThis.crypto.subtle)) why.push("no secure connection");
    L.push(`online play: ${why.length ? "OFF — " + why.join(", ") : "on"} · world ${tryGet(() => (M.connected ? "connected" : "not connected"), "?")}${tryGet(() => (W && W.resting ? " · relay resting (daily limit)" : ""), "")}`);
    const b = BL.bellInfo();
    L.push(`my doorbell: ${b.want ? (b.open ? "open" : "opening…") : "closed"} · relay heard ${ago(b.heard)} · reopened ${b.drops}× · clock ${tryGet(() => (W && W.synced ? `${Math.round((W.now() - Date.now()) / 1000)} s off` : "not measured"), "?")}`);
    L.push(`friends: ${ST.S.list.length}`);
    ST.S.list.forEach((f, k) => {
        const s = BL.seen.get(f.f);
        const now = !s ? "not checked yet" : s.on ? "PLAYING" : WHY[s.why] || "not playing";
        const card = ST.ready(f) ? "card yes" : f.sv ? "card NO" : "card no";
        const bits = [card];
        if (f.sv) bits.push(f.pk ? "key yes" : "key no");
        if (f.cbad && f.cbad !== f.cin) bits.push("their card doesn't open");
        bits.push(`last answer ${ago(s && s.ok ? t - s.ok : -1)}`);
        L.push(`  ${names ? ST.labelOf(f) : `friend ${k + 1}`}: ${now} · ${bits.join(" · ")}`);
    });
    return L;
}
export const text = opts => lines(opts).join("\n");
