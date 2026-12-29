// features/fivemin/ch1.js — CHAPTER 1 · THE BULB, as data (run.js reads it; story.md 1.1 and 1.5–1.7; 1.2 is dish.js, 1.3 night.js, 1.4 garage.js).
export const CH1 = { n: 1, name: "THE BULB", beats: [
    // 1.1 · a nice day
    { id: "nice", from: { day: true, car: { s: 12180, d: 1.75, dir: 1 } }, steps: [
        ["do", "wake"], 1.0, "there", "almost", "pickle", ["go", "map"], 0.3, "goesaround", "cantlook", "bagel", ["go", "mapoff"],
        ["until", "row1"], 0.9, "whoputs", "nobody", "butwho", "city", "notcity",
        ["until", "row2over"], ["if", "row2all", ["whoo", "again"], ["missed", "iknow"]],
        ["until", "row3near"], "notside", ["until", "row3over"], ["if", "row3took", ["donttell", "telling"], ["wasnt", "looked"]],
        ["until", "light"], "honk", ["go", "horn"], ["until", "tooted", [[4, ["do", "dinahonks"]]]], ["go", "waves"], 0.7, "waved", "where", "byhouse", "laundry", "whose", 0.9, "holddish",
        ["until", "phone"], ["do", "ring"], "driving", "speaker", "thisweek", ["go", "mirror"], 1.0, "whatis", "storm", "hadcar", "lips", "oneseat", "sayears", "ears", "whoisit", "itslulu", 0.4, "mydish", "hasit", ["go", "hangup"],
        ["until", "longcurve"], 7, "loveroad", "somewhere", ["until", "home"], ["do", "gold"], ["beat", "dish"] ] },
    // 1.2 · the dish (dish.js)
    { id: "dish", cut: true, from: { set: "dish" }, steps: [
        ["until", "atbubbe"], ["if", "parkedthere", [["until", "gavedish", [[9, ["go", "comesout"], "sitsit"]]]]],
        ["while", "staying", [0.2, "hereis", "justfinished", "another", "says1962", "recipe", "whyfriday", "bigtable", "soup", "comeafter", "toeverybody", ["go", "leanout"], 0.5, "earrings", ["go", "earhand"], 0.9, "notmine", "whosethen", 0.8, "goingrain", ["go", "rolls"], ["until", "caught"]], [["go", "rolls"], ["until", "caught"]]],
        ["if", "dinahasit", ["ow"]], ["until", "offhome"], ["beat", "night"] ] },
    // 1.3 · is it on? (night.js)
    { id: "night", cut: true, from: { set: "bed" }, steps: [
        ["until", "ringing"], ["until", "answered"], 0.5, "sleeping", "noyes", "gowindow", "ifwhat", "lightwater", ["until", "atwindow"], ["beat", "window"] ] },
    { id: "window", from: { set: "window" }, steps: [
        1.0, "itsoff", ["go", "lookstreet"], 1.3, "everybody", 0.3, "shoes", "menow", "gooddriver", "whofor", "boats", "whatboats", "careful", ["until", "onstairs", [[14, "nostairs"]]],
        "stayon", "imfine", "third", ["until", "creaked"], 0.5, "thatthird", ["until", "out"], ["beat", "street"] ] },
    { id: "street", from: { set: "street" }, steps: [
        0.8, "ganz", "ganzyes", "ganzdress", "ganzchick", ["until", "nearcar", [[5, "ganzgreen"], [15, "ganzsister"], [26, "ganzhat"], [40, "ganzstill"]]], "ganzdry", "bycar", "hangup", ["go", "ringoff"], ["until", "drivesoff"], ["beat", "garage"] ] },
    // 1.4 · a bulb (garage.js)
    { id: "garage", cut: true, from: { set: "garage" }, steps: [
        1.6, "thebulb", "biglight", "whygarage", "someplace", ["until", "strapped"], 0.5, "sweaterbag", "wearing", "taketwo", ["go", "tug"], 0.9, "comehome", "knocking", "late", ["until", "drovehome"], ["beat", "road"] ] },
    // 1.5 · the road without coins
    { id: "road", cut: true, from: { car: { s: 19180 }, load: true, mirel: "walk" }, steps: [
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
