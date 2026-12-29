// features/impound — every number + every line (tune here).
export const ID = "impound";

/** The release fee (a coin SINK, against ~500–650 coins a played day). The very first impound ever: the "first offence" price. */
export const FEE = { normal: 120, first: 60 };

export const TUNE = {
    lot: { half: 5.6 },                     // m: the lot's walkable half-size inside the fence (the model is 12 × 12)
    sneak: 2.2, run: 3.6,                   // m/s inside (a stick, the run button)
    hotwire: 3.0,                           // s at her car (ci/impoundfix: long enough that WHEN matters)
    // (ci/impoundfix — "the guard sees me right away": the old cones (7.5 m × 70°, the camera 9 m) covered most of a 12 × 12
    //  lot, and "extra awake" (9.5 m × 95°, sweeping) almost all of it; drawn UNDER the asphalt, so she couldn't see them)
    guard: { r: 5.5, deg: 60, walk: 1.0, awakeR: 6.5, awakeDeg: 75,
        aisle: 0.3, left: -4.2, right: 3.4,     // his beat: the aisle in front of the cars (f), from the left end to the booth
        lookL: 2.6, lookR: 1.6, snack: 5.5 },   // s: a look toward the front at the left end, at the right end, his sandwich at the booth
    cam: { r: 7, deg: 34, sweep: 0.45, arc: 1.0 },
    fanY: 0.11,                             // m: the light on the ground (above the asphalt — it's 0.06 thick)
    hide: { car: 1.05, crouchR: 2.3, crouchSee: 0.75 },   // a parked car blocks the light (its circles' r); hugging one (≤ crouchR, not running) she crouches → seen only at × crouchSee range
    booth: { f: 3.6, u: 4.55 },             // Bruno's booth: inside, by the front-right corner
    meterY: 2.25,                           // m: the "?" meter over her head
    // ── more ways out (ci/impoundfix batch 2 — the owner: "what are all the ways to get the car once inside?") ──
    tries: 3,                               // break-ins a REAL day with Bruno at his usual — past them he's WIDE awake (no wall: ci/limits)
    sandwich: { reach: 1.3, search: 12 },   // 🥪 move Bruno's sandwich off the sill → his next break he goes LOOKING (s), light on the right side
    fuse: { f: 5.25, u: -2.6, reach: 1.15, off: 20, cool: 20 },   // ⚡ the camera's fuse box (inside the front fence, left of the gate): off for `off` s, then it reboots
    keys: { reach: 1.25, far: 0.5 },        // 🔑 the keys on the booth's hook: only when Bruno's on the far (left) half (his u < far)
    drive: { dur: 4.2 },                    // s: she drives her car out through the gate, which slides open
    // 💬 a friend (or anyone) keeps Bruno talking at the fence by his booth (ci/impoundfix (e))
    chat: { r: 2.6, dur: 15, others: 45, lotNear: 40, bustWin: 60, spotF: 1.0 },   // reach · s he's busy · another player within m (else no spot) · build the lot within m of it · a chase within s of a chat shares it (friends) · the spot: m outside the fence
    seeFill: 1.0, seeDrain: 0.9,            // the "?" meter: s of being seen to fill (× the inverse), drain per s
    lookLife: 25,                           // s a guard's ⚠️ look stays live (a second spot = the chase)
    // 🔩 the loose panel (ci/impoundfix — the owner: "there was no visual opening… I had to just walk close to it")
    panel: { u: -4.3, w: 1.4, h: 1.75, bend: 0.32, sway: 0.07, swayHz: 1.6, reach: 3.0, creakR: 9, creakEvery: 3.2 },
    squeeze: 1.0,                           // s to lift the panel and squeeze under (in or out) — an animation, not a teleport
    grace: 2.5,                             // s after squeezing in when nothing can see her (she gets her bearings)
    view: { back: 5.5, up: 9.5, ease: 3 },        // the camera inside: high over the front fence, the whole lot in view
};

export const CHARGE = {
    key: "GRAND THEFT AUTO (HER OWN CAR)", name: "GRAND THEFT AUTO (HER OWN CAR)", weight: 2, nudge: "help",
    cop: ["You broke into the impound lot. To steal a car. YOUR car.", "Ma'am, the car is evidence. Of you. Being you."],
    lulu: ["It's MY CAR! Look — it's PINK!", "You can't steal what's already yours! …can you?"],
    defense: "your honor, my client is charged with stealing a car from its rightful owner — namely, herself. The prosecution will have to explain how she is both the thief AND the victim. I'll wait.",
    court: [
        { who: "PROSECUTOR", p: "prosecutor", text: "The defendant broke into a police impound lot at night and hotwired a pink convertible." },
        { who: "PROSECUTOR", p: "prosecutor", text: "…the registered owner of which is… *flips page* …the defendant. *flips back* Hm." },
        { who: "JUDGE", p: "judge", text: "Is the victim in the courtroom? *looks at her* …Does the victim wish to press charges against herself?" },
    ],
};

/** The helper's charge (a friend who kept Bruno talking, when Bruno then chased her partner) — law's court lines. */
export const AID = {
    key: "AIDING AND ABETTING (A SANDWICH CONVERSATION)", name: "AIDING AND ABETTING (A SANDWICH CONVERSATION)", weight: 1, nudge: "help",
    cop: ["You kept the night guard talking about his SANDWICH while your friend broke in.", "A diversion. With deli meats."],
    lulu: ["I was asking about his MOTHER'S HIP. That's just manners!", "Is it a crime to be interested in rye bread?"],
    defense: "your honor, my client asked a lonely man about his sandwich. If kindness is a crime, lock us all up.",
    court: [
        { who: "PROSECUTOR", p: "prosecutor", text: "The defendant engaged the night guard in a fifteen-minute conversation about corned beef." },
        { who: "JUDGE", p: "judge", text: "…was it good corned beef?" },
    ],
};

export const L = {
    // the chip on the objective line (the lowest priority)
    chip: "🚗 The police have your car", chipSub: "Get it back: City Hall or {where} · {fee} 💰",
    panelHint: "…or there's a loose panel in the fence",
    chipReady: "🚗 Release slip ✓", chipReadySub: "go to the impound gate",
    // the gate
    gateLabel: "🚗 YOUR CAR (IMPOUNDED)", gateReady: "🧾 SHOW THE SLIP — get your car",
    gateWho: "THE IMPOUND WINDOW", gateEmoji: "🪟",
    gateAsk: "Name? …{car}. Yeah, it's here. {fee} coins and you can have it back. Or pay at City Hall, same price, longer line.",
    gatePay: "💰 Pay {fee}, get my car back", gateCityHall: "🏛️ I'll go to City Hall", gateLeave: "👋 Not now",
    broke: "You need {fee} coins and you have {have}. Don't worry — it'll be back at your house by tomorrow. We're not monsters. We're a tow yard.",
    paid: "Stamped, signed, copied in triplicate. Here's your car. Try not to see us again.",
    rolled: "*the gate rattles open — your car rolls out to the curb*",
    // City Hall's Permits window
    winOpt: "🚗 Get my car back — {fee} (three copies)", winAsk: "You want your car back. Form VR-7, three copies. {fee} coins. Sign here, here, and… here.",
    winYes: "✍️ Sign ×3 — pay {fee}", winNo: "✖ Not now",
    winDone: "*STAMP* *STAMP* *STAMP*. Take this to the impound gate. Don't lose it, we don't have a form for that.",
    // 📞 Contacts › City Hall
    phoneRow: "Get my car back from the impound", phoneSub: "{fee} coins · tap twice", phoneArm: "Tap again to pay {fee}", phoneDone: "🧾 Release slip ready — show it at the impound gate",
    // the break-in
    panel: "🔩 THE LOOSE FENCE PANEL — sneak in", panelShort: "SNEAK", panelAwake: "🔦 Bruno's EXTRA awake today…",
    in: ["(okay. quiet. QUIET.)", "(it's not stealing if it's yours. Right?)"],
    car: "🔧 HOTWIRE YOUR OWN CAR", wiring: ["(red to… red? Why are they ALL red?)", "(it's my car, why don't I have a KEY?)"],
    guardName: "BRUNO (NIGHT GUARD)",
    guardIdle: ["*munches a sandwich*", "*humming*", "Quiet night. Love a quiet night."],
    look: ["HEY! …huh. Must've been a raccoon.", "Who's there?! …I've got a flashlight and I'm not afraid to point it!"],
    caught: "HEY! THAT'S A POLICE IMPOUND! …and that's YOUR car, isn't it. STOP!",
    clean: "🚗 Got her car back — no fee, no witnesses",
    // batch 2: the new ways (a secret — the What's new note only hints)
    zipTied: "(Bruno's onto me now. Wide awake. This is a bad idea… but it's MY car.)",
    sandwichTake: "🥪 Hide Bruno's sandwich", sandwichHid: ["(sorry, Bruno. It's for a good cause.)", "(rye. Corned beef. Respect.)"],
    sandwichWhere: ["Where's my SANDWICH?!", "Who took my corned beef?! Show yourself!", "My sandwich… it had PICKLES…"],
    sandwichFound: ["THERE you are. Come to papa.", "Found it. Nobody saw that."],
    fuseFlip: "⚡ Flip the camera's fuse", fuseOff: ["(*click* …nighty-night, camera.)", "(*click* — and darkness.)"],
    fuseBack: "*bzzt* …CAMERA REBOOTING…", fuseWait: "⚡ the fuse is warm — give it a minute",
    keysGrab: "🔑 Grab the keys off the hook", keysGot: ["(keys! Bruno, you sweet, trusting man.)", "(jingle… shh. SHH.)"], keysFar: "🔑 the keys — when Bruno's at the far end",
    driveOut: "🔑 DRIVE OUT — the gate opens", drove: ["Bye, Bruno! Enjoy your sandwich!", "Thanks for keeping her warm!"],
    chatSpot: "💬 Chat up Bruno through the fence", chatShort: "CHAT",
    chatLulu: ["Hiii Bruno! How's the sandwich? Is that RYE?", "Bruno! Long time! How's your mother's hip?", "Excuse me, sir, I'm doing a survey about night guards…"],
    chatBruno: ["Oh, you want to hear about my sandwich? Pull up a chair…", "My mother? Don't get me STARTED.", "A survey? Nobody ever asks the night guard anything!"],
    chatBusy: "(Bruno's still talking. And talking.)",
    bustStranger: "And YOU — …eh. You just asked about my sandwich. Go home.",
    aid: "AIDING AND ABETTING (A SANDWICH CONVERSATION)",
    out: ["Come to mama.", "Nobody saw that. Right? RIGHT?"],
};

// ── 🚛 Tuvia brings it to her (ci/towhome; the owner 2026-11-29: "is there an animation of the car coming by tow truck to
//    the player so they can see it happen and hop in? … every single aspect is multiplayer viewable") ──
export const TOW = {
    eta: 14,                // s from paying (or the moment she's back on foot in the world) to the truck turning into her street
    dur: 16,                // s of the repairs record: the truck drives in, parks, Tuvia walks over, the car goes down / up
    dbl: 2.75,              // m: double-parked, the truck stands this far over from the kerb (no long gap near her)
    gap: 6.3,               // m from the truck's middle back to the car's middle on the ground
    hook: { z: -6.05, y: 0.42, pitch: -0.2 },     // the car on the hook, in the truck's frame (its front lifted)
    lost: 160,              // m: a delivery still driving in, she's this far from its spot → it comes to where she is now
    near: 260,              // m: a tow of a car of hers drawn this close (features/cars' far) is SEEN — Tuvia comes and hooks it
    kerb: [4, 30],          // m: the kerb spot a delivery looks for near her in town (min, max; widened when none)
    color: "#F9A825",       // Tuvia's yellow
};

export const TL = {
    // one line, the same everywhere: the Map, the objective line, the lot, City Hall, 📞 (only {fee} / {where} / {car} change)
    where: "{car} is at {where}. Pay {fee} and Tuvia brings it to you.",
    whereShort: "at {where} · {fee} 💰 and Tuvia brings it",
    coming: "🚛 Tuvia's bringing your {car}", comingSub: "stay on foot — he'll find you",
    comingDrive: "get out anywhere — he'll find you",
    comingRow: "on Tuvia's truck — coming to you",
    // the moment she pays (City Hall's window / 📞): one plain choice, "bring it" first
    bring: "🚛 Bring it to me", collect: "🚧 I'll get it from the lot",
    phoneBring: "Tap again to pay {fee} — Tuvia brings it to you", phoneCollect: "or pay and collect it at the lot",
    mapBring: "🚛 Bring it to me — {fee} 💰", mapArm: "Tap again — {fee} 💰, Tuvia brings it", mapPing: "📍 The lot",
    paidBring: "Paid. Tuvia's on his way with your {car}. 🚛",
    // Tuvia's lines (bubbles over him — never a pop-up)
    bringLines: {
        arrive: ["Tuvia's Towing — special delivery!", "Somebody order a car? Pink, slightly used?", "Door-to-door service. Don't tell the police, they think I'm a tow truck."],
        work: ["Easy… easy… this is the gentle part.", "Down she goes. Like a baby. A heavy pink baby.", "Not a scratch. Well. Not a NEW scratch."],
        done: ["There she is. Park it somewhere legal, eh?", "All yours. Try not to see me again.", "Delivered. Five stars, tell your friends."],
    },
    awayLines: {
        arrive: ["Tuvia's Towing! …oh. It's YOUR car. Awkward.", "Three days, the neighbors called. Rules are rules.", "Don't look at me like that, I just drive the truck."],
        work: ["Hook… chain… lift…", "If it helps, it's a very nice car.", "It's going to a good home. The impound."],
        done: ["See you at the lot! Or call me, I deliver.", "Bye-bye, pink car."],
    },
};
