// features/abroad/data.js — ✈️ ISRAEL FROM JFK, stage 1 (roadmap 49): every number + line of the trip lives here.
// Tone (3d/docs/next/ISRAEL.md › Tone + limits): parody airline (TKA — Trans Kugel Airlines, the hotel's airline), jokes
// about PEOPLE only, airport security is the same harmless queue comedy as JFK's, nothing about real-world politics.

/** The switch: ON since 2026-12-06 (Jerusalem is in — stage 2). `?abroad=0` turns the trip off for a page; `?abroad=il`
 *  also starts her in Israel. */
export const SWITCH = { on: true };

// ── the timetable (real seconds on the shared clock: friends who buy "the 2:25" are on the same plane) ──
export const SKED = {
    period: 1200,          // a TKA departure every 20 real minutes (each way)
    offset: 300,           // …at :05, :25, :45 past the hour
    boardOpen: 420,        // boarding starts 7:00 before the departure
    checkinClose: 240,     // check-in closes 4:00 before
    gateClose: 60,         // the gate closes 1:00 before
    standbyOpen: 120,      // standby is called this long before the gate closes: two minutes to walk on, with whoever she's flying with (owner 2026-12-27)
    standbyGrace: 55,      // (…and the door stays open this much longer for her, till the plane really goes: a pause, a look at another app right then cost her the seat)
    buyMin: 300,           // the soonest flight on sale departs ≥ 5:00 from now (check-in still open)
    show: 3,               // flights on sale at once
    lastMinute: 1500,      // departs within 25:00 → a last-minute fare
    groupEvery: 35,        // boarding groups are called this many seconds apart (group 1 = business, at boardOpen)
    earlyOk: 0.4, lastGroup: 4,   // ci/freedom: boarding before her group — the agent lets her 40 % of the time (once a leg); no → the LAST group
    groups: 4,
};
/** 👯 fly.js: a group on one plane. wait = the plane waits this long for a friend who isn't stamped yet · tube = …for one in the jet bridge after the
 *  departure time · quiet = a friend's line may blink this long · nag = "we're waiting for…" every so often (s). */
export const FLY = { wait: 120, tube: 60, quiet: 12, nag: 30 };
/** The flights: k % 3 picks the row (out = JFK → TLV, back = TLV → JFK). */
export const FLIGHTS = {
    out: [{ no: "TKA 18", note: "" }, { no: "TKA 36", note: "" }, { no: "TKA 54", note: "red-eye", redeye: true }],
    back: [{ no: "TKA 19", note: "" }, { no: "TKA 37", note: "" }, { no: "TKA 55", note: "red-eye", redeye: true }],
    gate: { out: "Gate 18", back: "Gate C4" },
    from: { out: "JFK", back: "TLV" }, to: { out: "Tel Aviv (Ben Gurion)", back: "New York (JFK)" },
};
// ── fares (coins; a round trip — never a one-way, she can't get stranded) ──
export const FARE = {
    economy: 1200, business: 4000,
    lastMinute: 1.25,      // ×
    redeye: 0.75,          // ×
    rebook: { economy: 200, business: 0 },   // a missed flight: the change fee (business changes free) — or standby, free
    round: 10,             // prices round to this
};
export const CLASSES = {
    economy: { name: "Economy", emoji: "💺", perks: "a seat, a tray, a window (if you're lucky)" },
    business: { name: "Business", emoji: "🛋️", perks: "the short line · the Kugel Lounge · a seat that lies flat (no jet lag)" },
};
// ── the passport (City Hall's Permits window) ──
export const PASSPORT = { fee: 165, days: 3, expedite: 60, expediteMins: 10 };
// ── the lines: people ahead of her, a step forward every `step` s (never more than ~90 s of shuffling) ──
export const LINES = {
    checkin: { economy: 5, business: 1, step: 8 },
    passport: { ahead: 3, step: 7 },
    tlvPassport: { ahead: 2, step: 4 },         // Ben Gurion arrivals: brisk
    tlvCheckin: { economy: 3, business: 1, step: 6 },
    leave: 2.6,            // walked this far from her place in the line → she's out of it (one warning first)
};
// ── the cabin ──
export const CABIN = {
    flight: 95,            // seconds of flight awake (cartoon time for ~10 h)
    sleepAfter: 5,         // the 😴 press shows after this long in her seat
    meal: 24,              // the cart comes round
    rows: 9,
    economyRow: [4, 9],    // her row in economy (seeded by the flight + her id)
    // 🪟 the window view (cabin.js): on by itself for a few seconds after takeoff + before landing (the coast coming up), or
    // from her seat's menu; the coast shows in the last `coast` seconds of the flight
    window: { afterTakeoff: [4, 10], beforeLanding: 12, look: 6, coast: 26 },
};
// ── 🚑 out of hearts abroad (index.js): no American ER — Ichud Kugel's volunteer medics patch her up where it happened and
// she wakes where she sleeps abroad (startAbroad), the ER's own "patch me up" bill (cameos/er.js: ~25–55, so 40), never
// below 0 coins. Until a city there has a hospital.
export const MEDIC = { bill: 40, who: "Ichud Kugel", emoji: "🚑", color: "#F57C00",
    lines: ["Ichud Kugel! Volunteer medics, eleven of us, we got here before you hit the ground. Drink this. It's water. Mostly.",
        "Ichud Kugel, don't get up. You're fine, you're dehydrated, you're American. Here, a cracker and a bill.",
        "Ichud Kugel — I was at a bris, I came on a scooter. Follow my finger. Good. Go lie down."],
    card: "🚑 Ichud Kugel patched you up" };
// ── jet lag: a short mild penalty (features/perks' BOOSTS entry `jetlag`; the walk is slower while it's on) ──
export const JETLAG = { mins: 10, slept: 5, flat: 0, mul: 0.88 };
// ── Israel's clock (New York + 7 h; Shabbos by Israel's time) ──
export const IL = { dh: 7, shabbos: { friFrom: 16.5, satTo: 17.5 } };
// ── the law at passport control (the precinct fines window's own sum: 50 + 40 a charge) ──
export const LAW = { base: 50, per: 40 };
// ── the sherut between two cities abroad (ci/telaviv: Jerusalem ⇄ Tel Aviv — ctx.abroad.intercity(to)); a broke Lulu rides
//    anyway (the driver sighs), never below 0 ──
export const INTERCITY = { fare: 25, sub: "the sherut · {from} → {to} · {fare}", free: "the driver lets it go. this once. (he says that every time)" };
/** Things that need America (ctx.region.allows(kind) — the ONE table; a contact id or an offer kind). */
export const US_ONLY = [
    "towing", "chaverim", "cityhall", "realtor", "hatzalah", "shomrim", "police", "crimeIA", "impound", "valet", "bringCar", "tow",
    "job", "fixer", "taxiRun", "robbery", "heist", "underworld", "crime", "deliveries", "shifts", "rides",
    "dmv",          // (features/dmv: her US licence — points, the suspension, the stops; nothing of it in Israel)
];

// ── what people say ──
export const L = {
    tka: { who: "Shira at TKA", emoji: "🎫", color: "#1A237E" },
    hello: ["Welcome to TKA — Trans Kugel Airlines! Where can I send you? (Tel Aviv. We fly to Tel Aviv.)",
        "TKA, how can I help? Window or aisle? Just kidding, you'll get the middle.",
        "Shalom! One destination, three flights an hour, zero legroom. How can I help?"],
    noPassport: "Before I can sell you Tel Aviv: a passport. City Hall, the Permits window. Bring a face. Any face.",
    passportWait: "Your passport's still being made at City Hall ({left}). It'll come. Government time.",
    pickFlight: "Round trip to Tel Aviv. Back whenever you like. Which one?",
    confirm: "{no} · {when} · {cls}. Round trip: {price} coins. Yes?",
    bought: "Done! {no}, {gate}. Check-in here closes {close} before — don't be the one I page.",
    broke: "Your card says no. Your card says it in HEBREW, which is worse.",
    already: "You already have a ticket, motek: {no} at {when}.",
    checkinQ: "{no} to Tel Aviv. Check in now?",
    checkinAsk: "Passport? …Oh. Oh no. Okay, it's you. Boarding pass for {no}: group {group}, seat {seat}.",
    checkinBiz: "Business! Right this way — no line for you. Seat {seat}. The lounge is past security on the right.",
    checkinClosed: "Check-in for {no} closed {ago} ago. I'm so sorry. Truly. (I'm not allowed to cry at work.)",
    missed: "Oh, motek. {no} pushed back {ago} ago. It happens to everyone. Mostly to you, today.",
    rebook: "I can put you on {no} at {when} for a {fee}-coin change fee. Or standby on it, free — a seat only if you wait it out at the gate.",
    rebookFree: "Business changes free. You're on {no} at {when}. Breathe.",
    standby: "You're on the standby list for {no}. Sit by the gate and look hopeful.",
    standbyWon: "STANDBY: LULU? …Lulu! There's a seat. Middle. Next to a man eating a whole salami.",
    standbyCall: "STANDBY: LULU? …Lulu! There's a seat. Middle. Next to a man eating a whole salami. The doors close in {left}. Come when you're ready.",
    standbyPals: "STANDBY: LULU and {who}! There's room. The doors close in {left}. Come together, sit together.",
    standbyLast: "Lulu! Last call! I'm not leaving without you, my mother would hear about it. In. IN!",
    // 👯 fly.js: a group on one plane
    waitPals: ["We're holding the door for {who}. {left}.", "The captain knows {who} is coming. The captain has a mother too. {left}."],
    allIn: "Everybody's in? Everybody's IN. Doors closed!",
    goNow: "🛫 Go without {who}", goSay: "Captain says fine. Somebody'll have to tell {who}.",
    napWait: "😴 …the others are still up. The plane lands when it lands.",
    statusNone: "No ticket yet",
    // (📱 the pinned row's line + the ticket row inside it, when there's no ticket: say what to do, in words — ci/lookpass)
    rowNone: "The sea, the shuk, and no homework.", rowHome: "Pick your flight home.",
    pickNone: "Pick a flight below, or book at the TKA counter at JFK",
    passFirst: "A passport first (City Hall), then pick a flight",
    // the ✋ / 📱 status line
    st: {
        booked: "check in at the TKA counter",
        checkin: "you still have to clear security",
        security: "passport control next",
        passport: "go to {gate} — boarding by groups",
        boarded: "on the plane",
        standby: "standby: wait at {gate}",
        standbyGo: "your standby seat is ready — doors close in {left}",
        missed: "missed — talk to TKA",
        open: "pick your flight home at the TKA desk",
    },
    lineIn: "In line. It moves. Slowly. Like a bar mitzvah speech.",
    lineLeft: "You stepped out of the line — walk back to keep your place.",
    lineLost: "You lost your place in line. The family with nine suitcases took it.",
    lineDone: "Your turn!",
    // line-mates (✋ while she shuffles): short scenes
    mates: [
        { id: "nine", look: "woman", top: "#00897B", name: "The family with nine suitcases", lines: ["Nine suitcases. Two are just kugels. One is a smaller suitcase full of SUITCASES.", "My husband packed the cholent pot. It's a carry-on now. It's always a carry-on."] },
        { id: "carry", look: "man", top: "#455A64", name: "The man with the carry-on", lines: ["This is a CARRY-ON. It has wheels. It has a HANDLE. It has… a smaller suitcase strapped to it. It's a CARRY-ON.", "Last year they let me on with a bicycle. A FOLDING bicycle. Mostly folded."] },
        { id: "kid", look: "kid", top: "#FDD835", name: "The kid", lines: ["Are we in Israel yet? …Are we in Israel yet?", "I'm gonna sleep the WHOLE flight. (He will not sleep the whole flight.)"] },
        { id: "seminary", look: "woman", top: "#F48FB1", name: "A seminary girl", lines: ["It's my year in Israel!! I've packed eleven skirts and one textbook.", "My mom made me promise to call every day. I bought an Israeli SIM. For her. Mostly."] },
        { id: "zayde", look: "man", top: "#6D4C41", name: "Zayde in a fedora", lines: ["I've flown this route forty years. In my day the meal was a whole roast chicken. Each.", "You know what they don't have on planes anymore? Ashtrays. Not that I smoked. My brother smoked."] },
    ],
    lineThings: ["You count the ceiling tiles: 412. The man behind you counted 413. He's wrong.", "The line moves. You move. The suitcase in front of you doesn't.", "Someone ahead is explaining their whole family tree to the agent."],
    // security (the existing snake, now with a point)
    secNoPass: "No boarding pass, no airside — but you're welcome to stand in the line for fun. People do.",
    // passport control (JFK, outbound)
    pc: { who: "Officer Gluckstern", emoji: "🛂", color: "#37474F" },
    pcHello: ["Passport. Boarding pass. Your best smile. …Okay, your second best.", "Purpose of your trip? Visiting? Eating? Both, mostly eating?"],
    pcPhoto: ["Is that… you? In the photo? You look like you just saw a ghost eat a kugel.", "Your passport photo looks like a hostage video. Everybody's does. Go on."],
    pcStamp: "Stamped. Enjoy Israel. Bring me back halva.",
    pcWanted: "One moment… the computer's making a noise. You have {what} on file. {fee} coins to settle it here — or you're not leaving the country today.",
    pcPaid: "Settled. The computer is happy. I'm happy. Fly safe.",
    pcTurned: "Then I can't let you through. The flight isn't an escape route, motek — back through the exit lane.",
    pcBroke: "You don't have it. Back through the exit lane, settle up, come back. (The plane won't wait. Planes are like that.)",
    // the gate
    gate: { who: "Gate agent", emoji: "🎫", color: "#283593" },
    gateCall: "Now boarding {no} — group {g}!",
    gateFirst: { security: "You need the stamp first, motek. Officer Gluckstern, right there under PASSPORT CONTROL. Then me.", checkin: "Security first. Then the stamp. Then me. I'm not going anywhere. The plane is." },
    gateNotYet: "Group {group}. We're boarding group {now}. You'll know. Everyone will know.",
    early: { wait: "🪑 I'll wait", try: "🙋 \"I have a tight connection…\"",
        ok: ["…Fine. Go. Quickly. Don't look at group two.", "A tight connection. Sure. *scans it* Go before I change my mind."],
        no: ["Everyone has a tight connection, motek. You're group {group} now. LAST. Enjoy the view.", "*doesn't look up* Group {group}. That's last. Next time, a better story."] },
    gateBoard: "Group {group}, welcome aboard! Seat {seat}. Mind the man with the cholent pot.",
    gateClosed: "The doors are closed for {no}. I'm sorry — TKA at the counter can rebook you.",
    // 🛫 the jet bridge (bridge.js): one line from the attendant at the plane's door; the B button in the tube
    fa: { who: "Flight attendant", emoji: "🛫", color: "#1A237E" },
    bridgeHi: "Welcome aboard! {seat}? On your left, sweetie. Hold the kugel upright.",
    bridgeBye: "Bye-bye! Thanks for flying TKA. Mind the step — and the kugel.",
    bridgeBack: "The plane's THAT way. The gate agent already said goodbye. Emotionally, she's moved on.",
    bridgeUp: "The terminal's at the top. Everyone walks. Nobody knows why it's uphill both ways.",
    lounge: { who: "The Kugel Lounge", emoji: "🛋️", color: "#6D4C41" },
    loungeIn: ["Business class: the Kugel Lounge. Free rugelach, free seltzer, free judgement from the man in the good chair.", "The lounge smells like warm rugelach and someone's expensive cologne."],
    loungeNo: "Business passengers only. You can look at the rugelach through the glass. Sadly.",
    // the cabin
    cabinIn: "Seat {seat}. The overhead bin is full of someone's bag of bagels. You sit. You buckle. You're going to Israel.",
    cabinHome: "Seat {seat}. The overhead bin is full of everybody's halva. You sit. You buckle. You're going home.",
    takeoff: "Flight attendants, prepare for takeoff… The whole plane claps. Nobody knows why. Everyone claps.",
    sleepLabel: "😴 Sleep till we land",
    sleepCard: "✈️ zzz… somewhere over the Atlantic…",
    windowLines: ["Clouds. Then more clouds. Then a cloud shaped like Bubbe.", "The wing is still there. Good. You check again. Still there.", "Somewhere down there is the whole ocean. Up here is a man clipping his nails."],
    meal: "Your meal: KOSHER — double-wrapped, triple-sealed, a hechsher on the hechsher. Inside: chicken. Probably.",
    mealLulu: ["It took four minutes to unwrap. Worth it. Mostly.", "The rugelach is the best thing on the plane. Including the pilot."],
    mapLines: ["The little plane on the map has moved one pixel. Progress!", "I looked away for an hour. I looked back. The little plane is waiting for ME."],
    neighbour: ["Your neighbor shows you 240 photos of his grandson. Every one is the same photo.", "Your neighbor asks if you know his cousin in Lakewood. You do. Of course you do."],
    landingTLV: "Ladies and gentlemen, welcome to Ben Gurion! The local time is {time}. Please remain seated until… everyone is standing. Okay.",
    landingJFK: "Welcome to New York, where the local time is {time} and the line for a taxi is already forty minutes.",
    // Ben Gurion
    bg: { who: "Passport control", emoji: "🛂", color: "#0D47A1" },
    bgHello: ["Passport. Purpose? Visit? Good. Next!", "Shalom. Tourist? How long? Okay. Bye. Next!"],
    bgStamp: "Stamp. Welcome to Israel. NEXT!",
    bgHall: ["A whole crowd waiting with balloons — for someone else. You wave anyway. Three people wave back.", "Signs everywhere: WELCOME HOME SHIRA · BRUCHIM HABA'IM · MAZEL TOV ON THE ALIYAH, YOSSI!"],
    bgKerb: { who: "The sherut driver", emoji: "🚐", color: "#F9A825" },
    bgKerbNone: ["Jerusalem? Yalla — next week. The road's being built. Very nice road. Come back.", "Tel Aviv? Jerusalem? Everywhere's 'coming soon', motek. For now — the airport is beautiful, no?"],
    bgKerbGo: "{name}? Yalla, get in — I know a shortcut. (There is no shortcut.)",
    bgDesk: "TKA back to New York — which one? Your return is already paid.",
    bgSec: { who: "Security", emoji: "🛂", color: "#37474F" },
    bgSecQ: ["Did anyone give you anything to carry? …A kugel? We'll allow it.", "Did you pack your own bag? You have no bag. Even better. Go."],
    imaPickup: { who: "Ima", emoji: "👩", color: "#AD1457" },
    imaLines: ["MAMELE! You're home! You're thin! Did they feed you? They didn't feed you. Come, the car's outside.", "There she is! My world traveler! Your Bubbe called eleven times. Come, come, the minivan's double-parked."],
    imaSign: "WELCOME HOME MAMELE",
    deported: "The authorities would like you to enjoy the rest of your trip… at home. You're on the next flight. Your return ticket? Used up.",
    jetlag: "🥱 Jet lag — everything is a little slow for a few minutes.",
    texts: { // Ima abroad (the time difference)
        first: "Mamele it's {time} here are you there yet?? Did you eat?? Text me when you land!! 💕",
        night: "It's 2am here, I'm not sleeping, don't worry about me. Are you wearing a sweater?",
    },
    contactAbroad: "📍 You're in Israel — {name} picks up, but can't do anything from over there.",
    friendAway: "✈️ in Israel",
    friendJoin: "{name} is overseas — fly there (📍 JFK pinned on your Map)",
    friendJoinThere: "{name} is back in America — you can't teleport across the ocean. Fly home first.",
    partyLeft: "👯 Your group stayed on the other side of the ocean — friends here can join you.",
};
/** Ben Gurion's signs (drawn: Hebrew right-to-left — the canvas does it — and English). */
export const SIGNS = {
    hall: ["ברוכים הבאים", "WELCOME TO ISRAEL"],
    passport: ["ביקורת גבולות", "PASSPORT CONTROL"],
    exit: ["יציאה · מוניות · שירות", "EXIT · TAXIS · SHERUT"],
    tka: ["TKA", "TRANS KUGEL AIRLINES"],
    greeters: ["WELCOME HOME SHIRA", "BRUCHIM HABA'IM", "MAZEL TOV YOSSI!", "SAVTA ♥ YOU"],
    board: ["ARRIVALS · הגעות", "TKA 001   NEW YORK JFK   LANDED", "TKA 003   NEW YORK JFK   ON TIME", "TKA 007   NEW YORK JFK   DELAYED (KUGEL)"],
};
/** ✈️ TKA's island in Terminal 4½ (room coords, the hall's landside: inside the walkers' loop). */
export const ISLAND = { x: -18.6, z: 1.55, w: 3.0, line: { x0: -16.6, dx: 0.78, z: 2.55 } };
/** Outbound passport control (airside, beside gate 18, in front of the window). */
export const BOOTH = { x: 23.4, z: -4.4, line: { x0: 22.4, dx: -0.8, z: -3.05 } };
/** 🛫 Gate 18 as a real gate (ci/jfk2; the hall's room coords, landside x < 12 < airside): the jet-bridge DOOR in the end wall
 *  by the podium, the rope lane from the podium to it, a hanging sign at each decision point (landside → security, airside →
 *  passport control + the gate), the TKA departures board, the "18" lantern over the podium (seen over the crowd). */
export const GATEWAY = {
    podium: { x: 26.4, z: -3.2 },                 // (the hall's gate desk: airport's model)
    door: { x: 27.9, z: -5.4, w: 1.4, h: 2.5 },
    lane: { x0: 25.35, x1: 27.4, z0: -4.75, z1: -6.05 },
    scan: { x: 25.0, z: -3.55 },                  // her ✋ at the podium: its near end, facing the agent (not wedged against the seats)
    walk: [[24.95, -5.4], [27.25, -5.4]],          // the podium → into the lane → the door
    signs: [{ x: -3.0, z: 0.8, to: "security", back: ["Check-in", "Exit · Taxis · Parking"] }, { x: 15.6, z: -3.3, to: "gate", back: ["Exit lane", "Baggage · Arrivals"] }],
    board: { x: 17.7, z: -5.15, ry: -1.25 },     // on a stand between the deli + the water bar, turned to the security exit
    lantern: { x: 26.4, y: 4.25, z: -3.2 },
    hang: 3.55,                                   // the hanging signs' middle (m): over every head, under the camera's top edge
};
/** 🛫 The jet bridge (bridge.js): a tube along −z — flat for `flat` m, then down `slope` per m for `len` m, the accordion,
 *  the plane's door. A few passengers ahead shuffle on (walk, pause, walk): never more than ~20 s. */
export const BRIDGE = { flat: 2.6, len: 13.4, slope: 0.045, acc: 1.9, half: 0.82, high: 2.3, ahead: 3, pace: 1.0, every: [2.4, 3.6], pause: 0.8 };
/** The Kugel Lounge's door (business): airside, by the exit lane. */
export const LOUNGE = { x: 15.4, z: 5.6 };
/** 📦 THE ONLY LUGGAGE: a courier favour ("can you take something to my cousin?"). Asked by text right after she buys a
 *  ticket (one a ticket, rotating through ASKS), declared at TKA's check-in, asked about at Ben Gurion's passport control,
 *  handed over at the greeters' rail. The thank-you is a boost (ctx.perks) + a line — never coins. */
export const COURIER = {
    thanks: "fed",               // the boost the hug comes with (features/perks)
    ASKS: [
        { id: "kugel", from: "IMA", emoji: "👩", to: "Cousin Shoshi", sign: "SHOSHI ♥ LULU", what: "a frozen potato kugel, double-wrapped",
          ask: "Mamele, since you're going — take a kugel to Cousin Shoshi? She'll be at arrivals. It's frozen. Hold it upright.",
          customs: "It's a kugel. Potato. Frozen. My mother made it. She'd like the dish back.",
          thanks: "A KUGEL! From your mother! Come here — you're too thin, eat something, take a rugelach for the sherut." },
        { id: "drawings", from: "FAYGE", emoji: "👩‍🍼", to: "Aunt Pnina", sign: "PNINA ♥ LULU", what: "Chani's drawings + a jar of Ima's chrein",
          ask: "Since you're flying — take Chani's drawings to Aunt Pnina? And a jar of Ima's chrein. Don't open the chrein. Seriously.",
          customs: "Drawings by a two-year-old and a jar of horseradish. The horseradish is the dangerous one.",
          thanks: "Chani drew me? Is this a horse or a challah? …It's both. I love it. Here, a sandwich for the road." },
        { id: "sweater", from: "MRS. GELBFISH", emoji: "👵", to: "her grandson Moishy", sign: "MOISHY (YES, THAT ONE)", what: "a hand-knitted wool sweater",
          ask: "You're going to Israel? Take my Moishy his sweater. I know it's hot there. He'll wear it. Tell him I said.",
          customs: "A wool sweater. For a man. In Israel. In this weather. His bubby insists.",
          thanks: "Bubby's sweater… it's 34 degrees. I'm putting it on right now. Tell her. Here — falafel, I insist." },
    ],
    declare: "📦 A box for {to}, from {from}",
    nothing: "‹ Nothing, just me",
    checkinQ: "Did anyone give you anything to carry?",
    checkin: "A box for {to}? …Fine. It flies with you, under the seat. Hold it upright.",
    customsQ: "And the box? What's in the box?",
    handLabel: "📦 Give {to} the box",
    toast: "📦 Delivered to {to}!",
};

/** 🧳 Slots for other features at the trip's own moments (features/purpose: the suitcase goes on the belt). Each entry is
 *  awaited in turn after the desk's own words: checkin(rt, { dir: "out" | "back", agent, cls, sp }) — sp = the agent's voice. */
export const TRIP_HOOKS = { checkin: [], customs: [] };   // customs: Ben Gurion's passport control, after the stamp questions (🧳 features/trade)
export async function runTripHooks(name, rt, info) {
    for (const h of TRIP_HOOKS[name] || []) { if (!rt || rt.disposed) return; try { await h(rt, info); } catch (e) { console.error("[abroad] hook " + name, e); } }
}
