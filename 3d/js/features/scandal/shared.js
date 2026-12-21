// features/scandal/shared.js — 👥 FRIENDS SEE HER STORY (golden rule 11; ci/scandal part 2). Until now a story about her was
// her own result. While one runs, her game keeps ONE room note where she is — `sh:<her id>` { n: her username, h: the
// headline } (the relay's room memory, ≤ 30 min, renewed every RENEW while it runs, put again in a new room, cleared when
// it fades). Anybody in that room — a friend or a stranger — hears passers-by talk about it while the note lives. The
// headline is the game's own (never typed by a player); her username is what the game already shows. Nothing is taken from
// anyone; protections stay (a player she blocked never matters here: nobody acts on it). data.js › RECALL.on also gates it.
import { ctx, on } from "../../core/ctx.js";
import { RECALL } from "./data.js";

const RENEW = 20 * 60000;
let SC = null;
export const SH = { sent: 0, last: -1e12, key: "", story: "", heard: new Map(), log: [] };
const log = (ev, d = {}) => { SH.log.push(Object.assign({ ev, t: Date.now() }, d)); if (SH.log.length > 30) SH.log.shift(); };
const mp = () => (ctx.mp && ctx.mp.note && ctx.mp.memoryOn && ctx.mp.memoryOn() ? ctx.mp : null);
const on_ = () => !!(RECALL.on && SC && SC.live() && !(ctx.region && ctx.region.abroad));
const myKey = () => { try { const id = ctx.player && ctx.player.id ? ctx.player.id() : ""; return id && ctx.mp.memKey ? ctx.mp.memKey("sh", id) : ""; } catch (e) { return ""; } };
const myName = () => { try { return String((ctx.player && ctx.player.name && ctx.player.name()) || "Lulu").slice(0, 24); } catch (e) { return "Lulu"; } };

/** Every few seconds (index.js's tick). */
export function tick() {
    if (!on_()) return;
    const m = mp(); if (!m) return;
    const k = myKey(); if (!k) return;
    const s = SC.herRunning().slice(-1)[0] || null, t = Date.now();
    if (s) {
        if (SH.story !== s.id || SH.key !== k || t - SH.last > RENEW) {
            SH.story = s.id; SH.key = k; SH.last = t; SH.sent++;
            m.note(k, { n: myName(), h: String(s.head || "").slice(0, 120) }, 1800000).then(r => log("note", { ok: !!(r && r.ok) }));
        }
    } else if (SH.story) {
        m.unnote(k); SH.sent++; SH.story = ""; log("clear");
    }
}
// a new room (its hello replaces the notes we knew): put hers there again on the next tick
on("mp:note", e => {
    if (!e) return;
    if (e.left) SH.last = -1e12;
    if (typeof e.k !== "string" || !e.k.startsWith("sh:") || e.mine) return;
    if (!e.d) { SH.heard.delete(e.k); return; }
    if (!on_()) return;
    const n = String(e.d.n || "").slice(0, 24), h = String(e.d.h || "").slice(0, 120);
    if (!n || !h) return;
    const had = SH.heard.get(e.k);
    SH.heard.set(e.k, { n, h });
    log("heard", { k: e.k });
    if (had && had.h === h) return;
    const line = `*holds up the Shmooze* "${h}" — that's ${n}. Somewhere around here, too.`;
    try { if (ctx.react && ctx.react.addLine) ctx.react.addLine({ line, say: line, when: () => { const x = SH.heard.get(e.k); return !!(x && x.h === h && on_()); } }); } catch (er) { /* */ }
});
on("town:enter", () => { SH.last = -1e12; });
export function wire(o) { SC = o; }
export const sharedDebug = { SH, tick, myKey };
