// features/finance/roles.js — 💹 the Gelt Street jobs as careers role rows, registered into careers' ROLES from HERE (the
// corporate pattern: nothing edited in features/careers/ — its engine, 📱 Jobs and the cap read them like any row).
// Each shift is INDOORS (careers' engine › INDOOR.<role>): broker.js runs the broker's.
//
// The broker's calls ARE the clients (data.js › CLIENTS): `id` = the client, `min` = the rank they start coming at. The
// desk is the stand-in in the bank lobby until ci/wallst's brokerage exists (desk.js).
import { ROLES } from "../careers/roles/index.js";
import { SWITCH as CSWITCH } from "../careers/data.js";
import { PIECES } from "../clothes/data.js";
import { ACC_SHAPES } from "../clothes/wear.js";
import { SWITCH, PAY, CLIENTS, RANKS_BROKER, NAMES, L } from "./data.js";

// the drawn piece (golden rule 12): a green lanyard, the firm's badge, a rolled-up ticker tape in her left hand
ACC_SHAPES.set("career_fin", (p, K) => {
    const c = p.color, body = [], armL = [];
    for (const s of [-1, 1]) body.push(K.part(K.box(0.012, 0.25, 0.008), "#1B5E20", { x: s * 0.05, y: 1.2, z: 0.166, rz: s * 0.2, rx: -0.08 }));
    body.push(K.part(K.box(0.085, 0.115, 0.01), "#FFFFFF", { y: 1.05, z: 0.176 }));
    body.push(K.part(K.box(0.085, 0.024, 0.012), c, { y: 1.096, z: 0.178 }));
    body.push(K.part(K.box(0.05, 0.03, 0.012), "#2E7D32", { x: 0, y: 1.04, z: 0.178 }));
    armL.push(K.part(K.box(0.05, 0.2, 0.05), "#FFF8E1", { x: 0.06, y: -0.48, z: 0.05 }));
    armL.push(K.part(K.box(0.052, 0.03, 0.052), "#2E7D32", { x: 0.06, y: -0.42, z: 0.05 }));
    return { body, armL };
});

const uniform = (pre, color) => [
    { id: `${pre}_blazer`, slot: "top", color, name: "Gelt Street blazer", icon: "🧥", line: "Sharp. One pocket for a pen, one for a calculator, one for a pickle." },
    { id: `${pre}_skirt`, slot: "skirt", color: "#263238", name: "Gelt Street skirt", icon: "👗", line: "Long, charcoal, serious. It has never once gone down 4 %." },
    { id: `${pre}_shoes`, slot: "shoes", color: "#1B1B1B", name: "Floor shoes", icon: "🥿", line: "Quiet. Fast. Made for a floor where everybody shouts." },
    { id: `${pre}_badge`, slot: "acc", shape: "career_fin", color: "#C9A646", name: "Lanyard and the tape", icon: "🪪", line: "A firm badge and a roll of ticker tape. The tape is from 1987. It's sentimental." },
];

export const BROKER = {
    id: "broker", name: "Broker", icon: "📈", color: "#1B5E20",
    home: { spot: "bank", room: "bank", hot: "_none", place: "desk", who: "Mr. Feivish", name: NAMES.firm },
    region: ["us"], adult: false, public: false, indoor: true,
    ways: ["exam"],
    need: {},
    ranks: RANKS_BROKER.map(name => ({ name, title: "" })),
    shift: { mins: [6, 9], calls: [3, 3] },
    pay: PAY.broker,
    unit: "clients",
    uniform: uniform("fin_broker", "#1B5E20"),
    strikes: { convicted: 2 },
    players: { look: false, light: [], heavy: [] },
    L: {
        row: L.row, rowHeld: L.rowHeld,
        hired: L.examPass,
        clockIn: "Badge on. Mug filled. The first client is already fixing his tie in the window.",
        clockOut: "That's the day. Tickets filed. The market says goodnight. Not out loud.",
        promoted: r => ({
            2: "Broker! A real one. Your name goes on a little brass plate. It's the size of a stamp.",
            3: "Senior broker. You get the clients who ask a lot of questions. Congratulations?",
            4: "Branch manager. You're in charge of the desk, the mug and Mr. Feivish. Good luck with the mug.",
            5: "Partner! Your name on the door: Nachas, Gelt & Lulu. The sign guy is coming Tuesday.",
        })[r] || "",
        fired: "Licence on the desk, please. And the mug. No — that's MY mug.",
        welcome: (t, rk) => L.greetBroker(rk),
        quitAsk: "Quitting the desk? The clients will ask for you. I'll say you went into bonds.",
        quitYes: "🎒 Yes, I quit",
        quitSaid: "Licence in the drawer. It keeps. Come back any time.",
        early: L.early,
        next: ["Next!", "Who's next.", "And — next."],
    },
    calls: CLIENTS.map(c => ({ id: c.id, emoji: "🧾", name: c.name, min: c.min, kind: "client", who: c.name, ask: c.hi })),
};

// ── register with the careers engine (its stage = this feature's own switch, mirrored into careers' SWITCH) ──
BROKER.stage = "broker";
CSWITCH.broker = !!(SWITCH.on && SWITCH.broker);
if (!ROLES.broker) ROLES.broker = BROKER;
// (the engine adds role uniforms to clothes' pieces when it loads; these rows come later, so the same here)
export function addPieces(r) {
    for (const u of r.uniform) if (!PIECES.some(p => p.id === u.id)) PIECES.push({ id: u.id, slot: u.slot, shop: "work", prize: true, price: 0, color: u.color, brand: r.name,
        name: u.name, icon: u.icon, line: u.line, style: "uniform", role: r.id, shape: u.shape });
}
addPieces(BROKER);
export { uniform };
export default BROKER;
