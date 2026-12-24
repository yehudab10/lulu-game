// features/computer/data.js — 💻 her computer (roadmap 93): the switch, the brand, where computers stand, the words. No imports.
const Q = typeof location !== "undefined" ? location.search : "", QS = (Q.match(/[?&]computer=([^&]*)/) || [])[1];
/** THE SWITCH: `?computer=0` turns it off for a page, `?computer=1` on. Off = making apps is on the phone again, and the laptop on her desk is a prop. */
export const SWITCH = { on: true };
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
export const ID = "computer";
/** THE RAID and the odd jobs (part d): their own switch, `?raid=0` / `?raid=1` (asked: the page said so itself). */
const QR = (Q.match(/[?&]raid=([^&]*)/) || [])[1];
export const RAID = { on: true, asked: QR };
if (QR === "1" || QR === "on") RAID.on = true;
if (QR === "0" || QR === "off") RAID.on = false;

/** A made-up maker: DREIDEL. Its mark is a little top without letters. The laptop is the Latke 14 (it runs hot). */
export const BRAND = { maker: "Dreidel", model: "Latke 14", line: "It runs hot.", body: "#6C7BD9", dark: "#4553A8", gold: "#FFC62B" };

/** The box: side by side from `wide` px (or from `both` when it lies on its side); "short" / "tall" windows (px) for what stands above the code on an upright phone. */
export const BOX = { wide: 700, both: 600, short: 560, tall: 760 };

/** The desktop's pictures (rules.js › walls says how many a computer brings): sky from top to bottom, the hills from back to front, the sun or the moon. */
export const WALLS = [
    { name: "The road home", sky: ["#39408F", "#8A4F9E", "#C65B9B", "#FFB26B"], hills: ["#5B3A78", "#3D2C5E", "#2B2450"], sun: "#FFE7B0" },
    { name: "Morning in the Catskills", sky: ["#5FA8DC", "#8CC7EA", "#CBE7F2", "#FFF1D0"], hills: ["#6FAE74", "#4C8F5B", "#2F6B45"], sun: "#FFFFFF" },
    { name: "The Shtrand at night", sky: ["#0E1738", "#1B2C5E", "#2C4A86", "#4E74A8"], hills: ["#1F3E66", "#16304F", "#C9B98A"], sun: "#F3F6FF" },
    { name: "Erev Purim", sky: ["#14806F", "#2FB79A", "#F7C948", "#F97F51"], hills: ["#D9467A", "#A8326B", "#5B2A86"], sun: "#FFF7D6" },
    { name: "Kugel, close up", sky: ["#6B3F12", "#A9691F", "#D99A3A", "#F6CF7A"], hills: ["#C98A32", "#9A6420", "#5E3A10"], sun: "#FFF0C2" },
];

/** WHERE COMPUTERS STAND. room: the interior's id · kind: "laptop" | "desk" (a computer for everybody) · x, z, ry: the middle of its table, and which way
 *  somebody sitting at it looks (0 = toward −z, the back wall; spot(rt): worked out from the room) · set: "own" = the room already has the table and the chair (at: the computer, seat, col: the chair's
 *  collider) · way: she walks round
 *  the furniture by these · pin: its place on her Map (fn: worked out) · near: how the phone's row says it · il: in Israel · when(rt): not in every such room */
export const PLACES = [
    { id: "home", room: "luluHome", kind: "laptop", set: "own", at: [6.55, 0.762, -2.45], seat: [6.7, -1.92, Math.PI], col: "deskChair", stand: [6.1, -1.75], pin: "home:ima", near: "on the desk in your room", label: "Sit down at your laptop" },
    { id: "mine", spot: rt => ({ x: rt.data.V.bx - 1.2, z: 2.5, ry: Math.PI }), room: "realestateHouse", kind: "laptop", pin: "mine:", near: "in your own place", label: "Sit down at your laptop" },
    { id: "green", way: [[-2.4, 0.7]], x: -2.15, z: 4.3, ry: Math.PI, room: "appsGreenhouse", kind: "desk", pin: "hw:campus", near: "in the greenhouse at Kumquat Park", label: "Sit down at the classroom's computer" },
    { id: "hall", x: 5.2, z: 2.5, ry: Math.PI, room: "cityhall", kind: "desk", pin: ["midwood:cityhall", "lakewood:cityhall"], near: "at City Hall", label: "Sit down at the public computer", sign: ["PUBLIC COMPUTER", "30 MINUTES. MR. PLOTKIN, THIS MEANS YOU."] },
    { id: "kollege", x: -0.15, z: -5.65, ry: 0, room: "kollege", kind: "desk", pin: "midwood:college", near: "at the Kollege", label: "Sit down at the computer" },
    { id: "tka", x: 9, z: 9.65, ry: Math.PI, room: "hotelLobby", kind: "desk", pin: "jfk:hotel", near: "at the TKA Hotel by JFK", label: "Sit down at the guests' computer" },
    { id: "ilhotel", x: 6, z: 4.6, ry: Math.PI, room: "ilLobby", kind: "desk", il: 1, pin: "", near: "in your hotel", label: "Sit down at the guests' computer" },
    { id: "ilhostel", x: -0.6, z: -2.95, ry: 0, room: "ilHostel", kind: "desk", il: 1, pin: "", near: "in the hostel", label: "Sit down at the guests' computer" },
];

export const L = {
    /** The phone's one row. */
    row: "Make and change apps", at: near => `At a computer now. The nearest is ${near}.`, home: "At a computer now. Yours is on the desk in your room.", lesson: near => `Your lesson waits at a computer: ${near}.`,
    // (a laptop in her bag)
    bag: "Open your laptop", inBag: "It's in your bag.", stand: "Not standing up. A bench, a chair or the car. The hood is fine too.", moving: "Pull over first.", busy: "Not right now.",
    here: "It's right here. Sit down at it.", door: "You're right outside. Go in.", map: "It's on your Map.", nomap: near => `The nearest is ${near}.`,
};
