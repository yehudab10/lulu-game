const f = (w, y, d = 1.0) => ({ light: "room", lamp: [.6, y + .5, 1.6, 4], cam: [.12, y + .03, d, 0, y, 0, 26], who: [{ who1: w, mood: "laugh", look: "cam", steps: [[60, {}]], js: "m.face_.blinkT = 99;" }] });
export default { w: 300, h: 300, cols: 4, cells: [f("bathrobe", 1.46, 1.2), f("fraidy", 1.27, 1.2), f("leibish", 1.30, 1.2), f("zaidy", 1.42, 1.2)] };
