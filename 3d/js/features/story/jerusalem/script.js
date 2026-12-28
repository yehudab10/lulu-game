// features/story/jerusalem/script.js — CHAPTER 2 as plain data, after 3d/docs/story/script/2-jerusalem.md (the numbers of its scenes stand here, too). Every spoken line is the script's; no woman and no girl sings or hums here.
// (ids: her = Shappira at eight; grown = Shappira at seventeen, `as: "grown"`)
export default {
    first: "flour", her: { name: "Shappira", color: "#b0826a", h: 1.24 },
    cast: { father: { name: "Father", color: "#d9cdb4", h: 1.8 }, mother: { name: "Mother", color: "#a88f78", h: 1.55 }, miriam: { name: "Miriam", color: "#8f7a92", h: 1.28 }, old: { name: "An old man", color: "#9a9284", h: 1.62, cap: "#e6dcc6" }, g1: { name: "", color: "#a09078", h: 1.72 }, g2: { name: "", color: "#8d8a76", h: 1.6, cap: "#d8cbb0" }, g3: { name: "", color: "#97826c", h: 1.66 }, g4: { name: "", color: "#7f8890", h: 1.74 }, g5: { name: "", color: "#a3937f", h: 1.68, cap: "#cfc09a" }, g6: { name: "", color: "#8a7a6a", h: 1.6 }, g7: { name: "", color: "#90866f", h: 1.7 },
        maid: { name: "The maid", color: "#7a8aa0", h: 1.62 }, shimon: { name: "Shimon", color: "#7f7c76", h: 1.7 }, potter: { name: "The potter", color: "#a3704e", h: 1.72, cap: "#d8cbb0" }, laddered: { name: "", color: "#8d8468", h: 1.76 }, seeker: { name: "", color: "#97876c", h: 1.7, cap: "#cfc09a" }, someman: { name: "A man", color: "#8f8a78", h: 1.72 }, somewoman: { name: "A woman", color: "#a08a80", h: 1.6 } },
    things: { stone: { name: "the stone" }, flour: { name: "flour" }, baby: { name: "the baby" }, babe: { name: "Yose" }, loaves: { name: "the oven" }, basket: { name: "the basket" }, pebbles: { name: "five pebbles" }, hanging: { name: "" }, onhead: { name: "the basket" }, honey: { name: "the honey loaf" }, half1: { name: "half a loaf" }, half2: { name: "half a loaf" }, cloth: { name: "a cloth" }, chair: { name: "a chair" }, twigs: { name: "green branches" }, ladder: { name: "a ladder" } },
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
                { cam: { from: [7.4, 1.25, -9.6], at: [5.7, 1.15, -8.1], fov: 44, up: { from: [7.5, 1.3, -9.9], fov: 52 } }, secs: 0 }, { say: ["miriam", "You see this every DAY?"] }, { say: ["her", "It's always there."] }, { say: ["miriam", "Where's the front?"] }, { say: ["her", "On the other side. We only know it from behind."] }, { say: ["her", "Who's for bread?"] }, { wait: 1.6 }, { fade: "out", secs: 0.9 }, { hidden: "basket" }, { to: "shutter" }],
        },
        // (last picture: one shutter goes up; the other stays down. Outside there is a line around the corner)
        shutter: {
            piece: "home", light: "opening", bed: "street", her: "her_last", people: { father: "father_last", g1: "line1", g2: "line2", g3: "line3", g4: "line4", g5: "line5", old: "line6" }, set: { set_good: 1, set_shut: 0 }, cam: { from: [4.4, 1.7, -4.4], at: [4.4, 1.35, 1.2], fov: 48, up: { from: [4.4, 1.75, -4.8], fov: 56 } },
            beats: [{ give: "babe", to: "father" }, { wait: 4.5 }, { fade: "out", secs: 1.6 }, { to: "errand" }],
        },
        // ── 2. Two Shimons ──
        errand: {
            piece: "home", next: "way", light: "opening", bed: "street", her: "her_shop", people: { father: "father_counter", g1: "line1", g2: "line2" }, set: { set_good: 1, set_shut: 0 }, things: { stone: "stone_table" }, cam: { from: [1.9, 1.35, -3.0], at: [3.8, 1.2, -1.6], fov: 44, up: { from: [1.7, 1.4, -3.3], fov: 50 } },
            beats: [{ wait: 0.8 }, { say: ["father", "The three round ones to the big house. And the honey loaf to Shimon. Straight there."] }, { say: ["her", "To Shimon. Straight there."] }, { carry: "onhead" }, { hidden: "stone" }, { walk: "her", to: "aisle", speed: 1.4, wait: false }, { wait: 0.7 }, { to: "street" }],
        },
        street: {
            piece: "way", next: "home", light: "day", bed: "street", her: "way_top", people: { laddered: "ladder", seeker: "seeker", someman: "asks", somewoman: "answers" }, set: { set_wash: 1, set_hill_way: 0 }, crowd: { n: 46, path: [[-7, 12.7], [10, 12.6], [30, 12.7], [45, 12.5]], speed: 0.8, wide: 0.9 }, cam: { from: [-3.5, 2.1, 12.3], at: [12, -0.84, 12], fov: 40, up: { from: [-4.5, 2.2, 12.2], at: [12, -1.04, 12], fov: 48 } },
            beats: [
                { give: "ladder", to: "laddered" }, { give: "twigs", to: "seeker" }, { wait: 2 }, { cam: "free", secs: 1.2, look: "lane1" }, { level: "onhead", along: ["lane1", "lane2", "lane3"], id: "basket", speed: 1.2, t: "A hand on it (hold)", words: [[8, "someman", "Whose is she?"], [10.5, "somewoman", "The baker's. The one who can't count."]] },
                // (down in the big street: it stands over the town like the end of the world)
                { fade: "out", secs: 0.5 }, { gone: "laddered" }, { gone: "seeker" }, { gone: "someman" }, { gone: "somewoman" }, { crowd: { n: 40, path: [[47, 14], [48.5, 2], [48, -12], [49, -34]], speed: 0.7, wide: 3.4 } }, { place: "her", at: "mid" }, { cam: { from: [46.0, -5.92, 1.0], at: [54.5, 0.7, -16], fov: 58, up: { from: [46.4, -5.95, 2.0], at: [54.0, 2.2, -16] } }, secs: 0 }, { fade: "in", secs: 0.7 }, { wait: 3.4 },
                { cam: "free", secs: 1.2, look: "queen_gate" }, { go: "queen_gate", goal: "The big house.", near: 1.2 }, { place: "maid", at: "queen_maid" }, { cam: { from: [50.6, -5.29, -8.4], at: [44.4, -5.16, -13.6], fov: 46, up: { from: [51.2, -5.29, -8.2], at: [44.6, -4.67, -13.4], fov: 50 } }, secs: 0.8 }, { walk: "her", to: [45.3, -13.3, 270], speed: 0.9 },
                { drop: "stone", at: "step_at" }, { sound: "tk" }, { wait: 0.7 }, { walk: "maid", to: [44.2, -13.5, 90], speed: 0.9 }, { hidden: "onhead" }, { give: "basket", to: "maid" }, { wait: 1.2 }, { walk: "maid", to: "queen_maid", speed: 1, wait: false }, { carry: "honey" }, { walk: "her", to: [47.2, -8.0, 0], speed: 1.4 },
                // (and that's all there is to it)
                { fade: "out", secs: 0.4 }, { hidden: "stone" }, { place: "maid", at: "maid_runs" }, { give: "stone", to: "maid" }, { place: "her", at: [47.4, 4.6, 0] }, { cam: { from: [49.2, -5.8, 7.4], at: [47.3, -6.2, 2.4], fov: 40, up: { from: [49.0, -5.7, 8.2], fov: 48 } }, secs: 0 }, { fade: "in", secs: 0.4 }, { walk: "her", to: [47.4, 5.6, 0], speed: 0.8, wait: false }, { walk: "maid", to: "maid_there", speed: 2.6 }, { face: "her", to: "maid" }, { say: ["maid", "You! Child! You left this in the queen's house!"] }, { give: "nothing", to: "maid" }, { sound: "tk" }, { wait: 0.8 }, { quiet: true }, { to: "wrong" }],
        },
        // (Shimon the potter lives around the corner. But the crowd is pushing the other way)
        wrong: {
            piece: "home", next: "home", light: "day", bed: "street", her: "lane_down", people: { shimon: "shimon_out" }, set: { set_good: 1, set_shut: 0 }, crowd: { n: 26, path: [[17.5, 2.6], [8, 2.5], [-5, 2.5]], speed: 1.0, wide: 0.7 }, cam: { from: [9.5, 1.9, 0.9], at: [16.5, 0.9, 1.9], fov: 44, up: { from: [8.6, 2.0, 0.9], fov: 52 } },
            beats: [
                { carry: "honey" }, { walk: "her", to: [9.0, 1.7, 270], speed: 1.35 }, { cam: "free", secs: 1, look: "nine" }, { go: "shimon_door", goal: "To Shimon. Straight there.", near: 1, auto: 12 }, { crowd: null }, { place: "her", at: "shimon_door" }, { face: "her", to: "shimon" }, { cam: { from: [0.2, 1.35, 2.2], at: [2.1, 1.2, 3.6], fov: 40, up: { from: [-0.2, 1.4, 1.9], fov: 46 } }, secs: 0.8 },
                { say: ["her", "Are you Shimon?"] }, { wait: 0.7 }, { say: ["shimon", "…Yes."] }, { say: ["her", "This is from my father."] }, { hidden: "honey" }, { give: "honey", to: "shimon" }, { wait: 1.8 }, { say: ["shimon", "From him?"] }, { say: ["her", "There's honey in it."] },
                { cam: { from: [1.35, 1.75, -1.5], at: [1.95, 1.05, 3.6], fov: 40, up: { from: [1.35, 1.8, -2.0], fov: 48 } }, secs: 0 }, { walk: "her", to: "lane_door", speed: 2.2 }, { wait: 1.6 }, { fade: "out", secs: 0.7 }, { to: "goat" }],
        },
        // ── 3. Half a mistake ──
        goat: {
            piece: "home", next: "home", light: "opening", bed: "street", her: "her_shop", people: { father: "father_counter", mother: [5.7, -2.5, 300], potter: "potter", shimon: "loaf_shimon" }, set: { set_good: 1, set_shut: 0 }, things: { cloth: "shimon_table_at", honey: "shimon_table_at", chair: "chair_at" }, cam: { from: [2.2, 1.55, -3.6], at: [4.4, 1.25, -0.6], fov: 48, up: { from: [2.3, 1.6, -4.1], fov: 56 } },
            beats: [
                { wait: 1.2 }, { face: "father", to: "her" }, { wait: 1 }, { say: ["father", "To HIM?"] }, { say: ["her", "You said Shimon."] }, { say: ["mother", "What did he ever do to you, anyway?"] }, { wait: 1.4 }, { say: ["father", "…It was something with a wall."] }, { say: ["potter", "It was a goat."] }, { say: ["mother", "Nobody's allowed to keep a goat here."] }, { say: ["father", "There you are, then."] }, { wait: 0.8 },
                { face: "father", to: "oven" }, { say: ["father", "Go over and say it was a mistake."] }, { cam: "free", secs: 1, look: "lane_door" }, { go: "lane_door", goal: "Across the street. Nine steps.", near: 0.9 }, { go: "loaf_her", goal: "", near: 0.9 }, { place: "her", at: "loaf_her" }, { face: "her", to: "shimon" }, { cam: { from: [5.35, 1.55, 4.9], at: [2.75, 0.85, 6.2], fov: 52, up: { from: [5.3, 1.6, 4.5], at: [3.4, 0.95, 7.0], fov: 50 } }, secs: 0.8 }, { wait: 0.8 },
                { tell: ["It was a mistake", "it was for the other Shimon", "but you can keep it", "I'd like you to keep it."], to: "shimon", id: "mistake", again: "Have you lost something again?", then: [[{ wait: 1.8 }], [{ say: ["shimon", "Yes. I thought so."] }], [{ say: ["shimon", "Yes. I thought so."] }], [{ say: ["shimon", "Did he say that?"] }, { wait: 1.4 }], [{ say: ["shimon", "You would."] }]] },
                { sound: "bread-cut" }, { wait: 0.9 }, { hidden: "honey" }, { drop: "half1", at: "loaf_l" }, { drop: "half2", at: "loaf_r" }, { wait: 1.2 }, { carry: "half1" }, { say: ["shimon", "Tell him it was only half a mistake."] }, { fade: "out", secs: 0.7 },
                // (two shutters, across from each other; in each of them half a loaf)
                { hidden: "half1" }, { gone: "potter" }, { place: "her", at: "her_last" }, { place: "father", at: [5.25, -1.75, 340] }, { place: "shimon", at: "shutter_shimon" }, { drop: "half1", at: "half_here" }, { drop: "half2", at: "half_there" }, { hidden: "cloth" }, { cam: { from: [4.75, 1.62, -3.3], at: [4.1, 1.3, 3.6], fov: 40, hide: ["her", "mother"], up: { from: [4.8, 1.65, -3.9], fov: 44 } }, secs: 0 }, { fade: "in", secs: 0.8 }, { wait: 5 }, { fade: "out", secs: 1.4 }, { end: true }],
        },
    },
};
