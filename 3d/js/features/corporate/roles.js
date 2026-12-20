// features/corporate/roles.js — 💼 THE OFFICE JOB: the corporate ladder as ONE careers role row (`corp`), registered into
// careers' ROLES from HERE (nothing edited in features/careers/: careers' engine, desks, 📱 Jobs and the cap read it like
// any row). Its five ranks ARE the ladder's rungs (data.js › LADDER; a company renames them: COMPANIES.<id>.ladder). A
// shift is INDOORS in the company's office (work.js runs it: engine.js › INDOOR.corp): 3–4 pieces of played work drawn
// from the rung's own table below (`min` / `max` = the rung), seeded by the shift (a reload never re-rolls).
//
// A call: { id, kind, emoji, name, min, max, at (the room's spot she works at), cast (who walks up / rings), who, ask,
//           opts: [{ t, q, say, fx: { rep, income, costs, owes } (the company's books), crook? (a play in data.js › CROOK) }] }
// THE TONE RULE (roadmap 69): the people on the phone are parents, insurers, couriers — a child is never a prop, a gag or a
// victim; the families are people. Every crooked pick is PAPER.
import { ROLES } from "../careers/roles/index.js";
import { SWITCH as CSWITCH } from "../careers/data.js";
import { PIECES } from "../clothes/data.js";
import { SWITCH, LADDER, PAY } from "./data.js";

const O = (t, q, say, x) => Object.assign({ t, q, say }, x || {});
export const CORP = {
    id: "corp", name: "Office job", icon: "💼", color: "#1E3A5F",
    // (where she clocks in: the company's office — index.js sets home.at / home.when from the front she walked in by)
    home: { spot: "corp", room: "corpOffice", hot: "_none", place: "office", who: "Shaindy", name: "Gold Star ABA" },
    region: ["us"], adult: false, public: false, indoor: true,
    ways: ["apply"],
    need: {},
    ranks: LADDER.map(name => ({ name, title: "" })),
    shift: { mins: [6, 9], calls: [3, 3] },
    pay: PAY,
    unit: "jobs",
    uniform: [
        { id: "corp_blazer", slot: "top", color: "#1E3A5F", name: "Office blazer", icon: "🧥", line: "Navy. It has a pocket for a pen and a pocket for the pen's cap." },
        { id: "corp_skirt", slot: "skirt", color: "#37474F", name: "Office skirt", icon: "👗", line: "Long, grey, and it does not wrinkle. It has been sat on through four meetings." },
        { id: "corp_shoes", slot: "shoes", color: "#212121", name: "Office flats", icon: "🥿", line: "Black. Quiet on the carpet. Loud on the stairs." },
        { id: "corp_badge", slot: "acc", shape: "career_corp", color: "#F2B705", name: "Lanyard and the badge", icon: "🪪", line: "A badge that opens one door. It's the supply closet. It's a good closet." },
    ],
    strikes: { convicted: 2 },
    players: { look: false, light: [], heavy: [] },
    L: {
        row: "💼 Ask about a job",
        rowHeld: r => `💼 My job (${r})`,
        greet: "Gold Star, welcome! Sign in. Lollipop? They're for the kids. Take one anyway.",
        hired: "You're hired! Front desk. That's my desk. We share. The left drawer is mine.",
        clockIn: "Badge on. The phone's already ringing. It's always already ringing.",
        clockOut: "That's the day. Badge off. The phone keeps ringing. It's not your phone till tomorrow.",
        promoted: r => ({
            2: "Scheduling and billing! You get Mordy's spare chair. It leans. Lean with it.",
            3: "Office manager. You run the Tuesday meeting. Bring bagels. The meeting is about bagels.",
            4: "Director of operations. You have a door. You can close it. Nobody will knock. They'll text.",
            5: "CEO. Mr. Gelt's moving to 'the board'. The board is Mr. Gelt. Your chair spins. Don't.",
        })[r] || "",
        fired: "Badge, please. And the stapler. Yes, the GOOD stapler.",
        welcome: (t, rk) => `Morning, ${rk}! Your mail's in your slot. It's a pen. Someone returned your pen.`,
        quitAsk: "Quitting? We'll miss you. The coffee machine won't. It doesn't like anyone.",
        quitYes: "🎒 Yes, I quit",
        quitSaid: "Badge in the box. Come back anytime. Your chair will be here. Leaning.",
        early: "Going? Okay. I'll put the phone on 'busy'. It's always on 'busy'.",
        next: ["Next!", "Okay, who's next.", "And… next."],
    },
    calls: [
        // ── rung 1: THE FRONT DESK (roadmap 66's start: the calendar, the calls, who gets in to see the boss) ──
        { id: "phone_parent", kind: "phone", emoji: "📞", name: "The phone", min: 1, max: 2, at: "deskHer", cast: "woman", who: "Mrs. Rosen (on the phone)",
          ask: "Hi, it's Mrs. Rosen — Tuesday's no good, we have a dentist, can the technician come Wednesday? Same time? Or earlier? Or later?",
          opts: [O("📅 Move it to Wednesday on the calendar", "well", "Wednesday! You're an angel. I'll tell him. He'll tell the whole bus.", { fx: { rep: 2 }, cal: "wed" }),
                 O("📝 Take a message for Mordy", "okay", "A message. Okay. Mordy. Is Mordy real? I've never seen Mordy.", { fx: { rep: 0 } }),
                 O("🎵 Put her on hold", "bad", "…♪ (the hold music. It is one song. It is eleven minutes.)", { fx: { rep: -2 } })] },
        { id: "phone_insurer", kind: "phone", emoji: "📞", name: "The insurance", min: 1, max: 2, at: "deskHer", cast: "man", who: "Nebech Mutual (on the phone)",
          ask: "This is Nebech Mutual. We need form 22-B for the March hours. Not 22-A. Never 22-A. Do you have 22-B?",
          opts: [O("📂 Find 22-B and fax it", "well", "Received. Unbelievable. Nobody sends 22-B. I'm telling my supervisor.", { fx: { income: 120 }, cal: "fax" }),
                 O("📞 Put him through to Rivky", "okay", "Rivky. Of course. Everyone puts me through to Rivky.", {}),
                 O("📄 Send 22-A", "bad", "That's 22-A. We'll be rejecting this. Gently. With a letter.", { fx: { income: -80 } })] },
        { id: "phone_boss_mom", kind: "phone", emoji: "📞", name: "The boss's mother", min: 1, max: 1, at: "deskHer", cast: "bubbe", who: "Mrs. Gelt (on the phone)",
          ask: "Is my son there? Tell him his mother called. Don't tell him it's urgent. Tell him it's VERY urgent. It's about the brisket.",
          opts: [O("📞 Put her straight through", "well", "Ma? Ma, I'm in a — yes. Yes, the brisket. (He's smiling. Don't tell anyone.)", { fx: { rep: 1 } }),
                 O("📝 'He's in a meeting'", "okay", "A meeting. He's always in a meeting. I'll call back in four minutes.", {}),
                 O("🤐 Hang up", "bad", "(She calls back. Four minutes. On the dot. Then again.)", { fx: { rep: -1 } })] },
        { id: "door_courier", kind: "door", emoji: "🚪", name: "The door", min: 1, max: 2, at: "deskHer", cast: "man", who: "the courier",
          ask: "Box for Gold Star. Sign here. And here. And — here. The box is mostly air. It's a box of smaller boxes.",
          opts: [O("✍️ Sign, and send it to the supply closet", "well", "Signed, sealed, closeted. You've done this before.", { fx: { costs: -40 } }),
                 O("🔍 Open it first, right here", "okay", "Smaller boxes. I told you. Anyway, sign.", {}),
                 O("🙅 'We didn't order anything'", "bad", "Okay. It goes back to the depot. In six weeks it comes back. Bigger.", { fx: { costs: 60 } })] },
        { id: "door_parent", kind: "door", emoji: "🚪", name: "Who gets in", min: 1, max: 2, at: "deskHer", cast: "man", who: "Mr. Weiss, a father",
          ask: "I need to see somebody about the schedule. Just five minutes. The schedule — it says 'TBD'. For three weeks it says TBD.",
          opts: [O("📅 Book him in with Mordy at 2", "well", "Two o'clock. A real time. I'm writing it on my hand.", { fx: { rep: 3 }, cal: "two" }),
                 O("☕ Coffee, and a seat while you ask Mordy", "okay", "Coffee's good. TBD is still TBD, but the coffee's good.", { fx: { rep: 1 } }),
                 O("🚪 Send him straight into Mr. Gelt's office", "bad", "(Mr. Gelt, through the glass, with the face. The face says: why.)", { fx: { rep: -1 } })] },
        { id: "door_brochure", kind: "door", emoji: "🚪", name: "The man with the brochure", min: 1, max: 1, at: "deskHer", cast: "man", who: "a man with a brochure",
          ask: "Good morning! Have you heard about SYNERGY? Ten minutes with your CEO and your whole office will be — synergized.",
          opts: [O("🙂 'Leave a brochure, we'll call you'", "well", "A brochure! Here. Here's six. You'll call. Nobody calls.", {}),
                 O("📅 Book him a slot with Mr. Gelt", "bad", "Thursday at 4! (Mr. Gelt will have opinions. About you.)", { fx: { rep: -1 } }),
                 O("🚪 'We're synergized. Thank you.'", "okay", "Already? You people move FAST.", {})] },
        { id: "cal_gelt", kind: "calendar", emoji: "📅", name: "The boss's calendar", min: 1, max: 2, at: "deskHer", cast: "man", who: "Mr. Gelt",
          ask: "Shaindy says you're doing my calendar now. I have the insurance at 11, the dentist at 11, and lunch at 11. Fix it.",
          opts: [O("📅 Insurance at 11, the dentist at 3, lunch in between", "well", "Lunch IN BETWEEN. You see the vision.", { fx: { rep: 1 }, cal: "fix" }),
                 O("🍽️ Lunch at 11, everything else 'TBD'", "okay", "TBD. Mordy's word. Mordy's rubbing off on you.", {}),
                 O("🗑️ Cancel all three", "bad", "All three. Now I'm free at 11. I hate being free at 11.", { fx: { rep: -1 } })] },

        // ── rung 2: OPERATIONS — scheduling + billing ──
        { id: "board_match", kind: "board", emoji: "🧩", name: "The case board", min: 2, max: 3, at: "boardHer", cast: "man", who: "Mordy",
          ask: "Three families, Tuesday. Rochel's free mornings. Dovi only does Flatbush. Chani's the one the Rosens' boy asks for. Who goes where?",
          opts: [O("🧩 Chani to the Rosens, Rochel mornings, Dovi in Flatbush", "well", "Everybody where they want to be. Tuesday didn't move. TUESDAY DIDN'T MOVE.", { fx: { rep: 4, income: 150 }, board: "fit" }),
                 O("🎲 Whoever's free first", "okay", "It works. Nobody's thrilled. Tuesday is Tuesday.", { fx: { income: 60 }, board: "ok" }),
                 O("📅 Push them all to next week", "bad", "Next week has its own Tuesday, you know.", { fx: { rep: -4, income: -100 }, board: "push" })] },
        { id: "board_cover", kind: "board", emoji: "🧩", name: "Someone's out sick", min: 2, max: 3, at: "boardHer", cast: "woman", who: "Mordy",
          ask: "Rochel's sick. Two families this afternoon. The Kleins are fine with anyone. The Bergs' girl only warms up to people she knows.",
          opts: [O("📞 Ask the Bergs if they'd like to reschedule; cover the Kleins", "well", "The Bergs said thank you for asking. Nobody ever asks.", { fx: { rep: 3, income: 80 }, board: "fit" }),
                 O("🧩 Send the new tech to both", "okay", "The Kleins loved him. The Bergs' girl showed him her drawings from across the room. That's a start.", { fx: { income: 120 }, board: "ok" }),
                 O("❌ Cancel both", "bad", "Two families, two calls, two sighs. I'll make the calls. You'll hear the sighs.", { fx: { rep: -3, income: -120 }, board: "push" })] },
        { id: "forms_hours", kind: "forms", emoji: "🧾", name: "The insurer's forms", min: 2, max: 3, at: "desk2", cast: "woman", who: "Rivky",
          ask: "The month's claims. Forty-one sessions, all on the tablet. The tablet says forty. Rivky says forty-one. What goes on the form?",
          opts: [O("📋 Check the paper notes: it's forty-one", "well", "Forty-one, with the paper to prove it. Rivky's crying. Good crying.", { fx: { income: 180, rep: 1 } }),
                 O("📱 Bill what the tablet says", "okay", "Forty. One session for free. The tablet wins again.", { fx: { income: 140 } }),
                 O("📈 Bill forty-five. Round up. Who checks?", "bad", "(Rivky, very quietly:) …They check.", { crook: "pad", fx: { income: 260 } })] },
        { id: "forms_reject", kind: "forms", emoji: "🧾", name: "A rejected claim", min: 2, max: 3, at: "desk2", cast: "woman", who: "Rivky",
          ask: "Nebech Mutual rejected March. Reason: 'the form'. Which form? 'The form.' Do we appeal?",
          opts: [O("📞 Call and appeal, form by form", "well", "Forty minutes on hold. Then: approved. I'm going to lie down under my desk.", { fx: { income: 220 } }),
                 O("📄 Resubmit it exactly the same", "okay", "Rejected again. But faster. That's progress.", { fx: { income: 40 } }),
                 O("🗑️ Write it off", "bad", "Written off. Mr. Gelt will see it in the books. Mr. Gelt sees everything in the books.", { fx: { income: -200 } })] },

        // ── rung 3: MANAGER — the staff meeting, hiring, the hard talk ──
        { id: "meet_staff", kind: "meeting", emoji: "🪑", name: "The staff meeting", min: 3, max: 4, at: "meetHer", cast: "man", who: "the staff",
          ask: "(Everyone at the table. Mordy has bagels. Rivky has a list. Shaindy has a question about the left drawer.) You open with:",
          opts: [O("🥯 'First: the bagels. Second: what's stuck?'", "well", "(Everyone talks. Something gets un-stuck. Two things. The bagels go.)", { fx: { rep: 3, costs: -60 } }),
                 O("📊 'Let's go round the table'", "okay", "(Round the table. Twice. The second time is the same as the first.)", {}),
                 O("📢 'Numbers are down. Somebody explain.'", "bad", "(Silence. Mordy puts the bagel back. Nobody has ever put a bagel back.)", { fx: { rep: -3 } })] },
        { id: "hire_tech", kind: "hire", emoji: "🤝", name: "The interview", min: 3, max: 4, at: "meetHer", cast: "woman", who: "an applicant",
          ask: "Hi! I'm Esti. I finished the certificate at the Kollege. I like kids, I'm good with the tablet, and I can sit on a very small chair.",
          opts: [O("🧩 'Tell me about a time a kid said no'", "well", "I said 'okay' and we played with the thing he wanted. — (She's hired. She'll be good.)", { fx: { rep: 2, costs: 80 } }),
                 O("✅ 'You're hired' (right away)", "okay", "Really? Already? Okay! (She'll be fine. Probably.)", { fx: { costs: 80 } }),
                 O("📋 'What's your greatest weakness?'", "bad", "My greatest weakness is… this question. (She takes a job at another agency.)", { fx: { rep: -1 } })] },
        { id: "hard_talk", kind: "hire", emoji: "🗂️", name: "The hard talk", min: 3, max: 4, at: "meetHer", cast: "man", who: "Yossi from billing",
          ask: "You wanted to see me? Is this about the shredder? It's about the shredder. It was ALREADY making that noise.",
          opts: [O("🙂 'It's not the shredder. Your claims keep bouncing — let's pair you with Rivky'", "well", "Pair me with Rivky? Okay. Okay! Thank you for not firing me in front of the bagels.", { fx: { rep: 2, income: 60 } }),
                 O("📄 'Here's a written warning'", "okay", "A warning. Okay. I'll frame it. Next to the shredder.", {}),
                 O("🚪 'Clear your desk'", "bad", "(He clears his desk. It takes four minutes. The whole floor watches the stapler go.)", { fx: { rep: -4, costs: -90 } })] },

        // ── rung 4: DIRECTOR — the client lunch, the audit, City Hall ──
        { id: "lunch_insurer", kind: "lunch", emoji: "🍽️", name: "The client lunch", min: 4, max: 5, at: "meetHer", cast: "man", who: "Mr. Plotkin, Nebech Mutual",
          ask: "Lovely place. Now — between us — your rates. We'd like them lower. Much lower. Like, a different number entirely.",
          opts: [O("📊 'Our families stay with us. Here's why that saves you money.'", "well", "Retention! Fewer new plans, fewer forms. I hate forms. Fine — same rates.", { fx: { income: 300, rep: 2 } }),
                 O("🤝 'A little lower. For you.'", "okay", "A little. I'll take a little. I'll be back for more.", { fx: { income: -120 } }),
                 O("🍷 Order dessert and change the subject", "bad", "The dessert is excellent. The rates are lower. Much lower.", { fx: { income: -300 } })] },
        { id: "audit_binders", kind: "audit", emoji: "🔎", name: "The audit", min: 4, max: 5, at: "meetHer", cast: "woman", who: "the auditor",
          ask: "Twelve binders. I'll be reading all of them. Starting with March. Is there anything about March I should know?",
          opts: [O("📂 'March is in binder four. With the paper notes.'", "well", "Paper notes. Dated. Signed. …I don't know what to do with my afternoon now.", { fx: { rep: 4 } }),
                 O("☕ 'Coffee first?'", "okay", "Coffee first. Then March. I always get to March.", {}),
                 O("📕 'Binder four is… at the printer.' (cook the March numbers tonight)", "bad", "The printer. Of course. I'll be back tomorrow. With a fresh highlighter.", { crook: "cook", fx: { income: 200 } })] },
        { id: "cityhall_permit", kind: "permit", emoji: "🏛️", name: "The sign permit", min: 4, max: 5, at: "cornerHer", cast: "man", who: "Inspector Pinchas",
          ask: "Your sign. GOLD STAR. Lovely. Unpermitted. Section 9, paragraph Kugel. Either a permit — eleven weeks — or…",
          opts: [O("📄 'Eleven weeks it is. Here's the form.'", "well", "Filled in! Correctly! In pen! …Six weeks. I'm moving you up. Don't tell anyone.", { fx: { owes: 40, rep: 1 } }),
                 O("🏛️ 'We'll go down to the Permits window ourselves'", "okay", "The window. Bring a book. Bring two.", { fx: { owes: 40 } }),
                 O("✉️ Slide an envelope across the desk", "bad", "(He looks at it. He looks at you. He takes it.) — Lovely sign.", { crook: "kick", fx: { owes: -40 } })] },

        { id: "coup_file", kind: "audit", emoji: "📁", name: "The boss's file", min: 4, max: 4, at: "cornerHer", cast: "woman", who: "Rivky (very quietly)",
          ask: "Mr. Gelt's March. Forty-five billed. Forty-one notes. He signed it. I have the copy. I don't know what to do with it. You do.",
          opts: [O("🗂️ 'Give it to me. I'll tell him to fix it before the audit.'", "well", "(He fixes it. He never says thank you. He gives you Fridays off. Same thing.)", { fx: { rep: 3, income: -80 } }),
                 O("🤐 'Put it back. We never saw it.'", "okay", "(Back in the drawer. The drawer knows.)", {}),
                 O("📰 Take it to the board — and a copy to the Shmooze", "bad", "(You make two copies. One for the board. One for Yenta.)", { crook: "coup" })] },

        // ── rung 5: CEO — the board, the deal, the Shmooze ──
        { id: "ceo_board", kind: "boardroom", emoji: "📈", name: "The board meeting", min: 5, max: 5, at: "meetHer", cast: "man", who: "Mr. Gelt (the board)",
          ask: "The board — that's me — would like to see the numbers. On the screen. With the arrow that goes up.",
          opts: [O("📈 The real numbers, and the plan to fix the dip", "well", "An honest dip with a plan. The board is moved. The board is me. I'm moved.", { fx: { rep: 3 } }),
                 O("📊 Just the good months", "okay", "Lovely months. Where's March? Never mind. Lovely.", {}),
                 O("🎨 Draw the arrow going up anyway", "bad", "(The arrow goes up. The numbers under it don't. The board — me — notices.)", { fx: { rep: -3 } })] },
        { id: "ceo_shmooze", kind: "press", emoji: "📰", name: "The Shmooze interview", min: 5, max: 5, at: "cornerHer", cast: "woman", who: "Yenta, the Shmooze",
          ask: "Lulu! The Midwood Shmooze. Quick question for the front page: is Gold Star the BEST agency in Midwood, or just the loudest?",
          opts: [O("⭐ 'Ask our families. Here are three who said yes.'", "well", "Families on the record! That's a story. PAGE ONE.", { fx: { rep: 5 } }),
                 O("🙂 'No comment'", "okay", "'No comment.' Page six. Next to the pigeons.", {}),
                 O("📣 'The other agencies are a joke'", "bad", "Quote of the week! (Every other agency reads it. Every other agency calls.)", { fx: { rep: -4 } })] },
    ],
};

// ── register with the careers engine (its stage = this feature's own switch, mirrored into careers' SWITCH) ──
CORP.stage = "corp";
CSWITCH.corp = !!(SWITCH.on && SWITCH.ladder);
if (!ROLES.corp) ROLES.corp = CORP;
// (the engine adds role uniforms to clothes' pieces when it loads; this row comes later, so the same here)
for (const u of CORP.uniform) if (!PIECES.some(p => p.id === u.id)) PIECES.push({ id: u.id, slot: u.slot, shop: "work", prize: true, price: 0, color: u.color, brand: CORP.name,
    name: u.name, icon: u.icon, line: u.line, style: "uniform", role: CORP.id, shape: u.shape });
/** A crooked pick only while corruption's switch is on (else it isn't offered). */
export const optsFor = def => (def.opts || []).filter(o => !o.crook || SWITCH.crook);
export default CORP;
