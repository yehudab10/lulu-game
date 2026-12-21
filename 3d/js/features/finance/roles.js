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
import { SWITCH, PAY, CLIENTS, RANKS_BROKER, RANKS_TRADER, RANKS_ANALYST, RANKS_FUND, RANKS_REG, ORDERS, VISIT, NAMES, FUND_NAME, AGENCY, L, L2, L3, L4 } from "./data.js";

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
    quietIn: true,      // (the shift opens on a drawn sheet with a person: no clock-in toast on top of it)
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

export const TRADER = {
    id: "trader", name: "Floor trader", icon: "📣", color: "#0D47A1",
    home: { spot: "bank", room: "bank", hot: "_none", place: "floor", who: "Hershel", name: NAMES.firm },
    quietIn: true,      // (the shift opens on a drawn sheet with a person: no clock-in toast on top of it)
    region: ["us"], adult: false, public: false, indoor: true,
    ways: ["buy"], need: {},
    ranks: RANKS_TRADER.map(name => ({ name, title: "" })),
    shift: { mins: [6, 9], calls: [3, 3] },
    pay: PAY.trader, unit: "orders",
    uniform: uniform("fin_trader", "#0D47A1"),
    strikes: { convicted: 2 },
    players: { look: false, light: [], heavy: [] },
    L: {
        row: L2.traderRow, rowHeld: L2.traderHeld, hired: L2.badgeGot,
        clockIn: "Badge on. Phone to the ear. Hershel is already shouting. That's hello.",
        clockOut: "The bell. The floor's quiet. Your ears aren't.",
        promoted: r => ({
            2: "Clerk! You write the orders down now. Hershel's handwriting is a crime. Yours isn't. Yet.",
            3: "Trader! Your own spot on the floor. It's a square of carpet. It's YOUR square of carpet.",
            4: "Specialist. People shout at YOU now. Shout back. Kindly.",
            5: "Head of the floor. You ring the bell. Ring it like you mean it.",
        })[r] || "",
        fired: "Badge, please. The floor will miss your voice. The floor misses everyone's voice. It's very loud.",
        welcome: (t, rk) => `${rk}! Hershel's on line one. Hershel's always on line one.`,
        quitAsk: "Leaving the floor? Your square of carpet will wait.", quitYes: "🎒 Yes, I quit", quitSaid: "Badge in the box. The floor goes on. It always goes on.",
        early: "Off the floor? Okay. Hershel will shout at the wall instead.",
        next: ["Next order!", "Line one!", "Hershel again!"],
    },
    calls: ORDERS.map(x => ({ id: x.id, emoji: "📣", name: x.side === "buy" ? "A buy" : "A sell", min: x.min || 1, kind: "order", who: x.who, ask: "" })),
};
export const ANALYST = {
    id: "analyst", name: "Analyst", icon: "🔍", color: "#4527A0",
    home: { spot: "bank", room: "bank", hot: "_none", place: "desk", who: "Dr. Margolis", name: NAMES.firm },
    quietIn: true,      // (the shift opens on a drawn sheet with a person: no clock-in toast on top of it)
    region: ["us"], adult: false, public: false, indoor: true,
    ways: ["exam"], need: {},
    ranks: RANKS_ANALYST.map(name => ({ name, title: "" })),
    shift: { mins: [6, 9], calls: [2, 3] },
    pay: PAY.analyst, unit: "reports",
    uniform: uniform("fin_analyst", "#4527A0"),
    strikes: { convicted: 2 },
    players: { look: false, light: [], heavy: [] },
    L: {
        row: L2.analystRow, rowHeld: L2.analystHeld, hired: L2.analystHired,
        clockIn: "Glasses on. Coffee on. The binders are already on the desk. They're always already on the desk.",
        clockOut: "Reports filed. In ink. With your name. No take-backs.",
        promoted: r => ({
            2: "Analyst! You drop the 'junior'. The chair stays the same. The chair is always the same.",
            3: "Senior analyst. People quote you now. Usually wrong. But they quote you.",
            4: "Head of research. You read the reports before anyone else. You also wrote them. Efficient.",
            5: "Partner. Your BUY moves the room. Be careful where you point it.",
        })[r] || "",
        fired: "The ink, please. And the glasses. Those are the firm's glasses.",
        welcome: (t, rk) => `${rk}. Someone from a company is on the way with a binder. They always bring a binder.`,
        quitAsk: "Leaving research? Who'll read the binders? (Nobody. Nobody reads the binders.)", quitYes: "🎒 Yes, I quit", quitSaid: "Ink in the drawer. The binders will miss you. Binders can't miss. But still.",
        early: "Done for today? The binder can wait. Binders are patient.",
        next: ["Next binder!", "And another company.", "Next!"],
    },
    calls: Object.keys(VISIT).map(co => ({ id: co, emoji: "🔍", name: co, min: 1, kind: "report", who: VISIT[co].who, ask: "" })),
};
export const FUNDR = {
    id: "fund", name: "Hedge fund", icon: "🏦", color: "#3E2723",
    home: { spot: "bank", room: "bank", hot: "_none", place: "fund", who: FUND_NAME.boss, name: FUND_NAME.fund },
    quietIn: true,      // (the shift opens on a drawn sheet with a person: no clock-in toast on top of it)
    region: ["us"], adult: false, public: false, indoor: true,
    ways: ["deeds", "buy"], need: {},
    ranks: RANKS_FUND.map(name => ({ name, title: "" })),
    shift: { mins: [6, 9], calls: [3, 3] },
    pay: [[60, 80], [80, 110], [105, 140], [135, 180], [170, 230]], unit: "meetings",
    uniform: uniform("fin_fund", "#3E2723"),
    strikes: { convicted: 2 },
    players: { look: false, light: [], heavy: [] },
    L: {
        row: L3.fundRow, rowHeld: L3.fundHeld, hired: L3.fundHired,
        clockIn: "Vest on. Coffee on. Mr. Kessler is already asking about alpha. He asks about alpha the way other people say good morning.",
        clockOut: "Markets closed. The fund sleeps. The investors don't. They call.",
        promoted: r => ({
            2: "Associate! You get a vest. Everyone at a fund gets a vest. Nobody knows why.",
            3: "Portfolio manager. The money is yours to move. It's not yours. But you move it.",
            4: "Partner. You get a say. Mr. Kessler gets the last say. It's a long say.",
            5: "Founder. Your own fund: Lulu Kapital. Mr. Kessler retires to Boca. He calls daily. About alpha.",
        })[r] || "",
        fired: "The vest, please. Funds are a small world. Small and very well-dressed.",
        welcome: (t, rk) => `${rk}. Mr. Kessler wants a word. The word is 'alpha'.`,
        quitAsk: "Leaving the fund? The investors will ask. I'll say 'personal reasons'. Everybody says 'personal reasons'.", quitYes: "🎒 Yes, I quit", quitSaid: "Vest in the box. The coffee machine will miss you. It's the only one who will.",
        early: "Done for today? The money doesn't sleep. But you can.",
        next: ["Next!", "And the next thing.", "Next on the agenda."],
    },
    calls: [
        { id: "f_meet", emoji: "📊", name: "The morning meeting", min: 1, kind: "meeting", who: FUND_NAME.boss, ask: "" },
        { id: "f_investor", emoji: "💼", name: "An investor", min: 1, kind: "investor", who: "an investor", ask: "" },
        { id: "f_letter", emoji: "✍️", name: "The quarterly letter", min: 2, kind: "letter", who: FUND_NAME.boss, ask: "" },
    ],
};
export const REG = {
    id: "regulator", name: "Investigator", icon: "🕵️", color: "#B71C1C",
    home: { spot: "bank", room: "bank", hot: "_none", place: "desk", who: AGENCY.boss, name: AGENCY.name },
    quietIn: true,      // (the shift opens on a drawn sheet with a person: no clock-in toast on top of it)
    region: ["us"], adult: false, public: true, indoor: true,
    ways: ["exam"], need: {},
    ranks: RANKS_REG.map(name => ({ name, title: "" })),
    shift: { mins: [6, 9], calls: [2, 3] },
    pay: [[55, 75], [75, 100], [95, 130], [125, 165], [160, 215]], unit: "cases",
    uniform: uniform("fin_reg", "#B71C1C"),
    strikes: { convicted: 3 },
    players: { look: false, light: [], heavy: [] },
    L: {
        row: L4.regRow, rowHeld: L4.regHeld, hired: L4.regPass,
        clockIn: "Badge on. Magnifying glass on. It's decorative. Gittel has the case files.",
        clockOut: "Files closed. The funny business takes the night off. So do you.",
        promoted: r => ({
            2: "Investigator! You get a real badge. It has your name on it. Spelled right, even.",
            3: "Senior investigator. The big tapes come to you. Bring snacks. Tapes are long.",
            4: "Chief of enforcement. You sign the subpoenas. Sign them neatly. People frame them.",
            5: "Commissioner. The whole Office is yours. Gittel still has the red pen. Nobody takes Gittel's red pen.",
        })[r] || "",
        fired: "Badge on the desk. The magnifying glass too. Yes, it's decorative. It's still ours.",
        welcome: (t, rk) => `${rk}. Gittel's got a stack of tapes. One of them smells funny.`,
        quitAsk: "Leaving the Office? The funny business will celebrate. Quietly.", quitYes: "🎒 Yes, I quit", quitSaid: "Badge in the drawer. The Office never forgets. It just files.",
        early: "Done? Fine. The tapes will wait. Tapes are patient. Crooks less so.",
        next: ["Next file!", "Another tape.", "Next case."],
    },
    calls: [
        { id: "r_case", emoji: "🔎", name: "A case", min: 1, kind: "case", who: AGENCY.boss, ask: "" },
        { id: "r_case2", emoji: "🔎", name: "Another case", min: 1, kind: "case", who: AGENCY.boss, ask: "" },
    ],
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
TRADER.stage = "trader"; ANALYST.stage = "analyst";
CSWITCH.trader = !!(SWITCH.on && SWITCH.trader);
CSWITCH.analyst = !!(SWITCH.on && SWITCH.analyst);
if (!ROLES.trader) ROLES.trader = TRADER;
if (!ROLES.analyst) ROLES.analyst = ANALYST;
addPieces(TRADER); addPieces(ANALYST);
FUNDR.stage = "fund";
CSWITCH.fund = !!(SWITCH.on && SWITCH.fund);
if (!ROLES.fund) ROLES.fund = FUNDR;
addPieces(FUNDR);
REG.stage = "regulator";
CSWITCH.regulator = !!(SWITCH.on && SWITCH.regulator);
if (!ROLES.regulator) ROLES.regulator = REG;
addPieces(REG);
export { uniform };
export default BROKER;
