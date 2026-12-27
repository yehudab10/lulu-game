// features/space/moon/there-lines.js: 🗣️ what is said on the ground up there (3d/docs/words.md). Comes with the flight. Who: "L" Lulu · "I" Ima on the phone · "R" Mrs. Tzenner on the radio · "C" the chicken.
export const SAY = {
    first: ["It's very… empty. I like it. You could put a couch there.", "Ima would say it needs a rug."],
    again: ["Hello. It's me again. …It's still quiet.", "Somebody walked here. Oh. I did."],
    job: "Miss Lulu, this is Mrs. Tzenner. Flag. Lunch. Chicken. I don't know what the third one is. Somebody wrote it.", jobL: "In that order?", jobR: "It's the moon. Who's checking?", all: ["Flag, lunch, chicken. Now I can jump."],
};
// ── 🧺 the picnic ──
export const PIC = {
    lay: "Lay the tablecloth", sit: "Sit down and eat", throw: "Hold: Shake it out", dip: "And let go…", toss: ["Throw a piece up", "Another one", "Last one. High"], under: { touch: "Get under it: drag ← →", key: "Get under it: ← →" }, up: "Get up",
    air: ["…It's still opening.", "Any minute now."], down: ["Flat. The first time. Ima has to see this.", "No wrinkles! I should do this at home."],
    open: [["L", "Let's see what she packed. Kugel."], ["L", "And in the little pot: kugel."], ["L", "And in the napkin, for after… kugel."]], openAgain: [["L", "Kugel. Good. I was worried."]],
    how: ["And how do I eat it? I'm wearing a fishbowl.", "Oh! Faivish made a drawer."], got: ["Mmm. It comes down very politely.", "I ate that from the TOP.", "That one saw more than I did."], miss: ["Twenty-second rule. It's the moon.", "It's a little dusty. So is Uncle Heshy's.", "It landed slowly. That counts as a plate."],
    end: ["That's the best lunch I ever had on a floor.", "The table stays. Somebody will come. Somebody always comes."], endAgain: "Same table. Same kugel. Better every time.",
};
// ── 🚩 the flag ──
export const FLAG = {
    here: "Plant the flag", in: "This one", pick: { touch: "Swipe: ← → another cloth · ↑ ↓ another edge", key: "← → another cloth · ↑ ↓ another edge" }, push: "Push it in", tug: "Give it a shake", fix: "Straighten the flag",
    six: "Ima packed six tablecloths. In case.", up: ["I push it down, it pushes me up!", "Down. No. DOWN. Not me!"], late: "When I come down. THEN push.", good: ["Ha! With my whole weight. Both pounds of it.", "That went in!"], in3: "It's in. It's not going anywhere. It's the only one of us.",
    wave: ["There's no wind. It just doesn't know how to stop.", "It's still going. Look at it. Somebody tell it."], mine: ["There. Now it's somewhere.", "Now you can tell people: left at the tablecloth."], fixed: ["Straight. A little to the left. …Now it's me who's crooked.", "There. You were slouching."],
};
// ── 🐔 the chicken ──
export const HEN = {
    see: ["Is that… a CHICKEN?", "Is that a chicken in a JAR?"], run: ["Wait! I only want to say hello!", "It's fast! For a pickle jar!"], got: "Got you!", hi: "Say hello", lean: "Helmet to the glass",
    talk: [["L", "Hello."], ["C", "…"], ["L", "I see your mouth moving. There's no air. I can't hear a thing."]], close: [["C", "BAWK."], ["L", "Oh! There you are. HELLO!"], ["L", "You were here first?"], ["C", "Bawk."], ["L", "Getzel's missing one. He won't admit it."], ["C", "Bawk bawk."], ["L", "Fine. I won't tell him either."], ["L", "You want to come home with me?"], ["C", "…"], ["C", "Bawk."], ["L", "With this view? I also wouldn't."]],
    again: [["C", "Bawk!"], ["L", "It's me! You got bigger. Or it's the jar."], ["C", "Bawk."], ["L", "Everybody's fine. They ask about you. They don't say so."]], label: ["LUFT'S", "PICKLES"], egg: "It laid an EGG! …How do you even pack that?",
};
// ── 📞 Ima. Every word needs three seconds, so she answers the thing before. ──
export const IMA = {
    ring: "Pick up the phone", get: "Of course. HERE there's a signal.",
    talk: [["I", "Lulu! Finally! Where are you?", 0.6], ["L", "On the MOON, Ima!", 2.4], ["I", "I said, where ARE you?", 0], ["L", "I already ate!", 2.2], ["I", "On the MOON?", 0], ["L", "Kugel!", 2.2], ["I", "Did you eat?", 0], ["L", "It's very quiet here!", 2.4], ["I", "And what did you eat?", 0], ["L", "Ima, you're three seconds behind.", 2.2], ["I", "So if it's quiet, who's shouting?", 0], ["L", "I love you! Bye!", 2.6], ["I", "I'm not behind. You're EARLY.", 1.2], ["I", "I love you too. Take a sweater.", 0]],
    screens: ["I'm at the store window! Everybody's looking! Stand up straight!", "They have you on EVERY screen. Wave! Not like that. Like a person!", "The man next to me says it's Hoboken. I told him, that's my DAUGHTER, and that's not Hoboken."],
    building: "I told the whole building. They want to know what you ate.",
    hungry: "I'm about to eat!", again: [["I", "Again the moon?", 1.8], ["L", "Hi Ima!", 2.4], ["I", "There are other places, you know. There's the Catskills.", 0.6], ["I", "Hi, mamaleh.", 0]],
};
// ── 🥔 ──
export const STONE = { take: "Pick up the potato", said: "It's a potato! …It's a stone. It's a very good stone." };
/** The same words on a finger's button: fourteen letters fit on one */
export const SHORT = { "Lay the tablecloth": "Tablecloth", "Sit down and eat": "Sit down", "Hold: Shake it out": "Shake it out", "Throw a piece up": "Throw one", "Last one. High": "Throw it high", "Give it a shake": "Shake it", "Straighten the flag": "Straighten it", "Helmet to the glass": "Lean in", "Pick up the phone": "Pick up", "Pick up the potato": "Pick it up" };
