// features/apartments/lines.js — what people say in the Parkway Arms. Plain, short, one breath each.
export const SUPER = {
    name: "Kaminer", full: "Kaminer, the super", emoji: "🔑",
    hello: ["You looking for somebody? They're upstairs. Everybody's upstairs.", "Wipe your feet. I just did the floor. In March.", "The elevator works. Don't look at me like that. It works."],
    talk: [
        "Eleven years I'm the super. Nobody ever called me super.",
        "If the boiler bangs, that's fine. If it stops banging, call me.",
        "There's no thirteen. You go from twelve to fourteen. Don't ask the elevator, it's sensitive.",
        "Mrs. Adler says the lobby smells like paint. I painted it in 1998. Now she smells it.",
        "Your package? It says delivered. It doesn't say to who.",
        "Somebody took the lightbulb from nine. I know who. I'm waiting.",
        "Penthouse? I bring the mail to the door. The door says thank you.",
        "Don't hold the elevator. People hold it, it gets ideas.",
    ],
    shabbos: ["Good Shabbos. The elevator goes by itself today. It stops everywhere. So does Mrs. Adler.", "Good Shabbos. No keys, no mail, no boiler. If it bangs, it bangs."],
    key: a => `${a}.`,
    /** Once, in passing: the apartment she has is another one now (gift.js). */
    renum: a => `They changed the numbers on the doors. The board voted. You're ${a} now. Same key.`,
    cheap: (label, n) => [`${label} is empty. ${n} coins. That's the cheapest door in Midwood, and it comes with me.`, `You need a place? ${label}. ${n}. The realtor will tell you it's cozy. It's small. It's fine.`],
    growing: ["They're adding a floor. Everybody's in, so the building got taller. The crane is on the roof. Don't tell the elevator yet.", "You hear that? That's the new floor. The board voted for a floor or a garden. Mrs. Adler counted the votes."],
    backAsk: "You gave me the key back. It's still on the board. You want it? One coin.", backYes: "🔑 Yes. One coin", backNo: "✖ Not now", backPoor: "You don't have one coin? Come back with one coin. I'll wait. I'm the super.",
};
/** Who rides along: a figure, its colors, one line. Not every ride. */
export const RIDERS = [
    { id: "bubby", key: "npcWoman", name: "Mrs. Adler", colors: { Shirt: "#7B5EA7", Top: "#7B5EA7", Hair: "#B9B4AE" }, lines: ["What floor? I'm not nosy. I'm on the board.", "Somebody jumped in here in 1974. We still talk about it.", "You're the one with the shoes. I live under you. Under everybody."] },
    { id: "plant", key: "npcMan", name: "The man from six", colors: { Shirt: "#4E7D4A", Top: "#4E7D4A", Hair: "#4A3425" }, lines: ["I pressed all the buttons. By accident. I'm going to look at the ceiling now.", "The couch didn't fit. I'm bringing it up in parts. This is a leg.", "Nineteen years I live here. I never saw who's up top. I saw a hat once."] },
    { id: "kid", key: "npcKid", name: "A kid", colors: { Shirt: "#E07B39", Top: "#E07B39", Hair: "#5B3A22" }, lines: ["I'm not supposed to talk to strangers. What floor are you?", "I've been in here since lunch. It's better than my room.", "If you jump when it stops you get taller. It didn't work yet."] },
    { id: "one", key: "npcWoman", name: "The lady from two", colors: { Shirt: "#2F6F8F", Top: "#2F6F8F", Hair: "#2B1B14" }, lines: ["I'm going one floor. Don't say anything.", "You said hello. You must be new.", "It smells like soup. Every floor. Nobody admits to soup."] },
    { id: "back", key: "npcMan", name: "The man who faces the wall", colors: { Shirt: "#59606B", Top: "#59606B", Hair: "#2A2420" }, back: true, lines: ["I like to face this way. Keeps people honest.", "Is it my floor? Nobody ever tells me."] },
];
export const LULU = {
    phDoor: ["No name, no mat, no newspaper. Somebody rich lives here.", "I can hear a piano. Now I can't. It heard me."],
    closet: ["Mops."],
    knock: ["Nobody home. Or they're standing very still.", "I hear a TV. The TV hears me too.", "Somebody said \"Shh.\" That's not nobody."],
    here: "I'm already here.",
    mail: ["Not my box. It has somebody's coupon in it. A good coupon.", "A hundred and sixty-eight little doors. Somebody has a key to one of these and doesn't know it."],
    mine: ["Empty. My own box, and it's empty. I love it.", "A menu, a menu, a menu, and a letter for the man before me. He also got menus."],
    theirs: n => [`${n} lives here. Nobody's home. Nice mat.`, `${n}'s door. I'll wave at the peephole.`],
    sold: ["It doesn't say FOR SALE. That's how you know they're home.", "Somebody lives here. I can hear them not opening."],

};
/** What a floor smells like: she says it the first time she gets off there. */
export const SMELL = ["Soup. Definitely soup.", "It smells like a new carpet and an old argument.", "Somebody's frying onions. I love this floor.", "This floor smells like floor.", "Mothballs. And under the mothballs, more mothballs.", "Cinnamon! Who has cinnamon? I need to know their name.", "It smells like somebody painted a cat.", "Fish. It's Thursday somewhere.", "Laundry. Clean laundry. I'm going to stand here for a minute.", "Coffee. Strong coffee. A lawyer lives here."];
