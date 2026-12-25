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

export const SWEEP = {
    ask: "Under the tail. Shavings, shells, whatever Faivish drops. Into the pan. Not under the mat. I know about the mat.",
    how: { touch: "Drag the broom. Push it all into the pan", key: "Push it all into the pan" }, more: "Good, good. That corner too.", shells: "Sunflower. It's a good source of… something.", shellsB: "FAIVISH.", find: "What's this? It's a screw.",
    screwHow: { touch: "Tap the screw", key: "{e} Pick up the screw" }, done: "DONE",
    well: ["You could eat off this. Don't. But you could.", "Look at that. I can see my shoes looking at me."], okay: ["It's a floor. I've seen better floors, I've seen worse.", "Nice. Almost. There's a shell by the leg, I see it, it sees me."], bad: ["You moved it. That's not sweeping, that's introducing it to a new corner."],
};
export const PANE = {
    ask: "This is the window. The big one. Wipe it from outside. Somebody's going to look out of this like you wouldn't believe.",
    how: { touch: "Rub the glass", key: "Rub the glass" }, word: "DONE", hello: "Hello? Is this thing a window?", half: "There. Now I see you.", fog: "Don't breathe on it!", smile: "Is that a smiley? Very nice. Off.",
    well: ["Now that's a window. You see how you can't see it?", "Clean. One day you'll be on the other side of it, and you'll say, who cleaned this so nice."], okay: ["It's a window. From far away it's a very good window."], bad: ["Now it's dirty in a different direction."],
};
export const COW = {
    ask: "The cow is on the cable again. It's Getzel's cow. She knows what it is. Walk her off, slowly. She doesn't do fast.",
    how: { touch: "Hold the carrot out and back away, slowly. She stops? You stop", key: "Hold ↓ to back away, slowly. She stops? You stop" }, chew: "Mm. No.", lost: "She's looking at the rocket. Show her the carrot.", ate: "She got the carrot! There's another one in your pocket.", moo: "Moo.",
    well: ["Off the cable, and she thinks it was her idea. That's a gift."], okay: ["She's off. She also ate. Everybody's happy."], bad: ["Leave her. She'll move for supper."],
};
export const HOSE = {
    ask: "Three hoses. Yellow goes in yellow, round goes in round, and the cold one is cold. Turn it till the marks kiss.",
    how: { touch: "Drag the hose to its own hole", key: "Bring the hose to its own hole" }, turn: { touch: "Tap when the two marks meet", key: "{e} when the two marks meet" }, wrong: ["That's the soup.", "No. That one goes to the coffee.", "Close. It's not close."], hiss: "Psst. That's the hose talking.", click: "Click! I love that click.",
    well: ["Three clicks. I heard three clicks. I'm telling my wife."], okay: ["It holds. Don't lean on it."], bad: ["It drips. Everything I love drips."],
};
export const CHECK = {
    ask: "I read, they say check. They always say check. They said check when it was a picture of the rocket. You look, and if something isn't right, you yell.",
    how: { touch: "Something's wrong? Tap: STOP", key: "{e} STOP, when something's wrong" }, word: "STOP", check: ["Check!", "Check.", "Check, check.", "Yeah, check."], yell: "Stop!", right: ["Oy. She's right.", "Who said check? WHO said check?", "Look at that. Thank you."], fuss: ["It's fine. It's a pencil. That's how pencils look.", "That's right as it is, sweetheart. Breathe."], miss: ["…Was that supposed to be like that?"],
    items: { strap: "Straps?", radio: "Radio?", pencil: "Pencil on a string?", soup: "Soup, with a lid?", chair: "Chair, right side up?", bell: "Bell?", lamp: "Lamp?", boots: "Boots, two?", map: "Map?", window: "Window?" },
    well: ["Nothing got past you. You know what got past them? A shoe. In March."], okay: ["You caught the big ones. The little ones, we'll hear about."], bad: ["So we go up with one boot. It's happened."],
};
export const COUNT = {
    ask: "You turn the numbers, I say them. With me, not before me. And at four I stop. I always stop at four.",
    how: { touch: "Tap on every number, with her", key: "{e} on every number, with her" }, four: ["Four. …Did everybody eat?", "Four. …Wait. Did everybody eat?"], yes: ["Yes!", "Yes, Mrs. Tzenner.", "I had a yogurt."], yogurt: "A yogurt isn't eating. …All right.", go: "…four!", early: "I'm not there yet, sweetheart.", late: "I said it already.", word: "TURN",
    well: ["Like one person. With four hands."], okay: ["We got to zero. Everybody gets to zero in the end."], bad: ["You counted. I counted. We counted two different things."],
};

// ── the screw ──
export const SCREW = {
    faivish: ["You found it? You FOUND it? Eleven years there's one left over, and she finds it. Come here. No, put the broom down first."], faivish2: "I'm telling everybody you're with me now. Ground crew. You start by not dropping it.",
    ask: "Is that… is that a screw? Where did you get that?", give: "Give it to him", keep: "What screw?", later: "Nothing. Never mind", kept: "Huh. Looked like a screw. I'm seeing them everywhere now.",
    getsh: "Is that a REAL one? Off the floor? I'll give you", sold: "Authentic. Fell off a rocket. I'll write that it fell off in space.", gone: "It was on every list, that screw. Now it's on Getsh's blanket. I saw it. I bought it back. Sixty he paid? I paid ninety.",
};
