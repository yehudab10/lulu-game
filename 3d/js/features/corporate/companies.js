// features/corporate/companies.js — 🏢 MORE COMPANIES (roadmap 72 A, landing 3; plan §6): the Kugelman Building on a
// Midwood street (the SECOND "offices upstairs" front — storefronts › CORP.tower; its ✋ asks which floor), one company a
// floor, each with its people by the hour, its own ladder, its own played work and its own wall board — and the
// CONNECTIONS the owner asked for ("we need more connections around the game"):
//   2 · NEBECH MUTUAL INSURANCE — the agency's payer: its claims desk decides Gold Star's March (both books move)
//   3 · SHTARK HOLDINGS — owns storefronts: the rent roll, the FOR LEASE front on Avenue J, the bank's loan officer
//   4 · FELDSTEIN PAVING & SONS — the town's potholes; the bid for City Hall's road contract; the mayor's office on line 2
// PURE data (Node reads it in corporaterules): rows for ctx.corp.addCompany, STAFF rows, the work (careers call rows: an
// opt's `also` moves ANOTHER company's books — the link), and each company's wall board, seeded by the world's week.
// THE TONE RULE holds: the jokes are on the system (forms, denials, potholes, "& Sons"); nobody is a victim; every crooked
// pick is paper.
import { h01 } from "./rules.js";

const O = (t, q, say, x) => Object.assign({ t, q, say }, x || {});
/** Read-only views a few calls use (set by index.js; Node sees the defaults): her family membership, a shop on the street. */
export const VIEW = { family: () => false, shop: () => "the pickle place on Avenue J" };
const FAMILY = () => { try { return VIEW.family() || ""; } catch (e) { return ""; } };
const SHOP = () => { try { return VIEW.shop() || "the pickle place on Avenue J"; } catch (e) { return "the pickle place on Avenue J"; } };
/** A floor's people: the receptionist, two at the floor's desks, one at the third desk, the boss in the corner office. */
function crew(c) {
    const office = (from, to) => [[0, { off: true }], [from, null], [to, { off: true }]];
    const day = (spots, from = 9, to = 17) => { const d = office(from, to); d[1][1] = spots[0]; return [d[0], d[1], [12, spots[1] || spots[0]], [13, spots[2] || spots[0]], d[2]]; };
    return [
        { id: "recep", desk: true, name: c.recep[0], job: "the receptionist", model: "npcWoman", colors: c.recep[1], day: day([{ at: "recep", sit: true, type: true }, { at: "lunch1", sit: true }, { at: "recep", sit: true, phone: true }], 8, 18), L: { recep: c.recep[2] } },
        { id: "a", name: c.a[0], job: c.a[3], model: c.a[4] || "npcMan", colors: c.a[1], day: day([{ at: "desk1", sit: true, type: true }, { at: "lunch2", sit: true }, { at: "board", acts: ["point", "look", "write", "sigh"] }]), L: { desk1: c.a[2], board: c.a[2] } },
        { id: "b", name: c.b[0], job: c.b[3], model: c.b[4] || "npcWoman", colors: c.b[1], day: day([{ at: "desk2", sit: true, type: true }, { at: "lunch3", sit: true }, { at: "printer", acts: ["facepalm", "point", "sigh", "shrug"] }]), L: { desk2: c.b[2], printer: "PC LOAD LETTER. Every building. Every floor." } },
        { id: "c", name: c.c[0], job: c.c[3], model: c.c[4] || "npcMan", colors: c.c[1], day: day([{ at: "desk3", sit: true, type: true }, { at: "meet", sit: true }, { at: "desk3", sit: true, phone: true }], 10, 18), L: { desk3: c.c[2], meet: c.c[2] } },
        { id: "boss", name: c.boss[0], job: "the CEO", model: c.boss[3] || "npcMan", colors: c.boss[1], day: day([{ at: "corner", sit: true, phone: true }, { at: "meetHead", sit: true }, { at: "corner", sit: true, type: true }], 10, 16),
          dayAlt: [[0, { off: true }], [10, { at: "meetHead", sit: true, type: true }], [16, { off: true }]], L: { corner: c.boss[2], meetHead: c.boss[2] } },
    ];
}

export const TOWER = {
    sign: ["THE KUGELMAN BUILDING", "offices · floors 2 to 4"],
    ask: "The Kugelman Building. The elevator's been 'almost fixed' since 1994. Which floor?",
    floors: [["nebech", "2 · Nebech Mutual Insurance"], ["shtark", "3 · Shtark Holdings"], ["paving", "4 · Feldstein Paving & Sons"]],
};

export const MORE = {
    nebech: {
        row: { id: "nebech", name: "Nebech Mutual Insurance", short: "Nebech Mutual", kind: "insurance", icon: "☂️", town: "midwood", floor: 2,
            colors: { brand: "#26A69A", ink: "#263238", wall: "#ECEFF1", accent: "#00897B" }, tagline: "We cover almost everything. Read page 40.",
            ladder: ["Claims clerk", "Adjuster", "Claims manager", "VP of Denials", "CEO"], boss: "Mr. Plotkin",
            books: { income: 14800, costs: 13900, rep: 48, staff: 22, owes: 60, wobble: 0.06 } },
        staff: crew({ recep: ["Chavi", { Top: "#26A69A", Bottom: "#37474F" }, "Nebech Mutual, please hold. Oh — you're here. In person. Nobody comes in person."],
            a: ["Shmuel", { Top: "#455A64", Bottom: "#263238" }, "Claim 4417: 'the minivan was parked.' The photos say otherwise.", "the adjuster"],
            b: ["Perel", { Top: "#00897B", Bottom: "#37474F" }, "Form 22-B. Form 22-A. Form 22-B-but-blue. I dream in forms.", "the forms lady"],
            c: ["Mr. Hirsch", { Top: "#5D4037", Bottom: "#3E2723" }, "The phone tree has fourteen branches. I planted it. I'm proud.", "the phone-tree man"],
            boss: ["Mr. Plotkin", { Top: "#1C2833", Bottom: "#17202A" }, "Lovely to see you. Whatever it is: page 40."] }),
        board: wk => ({ title: "CLAIMS QUEUE", note: "APPROVE NOTHING BEFORE COFFEE", rows: [["Gold Star ABA", "MARCH"], ["Bumper to Bumper", "BUMPER"], ["Midwood General", "ER VISIT"], ["Slice of Sinai", "OVEN"], ["The Rosens", "MINIVAN"]].map(([fam, what], i) => ({ fam, slots: [0, 1, 2, 3, 4].map(d => (h01(`nb:${wk}:${i}:${d}`) < 0.45 ? (h01(`nb:${wk}:${i}:${d}:s`) < 0.5 ? "DENIED" : "PENDING") : d === i % 5 ? what : "")), hers: false })) }),
        boardLine: "The claims queue. Gold Star's March is on it. Gold Star's March is always on it.",
        calls: [
            { id: "nb_phone_tree", kind: "phone", emoji: "📞", name: "The phone tree", min: 1, max: 2, at: "deskHer", who: "a caller (press 9)",
              ask: "I've pressed 9 eleven times. I want a PERSON. Are you a person?",
              opts: [O("🙂 'I'm a person. What do you need?'", "well", "A PERSON. I'm going to cry. Okay. My claim number is…", { fx: { rep: 3 } }),
                     O("🌳 'Press 4 for more options'", "okay", "…There are more options? There are MORE options.", {}),
                     O("🎵 Back to the hold music", "bad", "(Eleven minutes of the one song. He hangs up. He writes a letter to the Shmooze.)", { fx: { rep: -3 } })] },
            { id: "nb_door_bodyshop", kind: "door", emoji: "🚪", name: "The body shop's man", min: 1, max: 2, at: "deskHer", who: "the body-shop man",
              ask: "Bumper to Bumper. Your adjuster said 'Tuesday'. Which Tuesday? There have been nine Tuesdays.",
              opts: [O("📅 Book Shmuel for tomorrow at 10", "well", "Tomorrow. A real day. I'll bring the photos. I'll bring the bumper.", { fx: { rep: 2 } }),
                     O("📝 Take his number", "okay", "My number. You have it. You've had it since the first Tuesday.", {}),
                     O("🗂️ 'Fill out form 22-B'", "bad", "22-B. Of course. (He fills it out. Slowly. At the counter. For an hour.)", { fx: { rep: -2 } })] },
            { id: "nb_shop_policy", kind: "door", emoji: "🚪", name: "A shop's policy", min: 1, max: 3, at: "deskHer", who: "a shopkeeper",
              ask: () => `Hi! ${SHOP()}. I'd like to insure my shop. Against fire, flood and the Sunday rush.`,
              opts: [O("📄 'The standard policy — and here's what it doesn't cover, in plain words'", "well", "Plain words! At an insurance company! I'm telling everyone on the street.", { fx: { income: 90, rep: 3 } }),
                     O("📞 'Mr. Hirsch's phone tree will help you'", "okay", "The tree. Okay. Which branch is 'shops'? …There's no branch for shops.", { fx: { income: 40 } }),
                     O("💸 'The deluxe plan. You need the deluxe plan.'", "bad", "The deluxe covers meteors. I sell kugel.", { fx: { income: 140, rep: -3 } })] },
            { id: "nb_claim_goldstar", kind: "forms", emoji: "🧾", name: "Gold Star's claims", min: 2, max: 3, at: "desk2", who: "Perel", staff: "b",
              ask: "Gold Star ABA, March: forty-one sessions, paper notes for every one. Approve, ask for more, or deny?",
              opts: [O("✅ Approve: the paper's all there", "well", "Approved. Gold Star's biller is going to faint. Good fainting.", { fx: { costs: 180 }, also: { co: "aba", fx: { income: 220 } } }),
                     O("📄 Ask for form 22-B again", "okay", "Again? They've sent it twice. Okay. Again.", { also: { co: "aba", fx: { income: -60 } } }),
                     O("❌ Deny: 'insufficient documentation'", "bad", "Denied. There were forty-one notes. 'Insufficient.' I'll sign it. I won't like it.", { fx: { income: 120, rep: -4 }, also: { co: "aba", fx: { income: -240, rep: -1 } } })] },
            { id: "nb_adjust", kind: "board", emoji: "🔎", name: "The minivan claim", min: 2, max: 3, at: "boardHer", who: "Shmuel", staff: "a",
              ask: "The Rosens' minivan. Front bumper. They say a shopping cart. The photo shows… a very determined shopping cart.",
              opts: [O("🛒 'A cart did that. Pay it.'", "well", "Paid. The Rosens send a kugel. We're not allowed to accept kugel. We accept the kugel.", { fx: { costs: 90, rep: 3 } }),
                     O("📸 'Send us more photos'", "okay", "More photos. Of the cart too, please. The cart's side of the story.", {}),
                     O("🙅 'Not covered: carts count as weather'", "bad", "Weather. A cart. Shmuel writes it down with a very straight face. Denied.", { fx: { income: 90, rep: -4 } })] },
            { id: "nb_meeting", kind: "meeting", emoji: "🪑", name: "The denials meeting", min: 3, max: 4, at: "meetHer", who: "the claims team",
              ask: "(The weekly 'review'. Mr. Hirsch has a chart of approvals. It's going up. Mr. Plotkin wants it to go down.) You say:",
              opts: [O("📊 'Approvals are up because the paper's better. That saves us appeals.'", "well", "(Mr. Hirsch nods so hard his glasses move. The chart stays up. Nobody minds.)", { fx: { rep: 3, costs: -50 } }),
                     O("🙂 'Let's look at it next week'", "okay", "(Next week. It's always next week at Nebech.)", {}),
                     O("📉 'Deny more. Find page 40 reasons.'", "bad", "(Everyone writes 'page 40' down. Nobody looks up.)", { fx: { income: 200, rep: -5 } })] },
            { id: "nb_padded", kind: "audit", emoji: "🔎", name: "The odd invoice", min: 4, max: 5, at: "meetHer", who: "an auditor from upstairs",
              ask: "This invoice from a provider bills forty-five sessions. Their notes say forty-one. Do we flag it?",
              opts: [O("🚩 'Flag it, ask them for the notes'", "well", "Flagged. Polite letter. Most of these are typos. Some aren't.", { fx: { rep: 2 } }),
                     O("✅ 'Pay it, it's small'", "okay", "Paid. Small things add up. That's sort of our whole business.", { fx: { costs: 60 } }),
                     O("🤝 'Pay it — and ask them for a small thank-you'", "bad", "(He writes nothing down. He's very careful to write nothing down.)", { crook: "kick", fx: { costs: 60 } })] },
            { id: "nb_ceo", kind: "boardroom", emoji: "📈", name: "The board", min: 5, max: 5, at: "meetHer", who: "Mr. Plotkin (the board)", staff: "boss",
              ask: "The board would like to know why approvals are up and the Shmooze calls us 'surprisingly reasonable'.",
              opts: [O("📈 'Fewer appeals, fewer lawyers, happier customers. Here are the numbers.'", "well", "'Surprisingly reasonable.' I'll have it framed. In a reasonable frame.", { fx: { rep: 4 } }),
                     O("📊 Show the good quarters only", "okay", "Lovely quarters. Where's the third one? Never mind.", {}),
                     O("🎨 Promise more denials", "bad", "(The board — Mr. Plotkin — smiles. The Shmooze will not.)", { fx: { income: 150, rep: -4 } })] },
        ],
    },
    shtark: {
        row: { id: "shtark", name: "Shtark Holdings", short: "Shtark Holdings", kind: "holding company", icon: "🏬", town: "midwood", floor: 3,
            colors: { brand: "#C9A227", ink: "#1B2631", wall: "#F4F1EA", accent: "#7D6608" }, tagline: "We own the building you're standing in. Probably.",
            ladder: ["Analyst", "Associate", "Vice president", "Managing director", "CEO"], boss: "Mrs. Shtark",
            books: { income: 21000, costs: 18200, rep: 55, staff: 9, owes: 300, wobble: 0.05 } },
        staff: crew({ recep: ["Gitty", { Top: "#C9A227", Bottom: "#37474F" }, "Shtark Holdings. Mrs. Shtark is in a meeting. Mrs. Shtark is always in a meeting. Mrs. Shtark IS the meeting."],
            a: ["Yehoshua", { Top: "#1B2631", Bottom: "#17202A" }, "The rent roll. Slice of Sinai paid. The dentist paid. The dentist always pays.", "the analyst"],
            b: ["Brachi", { Top: "#7D6608", Bottom: "#37474F" }, "Avenue J, front 6: FOR LEASE since the bagel war. We should do something.", "the leasing lady"],
            c: ["Mr. Fogel", { Top: "#566573", Bottom: "#2C3E50" }, "I handle the bank. The bank handles me. It's a relationship.", "the money man"],
            boss: ["Mrs. Shtark", { Top: "#4A235A", Bottom: "#1B2631" }, "Sit. Not there. There. Good. Now: what do you OWN?", "npcWoman"] }),
        board: wk => ({ title: "RENT ROLL · MIDWOOD", note: "LATE = A PHONE CALL. NICE ONE.", rows: ["Slice of Sinai", "Dentist (upstairs)", "Avenue J · 6", "Kings Hwy · 14", "Gold Star (2nd fl)"].map((fam, i) => ({ fam, slots: [0, 1, 2, 3, 4].map(d => (d === 0 ? (i === 2 ? "VACANT" : h01(`sh:${wk}:${i}`) < 0.25 ? "LATE" : "PAID") : "")), hers: false })) }),
        boardLine: "The rent roll. Everyone paid but Avenue J six. Avenue J six is empty. That's the problem.",
        calls: [
            { id: "sh_phone_tenant", kind: "phone", emoji: "📞", name: "A tenant", min: 1, max: 2, at: "deskHer", who: "the pizza man (on the phone)",
              ask: "The oven vent again. It's leaking. Into the dentist. The dentist is UPSTAIRS. How is it leaking UP?",
              opts: [O("🔧 'A plumber tomorrow at 9, on us'", "well", "On you? ON YOU? I'm sending a pie. A whole pie.", { fx: { costs: 80, rep: 3 } }),
                     O("📝 'I'll tell Brachi'", "okay", "Brachi. Yes. Brachi knows the vent. Brachi and the vent have history.", {}),
                     O("📜 'Check your lease, page 12'", "bad", "Page 12 says 'landlord'. I'm reading it. It says LANDLORD.", { fx: { rep: -3 } })] },
            { id: "sh_door_broker", kind: "door", emoji: "🚪", name: "The broker", min: 1, max: 2, at: "deskHer", who: "Mendel Brick (Brick by Brick Realty)",
              ask: "Mendel Brick! I have a buyer for Kings Highway fourteen. Cash. Today. Mrs. Shtark in?",
              opts: [O("📅 'She's free at 3. I'll tell her it's cash.'", "well", "Three. Cash. You understand this business.", { fx: { rep: 1 } }),
                     O("☕ 'Coffee while you wait?'", "okay", "Coffee. I'll wait. I'm a patient man. I'm not.", {}),
                     O("🚪 Send him straight in", "bad", "(Mrs. Shtark, through the glass, mid-sentence. The face. You know the face.)", { fx: { rep: -1 } })] },
            { id: "sh_rentroll", kind: "board", emoji: "📋", name: "The rent roll", min: 2, max: 3, at: "boardHer", who: "Yehoshua", staff: "a",
              ask: "Avenue J six has been FOR LEASE for a year. A pickle shop wants it. A THIRD pickle shop. Rent it?",
              opts: [O("🥒 'Yes — a fair rent, a year's lease'", "well", "A third pickle shop. Midwood will cope. Midwood will thrive.", { fx: { income: 240, owes: 20 } }),
                     O("⏳ 'Wait for a better offer'", "okay", "Another year. The FOR LEASE sign gets its own birthday.", {}),
                     O("💰 'Double the rent, they'll pay'", "bad", "They won't. They opened across the street. In OUR other building. At the old rent.", { fx: { income: -60, rep: -2 } })] },
            { id: "sh_bank", kind: "lunch", emoji: "🏦", name: "The loan officer", min: 3, max: 5, at: "meetHer", who: "the bank's loan officer",
              ask: "Shtark wants to borrow for the Kugelman roof. Your rent roll, please. And your… projections.",
              opts: [O("📋 'The real rent roll. The vacancy too.'", "well", "Honest projections. Refreshing. Approved, at a decent rate.", { fx: { costs: -150, rep: 2 } }),
                     O("📊 'The good half of the rent roll'", "okay", "Half a rent roll. I'll take half a loan.", { fx: { costs: -50 } }),
                     O("📈 'Every front's full!' (they aren't)", "bad", "(She writes 'FULL?' with a question mark. A big one. Then a second one.)", { crook: "cook", fx: { costs: -200 } })] },
            { id: "sh_meeting", kind: "meeting", emoji: "🪑", name: "The partners' meeting", min: 3, max: 4, at: "meetHer", who: "the partners",
              ask: "(Mrs. Shtark at the head. Mr. Fogel with the bank's letter. Brachi with a list of leaks.) You start with:",
              opts: [O("🔧 'The leaks first. Tenants who stay pay rent.'", "well", "(Mrs. Shtark: 'Finally, someone who owns buildings like a grown-up.')", { fx: { rep: 3, costs: 60 } }),
                     O("📈 'The bank first'", "okay", "(Mr. Fogel reads the letter. Twice. Nobody follows it the first time.)", {}),
                     O("🏗️ 'Let's buy more buildings'", "bad", "(Mrs. Shtark: 'With what? With the leaks?')", { fx: { rep: -3 } })] },
            // the Shpilkis family as a "partner" (careers' family, roadmap 64 §6.8 — read only: ctx.careers.has("mafia"))
            { id: "sh_partner", kind: "lunch", emoji: "🐟", name: "The family's offer", min: 3, max: 5, at: "meetHer", cast: "man", who: "Mr. Shpilkis's nephew, Benny",
              ask: () => (FAMILY() === "talked" ? "We heard what you said in court. Lunch is over. (Benny wraps his herring and leaves. The tin stays closed.)" : FAMILY() === "member" ? "Cousin! Uncle Zalman says you understand business. Avenue J six. We 'invest'. Cash. In a herring tin. You lease it to us for nothing. Everybody's happy." : "Avenue J six. My uncle would like to 'invest'. Cash. In a herring tin. You lease it to a nice herring shop. Everybody's happy."),
              opts: [O("🙅 'Our money comes from the bank. Have a nice lunch.'", "well", "(He wraps his herring. 'Uncle Zalman will be… disappointed.' He's smiling. Mostly.)", { fx: { rep: 2 } }),
                     O("🤔 'Let me think about it'", "okay", "Think. Sure. Thinking's free. The herring isn't.", {}),
                     O("🤝 Take the herring tin", "bad", "(The tin is heavy. It is not heavy with herring.)", { crook: "launder", fx: { income: 250 } })] },
            // player shops as CLIENTS (read only: ctx.playershops — her own shops and the neighbours'; never a coin from them)
            { id: "sh_tenant_shop", kind: "phone", emoji: "📞", name: "A shopkeeper on the line", min: 1, max: 3, at: "deskHer", who: "a shopkeeper (on the phone)",
              ask: () => `It's ${SHOP()}. The awning. The awning is doing a thing. A flapping thing. Is that a landlord thing?`,
              opts: [O("🔧 'A man with a ladder tomorrow at 10'", "well", "A ladder! A man! Tomorrow! You people are a dream.", { fx: { rep: 2, costs: 40 } }),
                     O("📝 'I'll tell Brachi'", "okay", "Brachi. Everyone says Brachi. I've never met Brachi.", {}),
                     O("📜 'Page 12 of your lease'", "bad", "Page 12 says 'awning: see page 13'. There is no page 13.", { fx: { rep: -2 } })] },
            { id: "sh_deal", kind: "boardroom", emoji: "🏬", name: "The deal", min: 4, max: 5, at: "meetHer", who: "Mrs. Shtark", staff: "boss",
              ask: "Kings Highway fourteen. Mendel's buyer offers cash. Or we keep it and finally fix the awning. Your call.",
              opts: [O("🏪 'Keep it, fix the awning, lease it properly'", "well", "Patient money. My father's way. He was right about awnings.", { fx: { income: 200, rep: 3 } }),
                     O("💵 'Sell for the cash'", "okay", "Cash is cash. I'll miss the awning. I won't.", { fx: { income: 400, rep: -1 } }),
                     O("🔥 'Let it sit empty: worth more on paper'", "bad", "(A FOR LEASE sign forever. The block gets a little greyer.)", { fx: { rep: -4 } })] },
        ],
    },
    paving: {
        row: { id: "paving", name: "Feldstein Paving & Sons", short: "Feldstein Paving", kind: "paving contractor", icon: "🚧", town: "midwood", floor: 4,
            colors: { brand: "#F57C00", ink: "#212121", wall: "#F5F5F5", accent: "#E65100" }, tagline: "We fill potholes. Eventually. & Sons.",
            ladder: ["Dispatcher", "Estimator", "Project manager", "Son #3 (honorary)", "CEO"], boss: "Old Feldstein",
            books: { income: 12500, costs: 11800, rep: 41, staff: 31, owes: 220, wobble: 0.1 } },
        staff: crew({ recep: ["Raizy", { Top: "#F57C00", Bottom: "#37474F" }, "Feldstein Paving. If it's about Avenue J, we know. We KNOW."],
            a: ["Son #1 (Avrumi)", { Top: "#E65100", Bottom: "#3E2723" }, "The pothole list. Two hundred and six. Two hundred and seven. It's growing while I count.", "the eldest son"],
            b: ["Son #2 (Shloimy)", { Top: "#795548", Bottom: "#3E2723" }, "Asphalt's up again. Everything's up again. Except the roads. The roads are down.", "the middle son"],
            c: ["Leah (the accountant)", { Top: "#455A64", Bottom: "#263238" }, "I'm not a son. I'm the one who knows where the money is.", "the accountant", "npcWoman"],
            boss: ["Old Feldstein", { Top: "#4E342E", Bottom: "#3E2723" }, "In my day we paved with patience. And asphalt. Mostly patience."] }),
        board: wk => ({ title: "POTHOLES · MIDWOOD", note: "FILLED THIS WEEK: SEE BELOW (SEE NOTHING)", rows: ["Avenue J", "Avenue M", "Kings Highway", "Coney Island Ave", "Ocean Parkway"].map((fam, i) => ({ fam, slots: [0, 1, 2, 3, 4].map(d => (h01(`pv:${wk}:${i}:${d}`) < 0.4 ? ["CREW A", "CREW B", "SONS"][Math.floor(h01(`pv:${wk}:${i}:${d}:c`) * 3)] : "")), hers: false })) }),
        boardLine: "The pothole board. Every street's on it. Every street's always on it.",
        calls: [
            { id: "pv_phone_mayor", kind: "phone", emoji: "📞", name: "The mayor's office (line 2)", min: 1, max: 3, at: "deskHer", who: "the mayor's office (on the phone)",
              ask: "City Hall here. The pothole on Avenue J and Coney Island — the one with the duck in it. When?",
              opts: [O("🚧 'A crew there tomorrow at 7'", "well", "Tomorrow. I'll tell the mayor. I'll tell the duck.", { fx: { rep: 3, costs: 60 } }),
                     O("📝 'It's on the list'", "okay", "'The list.' The famous list. Okay.", {}),
                     O("🤷 'Potholes are seasonal'", "bad", "(Line 2 is very quiet. Then the mayor's aide, very calm: 'Seasonal.')", { fx: { rep: -3 } })] },
            { id: "pv_door_neighbor", kind: "door", emoji: "🚪", name: "The neighbour", min: 1, max: 2, at: "deskHer", who: "Mrs. Glick from Avenue J",
              ask: "Your crew dug up my street on Tuesday. It's Friday. The hole is still there. I've named it.",
              opts: [O("📅 'Avrumi's crew, Monday at 7 — written down'", "well", "Monday. Written. I'll bring the crew coffee. I'll watch them drink it.", { fx: { rep: 3 } }),
                     O("☕ 'Coffee? Avrumi will call you'", "okay", "Avrumi. Every Feldstein is 'Avrumi will call you'.", {}),
                     O("🗺️ 'That's City Hall's hole, not ours'", "bad", "It has your cone in it. Orange. FELDSTEIN on the side.", { fx: { rep: -3 } })] },
            { id: "pv_estimate", kind: "board", emoji: "🧮", name: "The estimate", min: 2, max: 3, at: "boardHer", who: "Son #1 (Avrumi)", staff: "a",
              ask: "Kings Highway, 200 metres. Asphalt, two crews, three days. What goes on the estimate?",
              opts: [O("🧮 'The real cost plus a fair margin'", "well", "Fair. City Hall will take fair. Papa will say 'too fair'. Papa says that.", { fx: { income: 180, rep: 2 } }),
                     O("📐 'Round up a little'", "okay", "A little. We always round up a little. It's practically a tradition.", { fx: { income: 220 } }),
                     O("💸 'Triple it — they always cut it in half'", "bad", "(Leah, from her desk: 'They don't cut it in half. They READ it.')", { fx: { income: 120, rep: -4 } })] },
            { id: "pv_bid", kind: "permit", emoji: "🏛️", name: "The City Hall bid", min: 3, max: 5, at: "cornerHer", who: "the city's contracts officer",
              ask: "The road contract. Three bids. Yours is the middle one. Anything you'd like to tell me before I open the envelopes?",
              opts: [O("📄 'Just that our crews finish on time — here's last year's list'", "well", "Proof. Dated. The envelopes say the same. You win it fair.", { fx: { income: 300, owes: 30, rep: 2 } }),
                     O("🙂 'No, thank you'", "okay", "No? Bold. Okay. (You come second. The other one has a duck problem.)", {}),
                     O("✉️ An envelope for 'the coffee fund'", "bad", "(He looks at it. He looks at the door. It's closed. He takes it.)", { crook: "kick", fx: { income: 300 } })] },
            { id: "pv_meeting", kind: "meeting", emoji: "🪑", name: "The family meeting", min: 3, max: 4, at: "meetHer", who: "the sons",
              ask: "(Avrumi wants new trucks. Shloimy wants new asphalt. Leah wants everyone to stop wanting things.) You say:",
              opts: [O("📋 'Leah first: what can we afford?'", "well", "(Leah, quietly: 'Thank you.' Avrumi gets one truck. Used. It's lovely.)", { fx: { costs: -80, rep: 2 } }),
                     O("🚚 'Trucks!'", "okay", "(Three trucks. Leah closes her laptop slowly.)", { fx: { costs: 200 } }),
                     O("😤 'Nobody gets anything'", "bad", "(Shloimy goes to work for the other company. The one with the duck.)", { fx: { rep: -3 } })] },
            { id: "pv_ceo", kind: "boardroom", emoji: "📈", name: "Papa's review", min: 5, max: 5, at: "meetHer", who: "Old Feldstein (the board)", staff: "boss",
              ask: "Show me the year. The potholes filled, the money, the sons. In that order.",
              opts: [O("📈 'Filled: 140. Money: up, a little. Sons: still sons.'", "well", "A little up and still sons. My father would be proud. He'd say 'too fair'.", { fx: { rep: 3 } }),
                     O("📊 'The money first'", "okay", "The money first. Fine. My father would sigh. I'm sighing.", {}),
                     O("🎨 Show a map with every hole 'filled' in green", "bad", "(He drives down Avenue J that afternoon. He comes back. Quietly.)", { fx: { rep: -5 } })] },
        ],
    },
};
