// features/careers/debate.js — 🎤 THE DEBATE (plan §6.7 2.; the rules: election.js / vote.js). One evening of the
// campaign's last days (term days 8–11, from 17:00 on the game clock) City Hall's lobby is set for it — cityhall's
// LOBBY_BUILDERS hook, nothing there edited: three podiums in front of the notice board (hers in the middle, the town's two
// NPC candidates either side, each with a name card), a DEBATE TONIGHT banner, Yenta Kvetchman of the Shmooze moderating
// from the side, the people on the benches as the audience. ✋ at her podium → she steps up (the room is locked while it
// runs) → three prompts (roles/mayor.js › DEBATE): the NPCs answer first in their own voices (a bubble + a gesture each),
// then she picks one of four lines; the benches answer her (a clap, a laugh, a groan). The score (0–1) is her debate in the
// NPC voters' formula. A candidate who never came: "the cardboard cutout" (score 0, a line on the night).
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { LOBBY_BUILDERS } from "../cityhall/lobby.js";
import { hour } from "../cityhall/state.js";
import { tone } from "../interiors/fx.js";
import * as V from "./vote.js";
import { SLATE, DEBATE } from "./roles/mayor.js";
import { K, now } from "./engine.js";
import { EL, C, pos, on_, filedHere } from "./election.js";

export const DB = { force: {}, stats: { debates: 0 }, cur: null };
const quiet = () => !!(EL.force.quiet || K.quiet);
const wait = (rt, s) => new Promise(res => { if (quiet()) return res(); let t = 0; const id = setInterval(() => { t += 0.05; if (t >= s || rt.disposed) { clearInterval(id); res(); } }, 50); });
/** Is tonight a debate night for her? (days 8–11 of the campaign, 17:00+, she's on this town's ballot, not debated yet) */
export function debateNight(town, p = pos(), c = C()) {
    if (!on_() || p.stage !== "campaign" || !filedHere(town, p, c)) return false;
    if (c.debate && c.debate.term === p.term) return false;
    const h = DB.force.hour != null ? DB.force.hour : hour();
    return p.day >= 8 && p.day <= 11 && h >= 17;
}
LOBBY_BUILDERS.push((rt, B, I) => {
    if (!debateNight(I.town)) return;
    const LB = I.LB, z = -0.95, sl = SLATE[I.town] || [];
    const xs = [LB - 1.25, LB, LB + 1.25];
    const card = (txt, col, x) => B.sign([txt], x, 0.82, z + 0.31, 0.56, 0.18, { bg: col, fg: "#FFFFFF", font: 70 });
    xs.forEach((x, i) => {
        B.box(0.62, 1.05, 0.5, "#5D4037", x, 0.52, z); B.box(0.7, 0.05, 0.56, "#8D6E63", x, 1.07, z);
        B.col("podium" + i, x - 0.35, x + 0.35, z - 0.28, z + 0.28);
    });
    card("LULU", "#1565C0", xs[1]);
    sl.slice(0, 2).forEach((n, i) => {
        const x = xs[i ? 2 : 0];
        card(n.short.toUpperCase(), n.color, x);
        try { rt.person("deb_" + n.id, "npcMan", { x, z: z - 0.5, ry: 0 }, { name: n.name, colors: n.colors, pose: {}, faceLulu: false }); } catch (e) { /* model */ }
    });
    B.sign(["THE DEBATE", "TONIGHT · CANDIDATES FOR MAYOR"], LB, 2.45, I.bz + 0.05, 2.4, 0.5, { bg: "#B71C1C", fg: ["#FFFFFF", "#FFE082"], font: 60 });
    try { rt.person("moderator", "npcWoman", { x: LB + 2.35, z: -0.2, ry: -Math.PI / 2 }, { name: "Yenta Kvetchman", colors: { Top: "#455A64", Bottom: "#263238", Hair: "#9E9E9E" }, pose: {}, faceLulu: false }); } catch (e) { /* */ }
    rt.data.debate = { x: xs[1], z, xs, town: I.town };
    rt.hot({ id: "debate", x: xs[1], z: z + 0.85, r: 0.8, label: "🎤 Take your podium", action: r => runDebate(r) });
});
/** The debate, played. → her score 0–1 (null if she backed out). */
export async function runDebate(rt) {
    const D = rt.data.debate, c = C(), p = pos();
    if (!D || DB.cur || !debateNight(D.town, p, c)) return null;
    const me = rt.lulu.obj, was = { x: me.position.x, z: me.position.z, ry: me.rotation.y };
    const sl = SLATE[D.town] || [];
    const mod = { emoji: "🗞️", color: "#455A64", person: rt.byId.moderator || null };
    DB.cur = { q: [] };
    rt.lock = true;
    let sum = 0, n = 0, out = null;
    try {
        me.position.set(D.x, 0, D.z - 0.5); me.rotation.y = 0;
        if (!quiet()) await rt.say("Yenta Kvetchman", "Good evening, City Hall. Three candidates, three questions, no shouting. I'll do the shouting.", mod);
        for (const [k, Q] of DEBATE.entries()) {
            if (rt.disposed) break;
            // the NPCs first, in their own words
            for (const nn of sl.slice(0, 2)) {
                const P = rt.byId["deb_" + nn.id];
                if (P && !quiet()) { try { P.p.act("gab"); } catch (e) { /* */ } rt.bubble(Q.npc[nn.id] || "…", P.p.obj, 2.4); await wait(rt, 1.6); }
            }
            // (her record, used against her: the incumbent's jab on the first question)
            const mk = (c.filed && c.filed.marks) || [];
            if (k === 0 && mk.length && sl[0] && rt.byId["deb_" + sl[0].id] && !quiet()) { const P = rt.byId["deb_" + sl[0].id]; try { P.p.act("point"); } catch (e) { /* */ } rt.bubble(JAB[mk[0]], P.p.obj, 2.8); await wait(rt, 1.8); }
            const order = [0, 1, 2, 3].sort((a, b) => V.rng(V.seedOf(`deb:${p.term}:${k}:${a}`))() - V.rng(V.seedOf(`deb:${p.term}:${k}:${b}`))());
            const f = DB.force.pick;
            const i = f != null ? order.findIndex(j => (f === "best" ? Q.opts[j].q === 1 : Q.opts[j].q === 0)) : await rt.choose("Yenta Kvetchman", Q.ask, order.map(j => Q.opts[j].t).concat(["🚪 Step down"]), mod);
            if (rt.disposed) break;
            if (i == null || i < 0 || i >= 4) { out = null; break; }
            const o = Q.opts[order[i]];
            sum += o.q; n++;
            DB.cur.q.push(o.q);
            try { rt.lulu.act(o.q >= 0.8 ? "point" : o.q >= 0.4 ? "gab" : "shrug"); } catch (e) { /* */ }
            // the benches answer
            for (const P of rt.people.filter(x => /^wait/.test(x.id))) { try { P.p.act(o.q >= 0.8 ? "clap" : o.q >= 0.4 ? "nod" : "facepalm"); } catch (e) { /* */ } }
            if (o.q >= 0.8) { tone(520, 0.1, "triangle", 0.08); tone(660, 0.12, "triangle", 0.08, 0, 0.1); } else if (o.q < 0.4) tone(180, 0.25, "sine", 0.06, 140);
            await wait(rt, 1.1);
        }
        if (n === DEBATE.length) {
            out = sum / n;
            c.debate = { term: p.term, q: out, cut: false };
            saveSoon();
            DB.stats.debates++;
            EL.log.push({ ev: "debate", q: out, at: now() });
            emit("careers:election", { phase: "debate", q: out });
            if (!quiet()) await rt.say("Yenta Kvetchman", out >= 0.8 ? "Well! THAT will be on page one. Goodnight, City Hall." : out >= 0.5 ? "Fine answers. Fine. The Shmooze will say 'fine'. Goodnight." : "That was… a debate. Technically. Goodnight.", mod);
        }
    } catch (e) { console.error("[careers] debate", e); }
    finally {
        if (!rt.disposed) { me.position.set(was.x, 0, was.z); me.rotation.y = was.ry; rt.lock = false; }
        DB.cur = null;
    }
    return out;
}
/** The vote's coming and she never debated: the cardboard cutout stood in (a line, a 0). Called by election.js' count. */
export function cutout(c = C(), p = pos()) {
    if (c.filed && c.filed.term === p.term && !(c.debate && c.debate.term === p.term)) { c.debate = { term: p.term, q: 0, cut: true }; saveSoon(); return true; }
    return false;
}
const JAB = { warrant: "Is that a WANTED poster or a campaign poster?", convicted: "My opponent knows Courtroom 2B very well. Very, very well.", judge: "She's a judge AND she wants my job? Pick one!", removed: "The council removed her once. Ask the council!", fraud: "Ask my opponent how many CATS signed her petition." };
export const debateDebug = { DB, debateNight, runDebate, cutout };
