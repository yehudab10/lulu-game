// features/timessq/data.js — 🌃 TIMES SQUARE-ISH (roadmap 85 A, ci/timessq): the switch, the ads' companies, every line. The plan with
// the owner's words: 3d/docs/next/ci-timessq.md. Where things stand is layout.js (pure numbers).
//
// THE SWITCH: ON since 2026-12-22. `?timessq=1` on for a page, `?timessq=0` off; a test page (?test) follows `&enable=…timessq…`. Off = Broadway ends at the
// "Midtown under construction" barricade and the block is fenced, as before. Never while Manhattan itself is off.
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]timessq=([^&]*)/) || [])[1];
export const SWITCH = { on: true };
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\btimessq\b/.test(Q);

export const NAME = "Times Square-ish";

/** THE COMPANIES on the screens until ci/adspend decides who pays for what: our own, never a real one, nothing about betting.
 *  An ad: { id, art (art.js › ART: the drawing), name, line (≤ 24 letters: it is read from a moving car), c1, c2 (the moving
 *  background's two colours), ink (the letters), pat (0 rays · 1 stripes · 2 dots · 3 rings · 4 a sweep of light · 5 checks) }. */
export const ADS = [
    { id: "kumquat", art: "phone", name: "KUMQUAT 9", line: "NOW WITH A SECOND BUTTON", c1: "#FF6D00", c2: "#FFB300", ink: "#FFFFFF", pat: 0 },
    { id: "kugelair", art: "plane", name: "KUGEL AIR", line: "THE LEGROOM IS A LEGEND", c1: "#0277BD", c2: "#4FC3F7", ink: "#FFFFFF", pat: 4 },
    { id: "slice", art: "pizza", name: "SLICE OF SINAI", line: "THE LINE IS PART OF IT", c1: "#D50000", c2: "#FF5252", ink: "#FFF59D", pat: 0 },
    { id: "glatt", art: "herring", name: "GLATT MAHAL", line: "12 HERRINGS. 11 ARE OUT.", c1: "#00C853", c2: "#B2FF59", ink: "#0B3D1B", pat: 2 },
    { id: "goldstar", art: "star", name: "GOLD STAR", line: "GOOD JOB READING THIS!", c1: "#6200EA", c2: "#B388FF", ink: "#FFEB3B", pat: 3 },
    { id: "nebech", art: "umbrella", name: "NEBECH MUTUAL", line: "COVERED! (SEE PAGE 40)", c1: "#00695C", c2: "#26A69A", ink: "#FFFFFF", pat: 1 },
    { id: "feldstein", art: "cone", name: "FELDSTEIN PAVING", line: "YOUR POTHOLE. OUR BOAT.", c1: "#212121", c2: "#FFC400", ink: "#FFFFFF", pat: 1 },
    { id: "kvetch", art: "radiator", name: "KVETCH", line: "THE MUSICAL. IT'S COLD.", c1: "#880E4F", c2: "#F50057", ink: "#FFE57F", pat: 0 },
    { id: "minivan", art: "minivan", name: "FIRST MINIVAN", line: "A BANK WITH CUP HOLDERS", c1: "#1A237E", c2: "#5C6BC0", ink: "#FFD54F", pat: 4 },
    { id: "shmooze", art: "paper", name: "THE SHMOOZE", line: "YOU HEARD IT WRONG HERE", c1: "#E9DDC2", c2: "#C9B78F", ink: "#A31515", pat: 2 },
    { id: "trails", art: "coach", name: "MAZEL TRAILS", line: "WE LEAVE WITHOUT YOU", c1: "#00838F", c2: "#4DD0E1", ink: "#FFFFFF", pat: 1 },
    { id: "bagel", art: "bagel", name: "HOLE FOODS", line: "MOSTLY HOLE. SOME FOOD.", c1: "#FF80AB", c2: "#FFC4D8", ink: "#4A148C", pat: 3 },
    { id: "seltzer", art: "seltzer", name: "GREPS SELTZER", line: "EXCUSE YOU.", c1: "#00B8D4", c2: "#84FFFF", ink: "#01579B", pat: 2 },
    { id: "plotnick", art: "neck", name: "DR. PLOTNICK", line: "STOP LOOKING UP", c1: "#CFE9D6", c2: "#6FBFB4", ink: "#004D40", pat: 3 },
    { id: "shtark", art: "bags", name: "SHTARK", line: "WE OWN THIS SCREEN", c1: "#000000", c2: "#424242", ink: "#FFD740", pat: 4 },
    { id: "nu", art: "heart", name: "I ♥ NU", line: "WELL? NU?", c1: "#FFC9C4", c2: "#FF6F69", ink: "#C40018", pat: 5 },
];
/** What the screens say when nobody bought them / on Shabbos + Yom Tov / at midnight on New Year's Eve (never sold). */
export const HOUSE = [
    { id: "yours", art: "blank", name: "YOUR AD HERE", line: "ASK FOR MORDY", c1: "#37474F", c2: "#607D8B", ink: "#FFFFFF", pat: 4 },
    { id: "goodshabbos", art: "candles", name: "GOOD SHABBOS", line: "", c1: "#0D1B3E", c2: "#1B2F63", ink: "#FFE9B0", pat: 6 },
    { id: "goodyomtov", art: "none", name: "GOOD YOM TOV", line: "", c1: "#0D1B3E", c2: "#1B2F63", ink: "#FFE9B0", pat: 6 },
];

/** The shops along the pavement (their boards; the theater's is the marquee). */
export const SHOPS = [
    ["I ♥ NU GIFTS", "#D50000", "#FFFFFF"], ["LUGGAGE & REGRETS", "#1A237E", "#FFEB3B"], ["99¢ PIZZA · $4", "#C62828", "#FFF59D"], ["CAMERAS? CAMERAS!", "#212121", "#00E5FF"],
    ["BIG KUGEL", "#FF6F00", "#FFFFFF"], ["SEFORIM & SNOW GLOBES", "#004D40", "#FFE082"], ["THE M&M (MENDEL & MENDEL)", "#4A148C", "#FFFFFF"], ["GYRO? YOU'RE WELCOME", "#1B5E20", "#FFFFFF"],
    ["HATS. JUST HATS.", "#000000", "#FFFFFF"], ["WE BUY GOLD (STARS)", "#F9A825", "#3E2723"], ["HOTEL MISHKAPOCHA", "#4E342E", "#FFE0B2"], ["COMEDY CELLAR (IT'S WET)", "#B71C1C", "#FFFFFF"],
];

/** The ticker's own lines between the real news (scandal's front page, the market). */
export const TICKER = [
    "WELCOME TO TIMES SQUARE-ISH", "MAN LOOKS UP, IS STILL LOOKING UP", "PIGEON DENIES EVERYTHING", "SUBWAY ARRIVES. CROWD SUSPICIOUS", "IT IS LATER THAN YOU THINK. CALL YOUR MOTHER",
    "TOURIST ASKS WAY TO TIMES SQUARE", "LOCAL WOMAN HAS NOTHING TO WEAR, WEARS IT", "KNISH PRICES HOT", "WEATHER: YES",
];

export const L = {
    enter: ["OH. Oh wow. It's nighttime somewhere but not HERE.", "It's like the inside of a slot of toast. So BRIGHT.", "I can feel the signs on my face."],
    steps: "The red steps",
    shabbosBall: ["It's Shabbos: the ball rests too. It drops tomorrow night at midnight. Late, like every simcha.", "THE BALL IS RESTING"],
    count: { ten: "TEN!", crowd: ["TEN!", "NINE!", "EIGHT!", "SEVEN!", "SIX!", "FIVE!", "FOUR!", "THREE!", "TWO!", "ONE!"] },
    midnight: ["HAPPY NEW YEAR! …the OTHER one!", "Happy new year! We already did this in Tishrei, but OKAY!"],
    after: ["I missed it?! There's confetti in everything. I'll say I was here.", "The ball's already down. It looks tired. Same."],
    crowd: ["Is THIS it? It's smaller in real life. No, wait. Bigger.", "Keep walking! KEEP — why did you stop?!", "Take one of me. Now one where I'm not blinking.", "Excuse me, where's Times Square?", "I live here. I've never looked up. Is there something up there?", "Nine dollars. For WATER.", "Everybody hold hands! Where's Shimmy?", "My neck. My NECK.", "Follow the flag! No, OUR flag!"],
    crowdBefore: ["I've been standing here since Tuesday.", "Is this the line?", "It's going to drop. That's it. It drops.", "My feet left an hour ago.", "I can see it! No, that's a pigeon.", "We came from New Jersey. All of us.", "Where's the bathroom? There's no bathroom."],
    crowdAfter: ["So… that's it?", "Now everyone goes to one train. ONE.", "Best sixty seconds of standing for nine hours.", "Same time next year? Never again. See you there.", "I got confetti in my kugel."],
    // 🚕 the traffic (traffic.js, agent.js)
    traffic: {
        board: "HOP ON. HOP OFF. OY, HOP ON.",
        stuck: ["Lady! It's a ROAD!", "You parking or you praying?", "I got a meter running here. For ME.", "Green! It was green! Now look at it.", "Take a picture, it moves faster."],
        honk: ["I'm honking too! It doesn't help!", "Honk again. The light LOVES it.", "Where do you want me to go? UP?", "I've been on this block since Purim.", "That's not a horn. THIS is a horn."],
        van: ["Two minutes! I said two minutes AN HOUR ago!", "What? I got my blinkers on!", "Go around! Everybody goes around!"],
        bus: ["And on your left… traffic. On your right… more traffic.", "That honking you hear is authentic, folks.", "This lady is a real New Yorker! Wave!"],
        pedicab: ["Four dollars a minute! It's been eleven minutes!", "I got one gear, lady. And one knee.", "You want a lift? Only slightly slower."],
        dodge: ["HEY! I'm walkin' here!", "I have the light! I THINK I have the light!", "My foot! …No, it's fine. My FOOT, though!", "Watch it, pinky!", "I nearly dropped my pretzel!"],
        agent: { warn: ["Miss. MISS. You're in the BOX.", "That's a box, miss. You're blocking it."], write: ["I'm writing. You see me writing?", "How do you spell \"in the way\"?"], away: ["Yeah, you BETTER move!", "Saved by the clutch!", "I had half a ticket written! HALF!"], done: ["Don't block the box. Have a nice day.", "It says BOX. It doesn't say PARKING."], honk: ["Honk at me again. Go ahead.", "I heard you. Bensonhurst heard you."] },
        ticket: "🎫 Blocking the box — Broadway + Seventh-ish",
        lulu: ["I was in it for ONE second! …Ninety seconds!", "It's not my box! Whose box is it?!"],
    },
    // 🎥 her face on the screen (live.js). lines[0] is the tag in the corner
    live: {
        star: ["STAND HERE", "LOOK UP"], keep: p => `📸 KEEP THIS ONE: ${p}`, broke: "A print is 4 coins. The face is free.", got: "It's rolled up in your bag. Hang it on your wall.",
        lines: ["LIVE", "WHO IS THAT?!", "SOMEBODY'S DAUGHTER", "SHE NEEDS A SWEATER", "NOT AN AD. A PERSON.", "SINGLE? ASK HER MOTHER", "STILL STANDING THERE"],
        lulu: ["That's ME! That's my FACE! It's the size of a BUS!", "Hi, Ima! …Can Ima see this?", "Oh no. My hair is forty feet wide."],
    },
    phone: { before: at => `The ball drops at Times Square-ish tonight, ${at}`, moved: at => `The ball rests on Shabbos. It drops ${at}` },
};
