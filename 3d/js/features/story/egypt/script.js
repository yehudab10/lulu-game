// Chapter 1, the words of 1-egypt.md. Plain data. `switches` = what a rabbi may still turn off (the ⟲ of the script): one setting each, shown by default; `&off=named,lamb` in the address tries one.
export default {
    first: "tomorrow", her: { name: "Atara", color: "#8a6f5c" }, switches: { named: 1 },
    cast: { hadas: { name: "Hadas", color: "#a87f5a", h: 1.15 }, grandpa: { name: "Grandpa", color: "#8f897c", h: 1.6 }, hanan: { name: "Hanan", color: "#7d7466", h: 1.8 }, lamb: { name: "" } },
    things: { stone: { name: "the stone" }, bowl: { name: "the bowl" }, baby: { name: "the baby" }, mold: { name: "the brick mold" }, bundle: { name: "the bundle" }, open: { name: "what's in it" }, bread: { name: "the bread" }, sandals: { name: "the sandals" }, drill: { name: "the drill" } },
    scenes: {
        tomorrow: {
            piece: "room", light: "dark", bed: "house", her: "her", people: { lamb: "lamb", hadas: "hadas", hanan: "hanan", grandpa: ["grandpa", "lie"] }, things: { stone: "stoneOut", bowl: "bowl", baby: "inBowl", bundle: "bundle", sandals: "sandalsOn", mold: [2.3, 0.95, 90, 1.0] },
            cam: { from: [0.3, 0.62, 2.05], at: [0.1, 0.52, 0.75], fov: 38, up: { from: [0.3, 0.8, 2.15], fov: 46 } },
            beats: [
                { pose: "her", as: "grab" },
                { if: { named: true }, then: [{ say: ["hadas", "Mama! Tomorrow's eating my stone!"] }], else: [{ say: ["hadas", "Mama! He's eating my stone!"] }] },
                { tug: "stone", from: "lamb", t: "Hold on", idle: 10 }, { wait: 0.5 }, { say: ["hadas", "You have to let go, Mama. He only wants it if you want it."] }, { face: "hadas", to: "her" }, { hidden: "stone" }, { pose: "her", as: "stand" }, { sound: "cloth" }, { say: ["hadas", "It's a good stone. It's nearly round."] },
                { pet: "lamb", wants: ["corner", "jar", "low"] }, { place: "hadas", at: "byWall" }, { cam: "free", secs: 1.8, look: "byDoor" }, { quiet: true },
                { tasks: [
                    { at: "byBowl", id: "bowl", see: [-1.0, 0.25, -1.35], nudge: "cloth", t: "The baby", then: [{ pull: "Lift him out (hold)", secs: 1.6 }, { drop: "baby", at: "mat" }, { sound: "cloth" }, { wait: 0.4 }, { walk: "lamb", to: "bowl", speed: 1.8 }, { pet: "lamb", stay: true }, { sound: "tk" }, { say: ["her", "No."] }, { pull: "Lift him out too (hold)", secs: 2.2 }, { place: "lamb", at: "ring" }, { pet: "lamb" }] },
                    { at: "byDoor", id: "door", see: [2.2, 1.3, 0.7], nudge: "step", t: "Hanan", then: [{ face: "hanan", to: "her" }, { say: ["her", "Where are you going?"] }, { say: ["hanan", "To work."] }, { say: ["her", "Hanan. There hasn't been any work since the fall."] }, { say: ["hanan", "I know."] }, { say: ["hanan", "I was already standing here when I remembered."] }, { drop: "mold", at: "nail" }, { sound: "tk" }, { pose: "hanan", as: "carry" }, { wait: 1.6 }, { pose: "hanan", as: "stand" }] },
                    { at: "byBundle", id: "bundle", see: [-2.0, 0.35, 0.05], nudge: "cloth", t: "The bundle", then: [{ say: ["her", "Papa. Today you have to pack."] }, { say: ["grandpa", "I've packed."] }, { say: ["her", "When?"] }, { say: ["grandpa", "The last time."] }, { pull: "Pull the knot open (hold)", secs: 3 }, { hidden: "bundle" }, { drop: "open", at: "opened" }, { drop: "bread", at: [-1.75, -0.15, 0, 0.05] }, { sound: "cloth" }, { walk: "hanan", to: [-0.9, -0.2, -90], speed: 1.3 }, { hidden: "bread" }, { sound: "knock" }, { wait: 1.2 }, { say: ["hanan", "I've built with worse."] }, { say: ["grandpa", "Tie it up again. It's packed."] }, { hidden: "open" }, { drop: "bundle", at: "bundle" }, { sound: "cloth" }, { walk: "hanan", to: "hanan", speed: 1.3, wait: false }] },
                    { at: "byGrandpa", id: "sandals", see: [-1.6, 0.4, 1.5], nudge: "cloth", t: "The sandals", then: [{ pose: "her", as: "reach" }, { wait: 0.8 }, { pose: "her", as: "stand" }, { say: ["her", "Moshe says it's tonight."] }, { say: ["grandpa", "Moshe. We're the same age. He got the river, I got the wall."] }, { say: ["her", "Papa."] }, { say: ["grandpa", "Wake me when it's tomorrow."] }, { if: { named: true }, then: [{ walk: "lamb", to: "bowl", speed: 2 }, { pet: "lamb", stay: true }, { say: ["hadas", "Tomorrow's in the bowl."] }, { wait: 1.2 }, { pet: "lamb" }] }] },
                ], goal: "Everybody up.", idle: 40 },
                { quiet: true }, { place: "lamb", at: "foot" }, { pet: "lamb", stay: true }, { say: ["her", "Come on. The straw."] }, { say: ["hanan", "Nobody's asked for straw."] }, { say: ["her", "I know nobody's asked. Tell THEM."] }, { light: "dawn", secs: 3 }, { walk: "hanan", to: "out", speed: 1.2, wait: false }, { walk: "hadas", to: "out", speed: 1.4, wait: false }, { go: "byDoor", goal: "Out, to the straw.", auto: 12 }, { fade: "out", secs: 1.2 }, { to: "stone" }],
        },
        // (the drill, tried by itself: the words of the night come with the script's scenes 4 to 8)
        stone: {
            piece: "room", light: "night", bed: "night", her: "kneel", people: { grandpa: ["old", "sit"] }, things: { drill: "work" }, cam: { from: [0.16, 0.78, 0.66], at: [0, 0.19, 0.13], fov: 38, up: { from: [0.18, 0.95, 0.8] } },
            beats: [{ pose: "her", as: "kneel" }, { wait: 1 }, { drill: "drill", t: "Hold, and let go", slip: [{ sound: "cry" }, { wait: 3.5 }] }, { wait: 2 }, { fade: "out", secs: 1.5 }, { end: true }],
        },
    },
};
