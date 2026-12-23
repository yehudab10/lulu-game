// features/storefronts/assign.js — WHICH STATE EACH FRONT IS IN, decided as the town builds (town/fronts.js' namer):
// in build order (deterministic — the same for every player and every lap), the FIRST front showing a named shop is that
// shop; every later front with the same name becomes the street's next NEW shop (data.js › SHOPS rows with a `list`), and
// after those the cycle of non-shops (FOR LEASE · COMING SOON · offices · closed for good). Midwood's east end of Avenue M
// is kept as one long front for the bowling alley.
import { ctx } from "../../core/ctx.js";
import { SHOPS, NAMED, SOON, BOWLING, FILL_SIGN, FILL_CYCLE, PETSTORE, ARCADE, DREIDEL, CORP } from "./data.js";

const WEEK0 = Date.UTC(2026, 0, 4);
/** The real week number (COMING SOON's sign changes each one). */
export const weekNo = (d = (ctx.worldDate ? ctx.worldDate() : new Date())) => Math.max(0, Math.floor((d.getTime() - WEEK0) / (7 * 864e5)));
export const soonLines = (d = (ctx.worldDate ? ctx.worldDate() : new Date())) => ["COMING SOON", SOON[weekNo(d) % SOON.length]];

const PLAIN = {
    lease: { bg: "#FFFDE7", fg: ["#B71C1C", "#5D4037"] }, soon: { bg: "#FFF8E1", fg: ["#BF360C", "#5D4037"] },
    office: { bg: "#ECEFF1", fg: ["#263238", "#546E7A"] }, dentist: { bg: "#E3F2FD", fg: ["#0D47A1", "#546E7A"] }, gone: { bg: "#EFEBE9", fg: ["#3E2723", "#6D4C41"] },
};
const townOf = (id, row) => (row.list === "shops" ? "lakewood" : row.list ? "midwood" : null);

// ── a front another feature will CLAIM shows that feature's sign, not the realtor's (features/careers' newsroom, herring
//    shop, seminar room): asked for each FOR LEASE front as the town builds, so the name goes on the town's own sign band
//    (the same atlas + mesh — no draw call of its own) and the front is kept for `tag` (reservedFor(tag); no FOR LEASE card,
//    not leasable to playershops). Unclaimed fronts stay FOR LEASE.
const CLAIM_SIGNS = [];
/** fn({ town, list, x, z, i }, memo) → { tag, lines, style? } | null — memo is the town build's (one per build). */
export function addClaimSign(fn) { if (typeof fn === "function") CLAIM_SIGNS.push(fn); }
/** The same for a front that's CLOSED for good: nobody can lease one, so taking it never takes a player's shop (features/ruckus' gym). */
const GONE_SIGNS = [];
export function addGoneSign(fn) { if (typeof fn === "function") GONE_SIGNS.push(fn); }
function claimSign(f, memo, r, list = CLAIM_SIGNS) {
    for (const fn of list) {
        let c = null;
        try { c = fn(f, memo); } catch (e) { console.error("[storefronts] claim sign", e); }
        if (c && c.tag && c.lines) return { lines: c.lines, state: "use", reserved: c.tag, style: c.style || r.style, small: true, claimSign: true };
    }
    return r;
}

/** The namer: ({ town, list, lines, x, z, i }, memo) → { lines, state, shop?, named?, reserved?, bowling? }. */
export function nameFront(f, memo) {
    let r = pickState(f, memo);
    if (r && r.state === "lease" && !r.reserved && CLAIM_SIGNS.length) r = claimSign(f, memo, r);
    else if (r && r.state === "gone" && !r.reserved && GONE_SIGNS.length) r = claimSign(f, memo, r, GONE_SIGNS);
    // (fronts another feature will take: ci/carcare — the named Coney Island Ave shops + both Minivan Washes; ci/lanes — the
    //  bowling alley's Avenue M run. Their state stays as it is until that feature claims them.)
    // (only the NAMED car-care shops: the row's unnamed copies are ordinary fronts — FOR LEASE for player shops etc.)
    if (r && r.state === "soon" && !r.reserved && !r.bowling) r = opened(f, memo, r);
    if (r && r.reserved === "carcare") r.reserved = "carcare";
    if (r && r.bowling) r.reserved = "lanes";
    return r;
}
/** 🏪 A papered front that has opened since (more-shops.js, ci/polish-home): a street's COMING SOON fronts are its next new shops, one in
 *  four stays papered (and whatever is left when the list runs out).
 *  Decided AFTER the cycle, so every other front keeps the state + the place it always had (the ones features claim). */
function opened(f, memo, r) {
    const list = f.list || "avej", n = memo.soon || (memo.soon = {}), k = n[list] = (n[list] || 0) + 1;
    if (k % 4 === 2) return r;
    const used = memo.used || (memo.used = new Set());
    const id = Object.keys(SHOPS).find(x => SHOPS[x].later && SHOPS[x].list === list && townOf(f.town, SHOPS[x]) === f.town && !used.has(x));
    if (!id) return r;
    used.add(id);
    // (its own colours on a smaller cell: the town's sign sheet is tight)
    return { lines: SHOPS[id].sign, state: "open", shop: id, small: true, style: { bg: "#FFFDF5", fg: [(SHOPS[id].pal || [])[2] || "#37474F", "#5D4037"] } };
}
function pickState(f, memo) {
    const town = f.town, list = f.list || "avej";
    const used = memo.used || (memo.used = new Set());
    const B = BOWLING;
    if (town === B.town && list === B.list && f.x >= B.x0 && f.x <= B.x1 && f.z >= B.z0 && f.z <= B.z1)
        return { lines: ctx.lanes ? B.open : B.sign, state: "soon", bowling: true, style: PLAIN.soon, small: true };
    const name = f.lines && f.lines[0];
    if (name && !used.has(name)) {
        used.add(name);
        if (SHOPS[name]) return { lines: SHOPS[name].sign || f.lines, state: "open", shop: name };
        if (NAMED[name]) {
            // (a row kept for a feature that isn't on yet stays as it is: features/phonestore's Kings Hwy front is "coming soon")
            const N0 = NAMED[name], N = N0.open && N0.reserved && ctx[N0.reserved] && ctx[N0.reserved].on ? Object.assign({}, N0, N0.open) : N0;
            return { lines: N.sign || f.lines, state: N.state, named: name, reserved: N.reserved || null };
        }
    }
    // a copy: this street's next new shop…
    for (const id of Object.keys(SHOPS)) {
        const S = SHOPS[id];
        if (S.list === list && !S.later && townOf(town, S) === town && !used.has(id)) { used.add(id); return { lines: S.sign, state: "open", shop: id }; }
    }
    // …then the cycle of non-shops (one counter per town: neighbouring streets don't line up the same)
    // (one plain style + a smaller sign for all of them, whatever the street: one atlas cell per text — the town's sign
    //  atlas is tight, and these are a handful of shared texts)
    const k = memo.k = (memo.k || 0) + 1;
    const cyc = FILL_CYCLE[town] || FILL_CYCLE.midwood;
    const state = cyc[(k - 1) % cyc.length];
    const signs = FILL_SIGN[town] || FILL_SIGN.midwood;
    // (features/pets/store, ci/petstore: ONE papered COMING SOON front per town is kept for the pet store — the same sign +
    //  paper as every other "soon" front while the pets switch is off; on → no paper, the store dresses the front itself)
    const PS = state === "soon" ? PETSTORE[town] : null;
    if (PS && PS.list === list && Math.hypot(f.x - PS.x, f.z - PS.z) < PS.r && !memo.petstore) {
        memo.petstore = true;
        return { lines: soonLines(), state: ctx.petstore && ctx.petstore.on ? "use" : "soon", reserved: "petstore", style: PLAIN.soon, small: true };
    }
    // (features/arcade, ci/arcade: ONE papered COMING SOON front in Midwood is kept for Dovid & Bubbe's — the same sign + paper
    //  as every other "soon" front while the arcade isn't here; with it → its own sign, no paper, its ✋ walks in)
    const AR = state === "soon" ? ARCADE[town] : null;
    if (AR && AR.list === list && Math.hypot(f.x - AR.x, f.z - AR.z) < AR.r && !memo.arcade) {
        memo.arcade = true;
        return { lines: ctx.arcade ? AR.open : soonLines(), state: ctx.arcade ? "use" : "soon", reserved: "arcade", style: ctx.arcade ? { bg: "#14082B", fg: ["#FF4F9A", "#6FE3FF"] } : PLAIN.soon, small: true };
    }
    // (features/computer, ci/computer: ONE papered front on Kings Hwy is kept for Dreidel, the computer store — the same way)
    const DR = state === "soon" ? DREIDEL[town] : null;
    if (DR && DR.list === list && Math.hypot(f.x - DR.x, f.z - DR.z) < DR.r && !memo.dreidel) {
        memo.dreidel = true; const on = !!(ctx.computer && ctx.computer.on);
        return { lines: on ? DR.open : soonLines(), state: on ? "use" : "soon", reserved: "dreidel", style: on ? { bg: "#2F3670", fg: ["#FFC62B", "#E9EBFA"] } : PLAIN.soon, small: true };
    }
    // (features/corporate, ci/corporate: Midwood's first "offices upstairs" front is Gold Star ABA's door — its own sign with ctx.corp on)
    const CO = state === "office" ? CORP[town] : null;
    if (CO && (memo.corp | 0) < (CO.tower ? 2 : 1)) {
        const k = memo.corp = (memo.corp | 0) + 1, X = k === 1 ? CO : CO.tower;
        const on = !!(ctx.corp && ctx.corp.on);
        return { lines: on ? X.open : signs.office, state: on ? "use" : "office", reserved: k === 1 ? "corporate" : "corporate2", style: on ? X.style : PLAIN.office, small: true };
    }
    return { lines: state === "soon" ? soonLines() : signs[state] || signs.lease, state, style: PLAIN[state] || PLAIN.lease, small: true };
}
