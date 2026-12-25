// features/space/site: 🏗️ the place: gate, lot, hangar, mission control, shop, pad and tower, its people, and the launch as everybody on the ground sees it.
/** built(): the copy near her stands · rocket(): the ship on the pad (rocket.js › makeShip) or null while it's away · hold(who) / release(who): the ride has the ship, the show keeps its hands off ·
 *  lift(k): the tower's lift, 0 = the ground, 1 = the arm · arm(k): the arm, 1 = at the hatch · hush: the people say nothing (a talk of hers is on) */
export const api = { built: () => false, rocket: () => null, hold: () => false, release: () => {}, lift: () => {}, arm: () => {}, hush: false };
export function init() {}
