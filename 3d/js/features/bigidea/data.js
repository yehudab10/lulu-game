// features/bigidea/data.js — 📐 the switch, the clock and the screen's own words (roadmap 88). The blocks are blocks.js.
/** `?bigidea=0` turns it off for a page. */
export const SWITCH = { on: true };
export const CLOCK = {
    first: 45,                             // seconds of play till the first answer comes after she starts something
    // (…and a beat while people are still fighting about it: ideas.js › PACE, by its size)
    calm: 900,                             // …and once it stands (a morning / an evening)
};
export const PURSE = { start: 3000, income: 110, most: 12000, from: "midwood" };      // the TOWN's money (never hers): what comes in each calm beat
export const KEEP = { over: 6, news: 24 };                                             // ended ideas / lines of news remembered
export const UI = {
    row: "The big idea", rowSub: "Do something nobody's done before", title: "I'm going to…",
    sure: "Do it", anyway: "Do it anyway", taken: "Something's standing there already.", dice: "Surprise me", other: "Another one", more: "More", back: "Back", mine: "What I've started", fresh: "Have a new idea", three: "Three ideas for today", theirs: "Somebody else's idea",
    yes: "For it", no: "Against it", risk: "What could go wrong",
    broke: "You can't afford that yet.", brokeTown: "The town hasn't got that much.", twice: "You're already doing that.", needs: "That one has to be built first.",
    holy: "Not today. It'll keep till after Shabbos.",
    slot: { do: "Do what?", what: "Do it to what?", where: "Where?", how: "How will you get it done?" },
    size: ["Very small", "Regular size", "Very big"], tue: "Only on Tuesdays", tueOff: "Every day",
    told: { from: "Ima", start: ["{name} is telling everybody about {gist}. Not nicely. Go and talk. Wear a sweater.", "The whole building's talking about {gist}. {name} is the loud one. Do something, mamaleh.", "I heard it from the fish man: {name} is against {gist}. You have time. Don't wait for all of it."],
        losing: ["They're winning, about {gist}. I didn't raise you to let {name} win.", "It's not looking good for {gist}. Go NOW. The soup will wait."] },
    wait: "One second. Somebody's still talking.", signed: (y, n) => [y ? `${y} ${y === 1 ? "person" : "people"} signed for it` : "", n ? `${n} signed against it` : ""].filter(Boolean).join(", ") + ".",
    kept: "Nobody paid for it any more, so it stopped.",
    began: ["It's out there now. Listen.", "You said it out loud. There's no putting it back.", "Somebody's already heard. It was a quiet street."],
};
/** The paper's headline for each verb. {X} = the thing, {T} = the town. */
export const HEADS = {
    fund: "WHO'S PAYING FOR {X}? SHE IS.", open: "{X} OPENS. LINE GOES AROUND LIPA.", build: "SOMEBODY'S BUILDING {X}. NOBODY'S SURPRISED ANY MORE.",
    freeze: "{X}: FROZEN. SO ARE SOME FACES.", cut: "{X}: DOWN. JAWS ALSO.", raise: "{X}: UP. VOICES ALSO.", free: "{X}: PEOPLE ASK WHAT THE CATCH IS.",
    ban: "{X} BANNED. {T} CHECKS UNDER THE BED.", allow: "{X} ALLOWED. {T} HOLDS ITS BREATH.", tax: "{X} TAXED. {X} DECLINED TO COMMENT.",
    throw: "{X}. BRING A CHAIR.", guard: "GUARD PLACED ON {X}. GUARD ALSO CONFUSED.", close: "{X} CLOSED. SIGN STILL RUDE.", buy: "SHE BOUGHT {X}. ON PURPOSE.",
    rename: "{X} HAS A NEW NAME. GUESS WHOSE.", paint: "{X} PAINTED. EYEWITNESSES SQUINT.", move: "{X} MOVED SIX FEET. MEN CAME TO WATCH.", tear: "{X} IS GONE. PEOPLE MISS IT ALREADY.",
    spread: "PAPER CAN'T CONFIRM THAT {X}. PAPER PRINTS IT ANYWAY.",
};
/** The drawn picture on each thing's card (core/icons.js); a thing without one takes its kind's. */
export const PIC = {
    kind: { price: "tag", habit: "talk", shop: "store", work: "crane", ride: "swirl", event: "party", service: "broom", rival: "store", fixture: "pin", rumour: "talk" },
    rents: "key", groceries: "cart", slice: "food", bagels: "bagel", pickles: "pickle", meters: "parking", rides: "car", weddings: "candle",
    pigeons: "duck", blowers: "nitro", horns: "horn", tuesdays: "calendar", double: "car", icecream: "icecream", streetball: "ball", speeches: "scroll", stands: "tag", selfies: "phone", scooters: "roll", earlytrash: "trash", flamingos: "duck", mustard: "jug",
    grocery: "cart", pickleshop: "pickle", bakery: "bagel", laundromat: "sock", hathospital: "hat", kugelcounter: "pot", chess: "crown", gloves: "hand", umbrellas: "umbrella",
    park: "tree", playground: "ball", parkinglot: "parking", statue: "user", tower: "bank", bridge: "road", picklemuseum: "pickle", seltzer: "drop", benches: "sit", clock: "clock", pigeonhotel: "duck", slide: "down",
    coaster: "rocket", spinner: "swirl", slowride: "snail", wheel: "steer",
    parade: "flag", cookoff: "pot", onesong: "music", picklefest: "pickle", nap: "sleepy", fireworks: "sparkle", feast: "platter",
    sweeping: "broom", nightwatch: "bulb", shuttle: "bus", potholes: "road", soup: "pot",
    pushcart: "cart", kugelhut: "pot", karaoke: "music", towyard: "car", phonebooth: "contacts", bench: "sit", watertower: "drop", art: "palette",
    r_rents: "key", r_star: "star", r_jersey: "pickle", r_soup: "fish", r_ufo: "rocket", r_free: "pot",
};
export const PLACE_PIC = { town: "city", street: "road", shore: "swim", lot: "sign" };
/** A chance, said the way a person would. */
export const LUCK = [[0.72, "very likely"], [0.45, "maybe"], [0.2, "unlikely"], [0, "good luck"]];
/** Other people's big ideas: how often one comes up (seconds of play), how many calm beats it stands before it runs out by itself,
 *  and what he says when she backs him or fights him: [it worked, it didn't]. */
export const OTHERS = {
    // (another PLAYER's idea: she says yes or no to it, once; `counted` = what it stands at)
    once: "You already told them. They wrote it down. It has your name on it, and a small drawing.", noName: "Whose yes is it? You need a username for that. It's on your phone.", offline: "Nobody's writing anything down right now. Try again later.",
    counted: (name, y, n) => `${y} for ${name}, ${n} against. The clipboard's getting heavy.`,
    // (going in on somebody's idea together, and building against it)
    join: "Go in on it together", vsLabel: "Have an idea against it", asked: "You asked. Now you wait. The clipboard is walking over there.", noJoin: { full: "There are two of them already. A third one needs a bigger clipboard.", once: "You asked already. The answer's still the answer.", against: "You signed AGAINST it. In pen.", off: "Nobody's writing anything down right now. Try again later.", name: "You need a username for that. It's on your phone." },
    asks: n => `${n} wants in on it. Both names on the sign.`, yesPartner: "Yes, together", noPartner: "No, it's mine", partner: n => `You and ${n}`, partText: (n, g) => `${n} wants to go in on ${g} with you. Both names on the sign. Yes or no? My pen's out.`,
    helped: { talk: ["{p} talked to {name}, and that was the end of it.", "{p} talked to {name}. {name} is still talking."], pay: ["{p} paid {name} a visit, with an envelope. It's over.", "{p} offered {name} an envelope. It came back with a stamp on it."], lean: ["{p} stood very close to {name}. {name} went home.", "{p} leaned on {name}. Now {name} is shouting."] }, joined: "{p} is in. Both names on the sign.",
    sent: { talk: "I'll tell them you came by. We'll know soon if it helped.", pay: "I'll carry it over. We'll know soon if it helped.", lean: "I'll… mention you were standing here. We'll know soon if it helped." }, sentOnce: "One visit at a time. They're still thinking about the last one.", sentNo: "They were already going home. Your coins are back.", leave: "I'm out",
    reported: "Thanks. Somebody will look at it. You won't see it any more.",
    every: 2700, busy: 0.6, lasts: 10,      // (…and that × (1 + busy × what's already going on in that town): a quiet town gets one sooner than a busy one)
    joinNote: "Both names on the sign", vsNote: "Your own sign, across the street", vsLine: "Your answer to {name}'s idea: {gist}.", partQuiet: "Nobody's shouting right now. Enjoy it. It never lasts.", partStands: "It stands. Half of that is you. Which half, nobody knows.",
    vs: 0.35,                              // how often it's somebody who minds HER idea, with one against it
    vsNews: "{name} has an idea of their own now: {gist}. It's about yours. Everybody can tell.",
    beaten: "{name} looked at yours. Then at the sign. Then at yours again. It's gone, the whole idea.",
    over: "{name} got tired of it. The sign's in the garage now, next to the other signs.", fell: "{name} gave it up. It was only a question, says {name}. It was a very big sign for a question.",
    say: {
        yes: [["You hear that? Lulu says YES. Write it down. Write down what she's wearing.", "One more yes. That's two. I was the first."], []],
        coins: [["For me? For the IDEA? I'm going to stand here a second.", "I'll buy a bigger sign. And lunch. The sign first."], []],
        sign: [["You signed it. I can see you signing it. I'm standing right here.", "Another name on the clipboard. Your handwriting's very neat. It hurts more."], []],
        argue: [["…I didn't think of it that way. I thought of it MY way. That was the problem.", "All right. Less of it. Maybe a lot less. Stop looking at me."], ["I listened to every word. I'm doing it twice as big now.", "My wife said the same thing. I didn't listen to her either, and she had soup."]],
        drop: [["What idea? I never had an idea. Ask anybody.", "It's a very thick envelope for a man with no idea."], ["I'll keep it. I'll also keep the idea. They get along.", "You're paying me to stop? Then it must be GOOD."]],
        lean: [["I was just leaving. For the day. For the year.", "Take it down? It's down. It was down before you finished."], ["Now I'm going to do it LOUDER.", "I was scared of one person, and she taught third grade. You're not her."]],
    },
};
/** The verbs, in handfuls that belong together (the screen puts the one that fits who she is first). */
export const DOS = {
    people: { title: "Get people going", more: "More of that", dos: ["throw", "spread", "guard"] },
    money: { title: "Put money in something", more: "More with money", dos: ["fund", "open", "build", "buy"] },
    rules: { title: "Make a rule", more: "More rules", dos: ["freeze", "cut", "free", "raise", "ban", "allow", "tax"] },
    things: { title: "Do something to something", more: "More things to do to things", dos: ["close", "rename", "tear", "paint", "move"] },
};
