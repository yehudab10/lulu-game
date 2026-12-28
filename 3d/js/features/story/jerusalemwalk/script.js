import FRAMES from "./frames.js";
// A walk through all six places, and then the table's own pictures one after another, no story. Everybody stands where the scene wants them, so that a frame can be judged.
const walk = (piece, light, her, goals) => ({ piece, light, her, beats: [{ cam: "free" }, ...goals.map(g => ({ go: g, goal: `To: ${g}`, near: 0.4 })), { quiet: true }] });
const LIGHT = { oven: "oven", spot: "morning", guests: "morning", crowd: "day", gate: "day", great_wall: "day", shutters: "day", half: "day", wall: "glow", line: "shut", mats: "shut", steps: "dust", home_up: "dust", jar: "night", three: "cellar", ear: "drain", bread: "night", lid: "room", hollow: "out", faces: "first", stone: "first", nine: "day", grain: "shut", eat: "glow", above: "above", lid_up: "cellar", run: "first" };
const COLOR = ["#a98a6a", "#8f8a7c", "#b7a27c", "#7f8a86", "#a07860", "#94866a", "#b09a78"], H = { her: 1.3, yose: 1.25, miriam: 1.32 }, POSE = { lie: "crouch", mats: "sit", sieve: "sit", cellar: "sit", elazar_stone: "kneel", lid_mother: "sit", lid_miriam: "sit", old_man: "sit", queen_soldier: "sit", drain: "bow", bake_her: "bow", eat: "sit", lid_shimon_up: "kneel" };
const who = Object.keys(POSE), pose = s => { const k = who.filter(k => s.startsWith(k)).sort((a, b) => b.length - a.length)[0]; return k ? POSE[k] : "stand"; };
const spots = [...new Set(FRAMES.flatMap(c => c.sees.filter(s => typeof s === "string")))], cast = Object.fromEntries(spots.map((s, i) => [`at_${s}`, { name: s, color: COLOR[i % COLOR.length], h: Object.entries(H).find(([k]) => s.includes(k))?.[1] || 1.62 }]));
const AWAY = { home: "lane_up", roof: "roof_g3", way: "way_top", under: "cellar_ladder", bank: "bank_out", field: "run" };      // (she herself is out of the picture; whoever is in it stands there under a name of their own)
const see = Object.fromEntries(FRAMES.map(c => [`see_${c.id}`, { piece: `cam_${c.id}`, light: LIGHT[c.id], her: c.id === "lid_up" ? "pool_side" : AWAY[c.piece], people: Object.fromEntries(c.sees.filter(s => typeof s === "string").map(s => [`at_${s}`, [s, pose(s)]])), beats: [{ cam: { from: c.from, at: c.at, fov: c.fov, up: c.up } }, { wait: 6 }] }]));
const scenes = {
    home: walk("home", "day", "lane_up", ["nine", "lane_door", "elazar_post", "elazar_in", "bake_her", "elazar_in", "mother_table", "aisle", "keep_still", "yose_door", "mats_door", "mats_her", "mats_door", "yose_door", "keep_still", "yard_door", "stairs_foot", "yose_sack", "wall_look", "elazar_yard", "wall_look", "yard_door", "keep_still", "aisle", "elazar_in", "line", "elazar_post", "lane_door", "nine", "shimon_door", "shimon_out", "loaf_her", "lid_miriam", "lid_her", "lid_miriam", "loaf_her", "shimon_out", "shimon_door", "nine", "lane_down"]),
    roof: walk("roof", "morning", "roof_top", ["SPOT", "roof_g3", "roof_sleep", "SPOT"]),
    way: walk("way", "day", "way_top", ["steps_look", "purslane", "back_up", "mouth", "mid", "queen_gate", "queen_tree", "queen_gate", "under_arch", "mid", "street_down", "mouth", "way_top"]),
    under: walk("under", "cellar", "cellar_ladder", ["cellar_miriam", "cellar_ladder", "drain_in", "drain_ear", "corner", "grate", "pool_side"]),
    bank: walk("bank", "out", "bank_out", ["bank_see", "lie_her"]), field: walk("field", "first", "run", ["sit_her", "stand_yose"]), ...see,
};
const all = Object.keys(scenes); all.forEach((s, i) => scenes[s].beats.push(all[i + 1] ? { to: all[i + 1] } : { end: true }));
export default { first: "home", her: { name: "Shappira", color: "#c2a878" }, cast, things: {}, scenes };
