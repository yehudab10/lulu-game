// features/storefronts/afterhours.js — 🔔 AFTER HOURS (ci/freedom, golden rule 14). A shut shop used to be a sign and a rattle,
// full stop. Now (NOT on Shabbos / Yom Tov — those stay simply shut: the coordinator, 2026-12-20) the sign is the first ✋;
// a second ✋ KNOCKS. The owner lives upstairs: today's mood of that shop (a hash of the shop + the date) decides —
//   • "Fine, FINE. For you I open. {fee} for the trouble." → a third ✋ pays (KNOCK.fee, a sink) and she's in, as if open;
//   • "WE'RE CLOSED! It says so on the DOOR!" — from the window above, and that's that.
// Never coins. Her knock is her scene; friends see her at the door.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { tone } from "../interiors/fx.js";
import { seed, dayKey } from "../shops/kit.js";
import { holyNow } from "./hours.js";

export const KNOCK = {
    soft: 0.4,          // the share of owners who come down today
    fee: 10,            // "for the trouble" (a cost, never a source)
    window: 5,          // s: the next ✋ that follows on
    lines: {
        open: ["Fine, FINE. For you I open. {fee} for the trouble.", "*a window opens upstairs* …Again with the knocking. Okay. {fee} and I put on my slippers."],
        no: ["WE'RE CLOSED! It says so on the DOOR!", "*a window opens upstairs* Do you know what TIME it is? Come back when the sign says!", "*the light upstairs goes out*"],
        broke: "{fee}. You don't have {fee}? Then you don't have a shop. Goodnight!",
    },
    label: { knock: name => `🔔 KNOCK — ${name}`, come: n => `💸 COME IN — ${n} 💰` },
};
/** What's going on at a shut door: { id, stage: "sign" | "open", until } */
export const KN = { at: null, stage: null, until: 0, force: null, log: [] };
const pick = a => a[Math.floor(Math.random() * a.length)];
const now = () => ctx.time || 0;
const live = id => KN.at === id && now() < KN.until;
/** Would this shop's owner come down today? (stable for the day) */
export function opens(front) { return KN.force != null ? !!KN.force : seed(`knock|${front.id}|${dayKey()}`) < KNOCK.soft; }
const upstairs = front => { const d = front.door; return d ? new THREE.Vector3(d.x - (front.nx || 0) * 2.4, 4.2, d.z - (front.nz || 0) * 2.4) : null; };
function say(front, text) { const at = upstairs(front); if (at && ctx.foot && ctx.foot.say) ctx.foot.say(at, text, 3, { own: true }); }

/**
 * ✋ at a CLOSED shop's door. host = { sign() (the old line + the rattle), enter(front, { after: true }) }. → true (handled)
 * | false (Shabbos / Yom Tov: the caller does the old thing).
 */
export function knock(front, host) {
    if (holyNow()) return false;
    const T = now();
    if (live(front.id) && KN.stage === "open") {
        KN.at = null;
        if (!(wallet.coins >= KNOCK.fee) || !wallet.spend(KNOCK.fee)) { say(front, KNOCK.lines.broke.replace(/\{fee\}/g, KNOCK.fee)); KN.log.push({ id: front.id, ev: "broke" }); return true; }
        emit("stat", { id: "afterHours", n: 1 });
        emit("storefronts:knock", { id: front.id, ev: "in" });
        KN.log.push({ id: front.id, ev: "in" });
        host.enter(front, { after: true });
        return true;
    }
    if (live(front.id) && KN.stage === "sign") {
        // the knock: three raps on the glass, then the window upstairs
        tone(180, 0.06, "square", 0.08); tone(180, 0.06, "square", 0.08, 0, 0.18); tone(180, 0.06, "square", 0.08, 0, 0.36);
        if (front.door && ctx.doors) ctx.doors.rattle(front.door.x, front.door.z);
        const yes = opens(front);
        KN.log.push({ id: front.id, ev: yes ? "open" : "no" });
        emit("storefronts:knock", { id: front.id, ev: yes ? "open" : "no" });
        if (yes) { KN.stage = "open"; KN.until = T + KNOCK.window; say(front, pick(KNOCK.lines.open).replace(/\{fee\}/g, KNOCK.fee)); }
        else { KN.at = null; say(front, pick(KNOCK.lines.no)); }
        return true;
    }
    host.sign();
    KN.at = front.id; KN.stage = "sign"; KN.until = T + KNOCK.window;
    return true;
}
/** The door's ✋ label while a knock is under way ("" = the usual CLOSED line). */
export function label(front, name) {
    if (holyNow() || !live(front.id)) return "";
    return KN.stage === "open" ? KNOCK.label.come(KNOCK.fee) : KNOCK.label.knock(name);
}
