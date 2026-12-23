// 🏅 NAME BADGES (the owner, 2026-12-04: "give my friend Shloims and all similar account names a small badge next to
// his name for being a QA tester … and maybe do an admin badge for me which is Yehuda").
//
// A badge hangs on a USERNAME — and usernames only ever reach a screen from the server (her own name from `hello`,
// another player's from a signed ticket, a friend's from the friends view), so nobody can type a badge onto herself.
// The server keeps names unique by rules.js › norm (case, underscores and look-alike letters folded), and the badges
// match on that SAME key: the one account holding "Yehuda" (or "yehuda", "Y_ehuda", "Yehud4"…) is the admin.
// (Client only: when a badge should follow an account instead of a name, it belongs on the server — ask the owner.)
//
// One string format everywhere: `tagged("Shloims")` → "Shloims 🧪 QA". Plain text reads fine in every list, toast
// and chat line as it is; the name tag over a car / a player (party/remote.js › NameTag) and `html()` turn the tail
// into a small coloured pill. A username can't hold a space or an emoji, so the tail can't be forged by a name.
//
// To add a badge: one row here (`is` gets the name's norm key). Keep the list tiny — a badge is a thank-you.
import { norm } from "./rules.js";

const key = norm;
export const BADGES = [
    { id: "admin", mark: "🛡️", text: "ADMIN", title: "Admin", bg: "#ffc531", fg: "#2a1c00", is: k => k === key("Yehuda") },
    { id: "qa", mark: "🧪", text: "QA", title: "QA tester", bg: "#27d3b2", fg: "#03261f", is: k => k.includes(key("Shloim")) },
    // 🛠️ she has an app in the Grove (features/apps, roadmap 63): the SERVER says so with the name (server/apps.mjs › badgeOf), never the spelling
    { id: "dev", mark: "🛠️", text: "DEV", title: "Makes apps", bg: "#7a6fd6", fg: "#ffffff", is: k => GIVEN.get(k) === "dev" },
];
/** Badges the server gave with a name: norm key → badge id. */
const GIVEN = new Map();
export function give(name, id) { const k = key(name); if (id) { if (GIVEN.size > 2000) GIVEN.clear(); GIVEN.set(k, id); } else GIVEN.delete(k); }
for (const b of BADGES) b.tail = ` ${b.mark} ${b.text}`;

/** A plain username → its badge row, or null. */
export function badgeOf(name) {
    if (typeof name !== "string" || !/^[A-Za-z][A-Za-z0-9_]{2,15}$/.test(name)) return null;
    const k = key(name);
    return BADGES.find(b => b.is(k)) || null;
}
/** A plain username → the name with its badge's tail ("Shloims 🧪 QA"); anything else comes back as it was. */
export function tagged(name) {
    const b = badgeOf(name);
    return b ? name + b.tail : name;
}
/** Any label → { name: the label without a badge tail, badge: the row or null }. */
export function split(text) {
    const s = String(text == null ? "" : text);
    for (const b of BADGES) { const i = s.indexOf(b.tail); if (i > 0) return { name: s.slice(0, i) + s.slice(i + b.tail.length), badge: b }; }
    return { name: s, badge: null };
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/** A label (tagged or a plain username) → safe HTML: the name + a small pill. */
export function html(text) {
    let { name, badge } = split(text);
    if (!badge) badge = badgeOf(name);
    return esc(name) + (badge ? ` <span class="name-badge" title="${badge.title}" style="background:${badge.bg};color:${badge.fg}">${badge.mark} ${badge.text}</span>` : "");
}
