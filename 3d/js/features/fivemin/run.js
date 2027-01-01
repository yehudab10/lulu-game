// features/fivemin/run.js — A CHAPTER IS A LIST OF BEATS, A BEAT A LIST OF STEPS (plain data: ch1.js). Steps:
//   "line"                            somebody says it (lines.js)             0.8                       a breath, seconds
//   ["until", "cond", [[25, step…]]]  the world decides; [seconds without it → what happens then], each once
//   ["do", "act", …args]              the stage does something (stage.js › ACT), waits if it takes time
//   ["go", "act", …args]              the same without waiting
//   ["if", "cond", [steps], [else]]   ["while", "cond", [steps], [else]]   talk that stops (→ else) the moment it's no longer true      ["beat", "id"]  on to another beat
// Each beat is written down as it begins; `from` sets it up out of nothing (a reload, tomorrow), and isn't used when she simply plays on.
import * as talk from "./talk.js";
import { scene } from "./voice.js";
import { mark, S } from "./state.js";
import { gone, stands } from "./loading.js";
const GONE = Symbol("gone");
/** Where in its list a chapter's beat is. A SAVE MAY NAME A SCENE THAT ISN'T THERE ANY MORE: the chapter says which of the ones that stayed comes next (`gone: { its name: that one's }`), and she goes on there. -1: nobody knows that name. */
export function whereIs(ch, id) { const at = n => ch.beats.findIndex(b => b.id === n); let i = at(id); for (let n = 0; i < 0 && ch.gone && ch.gone[id] && n < 9; n++) i = at(id = ch.gone[id]); return i; }
export class Run {
    constructor(chapter, stage) { this.ch = chapter; this.stage = stage; this.waits = new Set(); this.dead = false; this.beat = null; }
    async play(id, fresh = true) {
        const B = this.ch.beats; let i = Math.max(0, whereIs(this.ch, id)), f = fresh;
        try {
            while (i < B.length && !this.dead) {
                const b = this.beat = B[i]; mark(this.ch.n, b.id); scene(B, i);
                if (f || b.cut) await this.stage.setup(b.from || {}); if (this.dead) return; f = false;      // (cut: another day, another place: always from nothing. dead: she went away while it was loading; there's nobody there to begin with)
                if (b.enter) await this.stage.act(b.enter, []); stands();
                const to = await this.steps(b.steps, null);
                if (b.id === this.ch.upto) break;
                i = to ? B.findIndex(q => q.id === to) : i + 1; if (i < 0) throw new Error("no beat " + to);
            }
            if (!this.dead) this.stage.over(this.ch.n);
        } catch (e) { if (e !== GONE) this.fails(this.beat && this.beat.id, e, true); }
    }
    /** Something went wrong. What didn't come: index.js › lost. Without the scene itself (all) nothing goes on either, whatever it was. */
    fails(what, e, all = false) { const miss = gone(e); if (!miss) console.error("[story]", what, e); if (!this.dead && (all || miss) && this.stage.lost) this.stage.lost(e); }
    /** Resolves when fn() is true (looked at every tick); rejects when the run — or the talk it belongs to — is over. */
    until(fn, tok, each = null) { return new Promise((res, rej) => this.waits.add({ fn, tok, res, rej, t: 0, each })); }
    async steps(list, tok) { for (const s of list) { const to = await this.step(s, tok); if (to) return to; } return null; }
    async step(s, tok) {
        if (this.dead || (tok && tok.off)) throw GONE;
        if (typeof s === "string") { let d = false; talk.say(s).then(() => { d = true; }); return void await this.until(() => d, tok); }
        if (typeof s === "number") { let t = 0; return void await this.until(dt => (t += dt) >= s, tok); }
        const [k, a, b, c] = s, C = n => this.stage.cond(n);
        if (k === "until") { const idle = (b || []).map(q => ({ at: q[0], steps: q.slice(1), did: false })); return void await this.until(() => C(a), tok, (t) => { for (const q of idle) if (!q.did && t > q.at && talk.idle()) { q.did = true; this.steps(q.steps, tok).catch(e => { if (e !== GONE) this.fails(a, e); }); break; } }); }
        if (k === "do") { const r = this.stage.act(a, s.slice(2)); if (r && r.then) { let d = false, er = null; r.then(() => { d = true; }, e => { er = e; d = true; }); await this.until(() => d, tok); if (er) throw er; } return; }
        if (k === "go") { const r = this.stage.act(a, s.slice(2)); if (r && r.catch) r.catch(e => { if (e !== GONE) this.fails(a, e); }); return; }
        if (k === "if") return this.steps(C(a) ? b : c || [], tok);
        if (k === "beat") return a;
        if (k === "while") {
            const t2 = { off: false }; let done = false, to = null, ok = true;
            this.steps(b, t2).then(r => { to = r; done = true; }, e => { if (e !== GONE) this.fails(k, e); done = true; });
            await this.until(() => done || !(ok = C(a)), tok);
            if (!done) { t2.off = true; talk.hush(); return this.steps(c || [], tok); } return to;
        }
        throw new Error("no step " + k);
    }
    /** itself: the scene that's on lets people talk itself (season 2) */
    tick(dt, itself = false) {
        if (this.dead) return; S.t += dt; if (!itself) talk.tick(dt);
        for (const w of [...this.waits]) {
            if (w.tok && w.tok.off) { this.waits.delete(w); w.rej(GONE); continue; }
            w.t += dt; if (w.each) w.each(w.t);
            if (w.fn(dt)) { this.waits.delete(w); w.res(); }
        }
    }
    stop() { this.dead = true; talk.hush(); for (const w of this.waits) w.rej(GONE); this.waits.clear(); }
}
