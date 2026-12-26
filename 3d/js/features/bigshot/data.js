// features/bigshot/data.js — 🕴️ DO YOU KNOW WHO I AM? (roadmap 99, ci/bigshot): every number and every line of the entourage.
// Plan + what's decided: 3d/docs/next/ci-bigshot.md. The joke is on HER for needing them; they are working people with a Tuesday.
// Cartoon; made-up people; nobody is ever pushed or hurt; nothing on Shabbos / Yom Tov; nothing in Dina's mode. American spelling.

import { restWord } from "../seasons/restword.js";
/** `?bigshot=0` off for a page; tests: &enable=…bigshot. */
export const SWITCH = { on: true };

export const TUNE = {
    // ── how they walk ──
    crumb: 0.3, trail: 60,          // m between two crumbs of her path · how many are kept
    file: 5.6, fileGap: 0.95,       // m behind her along her own path when there's no room beside her (out of the lens' way) · from one to the next
    vmax: 7.4, near: 0.95,          // m/s they can run · nobody of hers stands closer to her than this
    probe: 0.28,                    // s between two looks at whether a man's place beside her is free
    shy: 0.75, shyGap: 9,           // she walks at one of them this close → he jumps aside and apologizes, at most every … s
    away: 34,                       // m: further than this from her → he's put behind her again
    // ── rooms ──
    roomArea: 55, roomMany: 130,    // m² of floor: from here one comes in with her · from here two
    // ── the second car ──
    carGap: 13.5, carMin: 11.5, carLost: 90,      // m behind her (its middle to hers): behind the lens too, so it never fills the picture
    leadEvery: [28, 55], leadFor: [18, 27], leadBy: 12, leadFrom: 11,      // on the highway Berish goes first for a while, in the other lane: s between · s for · m ahead · from m/s
    // ── talking ──
    first: 100, gap: 420,           // s of play before one of them has something to say after he's hired · between two
    chatter: [26, 48],              // s between two things they say by themselves
    spot: 0.85,                     // Berish sees a pickpocket before the pickpocket sees her: how often
    dmv: 0.35,                      // how much better cutting a line goes with a man in a black suit beside her
    sipRest: 150,                   // s until the cup is full again
    // ── money ──
    sign: 3,                        // days' wages when he starts
    moodMax: 4, start: 2,
    // ── not paid ──
    grumble: 1, leaveAt: 2,         // Mr. Zeitlin's weeks behind: they grumble · they go (one a played day, the unhappiest first)
    spoons: 160,                    // what he wants for her own silverware
};

/** The four. wage = coins a played day. look: spawnPerson(key, { colors, scale }). side/ahead: his place beside her (m). */
export const PEOPLE = {
    berish: { name: "Big Berish", short: "Berish", job: "bodyguard", emoji: "🕶️", color: "#37474F", wage: 120,
        look: { key: "npcMan", colors: { Top: "#262A35", Bottom: "#1E212A", Hair: "#1B1410" }, scale: 1.16 }, side: -1.5, ahead: 1.35 },
    lemel: { name: "Lemel", short: "Lemel", job: "carries her drink", emoji: "🥤", color: "#C2185B", wage: 60,
        look: { key: "npcMan", colors: { Top: "#F48FB1", Bottom: "#4E342E", Hair: "#8D5A33" }, scale: 0.95 }, side: 1.3, ahead: 0.95 },
    feitel: { name: "Feitel", short: "Feitel", job: "laughs at her jokes", emoji: "😂", color: "#EF6C00", wage: 50,
        look: { key: "npcMan", colors: { Top: "#F9A825", Bottom: "#1B5E20", Hair: "#5D4037" }, scale: 1.0 }, side: -2.2, ahead: 0.3 },
    nobody: { name: "What's-his-name", short: "What's-his-name", job: "nobody remembers", emoji: "🤷", color: "#607D8B", wage: 75,
        look: { key: "npcMan", colors: { Top: "#90A4AE", Bottom: "#546E7A", Hair: "#9E9E9E" }, scale: 1.02 }, side: 2.15, ahead: 0.25 },
};
export const ORDER = ["berish", "lemel", "feitel", "nobody"];
/** What everybody calls the fourth one: a different name every time. */
export const CALLED = ["Gimpel", "Todros", "Mr. Eh", "Kopel's cousin", "You There", "Lipman", "Anshel", "Hirschel", "the tall one", "Fulke"];
/** What he is carrying today. */
export const CARRIES = ["ladder", "cone", "plant", "umbrella", "clipboard"];

// ── 🗂️ Mr. Koppel ──
export const KOPPEL = {
    name: "Mr. Koppel", emoji: "🗂️", color: "#6A1B9A", look: { key: "npcMan", colors: { Top: "#6A1B9A", Bottom: "#212121", Hair: "#BDBDBD" }, scale: 1.0 },
    sign: ["KOPPEL'S", "PEOPLE", "people for people"], label: "💬 Mr. Koppel",
    pin: "Koppel's People", pinHint: "a man who has a man for everything",
    // (he sees her coming: what he shouts depends on her pocket)
    hail: { poor: ["Everybody starts with one man. Some start with half a man. Think about it.", "No, no, don't look at me. Look at yourself. Who's CARRYING that?"],
        rich: ["You're holding your own DRINK? In the STREET?", "Miss! Who's walking behind you? NOBODY? On Avenue J?!", "I see a very important person. I don't see her people."],
        has: ["How are my boys? Are they eating?", "They look good behind you. You look better in front of them."] },
    hello: "Koppel. People for people. You walk in alone, you're a girl. You walk in with four men, everybody asks who died. Who do you want?",
    again: "Back again! Nobody ever stops at one. Who do you want?",
    row: (p, n) => `${p.emoji} ${{ berish: "A bodyguard", lemel: "A man for my drink", feitel: "A man who laughs", nobody: "What does HE do?" }[p.id]} · ${n} 💰`,
    let: "I want to let one go", who: "Which one? Don't point. They're sensitive.", bye: "‹ Not now",
    none: "That's all of them. You have all my people. I'm just a man with a sign now.",
    broke: "Three days in advance. It's not me. It's their mothers.",
    wage: n => `Three days now. After that ${n} a day, Mr. Zeitlin puts it on your bills. If you don't have a Mr. Zeitlin, you'll have a Mr. Zeitlin.`,
    whistle: "*whistles* Come, come. Stand straight.", get closed() { return restWord("🗂️ KOPPEL: home for Shabbos"); },
    fired: p => `${p.short} takes it well. He asks if he can keep walking behind you until the corner.`,
};

/** The audition: he comes over and shows what he can do. ask → two answers; she hires him or doesn't. */
export const TRY = {
    berish: { act: "look", hi: "Berish. I protect. I look left, I look right. Then I look left again, because they expect right.",
        a: [["What if somebody attacks me?", "I stand there. In eleven years nobody ever finished walking up to me."], ["What are you afraid of?", "Nothing. …Next question. …It isn't pigeons."]] },
    lemel: { act: "show", hi: "Lemel. I carry the drink. Both hands. Four years, not one drop. The straw always faces you.",
        a: [["Couldn't I just hold it?", "You COULD. You could also cut your own hair."], ["What if YOU get thirsty?", "*looks at the cup. looks away.* I've made my peace with that."]] },
    feitel: { act: "laugh", hi: "Feitel. Say something. Anything.",
        a: [["Hello?", "HA! *HELLO!* Oh, that's… I have to sit down. HELLO, she says!"], ["My car is in the shop.", "HAAA! In the SHOP! Stop, stop, I have a condition!"]] },
    nobody: { act: "nod", hi: "Shalom. I'm the… *looks at his clipboard* …yes. That's me.",
        a: [["And what do you do?", "What do I DO? *laughs, writes something down* She's good. I like her."], ["Koppel, what does he do?", "Koppel looks at him for a long time. \"He came with the desk.\""]] },
};
export const HIRE = { yes: n => `He starts now · ${n} 💰`, no: "‹ He's not for me", in: { berish: "I'm behind you. I'm also in front of you. I'm working on being beside you.", lemel: "It's a raspberry seltzer. It's always a raspberry seltzer.", feitel: "She HIRED me! HAAA! That's not even the joke!", nobody: "Good. I'll do what I did before." } };

// ── what they say by themselves (one at a time, never over somebody else) ──
export const CHAT = {
    berish: { any: ["Stay close. I don't like that mailbox.", "Lady with a stroller, two o'clock. Keep walking.", "I checked the sidewalk. It goes on.", "That man said good morning. WHY?", "Clear. …Clear. …A cat. …Clear."],
        room: ["One door. Two windows. One plate of rugelach. I've got the rugelach.", "I'll stand here. Pretend I'm a closet."], pigeon: ["Is that a— no. It's a bag. It's just a bag.", "Boss. On the wire. There's six of them. They're LOOKING."],
        pet: ["I ran a check on your animal. He's hiding something. A sock."], car: ["I drive. I also sit in the back and protect the driver."] },
    lemel: { any: ["Sip? No? I'll ask again.", "The bubbles are down to forty percent. Don't panic.", "I dreamed I dropped it. I woke up standing.", "Somebody bumped my elbow. We're FINE. We're all fine."],
        room: ["Do you have a coaster? A bigger coaster?"], rain: ["There's RAIN in it. Nobody told me about rain."] },
    feitel: { any: ["HA! …Sorry. I thought you said something.", "HAAA! The way you walked there! Classic!", "Heh. Heh heh. *checks his watch* Heh.", "You breathed in like you had a good one. I got excited."],
        room: ["HA! …It echoes in here. I sound like more people."], jail: ["…I'm not laughing. This is me not laughing."] },
    nobody: { any: ["Mm-hm. Mm-hm. *writes it down*", "Don't mind me.", "Thursday. Definitely by Thursday.", "I'll need a signature on that. Not yours.", "*measures the sidewalk* Interesting."],
        room: ["*looks up at the ceiling* Who approved that?"] },
};
/** She turns around and walks into her own people. */
export const SORRY = ["Oh! Sorry. You go. No, YOU go.", "Sorry, sorry. Were you coming back?", "Excuse me, boss.", "She's turning around! Everybody turn around!", "My foot. It's fine. I have another one."];
/** Somebody on the sidewalk, about the five of them. */
export const STREET = ["Who IS that? Is that somebody?", "Is she running for something?", "Four men and one cup. I've seen everything now.", "Excuse me, is this a tour?", "Five people, and I can't get past with a STROLLER."];
/** Berish saw him first. */
export const FOIL = { berish: ["You. In the beanie. Hands out of your future.", "I see you. I see your hands. I see what you had for lunch."], thief: ["There's a WALL next to her. The wall can talk.", "Nope. Nope. That's not a man, that's a door."], lulu: ["Berish! You SAW him!", "Okay. That's what the money is for."] };
export const PARTS = ["*Berish clears his throat* …Look at that. The line had somewhere to be."];

// ── ✋ on one of them ──
export const DO = {
    berish: { label: "Ask Berish if it's safe", say: ["No.", "Is ANYTHING safe? …Yeah, it's safe.", "I had a look. It's a hydrant. It's on our side."] },
    lemel: { label: "Have a sip", low: "Lemel is getting a refill", say: ["Aah. Raspberry.", "Still cold! How is it still COLD?"], him: ["She DRANK! It's working! Everything is working!", "Eleven steps for that. Worth it."], empty: "It's empty. Give me two minutes and a store." },
    feitel: { label: "Tell a joke", jokes: ["Why did the kugel go to the doctor? It felt lumpy.", "I told my car a secret. It leaked.", "My mother's advice? It comes with soup.", "I parked in Brooklyn once. That's it. That's the joke.", "How many aunts does it take to change a light bulb? Don't worry, she'll sit in the dark."],
        ha: ["HAAAA! LUMPY! …I don't get it. HAAAA!", "HA HA HA! I have to hold a wall! Whose wall is this?!", "OH! Oh, that's going to hurt tomorrow!", "HAAA! *wipes his eyes* That's four coins' worth right there."], street: ["Is he all right?", "What did she say? What did she SAY?", "I laughed because he laughed. Now I'm upset."] },
    nobody: { label: "Ask what he does", say: ["What do I do! *shows the clipboard. It says: THE CLIPBOARD.*", "I could tell you, but then somebody else would have to do it.", "The same as yesterday. Why, did somebody complain?", "You hired me, boss. I assumed YOU knew."] },
};
export const GONE = { fired: { berish: "I'll watch you from further away.", lemel: "Who's going to… no. No, here. *hands her the cup* Both hands.", feitel: "Ha. …That one was real.", nobody: "Fired? From WHAT?" } };

// ── not paid ──
export const UNPAID = {
    grumble: { berish: "Boss, my mother asked if the check is in the mail. I said I'd protect the mailbox.", lemel: "I'm down to one straw. I'm just saying. One straw.", feitel: "Ha. Ha. That's what it sounds like without a paycheck.", nobody: "I haven't been paid either. I think. Was I ever paid?" },
    bye: "We talked about it. We like you. We don't like Mr. Zeitlin's voice when he says \"next week.\" We took the silverware. For the bus.",
    ima: "LULU. I opened the drawer to set the table. There is ONE fork. It's the bent one. Where are my spoons?",
    found: "Spoons! Forks! Barely any soup on them! …Oh. Hello, boss.",
    ask: n => `It's a fair price. They're nice spoons. You have good taste. Well, your mother does.`,
    a: [["Buy my own spoons back · {n} 💰", "Thank you for shopping. I put in the good ladle. That one I was going to keep.", { cost: true, end: "bought" }],
        ["Pay what I owed you, and come back · {w} 💰", "…With the back pay? *folds up the table* Boys! She's GOOD for it! Somebody get the cup!", { wages: true, end: "back" }],
        ["Keep them. You earned them", "You're not even YELLING? Now I feel terrible. Take the ladle. Take it. I can't look at it.", { end: "kept", react: { kind: 2, trusted: 1 } }],
        ["📞 I'm calling the Shomrim", "The SHOMRIM? Over SPOONS? …Take them. Take them! I have a wedding on Sunday!", { end: "shomrim", react: { feared: 1 } }]],
    imaBack: { bought: "The spoons are back. They're CLEANER. I don't want to know. …Who polished them?", back: "The spoons are back and there are men in my kitchen. The big one is drying.", kept: "You let them KEEP the… You have a good heart and we will be eating soup with a fork.", shomrim: "Moishe from the Shomrim brought back my spoons. With a siren. The whole block saw our cutlery." },
};

// ── the bills ──
export const BILL = n => `The people who follow you · ${n} day${n === 1 ? "" : "s"}`;
