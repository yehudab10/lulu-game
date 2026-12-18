// features/careers/kollege/data.js — 🎓 BROOKLYN KOLLEGE OF KNOWLEDGE as a real school (roadmap 69; the owner 2026-12-14:
// "…use Brooklyn kollege in the game as an actual university for some careers like BCBA, lawyer, with some level of
// actual course work maybe mainly as parody stuff"). PURE data: the programmes, their classes, every slide and line.
// Tune here. Tuition is a coin SINK; a class never pays (golden rule 5).
//
// THE TONE RULE (the coordinator, with the owner's brief): the jokes are on the SYSTEM — acronyms, paperwork, slides,
// grad school. Never on a child or a family. What the slides actually TEACH is kind and true: ask what they like, play
// first, a "no" is a no, reinforcement comes after.
//
// A class: prog · code · name · prof (key of PROFS) · slides [{ title, say, lines, doodle? }] (the screen shows the
// bullets; `say` is what he SAYS about it — his own line, never the bullets pasted together) · kind — the ONE
// thing she does: "hand" (hands go up, he picks her) · "board" (she's called up and plots it) · "practice" (a classmate
// and the toy bin at the front table) · "paddle" (DO / DON'T paddles round the room) · rounds [{ ask, opts: [[text, right?]],
// yes, no }] — three of them; two right is a pass.

/** Classes she may sit in a real day (all programmes together). */
export const PER_DAY = 2;
/** Right answers of 3 for a pass. */
export const PASS = 2;

export const PROFS = {
    feig: { name: "Dr. Feigenbaum", full: "Dr. Feigenbaum, BCBA-D, LBA, M.S., B.S., A.M., P.M.", cast: "man", colors: { Top: "#6D5A3A", Bottom: "#3E3A36", Hair: "#B8B0A2" } },
    kirsch: { name: "Professor Kirschenbaum", full: "Professor Kirschenbaum, Esq., LL.M., and she'd like that on the record", cast: "woman", colors: { Top: "#2F3E5C", Bottom: "#23262E", Hair: "#8C8C94" } },
    pollak: { name: "Mrs. Pollak", full: "Mrs. Pollak, R.N., thirty-one years, all of it charted", cast: "woman", colors: { Top: "#2A9D8F", Bottom: "#1F6F66", Hair: "#6B4A3A" } },
};

export const PROGRAMMES = {
    abaCert: {
        id: "abaCert", icon: "🧩", name: "Behavior Technician Certificate", short: "the technician certificate",
        tuition: 120, classes: ["acro", "graph", "reinf", "ethics"],
        diploma: ["CERTIFICATE", "in Behavior Technology", "Forty hours. It felt like forty."],
        pitch: "The Behavior Technician Certificate. Four classes. 120 💰 up front, no refunds, no exceptions, no change for a twenty.",
    },
    // the master's: evenings, ONE class a real day (perDay), for someone who already has the certificate
    abaMs: {
        id: "abaMs", icon: "🎓", name: "Master's in Behavior Analysis", short: "the master's",
        tuition: 400, perDay: 1, needs: { cert: "abaCert" }, classes: ["billing", "measure", "plan", "superv", "insure", "group"],
        diploma: ["MASTER OF SCIENCE", "in Behavior Analysis", "Six classes. One group project. She did all of it."],
        pitch: "The Master's. Six evening classes, one a day. 400 💰. Yes, all at once. The bursar is still my sister.",
        needLine: "The Master's is for people with the certificate. Four classes. Then come back. I'll be here. It'll be 4:07.",
    },
    // ⚖️ NIGHT LAW: THE LAW DEGREE — REQUIRED before the bar for anyone who isn't a lawyer yet (the coordinator for the
    // owner, 2026-12-18: "decide … and build"; the owner's roadmap 69: the Kollege "as an actual university for some
    // careers like BCBA, lawyer"), exactly as nursing is for the nurse. Anyone who was already a lawyer, had been one, or
    // had passed the bar is grandfathered (careers/rules.js › grandfather → school.grand.nightLaw): her job, rank and
    // docket untouched, and she may still take it as a way UP. Four evenings, one a real day. `grant`: what finishing it
    // does for someone who already holds that career — service points toward her next rank — and the degree stands in
    // for the connection the top rank asks for (careers/engine.js › conn). The jokes are on the profession: billing,
    // objections, fine print. No real cases, no politics, no real legal instruction.
    nightLaw: {
        id: "nightLaw", icon: "⚖️", name: "Night Law (J.D., Evenings)", short: "Night Law", sw: "nightlaw",
        tuition: 300, perDay: 1, classes: ["object", "hours", "lawethics", "closing"],
        grant: { role: "lawyer", sp: 30, conn: true },
        diploma: ["DOCTOR OF LAW", "Evening Division", "Four nights. She objected at every one."],
        pitch: "Night Law. The law degree. Four evenings, one a day. 300 💰. Then the bar, at the courthouse. Professor Kirschenbaum doesn't take questions. She takes objections.",
        gradLine: "The firm's been told. They said \"finally\". I'm told that's warm, for a firm.",
        nextStep: "Next: the bar exam, at the courthouse clerk.",      // (📱 › 💼 Jobs, once she has the degree and not yet the job)
        gradLineNew: "Take that to the courthouse clerk. The bar exam is hers. Bring a pen. Bring two. She keeps one.",
    },
    // 🩺 NURSING: the REQUIRED way to the nurse's job (the owner 2026-12-14: "nursing should obviously need a degree").
    // Anyone who was already a nurse — or had already passed the hospital's test — is saved as a graduate (rules.js ›
    // clean): no fee, no ceremony owed, her job and rank untouched. THE TONE RULE here: the jokes are on charting,
    // handover, the pager, the vending machine — never on a patient, an illness, a body or a family; nothing graphic.
    // The patient in class is Mr. Felt, a cloth practice dummy.
    nursing: {
        id: "nursing", icon: "🩺", name: "Nursing (R.N.)", short: "the nursing programme", sw: "nursing",
        tuition: 250, classes: ["chart", "vitals", "handover", "longshift"],
        diploma: ["NURSING PIN", "Registered Nurse Programme", "Four classes. She wrote all of it down."],
        pitch: "Nursing. Four classes, then the hospital's own licence test. 250 💰. The pin is real. The patient is cloth. Be nice to him anyway.",
        gradLine: "Take that to the hospital's front desk. They know. Mrs. Pollak called ahead. She always calls ahead.",
    },
};

export const CLASSES = {
    // ── 🩺 Nursing ──
    chart: {
        prog: "nursing", code: "NUR 101", name: "Charting: If It Isn't Written", prof: "pollak", kind: "hand",
        slides: [
            { title: "CHARTING", say: "Charting. If you didn't write it, it didn't happen. If you wrote it twice, it happened twice. Write it once.", lines: ["If it isn't written,", "it didn't happen", "Written twice?", "It happened twice"] },
            { title: "THE TIME", say: "The time. Every line gets a time. Not \"earlier\". Not \"around lunch\". The clock is on the wall. It's usually right.", lines: ["Every line: a time", "Not \"earlier\"", "Not \"around lunch\"", "The wall clock: usually right"] },
            { title: "ABBREVIATIONS", say: "Abbreviations. We have nine hundred. You may use eleven. Nobody will tell you which eleven. When in doubt, use a word.", doodle: "soup", lines: ["900 exist", "11 are allowed", "Nobody knows which 11", "Use a word"] },
        ],
        open: "Good evening. I'm Mrs. Pollak. I've been a nurse for thirty-one years, and I have written all of it down.",
        ask: "Hands. Pens down first. Then hands.",
        rounds: [
            { ask: "You took Mr. Felt's temperature at 4:07. You chart it:", opts: [["🕓 Now. With the time.", 1], ["🌙 At the end of the shift, from memory", 0], ["🤝 You tell a colleague instead", 0]], yes: "Now, with the time. I could frame that.", no: "No. By the end of the shift you'll remember somebody else's Tuesday." },
            { ask: "You wrote the wrong number. You:", opts: [["✏️ One line through it, the right one, your initials", 1], ["🖍️ Scribble it out completely", 0], ["📄 Start a fresh chart, lose the old one", 0]], yes: "One line. So anyone can see what it said. We hide nothing. Not even our sevens.", no: "No. One clean line. A chart is not a diary." },
            { ask: "\"Pt. OK, FYI, ASAP, TBD.\" This note is:", opts: [["🔤 Too many letters. Use words.", 1], ["👍 Perfectly clear", 0], ["🎵 A song", 0]], yes: "Words. The night shift can't read minds. They can barely read my handwriting.", no: "No. Four abbreviations and no sentence. Words. Use words." },
        ],
        close: { A: "Three for three. You chart like someone who's been asked \"but did you write it down?\"", B: "Two of three. Write that down.", F: "See me. Bring a pen. A working one. Check it first." },
    },
    vitals: {
        prog: "nursing", code: "NUR 110", name: "Vital Signs (With Mr. Felt)", prof: "pollak", kind: "dummy",
        slides: [
            { title: "VITAL SIGNS", say: "Vital signs. Four numbers. You take them, you write them, you take them again in four hours. That's most of nursing. The rest is finding a chair.", lines: ["Four numbers", "Take them", "Write them", "Find a chair"] },
            { title: "THE CUFF", say: "The cuff. Upper arm. Snug. You're measuring him, not wrapping a gift.", lines: ["Upper arm", "Snug", "Not a gift wrap", "Say what you're doing"] },
            { title: "MEET MR. FELT", say: "This is Mr. Felt, our practice patient. He has never once complained. Be gentle anyway. Say hello. He's a person tonight.", doodle: "heart", lines: ["Our practice patient", "Never complains", "Be gentle anyway", "Say hello first"] },
        ],
        open: "Tonight you use your hands. Mr. Felt is in the corner. He's been here longer than the Registrar.",
        ask: "You. Up to the corner. Say hello to him first.",
        dummy: { v: 0.4, read: "118 / 76", row: "4:07   118/76   L." },
        rounds: [
            { ask: "The cuff. Where does it go?", opts: [["💪 His upper arm. Snug.", 1, "arm"], ["🦵 His ankle", 0, "ankle"], ["🎩 His head, like a hat", 0, "head"]], yes: "Upper arm, snug, and you told him first. That's the whole skill.", no: "No. His arm. …I'll move it. There. He's been very patient. That's the job title." },
            { ask: "Pump it up. Let it down slowly. You watch:", opts: [["👀 The dial, all the way down", 1], ["📟 Your pager", 0], ["🪟 The window, confidently", 0]], yes: "The dial, the whole way. One eighteen over seventy-six. He's very relaxed. He's made of cloth.", no: "No. The dial. The number happened while you were looking away. Now nobody knows it." },
            { ask: "You have the number. Now:", opts: [["📝 On his chart. Now. With the time.", 1, "chart"], ["✋ On the back of your hand", 0], ["🧠 You'll remember it", 0]], yes: "On the chart, with the time. Mr. Felt thanks you. I'm translating.", no: "No. The chart. I'll write it this once. Watch where the time goes." },
        ],
        close: { A: "Three for three. Mr. Felt would recommend you. He recommends everyone. Still.", B: "Two of three. Practise on a cousin. Ask the cousin first.", F: "See me. Mr. Felt will be here. He's always here." },
    },
    handover: {
        prog: "nursing", code: "NUR 120", name: "Handover: Say It In Order", prof: "pollak", kind: "hand",
        slides: [
            { title: "HANDOVER", say: "Handover. Your shift ends, theirs starts. For four minutes, everything you know has to fit in somebody else's head.", lines: ["Your shift ends", "Theirs begins", "Four minutes", "Everything you know"] },
            { title: "IN ORDER", say: "In order. Who it is. Why they're here. What you did. What's next. Not what you had for lunch. That's fifth. Optional.", doodle: "star", lines: ["1. Who", "2. Why they're here", "3. What you did", "4. What's next"] },
            { title: "THE PAGER", say: "The pager. It will go off during handover. It always does. It knows. Finish your sentence. Then look.", lines: ["It WILL go off", "It knows", "Finish the sentence", "THEN look"] },
        ],
        open: "Handover. The most important four minutes of the day. Followed closely by lunch.",
        ask: "Hands up. In order, please. That's a joke. It's also the lesson.",
        rounds: [
            { ask: "Handover starts with:", opts: [["🪪 Who the patient is", 1], ["🥪 What the cafeteria has today", 0], ["😮‍💨 How tired you are", 0]], yes: "Who. First. Always. The soup is fifth.", no: "No. Who it is. The soup can wait. It's been waiting since Tuesday." },
            { ask: "The pager goes off mid-sentence. You:", opts: [["🗣️ Finish the sentence, then look", 1], ["🏃 Run. Mid-word.", 0], ["🔕 Put it in a drawer", 0]], yes: "Finish, then look. Half a handover is how a lunch tray ends up in the wrong room.", no: "No. Finish the sentence. The pager has waited before. It's used to it." },
            { ask: "The last thing you say at handover:", opts: [["➡️ What needs doing next", 1], ["👋 \"Good luck.\"", 0], ["🤫 Nothing. Leave quietly.", 0]], yes: "What's next. So nobody's guessing at two in the morning.", no: "No. What's NEXT. \"Good luck\" is not a plan. I've checked." },
        ],
        close: { A: "Three for three. I'd take a handover from you. I don't say that.", B: "Two of three. In order, next time.", F: "See me. I'll hand it over. In order." },
    },
    longshift: {
        prog: "nursing", code: "NUR 130", name: "The Twelve-Hour Shift", prof: "pollak", kind: "paddle",
        slides: [
            { title: "TWELVE HOURS", say: "Twelve hours. It's long. You'll want good shoes, a water bottle, and one colleague who knows where the good chair is.", lines: ["Good shoes", "Water", "The good chair", "Someone who knows where it is"] },
            { title: "THE VENDING MACHINE", say: "The vending machine. It takes exact change and gives nothing back. It's the only thing in the building that never charts.", doodle: "dont", lines: ["Exact change only", "B4 is always empty", "It never charts", "Bring a sandwich"] },
            { title: "ASK", say: "Asking. You will not know something. Every day. For thirty-one years. Ask. The charge nurse would rather be asked twice than surprised once.", doodle: "heart", lines: ["You won't know something", "Every day", "ASK", "Twice is fine"] },
        ],
        open: "Last class. How to still be standing at hour eleven. And kind. That's the hard half.",
        ask: "Paddles. Green is DO. Red is DON'T. They live in the closet with everyone else's.",
        rounds: [
            { ask: "There's a quiet minute and a chair. Sit?", opts: [["🟢 DO", 1], ["🔴 DON'T", 0]], yes: "DO. Sit. Drink the water. The next quiet minute is Thursday.", no: "DO! Sit! Nobody hands out medals for standing." },
            { ask: "You're not sure what a note on the chart means. Guess?", opts: [["🔴 DON'T", 1], ["🟢 DO", 0]], yes: "Don't. Ask. Twice if you need to. That's what the charge nurse is for.", no: "DON'T. We don't guess. We ask. Then we write down that we asked." },
            { ask: "Someone's been in the waiting room a long time. Tell them what's happening?", opts: [["🟢 DO", 1], ["🔴 DON'T", 0]], yes: "DO. Even if it's \"I don't know yet, and I'll come back.\" Then come back.", no: "DO. Waiting without knowing is the long part. Give them the knowing." },
        ],
        close: { A: "Three for three. You'll be tired and you'll be good. Both. Welcome.", B: "Two of three. The chair one, I'm guessing. Sit down.", F: "See me. Sit first." },
    },

    // ── ⚖️ Night Law ──
    object: {
        prog: "nightLaw", code: "LAW 310", name: "Objecting, Loudly", prof: "kirsch", kind: "hand",
        slides: [
            { title: "OBJECTIONS", say: "Objections. There are four. Hearsay, relevance, leading, and \"Your Honor, come ON.\" The fourth isn't in the book. It's in my heart.", lines: ["Hearsay", "Relevance", "Leading", "(a fourth, unofficial)"] },
            { title: "HEARSAY", say: "Hearsay. He said that she said. If your sentence has two \"saids\" in it, sit down.", doodle: "dont", lines: ["He said that she said", "Two \"saids\": sit down", "Exceptions: 23", "You will remember 2"] },
            { title: "VOLUME", say: "Volume. Object like you mean it. Not like you're asking for the salt. And stand up FIRST. I've seen it done the other way round.", lines: ["Stand up FIRST", "THEN object", "Not like asking for the salt", "(it happens)"] },
        ],
        open: "Good evening. I'm Professor Kirschenbaum. Half of you are lawyers already. That's the problem. Sit.",
        ask: "Hands. And put the phone away, counselor. I can see it billing.",
        rounds: [
            { ask: "\"My neighbor told me he did it.\" Objection?", opts: [["🗣️ Hearsay", 1], ["🧂 Pass the salt", 0], ["🤷 Relevance. Probably.", 0]], yes: "Hearsay. Two \"saids\". You may sit, and I mean that warmly.", no: "No. Count the \"saids\". There were two. There are always two." },
            { ask: "The witness is asked about his cousin's wedding. It's a parking case.", opts: [["🧭 Relevance", 1], ["💒 Ask who catered", 0], ["📣 Leading", 0]], yes: "Relevance. Nobody's wedding is relevant. Not even mine.", no: "No. Although now I also want to know who catered." },
            { ask: "\"You were double-parked, WEREN'T you?\" To your own witness.", opts: [["👉 Leading", 1], ["🚗 Guilty", 0], ["🗣️ Hearsay", 0]], yes: "Leading. The question had the answer inside it, like a jelly donut.", no: "No. The lawyer was testifying. That's leading. Remember the donut." },
        ],
        close: { A: "Three for three. Loud AND right. Usually I get one.", B: "Two of three. In court that's called a good day.", F: "See me. Bring the rules of evidence. All of them. They're heavy. That's the point." },
    },
    hours: {
        prog: "nightLaw", code: "LAW 320", name: "The Billable Hour: An Honest Graph", prof: "kirsch", kind: "board",
        slides: [
            { title: "THE BILLABLE HOUR", say: "The billable hour. It has ten pieces, six minutes each. Don't ask me why six. Somebody billed for deciding.", doodle: "graph", lines: ["1 hour = 10 units", "1 unit = 6 minutes", "Thinking: billable", "Thinking about lunch: no"] },
            { title: "WRITE IT DOWN", say: "Write it down. What you did, for whom, how long. \"Stuff, nine hours\" is not an entry. It's a confession.", lines: ["WHAT you did", "For WHOM", "How long", "\"Stuff\" is not an entry"] },
            { title: "ROUNDING", say: "Rounding. You round to the nearest six minutes. Not to the nearest hour. Not to the nearest weekend.", doodle: "dont", lines: ["Nearest 6 minutes", "Not the nearest hour", "Not the nearest weekend", "(clients check)"] },
        ],
        open: "Tonight: time. You sell it, so you write it down. Honestly. That's the whole class. Don't leave.",
        ask: "You. Counselor with the nice pen. To the board.",
        board: { title: "HOURS WORKED", days: ["MON", "TUE", "WED"], data: [3, 5, 8], max: 8 },
        rounds: [
            { ask: "Monday. You worked three hours. You write:", opts: [["✏️ A dot at 3", 1, 3], ["✏️ A dot at 8", 0, 8], ["✏️ Round up to the week", 0, 7]], yes: "Three. Honest. I may cry. I won't.", no: "That's not three. That's a hope." },
            { ask: "Tuesday. Five hours, and a lunch.", opts: [["✏️ A dot at 5", 1, 5], ["✏️ A dot at 6: lunch counts", 0, 6], ["✏️ A dot at 1", 0, 1]], yes: "Five. Lunch is not billable. I hear they teach that across the hall, too.", no: "Five. Lunch is not an hour. Lunch is a sandwich." },
            { ask: "Wednesday. Eight hours. A real day.", opts: [["✏️ A dot at 8", 1, 8], ["✏️ A dot at 4", 0, 4], ["✏️ Eight dots, to be thorough", 0, 6]], yes: "Eight. A real day, written down as a real day. Frame it.", no: "Eight. You were THERE. You lived it." },
        ],
        close: { A: "An honest timesheet. I've seen four. This is the fifth.", B: "Two of three. The client will only argue a little.", F: "See me. Bring a clock." },
    },
    lawethics: {
        prog: "nightLaw", code: "LAW 330", name: "Ethics for People Who Argue", prof: "kirsch", kind: "paddle",
        slides: [
            { title: "THE CLIENT", say: "The client. It's their case. You advise. They decide. You may sigh. Privately. In the car.", lines: ["Their case", "You advise", "They decide", "Sigh in the car"] },
            { title: "SECRETS", say: "Secrets. What a client tells you stays told to you. Not your husband. Not the bakery line. Especially not the bakery line.", doodle: "lock", lines: ["What they tell you", "stays with you", "Not your family", "NOT the bakery line"] },
            { title: "THE COURT", say: "The court. You don't lie to it. You're allowed to lose. Losing is fine. I've lost beautifully.", doodle: "dont", lines: ["Don't lie to the court", "Losing is allowed", "Lying isn't", "Lose beautifully"] },
        ],
        open: "Ethics. Feigenbaum does his in one word. Mine takes two: \"don't\", and \"really\".",
        ask: "Paddles. Green is DO. Red is DON'T. Yes, they're his paddles. We share a closet.",
        rounds: [
            { ask: "Your client's cousin asks how the case is going. Tell him?", opts: [["🔴 DON'T", 1], ["🟢 DO", 0]], yes: "Don't. \"Fine, thank you.\" That's the whole update.", no: "DON'T. He's a cousin. By Friday it's the whole block." },
            { ask: "You found an old case that hurts your side. Tell the judge?", opts: [["🟢 DO", 1], ["🔴 DON'T", 0]], yes: "DO. It stings. You do it anyway. That's the job being a job.", no: "DO. The judge finds it anyway. Judges read. It's upsetting." },
            { ask: "The client wants to settle. You wanted a trial. Argue until he gives in?", opts: [["🔴 DON'T", 1], ["🟢 DO", 0]], yes: "Don't. His case, his call. Sigh in the car.", no: "DON'T. It's HIS parking ticket. You're only holding it." },
        ],
        close: { A: "Three for three. You're a lawyer I'd hire. I don't say that. I just said it.", B: "Two of three. Re-read the one you missed. Out loud. In the car.", F: "See me. Bring the paddle." },
    },
    closing: {
        prog: "nightLaw", code: "LAW 340", name: "Closing Arguments (Keep It Short)", prof: "kirsch", kind: "hand",
        slides: [
            { title: "THE CLOSING", say: "The closing. What happened, why it matters, what you want. Three things. I've seen closings with eleven. The jury aged.", doodle: "star", lines: ["What happened", "Why it matters", "What you want", "(that's it)"] },
            { title: "SAY IT PLAINLY", say: "Say it plainly. Not \"pursuant to\". Nobody's grandmother ever said \"pursuant to\". Say it the way you'd say it to her.", lines: ["Not \"pursuant to\"", "Not \"heretofore\"", "\"Here's what happened.\"", "Like you'd tell your grandmother"] },
            { title: "SIT DOWN", say: "Sitting down. The hardest part of a closing is the end. When you've said it, stop. Like this.", lines: ["Say it", "Stop", "Sit", "(the hard part)"] },
        ],
        open: "Last class. Closings. I'll be brief, to make a point.",
        ask: "Hands up. Short answers. That's the lesson.",
        rounds: [
            { ask: "How many things does a closing need?", opts: [["3️⃣ Three: what, why, what you want", 1], ["📚 Eleven, with exhibits", 0], ["🎤 As many as there's time for", 0]], yes: "Three. And you said it in one breath.", no: "No. The jury has a train to catch. So do I." },
            { ask: "You open your closing with:", opts: [["🗣️ \"Here's what happened.\"", 1], ["📜 \"Heretofore, whereas…\"", 0], ["🤐 Nothing. Point at the binder.", 0]], yes: "\"Here's what happened.\" A person said that. Good.", no: "No. Say it the way you'd say it to your aunt." },
            { ask: "You've made your point. The room is nodding. Now:", opts: [["🪑 Sit down", 1], ["🔁 Make it again, louder", 0], ["📊 One more chart", 0]], yes: "Sit. Down. Beautiful. Class dismissed. See? I did it too.", no: "No. They were nodding. Now they're looking at the clock." },
        ],
        close: { A: "Three for three, and brief. You'll go far. Quietly.", B: "Two of three. Trim it and you're there.", F: "See me. Briefly." },
    },

    acro: {
        prog: "abaCert", code: "ABA 101", name: "Intro to Acronyms", prof: "feig", kind: "hand",
        slides: [
            { title: "WELCOME TO ABA", say: "Slide one. It says welcome. I'll read it anyway: welcome. You'll be a B.T. I'm a B.C.B.A. The letters only get worse from here.", doodle: "soup", lines: ["ABA: Applied Behavior Analysis", "You will be a BT", "Supervised by a BCBA", "(see slide 40)"] },
            { title: "THE BASICS", say: "The basics. An S.D. is the thing you say. The good stuff comes AFTER. There is a line about a handout. Ignore that line.", lines: ["SD: the thing you say", "R: what happens next", "SR+: the good stuff, after", "Handout: there is no handout"] },
            { title: "MORE ACRONYMS", say: "More acronyms. I won't read them all. …I'll read them all. D.T.T. N.E.T. B.I.P. Take a breath with me. F.B.A.", doodle: "soup", lines: ["DTT · NET · BIP · FBA", "DRA · DRO · DRI · FCT", "IOA · MO · EO · AO", "LOL (not one of ours)"] },
        ],
        open: "Good evening. I'm Dr. Feigenbaum. The letters after my name are on slide two through nine.",
        ask: "Hands up. I'll know if you're guessing.",
        rounds: [
            { ask: "\"NET.\" Anyone?", opts: [["🌳 Natural Environment Teaching", 1], ["🥅 The thing in soccer", 0], ["🌐 The internet", 0]], yes: "Correct. Teaching where life is. The playground counts.", no: "No. Close your laptop. That's why." },
            { ask: "\"SR+.\" Yes, you.", opts: [["🎉 Reinforcement: the good stuff, after", 1], ["🚗 A car's trim level", 0], ["➕ \"Senior, plus\"", 0]], yes: "Yes. AFTER. Write \"after\" on your hand.", no: "That is a Honda. We'll come back to you." },
            { ask: "\"BIP.\"", opts: [["📋 Behavior Intervention Plan", 1], ["🔔 A small beep", 0], ["🚙 What the car said", 0]], yes: "A plan. On paper. Eleven pages. You'll love it.", no: "…No. But the tablet does make that noise." },
        ],
        close: { A: "Three for three. You may now speak entirely in capital letters.", B: "Two of three. You're fluent enough to be confused.", F: "See me. Bring the handout. There is no handout. Bring it anyway." },
    },
    graph: {
        prog: "abaCert", code: "ABA 110", name: "Graphing: The Line Goes Up", prof: "feig", kind: "board",
        slides: [
            { title: "WHY WE GRAPH", say: "Why we graph. If it isn't on a graph, it didn't happen. I graphed my own wedding. It went up.", doodle: "graph", lines: ["If it isn't graphed,", "it didn't happen", "If it IS graphed,", "it happened on a Tuesday"] },
            { title: "THE AXES", say: "The axes. X is the days. Y is how many. Every year someone asks about Z. There is no Z. Label them.", doodle: "axes", lines: ["X: the days", "Y: how many", "Z: there is no Z", "LABEL THEM. Label them."] },
            { title: "THE PHASE LINE", say: "The phase line. It means we changed something. Nine times out of ten, what changed is the tablet.", doodle: "phase", lines: ["A line that says:", "\"we changed something\"", "Usually:", "the tablet updated"] },
        ],
        open: "Tonight: graphs. There are two kinds. The line goes up, or you make another graph.",
        ask: "You. With the pencil behind your ear. To the board.",
        // the board: "times he asked for bubbles" — Monday 2 · Tuesday 4 · Wednesday 7
        board: { title: "ASKED FOR BUBBLES", days: ["MON", "TUE", "WED"], data: [2, 4, 7], max: 8 },
        rounds: [
            { ask: "Monday. He asked for bubbles twice. Plot it.", opts: [["✏️ A dot at 2", 1, 2], ["✏️ A dot at 7", 0, 7], ["🫧 Draw a bubble", 0, 0]], yes: "A dot. On the two. I could weep.", no: "That is not where two lives." },
            { ask: "Tuesday. Four times.", opts: [["✏️ A dot at 4", 1, 4], ["✏️ A dot at 1", 0, 1], ["📏 Extend the Y axis to the ceiling", 0, 8]], yes: "Four. And you connected them. Nobody connects them.", no: "Four, I said. With my mouth." },
            { ask: "Wednesday. Seven. He likes bubbles.", opts: [["✏️ A dot at 7", 1, 7], ["✏️ A dot at 3", 0, 3], ["✏️ Seven dots, anywhere", 0, 5]], yes: "The line goes up. That's the course. The rest is office hours.", no: "The line was GOING up. You had one job. It was a line." },
        ],
        close: { A: "A clean graph. Frame it. I mean that. I frame mine.", B: "Two dots out of three. That's a trend. Barely.", F: "See me. Bring graph paper. The kind with the small squares." },
    },
    reinf: {
        prog: "abaCert", code: "ABA 120", name: "Reinforcement: It's Not Bribery", prof: "feig", kind: "practice",
        slides: [
            { title: "REINFORCEMENT", say: "Reinforcement. Something good AFTER, and you'll see more of it. Before is bribery. We are an after profession.", doodle: "star", lines: ["Something good AFTER", "→ more of it later", "Bribery is BEFORE.", "We are AFTER."] },
            { title: "WHAT DO THEY LIKE?", say: "How do you know what they like? You ask. You watch. You hold up two things. It is never the toy you paid for.", doodle: "box", lines: ["Ask. Watch. Offer a choice.", "It's never the toy you bought", "It's the box it came in"] },
            { title: "IF THEY SAY NO", say: "If they say no. Then it's no. You follow them. You play. This is the slide I'd keep if I could keep one.", doodle: "heart", lines: ["Then it's no.", "Follow their lead. Play first.", "Try again later. Or don't.", "They're the boss of them."] },
        ],
        open: "Reinforcement. It is not bribery. I will say that eleven times tonight. That was one.",
        ask: "Pair up. Mendy, you're the learner. Be yourself. You, with the toy bin.",
        partner: { who: "Mendy", cast: "man", colors: { Top: "#3F7CAC", Bottom: "#2F2F36", Hair: "#5D4037" } },
        rounds: [
            { ask: "Mendy keeps looking at the bubbles.", opts: [["🫧 Offer the bubbles", 1, "bubbles"], ["🧮 Offer the worksheet", 0, "sheet"], ["🔑 Offer what YOU like: car keys", 0, "keys"]], yes: "\"BUBBLES.\" — Mendy, age 34. He's very in character.", no: "\"I was LOOKING at the bubbles.\" — Mendy." },
            { ask: "You hold out the puzzle. Mendy says, \"No thanks.\"", opts: [["👍 \"Okay! What do you want to do?\"", 1, "ok"], ["🧩 Slide the puzzle closer. And closer.", 0, "push"], ["📋 Write \"REFUSED\" in capital letters", 0, "write"]], yes: "\"…The trampoline?\" There is no trampoline. He mimes one. It works.", no: "\"I said no thanks.\" — Mendy, firmly. Good for Mendy." },
            { ask: "He stacks two blocks. By himself!", opts: [["🎉 Bubbles. Right away.", 1, "bubbles"], ["⏰ Bubbles at the end of the semester", 0, "wait"], ["🗣️ A twenty-minute speech about blocks", 0, "talk"]], yes: "Right away. AFTER, but RIGHT after. That was eleven.", no: "By the time it came he'd forgotten the blocks. So had I." },
        ],
        close: { A: "Mendy would like you as his technician. Mendy is an accountant. Still.", B: "Good. You listened to a no. That's most of the job.", F: "See me. Bring Mendy. He has notes." },
    },
    ethics: {
        prog: "abaCert", code: "ABA 130", name: "Ethics: Don't", prof: "feig", kind: "paddle",
        slides: [
            { title: "ETHICS", say: "Ethics. Rule one: don't. Rule two: if you're not sure, don't, and then ask. Rule three refers you to rule one.", doodle: "dont", lines: ["Rule 1: Don't.", "Rule 2: Not sure? Don't.", "Then ASK.", "Rule 3: See rule 1."] },
            { title: "GIFTS", say: "Gifts. A family offers you a kugel. A warm one. This is the hardest slide in the course. You say thank you, and you ask your supervisor.", doodle: "kugel", lines: ["A family offers you a kugel.", "This is the hardest slide", "in the course.", "Say thank you. Ask your supervisor."] },
            { title: "PRIVACY", say: "Privacy. You don't post it. You don't tell your cousin. Not even the cute thing. The cute thing is the one that gets out.", doodle: "lock", lines: ["Don't post it.", "Don't tell your cousin.", "Not even the cute thing.", "ESPECIALLY the cute thing."] },
        ],
        open: "Ethics. The textbook is four hundred pages. I can do it in one word. Paddles up when I ask.",
        ask: "Paddles under your chairs. Green is DO. Red is DON'T. Don't lose them. That's a third thing.",
        rounds: [
            { ask: "Your client painted something wonderful. Post it online?", opts: [["🔴 DON'T", 1], ["🟢 DO", 0]], yes: "Don't. It's THEIR painting. Tell the family it's wonderful. That you may do all day.", no: "DON'T. It's not yours to post. Paddle down. The other paddle. Up." },
            { ask: "You're not sure what the plan means. Ask your supervisor?", opts: [["🟢 DO", 1], ["🔴 DON'T", 0]], yes: "DO. That was a trick. Asking is always a do. Call. Text. Wave.", no: "DO! Ask! That's what she's FOR. She's on a tiny chair somewhere, waiting." },
            { ask: "Tell your whole family which house you work at?", opts: [["🔴 DON'T", 1], ["🟢 DO", 0]], yes: "Don't. Not the house, not the name, not the street. \"I had a nice day.\" That's the report.", no: "DON'T. Your aunt will tell the bakery. The bakery tells everyone." },
        ],
        close: { A: "Perfect paddles. You already knew. Most people already know. That's the secret of ethics.", B: "Two of three. When you're not sure: don't, then ask. You'll be fine.", F: "See me. Bring the red paddle. Just the red one." },
    },
};

Object.assign(CLASSES, {
    billing: {
        prog: "abaMs", code: "ABA 240", name: "Billing Codes and Other Tragedies", prof: "feig", kind: "hand",
        slides: [
            { title: "BILLING", say: "Billing. Every minute of your day has a five-digit number. Lunch does not have a number. That's how you know it's lunch.", doodle: "dont", lines: ["Every 15 minutes = 1 unit", "A unit is not a feeling", "Lunch is not billable", "(we checked)"] },
            { title: "THE AUTHORIZATION", say: "The authorization. A letter that says you may help a child for ninety days. It arrives on day eighty-eight.", doodle: "lock", lines: ["Ask for hours in January", "Receive hours in March", "They expire in March", "Ask again"] },
            { title: "THE MODIFIER", say: "The modifier. Two letters after the number. Nobody knows what they do. Leave them off and the claim comes back.", doodle: "soup", lines: ["HN · HO · HP · GT", "One of these is you", "Guess wrong: denied", "Guess right: also denied"] },
        ],
        open: "Good evening, graduate students. Tonight is about money. Nobody gets any. We just count it.",
        ask: "Hands. And don't say 'it depends'. It always depends.",
        rounds: [
            { ask: "A fifteen-minute unit. You worked nine minutes. You bill:", opts: [["🕘 One unit, and you write what the nine minutes were", 1], ["💰 Four units, for the effort", 0], ["🤷 Nothing, ever, to be safe", 0]], yes: "Correct. And you WROTE IT DOWN. I heard the pen.", no: "No. The auditor has your address. She's very nice. That's what makes it worse." },
            { ask: "The authorization expires Friday. Today is Thursday. You:", opts: [["📞 Call today, and tell the family today", 1], ["🙈 Hope", 0], ["📅 Call Monday", 0]], yes: "Today. And you told the FAMILY. They're the ones it happens to.", no: "Monday is after Friday. I'll draw it." },
            { ask: "The form wants the child's 'deficits'. You write:", opts: [["✏️ What she's working on, and what she's great at", 1], ["📜 A list. A long one.", 0], ["🚫 'See attached' (nothing is attached)", 0]], yes: "Yes. The form asks a rude question. You answer it politely and truthfully. That's the degree.", no: "A person will read that. Possibly her mother. Try again." },
        ],
        close: { A: "Three for three. You may now explain a bill to a parent without either of you crying.", B: "Two of three. You bill like a person. That's above average.", F: "See me. Bring a calculator. And the modifier." },
    },
    measure: {
        prog: "abaMs", code: "ABA 510", name: "Measurement: Counting, But Expensive", prof: "feig", kind: "board",
        slides: [
            { title: "MEASUREMENT", say: "Measurement. It's counting. You'll pay four hundred coins to learn to count. Then you'll count for a living. It's a good living.", doodle: "axes", lines: ["Frequency: how many", "Duration: how long", "Latency: how long till", "Vibes: not a measure"] },
            { title: "INTEROBSERVER AGREEMENT", say: "I.O.A. Two people count the same thing and compare. When they agree, it's science. When they don't, it's lunch.", doodle: "graph", lines: ["You count 4", "She counts 4", "That's IOA", "(she counts 7: recount)"] },
            { title: "THE BASELINE", say: "The baseline. What happens before you help. You must watch it and not help. It's the hardest week of the year.", doodle: "phase", lines: ["Measure first", "Then help", "Then measure again", "Then the line goes up"] },
        ],
        open: "Measurement. I've been counting since 1987. I'm at eleven million. I started with one.",
        ask: "You. The graduate. To the board. We're graphing the tablet.",
        board: { title: "TIMES THE TABLET FROZE", days: ["MON", "TUE", "WED"], data: [3, 5, 8], max: 8 },
        rounds: [
            { ask: "Monday. It froze three times. Plot it.", opts: [["✏️ A dot at 3", 1, 3], ["✏️ A dot at 8", 0, 8], ["💻 Draw the tablet", 0, 0]], yes: "Three. A clean dot. The tablet could learn from you.", no: "That's not three. That's a wish." },
            { ask: "Tuesday. Five.", opts: [["✏️ A dot at 5", 1, 5], ["✏️ A dot at 2", 0, 2], ["🧽 Erase Monday", 0, 0]], yes: "Five. You didn't round. I respect a person who doesn't round.", no: "Five, I said. I counted it myself. Twice. That's IOA." },
            { ask: "Wednesday. Eight. It updated.", opts: [["✏️ A dot at 8", 1, 8], ["✏️ A dot at 4", 0, 4], ["📈 A dot off the board", 0, 8]], yes: "Eight. The line goes up. For once that's bad news. Still a good graph.", no: "Eight. It was a long Wednesday. Plot it like you were there." },
        ],
        close: { A: "A perfect graph of a terrible week. That's the profession.", B: "Two dots. I can see a trend. I can also see the gap.", F: "See me. Bring the tablet. If it turns on." },
    },
    plan: {
        prog: "abaMs", code: "ABA 530", name: "Writing the Plan (Eleven Pages)", prof: "feig", kind: "paddle",
        slides: [
            { title: "THE PLAN", say: "The plan. Eleven pages. Page one is what matters. Pages two through eleven are so that page one is allowed to exist.", doodle: "box", lines: ["Page 1: what she'll learn", "Page 2–10: citations", "Page 11: signatures", "(nine signatures)"] },
            { title: "START WITH WHAT THEY LOVE", say: "Start with what they love. If she loves trains, the plan has trains in it. If the plan has no trains, it's a plan for somebody else.", doodle: "heart", lines: ["Ask the child", "Ask the family", "Watch", "THEN write"] },
            { title: "GOALS SHE'D PICK", say: "Write goals she'd pick for herself. Asking for a break is a goal. Sitting still for forty minutes is a goal for the chair, not for her.", doodle: "star", lines: ["Ask for help: yes", "Ask for a break: yes", "Say no: YES", "Sit still: for whom?"] },
        ],
        open: "The plan. You've read eleven pages of mine every session. Tonight you find out why. I apologise in advance.",
        ask: "Paddles. Green: it goes in the plan. Red: it doesn't.",
        rounds: [
            { ask: "\"She will learn to say NO, and be listened to.\" In the plan?", opts: [["🟢 DO", 1], ["🔴 DON'T", 0]], yes: "DO. It's the first goal. Everything else is safer after it.", no: "DO! If she can't say no, nothing else in the plan is really a yes." },
            { ask: "\"He will stop flapping his hands when he's happy.\" In the plan?", opts: [["🔴 DON'T", 1], ["🟢 DO", 0]], yes: "Don't. He's happy. That's what happy looks like on him. Write something he needs.", no: "DON'T. It hurts nobody. It's joy with elbows. Leave it alone." },
            { ask: "\"The family was asked what matters to THEM.\" In the plan?", opts: [["🟢 DO", 1], ["🔴 DON'T", 0]], yes: "DO. Page one, line one. They live there. You visit.", no: "DO. You see him two hours. They see him the other twenty-two." },
        ],
        close: { A: "You could write a plan a child would sign. That's the bar. It's a high bar. It's eleven pages high.", B: "Two of three. Your plans will have trains in them. Good.", F: "See me. Bring page one. Only page one." },
    },
    superv: {
        prog: "abaMs", code: "ABA 560", name: "Supervision: The Tiny Chair", prof: "feig", kind: "practice",
        slides: [
            { title: "SUPERVISION", say: "Supervision. You'll sit on a very small chair and watch a new technician do your old job. Your knees will know.", doodle: "box", lines: ["You watch", "They work", "You say ONE thing", "(not eleven things)"] },
            { title: "FEEDBACK", say: "Feedback. First what went right. Then one thing to try. Then stop talking. The stopping is the advanced part.", doodle: "star", lines: ["What went right", "One thing to try", "Stop talking", "Seriously, stop"] },
            { title: "THEY'RE NERVOUS", say: "They're nervous. You were nervous. I was nervous in 1987 and I'm a little nervous now. Be kind. It's faster.", doodle: "heart", lines: ["Kind is not soft", "Kind is clear", "Clear is kind", "(embroider that)"] },
        ],
        open: "Supervision. Mendy has agreed to be a brand-new technician tonight. Mendy, look nervous. …Perfect. Too perfect.",
        ask: "You, with the clipboard. You're his supervisor. Front table. Mendy just ran his first session.",
        rounds: [
            { ask: "Mendy looks at you. \"How did I do?\"", opts: [["👍 \"You waited for him. That was the hard part. You did it.\"", 1, "ok"], ["📋 Read him all eleven of your notes", 0, "talk"], ["😬 \"We'll talk later.\"", 0, "write"]], yes: "\"I DID wait!\" Mendy sits up four inches. He'll wait again tomorrow.", no: "Mendy's face does a thing. He was hoping for one sentence. A nice one." },
            { ask: "He forgot the data sheet. The whole sheet.", opts: [["✏️ \"Let's write down what you remember. Together. Now.\"", 1, "ok"], ["😱 Gasp. Out loud.", 0, "push"], ["🤫 Fill it in yourself and say nothing", 0, "write"]], yes: "\"He asked four times. I remember because I counted on my fingers.\" Fingers are data, Mendy.", no: "Now he's forgotten the sheet AND he feels terrible. One of those was fixable." },
            { ask: "\"Can I try the trampoline thing again tomorrow?\"", opts: [["🎉 \"Yes. I'll come watch. I'll bring the small chair.\"", 1, "bubbles"], ["⏰ \"After you finish the online module.\"", 0, "wait"], ["🗣️ Explain the history of trampolines", 0, "talk"]], yes: "Bubbles. For a grown accountant. He earned them. That was supervision.", no: "He nods. He'll do the module. It's ninety minutes. It has a quiz about a different job." },
        ],
        close: { A: "Mendy would follow you anywhere. Start with the Learning Lab.", B: "Good. You said the kind thing first. The rest is chairs.", F: "See me. Bring Mendy. He has feedback on your feedback." },
    },
    insure: {
        prog: "abaMs", code: "ABA 580", name: "Insurance: A Love Story", prof: "feig", kind: "hand",
        slides: [
            { title: "THE PHONE TREE", say: "The phone tree. Press one for English. Press two to hear these options again. There is no three. People have looked.", doodle: "dont", lines: ["Press 1", "Press 1 again", "Say 'representative'", "Say it louder"] },
            { title: "HOLD MUSIC", say: "Hold music. It's one song. It's been one song since 1994. You'll hum it at weddings. You won't know why.", doodle: "soup", lines: ["Your call is important", "(it says)", "Estimated wait:", "a number, then a longer one"] },
            { title: "THE REFERENCE NUMBER", say: "The reference number. Always ask for it. Write it on your hand. It is the only proof the call happened. The call did happen. Didn't it?", doodle: "lock", lines: ["Get the number", "Get the name", "Get the date", "Frame it"] },
        ],
        open: "Insurance. I once spent a whole Tuesday on hold. I got the hours. I also learned to knit. Hands up when I ask.",
        ask: "Hands. Quickly. We're on hold as it is.",
        rounds: [
            { ask: "\"Your request was denied: not medically necessary.\" You:", opts: [["📄 Ask for the denial in writing, and appeal", 1], ["📞 Hang up and cry", 0], ["🎤 Sing the hold music back at them", 0]], yes: "In writing. Then you appeal. Politely. With page one.", no: "No. Although the singing has been tried. It got someone transferred." },
            { ask: "The representative is kind and can't help. You:", opts: [["🙏 Thank her, get her name, ask who CAN", 1], ["😤 Explain your whole degree", 0], ["🔁 Call back and hope for someone meaner", 0]], yes: "Her name is Denise. It's always Denise. Denise knows who can. Ask Denise.", no: "She's doing a job with a script. Be the nice call of her day. THEN ask for her supervisor." },
            { ask: "They approve half the hours. The family asks what happens now. You:", opts: [["🗣️ Tell them the truth, and that you're appealing the rest", 1], ["🤐 Say 'it's fine' and worry alone", 0], ["📉 Do half a job", 0]], yes: "The truth, and a plan. That's all a family ever wanted from any of us.", no: "It isn't fine and they can tell. Tell them. They've handled worse than a phone tree." },
        ],
        close: { A: "You'll get the hours. It'll take a Tuesday. Bring knitting.", B: "Two of three. You asked for it in writing. That's the whole trick.", F: "See me. Bring the reference number. …You didn't get the number." },
    },
    group: {
        prog: "abaMs", code: "ABA 599", name: "Thesis: The Group Project", prof: "feig", kind: "board",
        slides: [
            { title: "THE GROUP PROJECT", say: "The group project. Four of you. One of you will do it. I've taught this for thirty years. It is always one of you.", doodle: "graph", lines: ["4 names on the cover", "1 person on the slides", "0 replies in the chat", "Due: yesterday"] },
            { title: "THE GROUP CHAT", say: "The group chat. Forty messages. Thirty-eight are 'sounds good'. One is a picture of soup. One is you, asking who has the data.", doodle: "soup", lines: ["'sounds good!'", "'sounds good'", "'sg'", "(a thumbs up, at 2 a.m.)"] },
            { title: "THE PRESENTATION", say: "The presentation. You'll present. They'll stand behind you and nod. Ari will say 'as she mentioned'. He'll say it four times.", doodle: "star", lines: ["You: all 20 slides", "Ari: 'as she mentioned'", "Shira: holds the clicker", "Mendy: brought rugelach"] },
        ],
        open: "The last class. The thesis. A group project, so that you learn about people. You already know about people. Now you'll know more.",
        ask: "You. Obviously you. To the board. Graph who made the slides.",
        board: { title: "SLIDES MADE BY YOU", days: ["MON", "TUE", "WED"], data: [2, 5, 8], max: 8 },
        rounds: [
            { ask: "Monday. The group made two slides. You made two slides. Plot yours.", opts: [["✏️ A dot at 2", 1, 2], ["✏️ A dot at 0", 0, 0], ["👥 Four dots, to be fair", 0, 4]], yes: "Two. Yours. I know handwriting when I see it. It's a typed slide. I still know.", no: "Be honest with the graph. The graph is the only one in the group who'll be honest back." },
            { ask: "Tuesday. Five slides. Ari sent a thumbs up.", opts: [["✏️ A dot at 5", 1, 5], ["✏️ A dot at 1", 0, 1], ["👍 Draw the thumb", 0, 0]], yes: "Five. The thumb does not get a dot.", no: "Five. A thumbs up is not a slide. I've checked the rubric. I wrote the rubric." },
            { ask: "Wednesday. All eight. Mendy brought rugelach.", opts: [["✏️ A dot at 8", 1, 8], ["✏️ A dot at 6", 0, 6], ["🥐 A dot for the rugelach", 0, 3]], yes: "Eight. The line goes up, and it's all you. …The rugelach was good, though. Give Mendy that.", no: "Eight. Don't be modest on a graph. Graphs can't blush." },
        ],
        close: { A: "An A. For the group. You may tell them. They'll say 'sounds good'.", B: "A B-plus. For the group. Which is you.", F: "See me. Bring the group. …Just come yourself. I know." },
    },
});

/** What classmates whisper while he reads (a bubble over a head, never a box). */
export const WHISPERS = ["Is this on the test?", "What slide are we on?", "There was READING?", "I'm just here for the acronyms.", "Does he know the clock is wrong?", "Psst. Do you have a pen?", "He said \"see slide 40\". There are nine.", "I thought this was pottery."];
/** Their names (the roll is the same every night). */
// (no `Shirt` colour on these figures: with one, the model draws its own shirt sleeves and a raised hand doesn't show)
export const MATES = [
    { who: "Mendy", cast: "man", colors: { Top: "#3F7CAC", Bottom: "#2F2F36", Hair: "#5D4037" } },
    { who: "Shira", cast: "woman", colors: { Top: "#C2577A", Bottom: "#3A3550", Hair: "#3E2723" } },
    { who: "Dovid", cast: "man", colors: { Top: "#5E8C4A", Bottom: "#37474F", Hair: "#212121" } },
    { who: "Rivky", cast: "woman", colors: { Top: "#E0A030", Bottom: "#4E342E", Hair: "#8D6E63" } },
    { who: "Mr. Pincus", cast: "man", colors: { Top: "#6D4C41", Bottom: "#37474F", Hair: "#9E9E9E" } },
    { who: "Tzippy", cast: "woman", colors: { Top: "#7E57C2", Bottom: "#263238", Hair: "#D7B98E" } },
    { who: "Ari", cast: "man", colors: { Top: "#D9603B", Bottom: "#1A237E", Hair: "#3E2723" } },
];

/** The Registrar's own words for the school (her 4:07 jokes stay hers: storefronts/data.js). */
export const L = {
    greet: "Registration is open. Registration is always open. What'll it be?",
    rowEnrol: "🎓 Enrol in a programme",
    rowMine: n => `🎓 My classes (${n})`,
    rowTime: "🕓 Ask what time it is",
    none: "You're not enrolled in anything. That's how most people start.",
    poor: n => `Tuition is ${n} 💰. Up front. The bursar is my sister. She'll know.`,
    enrolled: (p, c) => `Enrolled. ${p}. Your first class is ${c}, in the lecture room. It starts when you sit down. It always does.`,
    already: "You're already in that one. You can't be in it twice. People have tried.",
    done: "You finished that one. It's on your wall. It should be on your wall.",
    next: (c, k, n) => `Next: ${c}. Class ${k} of ${n}. Take any seat with your name on it. That's the one with nobody in it.`,
    day: "That's two classes today. The lecture room needs to air out. Tomorrow.",
    tried: "He wants to see you again tomorrow. Same class. It's free the second time. Dignity isn't.",
    seat: c => `🪑 Take your seat (${c})`,
    seatNone: "🪑 Sit in the lecture room",
    empty: "No class of yours right now. She sits anyway. It's a good chair.",
    bell: "🔔",
    dismissed: "Class dismissed. Read chapters one through all of them.",
    grad: p => `That's every class. ${p}: complete. There's a small ceremony on the quad. It's you and whoever's out there.`,
    catalog: ["FALL · SPRING · 4:07", "ABA 101  Intro to Acronyms", "ABA 110  Graphing: The Line Goes Up", "ABA 120  Reinforcement: It's Not Bribery", "ABA 130  Ethics: Don't", "ABA 240  Billing Codes and Other Tragedies", "LAW 310  Objecting, Loudly (evenings)", "ART 100  Pottery (wait-listed since 1998)"],
};
