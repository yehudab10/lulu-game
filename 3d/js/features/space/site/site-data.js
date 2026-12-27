// features/space/site/site-data.js: 🏗️ the place in numbers and words (the site's own metres: x up the lap, z toward the road, y up). Pure.
import { SITE, PAINT } from "../data.js";

export const C = Object.assign({}, PAINT, { stone: "#D3CAB8", stone2: "#BDB3A0", paver: "#E2D7C2", asphalt: "#5D6066", asphalt2: "#53565C", line: "#F4F0E4", gravel: "#C9B99A", wood: "#A8713F", wood2: "#8A5636", roof: "#2A7C78", roof2: "#23696A", glass: "#35596B", dark: "#2B3036", steel: "#AEB6BD", steel2: "#8E979E", hedge: "#4E8A45", leaf: "#5FA550", leaf2: "#4C8F47", trunk: "#7A5238", straw: "#EDC45B", white: "#FBF7EC", brass: "#D9A441", inside: "#E9DFC9" });
export const GATE = { x: SITE.gate.x, z: 133.2, half: 10.5, w: 13, booth: { x: -39.4, z: 128.6 }, man: { x: -41.9, z: 129.6 } };
export const LOT = SITE.lot, STALL = { w: 3, z0: 111.5, z1: 122.5 };
export const CONTROL = { x: SITE.control.x, z: SITE.control.z, r: 10.5, door: { x: SITE.control.x - 10.5, z: SITE.control.z } };
export const SHOP = { x: SITE.shop.x, z: SITE.shop.z, w: 14, d: 9, h: 4.4, door: { x: SITE.shop.x, z: SITE.shop.z + 4.5 } };
export const HANGAR = { x: SITE.hangar.x, z0: -10, z1: 38, r: 14, wall: 3.2, rise: 10.6, door: 10, doorH: 10.8 };
export const PAD = { x: SITE.pad.x, z: SITE.pad.z, y: SITE.pad.y, r1: 21, r0: 14.6, hole: 3.7 };
export const TOWER = { x: SITE.tower.x, z: SITE.tower.z, half: 2.3, top: 41, foot: SITE.pad.y };
export const STAND = { x0: -20, x1: 4, z0: 57, rows: 4, step: 1.5, up: 0.45 };
export const BOARD = { x: -29, z: 41, w: 11.5, h: 5, y: 3.4 };
export const CRAWL = [[-66, 40], [-65, 50], [-52, 54], [-36, 46], [-22, 26], [-2, -8], [16, -34], [30, -50]];
/** Coach Springer's training yard: its middle, half its side (clear inside), half the way in (on the hangar's side, −x). */
export const YARD = { x: 6, z: 26, r: 7, gap: 1.6 };
export const CROSS = SITE.x;
/** Lamp heads: [x, y, z, how far they light, how strong]. */
export const LAMPS = [[-24, 6, 126, 9, 0.4], [-52, 6, 90, 9, 0.4], [-80, 6, 90, 8, 0.35], [-6, 6, 98, 8, 0.35], [20, 6, 98, 8, 0.35], [-6, 6, 80, 8, 0.35], [30, 6, 72, 8, 0.35], [-44, 6, 62, 8, 0.35], [-74, 6, 62, 7, 0.3], [-34, 6, 26, 9, 0.35], [-10, 6, -4, 9, 0.35]];
/** Floodlight masts round the pad. */
export const FLOODS = [[14, -38], [68, -34], [70, -92], [12, -90]];
/** Is x, z on something hard (the lens of the car and her feet ask)? The whole place is walked and driven; the grass between is grass. */
export const inYard = (x, z, m = 0) => x > SITE.x0 - m && x < SITE.x1 + m && z > SITE.z0 - m && z < SITE.z1 + m;
/** How high the ground is there (the pad's mound with its slopes, the rows of the stand). */
export function heightAt(x, z) {
    const r = Math.hypot(x - PAD.x, z - PAD.z); if (r < PAD.r1) return PAD.y * Math.min(1, Math.max(0, (PAD.r1 - r) / (PAD.r1 - PAD.r0)));
    if (x > STAND.x0 && x < STAND.x1 && z > STAND.z0 && z < STAND.z0 + STAND.rows * STAND.step + 1.2) return (Math.min(STAND.rows - 1, Math.floor((z - STAND.z0) / STAND.step)) + 1) * STAND.up; return 0;
}
/** Hard ground for wheels: the way in, the lot, the crawler road, the yards. */
export function hardAt(x, z) {
    if (z > 122 && Math.abs(x - GATE.x) < 8.5) return true; if (x > LOT.x0 && x < LOT.x1 && z > LOT.z0 && z < LOT.z1) return true; if (x > -84 && x < -44 && z > 34 && z < 66) return true;
    for (let i = 0; i < CRAWL.length - 1; i++) { const [a, b] = CRAWL[i], [c, d] = CRAWL[i + 1], L = (c - a) ** 2 + (d - b) ** 2, u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / L)); if (Math.hypot(x - a - u * (c - a), z - b - u * (d - b)) < 7) return true; } return Math.hypot(x - PAD.x, z - PAD.z) < 30 || Math.hypot(x - CROSS.x, z - CROSS.z) < 16 || Math.hypot(x - HANGAR.x, (z - 14) * 0.7) < 17;
}
export const BOARDS = { tag: "Up. And back. Usually in that order.", stand: "WATCHING FROM HERE", line: "THIS IS THE LINE", screw: "DAYS SINCE THE LAST EXTRA SCREW", lift: "UP ↑", exit: "EXIT THROUGH SPACE" };

/** What the big clock says. */
export const CLOCK = {
    idle: ["did everybody eat?", "bring a sweater", "it's colder up there", "nobody touch anything", "somebody call Reb Zev", "the floor is clean. keep it clean"],
    wake: "she's drinking up. stand behind the rope", count: "hold your hat", fly: "wave. they like it", back: "watch the brooms", landed: "and that's how you park", tipped: "it's resting", scrub: "not today", shut: ["CLOSED TODAY", "go home. eat. rest"], going: "somebody is IN it",
};
/** Why it didn't go (the clock's number picks one: everybody hears the same reason). who = data.js › WHO */
export const SCRUBS = [
    ["besen", "Stop! There's a crumb on the pad. Nobody flies over a crumb."], ["tzenner", "Hold the count. Somebody's mother is on the phone."], ["faivish", "Wait. I have a screw in my pocket. I didn't have one before."],
    ["besen", "Who left the kugel in the engine? It's still warm. It's good, but still."], ["tzenner", "It's a little windy. My sheitel says no."], ["zanvil", "There's a cow on the line. From across the road. She has a ticket."],
    ["faivish", "The door was painted shut. It's a very nice paint job."], ["tzenner", "I lost count. I'm not starting again, my throat."], ["besen", "The rocket is parked on somebody's hose. We'll wait till they're done watering."], ["zanvil", "It's not on my list. I can't let it leave."],
];
/** The count: second → what comes over the loudspeaker (Mrs. Tzenner). */
export const COUNT = [[-120, "Two minutes. If you need to go, go now."], [-60, "One minute. Behind the rope. BEHIND it, Mister."], [-30, "Thirty seconds. Put your phones up. Not that high."], [-10, "Ten."], [-9, "Nine."], [-8, "Eight."], [-7, "Seven."], [-6, "Six."], [-5, "Five."], [-4, "Four. Did everybody eat?"], [-2.6, "Fine. Three, two…"], [0.4, "GO! Go, go, go!"], [9, "Look at that. Like an elevator with ambition."], [27, "It's in the cloud. It's fine. I'm fine."], [86, "Here comes the bottom half. Move your cars."]];
export const LANDED = ["It stood! Somebody write that down.", "Right on the brooms. I want that floor swept again.", "Perfect. My nephew can't park a Honda like that."], TIPPED = ["It's resting. It had a long day.", "That's called a horizontal landing. We invented it.", "Nobody saw that. You. Did you see that? You didn't."];
