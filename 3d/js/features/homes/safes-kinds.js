// features/homes — 🔐 SAFES THAT DIFFER (roadmap 71 d; the owner 2026-12-20: "Safes also seem to be mostly the same"). The hunt
// stays the family's CODE (safes.js: the facts, the pieces inside + at the door + from the neighbours — every kind uses it, so
// the outside clues always mean something); what differs is WHAT it is, WHERE, and HOW she gets it open:
//
//   keypad   the little grey wall safe (behind the picture, under the sink, in the toy box) — the keypad card (as before)
//   dial     a heavy old black safe with a gold wheel (behind the big books, behind the picture) — TURN the dial to each
//            number in turn (◀ ▶ / drag, ✋ sets it), a click for each one that's right
//   floor    a hatch in the floor under the living-room rug — ROLL BACK the rug first (hold ✋), then the keypad
//   tin      a cookie tin with a little wheel padlock (Bubbe's freezer, on top of the fridge) — roll the WHEELS (▲ ▼)
//   cabinet  a grey filing cabinet (an office at home) — find the RIGHT DRAWER (each one slides out, loud), then the cash
//            box's wheels
//   book     a hollow book on the shelf — TAP the spines and listen (a hollow one goes "tonk"), pull the right one (a wrong
//            one brings a shelf down: loud), then its little dial
//
// Pure: the kind is the door's (+ who lives there), the same on every screen. Money, caps and court are safes.js's, unchanged
// (`opened()` is the one way the cash comes out). Contents: the cash + two keepsakes that fit who lives there.
import { hash, rngOf } from "./life.js";

export const KIND_IDS = ["keypad", "dial", "floor", "tin", "cabinet", "book"];
/** How each kind is shown, found and opened. ui: "keypad" | "rotary" | "wheels". */
export const KIND = {
    keypad: { ui: "keypad", label: "🔐 Try the safe" },
    dial: { ui: "rotary", label: "🔐 Turn the dial", where: ["bookcase", "picture"], name: "a heavy old safe with a dial" },
    floor: { ui: "keypad", label: "🔐 Try the floor safe", where: ["rug"], pre: "rug", name: "a safe in the floor, under the rug" },
    tin: { ui: "wheels", label: "🔐 Roll the padlock's wheels", where: ["freezer", "fridgetop"], name: "a cookie tin with a padlock" },
    cabinet: { ui: "wheels", label: "🔐 Turn the cash box's wheels", where: ["cabinet"], pre: "drawers", name: "a locked cash box in the filing cabinet" },
    book: { ui: "rotary", label: "🔐 Turn the book's little dial", where: ["bookcase"], pre: "spines", name: "a hollow book on the shelf" },
};
/** The kind of this door's safe (pure): who lives there leans it. who: homes/who.js (or null). force: tests. */
export function kindOf(home, who, force = null, can = null) {
    if (force && KIND[force]) return force;
    const w = { keypad: 3, dial: 1, floor: 1, tin: 0.5, cabinet: 0.4, book: 0.6 };
    const cast = home.cast || [], has = k => cast.includes(k);
    if (has("bubbe") || has("zeidy")) { w.dial += 2.5; w.tin += 3; }
    if (who) {
        if (who.stage === "bubbe" || who.stage === "three") { w.tin += 2; w.dial += 1; }
        if (who.trade === "baker" || who.trade === "caterer") w.tin += 4;
        if (["accountant", "realtor", "programmer", "dentist", "shopkeeper", "travelAgent", "teacher"].includes(who.trade)) w.cabinet += 5;
        if (["teacher", "musicTeacher", "retired"].includes(who.trade) || who.hobby === "puzzles" || who.hobby === "chess") w.book += 4;
        if (who.money === "wellOff") { w.floor += 2.5; w.dial += 1; }
        if (who.money === "tight") { w.tin += 2; w.keypad += 1; }
    }
    if (can) for (const k of KIND_IDS) if (!can(k)) w[k] = 0;
    const ks = KIND_IDS.filter(k => w[k] > 0), tot = ks.reduce((a, k) => a + w[k], 0);
    let r = rngOf(hash(home.key + ":safekind"))() * tot;
    for (const k of ks) { r -= w[k]; if (r < 0) return k; }
    return "keypad";
}

/** Keepsakes by who lives there (two are shown with the cash — she leaves them, obviously). */
export const KEEP_BY = {
    baker: ["Bubbe's babka recipe, written in a code even SHE can't read anymore", "a sourdough starter's birth certificate. It's named Mordechai."],
    caterer: ["a laminated list: \"WHO DOESN'T EAT WHAT\" — three pages", "a menu signed by a very happy bride"],
    plumber: ["forty spare keys, every one labeled \"SPARE\"", "a golden plunger. A TROPHY. \"Plumber of the Year, 2011\""],
    electrician: ["a fuse from 1952 in a velvet box", "a sketch of the house's wiring that only he understands"],
    contractor: ["the deed to a parking spot", "a drawing: \"the extension — PHASE 9\""],
    accountant: ["receipts. Sorted. By COLOR.", "a framed tax refund check for $3.12"],
    teacher: ["a shoebox of confiscated yo-yos", "an apple from a student. Wax. Twenty years old."],
    musicTeacher: ["a tuning fork in a velvet case", "a recital program from 1988: \"…and on piano, a very nervous Rivky\""],
    weddingBand: ["a set list: every song is \"Od Yishama\"", "a business card from every hall in Brooklyn"],
    nurse: ["a thank-you card from a patient, read a hundred times", "a badge: \"10 YEARS OF NIGHT SHIFTS\""],
    dentist: ["a jar of gold stars for brave kids", "a tooth-shaped stress ball"],
    taxi: ["a map of every shortcut in Brooklyn. Some are lawns.", "a fare receipt for a ride to Canada"],
    travelAgent: ["passports. All expired. All stamped.", "a boarding pass to Eilat from 1999"],
    salesman: ["SALESMAN OF THE MONTH — the original plaque", "the keys to a minivan nobody bought"],
    programmer: ["a USB stick labeled \"DO NOT\"", "the password, on a sticky note: \"password\""],
    shopkeeper: ["the first dollar the shop ever made, framed", "a list of who owes what. Nobody pays."],
    tailor: ["a tape measure that belonged to her grandfather", "a button from a famous coat"],
    florist: ["a pressed rose from her wedding", "a seed packet: \"DO NOT PLANT. SENTIMENTAL.\""],
    mechanic: ["a spark plug in a ring box", "a photo of the first car he fixed"],
    realtor: ["a SOLD sign, signed", "a list: \"houses I'll sell one day\" — this street"],
    retired: ["a letter from the grandchildren in crayon", "the 1972 bowling league trophy, in pieces"],
    tin: ["SEWING BUTTONS. A cookie tin of sewing buttons. Of COURSE.", "three cookies. From last Pesach. Fossilised."],
};
