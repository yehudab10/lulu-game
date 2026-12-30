// the door at four in the morning: a cool blue from outside on Bubbe, the same behind Mirel; no lamp
const B = (mood, x = {}) => ({ light: "night", cam: [.10, 1.17, 1.15, 0, 1.12, 0, 25], who: [{ who1: "bubbe", mood, look: x.look || [.05, 1.22, 1.2], steps: [[60, {}]], js: "m.face_.blinkT = 99; m.outside(true); m.wear({ earring: false });" }] });
const M = (mood, x = {}) => ({ light: "night", cam: [-.10, 1.30, 1.15, 0, 1.24, 0, 25], who: [{ who1: "mirel", mood, look: x.look || [-.05, 1.12, 1.2], steps: [[60, {}]], js: "m.face_.blinkT = 99;" }] });
export default { w: 480, h: 480, cols: 4, cells: [B("calm"), B("worried"), B("tender"), B("shut"), M("calm"), M("knows"), M("tender"), M("shut")] };
