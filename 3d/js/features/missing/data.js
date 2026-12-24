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
export const LOOK = { m: ["Baruch Kugler", "Mr. Sender Lampert", "Yudel Fine"], f: ["Bryna Kugler", "Mrs. Sheva Lampert", "Yocheved Fine"] };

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
    zevDone: ["We share the lunch now. They take notes on the PICKLE.", "She holds the flashlight, I hold the sandwich. It's nice to be watched by friends."],
    zevAsk: "Excuse me. Do I look like somebody? Two people have been shining a light on my lunch. I sell doorknobs. I've never made anybody disappear. I can't make a doorknob disappear. I have FOUR THOUSAND.",
    zevOpts: ["Eat with me, over there, next to them", "Keep your head down", "‹ I have to go"], zevGood: ["Next to them? *sits down* Hello. I'm Zev. Tuna?", "…He offered us HALF. *lowers the flashlight* Nobody who takes people away gives you HALF."], zevBad: "Down. Good. *chews at the ground* …They're writing AGAIN.",
    // ── step 5: the meeting ──
    meetAsk: "Sit, sit. Everybody in this circle knows something. Me, I know the coffee's finished. We'll go around. One at a time. You first. No, ME first.",
    meet: [["chair", "I accuse the elevator."], ["kalman", "I accuse HER. She counted the chairs before anybody sat."], ["fruma", "I accuse the man who said \"What meeting?\" That's exactly what he'd say."], ["zev", "I brought doorknobs. For everybody. …Why is it quiet?"], ["lazer", "I accuse myself. I've got nothing at home till six."]],
    meetQ: "And YOU, Lulu? You're out all day. You see everybody. So: who is it?", meetOpts: ["Me. It's me.", "Maybe they just wanted to go somewhere", "The elevator. Obviously."],
    meetA: { me: ["*silence* …YOU? You can't PARK. *everybody laughs till somebody needs water*", "*nobody laughs* …She said it like it was a joke. Didn't she? Say it was a joke."], went: ["Go somewhere? From HERE? *thinks* …With WHOM? *thinks harder* …Is it warm there?"], lift: ["THANK you. *writes* The elevator. All in favor? …It's unanimous. Somebody tell the elevator."] },
    meetEnd: "Meeting closed. Nobody did it, everybody's sorry, and somebody took my pen. NOBODY LEAVES. …All right, leave.",
    meetOn: "Still going. It's about the minutes of the last hour. Nobody agrees who coughed.",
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
    // he's in town till Thursday, whatever happened (and for everybody): what he says to HER after
    after: { helped: ["*wipes his mouth* I had another one. And another one. Don't tell Cleveland.", "A man yelled at me and I said \"Lampshades!\" and he APOLOGIZED. You taught me that."], mobbed: ["I'm on two committees. I voted against myself.", "They brought me a roll. A ROLL. I said thank you. I'm from Cleveland."], exposed: ["They want to see my license every hour now. I had it laminated.", "It's all right. I was never good at being rude. My brother is."], truth: ["They all shook my hand. One of them took back his ladder. I miss it.", "I forgive you. I said I'd think about it, and I thought about it."], ruined: ["*holds up the Shmooze* Page one. My mother's framing it.", "I don't talk to people who point."] },
    seen: "{p} is walking a man past everybody. Is that…? No. Is it?",
    happy: ["Lulu! They made me CHAIRMAN. I yelled at a man about a ladder and it was MY ladder. I'm never going home.", "I sent the lampshades to my brother. Here I'm somebody. I'm somebody ELSE. But I'm somebody!"],
    news: { helped: "MAN IS SOMEBODY ELSE. HAS BAGEL.", mobbed: "HE'S BACK! HE'S NOT! HE'S GONE AGAIN!", hired: "{N} IS BACK, AND WORSE THAN EVER", exposed: "WHO PAID A LAMPSHADE MAN TO BE {N}?", told: "HE'S BACK! \"I'M NOT,\" SAYS {N}", truth: "WE APOLOGIZE TO CLEVELAND", paid: "{N} VOTES NO ON BUS STOP", ruined: "\"A GIRL IN PINK POINTED AT ME,\" SAYS LAMPSHADE MAN", left: "HE CAME FOR A BAGEL. HE LEFT WITH FOUR LADDERS." },
};
export const fill = (t, f, m = "", x = {}) => { const n = (f && f.name) || "somebody", y = !!(f && f.lady), tr = (f && f.t) || "argue", w = Object.assign({ n, N: n.toUpperCase(), m, M: m.toUpperCase(), he: y ? "she" : "he", He: y ? "She" : "He", HE: y ? "SHE" : "HE", him: y ? "her" : "him", t: L.trait[tr], t2: L.t2[tr] }, x); let s = String(t); if (y) s = s.replace(/\blampshade man\b/g, "lampshade lady").replace(/\bLAMPSHADE MAN\b/g, "LAMPSHADE LADY").replace(/\bHE'S\b/g, "SHE'S").replace(/\bHE CAME\b/g, "SHE CAME").replace(/\bHE LEFT\b/g, "SHE LEFT").replace(/\bHe's from\b/g, "She's from").replace(/\bMAN IS\b/g, "WOMAN IS").replace(/^He stays/, "She stays").replace(/Keep him/, "Keep her").replace(/gentleman/, "lady").replace(/makes that up/, "makes that up"); return s.replace(/\{(\w+)\}/g, (a, k) => (w[k] != null ? w[k] : a)); };
/** 🕴️ The Bureau looks into it, quietly; and finding out what's true. */
export const B = {
    at: { eat: { x: 61.2, z: 237.5, h: 0.2 }, board: { x: 22.6, z: 236.95, h: 0 }, home: { x: -30, z: 252.6, h: Math.PI } },
    quill: { name: "A new customer", real: "Agent Quill", emoji: "🥐", color: "#455A64", key: "npcWoman", colors: { Top: "#546E7A", Bottom: "#263238", Hair: "#3E2723" }, wear: ["specs"] },
    stroh: { name: "A plumber", real: "Agent Stroh", emoji: "🔧", color: "#1565C0", key: "npcMan", colors: { Top: "#1E88E5", Bottom: "#1565C0", Hair: "#424242" }, wear: ["cap"] },
    label: { quill: "💬 SOMEBODY WHO ISN'T EATING", quill2: "💬 AGENT QUILL", stroh: "💬 A PLUMBER WITH CLEAN HANDS", stroh2: "💬 AGENT STROH", board: "👀 PEEK INTO THE EMPTY STORE", home: "💬 {N}, HOME FOR A DAY" },
    quillSay: ["Delicious. *hasn't touched it*", "I'm a customer. I'm customing.", "*turns a page of a newspaper from March*"], strohSay: ["*taps a fence* Pipes.", "It's always the pipe.", "*writes something on a wrench*"],
    quillAsk: "I'm new in the neighborhood. I'm a person. I eat pastry. *it's cold; there's no bite in it* Do YOU know anybody who isn't here any more? Just as a person.", quillOpts: ["You haven't touched that", "Lots of people are here", "‹ I have to go"], quillA: ["…I'm saving it. For evidence. For LATER. I said later.", "*writes it down* \"Lots.\" Thank you. As a person."],
    strohAsk: "Afternoon. Plumber. There's a… leak. In your general area.", strohOpts: ["Which pipe?", "Your hands are very clean", "‹ I have to go"], strohA: ["The… long one.", "*looks at them* …It's a very CLEAN leak. *puts them in his pockets*"], notice: "A plumber with clean hands. A customer who doesn't eat. …Something's going on in that empty store.",
    boardHead: "THE EMPTY STORE", boardSub: ["That's MY picture. In the corner. By the light switch.", "My picture's moved. It has a pin of its own.", "I have STRING on me now.", "I'm nearly in the middle. They used my good side.", "I'm in the MIDDLE."],
    boardDo: "The red string is on a knot. Hang it on another picture?", boardMoved: { her: "*you hang it on yourself* …Why did I do that?", lift: "The red string goes to the elevator. It looks like it was always there.", clev: "The red string goes to Cleveland. Sorry, Cleveland.", zev: "The red string goes to Zev and his sandwich. …He'll have questions." }, boardTwice: "It's still wet from yesterday. Twice in one day, they'd notice.", boardOut: "Climb back out", flush: "*a toilet flushes*", boardCaught: ["*the bathroom door* …Miss. This is an empty store. Nobody's in it. I'm not in it. YOU'RE not in it.", "*looks at the board, looks at you, looks at the board* …It's a hobby."],
    names: { lift: "THE ELEVATOR", clev: "CLEVELAND", zev: "SANDWICH MAN", her: "PINK GIRL?" },
    // she talks to them
    know: ["*puts the pastry down* …How long have you known?", "The pastry. It's always the pastry. We're the Bureau of Whereabouts. We don't look FOR people. We just like to know where they ARE."],
    ask: "Some grown-ups stopped picking up their mail. Nobody complained. That's what's strange: nobody COMPLAINED. So. Do you know anything?", asks: ["They went because they wanted to", "Look into the elevator", "Look into Cleveland", "Look into the man with the sandwich"], bye: "‹ I don't know anything", byeA: "That's what everybody says. In exactly that voice.",
    half: "WANTED to? *writes* Can you show me one thing that says so?", halfYes: "*reads the postcard twice* \"The pickles here are different.\" …Nobody who's in trouble writes about PICKLES. *closes the folder* We were never here. I'll take the pastry.", halfNo: "\"She says so.\" *underlines it* I'll put it next to your picture.",
    leadA: { lift: "The ELEVATOR. Stroh! Bring the long ladder and the short questions.", clev: "Cleveland. *sighs* It's always Cleveland.", zev: "The sandwich. We thought so. NOBODY likes tuna that much." }, leadBack: { lift: "We rode the elevator for two days. It goes up. Then it goes down. Who told us… oh. YOU did.", clev: "We've been to Cleveland. Everybody was home.", zev: "He gave us each a doorknob. He's the nicest man we ever followed. Why did you send us to him?" },
    give: "I'll tell you where {n} is", giveA: "*writes an address* …{He} sells WHAT? By the SEA? *looks at the pastry* …Is it warm?", giveNews: "{N}, FOUND: \"I WAS NEVER LOST, I WAS BUSY\"", home: "{n} will come home. For one day ({c} 💰)", homeA: "One day is enough. If somebody can come home, they can also NOT come home. That's just being a grown-up. *closes the folder*",
    homeSay: ["I'm on VACATION! From YOU! All of YOU!", "Who took my chair? …Put the coat BACK. I'm leaving again at six.", "Thirty years I argue with Kalman, I'm gone a minute and he found somebody BETTER?"], homeAsk: "You sent me a ticket so I'd come and be yelled at. For one day. …It's nice. I'd forgotten how LOUD they love you. My plane's at six.",
    credit: "I found {n}. All by myself.", creditA: ["YOU found him? *a small medal, out of a drawer that's full of small medals* And {c} coins. The Bureau thanks you.", "…How did you know where to LOOK?"], creditNo: "Another one? You're VERY good at finding people. *takes out a fresh piece of string*",
    closed: "*eats, slowly, a real bite* We were never here. I'm only here for the pastry. It turns out it's GOOD.",
    visit: ["Miss? You're in the middle of our board. We thought it's only polite to say it in person.", "We're not accusing. We have a chair, a folder and half a pastry."], visitOver: "Then we'll find one ourselves. *looks at a postcard with a magnifying glass* …\"Orange.\" That narrows it down.",
    // what's true, in pieces
    clue: {
        warm: { stool: "…There's something under the napkin. A luggage tag. ONE WAY.", mail: "…Between the catalogs: a postcard with an orange on it. No name. \"The pickles here are different.\"", chair: "…In the coat pocket: a receipt for sun cream. The BIG one.", kalman: "You know what {he} asked me, the last time? How you say \"no onions\" in Hebrew. I said, WHO asks for no onions?" },
        dishes: { stool: "…The bill's stapled to it. From a restaurant. \"UNPAID\", three times, and a little drawing of a sponge.", mail: "…Between the catalogs: a newsletter. \"THE DRYING RACK, issue 40.\" From a basement?", chair: "…In the coat pocket: one rubber glove. Yellow. It smells of kugel.", kalman: "You know what {he} said, the last time? \"I'll just have the kugel, how much can a kugel BE?\"" },
        dinner: { stool: "…There's an envelope under the napkin. Gold edges. \"DINNER. Come hungry.\"", mail: "…Between the catalogs: a thank-you note on paper thicker than my sandwich. \"You were a wonderful sport.\"", chair: "…In the coat pocket: a place card, with a number instead of a name.", kalman: "You know what {he} said, the last time? \"I'm going up to a big house for dinner. They're sending a CAR.\" Who sends a CAR?" },
    },
    clueIt: "That's {k}. I'm not saying I'm a detective. I'm saying I'm holding a clue.", clueN: ["one thing", "two things", "three things. I think I KNOW", "everything there is to know"],
    tell: "I know where {n} is", tellQ: "You KNOW? *puts down his whole opinion* …Where?", tellA: { warm: "Somewhere warm. On purpose", dishes: "In a basement, washing dishes", dinner: "In a very big house, after dinner", lift: "In the elevator" }, tellNo: "That's the stupidest thing I ever heard. *thinks* …And I've been to every meeting. Look again.",
    tellYes: ["…On PURPOSE? *sits down on nothing, gets up again* …Good for {him}. The IDIOT. Good for {him}!", "What do we tell everybody?"], tellOpts: ["The truth: {he}'s fine, leave {him} be", "Nothing. It stays with us"], tellTruth: "I'll tell them. They'll hear it wrong. *already walking* …The neighborhood had a tin for whoever finds out. It was for a bench. Take it. ({c} 💰)", tellTruth2: "I'll tell them. They'll hear it wrong. The tin's empty, by the way. You emptied it.", tellSecret: "With US. *zips his mouth* I'll tell NOBODY. I'll argue about it with myself.",
    solvedNews: "SOLVED! IT WAS THE ELEVATOR ALL ALONG", solvedSay: ["Did you hear? They found out! It was the ELEVATOR. I always said.", "Kalman says {n} is \"fine\". You know what that means. ELEVATOR."],
};
/** 👯 Two of them: one asks, one watches his face (two.js). */
export const D2 = {
    goal: { ask: "Ask Kalman on Avenue J (your friend watches his face)", watch: "Go to Kalman on Avenue J and watch his face" }, wait: "Wait for your friend by Kalman",
    brief: { ask: "I ask, my friend looks at his hands. He can't fib with his HANDS.", watch: "I only watch. When Kalman fibs, his hand goes to his CAP. When he means it, he forgets he has hands." },
    ask: ["Two of you? With NOTEBOOKS? …Fine. Ask.", "Another one. I've got till my soup.", "Last one. Then it's MY turn to ask, and I won't."],
    qs: [{ q: "When did you last see {him}?", a: "Tuesday. {He} said it was Wednesday. We argued till Thursday." }, { q: "Did {he} take anything along?", a: "A small suitcase. And my good opinion about pickles." }, { q: "Did {he} say where?", a: "{He} said, \"You'll never guess.\" So I didn't." }],
    fib: ["*his hand goes up and straightens his cap. It was straight.*", "*he takes his cap off, looks into it, puts it back*", "*two fingers on the brim, just for a second*"], true: ["*his hands hang there like two gloves*", "*he points at the sky with both hands, to make a point*", "*he's so busy being right that he drops his keys*"],
    call: ["He means it", "He's fibbing"], said: ["*my friend nods* He means it.", "*my friend tugs at a cap that isn't there* He's FIBBING."], look: "Look at your friend: is Kalman fibbing?", watch: "Watch his hands…", alone: "*it's only you now, and you didn't see his hands* …So? You believe me?", left: "My friend's gone. Well. I'll come back and ask him myself.",
    yes: ["…All RIGHT. How did you KNOW? *hands over a napkin with something on it*", "*looks from one to the other* You two should be on a committee. Here, this was in the pocket.", "Enough! Take it! I was keeping it for somebody who ASKS."], no: ["HA! Wrong! *delighted* Next!", "WRONG. Oh, this is a good day.", "No! No! *wipes his eyes* I haven't been misunderstood like this in WEEKS."],
    know: "Three things on one napkin. I think I KNOW. I'll tell Kalman myself.", some: "It's something. The rest is lying around on the avenue: a chair, a sandwich, a mail slot.",
};
