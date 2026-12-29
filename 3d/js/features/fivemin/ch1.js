// features/fivemin/ch1.js — CHAPTER 1 · THE BULB, as data (run.js reads it; story.md 1.5–1.7; 1.1–1.4 come before "road" next).
export const CH1 = { n: 1, name: "THE BULB", beats: [
    // 1.5 · the road without coins
    { id: "road", from: { car: { s: 19180 }, load: true, mirel: "walk" }, steps: [
        ["until", "dark", [[14, ["go", "flash"]], [32, ["if", "wrong", ["wrongway"]]]]], "huh",
        ["until", "met", [[90, ["go", "flash"]]]],
        ["if", "passed", [["go", "arm"], ["beat", "alone"]]] ] },
    { id: "hitch", from: { car: { s: 17548, d: -5.6 }, load: true, mirel: "wait", mirelAt: { s: 17538 } }, steps: [
        ["while", "near", [0.4, "okay", "walking", "inthis", "dropit", 0.2, ["do", "getin"], ["beat", "ride"]], [["do", "gone"], ["go", "arm"], ["beat", "alone"]]] ] },
    { id: "ride", from: { car: { s: 17520 }, load: true, mirel: "car" }, steps: [
        0.9, ["go", "sweater"], "dry", "whomade", "mybubbe", 0.5, ["go", "lookdown"], 0.7, "stitch", 1.4,
        ["until", "moved", [[22, "drivenow"]]], 2.2, "whatbox", "bulb", "garage", "stuff", ["go", "lookaway"],
        ["until", "curve"], "brake", "braking", "init", "justgot", 1.2, ["go", "wipe"],
        ["until", "board"], "checkagain", ["go", "laugh"], 2.6, "sticks", "whenwhat", "watchroad",
        ["until", "atlight", [[3, ["if", "away", ["drovebylight"]]], [50, ["if", "away", ["drovebylight"]]]]], ["beat", "foot"] ] },
    { id: "alone", from: { car: { s: 17300 }, load: true, mirel: "far" }, steps: [["until", "board"], "checkagain", ["until", "atlight", [[45, ["if", "away", ["backlight"]]]]]] },
    // 1.6 · up the outside, and once round
    { id: "foot", from: { park: true, tower: "yard", mirel: "car" }, steps: [
        ["do", "yard"], 1.6, ["if", "with", ["stairs", "rope", "okayokay"]], ["until", "hooked"], ["do", "climb"], ["beat", "climb"] ] },
    { id: "climb", from: { park: true, tower: "rope", mirel: "car" }, steps: [["until", "up"]] },
    { id: "bulb", from: { park: true, tower: "lamp", mirel: "car" }, steps: [["until", "bulbin"]] },
    { id: "round", from: { park: true, tower: "round", mirel: "car" }, steps: [["until", "lit"], ["until", "outside"], ["beat", "outside"]] },
    // 1.7 · from outside
    { id: "outside", from: { park: true, tower: "ground", mirel: "car", lit: true }, steps: [
        ["until", "seen"], ["until", "close", [[40, ["do", "comes"], "cold"]]], ["go", "turn"],
        ["if", "passed", ["sorry", "sawyou", ["do", "aboard"], 0.6, "looks", "never", "always", 2.2, "tea", "made"], ["looks", "never", "always", 2.6, "tea", "made", 0.3, ["do", "aboard"]]],
        0.6, "home", "howlong", 0.6, "today", "weekday", 0.6, "awhile", 0.6, ["do", "white"] ] },
] };
