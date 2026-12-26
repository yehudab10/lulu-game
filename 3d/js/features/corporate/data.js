// features/corporate/data.js — every number + line of 🏢 THE CORPORATE WORLD (roadmap 72 A, ci/corporate; the owner
// 2026-12-20: "different companies — corporate world stuff — maybe an ABA agency… maybe a secretary, maybe some business
// operations. Maybe they could work their way up to the CEO… maybe corruption also, work with the government"; plan:
// 3d/docs/next/ci-corporate.md). PURE: no ctx, no three — scripts/tests3d/corporaterules.js imports it in Node.
//
// THE TONE RULE (roadmap 69, absolute): the jokes are on the SYSTEM — the acronyms, the forms, the printer, the meeting
// about the meeting. NEVER on a child or a family. A client's child is never a prop, a gag or a victim; every fraud in this
// folder is PAPER (billing, hours, forms), never care.

import { restWord } from "../seasons/restword.js";
export const ID = "corporate";
/** The switches: on (the feature) · aba (the agency + its rooms) · ladder (the office job on the careers engine) ·
 *  more (the Kugelman Building's three companies) · crook (corruption's plays). `?corporate=0|1` for a page; a test page only with `&enable=…corporate…`. */
export const SWITCH = { on: true, aba: true, ladder: true, more: true, crook: true };

export const DAY = 86400000;

/** The ladder's five rungs (a company may rename them: its `ladder`). The careers engine's ranks ARE the rungs. */
export const LADDER = ["Front desk", "Operations", "Manager", "Director", "CEO"];

/** THE COMPANIES (a row per company: plan §1). `books` = the seeded base a stock market can price later: income / costs a
 *  played day, rep 0–100, staff, owes (to the town). `wobble` = how much a day may move (seeded by the world's day). */
export const COMPANIES = {
    aba: {
        id: "aba", name: "Gold Star Behavioral Group, LLC", short: "Gold Star", kind: "ABA agency", icon: "⭐", town: "midwood",
        colors: { brand: "#F2B705", ink: "#1E3A5F", wall: "#EAF1F7", accent: "#3A86C8" },
        sign: ["GOLD STAR ABA", "behavioral group · 2nd floor"], tagline: "Every small win counts. We count them. Twice.",
        ladder: ["Front desk", "Scheduling & billing", "Office manager", "Director of operations", "CEO"],
        books: { income: 9200, costs: 8600, rep: 62, staff: 14, owes: 120, wobble: 0.08 },
        boss: "Mr. Gelt",
    },
};

/** Her effects on a company's books fade: a deed's weight × FADE^(played days since). */
export const FADE = 0.85;
/** The books' history a market would read (days). */
export const HISTORY = 14;

/** THE OFFICE JOB (the careers role row `corp`: corporate/roles.js) — pay by rung inside careers' CAREER_DAY (500). */
export const PAY = [[60, 80], [80, 105], [100, 130], [125, 160], [160, 210]];
/** What an interview asks: 3 picks, 2 good = hired. One sitting a real day (the receptionist says when). */
export const INTERVIEW = { pass: 2 };

/** The agency's people by the hour (core/daytime's hour — the same on a friend's screen in the room). Spots are the room's
 *  (room.js › AT). day: [from hour, { at, sit, type, acts, phone, walk }] — at night only the cleaner. */
export const STAFF = {
    aba: [
        { id: "recep", name: "Shaindy", job: "the receptionist", desk: true, model: "npcWoman", colors: { Top: "#F2B705", Bottom: "#37474F" },
          day: [[0, { off: true }], [8, { at: "recep", sit: true, type: true }], [12, { at: "lunch1", sit: true, acts: ["drink", "gab", "laugh"] }], [13, { at: "recep", sit: true, phone: true }], [18, { off: true }]],
          L: { recep: "Gold Star, Shaindy speaking — oh, it's you. Hi! Sign in. Not that pen. That pen's mine.", lunch1: "Lunch. Forty minutes. I'm taking forty-five. Don't tell Mr. Gelt.", phone: "Hold on, I'm on hold. With the insurance. Since Tuesday." } },
        { id: "sched", name: "Mordy", job: "the scheduler", model: "npcMan", colors: { Top: "#3A86C8", Bottom: "#263238" },
          day: [[0, { off: true }], [9, { at: "desk1", sit: true, type: true }], [11, { at: "board", acts: ["point", "look", "write", "sigh"] }], [12, { at: "lunch2", sit: true, acts: ["drink", "gab"] }], [13, { at: "desk1", sit: true, phone: true }], [17, { off: true }]],
          L: { desk1: "If Tuesday moves, everything moves. Tuesday ALWAYS moves.", board: "The board. Seven families, five technicians, one Tuesday.", lunch2: "I eat at the table so the board can't see me." } },
        { id: "biller", name: "Rivky", job: "the biller", model: "npcWoman", colors: { Top: "#8E24AA", Bottom: "#37474F" },
          day: [[0, { off: true }], [9, { at: "desk2", sit: true, type: true }], [12, { at: "lunch3", sit: true, acts: ["drink", "laugh"] }], [13, { at: "printer", acts: ["facepalm", "point", "sigh", "shrug"] }], [14, { at: "desk2", sit: true, type: true }], [17, { off: true }]],
          L: { desk2: "Code 97153. Then 97155. Then they reject it and I do it again.", printer: "PC LOAD LETTER. What does that MEAN.", lunch3: "The insurance called back. I'm celebrating with a pickle." } },
        { id: "bcba", name: "Dr. Faigy Lowenthal", job: "the clinical supervisor", model: "npcWoman", colors: { Top: "#5E35B1", Bottom: "#37474F" },
          day: [[0, { off: true }], [10, { at: "desk3", sit: true, type: true }], [12, { at: "meet", sit: true, acts: ["write", "look"] }], [15, { at: "desk3", sit: true, type: true }], [18, { off: true }]],
          L: { desk3: "Eleven-page plans. I write them. Somebody has to read page one.", meet: "Supervision's in here. Bring your notes. Bring a snack." } },
        { id: "boss", name: "Mr. Gelt", job: "the CEO", model: "npcMan", colors: { Top: "#263238", Bottom: "#1C2429" },
          day: [[0, { off: true }], [10, { at: "corner", sit: true, phone: true }], [12, { at: "meetHead", sit: true, acts: ["gab", "point"] }], [14, { at: "corner", sit: true, type: true }], [16, { off: true }]],
          dayAlt: [[0, { off: true }], [10, { at: "meetHead", sit: true, type: true }], [13, { at: "meetHead", sit: true, phone: true }], [16, { off: true }]],      // (she's CEO: he's "the board" now — the meeting room is his)
          L: { corner: "The numbers are fine. The numbers are always fine. Close the door. Gently.", meetHead: "This meeting could have been an email. I'm keeping the meeting." } },
        { id: "clean", name: "Mr. Boruch", job: "the cleaner", model: "npcMan", colors: { Top: "#546E7A", Bottom: "#37474F" },
          day: [[0, { walk: ["floorA", "floorB"], acts: ["look", "shrug"] }], [6, { off: true }], [19, { walk: ["floorA", "floorB"], acts: ["look", "shrug"] }]],
          L: { walk: "Every desk has a stress ball. Every stress ball is in pieces." } },
    ],
};

/** The technician + the BCBA work FOR the agency (roadmap 69; additive): a session note handed in at the front desk, the
 *  case board, supervision once a real week (+SP to her technician rank: careers' addSp), the pay stub on pay day. */
export const ABA = { supSp: 1, supEvery: 7, notesMax: 6, payDay: 4 /* Thursday: core/daytime's weekday (0 = Sunday) */ };

/** CORRUPTION (golden rule 14 + rule 5 › Corruption may pay; plan §5) — ONE risk ledger per company. A take pays `pay`
 *  (inside CAREER_DAY), adds `heat`; heat fades `fade` a played day. Found: p = base + heat × step (≤ max) → the clawback
 *  (claw × everything taken at that company in the last 30 days, at least `min`), a strike, the rep. Sized against an
 *  honest shift (~90–130 a rung-2 shift): the EV test (corporaterules) shows crooked play pays LESS than honest over a run. */
export const CROOK = {
    fade: 1, step: 0.05, max: 0.85, claw: 1.6, min: 60, window: 30,
    plays: {
        // found: who finds it out (FOUND below) · charge: law's charge on file when she's found (a hearing in 2B)
        pad: { pay: 25, heat: 2, base: 0.08, rep: -6, label: "a padded bill", found: "colleague", charge: "BILLING FRAUD (PAPER)" },
        cook: { pay: 40, heat: 3, base: 0.12, rep: -10, label: "the cooked books", found: "audit", charge: "BILLING FRAUD (PAPER)" },
        kick: { pay: 60, heat: 4, base: 0.15, rep: -12, label: "a kickback", found: "bureau", charge: "BRIBERY" },
        // (the Shpilkis family's "investment" in a holding company: their cash through a FOR LEASE front — paper, a cartoon)
        launder: { pay: 50, heat: 4, base: 0.14, rep: -10, label: "the family's \"investment\"", found: "bureau", charge: "RACKETEERING (CARTOON)" },
    },
    /** Climbing by getting the boss fired (rung 4, the boss's own padded file): no coins — a seeded chance she's CEO by
     *  tomorrow's paper, else SHE'S the one walked out (fired + the company's name in the Shmooze). */
    coup: { odds: 0.4, rep: -6 },
};
/** Who finds it out, and what they say (a person says it: golden rule 14). {co} = the company's short name. */
export const FOUND = {
    colleague: { who: "a colleague", line: "I'm sorry. I couldn't sign it. Forty-five isn't forty-one. I told the auditor. I had to." },
    audit: { who: "the auditor", line: "Binder four. March. The numbers were very pretty. Too pretty. Pens down, please." },
    bureau: { who: "the Bureau of Beeps", line: "The Bureau. We followed the envelope. Envelopes are easy to follow. They have addresses." },
    shmooze: { who: "Yenta, the Shmooze", line: "Front page tomorrow: '{co} — WHAT ARE THEY BILLING?' Any comment? No? I'll write 'no comment'." },
};

/** Words (3d/docs/words.md: short, plain, kind — the people keep their voices). */
export const L = {
    pin: "an ABA agency · 2nd floor",
    door: "⭐ GO UP TO GOLD STAR",
    closed: "Closed. The sign says 9 to 6. The sign also says 'Back in 5'.",
    get shut() { return restWord("Closed for Shabbos. The fax machine rests too."); },
    greet: "Gold Star, welcome! Sign in. Lollipop? They're for the kids. Take one anyway.",
    greetStaff: t => `Morning, ${t}! Your mail's in your slot. It's a pen. Someone returned your pen.`,
    rowJob: "💼 Ask about a job",
    rowNote: n => `📝 Hand in ${n === 1 ? "a session note" : `${n} session notes`}`,
    rowStub: "🧾 Pick up my pay stub",
    rowBoard: "🧩 Who's on the case board",
    noteTake: ["Stamped! Look at that. On time. I'm framing it.", "A note! With a DATE on it. Mordy, come look.", "Into the tray. The tray goes to Rivky. Rivky goes to the insurance. The insurance goes to lunch."],
    stub: (n, c) => `Your stub. ${n} session${n === 1 ? "" : "s"} this week${c ? `, ${c} 💰 — already in your account` : ""}. Paper, because Mr. Gelt likes paper.`,
    stubNone: "No sessions this week, no stub. Mr. Gelt prints them anyway. This one's blank. It's very clean.",
    boardMine: names => `Your families: ${names}. Mordy put your name in gold marker. It's the good marker.`,
    boardNone: "You're on the board as 'NEW (ASK SHAINDY)'. That's me. Hi.",
    supAsk: "Supervision! Pull up a chair. A big chair. We're grown-ups in here.",
    supDone: "Good. Same time next week. Bring the snack this time.",
    supWait: d => `We did supervision ${d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`}. I'm good till next week. Are you?`,
    interviewHi: "A job? Mr. Gelt does the hiring. Mr. Gelt's busy. I do the hiring. Sit.",
    interviewNo: "We'll call you. We won't. Come back tomorrow, ask again. I like people who ask again.",
    interviewTomorrow: "We talked today! Tomorrow. I have to pretend to think about it.",
    hired: "You're hired! Front desk. That's my desk. We share. The left drawer is mine.",
    /** The office's mood after her meetings (morale −3 … +3, today): a line people say first. */
    moodUp: ["Good meeting today. Somebody brought the GOOD bagels.", "I'm in a great mood. Don't tell Mr. Gelt, he'll want a meeting about it."],
    moodDown: ["After that meeting? I'm keeping my head down. Under the desk, if I can.", "Nobody put a bagel back before. Nobody."],
    /** Walking into the corner office while he's in it (rule 14: she may — he reacts). */
    bossIn: ["Can I help you? There's a sign. It says KNOCK. It's on the glass. Everything here is glass.", "Oh! A visitor. In my office. Without Shaindy. Bold."],
    bossInStaff: ["Knock first. On the glass. It's glass.", "Come in, come in. Don't sit in the big chair."],
};
