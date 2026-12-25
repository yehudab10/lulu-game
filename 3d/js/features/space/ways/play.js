// features/space/ways/play.js: 🎬 everything she plays on the site, in one download (load.js): the scenes, the shift, the yard, the two who stand about.
import * as Floor from "./floor.js";
import * as Ground from "./ground.js";
import * as Train from "./training.js";
import { things } from "./yard.js";
export * as Shift from "./shift.js";
export { FK, talk } from "./folk.js";
export { Y } from "./yard.js";

/** Every played scene by name (the pictures and the tests run them one by one). */
export const SCENES = { sweep: Floor.sweep, pane: Floor.pane, cow: Floor.cow, hoses: Ground.hoses, check: Ground.check, count: Ground.count, spin: Train.spin, soup: Train.soup, wall: Train.wall, suit: Train.suit, screw: () => Floor.sweep({ screw: true }) };
things({ spin: Train.spin, wall: Train.wall, soup: Train.soup, suit: Train.suit, sweep: () => Floor.sweep(), pane: Floor.pane, hoses: Ground.hoses, check: Ground.check, count: Ground.count });
