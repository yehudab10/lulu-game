// features/richcrime — 🐐 RICH PEOPLE'S CRIMES (roadmap 94, ci/richcrime): every number, every word. Plan: 3d/docs/next/ci-richcrime.md.
// Nothing here ever pays coins: each road is a price, a risk or some bending over (rules.js; proven in scripts/tests3d/richcrimerules.js).

export const SWITCH = { on: true, vest: true };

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
    price: 90, perHour: 7, again: 1.35,              // what she costs · dearer each time (she has expenses: she's you)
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
/** What the court knows about these (ctx.law.addCharge). */
export const CHARGES = [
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
