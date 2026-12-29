// features/fivemin/ears.js — THE SOUNDS OF 1.2 TO 1.4: which cue of dish.js, night.js and garage.js is which sound (sound.js › home; docs/next/five/sound/WHERE.md). A sound that isn't there (yet) leaves the small tone that stands in for it.
import * as X from "./sound.js";
import * as BAND from "./band.js";
let cur = null, ring = null, lot = null;
/** One scene ahead. */
export const fetchHome = (place = "home") => { if (place === "ring") BAND.load(); else X.load(place); };      // ("block": 2.4, "second": 2.5 on top of "home"; "puddle": 2.3, "park": 2.6, "bench" and "late" on top of "park": 3; "drive": 3.2 to 3.6, on top of "park"; "ring": the band, band.js)
/** A place begins: "dish" "room" "stairs" "street" "garage" "kitchen" "block"; "puddle" "old" "dry" (2.3: update({ t, k: how fast 0…1, wet: water under the wheels 0…1 })); "parkway" (2.6: update({ t, v, row, still }); with rain: 1 it's the night of chapter 3). Same words as the storm's sound: update(S) every frame, thunder(v, late), stop(). */
export function ears(place) {
    const E = ["puddle", "old", "dry"].includes(place) ? X.puddle() : place === "parkway" || place === "drive" ? X.parkway() : X.home(); let t = null; E.at(place); if (place === "garage") E.umbrella(true); cur = E; ring = null;
    return { at: p => E.at(p), update(S) { const dt = t == null ? 0 : Math.max(0, S.t - t); t = S.t; E.update(dt, S); }, thunder(v = 0.5, late = 0) { E.thunder(late, Math.min(1, 0.4 + v)); }, stop() { E.stop(); if (cur === E) cur = null; } };
}
// cue: [the file it needs, what to do]
const IS = {
    "home.phone": ["ring-night", E => { ring = E.ring(); }], "home.pickup": ["line", E => { if (ring) ring.end(); ring = null; E.line(true); }], "home.hangup": ["hang-up", E => E.line(false)],
    "home.shoe": ["slippers-1", E => E.slippers()], "home.step": ["stair-1", (E, i = 0) => E.stair(i === 2 ? 4 : i + 1)], "home.creak": ["stair-third", E => E.stair(3)], "home.door": ["front-door", E => E.door()],
    "garage.edge": ["crate-slide-1", E => E.slide()], "garage.strap": ["strap-1", E => E.strap()], "garage.tug": ["strap-1", E => E.strap()], "garage.cardoor": ["door-shut", E => E.carDoor()], "garage.mirror": ["rain-umbrella", E => E.umbrella(false)],
    "dish.foil": ["foil-1", E => E.foil()], "dish.catch": ["foil-1", E => E.foil()],
    "dish.street": ["street-day", E => E.at("dish")], "dish.brake": ["brake-soft", E => E.brake()], "dish.coin": ["coin-1", (E, i = 0) => E.coin(i)], "dish.give": ["dish-give", E => E.give()], "dish.tug": ["dish-tug-1", E => E.tug()], "dish.door": ["door-hurry", E => E.hurry()], "dish.earring": ["earring", E => E.earring()],
    // (home.light is the lighthouse going over her ceiling, not a lamp; home.nolight is the one time it doesn't)
    "home.light": ["light-pass", E => E.beam()], "home.nolight": ["rain-glass", E => E.nobeam()], "home.doorshut": ["door-fall", E => E.shut()], "home.carkey": ["key-fob", (E, d) => E.key(d)], "home.beams": ["relay", E => E.beams()],
    // (garage.trunk: the box comes to lie on it. There's no lid)
    "garage.lift": ["box-lift", E => E.lift()], "garage.setdown": ["box-down", E => E.down()], "garage.shuffle": ["box-shuffle-1", E => E.shuffle()], "garage.trunk": ["box-trunk", E => E.trunk()],
    "kitchen.shoulder": ["shoulder-1", E => E.shoulder()], "kitchen.stove": ["stove-light", E => E.stove()], "kitchen.chair": ["chair-out", E => E.chair()], "kitchen.bowl": ["bowl", E => E.bowl()], "kitchen.spoon": ["spoon-1", E => E.spoon()],
    // (doors.knock is one knuckle, doors.rub one stroke; doors.curtain says how far up the street, 0 to 1)
    "doors.curtain": ["curtain-1", (E, d) => E.curtain(d)], "doors.cat": ["cat-asks", E => E.cat()], "doors.knock": ["knuckle-1", E => E.knuckle()], "doors.chair": ["chair-under", E => E.wedge()], "doors.open": ["door-opens", E => E.opens()], "doors.shut": ["door-shuts", E => E.shuts()], "doors.steps": ["steps-up", E => E.steps()],
    "doors.pipe": ["rain-pipe", E => E.pipe()], "doors.hold": ["pipe-held", E => E.hold()], "doors.down": ["he-lands", E => E.lands()], "doors.glasses": ["glasses", E => E.glasses()], "doors.rub": ["rub-1", E => E.rub()],
    // (2.3. puddle.tram: the trolley above ground; puddle.van stands there, puddle.vanoff leaves)
    "puddle.splash": ["splash-1", (E, k, pan) => E.splash(k, pan)], "puddle.high": ["splash-high", (E, pan) => E.high(pan)], "puddle.lift": ["house-lift", (E, pan) => E.lift(pan)], "puddle.steps": ["house-steps", (E, pan) => E.steps(pan)], "puddle.down": ["house-down", (E, k, pan) => E.down(k, pan)],
    "puddle.bell": ["tram-bell", E => E.bell()], "puddle.trolley": ["tram-under", E => E.trolley()], "puddle.tip": ["under", E => E.tip()], "puddle.back": ["under", E => E.back()], "puddle.tram": ["tram-by", (E, pan) => E.tram(pan)], "puddle.skates": ["skates", (E, pan) => E.skates(pan)],
    "puddle.horn": ["horn-here", E => E.horn()], "puddle.answer": ["answer-1", (E, i, pan, m) => E.answer(i, pan, m)], "puddle.van": ["van-waits", (E, pan, m) => E.van(pan, m)], "puddle.vanoff": ["van-leaves", E => E.vanoff()],
    // (park.turn: how many seconds she rolls forward first; without it 1)
    "park.toot": ["horn-dent", (E, pan) => E.toot(pan)], "park.answer": ["horn-park", E => E.answer()], "park.turn": ["park-back", (E, s) => E.turn(s)], "park.kerb": ["kerb", E => E.kerb()], "park.still": ["engine-off", E => E.still()], "park.bird": ["one-bird", E => E.bird()],
    // (2.1. lot.torch(false): off; lot.step("mirel" | "lulu", pan, how near); they come with the place "town")
    "lot.window": ["booth-window", (E, pan) => E.window(pan)], "lot.torch": ["torch-1", (E, on) => E.torch(on)], "lot.knob": ["sleeve", E => E.sleeve()], "lot.step": ["step-her-1", (E, who, pan, k) => E.step(who, pan, k)],
    // (3, by day and at night. late.rain needs nothing: the bed goes by v and still; late.clasp(false) ends it early)
    "bench.steps": ["flat-steps", E => E.walks()], "bench.belt": ["belt", E => E.belt()], "bench.bag": ["handbag", E => E.bag()], "bench.sit": ["bench-sit", E => E.sits()], "bench.door": ["door-shut", E => E.shuts()], "bench.off": ["car-pulls", E => E.drives()],
    "late.cardoor": ["door-shut", E => E.shuts()], "late.getout": ["door-shut", E => E.shuts()], "late.rain": ["rain-bench", E => E.rains()], "late.pat": ["pat", E => E.pat()], "late.coat": ["wet-coat", E => E.coat()], "late.foil": ["choc-foil", E => E.foil()], "late.brush": ["wool-brush", E => E.brush()],
    "late.clasp": ["polish", (E, on) => E.polish(on)], "late.frontdoor": ["door-open", E => E.opens()], "late.backdoor": ["door-open", E => E.opens(true)], "late.belt": ["belt", E => { E.shuts(0.5); E.belt(0.2); }],
    // (3.2 to 3.6. drive.coin and drive.accordion go by the note; drive.lean may come every frame. The accordion is told its notes an octave up, and plays them where a car has room for them. update() may also say truck: how many metres away it is, truckPan −1…1, truckV m/s)
    "drive.lights": ["starts-up", (E, pan) => E.lights(pan)], "drive.fits": ["fits", E => E.fits()], "drive.coin": ["foil-coin-1", (E, i, m) => E.gold(i, m)], "drive.sheets": ["sheet", (E, pan) => E.linen(pan)], "drive.bite": ["bite", E => E.bite()], "drive.truck": ["truck-old", E => E.sets()], "drive.pothole": ["pothole", (E, pan) => E.hole(pan)], "drive.cough": ["truck-dies", (E, pan) => E.dies(pan)], "drive.beep": ["truck-beep", (E, pan) => E.beeps(pan)],
    "drive.timer": ["timer-wind", (E, on) => E.timer(on)], "drive.ring": ["timer-ring", E => E.rings()], "drive.box": ["box-in-1", E => E.box()], "drive.tower": ["tower-in", E => E.tower()], "drive.seat": ["gets-in", E => E.gets()], "drive.lean": ["tower-lean-1", (E, k) => E.leans(k)], "drive.accordion": ["reed-62-1", (E, m, s) => E.reed(m - 12, s)], "drive.answer": ["bus-answers", (E, pan) => E.busAnswers(pan)], "drive.bus": ["bus-goes", (E, pan) => E.busGoes(pan)], "drive.kitchen": ["steel-door", E => E.kitchen()], "drive.flash": ["flash-1", E => E.flash()],
    // (3.7 to 3.9. These belong to the band: they need nothing but that it's there. ring.hand: the how-manieth in a row, in how many seconds; ring.stamp: how hard; "ring.cheer": how near, which side)
    "ring.hand": ["ring-hand-1", (E, i, late) => E.hand(i, late)], "ring.hop": ["stamp-1", (E, on) => E.hop(on)], "ring.stamp": ["stamp-all-1", (E, v) => E.stamp(v)], "ring.whirl": ["cheer-1", E => E.whirl()], "ring.cheer": ["cheer-1", (E, k, pan) => E.cheer(k, pan)], "ring.doors": ["ring-doors", E => E.doors()], "ring.flash": ["flash-1", E => E.flash()],
    "ring.sheet": ["sheet", E => E.sheet()], "ring.horns": ["beep-1", (E, pan) => E.horns(pan)], "ring.bus": ["bus-held", (E, pan) => E.bus(pan)], "ring.train": ["train", E => E.train()], "ring.confetti": ["popper-1", (E, pan) => E.confetti(pan)], "ring.chair": ["pushed-1", (E, i, pan) => E.chair(i, pan)], "ring.cake": ["cake-down", E => E.cake()], "ring.bag": ["foil-bag", E => E.bag()], "ring.night": ["applause", E => E.night()],
    "second.drop": ["dish-falls", E => E.drop()], "second.window": ["sash", E => E.sash()], "second.blind": ["blind", E => E.blind()], "second.fingers": ["slats-part", E => E.fingers()], "second.letgo": ["slats-back", E => E.letgo()], "second.hush": ["engine-idle", E => E.hush()],
};
/** True: it has been heard. */
export function hear(name, ...a) {
    const s = IS[name]; if (name.startsWith("ring.")) { if (!s || !X.has(s[0]) || !BAND.FOLK) return false; s[1](BAND.FOLK, ...a); return true; } if (name.startsWith("lot.")) { if (!s || !X.has(s[0])) return false; s[1](lot || (lot = X.lot()), ...a); return true; }      // (2.1 has no ears of this kind)
    if (!cur || !s || !X.has(s[0]) || !cur[name.startsWith("puddle.") ? "tip" : /^(park|bench|late|drive)\./.test(name) ? "turn" : "ring"]) return false; if (name.startsWith("kitchen.")) cur.at("kitchen"); s[1](cur, ...a); return true;
}
