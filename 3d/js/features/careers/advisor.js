// features/careers/advisor.js — 🧑‍💼 THE BRIEFING (plan §6.6; the role: roles/advisor.js).
// City Hall is features/cityhall's: careers wraps the secretary's ✋ (desks.js — the advisor's row among her own) and
// uses one hook there, cityhall/ribbon.js › RB.pick (what HER next ribbon cutting opens). Nothing else is edited.
// The shift is INDOORS (engine.js › INDOOR): the mayor (or, while he's out cutting, his secretary with his notes) puts
// this week's decisions to her one at a time, his face in the box; her pick → his gesture (a clap, a nod, a facepalm)
// and his line; the quality is by HIS taste (a call's `q` per town). The ribbon she picks is saved (f.careers.adv) and
// is what he opens next on her street — once — and he says it was her idea. Paid inside the career cap.
// Other players (golden rule 11): her blazer + the red folder are her outfit; the briefing is hers — not sent. The
// ribbon is her own world's (cityhall's ribbon is local); the shared world's is untouched.
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { RB } from "../cityhall/ribbon.js";
import { TOWNS, RIBBONS } from "../cityhall/data.js";
import { ROLES } from "./roles/index.js";
import * as R from "./rules.js";
import { S, live, endShift, pushResult, INDOOR, K, now } from "./engine.js";
import { holeOpts, signOpts, pickTown, resetHoles } from "./advtown.js";

const A = ROLES.advisor;
export const AD = { stats: { briefings: 0, ribbons: 0, cut: 0 }, force: {}, cur: null };
const townOf = rt => (rt && rt.data && rt.data.V && rt.data.V.town) || (ctx.town && ctx.town.id) || "lakewood";
const qOf = (o, town) => (o.q && typeof o.q === "object" ? o.q[town] || "okay" : o.q);
const wait = s => new Promise(res => setTimeout(res, s * 1000));

// ── her ribbon: what the mayor opens next in her town (once) ──
RB.pick = (town, list) => {
    if (!live("advisor")) return null;
    const a = S().adv;
    if (!a || a.town !== town || a.used) return null;
    const it = list.find(x => x.what === a.what);
    if (!it) return null;
    a.used = true; saveSoon();
    AD.stats.cut++;
    emit("careers:advisor", { a: "ribbon", what: a.what, town });
    // (he says whose idea it was — the town hears it from him, not from a pop-up)
    return Object.assign({}, it, { speech: `${it.speech} My advisor's idea. Brilliant girl.` });
};

INDOOR.advisor = async function briefing(rt, r, o) {
    const sh = S().shift;
    if (!sh || sh.role !== "advisor") return;
    const town = townOf(rt), T = TOWNS[town] || TOWNS.lakewood, mayorIn = !!rt.byId.mayor;
    const boss = mayorIn ? rt.byId.mayor : rt.byId.secretary;
    const name = mayorIn ? T.mayor.name : `${T.secretary.name} (his notes)`;
    const D = { person: boss || null, emoji: mayorIn ? T.mayor.emoji : "🗂️", color: r.color };
    const dice = R.rng((sh.seed ^ 0x7f4a7c15) >>> 0);
    K.indoor = true;
    AD.cur = { town, boss: !!boss };
    AD.stats.briefings++;
    try {
        await rt.say(name, r.L.behind, D);
        while (sh.i < sh.calls.length && !rt.disposed) {
            const def = r.calls.find(x => x.id === sh.calls[sh.i].id);
            if (!def) { pushResult("okay"); continue; }
            const f = AD.force.pick;
            let opts, ask;
            if (def.kind === "ribbon") {
                // three of the town's ribbons (seeded) + her driveway
                const list = (RIBBONS[town] || RIBBONS.lakewood).slice();
                for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(dice() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
                opts = list.slice(0, 3).map(it => ({ t: `✂️ ${it.what.charAt(0).toUpperCase() + it.what.slice(1)}`, q: "well", what: it.what, say: r.L.ribbonSay(it.what) }))
                    .concat([{ t: r.L.ribbonBad, q: "bad", say: r.L.ribbonBadSay }]);
                ask = r.L.ribbonAsk(T.mayor.short);
            } else if (def.kind === "pothole" || def.kind === "sign") {
                // (ci/careers-world: what she picks then exists in the town — advtown.js)
                opts = (def.kind === "pothole" ? holeOpts(r, town) : signOpts(r, town));
                if (!opts.length) { if (!f) await rt.say(name, r.L.holesDone, D); resetHoles(town); pushResult("okay"); continue; }
                ask = def.kind === "pothole" ? r.L.holeAsk : r.L.signAsk;
            } else {
                opts = def.opts.map(x => Object.assign({}, x, { q: qOf(x, town) }));
                const k = opts.map((_, i) => i);
                for (let i = k.length - 1; i > 0; i--) { const j = Math.floor(dice() * (i + 1)); [k[i], k[j]] = [k[j], k[i]]; }
                opts = k.map(i => opts[i]);
                ask = def.ask;
            }
            if (boss) try { boss.p.act((def.stage.idle || ["look"])[0]); } catch (e) { /* */ }
            const pick = f ? opts.findIndex(x => x.q === f) : await rt.choose(name, ask, opts.map(x => x.t).concat(["Not now"]), D);
            if (rt.disposed) break;
            if (pick == null || pick < 0 || pick >= opts.length) { if (!f) await rt.say(name, r.L.early, D); break; }
            const opt = opts[pick];
            try { const g = def.stage.lulu && def.stage.lulu[opt.q]; if (g) rt.lulu.act(g); } catch (e) { /* */ }
            if (opt.hole || opt.line) pickTown(town, opt);
            if (opt.what) { S().adv = { town, what: opt.what, at: now(), used: false }; saveSoon(); AD.stats.ribbons++; emit("careers:advisor", { a: "pick", what: opt.what, town }); }
            if (boss) { await wait(f ? 0.01 : 0.4); try { boss.p.act(opt.q === "well" ? "clap" : opt.q === "bad" ? "facepalm" : "nod"); } catch (e) { /* */ } }
            if (!f) await rt.say(name, opt.say, D);
            pushResult(opt.q);
        }
    } catch (e) { console.error("[careers] briefing", e); }
    finally {
        AD.cur = null; K.indoor = false;
        const s2 = S().shift;
        if (s2 && s2.role === "advisor") endShift(s2.back ? "done" : "walked");
    }
};

export const advisorDebug = { AD };
