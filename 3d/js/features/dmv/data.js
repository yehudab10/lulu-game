// features/dmv — 🪪 the numbers and the words (roadmap 53). Every point / day / fee lives here (tune freely).
export const ID = "dmv";

/** THE SWITCH: ON for players since 2026-12-07 (it landed off; switched on after the pictures + CI). `?dmv=0` / `?dmv=1` for a
 *  page; a test page only with `&enable=…dmv…`. */
export const SWITCH = { on: true };

export const TUNE = {
    limit: 11,          // points on her licence at once → SUSPENDED
    warnAt: 8,          // …one heads-up text when she climbs to this many
    fade: 14,           // real days: a record's points stop counting after this
    wait: 3,            // real days: a suspension ends by itself after this (never a dead end) — the DMV is the quick way
    fee: 60,            // the reinstatement fee (what she has, if she has less — never below 0)
    courtMax: 8,        // points one court verdict can add at most
    classPts: 3,        // the points class takes this many off…
    classDays: 7,       // …once in this many real days
    stop: { first: 25, every: [40, 80], chance: 0.5 },   // driving suspended on the highway: the first look after 25 s, then every 40–80 s, a coin flip
    line: { ahead: [4, 6], tick: 6, sitTick: 3 },          // the line: 4–6 numbers ahead of hers, one called every 6 s (3 s sitting down)
    cutOk: 0.5, cutBack: 3,                                // ci/freedom: cutting the line — Mrs. Glick lets her half the time; no → 3 numbers back
    quiz: { ask: 3, pass: 2 },                             // the written test: 3 questions, 2 right passes (retry at once, free)
    cert: { fee: 25, caught: 0.5, more: 0.15, max: 0.9 },   // ci/freedom: the "certificate" from the man in the waiting row — its price · a hearing's odds of spotting it (+ each one she's bought)
    roadDays: 1,        // a booked road test (the permit to drive to it) is good for the rest of this real day
};

/** Points per camera ticket (by camera kind) — from the notice in the mail on (a ticket dismissed / "lost" has none). */
export const CAM_POINTS = { pkwy: 2, school: 3 };
/** Points per driving charge a court finds her guilty of (a substring of the charge; first match per charge). */
export const POINTS = [
    ["UNDER THE INFLUENCE", 6], ["HIT AND RUN", 6], ["SUSPENDED LICENSE", 4], ["RECKLESS", 5], ["EVADING", 5],
    ["RUNNING FROM THE LAW", 5], ["PASSING A STOPPED SCHOOL BUS", 5], ["RUNNING A RAILROAD GATE", 4], ["SPEEDING", 3],
    ["JOYRIDING", 3], ["VEHICULAR DESTRUCTION", 3], ["DESTROYING A POLICE CRUISER", 3], ["DOUBLE PARKING", 1], ["DRIVING WHILE FABULOUS", 1],
];
/** The charge for driving on a suspended licence (the same words buzz's DUI suspension uses). */
export const CHARGE = {
    key: "SUSPENDED LICENSE", name: "DRIVING WITH A SUSPENDED LICENSE", weight: 2, nudge: "none",
    cop: ["Your license says SUSPENDED, Ms. Bruck. In capital letters. Laminated.", "The DMV says you don't drive. The DMV is never wrong. Slow, but never wrong."],
    lulu: ["I was driving TO the DMV! …Eventually.", "It's a very small suspension. Barely suspended. Dangling."],
    defense: "my client was on her way to the DMV, Your Honor. Have you SEEN the line? She needed a head start.",
    court: [
        { who: "PROSECUTOR", p: "prosecutor", text: "Exhibit A: her license. Exhibit B: the word SUSPENDED on it. The People rest." },
        { who: "JUDGE", p: "judge", text: "Ms. Bruck, the DMV is on Avenue K. Take a number. Take TWO." },
    ],
};

export const L = {
    who: { name: "the DMV", emoji: "🪪", color: "#1E4E8C" },
    suspended: n => `🪪 Your license is SUSPENDED (${n} points). Get it back at the DMV on Avenue K — or wait ${TUNE.wait} days. Until then: the coach, the Q, ⚡ AUTO, or a friend drives.`,
    suspendedDui: `🪪 Your license is SUSPENDED (a second DUI). Get it back at the DMV on Avenue K — or wait ${TUNE.wait} days.`,
    warn: n => `🪪 You have ${n} points on your license. At ${TUNE.limit} it's suspended. Points fade after ${TUNE.fade} days.`,
    back: "🪪 License back! Drive like Ima's in the passenger seat.",
    backByItself: "🪪 Your suspension is over. The DMV mailed the license back. With a worse photo.",
    drivingSuspended: ["My license is suspended. If a cop stops me, that's court.", "Suspended license… the coach, the Q, or a car that drives itself. Or I risk it.", "Technically I shouldn't be driving. Technically."],
    permit: "Road test booked: I can drive to it. Any rest area's parking course.",
    // the 📱 row
    rowTitle: "Driver's license",
    rowOk: (n, fade) => (n ? `${n} point${n === 1 ? "" : "s"} · the next fades in ${fade} day${fade === 1 ? "" : "s"}` : "Clean. No points."),
    rowSusp: d => `SUSPENDED · the DMV, Avenue K · or ${d} day${d === 1 ? "" : "s"}`,
    rowTest: "Road test booked · any rest area's parking course",
    cardState: "STATE OF CONFUSION",
    cardKind: "DRIVER LICENSE",
    cardName: "LULU BRUCK",
    cardClass: "CLASS P (PINK)",
    cardNone: "No points. The DMV is suspicious.",
    cardHow: `Points fade after ${TUNE.fade} days. ${TUNE.limit} at once = suspended.`,
    // the building + the office
    sign: ["DEPT. OF MOTOR VEHICLES", "midwood office · please be patient"],
    door: "🪪 ENTER THE DMV",
    doorShort: "DMV",
    pass: ["The DMV. Abandon hope, all ye who take a number.", "I can feel the line from out here.", "Ima says she renewed her license here in 1994. She's still waiting for the photo."],
    title: "🪪 THE DMV", tagline: "Take a number. Then take a seat. Then take a nap.",
    machine: "🎫 Take a number",
    ticket: (n, now) => `A-${String(n).padStart(3, "0")}. NOW SERVING A-${String(now).padStart(3, "0")}. ${n - now} ${+(n - now) === 1 ? "person" : "people"} ahead of me. In DMV time, that's a week.`,
    ticketHave: n => `I already have A-${String(n).padStart(3, "0")}. Clutching it like a lottery ticket.`,
    called: n => `*ding* A-${String(n).padStart(3, "0")}, window 1!`,
    calledMe: "That's me! THAT'S ME!",
    noNumber: "Number, please. The machine's by the door. Everybody takes a number. Even the mayor. ESPECIALLY the mayor.",
    rests: "Closed for {day}. Your place in line is safe. It hasn't moved since Tuesday anyway.",
    notYet: (n, now) => `You're A-${String(n).padStart(3, "0")}. I'm on A-${String(now).padStart(3, "0")}. Have a seat. Sitting makes it go faster. Scientifically.`,
    clerk: { name: "Mrs. Fruma Glick", emoji: "🪪", color: "#1E4E8C" },
    // ci/freedom (golden rule 14): cutting the line — the regulars shout, Mrs. Glick decides
    cut: { wait: "🪑 I'll wait", try: "🙋 \"It's just ONE quick question…\"",
        shout: ["HEY! I've been here since TUESDAY!", "Excuse me?! There's a LINE. It's a whole LINE.", "*wakes up* WHO CUT?! …Was it you? It was you."],
        ok: ["ONE question. ONE. …Fine. Quick, before they riot.", "*sighs for eleven seconds* …Go. Quickly. Don't make eye contact with them."],
        no: n => `Back of the line, missy. You're A-${String(n).padStart(3, "0")} now. They saw. EVERYBODY saw.` },
    clerkAsk: "Window one. What do you need?",
    clerkAgain: "Anything else? There's a line.",
    clerkChat: [
        "I've worked here thirty-one years. I've seen things. Mostly the same thing. Over and over.",
        "Lunch is from twelve to two. Sometimes to three. Depends on the kugel.",
        "Window two has been closed since 2009. Nobody knows why. Nobody asks.",
        "You'd be amazed how many people fail the eye test because they're looking at their phone.",
    ],
    opt: {
        back: "🪪 Get my license back",
        quiz: "📝 Take the written test",
        road: "🚗 Book my road test",
        points: "📋 How many points have I got?",
        klass: "🎓 The points class",
        photo: "📸 A new license photo",
        chat: "💬 Just chatting",
        bye: "👋 That's all",
    },
    feeAsk: n => `Getting your license back is ${n} coins. Then the written test, then the road test. Pay now?`,
    feeShort: (n, have) => `It's ${n}. You have ${have}? …Fine. Fill out the hardship form. In triplicate. ${have ? `${have} coins and` : "And"} we never speak of this.`,
    feeYes: "💰 Pay", feeNo: "🙅 Not now",
    feePaid: "Paid. Next: the written test, at the desks on the right. No phones. No Ima on speaker.",
    quizFirst: "First the fee. Then the test. It's a system. It's a BAD system, but it's a system.",
    quizIntro: "The written test. Three questions. Two right and you pass. Pencils down when I say. I won't say.",
    quizPass: "Passed! Now the road test: any rest area's parking course. Park in ONE bay. The man with the clipboard is your examiner.",
    quizFail: "Not quite. Try again — the test is free. My patience isn't.",
    roadFirst: "Written test first. Desks on the right.",
    roadBooked: "Booked. You may drive yourself to the test — today only. Any rest area: the parking course, the START box, one bay.",
    roadAlready: "You're booked already. Any rest area. The man with the clipboard. Go, go.",
    notSuspended: "Your license is fine, sweetheart. Don't give me ideas.",
    points: (n, fade) => (n ? `${n} point${n === 1 ? "" : "s"}. The oldest fades in ${fade} day${fade === 1 ? "" : "s"}. At ${TUNE.limit} you're walking.` : "Zero points. A clean license. I'm almost moved."),
    klassNone: "No points to take off. Come back when you've been naughty.",
    // ci/freedom (golden rule 14): the class is once a week — the man in the waiting row has another way (licence.js › forge)
    cert: { ok: "‹ Okay, next week", buy: n => `🧾 The man in the waiting row sells "certificates" · ${n} 💰`,
        man: "Mendy (a regular)", manEmoji: "🧾",
        sell: "*leans over* Points class, completed, signed, stamped. Laminated, even. Nobody checks. …Mostly nobody.",
        broke: "Twenty-five. Cash. I'm not a CHARITY, I'm a regular.",
        done: n => `*Mrs. Glick looks at the certificate. Looks at you. Looks at the certificate.* …${n} point${n === 1 ? "" : "s"} off. I didn't see a thing. I never see a thing.`,
        none: "No points to take off. Mendy's certificates won't help you there.",
        court: [
            { who: "BAILIFF", p: "bailiff", text: "Your honor, the defendant's license file has a… laminated points-class certificate." },
            { who: "JUDGE", p: "judge", text: "Laminated. 'Signed: The Teacher.' …The points go back on. And FORGERY goes on the sheet for another day." }] },
    charge: "FORGERY (A DMV CERTIFICATE)",
    klassSoon: d => `You took the class already. Come back in ${d} day${d === 1 ? "" : "s"}. It's the same video.`,
    klass: [
        ["THE VIDEO", "🎬 \"SAFE DRIVING, 1987.\" A man in a very large mustache brakes for a duck."],
        ["THE VIDEO", "🎬 \"Remember: the car in front of you is someone's Bubbe.\""],
        ["Lulu", "I've learned so much. Mostly about moustaches."],
    ],
    klassDone: n => `Class done. ${n} point${n === 1 ? "" : "s"} off. Don't make me show you the sequel.`,
    photoAsk: "Look at the camera. Don't smile. Don't NOT smile. Don't blink.",
    photoDone: ["*FLASH* …Your eyes were closed. It's laminated now. It's forever.", "*FLASH* Lovely. You look like a hostage. Everybody does.", "*FLASH* Perfect. Next!"],
    photoSoon: "One photo a day. The camera needs to rest. It's very old.",
    // the room's things
    board: "🖥️ See who's being served",
    boardSay: (now, mine) => (mine ? `NOW SERVING A-${String(now).padStart(3, "0")}. I'm A-${String(mine).padStart(3, "0")}. So close. So far.` : `NOW SERVING A-${String(now).padStart(3, "0")}. It's been on that number since I walked in.`),
    eye: "👁️ Read the eye chart",
    eyeSay: ["Top line: E. Next: F P. Bottom line, tiny: \"IF YOU CAN READ THIS YOU'RE STANDING TOO CLOSE.\"", "The bottom line says \"YOU ARE STILL IN LINE.\" Rude."],
    window2: "🚪 Try window 2",
    window2Say: ["CLOSED. The sign is so old it has a sign on it: \"CLOSED SIGN — DO NOT REMOVE.\"", "Window 2. Closed. A plant has grown through the slot."],
    poster: "🖼️ Look at the poster",
    posterSay: ["\"DON'T DRINK AND DRIVE. LET THE CAR DO IT.\" — a poster with a very proud minivan.", "\"YOUR WAIT TIME IS: YES.\""],
    desk: "📝 Take the test at a desk",
    deskSay: "Three desks with three ancient screens. One says TEST IN PROGRESS. Since Tuesday.",
    waiting: [
        { name: "Mr. Shapiro (B-019)", line: "B-019. The screen only calls A. I asked once. In 2011. I came in for a renewal. My license has expired TWICE while I've been sitting here.", colors: { Top: "#5D4037", Bottom: "#263238", Hair: "#9E9E9E" }, key: "npcMan" },
        { name: "Mrs. Rubin (B-022)", line: "I've knitted a scarf. Then a sweater. This is a blanket now. For my grandchildren. Who will also wait here.", colors: { Top: "#AD1457", Bottom: "#37474F", Hair: "#3E2723" }, key: "npcWoman" },
        { name: "Yossi (B-024)", line: "I brought a sandwich. Then another sandwich. I'm on dinner now.", colors: { Top: "#1565C0", Bottom: "#212121", Hair: "#212121" }, key: "npcMan" },
        { name: "Chaya Sara (B-027)", line: "My road test is at three. Three o'clock WHICH day, they didn't say.", colors: { Top: "#00897B", Bottom: "#263238", Hair: "#4E342E" }, key: "npcWoman" },
    ],
    // the written test (each: the question, the answers, the right one)
    quiz: [
        { q: "A light turns yellow. You…", a: ["🟡 Slow down and stop", "🏎️ Speed up — it's practically green", "📞 Call Ima to ask"], ok: 0 },
        { q: "A school bus stops with its sign out. You…", a: ["🚌 Pass it — they're just kids", "🛑 Stop and wait", "📯 Honk to hurry them"], ok: 1 },
        { q: "Ocean Parkway's speed limit is…", a: ["25", "Whatever the car in front does", "A suggestion"], ok: 0 },
        { q: "You double-park \"for one second\". That is…", a: ["Fine if the hazards are on", "Fine if you say 'one second'", "Not fine"], ok: 2 },
        { q: "Your car has ⚡ AUTO and you're tired. You…", a: ["🥱 Drive anyway", "⚡ Let the car drive", "☕ Drink four coffees"], ok: 1 },
        { q: "The safe distance behind the car in front is…", a: ["Close enough to read its bumper sticker", "About three seconds", "Touching, for warmth"], ok: 1 },
        { q: "A man in a lawn chair is saving a parking spot. You…", a: ["Move the chair", "Find another spot", "Sit in the chair"], ok: 1 },
    ],
    roadPassed: "🪪 Road test PASSED. The examiner wrote \"fine\" on his clipboard and underlined it twice.",
    roadAuto: "🚗 The examiner: \"The CAR parked itself. Lovely car. It passes. YOU still have to.\" (⚡ AUTO off, then park it yourself.)",
};
