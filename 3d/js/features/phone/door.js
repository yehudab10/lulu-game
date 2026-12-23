// features/phone — 🚪 THE ONE DOOR (ci/phone, roadmap 81 — the owner 2026-12-21: "I want simplicity").
//
// A feature never picks a place in the phone. It says WHAT it has, and the phone decides where it goes:
//   ctx.phone.add({ kind, id, order?, visible?(), row() → { icon, color?, title, sub?, badge? }, render?(el, api), head?, headIcon? })
//     kind "notice" — something happened / is waiting (one line in 💬 Messages, newest first; it goes away once it's not true)
//     kind "owned"  — a thing she owns or runs and manages from afar (her wallet, shares, route, shop, pets…) → 🔑 My stuff
//     kind "tool"   — a small setting-like tool (🫳 On my screen) → the bottom of 🔑 My stuff
//     kind "person" — someone she can call → 📞 Contacts
//     row().none — "owned", but she hasn't got one yet (a share, a ticket, a secretary…): it stands under "Not yours yet", below
//                  what IS hers, worded as an invitation (ci/polish-connect part 9). Leave the row out only if there's another way in.
//   ctx.phone.text({ …, need: true }) is still how a PERSON texts her (a thread in Messages).
// A NEW icon on the home screen, or a new top-level row, needs the coordinator (AGENTS.md › golden rule 13's phone line).
//
// The old door, ctx.phone.addPin(def), is an ALIAS: a pin gets its kind from KIND below (unknown ids are "owned"), so no
// feature had to change its own file when the shape changed.
export const KIND = {
    whatsnew: "notice", react: "notice", reactChat: "notice", jlmdo: "notice",
    connect: "person", tamperNoise: "person",
    onscreen: "tool",
    town: "gone",            // (🗞️ Kvetch: off since ci/hud landing 3 — never registered now)
};
/** A row that says it is empty is not shown at all (a "none right now" row is clutter). id → (row) → bool */
export const EMPTY = {
    perks: r => /none right now/i.test(String(r.sub || "")),
    lottery: r => !r.badge && !/ticket|card|win/i.test(String(r.sub || "")),      // (only the draw's time: nothing of hers)
};
/** Apps that are NOT on the home screen (the owner, 2026-12-21: "I'd remove the radio app and have it work with the car
 *  switcher" — features/phone/radio.js is that switch). One line here puts an app back. */
export const HOME_OFF = new Set(["radio"]);
/** 🔑 My stuff leads with her MONEY (the coordinator, 2026-12-21: money matters ≤ 2 taps from the home screen, no
 *  scrolling — tested in phonesimple), in this order; then whatever needs her (a badge); then the rest. */
export const FIRST = ["bank", "homes", "myshops", "stocks", "route", "ipo"];
export const kindOf = def => def.kind || KIND[def.id] || "owned";
export const emptyRow = (def, r) => { const f = EMPTY[def.id]; try { return !!(f && f(r)); } catch (e) { return false; } };
