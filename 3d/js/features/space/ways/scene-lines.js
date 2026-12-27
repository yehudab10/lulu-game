// features/space/ways/scene-lines.js: 🗣️ what is said while she works, and by whoever stands about (ways-lines.js has the few words the game needs before she is there). Loaded with play.js.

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

export const SCREW = {
    faivish: ["You found it? You FOUND it? Eleven years there's one left over, and she finds it. Come here. No, put the broom down first."], faivish2: "I'm telling everybody you're with me now. Ground crew. You start by not dropping it.",
    ask: "Is that… is that a screw? Where did you get that?", give: "Give it to him", keep: "What screw?", later: "Nothing. Never mind", kept: "Huh. Looked like a screw. I'm seeing them everywhere now.",
    getsh: "Is that a REAL one? Off the floor? I'll give you", sold: "Authentic. Fell off a rocket. I'll write that it fell off in space.", gone: "It was on every list, that screw. Now it's on Getsh's blanket. I saw it. I bought it back. Sixty he paid? I paid ninety.",
};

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

export const FOLK = {
    hi: { springer: ["Stand straight. No, that was good. Do it again.", "You ate? Good. Too bad."], yitta: ["Shh. I'm visualizing."], shaya: ["My uncle's the mayor. I don't say it, I just mention it.", "You see that seat? That's mine. Go ahead, look."], getsh: ["Everything here has been up. The blanket, I'm not sure.", "Don't touch, buy. You touched. All right, don't buy."], besen: ["Feet. …All right, come."], faivish: ["Hold this. It's nothing. Hold it."], tzenner: ["Did you eat?"], zanvil: ["Name? You're not on the list. Nobody's on the list, it's last year's."], zev: ["I was just thinking of something. It's gone. What do you want?"] },
    none: { springer: "You want to sit in my chair? First the brooms. Go talk to Mrs. Besen, by the hangar.", yitta: "Not now. Chapter nine.", shaya: "You had your turn. I'm next. I'm always next.", getsh: "Bring me something that's been up there. I pay.", besen: "Watch the wet spot.", faivish: "Did you see a screw? No? Me neither.", tzenner: "Go eat something and come back.", zanvil: "It's open. It's always open. That's what worries me.", zev: "Beautiful day. We'll fix that." },
    does: { springer: ["clap", "nod", "look"], yitta: ["read", "nod", "fiddle"], shaya: ["look", "fiddle", "sigh"], getsh: ["place", "look", "sniff"], besen: ["sweep", "look", "sigh"], faivish: ["rummage", "look", "shrug"], tzenner: ["look", "nod"], zanvil: ["look", "shrug"], zev: ["point", "look"] },
};

// ── 💺 a seat from Reb Zev ──
export const SEATQ = {
    ask: ["You want to go up? Everybody wants to go up. How much do you want to? Don't tell me. I'll look at your face.", "A seat? I might have one. Sit. Stand. Let me show you what you'd be missing."],
    how: { touch: "He's watching your face. Hold to keep it straight", key: "He's watching your face. Hold {e} to keep it straight" }, deal: { touch: "Tap to knock on the table: it's a deal", key: "{e} to knock on the table: it's a deal" }, word: "Face",
    show: { window: ["This is the window. It's round. Outside it is everything.", "The window. You put your nose there. There's a cloth for the nose."], cushion: ["The cushion goes with the seat. My Bubbe tested it. She wouldn't get up.", "Memory foam. It remembers who sat there. It'll remember you."], spoon: ["You let go of the spoon, and it stays. In the air. By itself. Like a guest.", "A spoon. Up there it doesn't fall. I dropped one in March. It's still going."], button: ["This button does nothing. Everybody gets to press it.", "One button. It says NICE. You press it, a voice says \"nice.\" It's my voice."], earth: ["And this. That's where you live. All of it. At once.", "That blue thing? That's us. My mother's in there. She says stand up straight."] },
    look: ["Nu?", "So?", "Well?", "What's that face?"], caught: ["Aha. That was a smile. That's fifteen thousand.", "I saw teeth. The price saw teeth.", "Look at you. It just went up. I didn't do it, your cheeks did it."], burst: ["Pfffff.", "Hee."], joy: { window: "(a WINDOW!)", cushion: "(so soft!)", spoon: "(it stays UP!)", button: "(I want to press it!)", earth: "(that's EVERYBODY!)" }, calm: ["Nothing? Nobody's home?", "You're not even blinking.", "My accountant has more feelings."],
    end: { calm: "I can't read you. I'm giving it to you for less, because I'm scared of you.", some: "So. That's the price, and half of it is your own cheeks.", much: "I never saw anybody want anything like this. I should pay you. I won't." },
    poor: ["That's a handshake. The seat also wants money. Come back with both.", "You shook very nicely. Now go find the rest. The seat isn't going anywhere. That's the problem with it."], sold: ["It's yours. Go to the tower, they know. Don't let anybody else sit in it, they'll want one.", "Done. Seat by the window. They're all by the window."], have: "You've got a seat already. Go use it, it's getting cold. The tower's that way.", again: "You again! For you it's less. You know where everything is.",
};
// ── 🚀 her own ──
export const OWNQ = {
    pitch: p => `Your own? The whole rocket? It's ${p}, and then it eats every day. Like a horse, but up.`, yes: p => `It's a deal · ${p} 💰`, no: "‹ Not now", poor: ["Sweetheart, that's a rocket. Come with a truck. Full.", "You're short. It's all right. I was short once. I'm still short, I just stand on things."],
    here: ["That's the little one. What you do to it, Faivish does to the big one. He uses a ladder.", "Paint this one. The big one, we copy. We only spilled once."],
    how: { touch: "Dip in a pot, then rub the rocket", key: "Move the brush. {e} dips it in a pot" }, howNose: { touch: "Tap what stands on top", key: "◀ ▶ what stands on top, {e} to keep it" }, howName: { touch: "Tap the plate for another name", key: "◀ ▶ another name, {e} to keep it" }, done: "That's it", back: ["The back, Faivish finishes. Nobody looks at the back. The moon looks at the back.", "Good. It dries by itself."], nose: { kugel: "A kugel. It'll come back done.", teapot: "A lid. So nothing gets in.", rooster: "Getzel's been looking for that.", bow: "A bow. Now it's a present." }, name: ["That's a name. I'd get in that.", "Good. It fits on the side. We measured the last one after."],
    lateSay: "It's in our paint till you're even with Mr. Zeitlin. It misses you. I can tell by the lean.",
    fuel: ["Full tank. Well, full kettle.", "It's drinking. Give it a minute, then the tower."], noFuel: "The rocket's yours. What goes in it costs extra. It drinks like a wedding. Tea, all of it.", again: "Same rocket, new paint. Faivish says hello. He says it from the ladder.",
};
// ── ✂️ 📸 🏷️ favors ──
export const RIBBON = {
    ask: ["It's a bench. It's a very good bench. There were no benches and now there's one. Come, cut, everybody's standing.", "We're opening the bench. I got three ribbons. One was too easy, they said."],
    how: { touch: "Slide the scissors to the ribbon. Let go to cut", key: "▲ ▼ the scissors, {e} to cut" }, speech: ["A bench. What is a bench? It's a chair that has friends.", "When I was young, we stood. We stood, and we liked it. We didn't like it.", "One day there'll be benches up there. Who'll sit? Us. Tired.", "I'd like to thank the wood."],
    miss: ["That was air. Very well cut, the air.", "My tie! That's a TIE.", "The ribbon's the other one."], hit: ["One!", "Two!", "And that's a bench!"], confetti: "Confetti? Who ordered CONFETTI? On my grass?", end: { well: "Open! Sit! Not everybody!", okay: "It's open. Nobody look at the ends.", bad: "It's open. It opened itself a little. It's a bench." }, plaque: ["OPENED BY", "LULU"],
};
export const PHOTO = {
    ask: ["Stand there. In front, not on top of it. I've got the camera, I've got two hands, it's one more than I need.", "They want you and the rocket in one picture. She's taller. You stand in front, she'll understand."], how: { touch: "Slide to stand in the frame. Tap to pose", key: "◀ ▶ into the frame, {e} to pose" }, count: ["Three. Two.", "Don't blink. Two.", "Say kugel. Two."], got: ["Got it. Got you AND it.", "Beautiful. You look like you own it."], half: ["I got your ear. It's a good ear.", "That's half of you. The better half."], stiff: ["You look like a passport.", "Smile? No? All right, a passport."], end: "One more. Inside, in the chair, with the straps, it looks better. Sit, don't touch anything. It's only for the picture.",
    after: ["That was me. I leaned. There's a thing there you can lean on, and I leaned.", "So the picture came out blurry. You were moving. Quickly."],
};
export const TAPE = {
    ask: ["That one? That's Shaya's. The mayor called. But you also called, and I like your voice more. The name's only tape.", "So peel. Slowly. It's a very good tape."], how: { touch: "Pull the tape, slowly", key: "Hold ▶, not too fast" }, how2: { touch: "Rub yours on", key: "Hold ▶ to rub yours on" }, rip: ["Slowly! It's holding on.", "Now it says HAYA. Who's Haya?"], shaya: ["Hey. Hey, what are you doing. What is she DOING.", "That's my handwriting! That's my mother's handwriting!", "I'm calling my uncle. He's in a meeting. He's always in a meeting."], end: { well: "Like it was always there.", okay: "It's a bit crooked. So's the rocket.", bad: "It says LU. We'll know." }, name: "SHAYA", hers: "LULU",
};
