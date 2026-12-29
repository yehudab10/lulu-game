// features/story/sea/script.js — a trial: one walks and looks. No story yet (docs/story/script/1-sea.md has it).
export default {
    first: "dark", her: { name: "Atara", color: "#a5795a" }, cast: { hadas: { name: "Noa", h: 1.15 }, grandpa: { name: "Grandpa", h: 1.6 }, uri: { name: "Uri", h: 1.8 } }, things: {},
    scenes: {
        walls: { piece: "way", light: "way", bed: "wind", her: "start", people: { hadas: "noa", grandpa: "grandpa", uri: "uri" }, beats: [{ cam: "free" }, { with: "hadas" }, { go: "under", goal: "", near: 4 }, { to: "vault" }] },
        dark: { piece: "camp", light: "dark", bed: "wind", her: "start", people: { hadas: "noa", grandpa: "grandpa", uri: "uri" }, beats: [{ cam: "free" }, { wait: 40 }, { to: "opening" }] },
        opening: { piece: "deep", light: "opening", bed: "wind", her: "start", people: { hadas: "noa", grandpa: "grandpa", uri: "uri" }, beats: [{ cam: { from: [0, 1.5, -2], at: [0, 1.5, 6] } }, { play: "wade" }, { wait: 44 }, { play: "dry" }, { to: "walls" }] },
        vault: { piece: "way", light: "vault", bed: "wind", her: "mouth", people: { hadas: "under" }, beats: [{ cam: "free" }, { with: "hadas" }, { go: "back", goal: "", near: 6 }, { with: false }, { play: "back" }, { with: "hadas" }, { go: "end", goal: "", near: 4 }, { to: "morning" }] },
        morning: { piece: "beach", light: "morning", bed: null, her: "start", people: { hadas: "noa", grandpa: "grandpa", uri: "uri" }, beats: [{ cam: "free" }, { wait: 16 }, { play: "see" }, { cam: "free" }, { wait: 30 }, { end: true }] },
    },
};
