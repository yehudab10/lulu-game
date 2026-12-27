// features/world/mapkit.js — 🗺️ WHAT THE GROUND LOOKS LIKE FROM ABOVE, for every map in the game (the 📱 Map in a town, the friends' map,
// the mini-map in the corner): one set of colours, one way to read a town's streets. A map that needs a colour or a street takes it from here,
// so no two maps ever disagree.
//   PAL.day / PAL.night        the colours (the phone's Map is always the day)
//   streetLines(plan)          [{ a: {x, z}, b: {x, z}, name, st }] in the town's own metres, without the approach
//   placed(b)                  a building of town/walls.js as its four corners [x, z] in the town's own metres
export const PAL = {
    day: { land: "#DCEBD3", block: "#EBDFCA", blockEdge: "rgba(150,130,105,.28)", street: "#FFFFFF", streetEdge: "rgba(120,104,88,.5)", house: "#D3BF9F", houseEdge: "rgba(110,84,52,.55)",
        water: "#A9D8F0", waterEdge: "#7FBCDD", sand: "#F6E7BE", park: "#BFE0AE", rail: "#9A8F86", yard: "#D8CAB2", paved: "#E4D9C6",
        road: "#A7A1AB", roadEdge: "#7D7782", dash: "#FFD54F", ramp: "#FFFFFF", lot: "#E3DDD3", tree: "#A9CF95", rim: "#FFFFFF" },
    night: { land: "#33463F", block: "#463D54", blockEdge: "rgba(20,12,30,.35)", street: "#8E86A3", streetEdge: "rgba(18,10,28,.55)", house: "#5E5370", houseEdge: "rgba(24,14,34,.6)",
        water: "#2C5578", waterEdge: "#214462", sand: "#6F6656", park: "#3B5A47", rail: "#6E6579", yard: "#4B4258", paved: "#40384C",
        road: "#77708A", roadEdge: "#3A3348", dash: "#FFD54F", ramp: "#8E86A3", lot: "#5B5468", tree: "#3F5D4C", rim: "#F4EEF8" },
};
export const INK = "#2b1b2e", PINK = "#E91E63", VIOLET = "#7C4DFF";

/** A street's two ends (the town's own metres). */
export function streetEnds(st) {
    if (st.axis === "ns") return { a: { x: st.c, z: st.a0 }, b: { x: st.c, z: st.a1 } };
    if (st.axis === "ew") return { a: { x: st.a0, z: st.c }, b: { x: st.a1, z: st.c } };
    return { a: { x: st.px + st.ux * st.a0, z: st.pz + st.uz * st.a0 }, b: { x: st.px + st.ux * st.a1, z: st.pz + st.uz * st.a1 } };
}
export const streetLines = plan => plan.STREETS.filter(st => st !== plan.APPROACH).map(st => Object.assign(streetEnds(st), { name: st.name || "", st }));
export const blockPolyOf = b => b.poly || [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]];
/** A placed building (town/walls.js) → its corners. */
export function placed(b) {
    const W = b.W, k = b.k, f = (mx, mz) => [b.x + (mx * b.c + mz * b.s) * k, b.z + (-mx * b.s + mz * b.c) * k];
    return [f(W.x0, W.z0), f(W.x1, W.z0), f(W.x1, W.z1), f(W.x0, W.z1)];
}
