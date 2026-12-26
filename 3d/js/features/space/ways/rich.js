// features/space/ways/rich.js: 💺 the light half of money: what she can ask Reb Zev, what a rocket of her own costs to keep (📞 Mr. Zeitlin's bill, once a played day, however few of them she flies). What is played: richplay.js.
import { ctx, on, hook } from "../../../core/ctx.js";
import { saveSoon, wallet } from "../../../core/save.js";
import { OWN, HULLS, SEAT } from "./ways-data.js";
import { RICH } from "./ways-lines.js";
import { soon } from "./load.js";

export const RB = { S: null, note: () => {}, board: null };
export const fmt = n => Math.round(n).toLocaleString("en-US");
const play = async fn => { const m = await soon("zev"); return m ? fn(m) : null; };
/** What she'd have to be shown to look at a price like that is his business, not a greyed row: anyone may ask. */
export function offers(at) {
    if (at === "tower") return RB.S.own ? [{ id: "mine", label: RICH.mine.up(fmt(OWN.fuel)), act: () => play(m => m.Rich.fuel()) }] : [];      // (where a friend waits for her; Mr. Volt says his line by phone)
    if (at !== "zev") return []; const S = RB.S, L = [], add = (id, label, act) => L.push({ id, label, act: () => play(act), who: "zev" });
    if (!S.own) { add("seat", RICH.seat, m => m.Rich.seat()); add("own", RICH.own, m => m.Rich.buy()); } else { add("up", RICH.mine.up(fmt(OWN.fuel)), m => m.Rich.fuel()); add("paint", RICH.mine.paint(fmt(OWN.repaint)), m => m.Rich.paint(true)); }
    return L;
}
/** Her rocket as anybody should draw it: { paint: { cream, tomato, teal, name }, nose, name } | null = SCHLEP-X's own (site and ride ask; space:way { id: "own", step: "painted" } says when). */
export function hull() { const S = RB.S; if (!S || !S.own || S.late) return null; const h = HULLS.find(q => q.id === S.hull) || HULLS[0]; return { paint: { cream: h.cream, tomato: h.trim, teal: h.belt, name: S.name }, nose: S.nose, name: S.name }; }

// ── what it eats ──
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000)), onBills = () => !!(ctx.highlife && ctx.highlife.on && ctx.highlife.addBill);
/** Once a played day. On THE BILLS with everything else she keeps; with those off, out of her pocket. → "" | "kept" | "paid" | "owes" */
export function day(d = today(), bills = onBills()) {
    const S = RB.S; if (!S || !S.own || S.day === d) return ""; const first = !S.day; S.day = d; if (first) return ""; if (bills) { S.days++; saveSoon(); return "kept"; }
    const due = OWN.keep * (1 + S.days); if (wallet.coins >= due && wallet.spend(due)) { S.days = 0; S.spent += due; if (S.late) even(); saveSoon(); return "paid"; } S.days++; if (S.days >= OWN.lapse * 7 && !S.late) late(); saveSoon(); return "owes";
}
const text = msg => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: "Reb Zev", emoji: "🚀", color: "#D8432E", msg, thread: "SCHLEP-X", need: true, dur: 5 }); } catch (e) { /* no phone */ } };
/** Two weeks behind: it stands in the company's paint till she's even. Never gone, never sold: hers. */
export function late() { const S = RB.S; if (!S.own || S.late) return; S.late = 1; saveSoon(); text(RICH.late); RB.note("own", "late"); }
export function even() { const S = RB.S; if (!S.late) return; S.late = 0; saveSoon(); text(RICH.even); RB.note("own", "painted", { hull: S.hull, nose: S.nose, name: S.name }); }
export const keeper = {
    id: "space", owns: () => !!RB.S && (!!RB.S.own || RB.S.days > 0), lines: () => (RB.S && RB.S.days > 0 && RB.S.own ? [[RICH.bill(RB.S.days), RB.S.days * OWN.keep]] : []), rows: () => (RB.S && RB.S.own ? [[RICH.row, `${fmt(OWN.keep * 7)} a week`]] : []),
    billed() { RB.S.spent += RB.S.days * OWN.keep; RB.S.days = 0; saveSoon(); }, behind(w) { if (w >= OWN.lapse) late(); }, paid() { even(); },
};
on("boot", () => { try { if (ctx.highlife && ctx.highlife.addBill) ctx.highlife.addBill(keeper); } catch (e) { console.warn("[space] bills", e); } });
on("highlife:bill", e => { if (e && e.covered && RB.S && RB.S.late) even(); });
let T = 4; hook("tick", dt => { if ((T -= dt) > 0) return; T = 5; if (ctx.space && ctx.space.live() && RB.S && RB.S.own && !ctx.paused && (ctx.state === "playing" || ctx.state === "footRun")) day(); });
export { SEAT };
