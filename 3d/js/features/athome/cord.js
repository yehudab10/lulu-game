// features/athome/cord.js — THE STRING THAT THE LAMP HANGS ON, AND THE SUN (6.6): only the arithmetic, no picture (seven.js has that).
//     p: 0 the sun's up … 1 it's right … MOST it's gone. It stays where she leaves it. Near 1 it wants to be 1 (CATCH: so far to either side; the hand has to go farther than that to get it out again: that's the soft snap).
//     take() · drag(dp, sideways px, far px) · drop() · flick("side" | "press") · stick(x, y, dt): y down is + · update(dt, given)        turns: 0 … 2, round the nail · tied
// NOBODY'S STUCK: IDLE seconds without a hand (or with one that's given up: lap.js) and she does it herself; the right spot gets wider with every second after WIDER; after OURS it goes there whatever the hand does. On the nail the same, sooner.
export const MOST = 1.35, START = 0.28, CATCH = 0.07, IDLE = 8, WIDER = 18, OURS = 38, NAIL = 5, NAIL_OURS = 14, TURN = 230;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export class Cord {
    constructor({ on = () => {} } = {}) { this.on = on; this.back(); }
    back() { Object.assign(this, { p: START, raw: START, held: false, idle: 0, time: 0, sat: 0, nail: 0, side: 0, turns: 0, goal: null, tied: false, own: false, glide: false, inIt: false, rest: true, moving: 0 }); }
    get catches() { return CATCH + Math.max(0, this.time - WIDER) * 0.012; }
    /** it's in the right place, and has been for a moment */
    get found() { return this.inIt && this.sat > 0.35; }
    take() { if (this.tied) return false; this.held = true; this.idle = 0; this.side = 0; if (!this.own) this.on("take"); return true; }
    drag(dp, dx = 0, far = 0) {
        if (!this.held || this.tied) return; this.idle = 0; this.side += Math.abs(dx); if (this.turns > 0 || this.found && this.side > 18) return void this.wind(far / TURN); if (!this.own) this.raw = cl(this.raw + dp, 0, MOST);
    }
    drop() { this.held = false; if (this.inIt && !this.turns) this.raw = 1; if (this.turns && !this.tied) this.goal = Math.max(this.goal || 0, Math.min(2, Math.ceil(this.turns - 0.12))); }
    wind(k) { const was = Math.floor(this.turns + 1e-6); this.turns = Math.min(2, this.turns + k); const now = Math.floor(this.turns + 1e-6); if (now > was) this.on("turn", now); if (now >= 2 && !this.tied) { this.turns = 2; this.tied = true; this.held = false; this.goal = null; this.p = this.raw = 1; this.on("tied"); } }
    /** the button, a tap, or a push of the stick to the side: one step, whatever comes next */
    flick(d) { if (this.tied) return; this.idle = 0; if (this.found || this.turns) { this.goal = Math.min(2, Math.floor(Math.max(this.turns, this.goal || 0) + 1e-6) + 1); return; } if (d === "press") this.glide = true; }
    /** up and down moves it for as long as it's held; to the side it goes round, and once more only after it's been let go */
    stick(x, y, dt) {
        const l = Math.hypot(x, y); if (l < 0.25) { this.rest = true; return; } if (this.tied) return; this.idle = 0; if (Math.abs(x) > Math.abs(y) || this.turns) { if (this.rest) { this.rest = false; this.flick("side"); } return; } if (this.own) return; this.glide = false; if (this.inIt && !this.rest && this.sat < 0.7) return;          // (it holds the stick for a moment, too: otherwise one rushes through it)
        this.rest = false; this.raw = cl(this.raw + Math.sign(y) * 0.46 * cl((l - 0.2) / 0.8) * dt * (Math.abs(this.raw - 1) < 0.2 ? 0.55 : 1), 0, MOST);
    }
    update(dt, given = false) {
        if (this.tied) { this.moving = 0; return; } this.time += dt; if (!this.held || given) this.idle += dt; const done = this.inIt || this.turns > 0;
        if (!this.own && !done && (this.idle > IDLE || this.time > OURS)) { this.own = true; this.on("bump"); }          // (the man from six turns round and knocks the lamp; she catches the cord)
        if ((this.glide || this.own) && !done) { const d = 1 - this.raw; this.raw += Math.sign(d) * Math.min(Math.abs(d), (this.own ? 0.75 : 0.60) * dt); }
        const c = this.catches, was = this.inIt, d = Math.abs(this.raw - 1); this.inIt = this.turns > 0 || (was ? d < c * 1.25 : d < c * (this.glide || this.own ? 0.02 : 0.75)); if (this.inIt && !was) { this.glide = false; this.raw = 1; this.sat = this.nail = 0; this.on("snap"); } if (!this.inIt && was) { this.sat = 0; this.on("slip"); }
        const to = this.inIt ? 1 : this.raw, v = (to - this.p) * (1 - Math.exp(-dt * (this.inIt ? 14 : 26))); this.p += v; this.moving = v / (dt || 1);
        if (this.inIt) { this.sat += dt; this.nail += dt; if (!this.goal && (this.idle > (this.turns ? 2.5 : NAIL) || this.nail > NAIL_OURS + (this.turns ? 6 : 0) || this.own && this.sat > 1.6 || this.time > OURS + NAIL_OURS)) { this.goal = 2; this.own = true; } }
        if (this.goal) { if (this.goal > this.turns) this.wind(Math.min(this.goal - this.turns, dt / 0.8)); if (this.goal && this.turns >= this.goal - 1e-6) this.goal = null; }
    }
}
