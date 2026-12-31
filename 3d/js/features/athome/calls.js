// features/athome/calls.js — WHO'S CALLING (season 2, 3.2; docs/next/home/up.md): only the reckoning of Mrs. Fein's switchboard, no picture and no sound. Runs in node, too (scripts/tests3d/callrules.js).
//     const B = new Board({ seed })     B.tap(i): the plug in one's hand goes in there · B.tick(dt) · B.fein(): she does one with her elbow · B.happened: what has happened since one last emptied it, [{ is, … }]
//     B.holes[i] = { who, lamp: "off" | "call" | "open" | "busy" | "gold", heard, has: Set of what somebody else has given them }          B.open: the hole one's cord is in, its other end in one's hand, or -1
// THE RULE   One lamp blinks, one plugs in: one hears who it is. The other end goes in anywhere: those two are talking. Two who belong together: both gold, for good. Two who don't: they're polite, and then the plug comes out.
// It never gets HARDER, there's only more going on: nothing is lost, nobody is cross, nothing runs out. And a wrong one is worth something: whatever somebody has, the other one has it, too, from then on (hiccups, sleep, a howl), until they find who they belong to.
/** The six who say something, and those one only hears. With each: what the other one catches from them when they don't fit */
export const WHO = {
    tree: { line: "treeoncar", gives: "leaves" }, fire: { line: "wherefirewood", gives: "saw" }, parrot: { line: "lostparrot", gives: "feather" }, morris: { line: "iammorris", gives: "echo" }, lasagna: { line: "toomuchlasagna", gives: "steam" }, permits: { line: "permitshungry", gives: "stamp" },
    hic: { gives: "hic" }, bang: { gives: "jump" }, snore: { gives: "sleep" }, rooster: { gives: "wake" }, baby: { gives: "wail" }, hum: { gives: "sway" }, dog: { gives: "howl" }, whistle: { gives: "ears" }, drip: { gives: "wet" }, wrench: { gives: "knock" },
    five: { gives: "beat" }, two: { gives: "beat" }, sing: { gives: "crack" }, clap: { gives: "bow" },
    knock: { gives: "knock" }, creak: { gives: "sway" }, kettle: { gives: "steam" }, cups: { gives: "bow" }, bee: { gives: "buzz" }, flower: { gives: "sneeze" },
};
export const PAIRS = [["tree", "fire"], ["parrot", "morris"], ["lasagna", "permits"], ["hic", "bang"], ["snore", "rooster"], ["baby", "hum"], ["dog", "whistle"], ["drip", "wrench"], ["five", "two"], ["sing", "clap"], ["knock", "creak"], ["kettle", "cups"], ["bee", "flower"]];
export const partner = id => { const p = PAIRS.find(q => q.includes(id)); return p ? p[p[0] === id ? 1 : 0] : null; };
export const HOLES = 40, OFFICE = { permits: 36, taxes: 37, complaints: 38, parking: 39 };
/** fein: nobody has touched anything for so long, the first time and after that · last: after so many seconds nobody new calls, only whoever somebody is waiting for · stuck: for so long no two have met, whatever the player does: she helps with one · first: the same, as long as nobody has met at all · soon: the same, once nobody new calls */
export const T = { polite: 2.1, fein: 7.5, again: 5.0, last: 80, first: 9, stuck: 17, soon: 4.5, breath: 1.1 };
/** They come in this order, three at a time, as soon as only so many are left who are still calling */
const COME = ["parrot", "lasagna", "morris", "permits", "hic", "snore", "bang", "dog", "rooster", "five", "baby", "whistle", "two", "drip", "hum", "sing", "wrench", "clap", "knock", "kettle", "creak", "bee", "cups", "flower"];
/** Where a hole is, in steps of one: six across and six down, the four offices under them; lying down twelve across and three down, the offices under them. (0, 0): the upper left one */
export const place = (i, wide) => { const n = wide ? 12 : 6; if (i < 36) return [i % n, Math.floor(i / n)]; return [(i - 36 + 0.5) * n / 4 - 0.5, wide ? 3 : 6]; };
const dice = s => () => (s = s * 16807 % 2147483647) / 2147483647;

export class Board {
    constructor({ seed = 7 } = {}) {
        this.R = dice(seed * 7919 + 13); this.t = 0; this.idle = 0; this.open = -1; this.talks = []; this.happened = []; this.met = 0; this.wrong = 0; this.done = false; this.feins = 0; this.queue = [...COME]; this.last = 0; this.at = {}; this.wait = 0; this.pairs = [];
        this.holes = Array.from({ length: HOLES }, (_, i) => ({ i, who: null, lamp: "off", heard: false, has: new Set() })); this.calls("tree");
    }
    say(is, q = {}) { this.happened.push({ is, t: this.t, ...q }); }
    /** Somebody calls: on a hole of their own, not right beside whoever they belong to */
    calls(who) {
        let i = OFFICE[who]; if (i == null) { const free = this.holes.filter(h => h.i < 36 && !h.who && h.lamp === "off"), p = this.at[partner(who)], far = free.filter(h => p == null || Math.abs(h.i % 6 - p % 6) + Math.abs(Math.floor(h.i / 6) - Math.floor(p / 6)) > 1), L = far.length ? far : free; i = L[Math.floor(this.R() * L.length)].i; }
        const h = this.holes[i]; h.who = who; if (h.lamp === "off") h.lamp = "call"; this.at[who] = i; this.say("calls", { i, who });
    }
    calling() { return this.holes.filter(h => h.who && h.lamp !== "gold"); }
    fits(a, b) { const p = this.holes[a].who; return !!p && partner(p) === this.holes[b].who; }

    /** Which one a finger means at (x, y): the nearest lamp somebody's calling on, as long as it's hardly farther than the nearest hole; otherwise that hole */
    means(x, y, wide) { let b = -1, bd = 9, c = -1, cd = 9; for (const h of this.holes) { const [u, v] = place(h.i, wide), d = Math.hypot(u - x, (v - y) * 0.95); if (d < bd) { bd = d; b = h.i; } if ((h.lamp === "call" || h.lamp === "busy") && d < cd) { cd = d; c = h.i; } } return bd > 1.2 ? -1 : c >= 0 && this.holes[b].lamp !== "open" && this.holes[b].lamp !== "gold" && cd < 1.45 ? c : b; }

    // ── the one thing one can do ──
    tap(i) { this.idle = 0; this.feined = false; return this.plugs(i); }
    plugs(i) {
        const h = this.holes[i]; if (!h || this.done) return; if (h.lamp === "gold") return void this.say("pluck", { i });
        if (h.lamp === "busy") this.ends(this.talks.find(q => q.a === i || q.b === i), true);
        if (this.open < 0) { this.open = i; h.lamp = "open"; const first = !!h.who && !h.heard; if (h.who) h.heard = true; return void this.say(h.who ? "hears" : "nobody", { i, who: h.who, first }); }
        const a = this.open; this.open = -1; if (a === i) { h.lamp = h.who ? "call" : "off"; return void this.say("out", { i }); }
        const g = this.holes[a], first = !!h.who && !h.heard; if (h.who) h.heard = true; if (first) this.say("hears", { i, who: h.who, first, second: true });
        if (this.fits(a, i)) { g.lamp = h.lamp = "gold"; g.has.clear(); h.has.clear(); this.met++; this.last = this.t; this.pairs.push([a, i]); this.say("meet", { a, b: i, n: this.met, who: [g.who, h.who] }); this.wait = 0.5; if (this.over()) this.ending = T.breath; return; }
        g.lamp = h.lamp = "busy"; this.wrong++; const quick = i === OFFICE.taxes || a === OFFICE.taxes ? 0.45 : 1; this.talks.push({ a, b: i, t: 0, dur: T.polite * quick * (first ? 1.25 : 1) }); this.say("polite", { a, b: i, who: [g.who, h.who], office: Object.keys(OFFICE).find(k => (OFFICE[k] === i && !h.who) || (OFFICE[k] === a && !g.who)) || "" });
    }
    /** The plug comes out. What the one has, the other has now, too */
    ends(q, cut = false) {
        if (!q) return; this.talks = this.talks.filter(o => o !== q); const g = this.holes[q.a], h = this.holes[q.b], got = []; for (const [x, y] of [[g, h], [h, g]]) if (x.who && y.who) { const k = WHO[x.who].gives; if (!y.has.has(k)) { y.has.add(k); got.push([y.i, k]); } } for (const x of [g, h]) x.lamp = x.who ? "call" : "off"; this.say("pulls", { a: q.a, b: q.b, got, cut });
    }
    over() { return !this.queue.length && !this.calling().length; }

    // ── Mrs. Fein, with her elbow ──
    /** the next thing she'd do → a hole, or -1 */
    knows() {
        if (this.open >= 0) { const w = this.holes[this.open].who, i = w && this.at[partner(w)]; return i != null && this.holes[i].lamp !== "gold" ? i : this.open; }
        const L = this.calling().filter(h => h.lamp === "call"), two = L.filter(h => this.at[partner(h.who)] != null); return (two.sort((a, b) => b.heard - a.heard)[0] || L.find(h => !h.heard) || { i: -1 }).i;
    }
    fein() { const i = this.knows(); if (i < 0) return -1; this.feins++; this.say("elbow", { i }); this.plugs(i); return i; }

    /** Two who belong together, in one go, whatever's plugged in at the moment. → true */
    both() {
        const L = this.calling(), h = L.filter(q => L.some(o => o.who === partner(q.who))).sort((a, b) => (b.lamp === "open") - (a.lamp === "open") || b.heard - a.heard)[0]; if (!h) return false; const o = this.at[partner(h.who)]; for (const i of [h.i, o]) this.ends(this.talks.find(q => q.a === i || q.b === i), true); if (this.open >= 0 && this.open !== h.i) this.plugs(this.open);
        if (this.open < 0) { this.say("elbow", { i: h.i }); this.plugs(h.i); } this.say("elbow", { i: o }); this.plugs(o); this.feins++; return true;
    }

    tick(dt) {
        if (this.done) return; this.t += dt; this.idle += dt; for (const q of [...this.talks]) if ((q.t += dt) >= q.dur) this.ends(q);
        if (this.ending != null) { if ((this.ending -= dt) <= 0) { this.done = true; this.say("breath"); } return; }
        // who calls next: the second one as soon as one has heard the first; then three at a time, and always at least two who fit
        if (this.at.fire == null) { if ((this.holes[this.at.tree].heard || this.t > 10) && (this.wait += dt) > 0.4) { this.calls("fire"); this.wait = 0; } }
        else if (this.met && (this.wait -= dt) <= 0 && this.queue.length) {
            if (this.t > T.last) this.queue = this.queue.filter(q => { const i = this.at[partner(q)]; return i != null && this.holes[i].lamp !== "gold"; });
            const C = this.calling(), whole = C.some(h => C.some(o => o.who === partner(h.who))); if (this.trio || C.length <= Math.min(3, this.met) || !whole) { if (!whole && C.length) { const k = this.queue.findIndex(q => C.some(h => partner(q) === h.who)); if (k > 0) this.queue.unshift(...this.queue.splice(k, 1)); } if (this.queue.length) this.calls(this.queue.shift()); this.trio = ((this.trio || 0) + 1) % 3; this.wait = this.trio ? 0.3 : 0.8; }
        }
        if (this.over() && this.ending == null && this.met) this.ending = T.breath;
        // (she can't watch it any longer: she plugs in two who belong together, the one in somebody's hand first)
        if (this.t - this.last > (!this.met ? T.first : this.t > T.last ? T.soon : T.stuck) && this.idle < T.fein) this.both();
        if (this.idle > (this.feined ? T.again : T.fein) && this.fein() >= 0) { this.feined = true; this.idle = this.open >= 0 ? T.again - 1.0 : 0; }
    }
}
