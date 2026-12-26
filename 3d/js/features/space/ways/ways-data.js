// features/space/ways/ways-data.js: 🎟️ the numbers of the ways in: what the work pays, what a seat costs, what goes wrong and how often. Pure (the sims, the benchmark and the tests
// import it in node). The words are ways-lines.js, the sums rules.js, where everything stands is PLACES below, in the site's own metres (../data.js › SITE).

/** The five ranks and what a shift pays [okay, well] (an ordinary honest hour for each rank, as careers' other rows: scripts/money-benchmark.mjs). From rank 4 the shift IS a flight. */
export const RANKS = ["Sweeper", "Ground crew", "Trainee", "Crew", "Captain"];
export const PAY = [[80, 104], [106, 140], [130, 174], [156, 208], [184, 234]];
export const SHIFT = { mins: [5, 7], calls: [3, 3] };

/** How somebody moves up: nobody counts points at her, a person has seen her work. `good`: shifts that went well at this rank; the screw in Faivish's hand is worth two of them. */
export const UP = { floor: 3, screw: 2, ground: 3, flights: 3, flown: 0.55, pass: 0.5 };

/** 💺 A seat, bought from Reb Zev in person. He starts at `open`; every time her face shows how much she wants it he adds `glad`; a straight face to the end takes `calm` off. */
export const SEAT = { open: 150000, floor: 120000, glad: 15000, calm: 30000, most: 240000, again: 0.8 };
/** 🚀 Her own: the Long Schlep in her paint. `price` once, `fuel` a launch, `keep` a day on THE BILLS (two weeks behind → he paints it back); there's one couch beside hers, and on her own rocket she says whose it is. */
export const OWN = { price: 650000, fuel: 9000, keep: 700, lapse: 2, seats: 1, repaint: 4000 };
/** 😐 The bargain: how fast it makes her glad, how long a straight face lasts, when he looks. */
export const FACE = { joy: 2.4, shown: 0.35, hold: 2.6, rest: 1.5, look: [0.85, 1.5], gap: [0.9, 2.1], warn: 0.5, things: 5, looks: 2 };
export const HULLS = [
    { id: "schlep", name: "SCHLEP-X's own", cream: "#F6EEDC", trim: "#D8432E", belt: "#2F8F8B" }, { id: "pink", name: "Her pink", cream: "#FBD7E3", trim: "#D6336C", belt: "#6A2C70" },
    { id: "mint", name: "Bubbe's kitchen", cream: "#DDF0E2", trim: "#2E7D5B", belt: "#F2B93B" }, { id: "plum", name: "The good curtains", cream: "#E9DDF2", trim: "#6A3E8E", belt: "#E0A43A" }, { id: "sky", name: "A nice Tuesday", cream: "#DCEBF7", trim: "#2B6CB0", belt: "#F28C5B" },
];
export const NOSES = [{ id: "kugel", name: "A kugel" }, { id: "teapot", name: "A teapot lid" }, { id: "rooster", name: "Getzel's weather rooster" }, { id: "bow", name: "A bow" }];
export const NAMES = ["THE LONG SCHLEP", "NOT NOW, IMA", "UP AND BACK", "LULU'S BUBBLE", "FASTER THAN THE B6", "SOMEBODY'S COUSIN"];

/** 🏛️ Favors: the rung of ctx.power each needs (somebody returns her calls), and who minds. */
export const RIB = { n: 3, amp: [0.1, 0.17, 0.25], speed: [1.1, 1.7, 2.3], catch: 0.075 };
/** Shaya's tape: how fast it can come off (metres a second) before it tears. */
export const TAPE = { w: 0.62, fast: 0.3, tears: 0.16 };
export const FAVOR = { ribbon: 1, photo: 2, nephew: 3 };

/** 🕶️ The crooked ways. `base` + `slope` × (1 − how well her hands did it): somebody looks twice. `heat` a face they have seen lately, `cool` seconds until half of it is forgotten. */
export const CROOK = {
    base: { suit: 0.02, papers: 0.03, soup: 0.03, call: 0.02 }, slope: { suit: 0.24, papers: 0.26, soup: 0.25, call: 0.2 }, heat: 0.06, cool: 1500, most: 0.95, plate: 45,
    charge: { suit: "WEARING A STRANGER'S SPACESUIT", papers: "PAPERS SAYING SHE IS AN ASTRONAUT", soup: "TRAVELING AS SOUP", parcels: "KUGEL IN A SPACESUIT" },
    /** What being caught costs, all in all (the court, the evening, the lawyer), for the sim. */
    fine: 170,
};
/** 📦 Mutty at the fence buys things that have BEEN UP. She sews them into the suit before she goes: each one more is worth a little less and shows a little more; his table fills up too. */
export const PARCEL = { pay: 124, less: 0.87, sew: 0.011, slack: 1.62, shelf: 0.035, clear: 420, room: 8 };
/** 📄 What Mr. Presser's papers cost at Getsh's · 🎂 what a cake for a very important speaker costs (the prank's bill, it comes to Yitta, and Yitta comes to her). */
export const PAPERS = 45, CAKE = 180;
export const MINS = { crook: 14, flight: 8 };

/** 🔩 The screw off the floor. */
export const SCREW = { souvenir: 60 };

/** 🎪 What the training brings into Coach Springer's yard (the yard itself, its fence and its pennants are the site's: site/site-data.js › YARD). */
export const YARD = { x: 6, z: 26, wash: { x: 9.2, z: 32.3 }, balls: { x: 0.2, z: 31.9 }, ladder: { x: 6.1, z: 20.2 }, sign: { x: -1.9, z: 30.4 } };
/** Where the ways stand, in the site's metres: { x, z, h (which way she faces), y (what the ground is there: the concrete lies a little over the grass) }. */
export const PLACES = {
    tower: { x: 47, z: -58, h: 0 }, spin: { x: 2.5, z: 21.7, h: 0, y: 0.07 }, soup: { x: 10.7, z: 28.3, h: -1.5708, y: 0.07 }, wall: { x: 9.8, z: 21, h: 0, y: 0.07 }, suit: { x: 5, z: 30.6, h: 3.1416, y: 0.07 },
    sweep: { x: -76, z: 48, h: 0, y: 0.05 }, pane: { x: -51, z: 60, h: 0, y: 0.05 }, cow: { x: 14, z: 4, h: 0 }, hoses: { x: 9.5, z: -55, h: -1.3, y: 0.06 }, check: { x: 16.5, z: 48, h: 0, y: 0.045 }, count: { x: 10, z: 48, h: 0, y: 0.045 },
    mutty: { x: -14, z: 127, h: 0 }, laundry: { x: -36, z: 62, h: 0 }, crate: { x: -38, z: 8, h: 0 }, gate: { x: -38.5, z: 121, h: 0 }, call: { x: 20, z: 42, h: 0 }, stuff: { x: -18.5, z: 124.6, h: 0 }, chase: { x: -18, z: 73.3, h: 1.5708 }, zev: { x: 25, z: 62, h: -0.13 }, little: { x: 33, z: 62, h: -0.17 }, ribbon: { x: 15, z: 66, h: -0.2 }, photo: { x: 27, z: -9, h: -0.2 }, tape: { x: 37, z: 72, h: -0.2 },
};
