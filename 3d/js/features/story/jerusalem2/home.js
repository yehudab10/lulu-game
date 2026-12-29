// features/story/jerusalem2/home.js — THE AFTERNOON AT HOME and the race over the roof (3d/docs/story/script/2-fun-lines.md, 2 and 3; the lines' numbers stand there). Between the mount by day and the lamps by night: nothing to do, as long as she likes.
// What there is to do in it and how it's played: toys.js › home, race. Every line is the page's.
export const home = {
    // ── the afternoon ──  (no goal on the glass; whoever wants to go goes to the door)
    home: {
        voice: "v2-home", /* (what each game sounds like comes when she walks up to it: play/heard.js › pantry) */ sounds: ["slap", "peel", "cloth", "water", "claps-roofs", "song-father", "bed-yard", "laugh-her", "laugh-elazar", "laugh-miriam", "giggle-yose"], piece: "home", next: "home", light: "day", bed: "yard", her: [9.9, -4.1, 60], people: { mother: [9.6, -7.2, 20], miriam: [10.7, -4.39, 180], elazar: [8.75, -2.35, 80], father: [4.4, -1.75, 0], potter: [8.3, -1.1, 100], shimon: [5.55, 2.98, 187], roofman: [1.37, -3.9, 0, 3.3] }, set: { set_good: 1, set_shut: 0, glow_full: 0 }, cam: { from: [12.1, 1.6, -3.4], at: [9.5, 1.05, -5.6], fov: 48, up: { from: [12.1, 1.75, -2.9], fov: 60 } },
        beats: [
            { drop: "baby", at: [9.3, -5.3, 60] }, { pose: "shimon", as: "sit" }, { pose: "miriam", as: "floor" }, { face: "her", to: "mother" }, { wait: 1.2 }, { say: ["mother", "Nobody's sleeping tonight. So lie down now, all of you. One hour."] }, { quiet: true }, { cam: "free", secs: 1.4, look: "yard_yose" }, { play: "home" }, { quiet: true },
            { place: "mother", at: [2.95, -1.35, 300] }, { face: "her", to: "mother" }, { cam: { from: [0.75, 1.5, -2.7], at: [2.5, 1.2, -0.9], fov: 46, up: { from: [0.6, 1.55, -3.0], fov: 56 } }, secs: 0 }, { say: ["mother", "Somebody wake up the roof. NICELY."] }, { fade: "out", secs: 0.4 }, { to: "race" }],
    },
    // ── up over the roof and down again ──
    race: {
        voice: "v2-race", /* (what the game itself asks for, a moment after the scene has begun: scripts/story/ahead.mjs) */ ahead: ["people/roof.sleepers"], sounds: ["stone-falls", "breath-in", "bed-yard", "laugh-her", "laugh-miriam", "giggle-yose"], piece: "home", next: "home", light: "day", bed: "yard", her: [8.02, -3.0, 165], people: { miriam: [8.3, -4.0, 20], uncle: [4.8, -6.95, 0, 3.354], roofman: [0.8, -3.72, 40, 3.354], potter: [6.62, -3.7, 215, 3.354] }, set: { set_good: 1, set_shut: 0 }, cam: { from: [10.3, 1.55, -0.9], at: [8.05, 1.15, -4.4], fov: 46, up: { from: [9.95, 1.6, -0.75], at: [8.05, 1.35, -4.3], fov: 62 } },
        beats: [{ drop: "baby", at: [10.95, -1.35, 215] }, { wait: 0.6 }, { say: ["miriam", "Last one down carries Yose!"] }, { play: "race" }, { quiet: true }, { wait: 1 }, { fade: "out", secs: 0.9 }, { to: "rail" }],
    },
};
