// features/highlife/table.js — 🎩 LANDING 3 (B): THE PRIVATE TABLE at Resorts Whirled + THE QUIET WORD between hands.
// The casino's recorded wager exception (golden rule 5): every hand goes through the casino's OWN purse — the bet leaves the
// wallet first, the outcome is drawn after, settled + on its device ledger (casino/purse.js › wager / collect). High card
// against the house: higher wins even money, a tie gives half back → a real edge (rules.js › tableRTP ≈ 96.2 %). Lenny keeps
// it for people who can show TABLE.min at the cage — a price she can see, never a hidden level. Between hands, once a
// visit, Mr. Gelbfish "hears things first": money on his word settles the next played day — the Fairness Commission reads
// the tape (INSIDER TRADING, the risk growing with every tip she takes, cooling over played days).
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { wager, collect } from "../casino/purse.js";
import { TABLE, EVE_LINES as E } from "./data.js";
import * as R from "./rules.js";
import { S, live, holy, heat, warm, roll, letter, fine, warrant, note } from "./index.js";

export const TB = { force: {}, hands: 0, tipped: false, log: [] };        // tests: force.rows = [i, …] (row picks), force.cards = [u, u, …]
const card = n => ({ 11: "J", 12: "Q", 13: "K", 14: "A" })[n] || String(n);
const tips = () => (Array.isArray(S.tips) ? S.tips : (S.tips = []));
const LENNY = { emoji: "🎩", color: "#4A148C" };
const nextRow = () => (TB.force.rows && TB.force.rows.length ? TB.force.rows.shift() : null);
const u = () => (TB.force.cards && TB.force.cards.length ? TB.force.cards.shift() : Math.random());
/** One hand through the casino's purse. → { me, them, win, bet } | null (she can't cover it) */
export function play(bet) {
    if (!live()) return null;
    const r = wager(bet, () => { const h = R.hand(bet, u(), u()); return { win: h.win, me: h.me, them: h.them }; }, "private");
    if (!r) return null;
    collect(r);
    TB.hands++;
    TB.log.push({ bet, me: r.me, them: r.them, win: r.win }); if (TB.log.length > 40) TB.log.shift();
    note("hand", { bet, win: r.win }); emit("highlife:hand", { bet, win: r.win });
    return r;
}
/** Money on Gelbfish's word: the coins leave now, the fate is drawn now and stored. → the line */
export function tip(n) {
    if (!live() || !(n > 0)) return "";
    if (!wallet.spend(n)) return `That's ${n.toLocaleString("en-US")}. Gelbfish only whispers to people with ${n.toLocaleString("en-US")}.`;
    const f = R.tipFate(n, roll(), roll(), heat("tip"));
    warm("tip");
    tips().push({ n, due: S.played + TABLE.tip.days, back: f.back, caught: f.caught, fine: f.fine, done: false });
    TB.tipped = true; saveSoon();
    note("tip", { n, caught: f.caught }); emit("highlife:deal", { kind: "tip", n });
    return E.tipTook;
}
export function day() {
    for (const t of tips()) {
        if (t.done || S.played < t.due) continue;
        t.done = true;
        if (t.back > 0) wallet.add(t.back);
        if (t.caught) { fine(t.fine); warrant(TABLE.tip.charge); letter("The Fairness Commission", E.tipCaught(t.fine), "⚖️", "#263238"); }
        else letter("Mr. Gelbfish", E.tipLetter(t.n, t.back), "🤫", "#424242");
        note("tipDone", { back: t.back, caught: t.caught });
    }
    if (tips().length > 16) S.tips = tips().filter(x => !x.done).concat(tips().filter(x => x.done).slice(-6));
}
async function quietWord(rt) {
    const T = TABLE.tip, P = { emoji: "🤫", color: "#424242", person: rt.byId.hlGelbfish };
    const i = nextRow() ?? await rt.choose(TABLE.tipper, `${E.tipAsk} ${E.tipRisk(R.tipP(heat("tip")))}.`, E.tipRows(T.sizes), P);
    TB.tipped = true;
    if (rt.disposed || i < 0 || i >= T.sizes.length) return;
    const line = tip(T.sizes[i]);
    if (!TB.force.quiet) await rt.say(TABLE.tipper, line, P);
}
export async function sit(rt) {
    if (!live() || holy() || !(ctx.casino && ctx.casino.open)) return;
    const P = Object.assign({ person: rt.byId.host }, LENNY);
    if (wallet.coins < TABLE.min) { if (!TB.force.quiet) await rt.say(TABLE.host, E.tableShort(TABLE.min), P); return; }
    if (!TB.force.quiet) await rt.say(TABLE.host, E.tableHi, P);
    for (let k = 0; k < 12 && !rt.disposed; k++) {
        const i = nextRow() ?? await rt.choose(TABLE.host, `The velvet rope's behind you. ${wallet.coins.toLocaleString("en-US")} in front of you.`, E.tableRows(TABLE.bets), P);
        if (rt.disposed || i < 0 || i >= TABLE.bets.length) break;
        const bet = TABLE.bets[i];
        const r = play(bet);
        if (!r) { if (!TB.force.quiet) await rt.say(TABLE.host, `${bet.toLocaleString("en-US")}? The cage says you're short. The slots say hello.`, P); break; }
        const res = r.win > bet ? `You win ${r.win.toLocaleString("en-US")}.` : r.win > 0 ? `A tie — half back (${r.win.toLocaleString("en-US")}).` : "The house wins. The house is very polite about it.";
        if (!TB.force.quiet) await rt.say("The dealer", E.hand(card(r.me), card(r.them), res), { emoji: "🃏", color: "#1B5E20" });
        if (TB.hands >= 2 && !TB.tipped && !rt.disposed) await quietWord(rt);
    }
    const ev = S.eve;
    if (!rt.disposed && ev && ev.night === S.played && !ev.partied && !TB.force.quiet) await rt.say(TABLE.host, "Lenny: \"The party's in the TKA's top suite tonight. Across the lot. Bring your key — the suite's the key.\"", P);
}
// the rope + Gelbfish beside the host when the casino opens (casino:enter is emitted from inside its room's build)
on("casino:enter", () => {
    try {
        if (!live()) return;
        const rt = current();
        if (!rt || rt.def.id !== "casino") return;
        TB.hands = 0; TB.tipped = false;
        rt.person("hlGelbfish", "npcMan", { x: 5.6, z: 5.2, ry: Math.PI * 1.1 }, { name: "Mr. Gelbfish (a regular at the private table)", colors: { Top: "#212121", Bottom: "#212121", Hair: "#BDBDBD" }, faceLulu: false });
        rt.hot({ id: "hlPrivate", x: 5.0, z: 4.3, r: 1.2, who: "hlGelbfish", label: E.tableRow, enabled: () => live() && !holy(), action: r2 => sit(r2) });
        rt.every(25, 45, r2 => { const p = r2.byId.hlGelbfish; if (p && !r2.busy) r2.bubble(["I don't gamble. I invest in cards.", "The private table has better air. Same air, but it costs more.", "Psst. Nothing. I just like saying psst."][Math.floor(Math.random() * 3)], p.p.obj, 2.8); }, { first: 12 });
    } catch (e) { console.warn("[highlife] private table", e); }
});
export const api = { TB, play, tip, sit, day, get tips() { return tips().map(t => Object.assign({}, t)); } };
