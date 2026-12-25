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

// ── the yard ──
export const YITTA = {
    hello: "Yitta Zeiger. I've been preparing since second grade. This is the binder. That's the binder for the binder.", spin: "It's all in the ears. Chapter four. I don't get dizzy, I get INFORMED.", soup: "You hold it from the middle. I wrote to the spoon company.", wall: "I have flash cards of that wall. Mine has thirty-nine. …It has thirty-nine?", suit: "I did it in eleven seconds. I'm still in it. That's the second one.",
    up: "You're going? You're… no, good. Good! I'm happy. I'll be here. With my binder.", nice: "Can I ask you something? When you look down. Is it… how far down is it? No reason.", won: "They gave me the seat on Tuesday. I looked up the ladder. I said, give it to her, I have a thing. I don't have a thing.",
};
export const SPIN = {
    ask: "Sit. It goes round. I want you in the green, not in the OY. Then you'll read me a card, one word. That's all space is: spinning, and then somebody wants something.", word: "SPIN", how: { touch: "Hold to spin. Stay in the green", key: "Hold {e} to spin. Stay in the green" }, read: { touch: "Drag the two cards together. Hold them", key: "Push the two cards together. Hold them" }, fast: "Slower! Slower, you're making ME sick!", stop: "Stop! Now read.", guess: "It says… two things.",
    well: ["She read it! The last one read me the chair."], okay: ["You're a little green. Green is fine. It goes with the uniform."], bad: ["That was my name tag, sweetheart. Sit down. No, that's me."],
};
export const SOUP = {
    ask: "Up there the lamp goes out and you still have to eat. So: a cloth, a spoon, and I kick the table. It's not personal.", word: "STEADY", how: { touch: "Tilt the spoon back: drag left or right", key: "Keep the spoon level: ← →" }, yum: ["Mm!", "Got it.", "Needs salt."], nose: ["That's my nose.", "My ear had some."], tie: "She's wearing it. Is there any left in the bowl?",
    well: ["In the mouth, four times, in the dark. My husband can't do that with the lights on."], okay: ["Some went in. Some went out. That's a meal."], bad: ["The soup is fine. You are now the soup."],
};
export const WALL = {
    ask: "Forty buttons. One of them matters. I'll tell you what it isn't. Don't touch the others, they all do something, we just don't know why.", word: "PRESS", how: { touch: "Tap the one that matters. Listen first", key: "Pick the one that matters, {e} to press. Listen first" },
    color: (a, b) => `It isn't ${a}, and it isn't ${b}.`, shape: (a, b) => `Not ${a === "long" ? "a long one" : "a " + a + " one"}. Not ${b === "long" ? "a long one" : "a " + b + " one"}.`, big: "It's a big one. Big for a button.", small: "It's a small one. The important ones are always small.", last: c => `All right. ${c[0].toUpperCase() + c.slice(1)}. I'm not saying more. I said it.`,
    silly: ["That's the confetti. We don't know who it's for.", "That's the hat. Everybody finds the hat.", "That one does all the others. For no reason.", "Umbrella. In space. Ask Faivish.", "That's a horn. You don't honk at space, it doesn't move.", "That calls my mother. HI, MA. NO. NOTHING."],
    well: ["That's the one! What does it do? It turns the lamp on. You see? Lamp."], okay: ["You got there. You went by way of everywhere, but you got there."], bad: ["You pressed the wall. The whole wall."],
};
export const SUIT = {
    ask: "The suit's long, the closet's small. When it leans, you pull the other way. Go. If you hear a rip, that's the closet.", word: "PULL", how: { touch: "It leans? Swipe the other way", key: "It leans? Push the other way: ← →" }, stuck: ["That's the sleeve! That's a LEG!", "Wrong way. Breathe out.", "Is that your head? Whose head is it?"], foot: "I see a foot! I don't know whose!", her: "How do I look? How do I sit?",
    well: ["Look at her. Like she was poured. Turn around. Don't fall."], okay: ["It's on. The front is in the front. That's most of it."], bad: ["It's inside out. How did YOU get inside out?"],
};

/** Each piece of work: its name on the phone, the line while she walks there, and for a flight what Mrs. Tzenner says after. */
export const WORK = {
    sweep: { e: "🧹", n: "The floor", go: "Sweep the floor by the hangar" }, pane: { e: "🪟", n: "The big window", go: "Wash the big window" }, cow: { e: "🐄", n: "The cow", go: "Walk the cow off the cable" }, hoses: { e: "🧵", n: "Three hoses", go: "Go to the hoses" }, check: { e: "📋", n: "The checklist", go: "Go to the table" }, count: { e: "🔢", n: "The count", go: "Go to the numbers" },
    spin: { e: "🌀", n: "The chair", go: "Go to the yard" }, soup: { e: "🥣", n: "Soup in the dark", go: "Go to the yard" }, wall: { e: "🔘", n: "The wall", go: "Go to the yard" }, suit: { e: "🧑‍🚀", n: "The long suit", go: "Go to the yard" },
    flight: { e: "🚀", n: "A flight", go: "Go to the tower", say: { well: "Mr. Vayter called. Nobody ever hears from Mr. Vayter. He said: \"The girl fixed it.\"", okay: "It works. It crackles, but it works. He likes a little crackle.", bad: "He gets one station, and it's you apologizing. Next time, both hands." } },
};
Object.assign(JOB, { clockIn2: "Good, you're here. We're almost ready. We've been almost ready since Tuesday.", yardNo: "You're on brooms? Good. First floors, then hoses, then me. I'm worth it." });
/** Who's standing about: hello, nothing today, and what they do with their hands. */
export const FOLK = {
    hi: { springer: ["Stand straight. No, that was good. Do it again.", "You ate? Good. Too bad."], yitta: ["Shh. I'm visualizing."], getsh: ["Everything here has been up. The blanket, I'm not sure.", "Don't touch, buy. You touched. All right, don't buy."], besen: ["Feet. …All right, come."], faivish: ["Hold this. It's nothing. Hold it."], tzenner: ["Did you eat?"], zanvil: ["Name? You're not on the list. Nobody's on the list, it's last year's."], zev: ["I was just thinking of something. It's gone. What do you want?"] },
    none: { springer: "You want to sit in my chair? First the brooms. Go talk to Mrs. Besen, by the hangar.", yitta: "Not now. Chapter nine.", getsh: "Bring me something that's been up there. I pay.", besen: "Watch the wet spot.", faivish: "Did you see a screw? No? Me neither.", tzenner: "Go eat something and come back.", zanvil: "It's open. It's always open. That's what worries me.", zev: "Beautiful day. We'll fix that." },
    does: { springer: ["clap", "nod", "look"], yitta: ["read", "nod", "fiddle"], getsh: ["place", "look", "sniff"], besen: ["sweep", "look", "sigh"], faivish: ["rummage", "look", "shrug"], tzenner: ["look", "nod"], zanvil: ["look", "shrug"], zev: ["point", "look"] },
};
export const SEATS = { up: "Go up. That's my seat", rest: "Nothing goes up today, sweetheart. Go home, set the table, sleep. It'll still be up there." };
