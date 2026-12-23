// features/richcrime — 🐐 RICH PEOPLE'S CRIMES (roadmap 94, ci/richcrime): every number, every word. Plan: 3d/docs/next/ci-richcrime.md.
// Nothing here ever pays coins: each road is a price, a risk or some bending over (rules.js; proven in scripts/tests3d/richcrimerules.js).

export const SWITCH = { on: true, vest: true, isle: true };

// ══ 🦺 COMMUNITY SERVICE ══ an hour = one piece of litter. No clock runs: she stops, comes back, or pays the fine after all.
export const VEST = {
    hours: [8, 20], perCoin: 1 / 14, prior: 1,       // hours for a fine of n coins · one more for each conviction on file
    late: 2, skipped: 5,                              // played days: Mrs. Wasserman writes · then it's a warrant
    leave: 70,                                        // m from the table: the vest comes off by itself (she carries on another time)
    out: 6,                                           // pieces lying about at once
    near: 95, drop: 125,                              // m: the table is there / put away
    charge: "SKIPPING COMMUNITY SERVICE",
};
/** What people leave on the sidewalk. n: presses · w: how often · runs / bird / wallet / ticket: what is special about it (site.js). */
export const LITTER = {
    cup: { w: 4, line: ["Half full. Who throws away HALF?", "It says 'Chaim' on the cup. Chaim, we need to talk.", "Still warm. He's close."] },
    chips: { w: 4, line: ["One chip left. I'm not proud of what I just thought.", "Family size. Alone. On a sidewalk. I'm not judging."] },
    can: { w: 3, line: ["Seltzer. Flat. Like my week.", "Five cents! …It's the county's five cents."] },
    paper: { w: 3, runs: 2, line: ["GOT you. You were a coupon the whole time.", "It's the Shmooze. I'm on page six. OF COURSE I'm on page six.", "Ha! Twenty years of gym class, for this."] },
    gum: { w: 2, n: 3, line: ["This gum is older than I am.", "It took the sidewalk with it. A small piece. We'll call it even."] },
    sock: { w: 2, line: ["One sock. There's a whole laundromat for this.", "Somebody walked home with one cold foot and told nobody."] },
    letter: { w: 1, line: ["\"Dear Chaya. It isn't you. It's your mother.\" …Oh, Chaya."] },
    umbrella: { w: 1, line: ["It gave its life in a light drizzle."] },
    herring: { w: 1, line: ["A whole herring. In newspaper. With a napkin. Somebody had PLANS."] },
    bagel: { w: 2, bird: true, line: ["He's looking at me. I'm the bad guy now.", "I offered him the sesame half. We're fine."] },
    ticket: { w: 1, once: true, line: ["A parking ticket. Poor… wait. That's MY ticket."] },
    wallet: { w: 1, once: true, wallet: true, line: [] },
};
export const VEST_L = {
    boss: "Mrs. Wasserman", emoji: "🦺", color: "#E65100",
    // the judge, after the fine is said
    judge: (fine, h) => `Or. ${h} hours in an orange vest, picking up other people's coffee. ${fine} coins, or ${h} hours. Choose the vest. I drive down that street.`,
    judgeOpts: (fine, h) => [`Take the vest (${h} hours)`, `Pay the fine · ${fine}`],
    judgeYes: h => `Community service, ${h} hours! Ask for Mrs. Wasserman, she's the one in the folding chair. She has never once gotten out of it.`,
    caption: h => `${h} hours of community service`,
    letterGiven: h => `The judge sent me your name. ${h} hours. One piece of garbage is one hour, that's how I count, don't argue. I'm at the table by the courthouse. Bring knees.`,
    letterLate: "It's Mrs. Wasserman. I have your vest here. It's on a hanger. It's waiting. I'm not upset, I'm in a folding chair.",
    letterSkipped: "I told the judge you didn't come. I didn't WANT to tell him. I told him in detail.",
    letterDone: "I hung your vest by the window. People ask whose it is. I say, she bent beautifully.",
    // at the table
    hi: ["Bruck? You're the {h} hours. I'm Mrs. Wasserman. Thirty-one years in Sanitation. I've seen this sidewalk without gum. Once. In 1998.",
        "You came back. They don't always come back. {h} to go."],
    rows: { vest: "Put on the vest", stop: "Take a break", pay: n => `Pay the fine after all · ${n}`, hours: "How do you count the hours?", no: "Not now" },
    vestOn: "*holds up the vest* One size. It fits nobody. Here's your stick, here's your bag. A piece is an hour. Bend from the KNEES.",
    vestOff: "Hang it on the chair. The garbage isn't going anywhere. That's what's wrong with it.",
    how: "One piece, one hour. A judge once asked me how that's possible. I said, Your Honor, you bend down, and tell me it wasn't an hour.",
    paid: "So you'll pay. *folds the vest very slowly* I had such hopes for your knees.",
    broke: n => `That's ${n}. You have less. The vest is free. The vest has always been free.`,
    done: [
        "*stands up out of the chair* …{h} hours. I'm STANDING. Do you know the last time I stood? Look at this block! You can see the SIDEWALK! It has a COLOR!",
        "That's it, Bruck. I'm writing 'satisfactory.' I've only written it twice. The other one was me.",
    ],
    doneBreaks: "{h} hours, with more breaks than the bus company. But the block is clean, and I'm a realist. Sign here. And here. And give me back the stick.",
    after: ["No hours, no vest. Go home. Drop something on the way, I'll see you in court.", "Sit? There's one chair. I'm in it. I've been in it since 1995."],
    busyLola: "Shh. I'm watching Bruck work. *squints* …She's got a longer stride today. …Wait.",
    halfway: "*from the chair* Halfway! You missed one! …No you didn't. I say it to everybody.",
    walletAsk: "A wallet. With a library card, eleven coins, and a photo of a kugel. \"Shmuel Fink.\"",
    walletOpts: ["Bring it to Mrs. Wasserman", "Put it in the garbage bag and say nothing"],
    walletGood: "Shmuel Fink! He's been retracing his steps since TUESDAY. *crosses out an hour* You didn't bend for that one. You did something else for it.",
    walletBad: "…It's in the bag. It's garbage now. I'm going to think about Shmuel Fink tonight. And the kugel.",
    ticket: "I threw away my own evidence.",
    bird: ["*the pigeon does not move*", "Shoo. …Please shoo. Sir."],
    birdOff: "He's going to tell the others.",
    gum: ["Come… ON…", "It's STRETCHING.", ""],
    runs: ["Hey! HEY! Come back, you're my HOUR!", "It's doing this on purpose."],
    street: ["Look, honey. That's what happens. Say hello.", "You missed one! …Behind you! …No, behind THAT!", "Orange is your color! I'm sorry! But it is!", "My nephew did sixty hours. He came out a different man. Shorter.",
        "Is that LULU? In a VEST? I'm calling everybody.", "Thank you! Nobody ever says thank you! I'm saying it! From HERE!"],
    chip: (n, h) => `${n} of ${h} hours`,
    row: "Community service", rowSub: (n, h) => (n ? `${n} of ${h} hours done. Mrs. Wasserman is by the courthouse.` : `${h} hours. Mrs. Wasserman is by the courthouse.`),
    page: "A piece of litter is an hour. Go whenever you like, stop whenever you like.",
    show: "Show me the table", pay: n => `Pay the fine instead · ${n}`, pinned: "It's on your Map.",
    noTown: "Mrs. Wasserman's table is by the courthouse in Midwood and in Lakewood.",
    shabbos: "The table's folded up. It's Shabbos. Even garbage rests.",
    sign: ["COMMUNITY SERVICE", "PLEASE BEND"],
};

// ══ 👯 LOLA ══ she looks almost like her.
export const LOLA = {
    price: 40, perHour: 4, again: 1.3,               // what she costs · dearer each time (she has expenses: she's you)
    perPiece: 13,                                     // s of play for each hour she does
    sees: 15, secs: 6.5,                              // m from Lola while she works · s till somebody counts to two
    bluff: { sisters: 0.5, fake: 0.6, back: 0.35, less: 0.1, min: 0.1 },     // what still works, a little less each time
    fates: {                                          // what she was told to be → what comes of it
        nice: { star: 0.38, signs: 0.34, ok: 0.18, photo: 0.1 },
        quiet: { ok: 0.58, photo: 0.2, truth: 0.22 },
        me: { truth: 0.3, signs: 0.3, photo: 0.2, ok: 0.2 },
    },
    photoGrow: 0.07,                                  // …the paper gets likelier each time
    tab: [60, 130],                                   // what she put on Lulu's account
    around: 3,                                        // played days she is still seen about town
    extra: 6,                                         // hours on top, when they're caught
    turn: 3,                                          // after this many jobs she asks Lulu to do HERS
    turnHours: 7,
    charge: "CONTEMPT OF COURT (WITH A STUNT DOUBLE)",
};
export const LOLA_L = {
    name: "Lola", emoji: "🕶️", color: "#AD1457",
    psst: ["Psst. Hey. Me.", "Psst! You! …ME!", "Don't look at me. It's like a mirror and people stare."],
    first: "Don't scream. I'm Lola. I'm a professional. Four people in this town pay me to be them. You I do for the face. We have ALMOST the same face.",
    again: ["Back again? I kept the walk. Look. *walks* That's you. That's you late for something.", "I've been practicing your laugh. My neighbors moved."],
    offer: (n, h) => `You've got ${h} hours in a vest. I've got a vest. ${n}, and it's not you bending, it's me. Being you. Bending.`,
    rows: { hire: n => `Send Lola instead · ${n}`, face: "\"You look nothing like me\"", who: "\"Who else are you?\"", no: "\"I'll bend myself\"" },
    face: ["*takes off the sunglasses* …Now? *puts them back on* Fine. From across a street. In a wind. On a Tuesday, I'm you.", "Your own mother waved at me yesterday. I waved back. I'm coming for supper."],
    who: "I can't say. But one of them is a dentist, and I've done two fillings.",
    no: "Suit yourself. Literally. *hands her nothing* I'll be here. Being me. It's slow work.",
    how: "Before I go. Who am I today? You're a lot of people.",
    howOpts: ["Be nice to everybody", "Say as little as possible", "Just be me"],
    howYes: { nice: "Nice. Ooh. I'll have to do research.", quiet: "Mysterious. I like it. I'm already not talking.", me: "The full Lulu. *cracks her knuckles* Heaven help this block." },
    rule: "One thing. Don't come near the table while I'm working. People can count to two.",
    broke: n => `${n}. I'm almost you, so I know almost exactly how much you don't have.`,
    hiss: ["*through her teeth* What are you DOING here?", "Go AWAY. I'm being you.", "There's TWO of us, genius!"],
    bossSees: ["Bruck? …BRUCK? I'm looking at the vest and I'm looking at YOU.", "I need my other glasses."],
    two: "*lifts her glasses, looks at one, looks at the other* …Why are there two of you?",
    twoOpts: ["\"We're sisters\"", "\"SHE'S the fake. I mean I am. I mean…\"", "Walk away backwards"],
    sisters: { yes: "Sisters! Of course. Same eyes. *to Lola* You got the knees. Back to work.", no: "I know your mother, Bruck. I know how many she had. She TOLD me how many. For an HOUR." },
    fake: { yes: "One of you stick out your tongue. …You BOTH did it. *writes for a long time* Fine. Half each. The county loves a bargain.", no: "The fake one is the one with a car. That's you. Hello, Judge? It's Wasserman. Yes, STANDING." },
    back: { yes: "*blinks* …There was one. There was always one. I should drink more water.", no: "Bruck. I can see you. You're walking backwards into a mailbox." },
    caughtHead: n => `ONE ${n}, TWO VESTS: JUDGE ASKS WHO, EXACTLY, IS SERVING HIS SENTENCE`,
    // it's over: what she writes, and what comes of it
    ok: "Done. Nobody looked twice. One man looked once and a half. I kept the bag, I like the bag. — You (Lola)",
    star: "I may have overdone it. I did the block, and the next block, and I carried a couch. Everybody loves you. Don't ruin it. — L.",
    signs: n => `They asked for autographs! I said no! Then I signed forty-one! And you treated the pizza line. All of it. ${n}, on your account. They love you. — You`,
    photo: "Good news, we're on the front page! Bad news, both of us. I was picking up a cup and you were across the street eating a knish. SAME PAPER. — L.",
    truth: "I couldn't sleep. I went to the judge. I told him everything. I also told him some things of mine, he cried, I cried, there was a tissue. He'd like to see you. I'm so sorry. I'm you, I can't help it. — Lola",
    photoHead: n => `${n} SEEN IN TWO PLACES AT ONCE. "ONE WAS WORKING," SAYS WITNESS, "SO THAT ONE WASN'T HER."`,
    bossStar: "*holding a paper crown* Volunteer of the MONTH! You CARRIED Mrs. Glick's COUCH! …What do you mean, what couch?",
    street: ["Didn't I just see you on the other corner? You were nicer.", "You already signed my cast! …It says 'Lolu.'", "Weren't you taller this morning?", "I said hi to you ten minutes ago. You HUGGED me. What happened?"],
    // the turn: she needs a Lulu
    turnAsk: h => `Now it's my turn. I got caught being a dentist. ${h} hours. *looks at her, for a long time* You know who'd be PERFECT?`,
    turnOpts: ["Do Lola's hours for her", "\"I don't look a thing like you\""],
    turnYes: "You're a doll. I'll be over there, in sunglasses, being nobody. It's my favorite part.",
    turnNo: "*nods slowly* That's what I'd say. If I were you. And I was.",
    turnDone: "Look at that sidewalk. You bent like me! Nobody bends like me! *hugs her* The next one's on the house. I mean it. I mean it like you'd mean it.",
    free: "On the house. I owe me one.",
    done: "Mrs. Wasserman, squinting: \"Lola, is it? You've gotten better at this. You remind me of somebody.\"",
};
// ══ 🐐 SOMEWHERE QUIET ══ an island that is one mailbox and a goat. What is there is out of everybody's reach. Hers too, a little.
export const ISLE = {
    open: 300,                                        // what Mr. Feifer wants for the paper, the company's name and the seaplane
    fee: 0.06, back: 0.08,                            // sending it there · bringing it home
    sums: [500, 2000, 10000], least: 100,
    trip: 120,                                        // going to have another look at it
    // a played day out there: does something bring it out? (rules.js › dayP) — more with the sum, the days, a leaky secretary, a story about her
    p0: 0.03, perSum: 0.022, perDay: 0.004, dayMax: 0.05, secretary: 0.07, story: 0.05, goatPaper: 0.03, liked: -0.015, cap: 0.3,
    how: { tax: 0.36, paper: 0.2, talks: 0.24, ate: 0.2 }, howSecretary: 0.5,      // …and what it is
    newPaper: 0.1,                                    // he ate the only copy: what a new one costs, of what's there
    bites: 3,                                         // bites, and there is no paper
};
export const TAX = {
    owe: 0.3, stamp: 25,                              // paying up: what she owes of it, and a stamp
    deny: 0.4, denyLess: 0.15, envelope: { price: 200, share: 0.05, p: 0.45, less: 0.12 }, goat: 0.55, keep: 0.15,      // the other ways, and what the goat keeps
    quiet: 5, waits: 4,                               // played days he stays away after losing the thread · days he waits for an answer
    forfeit: 0.6,                                     // a judge says guilty: this much of it stays with the state
    charge: "TAX EVASION", bribe: "BRIBERY (WITH AN ISLAND)",
};
export const FEIFER = {
    name: "Mr. Feifer", emoji: "🤫", color: "#6D4C41", sign: ["MAILBOXES", "keys cut · nothing else"], title: "🤫 MAILBOXES", tagline: "keys cut · nothing else",
    hi: ["*whispering* Good morning. Don't answer. Answering is a record.", "*whispering* You were never here. Sit. You were never sitting."],
    ask: "*whispering* What can I arrange?",
    rows: { isle: "\"Somewhere quiet for my money\"", more: "Send more to the island", home: "Bring it home", visit: n => `Go and look at it · ${n}`, boxes: "\"Who are all these mailboxes?\"", loud: "\"WHY ARE WE WHISPERING?\"", no: "Not now" },
    money: "*looks at the door, looks at the window, looks under the desk* We don't say that word. We say… umbrellas.",
    pitch: "I have an island. It's one mailbox and a goat. The mailbox belongs to a company. The company belongs to a piece of paper. The paper is in the mailbox. Do you see? …Nobody sees. That's what you're paying for.",
    offer: (n, f, b) => `${n} for the paper, the name and the seaplane. Six umbrellas in a hundred to send them, eight in a hundred to bring them back. The goat has expenses.`,
    offerOpts: n => [`Buy an island, sort of · ${n}`, "\"Is this legal?\"", "Not now"],
    legal: "*laughs without any sound for quite a long time* …Where were we.",
    names: ["Definitely Not Lulu Inc.", "Umbrellas & Umbrellas Ltd.", "The Kugel Foundation for Kugel"],
    nameAsk: "Every company needs a name. Something nobody would look at twice.",
    named: n => `"${n}." *writes it, blows on the ink* Beautiful. There is ONE copy. It goes in the mailbox, and you put it there yourself. There's a seaplane out back. Mind the goat.`,
    outBack: "Out back is Coney Island Avenue. The seaplane is behind the dumpster. Don't ask how he lands.",
    sums: ["A small umbrella", "A big umbrella", "A beach umbrella"], all: "Every umbrella I have",
    how: h => `How many umbrellas? There ${h ? `are ${h}` : "are none"} out there now.`,
    sent: n => `${n} umbrellas. *turns off the light, turns it on again* They're gone. Nobody can touch them. Not the judge, not the bills. Not you, without an appointment.`,
    broke: "You're a little short of umbrellas.",
    homeAsk: (h, b) => `All ${h}? You'd have ${b} in your hand. The goat keeps the rest.`,
    homeOpts: b => [`Bring it all home · ${b} back`, "Leave it there"],
    homeDone: "*slides an envelope across with one finger* Umbrellas. Dry ones. Don't open them indoors.",
    empty: "There's nothing out there but a goat. He sends regards.",
    boxes: ["Four hundred companies. Three hundred and ninety-one belong to a dentist. He's a very careful man.", "Box 212 is a horse. I can't say more. It's a GOOD horse."],
    loud: "*drops his pen* …SHHHH. *whispering* You've woken box forty.",
    frozen: "*won't look at her* I've never seen you before. I have never seen ANYBODY. Go talk to the man with the briefcase.",
    noPaper: "The goat has eaten your company. There's no paper, so there's no company, so there's no… umbrellas. I can print another. It costs what it costs.",
    paperOpts: n => [`A new paper · ${n} out of what's there`, "Fly out and talk to the goat", "Not now"],
    paperNew: "*prints* One copy. I put it in the box myself this time. I wore a hat. He ate the hat.",
    abroad: "", shut: "\"CLOSED. DON'T KNOCK. WE CAN HEAR YOU THINKING ABOUT IT.\"", label: "🤫 Mailboxes",
    bubble: ["*opens a drawer, looks in, closes it*", "*waters a plastic plant*", "*whispers to box 212*", "Did you hear a pen click? I heard a pen click."],
};
export const ISLE_L = {
    title: "🐐 THE ISLAND", tagline: "population: him", goat: "Kalman",
    first: "This is IT? This is the island? …I've had bigger sandwiches.", back: "Still here. Still one mailbox. He's put on weight.",
    box: "Put the paper in the mailbox", boxFull: "Read the mailbox", boxClose: "He's right behind me. If I open that box he eats a company.",
    posted: "*clank* …And that's my company. In a box. On a beach. With a goat looking at it.",
    bite: ["HEY! That was the DATE! …Fine. We were founded sometime.", "NOT THE SIGNATURE! That was the only part I understood!", "…He ate the whole thing. He's chewing my company."],
    gone: "So the paper's in the goat. *to the goat* You're a vault now. You're a vault with a beard.",
    pail: "Open his lunch pail", pailLine: "Somebody packs him a lunch. There's a NOTE in it. \"Be good. —F.\"", pailEmpty: "He licked it clean. He licked the note.",
    hat: "Throw him the hat", hatLine: "It's a nice hat, Kalman! It's STRAW! …He's having the brim first. He has manners.",
    sing: "Sing to him", singLine: ["*sings very badly* …He closed his eyes. I think it's the high notes.", "*sings the pizza commercial* He knows this one."],
    talk: "Scratch his chin", talkLine: ["*meh-eh-eh* He leans in. We have an understanding. I don't know what it is.", "He's the mayor here. And the bank. And the police. He's handling it well."],
    chair: "Sit in the chair", chairLine: ["No phone. No bills. No Ima. One minute of this and I'd confess to anything.", "This is what rich people pay for. Sitting. Near a goat."],
    plane: "Get in the seaplane", planeAsk: "The paper's still in my hand. The company isn't anywhere yet.", planeOpts: ["Go back and post it", "Give it to the goat and go home"],
    sign: ["1 ISLAND ROAD", "NO FLYERS"], tag: n => n, read: (n, h) => `"${n}." ${h ? `There are ${h} umbrellas in here, on paper.` : "Empty. An honest company."}`,
    newPaper: "He looks at the new paper. He looks at me. …He's FULL. Quick, before he isn't.",
    letters: { talks: "KVETCH 1450, just now: \"We're live with a goat, folks! Sir, whose island is it?\" \"Meh-eh-eh.\" \"…LULU? You heard it here first!\" — thought you should know. Mrs. Glick",
        ate: "*typed very small* The goat has eaten the only copy. He is in good health. You are not, on paper. Come see me. — F." },
    zeitlin: "I'm your accountant. I found out you own an island from a RADIO. I'm not angry. I'm adding it to the angry column.",
    head: { paper: n => `"DEFINITELY NOT HERS": ${n} HAS AN ISLAND. POPULATION: ONE GOAT. GOAT DECLINES TO COMMENT.`, talks: n => `GOAT TELLS ALL. ${n}'S ISLAND "MEH," SAYS SOLE RESIDENT.`, secretary: n => `SECRETARY ASKED TO BOOK A SEAPLANE. ASKS THE SHMOOZE WHY ${n} NEEDS ONE.` },
    row: "Your island", rowSub: h => (h ? `${h} coins, out of reach. Mostly.` : "Nothing there but Kalman."), rowEaten: "Kalman ate the only copy.", rowFound: "A man with a briefcase would like a word.", rowFrozen: "Sealed until the judge has spoken.",
    page: "What's there is safe from fines and bills, and it doesn't grow. Every day something may bring it out.", days: d => (d === 1 ? "one day" : d + " days"), office: "Mr. Feifer is on Avenue M, behind the mailboxes.",
};
/** 💼 AGENT ZIFFER, Department of Revenue & Regret. He follows her at a polite distance till she's ready. */
export const ZIF = {
    name: "Agent Ziffer", emoji: "💼", color: "#37474F",
    letter: { tax: "Ms. Bruck. My name is Ziffer, Department of Revenue & Regret. I was adding things up and there was an island left over. No rush. I'll find you.",
        paper: "Ms. Bruck. I read about your island. Lovely picture of the goat. I'll be by. Don't tidy up. — Ziffer, Revenue & Regret", talks: "Ms. Bruck. I heard the goat. I played it to my supervisor. He cried. I'll be by. — Ziffer, Revenue & Regret" },
    late: "Ms. Bruck. I walked behind you for days. My shoes are finished. I've written it all down, and I've given it to a judge. I'm sorry. I liked our walks. — Ziffer",
    follow: ["No rush!", "Don't mind me. I'm just walking. In the same direction. As you.", "Take your time! I have a sandwich!", "Lovely evening for a declaration.", "I'll be right here. Behind you. Respectfully."],
    hi: n => `Ms. Bruck. Ziffer. Revenue and Regret. *opens the briefcase, there's one sheet of paper in it* I have ONE question. There's an island, and there's a goat, and there's ${n}. Whose is that?`,
    hiAgain: "Ms. Bruck. *warmly* The island. Whenever you're ready.",
    opts: (n, e) => [`"Mine. I'll pay what I owe." · ${n}`, "\"What island?\"", `"You must be thirsty." (an envelope) · ${e}`, "\"It's the goat's money.\"", "\"Not now\""],
    paid: ["*stamps it, very softly* Do you know how often somebody just SAYS it? *blows his nose* I'm going to frame this. Here's a sticker.", "\"I PAID.\" It's a good sticker. I had them made. Nobody's ever gotten one."],
    broke: n => `It comes to ${n} more than the island has. *closes the briefcase* I can wait. I'm a waiter by nature.`,
    denyYes: "*looks at his paper* …It could be a coffee stain. It COULD be. It has a mailbox, but so do some stains. Good day, Ms. Bruck.",
    denyNo: "It's on your key ring, Ms. Bruck. The key says ISLAND. *sighs* I so wanted it to be a stain.",
    envYes: "*looks into the cup for a while* …What a good coffee. What was I holding? I was holding something. *he puts the briefcase down and walks away without it*",
    envNo: "Ms. Bruck. I have a sticker for people who pay, and I have THIS for people who don't. *it's another piece of paper* I'm very disappointed in the coffee.",
    goatGo: "The GOAT'S. *writes 'goat'* Then I'll have to interview the goat. I've never been on a seaplane. *he's trying not to smile*",
    goatWin: "Ms. Bruck. I interviewed your goat. He ate form 1, form 2, my tie and the pen. There's no file. I had a wonderful time. He says he's keeping some of it. Case closed. — Ziffer",
    goatTalk: "Ms. Bruck. The goat was very forthcoming. He nodded at your picture. TWICE. I've passed it to a judge. — Ziffer",
    not: "Of course. *closes the briefcase* I'll be behind you.",
    court: { guilty: "The judge has kept some of your umbrellas. The rest are in the envelope. I was never here. — F.", free: "\"Dismissed.\" *there's a small drawing of a goat dancing* Your island is open again. — F." },
};
/** What the court knows about these (ctx.law.addCharge). */
export const CHARGES = [
    { key: TAX.charge, name: TAX.charge, weight: 3,
        cop: ["There's an island with your name on it. Well. With \"Definitely Not\" and then your name on it.", "Revenue and Regret says hello. Mostly Regret."],
        lulu: ["It's a MAILBOX! How do you evade in a MAILBOX?!", "I want to speak to my goat!"],
        defense: "Your Honor, my client did not hide anything. She put it on a beach, in the open, next to a goat.",
        court: [
            { who: "AGENT ZIFFER", p: "rc_ziffer", text: "I walked behind her for days, Your Honor. She's a good walker. It's on form nine, under 'walks.'" },
            { who: "PROSECUTOR", p: "prosecutor", text: "The state calls the goat." },
            { who: "BAILIFF", p: "bailiff", text: "*reading* The goat has eaten the summons." },
            { who: "JUDGE", p: "judge", text: "The court will take that as a statement." },
        ], nudge: "none" },
    { key: TAX.bribe, name: TAX.bribe, weight: 3,
        cop: ["You tried to buy Ziffer? He eats the same sandwich every day. He can't be bought. He can barely be fed."],
        lulu: ["It was a COFFEE! With… extra sugar! In an envelope!"],
        defense: "Your Honor, my client was only worried about the agent's hydration.",
        court: [
            { who: "AGENT ZIFFER", p: "rc_ziffer", text: "It was a very good coffee, Your Honor. I want that written down. Then I looked under the lid." },
            { who: "JUDGE", p: "judge", text: "Decaf? …That's a separate charge." },
        ], nudge: "hurt" },
    { key: VEST.charge, name: VEST.charge, weight: 1,
        cop: ["Mrs. Wasserman says hello. She said it for twenty minutes.", "There's a vest with your name on it. It's getting dusty."],
        lulu: ["I was GOING to! My knees had plans!", "It was a very windy week for garbage!"],
        defense: "Your Honor, my client didn't skip it. She was letting the litter mature.",
        court: [
            { who: "MRS. WASSERMAN", p: "clerk", text: "I sat there, Your Honor. In the chair. With the vest on my LAP. Like a cat." },
            { who: "JUDGE", p: "judge", text: "*quietly* You left a woman holding a vest. The court needs a moment." },
        ], nudge: "hurt" },
    { key: "STUNT DOUBLE", name: LOLA.charge, weight: 2,
        cop: ["You're under arrest. Both of you. Which one of you is… just get in.", "We've already got you downtown. So this is awkward."],
        lulu: ["I can't be here! I'm over THERE!", "That's not me! …That's not me EITHER!"],
        defense: "Your Honor, my client was present at her community service. In spirit. And in a very good wig.",
        court: [
            { who: "BAILIFF", p: "bailiff", text: "The court calls Lulu Bruck. …The OTHER one." },
            { who: "LOLA", p: "rc_lola", text: "I'm Lola. I do her on weekdays. She told me to be myself, Your Honor, and I said, which one?" },
            { who: "JUDGE", p: "judge", text: "*looks from one to the other* The court would like to see them both walk. …Again. …Extraordinary." },
        ], nudge: "hurt" },
];
