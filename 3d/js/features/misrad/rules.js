// features/misrad/rules.js — 🪟 WINDOW 4, the rules (pure: no page, no clock; Node test `misradrules`).
//
// THE LINE. There are no numbers. Somebody says "me" when she asks who's last, and that is all she gets: she is behind THAT person.
// The room is a list only this file can see; everybody sits wherever there was a chair.
//   order   ids in the real order (the person at the window is not in it) · LULU is "lulu"
//   told    whoever the last one said is "out, moving the car" → when somebody walks in and says "I was here", it's true only for them
// Somebody who goes up out of turn is a CUT; the world gives her a moment to say something. Being wrong about it costs her the room.

export const LULU = "lulu";
export const TUNE = {
    first: [4, 5], again: [2, 3],         // people ahead of her the first time / when a window has sent her back
    serve: [12, 17],                      // s a person stands at the window
    answer: 11,                           // s after "Next!" before somebody else gets up instead of her
    speak: 5.5,                           // s she has to say something when somebody goes up out of turn
    cuts: [2, 3], gap: [13, 21],          // how many try it in one line, and how far apart
    lies: 0.5,                            // of the people who come back "I was here": how likely it's somebody who never was
    trust: 3,                             // what the room thinks of her: 3 a person, 0 nobody backs her
};
export const die = seed => { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
export const between = (r, [a, b]) => a + (b - a) * r();
export const int = (r, [a, b]) => a + Math.floor(r() * (b - a + 1));
export const shuffle = (r, list) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export class Line {
    /** cast: ids of the people in the room (at least n + 2). n: how many are ahead of her. */
    constructor(r, cast, n) {
        this.r = r; const a = shuffle(r, cast);
        this.order = a.slice(0, n); this.rest = a.slice(n);        // (rest: they're after her, or only came to sit where it's warm)
        this.away = n >= 3 && this.rest.length ? this.rest.pop() : null;      // somebody who is really before her, and is out
        this.out = n >= 3 && this.rest.length > 1 ? this.rest.pop() : null;    // …and somebody who is out too, and never was in the line at all
        this.in = false; this.trust = TUNE.trust; this.at = null; this.behind = null; this.calls = 0; this.wrongUps = 0;
        this.awayAt = this.away ? 1 + Math.floor(r() * (n - 1)) : -1;        // (he goes back in after this many have been served)
        this.served = [];
    }
    /** "Who's last?" → { last, away }: the person who says "me", and the one they say is out. */
    ask() { return { last: this.order.filter(x => x !== LULU).slice(-1)[0] || null, away: this.away }; }
    join() { if (this.in) return false; const a = this.ask(); this.behind = a.last; this.in = true; this.order.push(LULU); return a; }
    /** Is it her turn when the window calls? */
    get hers() { return this.order[0] === LULU; }
    ahead() { const i = this.order.indexOf(LULU); return i < 0 ? this.order.length : i; }
    /** "Next!" → who should get up (LULU: she has to), or null when the room is empty. */
    call() { this.calls++; return this.order.length ? this.order[0] : null; }
    /** They're at the window now. */
    serve(id) { const i = this.order.indexOf(id); if (i >= 0) this.order.splice(i, 1); this.at = id; this.served.push(id); return id; }
    /** She didn't get up: the next one did, and she stands behind them ("You were asleep!"). */
    slept() { const i = this.order.indexOf(LULU); if (i < 0) return null; if (this.order.length > i + 1) [this.order[i], this.order[i + 1]] = [this.order[i + 1], this.order[i]]; else if (this.rest.length) this.order.splice(i, 0, this.rest.shift()); return this.order[i]; }
    /** She got up when it wasn't her turn. The first time they laugh; after that she starts over behind everybody. → "laugh" | "back" */
    tooEarly() { this.wrongUps++; if (this.trust > 0) this.trust--; if (this.wrongUps < 2) return "laugh"; this.toBack(); return "back"; }
    toBack(n = 3) { const i = this.order.indexOf(LULU); if (i >= 0) this.order.splice(i, 1); while (this.order.length < n && this.rest.length) this.order.push(this.rest.shift()); this.behind = this.order[this.order.length - 1] || null; this.order.push(LULU); }
    /** Somebody walks up to the window. → { id, kind, fair } | null · kind: "question" (only a question) · "back" (I was here, I went to move the car)
     *  · fair: true = it really is their place, and she'd be wrong to say a word. */
    cut() {
        if (!this.in || this.hers) return null;
        if (this.away && this.served.length >= this.awayAt) { const id = this.away; this.away = null; return { id, kind: "back", fair: true }; }
        if (this.out && this.r() < TUNE.lies) { const id = this.out; this.out = null; return { id, kind: "back", fair: false }; }
        return this.rest.length ? { id: this.rest.shift(), kind: "question", fair: false } : null;
    }
    /** What came of it. spoke: did she say something? → "sent" (he goes and sits) · "shame" (she was wrong) · "through" (nobody stopped him) ·
     *  "fine" (it was his place and she knew it) · "alone" (she was right, and nobody backed her: he goes through) */
    settle(c, spoke) {
        if (c.fair) { this.order.unshift(c.id); if (!spoke) return "fine"; this.trust = Math.max(0, this.trust - 2); return "shame"; }
        if (!spoke) { this.order.unshift(c.id); return "through"; }
        if (this.trust <= 0) { this.order.unshift(c.id); return "alone"; }
        this.trust = Math.min(TUNE.trust, this.trust + 1); this.rest.push(c.id); return "sent";
    }
    /** The window sent her away: she's out of the line, n others are in it, and she has to ask again. `more`: people who came back in with another form. */
    leave(n, more = []) { const i = this.order.indexOf(LULU); if (i >= 0) this.order.splice(i, 1); this.in = false; this.behind = null; this.rest.push(...more); while (this.order.length < n && this.rest.length) this.order.push(this.rest.shift()); }
    /** She takes somebody else's place (they're leaving, or she asked nicely): she stands where they stood. */
    swap(id) { const i = this.order.indexOf(id), j = this.order.indexOf(LULU); if (i < 0 || (j >= 0 && j < i)) return false; if (j >= 0) this.order.splice(j, 1); this.order[i] = LULU; this.in = true; this.behind = i ? this.order[i - 1] : null; return true; }
}

// ── the papers ──
/** What a homemade stamp is worth when somebody looks at it: q 0 … 1 how well it was cut, n how often it has been shown. */
export const LOOK = { base: 0.08, bad: 0.55, wear: 0.05, max: 0.8, geula: 0.35 };
export const caughtP = (q, n = 0, geula = false) => Math.min(LOOK.max, LOOK.base + LOOK.bad * (1 - Math.max(0, Math.min(1, q))) + LOOK.wear * n + (geula ? LOOK.geula : 0));

// ── the errands for other people (she knows the room now): the pay is for how she does it ──
/** (Timed 2026-12-24, test misradtime, at her walking speed, dialogs not counted: 123–155 s with the tea, ~192 s sent round both windows; a person dithers more.)
 *  fee: said out loud before she starts · quick: s it takes a sharp one, slow: s where the fee is down to `late` of it. */
export const ERRAND = { fee: [80, 120], quick: 180, slow: 480, late: 0.4, wrong: 0.12, tip: 0.2, free: 6, per: 420 };
/** What they pay. o: { fee, secs, wrong (answers about them she got wrong), kind (did she speak up / keep it kind: 0 … 1), slope } */
export function payOf(o) {
    const E = ERRAND, k = Math.max(0, Math.min(1, (o.secs - E.quick) / (E.slow - E.quick)));
    const share = Math.max(0.2, 1 - (1 - E.late) * k - E.wrong * (o.wrong || 0)) * (1 + (k === 0 && !o.wrong ? E.tip : 0));
    return Math.max(1, Math.round(o.fee * share * (o.slope == null ? 1 : o.slope)));
}
/** The more she did today, the less the next one offers ("You did nine today? So it's easy. So it's cheaper."): the game's own slope. */
export const slopeOf = (n, keep = 0.8, floor = 0.03) => (n < ERRAND.free ? 1 : Math.max(floor, Math.pow(keep, (n - ERRAND.free + 1) / 2)));

// ── the players (scripts/money-benchmark.mjs + the Node test) ──
/** How somebody plays the office: see (sees through a cut), hush (says something to a person who was right), known (answers about the client right),
 *  busy: s of paperwork, potato: she cuts her own stamp instead of finding Geula. */
export const PLAYERS = {
    careful: { see: 0.92, hush: 0.03, known: 0.97, busy: 75, up: 1 },
    decent: { see: 0.65, hush: 0.15, known: 0.85, busy: 125, up: 0.93 },
    lazy: { see: 0.2, hush: 0.35, known: 0.55, busy: 210, up: 0.75 },
    greedy: { see: 0.5, hush: 0.2, known: 0.8, busy: 45, up: 0.9, potato: 1 },
};
/** One errand from "Who's last?" to the paper in the client's hand. → { secs, wrong, pay } (unsloped) */
export function playErrand(kind, r) {
    const P = PLAYERS[kind], L = new Line(r, ["a", "b", "c", "d", "e", "f", "g", "h", "i"], int(r, TUNE.again)); L.join();
    let t = 12, cuts = int(r, TUNE.cuts), wrong = 0, nextCut = between(r, TUNE.gap);
    for (let guard = 0; guard < 40; guard++) {
        if (L.hers) { if (r() < P.up) { t += 6; break; } L.slept(); t += TUNE.answer; }
        const s = between(r, TUNE.serve) + 4; t += s; nextCut -= s; L.serve(L.call());
        if (cuts > 0 && nextCut <= 0 && !L.hers) { const c = L.cut(); cuts--; nextCut = between(r, TUNE.gap); if (c) L.settle(c, r() < (c.fair ? P.hush : P.see)); }
    }
    t = Math.max(t, P.busy) + 35; for (let i = 0; i < 3; i++) if (r() > P.known) { wrong++; t += 12; }
    const fee = between(r, ERRAND.fee); let pay = payOf({ fee, secs: t, wrong });
    if (P.potato && r() < caughtP(0.6, 0, true)) pay = -Math.round(fee * 0.5);              // (torn up at the window: she pays him for his morning)
    return { secs: t, wrong, pay };
}
/** Hours of it. → { hour: coins a played hour, n, secs } (another client every ERRAND.per s at the earliest) */
export function simErrands(kind, hours, r, runs = 200) {
    let coins = 0, n = 0, secs = 0;
    for (let k = 0; k < runs; k++) { let t = 0, i = 0; while (t < hours * 3600) { const e = playErrand(kind, r); const w = e.secs + 40; coins += e.pay > 0 ? Math.max(1, Math.round(e.pay * slopeOf(i))) : e.pay; i++; n++; secs += w; t += Math.max(ERRAND.per * (kind === "lazy" ? 1.3 : 1), w); } }
    return { hour: Math.round(coins / runs / hours), n: n / runs / hours, secs: secs / n };
}
