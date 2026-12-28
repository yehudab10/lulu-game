// features/story/jerusalem/script.js — CHAPTER 2 as plain data, after 3d/docs/story/script/2-jerusalem.md (the numbers of its scenes stand here, too). Every spoken line is the script's; no woman and no girl sings or hums here.
// (ids: her = Shappira at eight; grown = Shappira at seventeen, `as: "grown"`)
export default {
    first: "flour", her: { name: "Shappira", color: "#b0826a", h: 1.24 },
    cast: { father: { name: "Father", color: "#d9cdb4", h: 1.8 }, mother: { name: "Mother", color: "#a88f78", h: 1.55 }, miriam: { name: "Miriam", color: "#8f7a92", h: 1.28 }, old: { name: "An old man", color: "#9a9284", h: 1.62, cap: "#e6dcc6" }, g1: { name: "", color: "#a09078", h: 1.72 }, g2: { name: "", color: "#8d8a76", h: 1.6, cap: "#d8cbb0" }, g3: { name: "", color: "#97826c", h: 1.66 }, g4: { name: "", color: "#7f8890", h: 1.74 }, g5: { name: "", color: "#a3937f", h: 1.68, cap: "#cfc09a" }, g6: { name: "", color: "#8a7a6a", h: 1.6 }, g7: { name: "", color: "#90866f", h: 1.7 } },
    things: { stone: { name: "the stone" }, flour: { name: "flour" }, baby: { name: "the baby" }, babe: { name: "Yose" }, loaves: { name: "the oven" }, basket: { name: "the basket" }, pebbles: { name: "five pebbles" }, hanging: { name: "" } },
    scenes: {
        // ── From Ima's kitchen ──
        flour: {
            piece: "home", next: "roof", light: "oven", bed: "oven", her: "bake_her", people: { father: "bake_father", mother: "mother_table" }, set: { set_good: 1, set_shut: 0 }, things: { flour: "flour_at", stone: "stone_table", loaves: "oven" }, cam: { from: [3.75, 1.5, -2.2], at: [3.72, 0.76, -2.92], fov: 34 },
            beats: [
                { spun: "stone", secs: 4.5, limp: true }, { wait: 0.5 }, { sound: "flour-puff" }, { hidden: "stone" }, { drop: "baby", at: "yose_table" }, { cam: { from: [5.75, 1.3, -2.55], at: [4.2, 0.98, -3.05], fov: 38, up: { from: [5.9, 1.35, -2.5] } }, secs: 0.9 }, { wait: 1.4 },
                { say: ["father", "Who's put the baby in the flour?"] }, { say: ["her", "He put himself."] }, { wait: 0.6 }, { to: "bread" }],
        },
        // ── 1. Bread ──
        bread: {
            piece: "home", next: "roof", light: "oven", bed: "oven", her: "bake_her", people: { father: "bake_father", mother: "mother_table" }, set: { set_good: 1, set_shut: 0 }, things: { flour: "flour_at", baby: "yose_table", loaves: "oven", pebbles: "pebbles_at", hanging: "hanging", basket: "basket_at" },
            cam: { from: [2.72, 2.35, -2.1], at: [1.5, 0.45, -3.4], fov: 48, up: { from: [2.95, 2.5, -1.75], at: [1.55, 0.5, -3.3], fov: 50 } },
            beats: [
                { say: ["her", "There are nineteen people on our roof."] }, { say: ["mother", "Seventeen."] }, { say: ["father", "Two came late. They only wanted to ask the way."] },
                { bake: "loaves", n: 3, words: [[1, "mother", "That woman paid for two and you gave her five."], [2, "father", "She's got five children."], [3, "mother", "She's got two."], [4, "father", "She looked like five."]] },
                { say: ["her", "That one's burned."] }, { say: ["father", "That one's got character."] }, { sound: "bread-break" }, { wait: 0.8 }, { say: ["father", "Bread without salt is just a warm stone."] }, { quiet: true },
                { sound: "song-father" }, { cam: { from: [5.75, 1.25, -4.05], at: [8.7, 1.75, -3.5], fov: 44, up: { from: [5.5, 1.3, -4.1], fov: 50 } }, secs: 0 }, { say: ["miriam", "Shappira! I've still got the stones! It's your turn since last year!"] }, { hidden: "hanging" },
                { place: "her", at: "pebbles_her" }, { place: "miriam", at: [8.3, -4.95, 330] }, { pose: "miriam", as: "crouch" }, { pose: "her", as: "crouch" }, { cam: { from: [9.35, 1.15, -4.5], at: [7.85, 0.32, -4.5], fov: 46, up: { from: [9.6, 1.3, -4.5], fov: 52 } }, secs: 0 }, { toss: "pebbles", t: "One throw (hold, let go)" }, { say: ["miriam", "One and a half."] }, { say: ["her", "Two."] },
                { gone: "miriam" }, { place: "her", at: "bake_her" }, { pose: "her", as: "stand" }, { cam: { from: [2.72, 2.35, -2.1], at: [1.5, 0.45, -3.4], fov: 48, up: { from: [2.95, 2.5, -1.75], at: [1.55, 0.5, -3.3], fov: 50 } }, secs: 0 }, { bake: "loaves", n: 3 },
                { say: ["father", "It's the fourth day, and they've eaten up the flour for five."] }, { say: ["mother", "Take it up to the sukkah while it's hot."] }, { quiet: true }, { cam: "free", secs: 1, look: "basket_at" }, { hidden: "baby" }, { give: "babe", to: "father" }, { take: "basket", goal: "The basket." }, { go: "stairs_foot", goal: "Up, with the bread." }, { to: "roof" }],
        },
        roof: {
            piece: "roof", next: "home", light: "blue", bed: "roof", her: "up_here", people: { father: "roof_father", old: "roof_old", miriam: "roof_miriam", g1: "roof_g1", g2: "roof_g2", g3: "roof_g3", g4: "roof_g4", g5: "squeeze1", g6: "squeeze2", g7: "squeeze3" }, set: { set_sukkah: 1, set_holes: 0 }, cam: { from: [4.6, 1.45, -4.4], at: [4.9, 1.2, -8.6], fov: 48, up: { from: [4.9, 1.5, -3.6], at: [5.3, 1.25, -8.4], fov: 48 } },
            beats: [
                { give: "babe", to: "father" }, { wait: 3.2 }, { cam: "free", secs: 1.2, look: "SPOT" }, { go: "SPOT", goal: "To the front.", near: 0.6 }, { place: "her", at: "SPOT" },
                { cam: { from: [6.1, 1.5, -8.0], at: [12.4, 2.25, -15.5], fov: 34, hide: ["her", "miriam", "old"], up: { at: [12.4, 2.75, -15.5] } }, secs: 1.4 }, { wait: 2.5 }, { light: "sunrise", secs: 9 }, { gaze: "Turn around", after: 11 },
                { cam: { from: [7.4, 1.25, -9.6], at: [5.7, 1.15, -8.1], fov: 44, up: { from: [7.5, 1.3, -9.9], fov: 52 } }, secs: 0 }, { say: ["miriam", "You see this every DAY?"] }, { say: ["her", "It's always there."] }, { say: ["miriam", "Where's the front?"] }, { say: ["her", "On the other side. We only know it from behind."] }, { say: ["her", "Who's for bread?"] }, { wait: 1.6 }, { fade: "out", secs: 0.9 }, { to: "shutter" }],
        },
        // (last picture: one shutter goes up; the other stays down. Outside there is a line around the corner)
        shutter: {
            piece: "home", light: "opening", bed: "street", her: "her_last", people: { father: "father_last", g1: "line1", g2: "line2", g3: "line3", g4: "line4", g5: "line5", old: "line6" }, set: { set_good: 1, set_shut: 0 }, cam: { from: [4.4, 1.7, -4.4], at: [4.4, 1.35, 1.2], fov: 48, up: { from: [4.4, 1.75, -4.8], fov: 56 } },
            beats: [{ give: "babe", to: "father" }, { wait: 4.5 }, { fade: "out", secs: 1.6 }, { end: true }],
        },
    },
};
