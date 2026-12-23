// features/cinema/films/parts.js — 🌟 HER IN THE PICTURE: where she stands in each film, by what she got to be: 1 an extra · 2 somebody with a line · 3 on the poster. The film itself doesn't
// change its seconds: she gets a few of them (cut: her face for d seconds, then the picture goes on where it was). A friend's part goes in the same way, a step beside hers.
// keys: [second, how long, { set, x, y, z, h (an angle or a name), sit }] (film.js › actor) · cuts: [second, how long, shot] · says: [second, words, how long] · acts: [second, gesture]
const PI = Math.PI;
export const PARTS = {
    hungry: {
        wear: [["gown", "#2E7D6B", "#FFE08A"], ["sleeveL", "#2E7D6B"], ["sleeveR", "#2E7D6B"], "fork"], as: ["", "a guest with a plate", "a guest who's still here", "the guest with TWO plates"],
        keys: [[73.8, 0, { set: "hall", x: -6.1, z: 0.9, h: PI }], [81.2, 2.2, { x: -8.7, z: -3.2 }], [84.7, 0, { set: "" }], [128.9, 0, { set: "hall", x: -2.5, z: -4.7, h: 2.5 }], [161.6, 0, { set: "" }], [168.6, 0, { set: "hall", x: 2.3, z: -1.4, h: 0 }]],
        1: { cuts: [[83.75, 1.0, { side: 0.5, dist: 1.5, up: 0.08 }]], acts: [[83.6, "eat"], [174, "eat"], [178, "eat"]] },
        2: { cuts: [[136.35, 1.95, { side: 0.3, dist: 1.2, push: 0.2 }]], says: [[136.5, "If nobody wants it…", 1.6]], acts: [[136.5, "reachOut"]] },
        3: { cuts: [[169.75, 1.6, { side: 0.25, dist: 1.25, push: 0.2 }]], says: [[169.8, "I took two plates.", 1.5]], acts: [[169.9, "nod"]] },
    },
    heshy: {
        wear: [["ruff", "#D8262F"], ["sleeveL", "#6B4A8E"], ["sleeveR", "#6B4A8E"], ["cape", "#3B2A6E", "#D8262F"]], as: ["", "a girl in the hall", "a girl who saw it coming", "the girl who finished it"],
        keys: [[42.5, 0, { set: "school", x: -2.0, z: 7.4, h: PI }], [42.6, 9, { x: -2.1, z: 0.2 }], [65.2, 0, { set: "stairs", x: -1.7, z: 3.9, h: "prof" }], [82.5, 0, { set: "" }], [97.9, 0, { set: "hall", x: 2.4, z: -4.0, h: PI }], [133.9, 0, { h: 0 }], [173.7, 0, { x: 2.1, z: -5.3, h: "lord" }], [193.5, 0, { set: "" }]],
        1: { cuts: [[135.2, 1.25, { side: -0.3, dist: 1.15, push: 0.25 }]], acts: [[135.2, "gasp"]] },
        2: { cuts: [[174.45, 1.4, { side: 0.3, dist: 1.2, push: 0.15 }]], says: [[174.5, "Oh, here it comes.", 1.3]] },
        3: { cuts: [[190.95, 1.8, { side: 0.2, dist: 1.15, push: 0.2 }]], says: [[191.0, "I had mine cold. TWICE.", 1.6]], acts: [[191, "nod"]] },
    },
    meir: {
        wear: [["robe", "#5AA0C8", "#FFF1D0"], ["curlers", "#FF8FB8"]], as: ["", "a neighbor, looking up", "a neighbor with a complaint", "the neighbor who saw everything"],
        keys: [[0, 0, { set: "street", x: -8.2, z: 2.3, h: PI / 2 }], [0.6, 7, { x: 3.6, z: 2.3 }], [7.2, 0, { set: "" }], [62.5, 0, { set: "street", x: -1.9, z: 3.0, h: PI - 0.3 }], [67.9, 0, { set: "" }], [82.2, 0, { set: "street", x: 2.0, z: 3.1, h: -0.2 }], [88.95, 0, { set: "" }], [134.1, 0, { set: "street", x: -2.1, z: 2.4, h: 0.3 }]],
        1: { cuts: [[63.35, 1.05, { side: 0.3, dist: 1.3, up: -0.12 }]], acts: [[63.2, "gasp"]] },
        2: { cuts: [[136.7, 2.0, { side: 0.3, dist: 1.2, push: 0.15 }]], says: [[136.75, "Finally! I was getting a TAN.", 1.85]], acts: [[136.75, "facepalm"]] },
        3: { cuts: [[158.0, 1.7, { side: -0.25, dist: 1.25, push: 0.2 }]], says: [[158.05, "Is there a small one?", 1.5]] },
    },
};
/** The name on the picture while her face is there. (A phone held upright shows the middle of the screen: there it stands in the middle, not cut in half.) */
export const nameCard = (name, as, big) => (g, W, H) => { const z = big ? 0.085 : 0.066, up = typeof innerWidth === "number" && innerWidth < innerHeight, x = up ? W / 2 : W * 0.06, y = H * 0.86; g.textAlign = up ? "center" : "left"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; for (const [s, yy, k, c] of [[name.toUpperCase(), y - H * 0.055, z, "#FFE082"], ["as " + as, y, 0.045, "#FFFFFF"]]) { g.font = `700 ${k * H}px Georgia, serif`; g.lineWidth = k * H * 0.22; g.strokeStyle = "rgba(20,8,14,.85)"; g.strokeText(s, x, yy); g.fillStyle = c; g.fillText(s, x, yy); } };
