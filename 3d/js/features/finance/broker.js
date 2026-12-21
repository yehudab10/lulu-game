// features/finance/broker.js — 📈 THE RETAIL DESK (landing 1): a shift is three clients who walk in from the door and sit
// down across the desk (careers' engine › INDOOR.broker). For each: she LISTENS (what they say they want), asks ONE question
// (what they need — the clock is running), and fills THE ORDER TICKET on the sheet beside the talk — WHAT and HOW MUCH —
// then signs it. How well it suits the person (rules.js › ticketQ) is how the client takes it: a well-suited ticket is a
// thank-you and a sucking candy; a bad one is the envelope taken back. Paid by careers at the end (the commission: the
// role's pay band, inside CAREER_DAY). THE LICENCE is the same play with Mr. Feivish as a mock client (desk.js).
// Every client is an NPC with their own grown-up money; nothing she picks here moves a real coin of theirs or hers.
import { ctx, emit } from "../../core/ctx.js";
import { S as CS, K as CK, endShift, pushResult, INDOOR } from "../careers/engine.js";
import { CLIENTS, WHAT, SIZE, ASK, L, NAMES } from "./data.js";
import * as R from "./rules.js";
import { offer } from "./crook.js";
import { L5 } from "./data.js";
import { boilerShift } from "./boiler.js";
import { walkIn, walkOut, seatHer, standHer, sheet, hideSheet, paper, line, stamp, act } from "./stage.js";

export const BK = { force: {}, stats: { clients: 0, well: 0, okay: 0, bad: 0 }, cur: null, log: [] };

/** Draw the order ticket so far. */
function drawTicket(t) {
    return (g, w, h) => {
        paper(g, w, h, "ORDER TICKET");
        g.fillStyle = "#8D6E63"; g.font = "700 11px Fredoka, Arial, sans-serif"; g.textAlign = "center";
        g.fillText(NAMES.firm.toUpperCase(), w / 2, 60);
        line(g, "CLIENT", t.name, 94, w, { hand: true });
        line(g, "BROUGHT", t.brings ? t.brings.split(/[,.]/)[0].slice(0, 18) : "", 124, w, { hand: true });
        line(g, "THEY SAID", t.heard || "", 154, w, { hand: true, color: "#5D4037" });
        line(g, "WHAT", t.what ? `${WHAT[t.what].icon} ${WHAT[t.what].short}` : "", 196, w, { hand: true, color: "#1B5E20" });
        line(g, "HOW MUCH", t.size ? `${SIZE[t.size].pct} %` : "", 226, w, { hand: true, color: "#1B5E20" });
        line(g, "COMMISSION", t.signed ? "small. pencil." : "", 256, w, { hand: true, color: "#9E9E9E" });
        g.fillStyle = "#9E9E9E"; g.font = "700 9px Fredoka, Arial, sans-serif"; g.textAlign = "center";
        g.fillText("PLAY MONEY ONLY · NOT ADVICE · ASK YOUR BUBBE", w / 2, h - 12);
        if (t.signed) stamp(g, t.q === "bad" ? "OY." : t.q === "well" ? "MAZEL TOV" : "FILED", w / 2 + 20, 300, t.q === "bad" ? "#C62828" : t.q === "well" ? "#2E7D32" : "#5D4037");
    };
}
/** Short words for what they told her (the sheet's "THEY SAID"). */
const HEARD = { when: "when →", drop: "if it drops →", why: "why →" };

/** One client across the desk, start to end → "well" | "okay" | "bad" | null (she walked off). `o` = the dialog's look. */
export async function serve(rt, c, S, o = {}) {
    const f = BK.force.pick;
    const rec = await walkIn(rt, "finClient", c.cast, c.name, c.colors, S);
    if (rt.disposed) return null;
    const D = Object.assign({}, o, { person: rec, emoji: c.cast === "bubbe" ? "👵" : "🧾", color: "#1B5E20" });
    const t = { name: c.name, brings: c.brings, heard: "", what: "", size: "", signed: false, q: "" };
    BK.cur = { c: c.id, t };
    try {
        act(rec, "wave");
        if (!f) await rt.say(c.name, `${c.hi}`, D);
        if (rt.disposed) return null;
        sheet(drawTicket(t));
        // ONE question (or none)
        const keys = Object.keys(ASK);
        const qi = f ? 0 : await rt.choose(c.name, L.askWhich, keys.map(k => ASK[k]).concat([L.askSkip]), D);
        if (rt.disposed || qi == null || qi < 0) return null;
        if (qi < keys.length) {
            const k = keys[qi], a = c.asks[k];
            act(rt.lulu, "talk");
            act(rec, a[1] ? "shrug" : "gab");
            if (!f) await rt.say(c.name, a[0], D);
            t.heard = HEARD[k] + (a[1] ? " ✔" : " …");
            sheet(drawTicket(t));
        }
        // WHAT
        let pick = null;
        if (f) pick = R.ticketFor(c, f);
        const wk = Object.keys(WHAT);
        const wi = pick ? wk.indexOf(pick.what) : await rt.choose("📝 The ticket", L.whatAsk, wk.map(k => `${WHAT[k].icon} ${WHAT[k].t} <small>(${WHAT[k].note})</small>`).concat([L.notNow]), D);
        if (rt.disposed || wi == null || wi < 0 || wi >= wk.length) return null;
        t.what = wk[wi]; sheet(drawTicket(t));
        // HOW MUCH
        const sk = Object.keys(SIZE);
        const si = pick ? sk.indexOf(pick.size) : await rt.choose("📝 The ticket", L.sizeAsk, sk.map(k => `${SIZE[k].icon} ${SIZE[k].t}`).concat([L.notNow]), D);
        if (rt.disposed || si == null || si < 0 || si >= sk.length) return null;
        t.size = sk[si];
        // ✍️ signed: the stamp + how the client takes it
        const q = R.ticketQ(c, t.what, t.size);
        t.signed = true; t.q = q; sheet(drawTicket(t));
        act(rt.lulu, q === "bad" ? "shrug" : "nod");
        act(rec, q === "well" ? "clap" : q === "okay" ? "nod" : "facepalm");
        if (!f) await rt.say(c.name, c.say[q], D);
        // 🎩 the crooked road, offered inside the work (a shift, once a shift): a big order to run ahead of / a quiet account to churn
        if (o.shift && !o.shift.crooked && !rt.disposed) {
            const quiet = ["pinter", "raizy", "yanky"].includes(c.id), big = t.size !== "little";
            if (quiet && await offer(rt, "churn", "🤫 A little voice", L5.churnAsk(c), L5.churnOpts, D)) o.shift.crooked = "churn";
            else if (!quiet && big && await offer(rt, "front", "🤫 A little voice", L5.frontAsk(c), L5.frontOpts, D)) o.shift.crooked = "front";
        }
        BK.stats.clients++; BK.stats[q]++;
        BK.log.push({ c: c.id, what: t.what, size: t.size, q });
        if (BK.log.length > 30) BK.log.shift();
        emit("finance:ticket", { client: c.id, what: t.what, size: t.size, q });
        return q;
    } finally {
        hideSheet();
        BK.cur = null;
        walkOut(rt, rec, S);
    }
}

/** THE SHIFT: the calls ARE clients (roles.js); `o.S` = the desk's spot map (desk.js). */
INDOOR.broker = async function brokerShift(rt, r, o) {
    const sh = CS().shift;
    if (!sh || sh.role !== "broker") return;
    const S = o.S;
    rt.lock = true; CK.indoor = true;
    seatHer(rt, S.her);
    try {
        if (o.boiler) { await boilerShift(rt, o, sh); return; }     // 📞 the phones in the back (landing 7)
        while (sh.i < sh.calls.length && !rt.disposed && CS().shift === sh) {
            const c = R.clientOf(sh.calls[sh.i].id);
            if (!c) { pushResult("okay"); continue; }
            const q = await serve(rt, c, S, Object.assign({}, o, { shift: sh }));
            if (rt.disposed) break;
            if (q !== "well" && q !== "okay" && q !== "bad") { await rt.say(o.name || r.home.who, r.L.early, o); break; }
            if (o.done) o.done(c, q);
            pushResult(q);
        }
    } catch (e) { console.error("[finance] broker shift", e); }
    finally {
        rt.lock = false; CK.indoor = false;
        standHer(rt);
        const s2 = CS().shift;
        if (s2 && s2.role === "broker") endShift(s2.back ? "done" : "walked");
    }
};
export const brokerDebug = { BK, CLIENTS };
