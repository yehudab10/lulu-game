// features/abroad/stowaway.js — 🧳 GATE 18's BOARDING LINE (ci/freedom, golden rule 14). The gate desk (the airport's own,
// features/airport — not edited) says "there's no flight for you yet". Beside it now, through the terminal's public
// addBuilder: the line for KA 613 to Boca. With no ticket of her own, she may
//   • ask for a seat ("Boca's full to the last Bubbe — Israel is the TKA island, by the doors": the real road), or
//   • shuffle into the line with the Bubbes — and get caught, every time: Rex sniffs, Officer Segal asks for the boarding
//     pass, STOWAWAY ATTEMPT goes on her file (a warrant court knows), and she's walked back to the hall's front in front of
//     the whole line (react: a sneaky deed, witnessed).
// The first option just looks. Never on Shabbos / Yom Tov (just the agent's line). Nothing paid, nothing paid out.
import { ctx, on, emit } from "../../core/ctx.js";
import { tone } from "../interiors/fx.js";
import { S } from "./region.js";
import { tripOn } from "./jfk.js";

export const STOW = {
    charge: "STOWAWAY ATTEMPT (KA 613)",
    label: "🧳 Slip into the boarding line · KA 613 to Boca",
    agent: { who: "Gate agent", emoji: "🎫", color: "#283593" },
    ask: "Group three, now boarding! Bubbes with food first, then everybody, slowly. …Boarding pass, sweetie?",
    holy: "Not today, sweetie — and not without a boarding pass. Gut Shabbos.",
    opts: { look: "‹ Just looking", seat: "🎫 \"Can I buy a seat?\"", sneak: "🤫 Shuffle into the line with the Bubbes" },
    seat: "Boca? Sold out to the last Bubbe since Pesach. If you want to GO somewhere — Israel — the TKA island by the doors sells real tickets.",
    her: "*clutches a deli bag* Act natural. I'm a Bubbe. I'm bringing food. I'm basically a Bubbe.",
    rex: "*sniff* *sniff sniff* … WOOF!",
    segal: ["Ma'am. That's the BOARDING line, not the buffet line. Boarding pass? …That's a deli receipt.", "Rex says you've got no boarding pass and half a pastrami. Rex is never wrong. Come with me."],
    line: ["Gevalt, a stowaway! At GATE 18!", "In MY day we stowed away with DIGNITY.", "Honey, film this — for the grandchildren."],
    walked: "Officer Segal walks her all the way back to the front of the hall. The whole line watches.",
};
export const SW = { force: {}, log: [] };
const holy = () => { const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; return !!(d && (d.shabbos || d.yomtov)); };
const note = ev => { SW.log.push(ev); if (SW.log.length > 20) SW.log.shift(); emit("abroad:stowaway", { ev }); };
const pick = a => a[Math.floor(Math.random() * a.length)];

/** ✋ the boarding line. → the outcome: "look" | "seat" | "caught" | "holy" */
export async function boardingLine(rt) {
    const A = STOW.agent;
    if (holy()) { await rt.say(A.who, STOW.holy, A); note("holy"); return "holy"; }
    const i = await rt.choose(A.who, STOW.ask, [STOW.opts.look, STOW.opts.seat, STOW.opts.sneak], A);
    if (rt.disposed) return "look";
    if (i === 1) { await rt.say(A.who, STOW.seat, A); note("seat"); return "seat"; }
    if (i !== 2) { note("look"); return "look"; }
    rt.bubble(STOW.her, rt.lulu.obj, 2.4);
    await rt.wait(1.2);
    if (rt.disposed) return "caught";
    tone(520, 0.08, "square", 0.1, 380);
    await rt.say("Rex", STOW.rex, { emoji: "🐕", color: "#795548" });
    if (rt.disposed) return "caught";
    await rt.say("Officer Segal", pick(STOW.segal), { emoji: "🛴", color: "#1F3A5F" });
    try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([STOW.charge]); } catch (e) { /* no law */ }
    try { if (ctx.react && ctx.react.did) ctx.react.did("stowaway", { sneaky: 1 }, [], "street"); } catch (e) { /* no react */ }
    emit("stat", { id: "stowaways", n: 1 });
    if (!rt.disposed) {
        const door = rt.spot("door") || { x: -26, z: 0 };
        rt.lulu.obj.position.set(door.x + 2.2, 0, door.z);
        try { rt.updateCamera(0, true); } catch (e) { /* */ }
        rt.bubble(pick(STOW.line), rt.lulu.obj, 2.6);
        rt.timers.push({ once: true, t: 2.8, gate: false, fn: () => { if (!rt.disposed) rt.bubble(STOW.walked, rt.lulu.obj, 3); } });
    }
    note("caught");
    return "caught";
}
function builder(rt) {
    if (!tripOn()) return;
    const g = rt.spot("gateTalk");
    if (!g) return;
    const x = g.x, z = g.z + 1.9;
    rt.hot({ id: "stowLine", x, z, r: 1.2, label: STOW.label, enabled: () => !S.ticket, action: r => boardingLine(r) });
    SW.at = { x, z };
}
on("boot", () => { try { const T = ctx.airport && ctx.airport.terminal; if (T && T.addBuilder) T.addBuilder(builder); } catch (e) { console.warn("[abroad] stowaway", e); } });
