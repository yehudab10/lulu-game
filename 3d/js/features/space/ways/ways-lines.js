// features/space/ways/ways-lines.js: 🗣️ what everybody at SCHLEP-X says to her about a seat (3d/docs/words.md: short, spoken, warm; nobody says a number of points, a person says why not yet).

export const UI = { stop: "Stop" };
/** Who else is about: the other trainee, the man at the fence, the mayor's nephew. */
export const MORE = {
    yitta: { name: "Yitta Zeiger", emoji: "📋", job: "the other trainee. She has a binder. The binder has a binder", key: "npcWoman", colors: { Top: "#7A5BA6", Bottom: "#2F3550", Hair: "#8A4B2A" } },
    getsh: { name: "Getsh", emoji: "🧺", job: "a blanket by the fence. Everything on it has been somewhere", key: "npcMan", colors: { Top: "#8C7A4F", Bottom: "#4A4238", Hair: "#5A5148" } },
    moish: { name: "Moish", emoji: "👨‍🚀", job: "crew. He stretches", key: "npcMan", colors: { Top: "#F6F2E8", Bottom: "#F6F2E8", Hair: "#3B2A20" } }, berel: { name: "Berel", emoji: "👨‍🚀", job: "crew. He stretches after Moish", key: "npcMan", colors: { Top: "#F6F2E8", Bottom: "#F6F2E8", Hair: "#B5562E" } },
    shaya: { name: "Shaya", emoji: "🕶️", job: "the mayor's nephew. He was promised", key: "npcMan", colors: { Top: "#E8E3D6", Bottom: "#37506B", Hair: "#2C211B" } },
};

// ── the job ──
export const JOB = {
    row: "Ask about a job", rowHeld: r => `My shift (${r})`,
    greet: "You want to work? Can you hold a broom? Everybody says yes. Then I give them a broom.",
    hired: "Good. That's yours, the short one. We sweep under a rocket. If there's a crumb, it doesn't go up. That's not me, that's science.",
    clockIn: "Broom's by the door. The floor's where it always is.", clockOut: "That's a floor. Go home, wash your hands.",
    promoted: r => ({ 2: "Ground crew! Faivish carries the hose, you carry Faivish.", 3: "A trainee. Coach Springer has a chair for you. Don't eat first.", 4: "You're crew. There's a seat with your name on it. It's on tape. The tape is very good tape.", 5: "Captain. You get the seat by the window. Everybody has the seat by the window. Yours is first." })[r] || "",
    fired: "Leave the broom. The broom did nothing wrong.", welcome: t => `${t}. Good, you came. It's dusty.`, early: "You're going? All right. The dust will wait. Dust is patient.",
    quitAsk: "You want to stop? For good, or for lunch?", quitYes: "Yes, for good", quitSaid: "So we'll miss you. The broom stays by the door. Come back, you'll be sweeping by Tuesday.",
    back: "Look who's back. Same broom. Nobody else wanted it.", next: ["And another.", "What else is there. This.", "Good. Come."],
    notYet: { rest: "Not today. Nothing goes up today, and nobody sweeps.", chase: "There's a policeman behind you, sweetheart. Go be somewhere else.", busy: "You've got another job in your hands. Finish it, then come.", suspended: "The office says a few days. I don't say. The office says.", fired: "I gave you a broom once. Let me forget a little. Come next week.", max: "You have so many jobs. When do you sleep? Let one go, then come to me." },
};
/** Why not yet, said by whoever would take her next. */
export const NOTYET = {
    floors: n => (n > 2 ? "First floors. Then hoses. That's how everybody starts, even me, and I don't do hoses." : n > 1 ? "Another floor or two like that and I tell Faivish about you." : "One more good floor. I already told Faivish to look up when you walk by."),
    ground: n => (n > 1 ? "Coach Springer asked who you are. I said, wait, let me see her with a hose." : "One more good day out here and I walk you over to the yard myself."),
    ex: (n, w) => `You're missing ${w}. Then I sign. I like signing.`, flights: n => (n > 1 ? "Fly a little more. A captain is somebody who isn't excited." : "One more nice one and I'm changing the tape on your seat."), top: "What do you want? You're the captain. Go look out of the window.",
};
export const EXN = { spin: "the chair", soup: "the soup", wall: "the wall", suit: "the suit" };




/** Each piece of work: its name on the phone, the line while she walks there, and for a flight what Mrs. Tzenner says after. */
export const WORK = {
    sweep: { e: "🧹", n: "The floor", go: "Sweep the floor by the hangar" }, pane: { e: "🪟", n: "The big window", go: "Wash the big window" }, cow: { e: "🐄", n: "The cow", go: "Walk the cow off the cable" }, hoses: { e: "🧵", n: "Three hoses", go: "Go to the hoses" }, check: { e: "📋", n: "The checklist", go: "Go to the table" }, count: { e: "🔢", n: "The count", go: "Go to the numbers" },
    spin: { e: "🌀", n: "The chair", go: "Go to the yard" }, soup: { e: "🥣", n: "Soup in the dark", go: "Go to the yard" }, wall: { e: "🔘", n: "The wall", go: "Go to the yard" }, suit: { e: "🧑‍🚀", n: "The long suit", go: "Go to the yard" },
    flight: { e: "🚀", n: "A flight", go: "Go to the tower", say: { none: ["Mr. Vayter called. From the hallway, he said, because the antenna still doesn't work. You had a nice ride. I pay for the ride.", "You went up, you came down, and the antenna is where it was. It's the short pay. The view was the rest."], well: "Mr. Vayter called. Nobody ever hears from Mr. Vayter. He said: \"The girl fixed it.\"", okay: "It works. It crackles, but it works. He likes a little crackle.", bad: "He gets one station, and it's you apologizing. Next time, both hands." } },
};
Object.assign(JOB, { notHoses: ["Not the hoses now. She's going up. You don't stand under a kettle.", "Leave the hoses, she's still warm. There's other work, there's always other work."], clockIn2: "Good, you're here. We're almost ready. We've been almost ready since Tuesday.", yardNo: "You're on brooms? Good. First floors, then hoses, then me. I'm worth it." });
export const SEATS = { up: "Go up. That's my seat", kept: "Back to the rocket. Your seat is still yours.", keptOn: "Back to the rocket.", rest: "Nothing goes up today, sweetheart. Go home, set the table, sleep. It'll still be up there." };
/** The download isn't here yet, or didn't come: somebody says so, and she can ask again. */
export const WAIT = ["One second, sweetheart, I put it down somewhere. Come back in a minute.", "They're still bringing it from the truck. Come back in a minute."];
/** What she can ask Reb Zev, and the tower with her own. */
export const RICH = { seat: "Ask about a seat", own: "Ask about a rocket of my own", mine: { up: p => `Fill it up and go · ${p} 💰`, paint: p => `Paint it again · ${p} 💰` }, rest: "Not today. Nothing goes up today and nothing gets sold. Ask me after." };
Object.assign(RICH, { bill: n => `The rocket · ${n} day${n === 1 ? "" : "s"}`, row: "The Long Schlep, yours", late: "It's Reb Zev. Two weeks nobody paid for the rocket. So it's back in our paint. It looks sad. Get even with Mr. Zeitlin and it's yours again.", even: "You're even. Faivish is up the ladder with your paint. Welcome home, both of you." });
/** What a woman whose calls are returned can ask, and what the one she stepped on hears afterwards. */
export const POWER = {
    ribbon: "Offer to cut the ribbon", photo: "Ask for a picture with the rocket", seat: "Ask about that seat", say: "Say sorry",
    ribbonNo: ["For a ribbon I need somebody they've heard of. I asked the baker. He also wasn't heard of.", "You? Sweetheart, first they have to turn around when you walk in. Then scissors."], photoNo: ["The newspaper comes for people who are in the newspaper. It's a circle. I didn't draw it.", "He's got one picture left. He's saving it for somebody."], seatNo: ["That's mine. My uncle's the mayor. Who's your uncle?", "It's got my name on it. On tape. My mother wrote it."],
    ribbonDone: "It's cut. You can't cut it more. Go sit on the bench, it's yours practically.", photoDone: "We have your picture. We have eleven. In nine you're blinking.", rest: "Not today. Today nobody cuts, nobody counts.",
    mind: { besen: ["Confetti. On MY floor. You know how small a confetti is?", "I'm still finding it. I found one in my soup."], yitta: ["I was next. It says so in the binder. You were a PICTURE.", "I practiced for eight months. You said cheese."], shaya: ["My mother made sandwiches for that seat.", "I told everybody. I told my DENTIST."] },
    made: { besen: "You came back with a broom? Give me that. No, keep it. All right. We're even.", yitta: "You brought me the window sticker? From inside? I'm putting it in the binder. Under L.", shaya: "Is that a spoon that was up there? Fine. FINE. My mother says you're a nice girl." },
    sorry: { besen: "Sweep up the confetti", yitta: "Give her a sticker from up there", shaya: "Give him a spoon from up there" }, notYet: { yitta: "Sorry is a word. Bring me something from up there.", shaya: "Sorry? Bring me something that was up. Then I'll tell the dentist I sent you." },
};
Object.assign(RICH, { couch: ["There's you, and there's one couch next to you. Who's it for? The others get mission control, it has better snacks.", "Two couches. One's yours. Who's sitting next to you? Everybody else gets a headset and a cookie."], alone: "Nobody. I like it quiet" });
UI.phone = ", on the phone";
