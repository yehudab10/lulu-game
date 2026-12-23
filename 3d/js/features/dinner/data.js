// features/dinner/data.js — 🍽️ WHAT THERE IS (מה שיש), as data: the words, today's dish, the prices. No menu: you get what there is.
// Kosher (a meat kitchen; Thursday is fish, and then it's only fish). An own place: no real restaurant, no real person.
export const ROOM = "whatThereIs", NAME = "What There Is", HE = "מה שיש";
/** Coins; the bill is written in shekels, RATE to a coin. */
export const PRICE = { rate: 5, meal: 24, smile: 1, tip: 5, fedMins: 60 };
/** Ben Yehuda's north side: the front's middle, on the town's own metres (towns/jerusalem.js: the shop with the sweets sign). */
export const FRONT = { x: 41.8, z: -9.75, ry: 0, w: 9.7, h: 5.3, d: 1.55 };

// ── the salads: nobody orders them, they come. [name, colors, what she thinks] ──
export const SALADS = [
    { id: "eggplant", name: "the eggplant", c: ["#6B4A3A", "#7D5A45", "#EADBB8", "#5A3C30"], say: "Is this… an eggplant? I don't even LIKE eggplant. I like eggplant." },
    { id: "carrot", name: "the carrots", c: ["#F57C00", "#FB8C00", "#EF6C00", "#558B2F"], say: "Sweet. No. Spicy. No! Both! At the same time!" },
    { id: "hummus", name: "the hummus", c: ["#E3C991", "#D9BC7F", "#E3C991", "#C0A02A"], say: "At home hummus is a dip. Here it's a decision." },
    { id: "beet", name: "the beets", c: ["#8E1550", "#A01A5C", "#7A1045", "#A01A5C"], say: "Now my tongue is pink. It matches everything I own." },
    { id: "matbucha", name: "the matbucha", c: ["#C62828", "#D84315", "#B71C1C", "#E05A2B"], say: "Hot. Hot! It's fine. It's fine! Water." },
    { id: "cabbage", name: "the cabbage", c: ["#E6E0EE", "#B39DDB", "#D7CCE8", "#9575CD"], say: "Crunchy. I can hear myself. Can everybody hear me?" },
    { id: "pickles", name: "the pickles", c: ["#7CB342", "#689F38", "#8BC34A", "#558B2F"], say: "Ima's are better. I have to say that. She'll know." },
    { id: "olives", name: "the olives", c: ["#33402A", "#4B5B32", "#3B2A2F", "#55683A"], say: "An olive is a grape that went through something." },
];
// ── what there is, by the day (Israel's: 0 = Sunday). asked = what Nissim says when it's what she wanted ──
export const DAYS = [
    { id: "peppers", name: "stuffed peppers", ask: "Stuffed peppers", say: "There's a whole dinner INSIDE the pepper. Why doesn't everything come like that?" },
    { id: "kebab", name: "kebabs on rice", ask: "Kebabs", say: "I'm not talking. I'm busy. Somebody hold my phone." },
    { id: "schnitzel", name: "a schnitzel", ask: "Schnitzel", say: "It's bigger than the plate. It's bigger than my FACE. I've measured." },
    { id: "chicken", name: "chicken with olives", ask: "Chicken", say: "It fell off the bone when I looked at it. We have an understanding." },
    { id: "fish", name: "fish in red sauce", ask: "Fish", say: "It's looking at me. I'm sorry. You're delicious. I'm sorry." },
    { id: "kubbeh", name: "kubbeh in red soup", ask: "Kubbeh", say: "A dumpling that went swimming. I respect that." },
    { id: "kubbeh", name: "kubbeh in red soup", ask: "Kubbeh", say: "A dumpling that went swimming. I respect that." },
];
export const THURSDAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday night"];

export const NISSIM = "Nissim (the waiter)", FLORA = "Savta Flora";
export const L = {
    door: "🍽️ WHAT THERE IS — GO IN", shut: "🕯️ WHAT THERE IS: SHABBOS",
    shutSay: ["\"Shabbos. We're eating too. Come back when there's stars.\"", "The sign says: \"SHABBOS. YOU HAVE A GRANDMOTHER. CALL HER BEFORE NEXT TIME.\""],
    hello: ["Shalom. How many? One. I can count. Come.", "You're standing. Why are you standing? It's a restaurant."],
    again: ["You again. Good. Savta asked. Don't tell her I told you.", "Ah. The American who eats. Come, come."],
    regular: ["The window's yours. I threw out a dentist."],
    where: "Where do you want to sit?", whereRows: ["Wherever you say", "By the window, please"],
    kitchen: "Good. By the kitchen. Savta likes to see who's eating.",
    window: "The window is for people who called.", windowRows: ["📞 I'm calling now", "Fine, the kitchen"],
    calls: "*his belt rings* What There Is, shalom. …For one? …NOW? One second, I'll look. …She's in luck. The window's free.",
    sat: "That table is… okay. You're sitting. Who am I, the police?",
    whatIs: ["Can I see a menu?", "What is there?"], menu: "A menu. What do you want to READ, or do you want to EAT?", there: "What there is.",
    salads: "First, a little something. Nobody ordered it. Nobody ever orders it. It comes.",
    refill: "It was empty. An empty plate in front of Savta is an accusation.",
    main: "Nu. What do you want?",
    mainRows: d => ["What is there?", d.ask === "Fish" ? "The kebabs" : "The fish", "Whatever Savta made"],
    mainThere: (d, day) => `${day}. So: ${d.name}. That's what there is.`,
    mainNo: (d, day) => `It's ${day}. There's ${d.name}. You want something else, come on something else.`,
    mainSavta: d => `*to the kitchen* SAVTA! She trusts you! *to you* ${d.name[0].toUpperCase() + d.name.slice(1)}. Now you're family. Sit straight.`,
    left: "You don't like it?", leftRows: ["I love it. I'm full.", "One more bite"], leftSay: "Full. She's 'full.' In my day we didn't have full.",
    clean: "LOOK at that plate! Nissim! Look! THIS is a plate!",
    tea: "Tea with mint. From Savta. Don't argue, it's hot.", teaSay: "Mint tea. My whole insides just sat down.",
    bill: ["You wrote a check in the air. He nodded. He's telling table two about his knee.", "He saw you. You saw him see you. He's folding napkins.", "You waved. The soldier waved back."],
    billRow: "🧾 Ask for the bill", billNow: "What's the hurry? …Okay. Okay! The bill.",
    payRow: n => `Pay · ${n} 💰`, tipRow: n => `Pay, and something for Nissim · ${n} 💰`, smileRow: "\"SMILE: ₪5\"?!",
    smile: "I smiled. Once. By the eggplant. …Fine. FINE. I'm taking back the smile.",
    paid: ["Good. Go in health. Come back hungry."], tipped: ["*looks at it. looks at you.* Next time the window's yours. I didn't say anything."],
    poor: "You have… less. Nu. Nobody leaves here owing and nobody leaves here hungry. There's a sink.",
    washed: "Forty-one plates. Savta checked every one. She washed three of them again. She says you can stay.",
    forgot: "You forgot something. It's not your scarf.",
    photos: ["Forty photos on the wall. \"Who are they?\" \"No idea,\" says Nissim. \"They ate.\"", "A mayor, a cantor, a man with a very large carp. All of them look full."],
    photoHers: "There's a new one, between the cantor and the carp. It's YOU. \"Who's she?\" somebody asks. \"No idea,\" says Nissim. \"She ate.\"",
    flora: ["What are you doing on your feet? Food goes DOWN. How can it go down if you're up?", "You want the recipe? A little of this. Enough of that. Until it's good. Write it down.", "Forty years I cook. You know how many people sent it back? One. We don't talk about Shimon."],
    enter: "It smells like somebody's grandmother is winning an argument.",
    table: ["Take the eggplant. Trust me. I'm not even at your table.", "She gave you the BIG spoon? She never gave me the big spoon.", "My mother makes it better. Don't tell Flora. Don't tell my mother I'm here.", "Nissim! …Nissim! …He heard me.",
        "We only came in for a coffee. That was Tuesday."],
    soldier: ["I said I was full an hour ago. She brought dessert.", "In the army they feed you. Here they FEED you.", "I have to be back on base Sunday. I may need a cart."],
    shout: ["NISSIM! Table four isn't smiling!", "WHO sent back a plate with RICE on it?", "Eat, eat! It's getting cold and so am I!"],
    out: ["I'm going to walk slowly now. For the rest of my life.", "I came in for a menu. I'm leaving with a grandmother."],
};
