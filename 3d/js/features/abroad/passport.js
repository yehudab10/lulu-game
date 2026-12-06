// features/abroad/passport.js — 📘 A PASSPORT: a City Hall errand (features/cityhall's Permits window — the permits pattern:
// a window hook, nothing in cityhall's files changes). A photo (it's bad — forever), a form with two silly questions, the fee;
// ready in PASSPORT.days real days, or PASSPORT.expediteMins minutes for the expedite fee. Only while the trip is switched on.
import { ctx } from "../../core/ctx.js";
import { addWindowHook, WIN_LABELS } from "../cityhall/lobby.js";
import { PASSPORT, SWITCH } from "./data.js";
import { passport, applyPassport, mmss } from "./tickets.js";

/** The photo (one of these, picked at the window and kept forever — the 📱 card shows it). */
export const PHOTOS = [
    "mid-blink, mouth open, like she just heard the price of a kugel",
    "a sneeze, caught at its very peak",
    "startled, as if the camera owed her money",
    "half a smile, half a yawn, all chin",
];
const Q = [
    { q: "Form P-1, line 9: 'Have you ever been to Israel?' (Check one)", a: ["✅ No", "✅ In a dream", "✅ My Bubbe has"] },
    { q: "Line 14: 'Height, in inches.' (Not in kugels.)", a: ["📏 Five-something", "📏 Tall for a Lulu", "📏 Ask Ima"] },
    { q: "Line 22: 'Distinguishing marks.'", a: ["🎀 A bow", "😬 The face in the photo", "🚗 Several tickets"] },
];
const pick = a => a[Math.floor(Math.random() * a.length)];

addWindowHook("permits", async (rt, who, name, how) => {
    if (!SWITCH.on || !(ctx.region && !ctx.region.abroad)) return false;
    const st = passport();
    const o = { emoji: "📘", person: who, color: "#1565C0" };
    if (st.state === "applied") {
        const i = await rt.choose(name, `Your passport? Still being made. ${st.expedited ? "Expedited" : "Regular"} — ${mmss(st.left)} to go. Government time.`, ["👍 Okay", "📝 Something else"], o);
        return i !== 1;
    }
    if (st.state === "ready") return false;
    // (she already said "a passport" at the window's own menu — cityhall/lobby.js › offers: don't ask twice)
    if (!(how && how.picked)) {
        const i = await rt.choose(name, "Permits. Passports too — don't ask why. What do you need?", [`📘 A passport · ${PASSPORT.fee} 💰`, "📝 Something else"], o);
        if (rt.disposed) return true;
        if (i !== 0) return false;
    }
    // the photo
    const ph = Math.floor(Math.random() * PHOTOS.length);
    await rt.say(name, "Stand on the X. Don't smile. Don't NOT smile. …*FLASH*", o);
    if (rt.disposed) return true;
    if (who) rt.burst(who.p.obj.position.clone().setY(1.6), ["#FFFFFF", "#FFF59D"], 10, 1.4, 0.05);
    await rt.say("Lulu", `I look ${PHOTOS[ph]}. Can we—  "No retakes. It's yours for ten years."`, { emoji: "📸" });
    if (rt.disposed) return true;
    for (const q of Q.slice().sort(() => Math.random() - 0.5).slice(0, 2)) {
        const k = await rt.choose(name, q.q, q.a, o);
        if (rt.disposed || k < 0) return true;
    }
    const k = await rt.choose(name, `Regular: ready in ${PASSPORT.days} days. Expedited: ${PASSPORT.expediteMins} minutes, ${PASSPORT.expedite} more. We have a guy.`,
        [`🐢 Regular · ${PASSPORT.fee} 💰`, `🚀 Expedited · ${PASSPORT.fee + PASSPORT.expedite} 💰`, "‹ Not today"], o);
    if (rt.disposed || k < 0 || k > 1) return true;
    const r = applyPassport({ expedite: k === 1, photo: ph });
    if (!r.ok) { await rt.say(name, "The machine says your card says no. The machine is never wrong. Except about everything else.", o); return true; }
    await rt.say(name, k === 1 ? `Expedited. ${PASSPORT.expediteMins} minutes. It'll come to your phone — the 📘 in Messages › ✈️ TKA.` : `${PASSPORT.days} days. Business days. Ours, not yours.`, o);
    return true;
}, 5, () => {
    if (!SWITCH.on || !(ctx.region && !ctx.region.abroad)) return null;
    const st = passport().state;
    return st === "none" ? `📘 A passport · ${PASSPORT.fee} 💰` : st === "applied" ? "📘 Is my passport ready?" : null;
});
const prev = WIN_LABELS.permits;
WIN_LABELS.permits = () => (prev && prev()) || (SWITCH.on && ctx.region && !ctx.region.abroad && passport().state === "none" ? "📘 PERMITS — passports too" : null);
