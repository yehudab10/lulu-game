import FRAMES from "./frames.js";
// A walk through the row, and its cameras, no story. Everybody stands where the scene wants them, so that a frame can be judged. The frames are the table's own ("cams"), written into frames.js by plan.py.
const walk = (piece, light, her, goals, next) => ({ piece, light, her, next: next && "row", beats: [{ cam: "free" }, ...goals.map(g => ({ go: g, goal: `To: ${g}`, near: 0.7 })), { quiet: true }, next ? { to: next } : { end: true }] });
/** One picture: who stands where, the camera held. */
const look = (light, her, people, cam, pose, piece = "row") => ({ piece, light, her, people, beats: [...(pose ? [{ pose: "her", as: pose }] : []), { cam }, { wait: 6 }] });
const ROUND = { chanan: "meal1", hadas: "meal3", grandpa: "meal4", woman: "meal5", man: "meal6" };
const script = {
    first: "inside", her: { name: "Atara", color: "#b5a68a" },
    cast: { grandpa: { name: "Grandpa", color: "#a79c8a" }, hadas: { name: "Hadas", color: "#c2a878", h: 1.12 }, chanan: { name: "Chanan", color: "#8f8368", h: 1.76 }, meryt: { name: "Meryt", color: "#9a8f86" }, senbi: { name: "Senbi", color: "#8d9087", h: 1.36 }, lamb: { name: "Tomorrow", color: "#ece6d8", h: 0.5 }, woman: { name: "A woman", color: "#a3947c" }, man: { name: "A man", color: "#94866a", h: 1.72 }, man2: { name: "A man", color: "#877a62", h: 1.7 }, man3: { name: "A man", color: "#a0906f", h: 1.74 }, woman2: { name: "A woman", color: "#8d8270" } },
    things: {},
    scenes: {
        inside: walk("row", "early", "atara_lamb", ["bowl_morning", "bundle_atara", "lamb_mat", "atara_chanan", "straw_start"], "field"),
        field: walk("row", "sunrise", "straw_start", ["straw1", "straw2", "straw3", "path_start", "meryt_back_atara", "atara_back"], "wall"),
        wall: walk("row", "room", "atara_back", ["ear", "bowl_noon", "knock_in", "home_door"], "alley"),
        alley: walk("row", "late", "home_door", ["ask_atara", "inside_meryt", "ask_atara", "out_h2", "out_h1", "road1", "corner", "path_east"], "road"),
        road: walk("row", "noon", "out_atara", ["road1", "road2", "turn_back", "last"], "roof"),
        roof: walk("roof", "noon", "roof_atara", ["roof_chanan", "roof_over"], "see_lamb"),
        see_lamb: look("early", "atara_lamb", { lamb: "lamb", hadas: ["hadas_lamb", "crouch"] }, FRAMES.lamb, "crouch"),
        see_bundle: look("early", "bundle_atara", { hadas: ["hadas_bundle", "sit"], grandpa: ["grandpa_sits", "sit"] }, FRAMES.bundle, "crouch"),
        see_chanan: look("early", "atara_chanan", { chanan: "chanan_door" }, FRAMES.chanan),
        see_straw: look("sunrise", "straw1", { woman: ["woman", "bow"] }, FRAMES.straw, "carry"),
        see_doors: look("sunrise", "atara_back", { meryt: "meryt_back" }, FRAMES.doors),
        see_ear: look("room", "ear", { grandpa: ["grandpa_ear", "sit"] }, FRAMES.ear, "sit"),
        see_dollhouse: look("room", "ear", { grandpa: ["grandpa_ear", "sit"], meryt: ["meryt_tells", "sit"], senbi: ["senbi_wall", "sit"] }, FRAMES.dollhouse, "sit", "cut"),
        see_ask: look("late", "ask_atara", { meryt: "ask_meryt" }, FRAMES.ask),
        see_cloth: look("evening", "pack_atara", { grandpa: ["grandpa_sits", "sit"] }, FRAMES.cloth, "crouch"),
        see_drill: look("room", "drill_atara", { grandpa: ["drill_grandpa", "sit"], hadas: ["drill_hadas", "crouch"] }, FRAMES.drill, "kneel"),
        see_knock: look("night", "knock_in", { meryt: "knock_out", senbi: "knock_senbi" }, FRAMES.knock, null, "night"),
        see_chest: look("late", "chest_atara", { meryt: ["chest_meryt", "crouch"] }, FRAMES.chest),
        see_rope: look("late", "rope_atara", { hadas: "rope_hadas", chanan: ["rope_chanan", "crouch"], lamb: "lamb_mat" }, FRAMES.rope, "crouch"),
        see_door_in: look("mark", "pack_atara", { chanan: "door_chanan", hadas: "door_hadas" }, FRAMES.door_in, null, "inside5"),
        see_door_out: look("raking", "ear", { chanan: "door_chanan", man: "men_h3", man2: "men_h2", man3: "men_h1" }, FRAMES.door_out, null, "street5"),
        see_feet: look("meal", "meal2", ROUND, FRAMES.feet, null, "meal"),
        see_meal: look("meal", "meal2", ROUND, FRAMES.meal, null, "meal"),
        see_night: look("night", "night_atara", { grandpa: ["night_grandpa", "sit"], senbi: ["senbi_inside", "sit"] }, FRAMES.night, "sit", "night"),
        see_gap: look("moon", "night_atara", {}, FRAMES.gap, "sit", "night"),
        see_sandals: look("noon", "out_atara", { grandpa: ["grandpa_sits", "sit"], hadas: ["sandals_atara", "crouch"] }, FRAMES.sandals),
        see_basket: look("noon", "basket_atara", { meryt: "out_meryt", woman: ["dark_sits", "sit"] }, FRAMES.basket, "carry"),
        see_road: look("noon", "road2", { man: "far_a", woman2: "far_b", man2: "far_c", woman: "far_d", man3: "far_e" }, FRAMES.road, "carry"),
        see_out: look("noon", "out_atara", { meryt: "out_meryt", grandpa: "grandpa_out", hadas: "strap", chanan: "out_h2", woman: "out_h3" }, FRAMES.out, "carry"),
        see_back: look("noon", "last", { hadas: "turn_back" }, FRAMES.back),
    },
};
// (after the walk the pictures follow one another)
const see = Object.keys(script.scenes).filter(s => s.startsWith("see_")); see.forEach((s, i) => script.scenes[s].beats.push(see[i + 1] ? { to: see[i + 1] } : { end: true }));
export default script;
