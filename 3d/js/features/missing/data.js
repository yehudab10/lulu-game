// features/missing/data.js — 🔎 every word and place of WHERE IS EVERYBODY?. PURE.
// WHAT HOLDS: the town is NOSY, not grieving. Everybody who's gone was a grown-up who owed, argued or sat on committees. No poster, no face on a wall, no ribbon, no vigil, nobody
// counts days. Every theory is wrong. No crowd ever harms anybody. Nothing holy is part of it.
export const ID = "missing";
export const SWITCH = { on: true };                      // `?missing=0` off for a page
export const TUNE = { town: "midwood", day: 25, wake: 6, far: 62, line: 0.4, near: 9, sayGap: 16, hire: 90, stay: 120, back: 2, wait: 4 };      // day: minutes of play that make a day (or the calendar) · wake: minutes till the first small thing · hire / stay: coins
/** Local metres in Midwood; h: the way it faces (0 = toward the street on the north side). */
export const AT = {
    chair: { x: -52.4, z: 237.4, h: 0 }, stool: { x: -36.2, z: 237.5, h: 0 }, mail: { x: -43.2, z: 236.72, h: 0 }, kalman: { x: -47.6, z: 238.6, h: 1.1 },
    watch: { x: -24.5, z: 237.7, h: 1.3 }, watch2: { x: -25.4, z: 238.9, h: 1.3 }, zev: { x: -17.6, z: 238.2, h: 0.3 }, meet: { x: -56, z: 251.6, h: Math.PI },
    look: { x: 30.5, z: 238.2, h: 0 }, door: { x: 67, z: 237.6 },
};
/** Who stands about. */
export const WHO = {
    kalman: { name: "Kalman", emoji: "☝️", color: "#5D4037", key: "npcMan", colors: { Top: "#8D6E63", Bottom: "#3E2723", Hair: "#9E9E9E" }, wear: ["cap"] },
    fruma: { name: "Fruma from the watch", emoji: "🔦", color: "#2E7D32", key: "npcWoman", colors: { Top: "#2E7D32", Bottom: "#263238", Hair: "#5D4037" }, wear: ["specs"] },
    lazer: { name: "Lazer from the watch", emoji: "🔦", color: "#EF6C00", key: "npcMan", colors: { Top: "#EF6C00", Bottom: "#263238", Hair: "#212121" }, wear: ["cap"] },
    zev: { name: "Zev Tunkel", emoji: "🥪", color: "#546E7A", key: "npcMan", colors: { Top: "#78909C", Bottom: "#37474F", Hair: "#4E342E" }, wear: [] },
    chair: { name: "Mrs. Birenbaum", emoji: "📋", color: "#6A1B9A", key: "npcWoman", colors: { Top: "#6A1B9A", Bottom: "#212121", Hair: "#BDBDBD" }, wear: ["specs"] },
};
/** The lookalikes: they come from Cleveland, one after another. */
export const LOOK = { m: ["Baruch Kugler", "Mr. Sender Plotz", "Yudel Fine"], f: ["Bryna Kugler", "Mrs. Sheva Plotz", "Yocheved Fine"] };

export const L = {
    // ── step 1: things. {n} somebody who's gone ──
    chair: ["A chair with a coat on it. It's been saved for {n}. Nobody dares sit.", "The coat's still on the chair. Somebody brushed it.", "Somebody put a cushion under the coat."],
    stool: ["One tuna on rye, extra pickle. \"{n}.\" Nobody picked it up. The pickle's gone, though.", "A fresh one today. They keep MAKING it. \"What if somebody walks in and it's not ready?\"", "The note says: \"{n}, PAID. By whom? Come in and discuss.\""],
    mail: ["{n}'s mail slot. It won't close. Three catalogs, a phone bill, and a coupon for a haircut.", "The mailman folded the catalog into a hat. He's trying things.", "Somebody pushed it all in with a broom. It pushed back."],
    look: { chair: "🪑 A SAVED CHAIR", stool: "🥪 SOMEBODY'S ORDER", mail: "📬 A FULL MAIL SLOT" },
    // Kalman argues with the air
    kal: ["…and I say it's a TUESDAY kind of soup! *waits* …Nothing.", "You're wrong! *waits* You're WRONG, I said! …He'd have said something by now.", "Louder is not righter! *looks at nobody* That was HIS line."],
    kalAsk: "Every day, eleven o'clock, me and {n}. Thirty years. We never agreed on ONE thing. Now I'm right about everything. It's TERRIBLE.", kalAgain: "You're back. Good. I have an opinion.",
    kalQ: [{ q: "A pickle is a vegetable.", a: ["A pickle is a DECISION", "You're right"] }, { q: "The bus was better when it didn't come.", a: ["It never came because of YOU", "I suppose so"] }, { q: "Nobody needs more than one umbrella.", a: ["What if it rains TWICE?", "That's true"] }, { q: "Soup is a drink.", a: ["Then why do you own SPOONS?", "Fine, it's a drink"] }],
    kalYes: ["HA! That's the stupidest thing I ever heard! …Oh, that's good. Again tomorrow?", "WRONG! Completely wrong! *wipes his eyes* Thank you."], kalNo: ["…That's it? You AGREE? Go away. You're worse than nobody."], kalOpts: "‹ I have to go",
    // ── step 2: talk ──
    talk: ["You know who I haven't seen? {n}. You know who else? EXACTLY.", "My line at the bakery is one person shorter. I got home early. I didn't know what to do there.", "{n} {t}. And now it's QUIET. I don't trust it.", "Is it me, or can you suddenly park here?", "I don't want to say anything about {n}. Sit down, this'll take an hour.", "I rang {n}'s bell. It just… rang.", "First {n}. I'm not saying who's second. I'm saying I ate at home."],
    trait: { argue: "argued with everybody", owe: "owed everybody", committee: "was on every committee" }, traitQ: { argue: "Who's going to argue with me NOW? {n} had time!", owe: "{n} still has my ladder. That's what I think about at night. The LADDER.", committee: "The parking committee needs six people. Without {n} we're five. Five is a GROUP." },
    // ── step 3: theories (every one of them wrong, some very close) ──
    theory: ["It's the elevator on Kings Highway. People go IN.", "They're all in Cleveland. What's in Cleveland? That's what I'M asking.", "They're in a basement somewhere, washing dishes. …No. That's silly.", "Somebody gives them a mustache and a plane ticket. My sister read it on a napkin.", "A big claw. From the ceiling. I'm not saying it happened. I'm saying look UP.", "They saw who's double-parking. The REAL one. Now they're protected.", "It's a cruise. A quiet one. The kind you can't return from without buying something.",
        "Every one of them had a couch. Think about it. Do YOU have a couch?", "It's a club. You disappear, and then you get a newsletter.", "Somebody very rich collects them. Like stamps. But they sit up.", "They moved to New Jersey and they're ashamed.", "It's the mattress store. Nobody's ever seen anybody come out with a mattress."],
    they: "They say {w}. I didn't see it. I saw somebody who saw it.",
    her: ["…and who was there EVERY time? I'm not pointing. This is just how my arm hangs.", "Oh. It's you. I was just going. Away from here.", "Lulu! We were just talking about… bread."],
    better: "Never mind that now: {b}.", door: ["*through the door* Who is it? …Say something only Lulu would say.", "*two locks, a chain, a chair being moved* …One minute. I'm counting us.", "*an eye in the peephole* Step back. Turn around. …All right, it's your bag."],
    // ── the paper ──
    by: "by Yenta Kvetchman",
    paper: { 3: ["WHERE IS EVERYBODY? AND WHO'S PAYING THEIR TAB?", "{n}: ON A CRUISE? WE ASK A MAN WHO WAS ONCE ON A CRUISE"], 4: ["WATCH WATCHES MAN. MAN EATS SANDWICH.", "EXPERT: \"PEOPLE GO SOMEWHERE.\" MORE ON PAGE 4"], 5: ["EVERYBODY ACCUSES EVERYBODY. COFFEE RUNS OUT.", "THE WHOLE AVENUE HAS AN ALIBI. IT'S THE SAME ONE."] },
    col: "WHERE IS EVERYBODY? This reporter counted the line at the bakery twice. It is short. {n}, who {t}, has not {t2} anybody in this neighborhood lately, and people are beginning to miss it. The elevator on Kings Highway declined to comment. If you know something, say it loudly in a store.",
    t2: { argue: "argued with", owe: "owed", committee: "outvoted" },
    radio: ["KVETCH 1450, you're on the air. “{n} is GONE, and I have a theory.” Ma'am, everybody has a theory. “Mine has a couch in it.”", "KVETCH 1450. “I just want to say I'm still here.” Thank you, sir. Next caller. “I'm ALSO still here.”"],
    chat: ["Has anybody seen {n}? Not that I care. I care about my casserole dish.", "I drew up a list of who's NOT gone. It's long. It's boring. I'm on it.", "WHERE IS EVERYBODY? (Not you, Shprintzy. We can see you.)"],
    // ── step 4: the watch ──
    watchSay: ["Shh. He's chewing.", "He switched hands. Write that down.", "Every day a sandwich. WHO eats every day?", "I shined it on him. He said thank you. That's what they SAY."], zevSay: ["Is it the tuna? I can go back to egg.", "They've been looking at me since lunch.", "I waved. They wrote it down."],
    watchAsk: "Neighborhood watch. Two people, one flashlight. That man has been standing there with a SANDWICH, and people are disappearing. We don't believe in coincidence. What do you think?",
    watchOpts: ["That's a man with a sandwich", "Have you looked in his bag?", "Maybe you should watch the bakery"], watchA: ["…He IS holding it like a sandwich. *whispers* Lazer. We may have a sandwich.", "The BAG! Lazer, she's good. We never looked in the BAG!", "The bakery. Where the line is SHORT. *grabs the flashlight* …Why is it so warm in there? We're going to need cake."],
    zevAsk: "Excuse me. Do I look like somebody? Two people have been shining a light on my lunch. I sell doorknobs. I've never made anybody disappear. I can't make a doorknob disappear. I have FOUR THOUSAND.",
    zevOpts: ["Eat with me, over there, next to them", "Keep your head down", "‹ I have to go"], zevGood: ["Next to them? *sits down* Hello. I'm Zev. Tuna?", "…He offered us HALF. *lowers the flashlight* Nobody who takes people away gives you HALF."], zevBad: "Down. Good. *chews at the ground* …They're writing AGAIN.",
    // ── step 5: the meeting ──
    meetAsk: "Sit, sit. Everybody in this circle knows something. Me, I know the coffee's finished. We'll go around. One at a time. You first. No, ME first.",
    meet: [["chair", "I accuse the elevator."], ["kalman", "I accuse HER. She counted the chairs before anybody sat."], ["fruma", "I accuse the man who said \"What meeting?\" That's exactly what he'd say."], ["zev", "I brought doorknobs. For everybody. …Why is it quiet?"], ["lazer", "I accuse myself. I've got nothing at home till six."]],
    meetQ: "And YOU, Lulu? You're out all day. You see everybody. So: who is it?", meetOpts: ["Me. It's me.", "Maybe they just wanted to go somewhere", "The elevator. Obviously."],
    meetA: { me: ["*silence* …YOU? You can't PARK. *everybody laughs till somebody needs water*", "*nobody laughs* …She said it like it was a joke. Didn't she? Say it was a joke."], went: ["Go somewhere? From HERE? *thinks* …With WHOM? *thinks harder* …Is it warm there?"], lift: ["THANK you. *writes* The elevator. All in favor? …It's unanimous. Somebody tell the elevator."] },
    meetEnd: "Meeting closed. Nobody did it, everybody's sorry, and somebody took my pen. NOBODY LEAVES. …All right, leave.",
    labels: { kalman: "💬 A MAN ARGUING WITH NOBODY", kalman2: "💬 KALMAN", watch: "🔦 THE NEIGHBORHOOD WATCH", zev: "💬 A MAN WITH A SANDWICH", meet: "🪑 SIT DOWN AT THE MEETING" },
};
/** The lookalike. {n} who he looks like · {m} his own name · {t} what everybody says about {n}. */
export const K = {
    omen: "My cousin saw {n} in CLEVELAND. Buying socks. She said hello. {He} said \"Who?\" That's how you KNOW.",
    label: "💬 {N}?!", label2: "💬 {M}",
    crowd: ["{n}! You LOOK well! Where's my ladder?", "It's {him}! It's {him}! I knew it! I said it! Did I say it?", "You owe me an answer from the SPRING!"], him: ["I'm from CLEVELAND!", "One bagel. I only want one bagel.", "What ladder? WHAT LADDER?"],
    ask: ["Please. You look normal. I'm {m}. From Cleveland. I sell lampshades. I came to New York for ONE day to eat ONE bagel.", "Since the train eleven people have hugged me, four have yelled at me, and one gave me a casserole dish and said, \"Now we're even.\" WHO IS {n}?!"],
    opts: ["Stay behind me. We're getting you that bagel", "How would you like to BE {n}? ({c} 💰)", "EVERYBODY! IT'S {N}! {HE}'S BACK!", "‹ I have to go"],
    later: "Everybody has to go. I'd go too. They're holding my sleeve.", broke: "*looks in your hand* I'm from Cleveland, not from the MOON.",
    // walking him to the bakery
    wearQ: "Do I put something on? They look at my FACE.", wear: ["A mustache", "A big straw hat", "Nothing. Just walk"], wearA: ["*mustache* How's that? …Why is everybody looking MORE?", "*straw hat* I feel like a salad. Good. Nobody argues with a salad.", "Just walk. Like a person. How do people WALK?"],
    must: "A mustache?! That's just what somebody who's hiding would WEAR!",
    hint: "He stays right behind you. Keep him out of the light on the sidewalk, or stand in it yourself.", goal: "Get {m} to the bakery door",
    caught: ["{n}?! Is that YOU? Say something only {n} would say!", "Stop right there! {n}! You {t}, and you walk past me like a STRANGER?", "Wait-wait-wait. Turn {him} around. That's {n}'s whole HEAD!"],
    saveQ: ["This is my lampshade man from Cleveland", "Yes, but {he}'s in a hurry", "What {n}? I don't see anybody"], saveA: ["From CLEVELAND? …Ask {him} what's in Cleveland. *{m}: \"Lampshades.\"* …All right. Nobody makes that up.", "In a HURRY? With my LADDER? EVERYBODY! COME HERE! {HE}'S IN A HURRY!", "She doesn't SEE anybody! It's happening AGAIN! IN FRONT OF ME!"],
    door: ["*from inside* One sesame! For the gentleman who is NOT {n}!", "*bites. closes both eyes.* …It's warm. I've been in this city six hours and somebody gave me something WARM.", "I'm writing it on my shirt: {M}, CLEVELAND. If you're ever in Ohio you have a lampshade. For LIFE."],
    mob: ["That's it. I'm surrounded. I'm on a COMMITTEE now, I think I voted.", "It's all right. You tried. I'll have a roll at the airport. It'll be cold. It'll be PEACEFUL."],
    // being him
    hire: ["BE {him}? For money? I'm a lampshade man. …How much does {n} get paid?", "What was {he} LIKE?"], like: { argue: "{He} argued. About everything. If you said good morning, {he} said \"PROVE it.\"", owe: "{He} owed. Everybody, everything. And {he} never remembered a thing about it.", committee: "Committees. {He} never said yes and never said no. It had to go to a VOTE." },
    ready: "I can do that. My brother-in-law's like that. You whisper, I say it.", coming: "Here they come. WHISPER.", whisper: "What do I say?",
    qs: [{ q: "{n}! My LADDER! When do I get my ladder?", a: { argue: "That was never a ladder!", owe: "What ladder?", committee: "The ladder question is on Thursday's agenda" }, bad: "Of course, I'll bring it right over" },
        { q: "Everybody was WORRIED! Well. Everybody was TALKING! Where WERE you?", a: { argue: "Where were YOU?", owe: "Was I somewhere?", committee: "That's still in subcommittee" }, bad: "I'm sorry. I should have called" },
        { q: "Such a nice day today, no?", a: { argue: "NICE? You call this NICE?", owe: "Is it? Did I say I'd pay for it?", committee: "I second that. Pending a show of hands" }, bad: "Yes, beautiful. You too!" },
        { q: "You look different. You look… RESTED.", a: { argue: "I'm EXHAUSTED! Look again!", owe: "Rested? From what? I don't recall a thing", committee: "I abstain" }, bad: "Thank you, that's so kind" }],
    yes: ["*long look* …THAT'S {him}. That's {him} EXACTLY. *hugs* You're IMPOSSIBLE. Welcome home.", "HA! Same as ever! I missed being this ANGRY!", "*to everybody* It's {n}! {He}'s UNBEARABLE! {He}'s BACK!"], no: ["*steps back* …{n} would NEVER say that.", "That was POLITE. Who ARE you?", "*sniffs* That's a stranger in there."],
    won: "They BELIEVED me. A woman cried on my lampshade samples. …You know what? In Cleveland nobody ever yells at me. They nod.", lost: "They want to see my driver's license. I gave it to them. It says CLEVELAND. It says it in CAPITALS. I'm going home.",
    // told
    told: ["What are you DOING? I'm not… That's not… *a man hands him a ladder* …WHY.", "WELCOME HOME, {N}!! SOMEBODY GET THE MINUTES FROM MARCH!"],
    stuck: ["They've put me on the parking committee. I don't have a CAR here. I haven't had a bagel. I've got four ladders. And YOU told them it was me.", "Fix it. Please. Or tell me what {he} pays in RENT."],
    stuckOpts: ["EVERYBODY! I was wrong. He's from Cleveland", "Stay {n} a little longer ({c} 💰)", "Good luck with the ladders"], truth: ["*everybody* …Cleveland? *a very long silence* So whose dishes did I wash?", "*with a bagel in each hand* You're a terrible person who did a nice thing. Or the other way around. I'll think about it on the train."],
    stay: "*counts it* …All right. But I'm voting NO on the bus stop.", ruin: "Good luck? GOOD LUCK? You know who I'm going to talk to? The NEWSPAPER. They've been very interested in me.",
    // afterwards
    happy: ["Lulu! They made me CHAIRMAN. I yelled at a man about a ladder and it was MY ladder. I'm never going home.", "I sent the lampshades to my brother. Here I'm somebody. I'm somebody ELSE. But I'm somebody!"],
    news: { helped: "MAN IS SOMEBODY ELSE. HAS BAGEL.", mobbed: "HE'S BACK! HE'S NOT! HE'S GONE AGAIN!", hired: "{N} IS BACK, AND WORSE THAN EVER", exposed: "WHO PAID A LAMPSHADE MAN TO BE {N}?", told: "HE'S BACK! \"I'M NOT,\" SAYS {N}", truth: "WE APOLOGIZE TO CLEVELAND", paid: "{N} VOTES NO ON BUS STOP", ruined: "\"A GIRL IN PINK POINTED AT ME,\" SAYS LAMPSHADE MAN", left: "HE CAME FOR A BAGEL. HE LEFT WITH FOUR LADDERS." },
};
export const fill = (t, f, m = "", x = {}) => { const n = (f && f.name) || "somebody", y = !!(f && f.lady), tr = (f && f.t) || "argue", w = Object.assign({ n, N: n.toUpperCase(), m, M: m.toUpperCase(), he: y ? "she" : "he", He: y ? "She" : "He", HE: y ? "SHE" : "HE", him: y ? "her" : "him", t: L.trait[tr], t2: L.t2[tr] }, x); let s = String(t); if (y) s = s.replace(/\blampshade man\b/g, "lampshade lady").replace(/\bLAMPSHADE MAN\b/g, "LAMPSHADE LADY").replace(/\bHE'S\b/g, "SHE'S").replace(/\bHE CAME\b/g, "SHE CAME").replace(/\bHE LEFT\b/g, "SHE LEFT").replace(/\bHe's from\b/g, "She's from").replace(/\bMAN IS\b/g, "WOMAN IS").replace(/^He stays/, "She stays").replace(/Keep him/, "Keep her").replace(/gentleman/, "lady").replace(/makes that up/, "makes that up"); return s.replace(/\{(\w+)\}/g, (a, k) => (w[k] != null ? w[k] : a)); };
