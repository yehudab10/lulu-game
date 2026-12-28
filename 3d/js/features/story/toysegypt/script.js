// The gray toys of Egypt (chapter.js): one scene each. After each one: once more, or another.
const DAY = [["hand", "The hand in the wall"], ["handnight", "The same hole, that night"], ["lamb", "The lamb's out!"]];
const done = { t: "That's all", id: "end", then: [{ end: true }] }, more = id => DAY.filter(n => n[0] !== id).map(([k, t]) => ({ t, id: k, to: k })), after = (id, again) => [{ choose: [...(again ? [{ t: "Once more", id: "again", to: id }] : []), ...more(id), done], id: "toy" }];
export default {
    first: "hand", her: { name: "Atara", color: "#9a6f5c", h: 1.62, cap: "#c9b48f", long: true },
    cast: { hadas: { name: "Noa", color: "#a87f5a", h: 1.15, hair: "#3a2a20", long: true }, grandpa: { name: "Grandpa", color: "#8f897c", h: 1.6, cap: "#e6dcc6", beard: "#e4ddcf" }, chanan: { name: "Uri", color: "#7d7466", h: 1.8, cap: "#cfc09a", beard: "#4a382c" }, lamb: { name: "" }, lamb2: { name: "" }, man: { name: "Man with the onions", color: "#8a7258", h: 1.68, cap: "#b9a27c", beard: "#5a4636" }, lady: { name: "Neighbor", color: "#d6cbb2", h: 1.6, hair: "#1f1712", long: true }, meryt: { name: "Meryt", color: "#c2b69a", h: 1.62, hair: "#1f1712" }, senbi: { name: "Paser", color: "#b98f62", h: 1.35, hair: "#1f1712" } },
    things: {},
    scenes: {
        hand: { piece: "row", light: "room", bed: "house", her: [-0.45, -4.02, 340], people: { hadas: [-0.55, -4.55, 10], lamb: [-1.5, -4.1, 60], senbi: [1.4, -3.6, 270], meryt: [2.6, -2.4, 200] }, sounds: ["lamb-1", "lamb-2", "lamb-3", "bed-room", "stone-breaks", "scratch"], cam: { from: [-1.75, 1.0, -2.45], at: [-0.28, 0.6, -3.8], fov: 52 }, beats: [{ play: "hand" }, ...after("hand", true)] },
        handnight: { piece: "row", light: "asleep", bed: "night", her: [-0.45, -4.02, 340], people: { hadas: [-0.75, -4.75, 100, "lie"], senbi: [1.4, -3.6, 270], meryt: [2.6, -2.4, 200] }, sounds: ["bed-night", "scratch", "breath"], cam: { from: [-1.6, 0.9, -2.6], at: [-0.28, 0.52, -3.75], fov: 46 }, beats: [{ play: "handnight" }, ...after("handnight")] },
        lamb: { piece: "row", light: "street", bed: "alley", her: [-3.4, 1.0, 270], people: { hadas: [-2.8, 1.5, 270], chanan: [-4.2, 1.6, 270], lamb: [-5.6, 2.2, 30], lamb2: [-16, 0.25, 30], man: [-11.7, 3.95, 200], lady: [-5.85, 0.62, 0] }, sounds: ["bed-alley", "lamb-1", "lamb-2", "lamb-3", "dog-bark", "stone-falls", "jar-water-1", "jar-water-2", "jar-water-3"], cam: { from: [0.9, 3.3, 2.0], at: [-5.8, 0.5, 1.8], fov: 62 }, beats: [{ play: "lamb" }, ...after("lamb", true)] },
    },
};
