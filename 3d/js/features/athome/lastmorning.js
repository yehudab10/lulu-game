// features/athome/lastmorning.js — 7.9, its first ten seconds (lastpicture.js): early light, the green awning, a new sign on a pole.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
export const need = () => Promise.resolve();
export class Morning {
    constructor(S) { this.S = S; this.set = makeSet({ light: "day" }); void THREE; }
    get camera() { return this.set.camera; }
    show() { this.set.show(); }
    async plays() { await this.S.wait(0.2); }
    update() { }
    free() { this.set.dispose(); }
}
