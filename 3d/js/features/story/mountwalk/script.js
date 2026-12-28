import CAMS from "./cams.js";
// The way up, by the sources: the broad stairs, in by the right and through the dark, out in the south, to the right and round to the east, twelve steps, the women's court, fifteen steps, Nikanor's gate (facts/going-up.md). Then each of the table's cameras.
const ROUTE = ["sandals", "broad_top", "gate_in", "dark", "stair_foot", "out", "near", "corner", "east", "soreg", "east_gate", "women_back", "women_mid", "steps_foot", "nikanor"];
const LIGHT = { dark: "dark", stair: "dark" }, AWAY = "plaza";
const scenes = {
    up: { piece: "mount", light: "morning", her: "plaza", beats: [{ cam: "free" }, ...ROUTE.map(g => ({ go: g, goal: `To: ${g}`, near: 0.8 })), { quiet: true }] },
    out: { piece: "mount", light: "morning", her: "stair_foot", beats: [{ cam: "free", look: "out" }, { go: "out", goal: "Up into the light", near: 0.8 }, { go: "near", goal: "To the right, like everybody", near: 1 }] },
    gold: { piece: "mount", light: "morning", her: "soreg", beats: [{ cam: "free" }, { go: "gold", goal: "To the gold on the steps", near: 0.6 }, { go: "east_gate", goal: "In", near: 0.8 }] },
    gallery: { piece: "night", light: "night", her: "women_back", beats: [{ cam: "free" }, ...["gallery_foot", "gallery_top", "balcony", "gallery_top", "gallery_foot"].map(g => ({ go: g, goal: `To: ${g}`, near: 0.6 }))] },
    ...Object.fromEntries(CAMS.map(c => [`see_${c.id}`, { piece: c.night ? "night" : "mount", light: c.night ? "night" : LIGHT[c.id] || "morning", her: AWAY, beats: [{ cam: { from: c.from, at: c.at, fov: c.fov, up: c.up } }, { wait: 6 }] }])),
};
const all = Object.keys(scenes); all.forEach((s, i) => scenes[s].beats.push(all[i + 1] ? { to: all[i + 1] } : { end: true }));
export default { first: "up", her: { name: "Shappira", color: "#c08a4a" }, cast: {}, things: {}, scenes };
