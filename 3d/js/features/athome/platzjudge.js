// features/athome/platzjudge.js — THE WAY SHE LIKES IT, as numbers (season 2, chapter 4: 4.2; platzdrive.js drives it, and shows it). No picture in here, no car: what the car does comes in, what Platz makes of it comes out. The test drives it by itself.
// Five things she likes: a real stop where there's a stop sign · the blinker before a corner · the corner itself, calmly · distance · thirty at most, for a while. Every one of them that's right takes her one step further: the pen stops over the paper, the notebook's closed, the cap goes on the pen, she sits back, she shuts her eyes. Never a step back.
// What's wrong she writes down, and that's all it does. Whoever races has a passenger holding on to the plant.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const STEPS = ["pen", "book", "cap", "back", "eyes"];
/** m, s, m/s. stands: slower than that is standing, for so long before the line, not further from it than near · calm, wild: sideways, m/s² · thirty: with a little room, fine for so long · gap: seconds to the one in front · apart: between two steps at least · eyes: so long they're shut before it's over · most: it goes on by itself after so long, whatever anybody does · idle: standing with no reason, circle: the wheel held over: so long, then it's hers with one finger, for so long */
export const LIKES = { stands: 0.5, stand: 0.9, near: 9, calm: 4.8, wild: 7.5, race: 15.6, thirty: 14.1, fine: 9, gap: 1.1, apart: 7.5, eyes: 9, most: 76, idle: 6, circle: 7, finger: 9, writes: 2.2 };
export class Judge {
    constructor(L = LIKES) { this.L = L; this.t = 0; this.at = 0; this.last = -3; this.good = 0; this.n = { stop: 0, blink: 0, corner: 0, gap: 0, thirty: 0, wrong: 0, step: 0 }; this.stopAt = null; this.cor = null; this.ok = 0; this.close = 0; this.over = 0; this.wrote = -9; this.still = 0; this.wheel = 0; this.held = 0; this.hold = 0; this.shut = 0; this.done = false; this.log = []; }
    right(k) { this.n[k]++; this.good = 1; this.log.push(k); }
    wrong(k, out) { this.n.wrong++; this.ok = 0; this.log.push("-" + k); if (this.t - this.wrote > this.L.writes) { this.wrote = this.t; out.push("write"); } }
    /** o: { v, side: m/s² sideways, stop: { id, far } the line ahead of her, corner: { id, far, right } the next one, in: she's in it, blink: -1 | 0 | 1, gap: m to whoever's in front (null: nobody), hit: bumped into something, gas, brake, steer: her thumbs, same: she hasn't let go since the finger was on the wheel, clear: straight and empty for so many meters } → what happens now: "write" · "step" (this.at has gone up) · "hold", "let" (the plant) · "finger" (Platz takes it over), "yours" · "done" */
    step(dt, o) {
        const L = this.L, out = []; if (this.done) return out; this.t += dt; const v = Math.abs(o.v), own = this.held > 0;
        // a stop sign: a real stop, one, two, three
        const s = o.stop, S = this.stopAt; if (s && (!S || S.id !== s.id)) { if (S && !S.said) this.gone(S, out); this.stopAt = s.far > 2 ? { id: s.id, stood: 0, far: s.far } : null; } else if (S && s) { S.far = s.far; if (v < L.stands && s.far < L.near) { S.stood += dt; if (S.stood > L.stand && !S.said) { S.said = true; this.right("stop"); } } } else if (S && !s) { this.gone(S, out); this.stopAt = null; }
        // a corner: the blinker before it, and round it as if there were soup in the car
        const c = o.corner; if (o.in) { const q = this.cor || (this.cor = { side: 0, blink: this.blinked }); q.side = Math.max(q.side, Math.abs(o.side)); } else { if (this.cor) { const q = this.cor; this.cor = null; if (q.blink) this.right("blink"); if (q.side < L.calm) this.right("corner"); else if (q.side > L.wild) this.wrong("corner", out); } this.blinked = !!(c && o.blink && c.far < 40 && Math.sign(o.blink) === (c.right ? -1 : 1)) || this.blinked && !!c && c.far < 40; }
        // distance, and thirty
        if (o.gap != null && v > 3) { if (o.gap < v * L.gap * 0.6) { this.close += dt; if (this.close > 1) { this.close = -6; this.wrong("gap", out); } } else if (o.gap < 25 && o.gap > v * L.gap) { this.near = (this.near || 0) + dt; if (this.near > 4) { this.near = -20; this.right("gap"); } } }
        if (v > L.thirty) { this.ok = 0; this.over += dt; if (this.over > 1.2) { this.over = -3; this.wrong("thirty", out); } } else { this.over = Math.min(this.over, 0) + (this.over < 0 ? dt : 0); if (v > 3 && Math.abs(o.side) < L.calm) { this.ok += dt; if (this.ok > L.fine) { this.ok = 0; this.right("thirty"); } } } if (o.hit && this.t - (this.hitAt ?? -9) > 1.5) { this.hitAt = this.t; this.wrong("hit", out); }
        const wild = v > L.race || Math.abs(o.side) > L.wild; if (wild && !this.hold) { this.hold = 1; out.push("hold"); } else if (this.hold) { this.hold = wild ? 1 : this.hold - dt / 2.5; if (this.hold <= 0) { this.hold = 0; out.push("let"); } }
        // one step
        if (this.good && this.at < STEPS.length && this.t - this.last > L.apart && this.t - this.wrote > L.writes && !this.hold) { this.good = 0; this.at++; this.last = this.t; this.n.step++; out.push("step"); }
        // whoever stands there, or drives round and round: one finger on the wheel
        const reason = s && s.far < L.near && this.stopAt && this.stopAt.stood < 3 || o.gap != null && o.gap < 6; if (own) { this.held -= dt; if (o.same) this.held = Math.max(this.held, 1); if (this.held <= 0) { this.held = 0; this.still = this.wheel = 0; out.push("yours"); } } else { this.still = v < L.stands && !reason ? this.still + dt : 0; this.wheel = Math.abs(o.steer) > 0.5 ? this.wheel + dt : Math.max(0, this.wheel - 2 * dt); if (this.still > L.idle || this.wheel > L.circle) { this.held = L.finger; out.push("finger"); } }
        if (this.at === STEPS.length) this.shut += dt; if (this.shut > L.eyes || this.t > L.most) { this.done = true; out.push("done"); } return out;
    }
    gone(S, out) { if (!S.said && S.far < 3) this.wrong("stop", out); }
}
