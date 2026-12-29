// features/fivemin/ears.js — THE SOUNDS OF 1.2 TO 1.4: which cue of dish.js, night.js and garage.js is which sound (sound.js › home; docs/next/five/sound/WHERE.md). A sound that isn't there (yet) leaves the small tone that stands in for it.
import * as X from "./sound.js";
let cur = null, ring = null;
/** One scene ahead. */
export const fetchHome = (place = "home") => { X.load(place); };      // ("block": 2.4, "second": 2.5 on top of "home")
/** A place begins: "dish" "room" "stairs" "street" "garage" "kitchen" "block". Same words as the storm's sound: update(S) every frame, thunder(v, late), stop(). */
export function ears(place) {
    const E = X.home(); let t = null; E.at(place); if (place === "garage") E.umbrella(true); cur = E; ring = null;
    return { at: p => E.at(p), update(S) { const dt = t == null ? 0 : Math.max(0, S.t - t); t = S.t; E.update(dt); }, thunder(v = 0.5, late = 0) { E.thunder(late, Math.min(1, 0.4 + v)); }, stop() { E.stop(); if (cur === E) cur = null; } };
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
    "second.drop": ["dish-falls", E => E.drop()], "second.window": ["sash", E => E.sash()], "second.blind": ["blind", E => E.blind()], "second.fingers": ["slats-part", E => E.fingers()], "second.letgo": ["slats-back", E => E.letgo()], "second.hush": ["engine-idle", E => E.hush()],
};
/** True: it has been heard. */
export function hear(name, ...a) { const s = IS[name]; if (!cur || !s || !X.has(s[0])) return false; if (name.startsWith("kitchen.")) cur.at("kitchen"); s[1](cur, ...a); return true; }
