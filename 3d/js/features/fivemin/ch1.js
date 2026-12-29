// features/fivemin/ch1.js — CHAPTER 1 · THE BULB, as data (run.js reads it; story.md 1.5–1.7; 1.1–1.4 come before "road" next).
export const CH1 = { n: 1, name: "THE BULB", beats: [
    // 1.5 · the road without coins
    { id: "road", from: { car: { s: 19180 }, load: true, mirel: "walk" }, steps: [
        ["until", "dark", [[14, ["go", "flash"]], [32, "wrongway"]]], "huh",
        ["until", "met", [[90, ["go", "flash"]]]],
        ["if", "passed", ["passed", ["beat", "alone"]]] ] },
    { id: "hitch", from: { car: { s: 17548, d: -5.6 }, load: true, mirel: "wait", mirelAt: { s: 17538 } }, steps: [
        ["while", "near", [0.4, ["if", "honked", ["honkat"]], "oneam", "midwood", "other", "circle", 0.3, ["do", "getin"], ["beat", "ride"]], [["do", "gone"], "passed", ["beat", "alone"]]] ] },
    { id: "ride", from: { car: { s: 17520 }, load: true, mirel: "car" }, steps: [
        1.0, ["go", "sweater"], "knit", "mybubbe", 0.7, "stitch", 0.8, "people",
        ["until", "moved", [[22, "couch"]]], 1.6, "behind", "bulb", "sent", "howknow", "sweaters",
        ["until", "half", [[45, "couch"]]], "brake", "twomin", "isthatall", 0.8, ["go", "wipe"],
        ["until", "board", [[60, "couch"]]], "checkagain", ["go", "laugh"], 2.2, "sticks", "whatsticks", "watchroad",
        ["until", "atlight", [[2, ["if", "away", ["drovebylight"]]], [50, ["if", "away", ["drovebylight"]]]]] ] },
    { id: "alone", from: { car: { s: 17300 }, load: true, mirel: "far" }, steps: [["until", "board"], "checkagain", ["until", "atlight", [[45, ["if", "away", ["backlight"]]]]]] },
    // 1.6 · the tower
    { id: "foot", from: { park: true, load: true, mirel: "car" }, steps: [
        ["do", "straps"], ["do", "door"], 0.5, ["if", "with", ["notcoming", "seenit"]],
        ["until", "unstrapped", [[30, ["go", "flash"]]]], 0.5, ["if", "up", [], [["do", "hoistup"]]] , ["beat", "door"] ] },
    { id: "door", from: { park: true, foot: "door", mirel: "car" }, steps: [["do", "door"], ["until", "inside", [[30, ["go", "flash"]]]]] },
    { id: "up", from: { park: true, tower: "foot", mirel: "car" }, steps: [["until", "lit"]] },
    // 1.7 · from outside
    { id: "outside", from: { park: true, foot: "door", mirel: "stand", lit: true }, steps: [
        ["do", "firstlight"], ["until", "close", [[40, ["do", "comes"], "frozen"]]], ["go", "turn"],
        ["if", "passed", ["drovepast", "usedto"]],
        "looks", "what", "outside", 2.4, "tea", "stillhot", "yes", "notlong", 0.4, ["do", "aboard"], 0.6, "east8", "howlong", 0.8, "today", "weekday", 0.6, "awhile", 0.6, ["do", "white"] ] },
] };
