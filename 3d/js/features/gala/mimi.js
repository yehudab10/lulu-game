// features/gala/mimi.js — 🌷 THE LADY WITH THE COAT. During dinner somebody nobody invited goes from table to table, and behind her there are
// no flowers. The coat gets rounder. Lulu can have it out with her, let her have one more, or not have seen a thing; what's gone is on the bill.
import { wear } from "../broadway/onstage.js";
import { snd } from "../ruckus/sound.js";
import { MIMI } from "./data.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
/** N: { send(q, path, speed, then), flowers(b, on), blooms, phase() } → { q, took: [b], done, stop() } */
export function mimi(rt, N) {
    const q = rt.person("mimi", MIMI.key, { x: -5.1, z: -9.2, ry: 0 }, { name: MIMI.name, colors: MIMI.colors, collide: false, faceLulu: false }), M = { q, took: [], done: false, talks: 0, off: [] }; q.stunt = true;
    const dress = list => { try { M.off.push(wear(q.p, list)); } catch (e) { /* plain */ } }; dress([["coat", "#6D4C41", "#A1887F"], ["bun", "#BDBDBD"]]);
    // round the hall by the side aisles: a table, a look round, the flowers, on
    const near = (b) => { const [x, z] = N.blooms[b]; return [Math.sign(x) * (Math.abs(x) > 5 ? 5.65 : 4.9), z - 0.35]; }, side = b => Math.sign(N.blooms[b][0]), T = N.blooms.map((_, b) => b).filter(b => Math.abs(N.blooms[b][0]) > 5 && N.blooms[b][1] > -6), left = T.filter(b => side(b) < 0).sort((a, b) => N.blooms[a][1] - N.blooms[b][1]), right = T.filter(b => side(b) > 0).sort((a, b) => N.blooms[b][1] - N.blooms[a][1]), order = left.concat(right); let i = 0;
    const next = () => {
        if (rt.disposed || M.done) return; if (N.phase() !== "dinner") { M.wait = true; return; } if (i >= order.length) return leave(); const b = order[i], [x, z] = near(b), path = [[Math.sign(x) * 5.05, q.p.obj.position.z]]; if (i && side(order[i - 1]) !== side(b)) path.splice(0, 1, [side(order[i - 1]) * 5.05, 5.3], [side(b) * 4.6, 5.3]); path.push([Math.sign(x) * 5.05, z], [x, z]);
        N.send(q, path, 1.15, () => { if (M.done || rt.disposed) return; M.idle = true; q.p.obj.rotation.y = side(b) > 0 ? Math.PI / 2 : -Math.PI / 2; q.p.act("look"); rt.timers.push({ once: true, t: 1.5, gate: false, fn: () => { if (M.done || rt.disposed || M.talking) { M.wait = true; return; } q.p.act("pocket"); N.flowers(b, false); M.took.push(b); snd("pop"); if (M.took.length === 1) dress([["flower", "#F06292"]]); if (M.took.length === 3) dress([["belly", "#6D4C41"], ["curlers", "#F48FB1"]]); if (Math.random() < 0.6) rt.bubble(pick(MIMI.hum), q.p.obj, 2.2); i++; rt.timers.push({ once: true, t: 1.6, gate: false, fn: () => { M.idle = false; next(); } }); } }); });
    };
    const leave = () => { M.done = true; M.idle = false; q.p.act("tiptoe"); const o = q.p.obj.position; N.send(q, [[Math.sign(o.x) * 5.05, o.z], [Math.sign(o.x) * 5.05, -10.3], [0, -11.4], [0, -13.2]], 1.9, () => { q.p.obj.visible = false; M.gone = true; }); };
    M.tick = dt => { if (M.wait && !M.talking && N.phase() === "dinner") { M.wait = false; next(); } if (M.idle || M.talking || M.wait) q.p.update(dt, { talk: M.talking }); M.hot.x = q.p.obj.position.x; M.hot.z = q.p.obj.position.z; };
    M.hot = rt.hot({ id: "gaMimi", x: 0, z: 0, r: 1.5, who: "mimi", label: MIMI.label, enabled: () => N.phase() === "dinner" && M.took.length > 0 && !M.done, action: () => talk() });
    async function talk() {
        M.talking = true; N.send(q, [], 1); const o = { emoji: "🌷", color: "#8D6E63", person: q }, L = rt.lulu.obj.position; q.p.obj.rotation.y = Math.atan2(L.x - q.p.obj.position.x, L.z - q.p.obj.position.z);
        const k = await rt.choose(MIMI.name, MIMI.ask(M.took.length), MIMI.rows, o); if (rt.disposed) return; if (k < 0) { M.talking = false; M.wait = true; return; } M.answer = ["back", "more", "blind"][k]; await rt.say(MIMI.name, MIMI[M.answer], o); M.talking = false; if (rt.disposed) return;
        if (k === 0) { for (const b of M.took.splice(0)) N.flowers(b, true); snd("pop"); rt.burst({ x: q.p.obj.position.x, y: 1.3, z: q.p.obj.position.z }, ["#FF80AB", "#FFFFFF", "#66BB6A"], 22, 2.6, 0.08); leave(); } else if (k === 1) { const b = order[i++]; if (b != null) { N.flowers(b, false); M.took.push(b); q.p.act("thanks"); } leave(); } else M.wait = true;
    }
    M.start = next; M.stop = () => { M.done = true; for (const f of M.off) f(); }; return M;
}
