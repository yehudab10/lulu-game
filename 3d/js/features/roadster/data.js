// features/roadster/data.js — 🛸 every number and every word of the Tushla Luftmensch. Pure (tests import it in node). Nothing here pays a coin.
const q = typeof location === "undefined" ? new URLSearchParams() : new URLSearchParams(location.search);
/** `?roadster=0` off. */
export const SWITCH = { on: q.get("roadster") !== "0" };
export const ID = "tushla_luft";
export const NAME = "Luftmensch";
/** car.js SKINS + garage SKIN_SHOP. (The dearest until now: 38,000.) */
export const CAR = {
    name: "Tushla Luftmensch", price: 240000, body: "#DDE1E2", light: "#EDF0F0", dark: "#2A2D32", stripe: "#C8963C",
    top: 1.7, acc: 2.3, grip: 1.5, brake: 1.5, nitro: 1, perks: [], kit: "luftmensch", marque: "tushla", ev: true, luft: true, eye: [1.6, -0.42, -0.24],
    flavor: "It flies. It falls. Everything in between is yours.", where: "Nobody sells it. Ask nobody",
};
export const BROOM = { price: CAR.price };
/** The crate: cheaper, in pieces, and something is always missing. tank.real / tank.seltzer = the missing piece. */
export const CRATE = { price: 150000, tank: { real: 24000, seltzer: 900 }, tighten: 250 };
/** Wrench: the needle goes up by itself (s to the top), stop it in [from, to] = tight; under = loose; over = stripped. */
export const WRENCH = { up: 1.5, from: 0.66, to: 0.86, faster: 0.93 };
/** What a nozzle that isn't tight does in the air: a loose one pulls to its side, a stripped one blows less. */
export const LOOSE = { pull: 0.055, weak: 0.035, max: 0.3 };
export const SELTZER = { size: 0.8, fill: 1.5 };
export const LAND = { softPush: 4, softAir: 0.12, hardKeep: 0.72, badKeep: 0.5 };
/** Papers. The honest one: three stamps, three played days. The other ones: what a cop believes (chance he doesn't), and how fast that wears off. */
export const PAPERS = {
    permit: { stamps: 3, price: 20000 },
    boat: { price: 1800, miss: 0.3, wear: 0.14 }, copter: { price: 5200, miss: 0.25, wear: 0.12 }, mower: { price: 700, miss: 0.2, wear: 0.16 },
};
/** The law: how far a cop sees it standing on the road / in the air (m); how long a look takes (s); a cop who let it go doesn't look again. */
export const LAW = { road: 34, air: 60, look: 1.6, lookAir: 0.35, roadChance: 0.5, again: 40, permitTop: 3.2, mail: { over: 45, up: 60, roof: 35, toll: 40 } };

export const MAN = { name: "Pinchas (he sweeps)", emoji: "🧹", key: "npcMan", colors: { Top: "#5C7A6B", Bottom: "#37474F", Hair: "#8D8D8D" } };
const pr = n => Math.round(n).toLocaleString("en-US");
export const L = {
    hintTouch: "Slide your thumb from GAS up to LIFT. Slide back to come down.", chip: "AIR", lift: "LIFT", hint: k => `Hold ${k} to go up. Let go to come down.`,
    tarp: { hot: "THE TARP", sweep: "The man with the broom", lift: "Lift a corner of the tarp" },
    hello: ["There are no salesmen here. I'm not a salesman. I sweep.", "You didn't see me. I didn't see you. The floor is clean. We're all happy."],
    again: ["Back again. To look at the floor. Of course.", "I swept there already. I swept there TWICE."],
    what: "What's under the tarp?", nothing: "I don't have it. I never had it. It's under the tarp.",
    corner: ["Don't lift the… oh. You lifted it. Now you've seen nothing. Remember exactly what you didn't see.", "It hums when somebody it likes comes near. It never hummed for me. I'm fine."],
    peek: ["*something under there breathes out, very slowly*", "*one thin white light opens, looks at her, and closes*"],
    nice: "Nice broom.", broom: p => `It's for sale. The broom. ${pr(p)} coins. It comes with a tarp. What's under the tarp, I never looked.`,
    dear: "For a BROOM?", why: ["It's a very good broom. And it goes from nothing to sixty before you finish saying 'nothing'.", "The bristles are ordinary. The rest of it isn't allowed on the road. Any road. I checked roads."],
    buy: p => `Buy the broom · ${pr(p)} coins`, no: "I'm only looking at the floor.",
    poor: "That's not enough for a broom. For that you can have the dustpan. And I'd miss the dustpan.",
    sold: ["Here's your receipt. It says one broom. If anybody asks, you came in on it.", "Three things. One: hold LIFT and it goes up. Two: when the air is finished, so are you. Three: we never met."],
    receipt: "RECEIPT: 1 broom", after: ["How's the broom? No, don't tell me. I sweep.", "The floor feels empty without it. I put a chair there. The chair doesn't hum."],
    shabbos: "The lights are off and the tarp is resting. Even it.",
    ima: ["Mrs. Glick says you came home OVER the hedge. I said no, she came home AROUND the hedge. Lulu. Around?", "What is that in the driveway. Why is it breathing. Does it need to eat?"],
    crate: { row: p => `A crate that fell off a boat · ${pr(p)} coins`, hello: ["It fell off a boat. The boat was in the harbor. Things fall. The box says LAWNMOWER.", "A lawnmower that weighs two tons. That's a big lawn. I don't ask about the lawn."],
        yes: p => `I need a lawnmower · ${pr(p)} coins`, no: "I don't have a lawn.", poor: "The crate wants coins. All of them. I only work for the crate.", sold: "My cousin takes it to Big Mottel, at Bumper to Bumper on the avenue. There's something missing. There's ALWAYS something missing. Goodbye.",
        text: "A crate came for you. It says LAWNMOWER and it's humming. I put a blanket on it. Come before my wife sees.", tile: "The lawnmower", tileDesc: "Two tons, ten brass nozzles and a leaflet in Swedish. Something's missing.", nut: "Tighten the nozzles", nutDesc: "A loose one pulls to its own side. A stripped one is only decoration." },
    build: { who: "BIG MOTTEL", emoji: "🔧", open: ["Ten nozzles. One wheel that isn't round. A herring. No air tank. Without a tank it's a very pretty bathtub.", "The herring isn't on the list. I looked twice. It's looking at me."],
        ask: "So what do we put in for the tank?", real: p => `The real one, from the man who sweeps · ${pr(p)} coins`, seltzer: p => `My brother-in-law's seltzer tank · ${pr(p)} coins`, later: "Leave it under the blanket.",
        seltzerYes: "It holds less, it fills faster, and when you land, everybody's thirsty.", realYes: "He came himself. He swept my shop. He said he was never here. The shop IS cleaner.", poor: "On that I can sell you the herring.",
        go: "Now the nozzles. The wrench turns by itself, I don't know why. Stop it on the green.", stop: "STOP", tight: ["Tight.", "Beautiful.", "Like a drum."], loose: ["Loose. It'll pull that way.", "That one rattles. I heard it."], stripped: ["You stripped it. It's an earring now.", "Crack. That's not a sound I like."],
        done: n => (n === 10 ? "Ten out of ten. I'm crying. It's the seltzer." : n >= 7 ? `${n} out of ten. The rest are holding hands.` : `${n} out of ten. Fly low. Fly over something soft.`), left: "Four screws left over. That's normal. Don't tell it." },
    fly: { first: ["It goes UP! It goes up and I'm IN it!", "Ima always said keep your feet on the ground. These are WHEELS."], low: "Not much air. Come down nicely.", dry: "That was the last of the air.", soft: ["Like butter.", "She didn't even wake the coffee.", "Down like a feather on a kugel."], hard: ["My spine says hello.", "That was a landing. Technically."], bad: ["It flies. It also falls.", "Both of those were true today."],
        roof: ["Sorry! Sorry! Is that a sunroof? It is now.", "I only touched it!"], clear: "LAWNMOWER? HA!", taped: "🩹 Somebody taped all ten nozzles. Racers are like that.", jfk: ["Tower to the white thing: no. Whatever you're about to do. No.", "Tower here. We turned your air off. We can do that. We didn't know either."], tube: "It's a TUNNEL. Up is a ceiling." },
    pill: { soft: "LIKE BUTTER", ok: "DOWN", hard: "OOF", bad: "THAT WAS THE GROUND", over: "OVER THE TOP" },
};
/** The charges: silly names, a lawyer for each. */
export const CHARGES = {
    road: { key: "DRIVING AN UNIDENTIFIED OBJECT", name: "DRIVING AN UNIDENTIFIED OBJECT", weight: 1, nudge: "help", cop: ["Ma'am, what IS it? There's a box here for color, make, and model. I wrote 'white', 'no', and 'no'.", "It's not on the list. The list has a hearse with a pool on it, and it's not on the list."], lulu: ["It's a broom! I have a receipt!", "It says on the plate what it isn't. What more do you want?"],
        defense: "your honor, the plate says NOT A CAR. My client is the first driver in this state to be honest on a license plate.", court: [{ who: "PROSECUTOR", p: "prosecutor", text: "The vehicle has no make, no model, and when the officer knocked on it, it knocked back." }, { who: "JUDGE", p: "judge", text: "Did it have its blinker on?" }, { who: "PROSECUTOR", p: "prosecutor", text: "…Up, your honor. It was blinking UP." }] },
    air: { key: "LEAVING THE ROAD, UPWARD", name: "LEAVING THE ROAD, UPWARD", weight: 2, nudge: "none", cop: ["You passed him on the TOP. There's no lane there. I looked for the lane.", "I clocked you at sixty across and four up. The machine cried."], lulu: ["The sign said no passing on the RIGHT!", "I was only going around him. In the other direction."],
        defense: "your honor, the law says keep right except to pass. It says nothing about down.", court: [{ who: "PROSECUTOR", p: "prosecutor", text: "She left the road, your honor. Upward. Then she came back. Nobody had asked for either." }, { who: "JUDGE", p: "judge", text: "Did she signal?" }] },
    paper: { key: "A FORGED PAPER THAT DIDN'T FLOAT", name: "A FORGED PAPER THAT DIDN'T FLOAT", weight: 2, nudge: "hurt", cop: ["I showed this to the sergeant. He laughed so hard he sat down. Then he stopped.", "It says here this is something it isn't. On paper with a coffee ring. As a SEAL."], lulu: ["It's SHY about water!", "The man at the window drew it himself! Drew what? Nothing!"],
        defense: "your honor, my client bought this paper in good faith from a man behind a window. If you can't trust a window, what's left?", court: [{ who: "PROSECUTOR", p: "prosecutor", text: "Exhibit A. A paper that says 'boat'. Exhibit B. A picture of it on Coney Island Avenue. Doing ninety." }, { who: "JUDGE", p: "judge", text: "Is that a coffee ring or a seal?" }, { who: "PROSECUTOR", p: "prosecutor", text: "We had it tested, your honor. Milk, two sugars." }] },
};
export const COP = {
    road: ["What… is THAT?", "Ma'am. Ma'am. What are you sitting in?", "Is that thing BREATHING?"], air: ["Did that car just… no. No.", "Get DOWN from there!", "I'm three days from my vacation."],
    ok: { permit: ["A permit. With THREE stamps. I've never seen the third one.", "It's all in order. I hate it. Have a nice day."], boat: ["A boat. Okay. …Where's the water? 'On its way.' Fine. Fine.", "Drive your boat carefully, ma'am."], copter: ["A helicopter. That's why it was up there. That makes… I'm going to go sit down.", "They get smaller every year."], mower: ["Lawnmower. Sure. My brother has one. His has a rope.", "Then cut something, lady. You're making people nervous."] },
    bad: { boat: "A boat. On a dry road. Try again, on the paper it's upside down.", copter: "A helicopter has a thing on top. That's the ONE thing a helicopter has.", mower: "I mow. I know mowers. That's not one." },
    high: "The permit says three meters. That was not three meters. That was a bird's business.",
};
export const HALL = {
    offer: "About a vehicle. Sort of a vehicle", who: "Mr. Stempler",
    ask: "Does it have wheels? Yes. Does it stay on them? …I see. That's a different drawer.",
    honest: n => `The honest paper, stamp ${n} of 3 · ${pr(20000)} coins`, else_: "What else could it be?", no: "Not now.",
    honestFirst: "Form 88-F: Low, Occasional and Regretted Flight. Three stamps, three different days. The stamp needs to dry. So do I.",
    stamped: n => (n < 3 ? `Stamp ${n}. Come back another day. It's in my drawer, under the sandwich.` : "Stamp three. It's yours. Not over three meters, not over a person, and not over ME. I walk to work."), tooSoon: "It's still wet. Look. *touches it* …Now it's a thumb. Come back tomorrow.",
    have: "You have the paper. All three stamps. What more do you want from me, a parade?", poor: "The drawer also takes coins. This drawer takes MANY coins.",
    else2: "I'm not saying anything. I'm reading you the names of other drawers. Out loud. To nobody.",
    rows: { boat: p => `A boat · ${pr(p)} coins`, copter: p => `A helicopter · ${pr(p)} coins`, mower: p => `A lawnmower · ${pr(p)} coins` },
    sold: { boat: "Congratulations on your boat. It works best in the rain. Everything looks like a boat in the rain.", copter: "Congratulations on your helicopter. If they ask about the blades: it's shy. Show it when you've been UP.", mower: "Congratulations on your lawnmower. Nobody ever stopped a lawnmower for going slowly. Go slowly." },
};
/** What the car seems to say to a thief: a sound. */
export const THIEF = ["*PFFFFFFFFFFF*", "*it breathes out, all ten at once, and his hat goes over a hedge*"];
