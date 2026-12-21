// features/corporate/aba.js — 🧩 THE TECHNICIAN + THE BCBA WORK FOR GOLD STAR (roadmap 69 × 72; plan §4). ADDITIVE ONLY:
// careers' technician and BCBA keep everything they have (their sessions stay in the Kollege's Learning Lab, their pay is
// careers' engine's, nothing here pays twice). What the agency adds, all on careers' own events + ctx.careers:
//   • a SESSION NOTE for every finished session (careers:call of role bt / bcba) — a stack she hands in at the front desk
//     (Shaindy stamps it; late is a running joke, never a penalty; ≤ ABA.notesMax wait)
//   • THE CASE BOARD on the floor's wall: the week's families (seeded by the world's week: the same board for everyone in
//     the room, golden rule 11 (a)) with her name in gold on her own clients' days
//   • SUPERVISION with Dr. Lowenthal at the meeting table, once a real week: a seated scene, picked lines, +1 point to her
//     technician / BCBA rank (careers' addSp — its own thresholds decide a rank)
//   • PAY DAY: the pay stub at the front desk (drawn; the coins were already paid at clock-out)
// THE TONE RULE: the families are people; a child is never a prop, a gag or a victim. The board shows first names + family
// names the way a real office board does, nothing more.
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { ABA, L } from "./data.js";
import * as R from "./rules.js";
import { AT, glassOff } from "./room.js";

export const AB = { force: {}, stats: { notes: 0, sups: 0, stubs: 0 } };
let SAVE = null;
/** index.js hands over the save. */
export function bind(S) { SAVE = S; }

/** Her ABA role now: "bt" | "bcba" | "" (careers decides; the agency only reads). */
export function abaRole() {
    const C = ctx.careers;
    if (!C || !C.has) return "";
    try { if (C.has("bcba")) return "bcba"; if (C.has("bt")) return "bt"; } catch (e) { /* */ }
    return "";
}
const rankOf = id => { try { return (ctx.careers && ctx.careers.rank && ctx.careers.rank(id)) | 0; } catch (e) { return 0; } };

// ── a finished session = a note owed ──
on("careers:call", e => {
    if (!SAVE || !e || (e.role !== "bt" && e.role !== "bcba")) return;
    R.noteOwed(SAVE); saveSoon();
    AB.stats.notes++;
    emit("corp:note", { n: SAVE.notes });
});

// ── the case board: the agency's week (seeded by the world's week) + her clients ──
/** Her clients, by her technician rank (careers' bt.js calls: min rank) — first names + the family. */
export const FAMILIES = [
    { kid: "Tuli", fam: "Rosen", min: 1 }, { kid: "Malky", fam: "Klein", min: 1 }, { kid: "Dovi", fam: "Berg", min: 1 },
    { kid: "Shaina", fam: "Weiss", min: 2 }, { kid: "Yossi", fam: "Fried", min: 2 },
];
const TECHS = ["CHANI", "ROCHEL", "DOVI K.", "ESTI", "MALKA", "SURI"];
/** The board's rows for this week. → { rows: [{ fam, slots ×5, hers }], mark } */
export function boardRows(weekKey, mark = "") {
    const role = abaRole(), rk = role ? Math.max(rankOf("bt"), role === "bcba" ? 5 : 0) : 0;
    const rows = FAMILIES.map((f, i) => {
        const hers = !!role && rk >= f.min;
        const slots = [0, 1, 2, 3, 4].map(d => {
            const h = R.h01(`aba:${weekKey}:${f.fam}:${d}`);
            if (hers && (d === i % 5 || d === (i + 2) % 5)) return "LULU";
            return h < 0.55 ? TECHS[Math.floor(R.h01(`aba:${weekKey}:${f.fam}:${d}:t`) * TECHS.length)] : "";
        });
        return { fam: `${f.fam} (${f.kid})`, slots, hers };
    });
    return { rows, mark };
}
/** "Your families: …" or the NEW line. */
export function boardLine() {
    const role = abaRole(), rk = role ? Math.max(rankOf("bt"), role === "bcba" ? 5 : 0) : 0;
    const mine = role ? FAMILIES.filter(f => rk >= f.min).map(f => `the ${f.fam}s (${f.kid})`) : [];
    return mine.length ? L.boardMine(mine.join(", ")) : L.boardNone;
}

// ── the desk's ABA rows (index.js puts them in the front desk's one menu: golden rule 13) ──
/** → [{ label, run(rt, who, o) → true (back to the menu) }] */
export function deskRows(now) {
    if (!SAVE) return [];
    const out = [], role = abaRole();
    if ((SAVE.notes | 0) > 0) out.push({ label: L.rowNote(SAVE.notes), run: async (rt, who, o) => {
        const n = R.handIn(SAVE); saveSoon();
        const wk = R.weekKey(now()); if (SAVE.n.wk !== hashWeek(wk)) { SAVE.n.wk = hashWeek(wk); SAVE.n.wkN = 0; } SAVE.n.wkN = (SAVE.n.wkN | 0) + n;
        emit("corp:notes", { n });
        await rt.say(who, L.noteTake[(SAVE.notesIn | 0) % L.noteTake.length], o);
        return true;
    } });
    if (role) {
        const wk = R.weekKey(now()), day = new Date(now()).getDay();
        if (day >= ABA.payDay && SAVE.stub !== wk) out.push({ label: L.rowStub, run: async (rt, who, o) => {
            SAVE.stub = wk; saveSoon(); AB.stats.stubs++;
            const n = SAVE.n.wk === hashWeek(wk) ? SAVE.n.wkN | 0 : 0;
            rt.data.stub = { n, at: wk };
            emit("corp:stub", { n });
            await rt.say(who, n ? L.stub(n, 0) : L.stubNone, o);
            return true;
        } });
        out.push({ label: L.rowBoard, run: async (rt, who, o) => { await rt.say(who, boardLine(), o); return true; } });
    }
    return out;
}
const hashWeek = k => Math.floor(R.h01("wk:" + k) * 1e6);

// ── supervision (Dr. Lowenthal's ✋: once a real week, a seated scene at the meeting table) ──
const SUP = [
    { ask: "So. How are your sessions going? Honestly.", opts: [["🧩 'Good. I'm following their lead more.'", 1, "That's the whole job. Write that on your hand."], ["📋 'The tablet ate my data again.'", 1, "Paper backup. Always. The tablet has feelings and none of them are about you."], ["😅 'Fine! Totally fine!'", 0, "'Totally fine' is a phrase that needs supervision. Tell me one real thing."]] },
    { ask: "One of your kids said no to the puzzle three times. What did you do?", opts: [["👍 'I said okay and we did his trains.'", 1, "And did the puzzle come up later? It usually does. On their terms."], ["🔁 'I asked a fourth time.'", 0, "A no is a no. Three is plenty. Try the trains."], ["⏳ 'I waited, then offered two choices.'", 1, "Choices. Lovely. That's respect with a structure."]] },
];
export async function supervision(rt, who, o, now) {
    if (!SAVE) return true;
    const wait = R.supWait(SAVE, now());
    if (wait > 0 && !AB.force.sup) { await rt.say(who, L.supWait(ABA.supEvery - wait), o); return true; }
    await rt.say(who, L.supAsk, o);
    if (rt.disposed) return false;
    // (the two of them at the meeting table: she sits across from Dr. Lowenthal)
    const me = rt.lulu.obj, was = { x: me.position.x, z: me.position.z, ry: me.rotation.y };
    rt.lock = true; glassOff(rt, true); if (o.stage) try { o.stage(true); } catch (e) { /* */ }
    me.position.set(AT.meetVisitor.x, 0.07, AT.meetVisitor.z); me.rotation.y = 0; rt.luluPose = { sit: true };
    let good = 0, cut = false;
    try {
        for (const s of SUP) {
            const i = AB.force.pick != null ? AB.force.pick : await rt.choose(who, s.ask, s.opts.map(x => x[0]), o);
            if (rt.disposed || i == null || i < 0) { cut = true; break; }
            good += s.opts[i][1];
            if (AB.force.pick == null) await rt.say(who, s.opts[i][2], o);
        }
        if (cut) return true;
        SAVE.sup = now(); saveSoon(); AB.stats.sups++;
        const role = abaRole();
        if (role && ctx.careers && ctx.careers.addSp) try { ctx.careers.addSp(role, ABA.supSp); } catch (e) { /* */ }
        emit("corp:supervision", { role, good });
        if (!rt.disposed) await rt.say(who, L.supDone, o);
    } finally {
        if (o.stage) try { o.stage(false); } catch (e) { /* */ }
        if (!rt.disposed) { rt.luluPose = null; me.position.set(was.x, 0, was.z); me.rotation.y = was.ry; rt.lock = false; glassOff(rt, false); }
    }
    return true;
}
