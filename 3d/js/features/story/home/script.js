// The way in, by the script (3d/docs/story/script/1-the-way-in.md): six things come down, each takes a noise with it; the shade, the stone; the stone turns. Plain data. (From here to the gray chapter until chapter 3 is built.)
export default {
    first: "empty", again: "alone", her: { name: "Lulu" }, cast: { ima: { name: "Ima" }, abba: { name: "Abba" }, dina: { name: "Dina" }, bubbe: { name: "Bubbe" }, child: { name: "" } },
    things: { radio: { name: "the radio" }, bird: { name: "the bird" }, bag: { name: "the bread bag" }, shade: { name: "the shade" }, stone: { name: "the stone" }, strip: { name: "the peel" }, bit: { name: "the peel" }, carton: { name: "the box" }, peel: { name: "the potatoes" } },
    scenes: {
        empty: {
            voice: true, piece: "kitchen", light: "bright", bed: "house", noises: ["song", "tick", "hum"], her: "start", people: { ima: ["phone", "phone"], abba: "fridgeSide", dina: ["under", "sit"], bubbe: ["chairW", "peel"] }, things: { radio: "radioOn", bird: "birdOn", bag: "bagOn", shade: "shadeOn", carton: "boxOn", peel: "plate" },
            cam: { from: [2.75, 2.15, 2.5], to: [2.45, 1.95, 2.3], secs: 12, at: [-0.5, 1.0, -0.6], fov: 60, up: { at: [0.75, 1.0, -1.1] } },
            beats: [
                { say: ["ima", "No, white. WHITE. What do you mean, which white?"] }, { face: "ima", to: "her" }, { say: ["ima", "The painters come at eight. Don't stand there with arms. Take something down."] }, { cam: "free", secs: 1.6, look: "sink" },
                { tasks: [
                    { at: "radio", id: "radio", see: [-2.2, 1.15, -2.45], t: "Pull the plug", then: [{ noise: { song: false } }, { hidden: "radio" }, { sound: "cloth" }, { say: ["dina", "That was my SONG."] }, { say: ["abba", "That was the weather."] }] },
                    { at: "fridge", id: "drawings", see: [2.5, 1.2, -2.0], nudge: "cloth", t: "Take the drawings", near: 1.0, then: [{ sound: "cloth" }, { say: ["dina", "That's me, that's you, that's Ima."] }, { say: ["her", "Why am I so small?"] }, { say: ["dina", "You're far away."] }, { walk: "dina", to: "door", speed: 1.4 }, { gone: "dina" }] },
                    { at: "clock", id: "clock", see: [-2.95, 2.1, 0.9], nudge: "step", t: "Take down the clock", then: [{ noise: { tick: false } }, { sound: "cloth" }, { say: ["ima", "Careful, it's from my wedding."] }, { say: ["abba", "It never worked."] }, { say: ["ima", "So? Did I ask it to?"] }] },
                    { at: "bird", id: "bird", see: [0.55, 1.12, -2.5], t: "Take the bird", then: [{ hidden: "bird" }, { sound: "cloth" }, { say: ["abba", "Who gave us that bird?"] }, { say: ["ima", "Nobody knows. We're afraid to throw it out."] }] },
                    { at: "bag", id: "bag", see: [-2.95, 1.5, -1.1], nudge: "cloth", t: "Take the bread bag", then: [{ hidden: "bag" }, { say: ["bubbe", "No."] }, { say: ["her", "It's a heel. It's from Tuesday."] }, { say: ["bubbe", "So it's a heel from Tuesday. Give."] }, { pose: "bubbe", as: "eat" }, { wait: 1.6 }, { pose: "bubbe", as: "peel" }] },
                    { at: "plug", id: "plug", see: [2.1, 2.45, -2.3], t: "Reach behind the fridge", near: 1.0, then: [{ noise: { hum: false } }, { sound: "step" }, { wait: 1.2 }, { say: ["abba", "Huh."] }, { say: ["ima", "It made a NOISE?"] }, { say: ["abba", "Twenty-two years."] }] },
                ], goal: "Take things down.", idle: 45 },
                { quiet: true }, { pose: "ima", as: "stand" }, { walk: "ima", to: "door", speed: 1.5 }, { walk: "ima", to: "in", speed: 1.5 }, { say: ["her", "What did you forget?"] }, { say: ["ima", "Nothing. I always look."] },
                { say: ["bubbe", "Who's that, with the dog?"] }, { say: ["ima", "That's Mr. Russo, Ma. He's been there thirty years."] }, { say: ["bubbe", "He'd open."] }, { say: ["ima", "She does this. She does the whole block."] }, { say: ["bubbe", "Pinsky, no. Pinsky would look through the curtain. The one with the dog would open."] },
                { say: ["abba", "Why do you wear outdoor shoes in the house?"] }, { say: ["ima", "You never know."] }, { to: "shade" }],
        },
        shade: {
            voice: true, piece: "kitchen", close: "stone", light: "bare", bed: "house", her: "stool", set: { bare: 1, did_clock: 1, did_drawings: 1 }, people: { ima: "fridgeSide", abba: "in", bubbe: ["chairW", "peel"] }, things: { shade: "shadeOn", carton: "boxOn", peel: "plate", strip: "stripAt" },
            beats: [{ say: ["bubbe", "Lululeh, eat something first. You're taking down a house on an empty stomach."] }, { say: ["ima", "The shade too. Mind the cord, it's older than me."] }, { pull: "Pull, slowly (hold)", at: "sink", secs: 2, goal: "The shade over the sink." }, { hidden: "shade" }, { sound: "step" },
                { drop: "stone", at: "s0" }, { cam: { from: [1.5, 0.75, -0.7], to: [0.5, 0.3, 2.45], secs: 7, at: "stone", fov: 34 }, secs: 1 }, { roll: "stone", by: ["s0", "s1", "s2", "s3", "s4", "s5"], secs: 6 }, { sound: "step" }, { hidden: "stone" }, { wait: 2.2 }, { drop: "stone", at: "s5" }, { wait: 0.8 }, { cam: "free", secs: 1.5 }, { take: "stone", goal: "It's by Bubbe's shoe." }, { quiet: true },
                { say: ["her", "What is this?"] }, { say: ["ima", "That's the thing from the shade."] }, { say: ["her", "What thing?"] }, { say: ["ima", "The THING. You pull it."] }, { say: ["bubbe", "It came with the window."] }, { say: ["ima", "Ma. It was on YOUR shade."] }, { say: ["bubbe", "So it came with that window."] }, { say: ["ima", "You took a stone from a landlord?"] }, { say: ["bubbe", "He owed me."] }, { cam: { from: [-1.0, 1.35, 2.3], at: "stripAt", fov: 30 }, secs: 1.2 }, { wait: 0.8 }, { hidden: "strip" }, { drop: "bit", at: "stripFell" }, { sound: "cloth" }, { wait: 1.6 }, { cam: "free", secs: 1.2 }, { say: ["bubbe", "It's nothing. Put it somewhere."] },
                { put: "stone", at: "mid" }, { walk: "ima", to: "door", speed: 1.3 }, { say: ["ima", "Lights, Lulu."] }, { gone: "ima" }, { gone: "abba" }, { say: ["bubbe", "Now everybody can see in."] }, { walk: "bubbe", to: "door", speed: 0.8 }, { gone: "bubbe" }, { to: "alone" }],
        },
        alone: {
            voice: true, piece: "kitchen", close: "stone", light: "night", bed: "night", noises: ["drip", "bulb"], her: "stool", things: { stone: "mid" }, set: { bare: 1, night: 1, turns: 0, did_clock: 1, did_drawings: 1 },
            beats: [{ go: "sit", auto: 12 }, { pose: "her", as: "sit", at: "sit" }, { cam: { from: [-1.3, 1.6, 1.42], at: "stone", fov: 30 }, secs: 3 },
                { turn: "stone", near: "stone", t: "Turn it", each: [[{ say: ["her", "You're broken."] }], [{ noise: { drip: false } }, { wait: 0.8 }], [{ noise: { bulb: false } }, { wait: 0.8 }], [{ light: "fire", secs: 5 }, { bed: null, secs: 4 }, { wait: 1 }], [{ wait: 1.5 }]] },
                { sound: "step" }, { wait: 1.2 }, { say: ["child", "Mama. It's my turn."] }, { lift: true }, { fade: "out", secs: 1.6 }, { map: "graya" }],
        },
    },
};
