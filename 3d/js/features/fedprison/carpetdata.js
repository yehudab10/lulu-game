// features/fedprison/carpetdata.js — 🧶 THE CARPET JOB (the big scheme: plotted inside over a few prison days, played OUTSIDE at
// robbery's casino cage on count night). Every number and line; the maths is carpetrules.js, the glue carpet.js.
//
// The plan (a heist film told by men who fold towels): Sal knows how the cage counts → Yossel draws the badge of a CARPET
// INSPECTOR → Hershy fills in the form for one rolled carpet → Marty keeps the floor man on the phone. The count goes home in
// the carpet. Every piece is a choice, can be left out, and costs a cut or a risk; what they TELL her inside is what the man
// at the cage asks her outside. A gamble (golden rule 5 › Corruption may pay): once a plan, a plan needs a sentence, count
// night is one night a week, and a casino that has met one carpet inspector looks hard at the next (`famous`).
export const CARPET = {
    icon: "🧶", name: "The carpet job",
    whisper: { p: 0.08, more: 0.12, max: 0.8 },        // a CO overhears: p + more × the whispers she already did this prison day
    search: { p: 0.15, more: 0.15, nose: 0.65, days: 10 },   // the evening cell search while there's a NAPKIN (p + more × today's whispers)
    base: 0.58,                                         // the idea alone: a girl and a carpet
    pass: [0, 0.1, 0.2],                                // Yossel: none · a quick badge · a masterpiece
    page: 0.1,                                          // Hershy's form for one carpet
    phone: 0.07,                                        // Marty keeps the floor man on the phone
    rehearsed: 0.06, rehearseFlop: 0.25,                // rolled a towel like a carpet (and it may unroll at CO Pinsky's feet)
    rumor: 0.06,                                        // Marty was told "what carpet?" — he tells everybody
    named: 0.12,                                        // + per one of the crew she named to the agent (and his piece is gone)
    slip: 0.13,                                         // + per wrong answer at the cage
    greedy: 0.08, half: 0.6,                             // the whole count bulges · half of it is a flat carpet
    famous: 0.18, forget: 0.02,                         // + per carpet job before (the casino forgets this much a real day)
    cut: { sal: 0.1, yossel: [0, 0.05, 0.08], hershy: 0.06, marty: 0.06 },
    eye: 0.6, eyePass: [0.6, 0.45, 0.3],                // the eye in the sky gets her face (a badge pulled low hides some of it)
    eat: 0.7,                                           // 🍴 she eats the badge before they find it
    charge: "IMPERSONATING A CARPET INSPECTOR (FORGED BADGE)",
    ink: ["coffee", "stamps"],                          // what a masterpiece takes out of her commissary bag
};
/** What they tell her inside and the cage asks outside (one of each a plan). */
export const FACTS = {
    badge: ["Inspector Pearl Underlay", "Inspector Shaggy Berber", "Inspector Rhoda Runner"],
    pile: ["eleven and a quarter", "nine and a half", "fourteen, brushed"],
    copy: ["the pink copy", "the yellow copy", "the blue copy"],
};
export const L = {
    row: { sal: "🧶 Something bigger…", yossel: "🧶 The badge", hershy: "🧶 The carpet's paperwork", hershy2: "🧺 Rehearse with the towels", marty: "🧶 Is Marty in?" },
    sal: {
        pitch: "I kept the books for a casino. Resorts Whirled. Once a week, after midnight, they count everything in one cage. *leans in* You know what nobody ever stops? A person carrying a carpet.",
        again: "Another carpet? They've MET a carpet, kid. The man at the cage checks every rug now. …It could still work. Carpets are timeless.",
        opts: ["🧻 I'm in. Draw it on a napkin", "🧠 I'm in. No napkins", "Not for me"],
        napkin: "*draws a cage, a carpet and a very small you* There. Every heist needs a napkin. Don't let Pinsky find the napkin.",
        head: "Smart. Paper talks. *taps your forehead* In there. And don't let it out the ears.",
        fact: f => `One thing. He'll ask how high the pile is. Regulation is ${f} millimetres. Say it bored. Inspectors are bored.`,
        crew: "You'll want a badge: Yossel, in the library. Paperwork: Hershy, in the laundry. And Marty… Marty can talk on a phone.",
        recap: (f, who) => `${f} millimetres. Bored. So far it's you, me${who}. My end is ten on the hundred.`,
    },
    yossel: {
        pitch: "A carpet inspector. *closes his eyes* I see an eagle. The eagle is holding a tape measure. Quick, or beautiful?",
        opts: ["⚡ Quick (he keeps 5 of every 100)", "🎨 A masterpiece (he keeps 8, and wants a coffee and stamps)", "Not now"],
        upgrade: ["🎨 Make it a masterpiece (a coffee and stamps)", "Not now"],
        more: "It's fine. It's a FINE badge. *looks at it like it owes him money* It could be beautiful.",
        need: "For a masterpiece I need a coffee and stamps. The coffee is the ink. The stamps are the eagle. The commissary has both.",
        quick: "Done. Don't let anybody look at it. Or near it.",
        best: "*blows on it* The eagle has feelings now. I put them in with a toothpick. It's rice paper, by the way. In case you have to eat it.",
        fact: f => `Your name is ${f}. Say it like your mother gave it to you.`,
        recap: f => `${f}. Don't say "Lulu". People always say their own name. It's a tragedy.`,
    },
    hershy: {
        pitch: "One carpet, rolled, used, sad. I'll write it a form in three colors. I keep six of every hundred. The carpet will have better papers than me.",
        opts: ["📋 Write it up", "Not now"],
        fact: f => `He keeps one copy. Give him ${f}. The other two you walk out with, like you're angry at them.`,
        recap: f => `${f[0].toUpperCase()}${f.slice(1)}. Not the others. The others are load-bearing.`,
        rehearse: "*rolls a towel, puts a sock in it* You're the inspector. The sock is the money. Go. Slower. Carpets have dignity.",
        good: "That's it! I didn't see the sock. I KNEW about the sock and I didn't see it.",
        flop: "*the towel unrolls across the floor to a pair of shiny shoes* …Bruck. Why is there a sock in that towel?",
        did: "You're ready. Any more rehearsing and the towel will want a cut.",
    },
    marty: {
        pitch: "I hear there's a carpet. I hear things. I can keep a floor man on the phone for an HOUR. I once kept a judge on for two. I take six of every hundred.",
        opts: ["📞 You're in", "🙄 What carpet?", "Not now"],
        in: "Beautiful. I'll be his cousin from the bank. Everybody has a cousin from the bank.",
        out: "\"What carpet.\" *writes it down* Okay. I'll just ask everybody else what carpet.",
        recap: "I'm warming up my cousin voice. *deeper* \"Hello, it's your cousin.\" See?",
        sulk: "I'm not talking about the carpet. I've been told there's no carpet. I've told EVERYBODY there's no carpet.",
    },
    overheard: "*CO Pinsky leans in* What carpet, Bruck? There's no carpet here. It's LINOLEUM. A write-up and {d} more days.",
    search: {
        ask: "Cell check. *picks something up* What's this, Bruck? There's a napkin with a CASINO on it.",
        opts: ["🍴 Eat the napkin", "🤧 Blow my nose in it", "🫳 Hand it over"],
        ate: "*chews* …It's a snack. *swallows a whole casino* I still remember most of it.",
        nose: "*HOOOONK* …Would you like it back? \"No. No, you keep that.\" The plan is damp. The plan lives.",
        noseNo: "*Pinsky puts on a glove* Nineteen years, Bruck. You think that's the worst napkin I've picked up?",
        found: "\"It's… a floor plan of my feelings.\" A write-up, {d} more days, and there goes the badge.",
    },
    out: { from: "Sal Moskowitz", msg: night => `Kid. You're out. The carpet's waiting. The next count is ${night}, after midnight. The side door of the cage. Bring the face of somebody who measures things. — Sal` },
    // ── at the cage ──
    cage: {
        row: "🧶 \"Carpet inspection.\"",
        thin: "It's not count night. The carpet would be mostly carpet.", thinOpts: ["🧶 Do it anyway", "↩️ Come back on count night"],
        hello: "Carpet inspection. Nobody panic. *kneels, sniffs the carpet, shakes head very slowly*",
        badgeAsk: "*Mr. Weintraub lowers his crossword* Inspection. Of the CARPET. And you are?",
        badgeNo: "*Mr. Weintraub lowers his crossword* Where's your badge? \"…At the cleaner's. Like this carpet should be.\" Hm.",
        pileAsk: "Wait. If you're an inspector. How high is the pile supposed to be?", unit: "{f} millimetres",
        right: ["*yawns it* …He believes the yawn.", "He writes it down. He actually writes it down."],
        wrong: ["*a long look* …That's not what the last one said.", "He underlines something. Twice."],
        loadAsk: "I roll the carpet. The count's right there on the cart. How much carpet is this?",
        load: ["💰 All of it (a very fat carpet)", "🤏 Half (a normal carpet)"],
        copyAsk: "Paperwork. *holds out his hand without looking up* My copy?",
        phone: "*behind him, the floor man is on the phone* \"No, I DO remember you. …Which side of the family?\"",
        go: "*lifts one end. It jingles.* …New underlay. Very modern.",
        no: ["*the carpet unrolls. Slowly. All the way to the slot machines.* …SECURITY!", "Lady, there's a coin falling out of your carpet. There's ANOTHER coin. SECURITY!"],
        badgeQ: "Security's coming. The badge is still in my pocket.", badgeOpts: ["🍴 Eat the badge", "🫡 \"I AM the carpet inspector!\""],
        ate: "*crunch* …Rice paper. Thank you, Yossel.", ateNo: "*chewing* It's not… going… down. *security holds out a napkin*",
        proud: "\"Then you'll know our carpet's TILE in that corner.\" …It is. It is tile.",
        ok: ["Out the side door with an armful of carpet. Nobody stopped me. Somebody held the door.", "He held the door. He said \"heavy?\" I said \"wool.\""],
    },
    won: { from: "Sal Moskowitz", msg: (n, c) => `Kid. I heard a carpet left the building. The crew's end is out already (${c}). Yours is ${n}, and it's hot, so wash it. The guys clapped at dinner. Pinsky thinks it was the meatloaf. — Sal` },
    lost: { from: "Sal Moskowitz", msg: "Kid. We heard. It unrolled. It happens to the best carpets. We're not angry. Yossel's a little angry. — Sal" },
};
