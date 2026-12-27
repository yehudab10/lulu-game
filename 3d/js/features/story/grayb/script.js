// The script of gray chapter B: plain data, no code (see graya/script.js).
export default {
    first: "square", her: { name: "Daughter", color: "#8f7a5c" }, cast: { aunt: { name: "Aunt", color: "#77808f" }, seller: { name: "The seller", color: "#94805e" } }, things: { jug: { name: "the jug", size: [0.18, 0.26, 0.18], color: "#a8674a" } },
    scenes: {
        square: {
            piece: "square", next: "house", light: "noon", bed: "people", her: "in", people: { aunt: ["aunt", "sit"], seller: "seller" }, things: { jug: "onWell" }, crowd: { n: 60, path: ["a", "b", "c", "d"], speed: 0.6, wide: 1.6 }, cam: { from: [15, 5.5, -7], at: [0, 1, 2], to: [12, 4, -6], secs: 8 },
            beats: [{ note: "Another town. The same week." }, { think: "Everybody is walking one way. Nobody is saying where." }, { cam: "free", secs: 2 }, { take: "jug", goal: "Fetch the jug from the well." }, { quiet: true }, { go: "stall", goal: "Ask at the stall." },
                { say: ["seller", "For the jug? Yesterday, ten. Today, two."] }, { choose: [{ t: "Give it for two", id: "sold", set: { sold: true }, then: [{ put: "jug", at: "stall", goal: "Put the jug down at the stall." }, { say: ["seller", "Don't look at me like that. Tomorrow it's one."] }] }, { t: "Keep it", id: "kept", then: [{ say: ["seller", "Then carry it. It's heavier every hour."] }] }], id: "jug", who: "seller", ask: "Well?" },
                { go: "bench", goal: "Your aunt is sitting at the far wall. Go to her." }, { pose: "her", as: "sit" }, { cam: { from: [-6.5, 1.5, -6.2], at: "aunt", fov: 36 }, secs: 1.5 }, { say: ["aunt", "Sit. The feet are the first thing to go, my mother said."] }, { say: ["her", "Are we going with them?"] }, { quiet: true },
                { choose: [{ t: "“I want to go.”", id: "go", to: "evening" }, { t: "“I want to stay.”", id: "stay", to: "house" }], id: "road" }],
        },
        house: { piece: "house", light: "night", bed: "rain", her: "in", people: { aunt: ["bed", "sit"] }, beats: [{ note: "Inside, that night." }, { go: "table", goal: "Go to the table." }, { think: "They'll have reached the river by now." }, { say: ["aunt", "Put the shutter to. Not because of anything. Just put it to."] }, { sound: "door" }, { wait: 1 }, { fade: "out", secs: 2 }, { end: true }] },
        evening: { piece: "square", light: "noon", bed: "people", her: "bench", people: { aunt: "aunt" }, crowd: { n: 60, path: ["a", "b", "c", "d"], speed: 0.6, wide: 1.6 }, beats: [{ light: "dusk", secs: 6 }, { walk: "aunt", to: "out", speed: 1, wait: false }, { go: "out", goal: "Go with them, out of the gate.", near: 1.6 }, { crowd: null }, { bed: null, secs: 2 }, { think: "I didn't turn around. I was told not to, and then I was glad." }, { fade: "out", secs: 2 }, { end: true }] },
    },
};
