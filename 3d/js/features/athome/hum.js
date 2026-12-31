// features/athome/hum.js — HOW ONE HEARS THAT THE LIGHT'S RIGHT (6.6), without a word: gold-off wavers and has breath in it, gold-pure is the same note, still. Both run from the start, and it goes over from one to the other the nearer the cord comes.
//     const H = new Hum(); H.at(d, loud, dt): d 0 it's right … 1 it's far off; loud 0 … 1 (only while the cord moves, or it's right) · H.free()          H.off, H.pure: how loud each of them is (tests)
// (sin and cos: measured by whoever made the two, that's the same loudness all the way. They stand on the 4th, 5th and 6th overtone of the hum the board makes.)
import * as X from "../fivemin/sound.js";
Object.assign(X.LOOPS, { "gold-off": 8, "gold-pure": 8 }); X.NEEDS.seven = ["gold-off", "gold-pure"];
export const VOL = 0.5;
export class Hum {
    constructor() { this.off = 0; this.pure = 0; this.M = X.mouth(); void X.load("seven"); }
    at(d, loud) { const a = Math.min(1, Math.max(0, d)) * Math.PI / 2; this.off = loud * Math.sin(a); this.pure = loud * Math.cos(a); this.M.to("gold-off", VOL * this.off, { tc: 0.08 }); this.M.to("gold-pure", VOL * this.pure, { tc: 0.08 }); this.M.tick(); }
    free() { this.M.stop(0.6); X.free("seven"); }
}
