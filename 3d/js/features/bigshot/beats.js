// features/bigshot/beats.js — 🕴️ what her people have to say, as data: one of them asks for a word (rules.js › nextBeat), ✋ on him, a short played
// talk, more than one ending. In order per person; `with` = needs that other one too (a jealous pair); `low` = only when he's unhappy.
//   { id, who, with?, low?, wave: what he says as she comes near, open: how he starts, q, a: [[button, { cost, mood, other, say, reply (the
//     other one's line), tale, react, does, end }]] }       mood 0 (looking at the job board) … 4 (would carry you too)
// No coin ever comes back. Nobody is hurt; nothing holy; no child, no animal as a joke's victim.

export const BEATS = [
    // ── 🕶️ Berish ──
    { id: "stroller", who: "berish", wave: "Boss. A word. Privately. Everybody else, face the wall.",
        open: "I searched a stroller. In my defense, it was SHAKING.",
        q: "It was a baby. He was asleep. Now the mother wants an apology, and the baby wants my badge.", a: [
            ["Apologize to her", { mood: 1, say: "I did it. She cried, I cried, the baby slept. We're having lunch Thursday.", react: { kind: 1 }, tale: "stroller", end: "sorry" }],
            ["Give him the badge", { mood: 1, say: "He's Junior Security now. He's very strict. He doesn't let ANYBODY near the bottle.", react: { kind: 1, wild: 1 }, tale: "junior", end: "badge" }],
            ["You did the right thing", { mood: -1, say: "I did? …Then why do I feel like this? *looks at his hands*", react: { feared: 1 }, end: "right" }]] },
    { id: "pigeons", who: "berish", wave: "Boss. It's nothing. It's something. It's nothing.",
        open: "There's a thing about me that isn't on Koppel's paper.",
        q: "It's pigeons. I can't. The NECK. The way they walk like they KNOW something.", a: [
            ["I'll never tell anyone", { mood: 2, say: "Nobody? Not even Feitel? …Okay. Okay. I would take a kugel for you, boss.", end: "secret" }],
            ["We'll walk past one together", { mood: 2, say: "*holds your sleeve* …It looked at me. I looked at it. It LEFT. BOSS. IT LEFT.", react: { kind: 1 }, tale: "pigeon", end: "brave" }],
            ["A bodyguard? Of PIGEONS?!", { mood: -2, say: "You said it louder than I said it. …It's fine. The whole avenue knows now. It's fine.", react: { wild: 1 }, tale: "pigeonLoud", end: "loud" }]] },
    { id: "guardguard", who: "berish", wave: "Boss, I did some math. I don't like the math.",
        open: "If I'm watching you, who's watching ME?",
        q: "I'm asking for a bodyguard. A small one. My cousin Mottel. He's five foot one, but he's ANGRY.", a: [
            ["Fine. Hire Mottel · 90 💰", { cost: 90, mood: 2, say: "MOTTEL! She said yes! Stand behind me! …Further! …Who's watching Mottel?", does: "mottel", tale: "guardguard", react: { wild: 1 }, end: "hired" }],
            ["I'll watch you", { mood: 2, say: "You'll… watch ME? *stands a little straighter* Nobody ever watched me.", react: { kind: 1 }, end: "her" }],
            ["No. It never ends", { mood: 0, say: "That's what Mottel said. He's smart for his size.", end: "no" }]] },

    // ── 🥤 Lemel ──
    { id: "sip", who: "lemel", wave: "I have to tell you something. I can't sleep. I can't EAT.",
        open: "Tuesday. It was hot. You were talking to a man about a lamp.",
        q: "I took a sip. One. Through YOUR straw. I've been carrying it ever since. Also the cup.", a: [
            ["Oh, Lemel. Have a sip", { mood: 2, say: "Openly?! On the STREET?! *sips. closes his eyes.* …Raspberry. So THAT'S what it is.", react: { kind: 1 }, tale: "sip", end: "share" }],
            ["Get a second cup · 15 💰", { cost: 15, mood: 2, say: "My OWN cup? With my NAME? …It says 'Leonard.' I don't care. I'm Leonard now.", does: "cup2", tale: "leonard", end: "cup" }],
            ["That was MY straw", { mood: -1, say: "I know. I know. I threw it in the river. Then I went back and apologized to the river.", end: "cold" }]] },
    { id: "hat", who: "lemel", wave: "Boss! Don't look yet! …Okay. You can look.",
        open: "I invented something. In my mother's garage. It's a hat with a place for the cup.",
        q: "So now nobody has to hold it. You just wear it. It works. …I just realized what I did.", a: [
            ["Hands are better, Lemel", { mood: 2, say: "THANK you. I'm burning the hat. …I'm giving the hat to my mother.", react: { kind: 1 }, end: "hands" }],
            ["You wear the hat", { mood: 1, say: "Me? Under it? With both hands FREE? *looks at his hands* What do people DO with these?", does: "hat", tale: "cuphat", react: { wild: 1 }, end: "hat" }],
            ["I'm wearing the hat", { mood: -1, say: "It looks good on you. It drips a little. I'll just… I'll walk here. With my hands.", tale: "cuphatHer", react: { wild: 1 }, end: "her" }]] },
    { id: "spill", who: "lemel", wave: "Before you hear it from somebody else: his shirt was ALREADY pink.",
        open: "I spilled. For the first time in four years.",
        q: "It was on Mr. Pincus. On the bench. He hasn't moved. He says he'll sit there until somebody important says sorry.", a: [
            ["Pay for the cleaning · 40 💰", { cost: 40, mood: 1, say: "He took it. He's still on the bench. It turns out he just lives like that.", react: { kind: 1 }, end: "paid" }],
            ["I'm important. Sorry, Pincus!", { mood: 2, say: "You yelled it across the AVENUE. He waved. He said, 'Who IS that?'", react: { kind: 1, wild: 1 }, tale: "sorryPincus", end: "yelled" }],
            ["Tell him who I am", { mood: -1, say: "I told him who you are. He said, 'And who am I? A towel?'", react: { feared: 1 }, end: "rank" }]] },

    // ── 😂 Feitel ──
    { id: "wrongman", who: "feitel", wave: "Heh. Boss. Heh. This one isn't funny.",
        open: "A man told you his car got towed. I laughed.",
        q: "It's my JOB. But he looked at me like I was a parking meter. He's by the bakery. He's telling people.", a: [
            ["Go and cry with him", { mood: 1, say: "I'm a laugher, boss, I don't have the… *thinks about a towed car* …oh no. Oh, that IS sad.", react: { kind: 1 }, tale: "feitelCried", end: "cry" }],
            ["Buy him a coffee · 10 💰", { cost: 10, mood: 1, say: "We had coffee. He told me about the car again. I bit the cup.", react: { kind: 1 }, end: "coffee" }],
            ["It WAS a little funny", { mood: 1, say: "RIGHT?! He'd parked it in front of the TOW TRUCK! HAAA!", react: { wild: 1 }, end: "funny" }]] },
    { id: "real", who: "feitel", wave: "Can I ask you something? Without the ha?",
        open: "I don't get any of them. The jokes. I never did.",
        q: "I hear the voice go up at the end, and I go. Tell me one slowly. I want to know what it's like.", a: [
            ["The kugel one, slowly", { mood: 2, say: "It felt… lumpy. Because a kugel IS lumpy. *very quietly* …heh. Oh. OH. It's in the NOSE!", tale: "realLaugh", react: { kind: 1 }, end: "kugel" }],
            ["You're the joke, Feitel", { mood: -2, say: "HAAA! …Oh. That one I got.", end: "mean" }],
            ["Nobody gets them", { mood: 2, say: "NOBODY? The whole room? All these years? *holds his chest* I'm NORMAL?", end: "nobody" }]] },
    { id: "avigail", who: "feitel", wave: "I got a phone call. I laughed at it, out of habit. It was serious.",
        open: "It's Avigail. She wants me to laugh for HER.",
        q: "She pays more. She has a list of when. It says 'giggle, 2 seconds.' What do I do?", a: [
            ["A raise · 80 💰", { cost: 80, mood: 2, say: "For ME? HAAAA! No, that's a real one. You can tell, I snorted.", end: "raise" }],
            ["Do what makes you happy", { mood: 2, say: "Happy? Nobody asks a laugher that. …I'll stay. Her jokes have FOOTNOTES.", react: { kind: 1 }, end: "free" }],
            ["Go, and laugh at the wrong time", { mood: 1, say: "I did one hour. She said 'My grandmother isn't well.' HAAAA! …I'm back.", tale: "feitelSpy", react: { wild: 1 }, end: "spy" }]] },

    // ── 🤷 What's-his-name ──
    { id: "whose", who: "nobody", wave: "There you are. I have it down for eleven o'clock.",
        open: "I need you to sign that I was here.",
        q: "It says 'Employer.' There's a line. The others all told me to ask somebody else.", a: [
            ["Sign it", { mood: 1, say: "*tears off the pink copy, eats it* Procedure.", end: "signed" }],
            ["What IS your job?", { mood: 0, say: "*looks behind him to see who you're asking* …Is this a test? Koppel said there'd be a test.", end: "asked" }],
            ["Sign it 'the mayor'", { mood: 1, say: "The mayor! Now it's OFFICIAL. City Hall sent back a parking spot. I don't have a car.", react: { crooked: 1 }, tale: "spot", end: "mayor" }]] },
    { id: "miracle", who: "nobody", wave: "Boss, stand there. No. There. Now wait.",
        open: "*looks at his clipboard. looks at the sky. takes one step to the left.*",
        q: "Eleven seconds ago there was a flowerpot coming down where you're standing. Don't ask me how I know. Ask me something.", a: [
            ["How did you KNOW?", { mood: 1, say: "It's on the list. *shows the list. It says: 11:04, FLOWERPOT.* Lunch is at twelve.", tale: "flowerpot", end: "list" }],
            ["Who dropped it?", { mood: 1, say: "Mrs. Birnbaum. She's very sorry. She says it was the good geranium.", end: "who" }],
            ["Is this your job?", { mood: 0, say: "This? No. This is a favor.", tale: "flowerpot", end: "favor" }]] },
    { id: "inspector", who: "nobody", wave: "I found my lanyard. We should talk.",
        open: "It was in the other jacket. It has a photo. It has a NAME.",
        q: "I'm from the Department of Buildings. I came to ask Koppel about a permit. In OCTOBER. Nobody told me to go home.", a: [
            ["You're one of us now", { mood: 2, say: "*takes off the lanyard, puts it in the plant* Good. I'll do what I did before. …What was that?", tale: "inspector", react: { kind: 1 }, end: "stay" }],
            ["And MY permits?", { mood: 1, say: "*flips pages* Yours are perfect. I did them in November. I thought that WAS my job.", react: { trusted: 1 }, tale: "inspector", end: "permits" }],
            ["Go home to your family", { mood: 1, say: "I have a family? *finds the photo behind the photo* I have a FAMILY! …I'll be back Monday.", react: { kind: 2 }, tale: "inspectorHome", end: "home" }]] },

    // ── they get jealous ──
    { id: "closer", who: "lemel", with: "feitel", wave: "Boss, tell HIM. Tell him whose elbow that is.",
        open: "Feitel walks on my side. My side is the CUP side.",
        q: "He says it's the laughing side. There's one side, boss. There's one of you. Who walks closer?", a: [
            ["Lemel", { mood: 2, other: -1, say: "HA! That's MY ha! I did the ha!", reply: "Ha. …See, now even that's taken.", end: "lemel" }],
            ["Feitel", { mood: -1, other: 2, say: "The cup heard that.", reply: "HAAAA! Closer! She said CLOSER! I'm in the PHOTOGRAPH!", end: "feitel" }],
            ["Race for it", { mood: 1, other: 1, does: "race", say: "To the corner? With a full CUP? …Fine. FINE. Hold my— no. I'll hold it.", reply: "HAAA! I'm going to laugh the whole way!", tale: "race", react: { wild: 1 }, end: "race" }]] },
    { id: "whobigger", who: "berish", with: "nobody", wave: "Boss, that man is standing where I stand.",
        open: "I do the standing. HE'S standing. If he's security, I should know. If he isn't, I should tackle him.",
        q: "I asked him for ID. He asked me for a form. I FILLED IT OUT, boss. I don't know why.", a: [
            ["He's security", { mood: 0, other: 1, say: "Fine. Then who's MORE security?", reply: "*writes: 'more security.' underlines it.*", end: "both" }],
            ["You're the only one, Berish", { mood: 2, other: -1, say: "*nods for a very long time*", reply: "That's fine. I was here before the wall, too.", end: "berish" }],
            ["What did the form say?", { mood: 1, other: 1, say: "'Height. Weight. Are you a bridge.' I said no. I had to think about it.", reply: "He's four pounds under a bridge.", tale: "bridge", end: "form" }]] },

    // ── one of them is unhappy: he talks ──
    { id: "sold", who: "*", low: true, wave: "Boss. Did you… happen to see a newspaper today? No reason.",
        open: "A lady with a pencil bought me a danish. I had TWO danishes.",
        q: "I may have said a few things. It's on page one. I didn't know they'd draw a PICTURE.", a: [
            ["Was the danish good?", { mood: 2, say: "…It was a little dry. You're not angry? They told me you'd be ANGRY. They had a headline ready!", react: { kind: 1 }, end: "forgave" }],
            ["Buy up the pile · 60 💰", { cost: 60, mood: 1, say: "We bought them all! Forty copies! …The lady printed forty more. She says you're her best customer.", does: "hush", end: "bought" }],
            ["You're fired", { say: "I figured. It's on page two.", does: "fire", end: "fired" }]] },
];
/** What the Shmooze runs when one of them talked (power's one scandal door): never worse than silly. */
export const HEADLINES = {
    berish: "BODYGUARD: \"SHE'S SCARED OF THE BASEMENT.\" SHE DOESN'T HAVE A BASEMENT.", lemel: "HEIRESS OF THE SIDEWALK DRINKS SODA THROUGH TWO STRAWS, SAYS CUP MAN",
    feitel: "\"THEY WEREN'T ALL FUNNY\": HER LAUGHER TELLS ALL, THEN LAUGHS", nobody: "MAN WHO WORKS FOR LULU: \"I WORK FOR LULU?\"",
};
