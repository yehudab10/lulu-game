// A walk through the seven pieces, no story.
const on = (piece, light, her, goals, next) => ({ piece, light, her, next, beats: [{ note: piece }, { cam: "free" }, ...goals.map(g => ({ go: g, goal: `To: ${g}`, near: 1.4 })), { quiet: true }, next ? { to: next } : { end: true }] });
export default { first: "quarter", her: { name: "Oro" }, cast: {}, things: {}, scenes: {
    quarter: on("quarter", "day", "oro_door", ["reina_door", "crowd_gate", "gil_gate"], "house"), house: on("house", "room", "mose_stool", ["second_stool", "casa"], "uphill"), uphill: on("uphill", "day", "goose", ["sol_street"], "sol"), sol: on("sol", "room", "sol_marina", ["sol_oro"], "hill"),
    hill: on("hill", "day", "sol_stones", ["bridge", "camp"], "road"), road: on("road", "day", "road_oro", ["road_jug"], "border"), border: on("border", "day", "border_oro", ["border_step", "border_flat"], null) } };
