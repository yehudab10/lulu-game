const f = (mood, i) => ({ light: "room", lamp: [.55, 1.75, 1.5, 3.4], cam: [0, 1.46, 1.32, 0, 1.425, 0, 25], who: [{ who1: "zaidy", mood, look: [mood === "hears" ? .9 : .02, mood === "swallows" ? 1.25 : 1.42, 1.3], steps: [[60, {}]], js: "m.face_.blinkT = 99;" }] });
export default { w: 700, h: 640, cols: 3, cells: ["hears", "no", "almost", "swallows", "five", "moved"].map(f) };
