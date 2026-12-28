// features/story/jerusalem2/home.js — THE AFTERNOON AT HOME and the race over the roof (3d/docs/story/script/2-fun-lines.md, 2 and 3; the lines' numbers stand there). Between the mount by day and the lamps by night: nothing to do, as long as she likes.
// What there is to do in it and how it's played: toys.js › home, race. Every line is the page's.
export const home = {
    // ── the afternoon ──  (no goal on the glass; whoever wants to go goes to the door)
    home: {
        voice: "v2-home", sounds: ["stone-falls", "bed-yard"], piece: "home", next: "home", light: "day", bed: "yard", her: [9.7, -4.1, 60], people: { mother: [10.7, -3.0, 250], miriam: [8.95, -3.2, 80], elazar: [8.6, -2.3, 80], father: [4.4, -1.75, 0] }, set: { set_good: 1, set_shut: 0, glow_full: 0 }, cam: { from: [12.05, 1.6, -5.9], at: [9.6, 1.0, -3.3], fov: 48, up: { from: [12.1, 1.75, -6.6], fov: 60 } },
        beats: [
            { face: "her", to: "mother" }, { wait: 1.2 }, { say: ["mother", "Nobody's sleeping tonight. So lie down now, all of you. One hour."] }, { quiet: true }, { cam: "free", secs: 1.4, look: "yard_yose" }, { play: "home" }, { quiet: true },
            { place: "mother", at: [2.95, -1.35, 300] }, { face: "her", to: "mother" }, { cam: { from: [0.75, 1.5, -2.7], at: [2.5, 1.2, -0.9], fov: 46, up: { from: [0.6, 1.55, -3.0], fov: 56 } }, secs: 0 }, { say: ["mother", "Somebody wake up the roof. NICELY."] }, { fade: "out", secs: 0.4 }, { to: "race" }],
    },
    // ── up over the roof and down again ──
    race: {
        voice: "v2-race", sounds: ["stone-falls", "breath-in", "bed-yard"], piece: "home", next: "home", light: "day", bed: "yard", her: [9.0, -4.0, 200], people: { miriam: [8.1, -5.1, 180] }, set: { set_good: 1, set_shut: 0 }, cam: { from: [10.6, 1.5, -2.3], at: [8.3, 1.1, -5.3], fov: 50, up: { from: [10.7, 1.6, -1.9], fov: 58 } },
        beats: [{ wait: 0.6 }, { say: ["miriam", "Last one down carries Yose!"] }, { play: "race" }, { quiet: true }, { wait: 1 }, { fade: "out", secs: 0.9 }, { to: "rail" }],
    },
};
