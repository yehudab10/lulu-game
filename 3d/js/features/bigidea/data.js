// features/bigidea/data.js — 📐 the switch, the clock and the screen's own words (roadmap 88). The blocks are blocks.js.
import { restWord } from "../seasons/restword.js";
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
    sure: "Do it", anyway: "Do it anyway", taken: "Something's standing there already.", dice: "Surprise me", more: "More", back: "Back", mine: "What I've started", fresh: "Have a new idea", three: "Three ideas for today", theirs: "Somebody else's idea",
    yes: "For it", no: "Against it", risk: "What could go wrong",
    broke: "You can't afford that yet.", brokeTown: "The town hasn't got that much.", twice: "You're already doing that.", needs: "That one has to be built first.",
    get holy() { return restWord("Not today. It'll keep till after Shabbos."); },
    slot: { do: "Do what?", what: "Do it to what?", where: "Where?", how: "How will you get it done?" },
    size: ["Very small", "Regular size", "Very big"], tue: "Only on Tuesdays", tueOff: "Every day", permit: { "": "With a permit", none: "No permit", bent: "My cousin's permit" },
    noSite: "The red paper",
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
    put: "{X}, OVERNIGHT. THE NEIGHBORS HAVE COUNTED THE POLES.",
    ban: "{X} BANNED. {T} CHECKS UNDER THE BED.", allow: "{X} ALLOWED. {T} HOLDS ITS BREATH.", tax: "{X} TAXED. {X} DECLINED TO COMMENT.",
    throw: "{X}. BRING A CHAIR.", guard: "GUARD PLACED ON {X}. GUARD ALSO CONFUSED.", close: "{X} CLOSED. SIGN STILL RUDE.", buy: "SHE BOUGHT {X}. ON PURPOSE.",
    rename: "{X} HAS A NEW NAME. GUESS WHOSE.", paint: "{X} PAINTED. EYEWITNESSES SQUINT.", move: "{X} MOVED SIX FEET. MEN CAME TO WATCH.", tear: "{X} IS GONE. PEOPLE MISS IT ALREADY.",
    spread: "PAPER CAN'T CONFIRM THAT {X}. PAPER PRINTS IT ANYWAY.",
};
/** The drawn picture on each thing's card (core/icons.js); a thing without one takes its kind's. */
export const PIC = {
    kind: { price: "tag", habit: "talk", shop: "store", work: "crane", ride: "swirl", event: "party", service: "broom", rival: "store", fixture: "pin", rumour: "talk", camp: "sign" }, stand: "tag", garden: "tree", quiet: "sleepy",
    rents: "key", groceries: "cart", slice: "food", bagels: "bagel", pickles: "pickle", meters: "parking", rides: "car", weddings: "candle",
    pigeons: "duck", blowers: "nitro", horns: "horn", tuesdays: "calendar", double: "car", icecream: "icecream", streetball: "ball", speeches: "scroll", stands: "tag", selfies: "phone", scooters: "roll", earlytrash: "trash", flamingos: "duck", mustard: "jug",
    grocery: "cart", pickleshop: "pickle", bakery: "bagel", laundromat: "sock", hathospital: "hat", kugelcounter: "pot", chess: "crown", gloves: "hand", umbrellas: "umbrella",
    park: "tree", playground: "ball", parkinglot: "parking", statue: "user", tower: "bank", bridge: "road", picklemuseum: "pickle", seltzer: "drop", benches: "sit", clock: "clock", pigeonhotel: "duck", slide: "down",
    coaster: "rocket", spinner: "swirl", slowride: "snail", wheel: "steer",
    parade: "flag", cookoff: "pot", onesong: "music", picklefest: "pickle", nap: "sleepy", fireworks: "sparkle", feast: "platter",
    sweeping: "broom", nightwatch: "bulb", shuttle: "bus", potholes: "road", soup: "pot", roosters: "bell", goatmow: "tree", petting: "heart", petshow: "trophy",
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
    reported: "Thanks. Somebody will look at it. You won't see it any more.",
    every: 2700, lasts: 10,
    slower: [0.7, 1, 1.7, 2.8], crowded: 5,                 // × on `every` by how much is already going on in the town (4 and more: nobody starts anything); a standing one runs out this soon when it's full
    rival: "Put something up against it", rivalAsk: "What goes up across from it?",
    sigh: ["{name} looked across the street for a long time. Then {name} moved the sign a little to the left.", "People stop at {name}'s, look across, and cross.", "{name} is counting your customers. Out loud."],
    alone: "There's nothing across the street to be against any more. You can take yours down. It did its job.", across: "{name} put up {gist}, right across from yours.",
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
/** 🤝 Two players behind one idea (mates.js). */
export const MATES = {
    ask: "Go in on it together", askSub: n => `${n} coins, if they say yes`, title: "Together", asked: "You asked. They're thinking about it.",
    wants: "{name} wants in. You'd share the bills from now on. And the blame.", yes: "Shake on it", no: "Not this time", you: "You and {name}", part: "Part ways", partSure: "Yes, part ways", leave: "I'm out", leaveSure: "Yes, I'm out",
    say: { ok: "The man with the clipboard writes down both your names, very close together.", asked: "You asked already. Give them a minute. They're being dramatic about it.", two: "There are two of them already. Three's a committee.", busy: "There's a line. You're in too many of them as it is.", once: "They said no. It was a nice no.", yours: "You're in it already.", broke: "You can't afford your part yet.", name: "Whose half is it? You need a username for that. It's on your phone.", off: "Nobody's shaking hands right now. Try again later." },
    text: { from: "Ima", yes: ["{name} said yes! You're partners in {gist}. Share the work. Share the sandwich too.", "You and {name}, in business together. {gist}! I'm telling the third floor."], poor: "{name} said yes, but your part costs more than you have. So it's a no. Next time bring your purse." },
    joined: "{name} is in it with you now. You share the bills. You share the blame.", over: "It's over. {name} is folding up your half of the sign.", left: "{name} went home. It's all yours again.", think: "They'll think about it. You'll hear.", did: "{name} went to see {who}. “{say}”", rent: "Your half of it was due, and nobody paid. You're out.",
};
/** The verbs, in handfuls that belong together (the screen puts the one that fits who she is first). */
export const DOS = {
    people: { title: "Get people going", more: "More of that", dos: ["throw", "put", "spread", "guard"] },
    money: { title: "Put money in something", more: "More with money", dos: ["fund", "open", "build", "buy"] },
    rules: { title: "Make a rule", more: "More rules", dos: ["freeze", "cut", "free", "raise", "ban", "allow", "tax"] },
    things: { title: "Do something to something", more: "More things to do to things", dos: ["close", "rename", "tear", "paint", "move"] },
};
