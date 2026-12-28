// features/story/sea/script.js — a trial: one walks and looks. No story yet (docs/story/script/1-sea.md has it).
export default {
    first: "walls", her: { name: "Atara", color: "#a5795a" }, cast: { hadas: { name: "Noa", h: 1.15 }, grandpa: { name: "Grandpa", h: 1.6 }, uri: { name: "Uri", h: 1.8 } }, things: {},
    scenes: {
        walls: { piece: "way", light: "way", bed: "wind", her: "start", people: { hadas: "noa", grandpa: "grandpa", uri: "uri" }, beats: [{ cam: "free" }, { with: "hadas" }, { go: "under", goal: "", near: 4 }, { to: "vault" }] },
        vault: { piece: "way", light: "vault", bed: "wind", her: "mouth", people: { hadas: "under" }, beats: [{ cam: "free" }, { with: "hadas" }, { go: "end", goal: "", near: 4 }, { to: "walls" }] },
    },
};
