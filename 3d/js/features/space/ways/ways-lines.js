// features/space/ways/ways-lines.js: 🗣️ what everybody at SCHLEP-X says to her about a seat (3d/docs/words.md: short, spoken, warm; nobody says a number of points, a person says why not yet).

export const UI = { stop: "Stop" };
/** Who else is about: the other trainee, the man at the fence, the mayor's nephew. */
export const MORE = {
    yitta: { name: "Yitta Zeiger", emoji: "📋", job: "the other trainee. She has a binder. The binder has a binder", key: "npcWoman", colors: { Top: "#7A5BA6", Bottom: "#2F3550", Hair: "#8A4B2A" } },
    getsh: { name: "Getsh", emoji: "🧺", job: "a blanket by the fence. Everything on it has been somewhere", key: "npcMan", colors: { Top: "#8C7A4F", Bottom: "#4A4238", Hair: "#5A5148" } },
    nephew: { name: "Shaya", emoji: "🕶️", job: "the mayor's nephew. He was promised", key: "npcMan", colors: { Top: "#E8E3D6", Bottom: "#37506B", Hair: "#2C211B" } },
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
    flight: { e: "🚀", n: "A flight", go: "Go to the tower", say: { well: "Mr. Vayter called. Nobody ever hears from Mr. Vayter. He said: \"The girl fixed it.\"", okay: "It works. It crackles, but it works. He likes a little crackle.", bad: "He gets one station, and it's you apologizing. Next time, both hands." } },
};
Object.assign(JOB, { clockIn2: "Good, you're here. We're almost ready. We've been almost ready since Tuesday.", yardNo: "You're on brooms? Good. First floors, then hoses, then me. I'm worth it." });
export const SEATS = { up: "Go up. That's my seat", rest: "Nothing goes up today, sweetheart. Go home, set the table, sleep. It'll still be up there." };
/** The download isn't here yet, or didn't come: somebody says so, and she can ask again. */
export const WAIT = ["One second, sweetheart, I put it down somewhere. Come back in a minute.", "They're still bringing it from the truck. Come back in a minute."];
