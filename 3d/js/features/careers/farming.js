// features/careers/farming.js — THE FARMER's rules (plan §6.10). PURE: no ctx, no three — Node imports it
// (scripts/tests3d/careersrules.js runs the loop proof on it). The live part is farmwork.js.
//
// Her farm lives in f.careers.farm: { until (ms: the lease is paid to here), beds: [null | { c: crop id, d: the day she
// planted, w: [days she watered] }] × 12, crates: { crop: units }, sold: { d: day, by: { crop: units } }, sp: day (the last
// day a harvest gave service points) }. Days are LOCAL day numbers (dayNo). A bed grows one step a real day that is not
// Shabbos / Yom Tov (`rest(day)`): nothing dies, nothing is lost for staying away; a day she didn't water costs quality.
// Coins: seeds and the lease are sinks; the stand pays through the engine's career cap (CAREER_DAY, all careers together).
import FARMER from "./roles/farmer.js";

const DAY = 86400000;
export const CROPS = FARMER.crops;
export const CROP_IDS = Object.keys(CROPS);
export const BEDS = 12;
/** A local day number for a time (ms). */
export const dayNo = ms => { const d = new Date(ms); return Math.floor((ms - d.getTimezoneOffset() * 60000) / DAY); };
export const monthOf = ms => new Date(ms).getMonth() + 1;
/** A plain weekday rest (Saturday) for a day number — the live part passes the real calendar's when it has one. */
export const saturday = day => ((day % 7) + 7) % 7 === 2;        // (day 0 = Thursday 1970-01-01)

export function blank() { return { until: 0, beds: Array(BEDS).fill(null), crates: {}, sold: { d: -1, by: {} }, sp: -1, crow: { d: -1, done: [] } }; }

// ── 🐦‍⬛ CROWS (plan §6.10): on a real day some of her growing beds get a visit — only while she's at the farm do they land;
//    she walks up and they scatter (nothing lost), or she lets them be and they take a little (one unit off that bed's
//    harvest, at most CROWS.maxPeck a planting; never the whole bed, never a dead crop). Seeded by day + bed: the same
//    visit on a reload. The farm's scarecrow is why it's only some beds, some days. ──
export const CROWS = { chance: 0.34, maxPeck: 2, peckAfter: 40, scare: 2.4 };
const crowH = (a, b) => { let h = (a * 374761393 + b * 668265263) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** The crow's day record (reset on a new day). */
export function crowDay(F, day) { if (!F.crow || F.crow.d !== day) F.crow = { d: day, done: [] }; return F.crow; }
/** Beds (of her first n) the crows want today and haven't been settled: growing (planted, not ripe), not a rest day. */
export function crowBeds(F, day, n, rest = saturday) {
    if (rest(day)) return [];
    const done = crowDay(F, day).done, out = [];
    for (let i = 0; i < n; i++) {
        const b = F.beds[i];
        if (!b || done.includes(i) || (b.k | 0) >= CROWS.maxPeck) continue;
        const st = bedAt(b, day, rest);
        if (st.ripe || st.stage < 1) continue;
        if (crowH(day, i + 1) < CROWS.chance) out.push(i);
    }
    return out;
}
/** She scared them off bed i (true) or they had their peck (false). → the bed's pecks now */
export function crowsGo(F, i, day, scared) {
    const c = crowDay(F, day);
    if (!c.done.includes(i)) c.done.push(i);
    const b = F.beds[i];
    if (b && !scared) b.k = Math.min(CROWS.maxPeck, (b.k | 0) + 1);
    return b ? b.k | 0 : 0;
}
/** A save from disk, made safe (a broken key = an empty farm; her role is the engine's). */
export function cleanFarm(raw) {
    const F = blank();
    if (!raw || typeof raw !== "object") return F;
    const num = (x, d = 0) => (typeof x === "number" && isFinite(x) ? x : d);
    F.until = Math.max(0, num(raw.until));
    if (Array.isArray(raw.beds)) for (let i = 0; i < BEDS; i++) {
        const b = raw.beds[i];
        if (b && typeof b === "object" && CROPS[b.c]) { F.beds[i] = { c: b.c, d: num(b.d) | 0, w: Array.isArray(b.w) ? [...new Set(b.w.filter(x => typeof x === "number" && isFinite(x)).map(x => x | 0))].slice(-12) : [] }; const k = Math.max(0, Math.min(CROWS.maxPeck, num(b.k) | 0)); if (k) F.beds[i].k = k; }
    }
    if (raw.crates && typeof raw.crates === "object") for (const c of CROP_IDS) { const n = Math.max(0, Math.min(FARMER.crateMax, num(raw.crates[c]) | 0)); if (n) F.crates[c] = n; }
    if (raw.sold && typeof raw.sold === "object") { F.sold.d = num(raw.sold.d, -1) | 0; if (raw.sold.by && typeof raw.sold.by === "object") for (const c of CROP_IDS) { const n = Math.max(0, num(raw.sold.by[c]) | 0); if (n) F.sold.by[c] = n; } }
    F.sp = num(raw.sp, -1) | 0;
    if (raw.crow && typeof raw.crow === "object") { F.crow.d = num(raw.crow.d, -1) | 0; if (Array.isArray(raw.crow.done)) F.crow.done = raw.crow.done.filter(x => typeof x === "number" && x >= 0 && x < BEDS).map(x => x | 0).slice(0, BEDS); }
    return F;
}

// ── the lease + her beds ──
export const bedsFor = rank => FARMER.plots[Math.max(1, Math.min(5, rank | 0)) - 1];
export const leased = (F, now) => F.until > now;
export const leaseDaysLeft = (F, now) => Math.max(0, Math.ceil((F.until - now) / DAY));
/** Pay the week (the caller took the coins): the paid time adds on to what is left. */
export function payLease(F, now) { F.until = Math.max(F.until, now) + FARMER.lease.days * DAY; return F.until; }

// ── a bed ──
export const inSeason = (crop, month) => { const C = CROPS[crop]; return !!C && (!C.months || C.months.includes(month)); };
/** Growing days behind a bed on `day`: the days after planting that weren't rest days. */
export function grown(bed, day, rest = saturday) {
    let n = 0;
    for (let d = bed.d + 1; d <= day && n < 40; d++) if (!rest(d)) n++;
    return n;
}
/**
 * Where a bed stands on `day` → { crop, days (grown), need, left, stage 0 seeds · 1 sprouts · 2 grown · 3 ripe, ripe,
 * wet (watered today), thirsty (growing, a work day, not watered yet), q "well" | "okay" | "dry" (so far) }.
 * She waters it in when she plants (day d), then once on every growing day before it's ripe.
 */
export function bedAt(bed, day, rest = saturday) {
    // (planted on a day that hasn't come: the phone's clock was put back. The bed grows from today — it stood still, and taken, until that day)
    if (bed.d > day) { const k = bed.d - day; bed.d = day; bed.w = bed.w.map(w => w - k); }
    const C = CROPS[bed.c], days = grown(bed, day, rest), ripe = days >= C.days;
    // the days it wanted water: the planting day + each growing day before the last
    let want = 0, got = 0, n = 0;
    for (let d = bed.d; d <= day && n < C.days; d++) {
        if (d > bed.d && rest(d)) continue;
        if (d > bed.d) n++;
        if (n >= C.days) break;
        want++; if (bed.w.includes(d)) got++;
    }
    const wet = bed.w.includes(day), today = !ripe && !rest(day);
    const frac = days / C.days;
    return { crop: bed.c, days, need: C.days, left: Math.max(0, C.days - days), stage: ripe ? 3 : frac >= 0.5 ? 2 : frac > 0 ? 1 : 0, ripe,
        wet, thirsty: today && !wet, q: want === 0 || got >= want ? "well" : got * 2 >= want ? "okay" : "dry" };
}
export const Q_YIELD = { well: 1, okay: 0.75, dry: 0.5 };
export const unitsOf = (crop, q) => Math.max(1, Math.round(CROPS[crop].units * (Q_YIELD[q] || 0.5)));

/** May she plant `crop` in bed i? → "" | "lease" | "bed" (not hers) | "busy" | "season" | "rest" | "crop" */
export function canPlant(F, i, crop, now, rank, rest = saturday) {
    if (!CROPS[crop]) return "crop";
    if (!leased(F, now)) return "lease";
    if (i < 0 || i >= bedsFor(rank)) return "bed";
    if (F.beds[i]) return "busy";
    if (!inSeason(crop, monthOf(now))) return "season";
    if (rest(dayNo(now))) return "rest";
    return "";
}
/** Plant (the caller took the seed's coins): watered in at once. */
export function plant(F, i, crop, now) { const d = dayNo(now); F.beds[i] = { c: crop, d, w: [d] }; return F.beds[i]; }
/** Water bed i today. → true when it needed it. */
export function water(F, i, now, rest = saturday) {
    const b = F.beds[i], d = dayNo(now);
    if (!b || rest(d)) return false;
    const st = bedAt(b, d, rest);
    if (!st.thirsty) return false;
    b.w.push(d); if (b.w.length > 12) b.w.shift();
    return true;
}
export const crateCount = F => CROP_IDS.reduce((s, c) => s + (F.crates[c] | 0), 0);
/** Pick bed i (ripe, her lease paid, room in the crates). → { crop, units, q } | { why: "lease" | "bed" | "empty" | "green" | "full" | "rest" } */
export function harvest(F, i, now, rank, rest = saturday) {
    const d = dayNo(now), b = F.beds[i];
    if (!leased(F, now)) return { why: "lease" };
    if (i < 0 || i >= bedsFor(rank)) return { why: "bed" };
    if (!b) return { why: "empty" };
    if (rest(d)) return { why: "rest" };
    const st = bedAt(b, d, rest);
    if (!st.ripe) return { why: "green" };
    const units = Math.max(1, unitsOf(b.c, st.q) - (b.k | 0));        // (what the crows got: never the whole bed)
    if (crateCount(F) + units > FARMER.crateMax) return { why: "full" };
    F.crates[b.c] = (F.crates[b.c] | 0) + units;
    F.beds[i] = null;
    return { crop: b.c, units, q: st.q };
}
/** Service points for a harvest: only the first of a real day counts (plan §4.3's pace: a long arc, never a grind). */
export function harvestSp(F, q, now, SP = { well: 3, okay: 2, off: 1 }) {
    const d = dayNo(now);
    if (F.sp === d) return 0;
    F.sp = d;
    return q === "well" ? SP.well : q === "okay" ? SP.okay : SP.off;
}

// ── the market ──
const h01 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return ((h >>> 0) % 100000) / 100000; };
/** The day's price of a unit — the same for everyone on `dateKey` (a world date) — before her own dip. */
export function marketPrice(crop, dateKey) {
    const C = CROPS[crop];
    return Math.max(1, Math.round(C.price * (1 - FARMER.swing + 2 * FARMER.swing * h01(`${dateKey}|${crop}`))));
}
/** …and after `soldToday` units of it she already sold today. */
export function priceNow(crop, dateKey, soldToday = 0) {
    const k = Math.max(FARMER.dipFloor, 1 - FARMER.dip * Math.floor(Math.max(0, soldToday) / FARMER.dipEvery));
    return Math.max(1, Math.round(marketPrice(crop, dateKey) * k));
}
const soldBy = (F, day) => { if (F.sold.d !== day) F.sold = { d: day, by: {} }; return F.sold.by; };
/** What the stand would pay for her crates now: [{ crop, units, coins }] + total (her dip counted unit by unit). */
export function quote(F, now, dateKey) {
    const by = Object.assign({}, F.sold.d === dayNo(now) ? F.sold.by : {});
    const rows = []; let total = 0;
    for (const c of CROP_IDS) {
        const n = F.crates[c] | 0; if (!n) continue;
        let coins = 0, s = by[c] | 0;
        for (let k = 0; k < n; k++) coins += priceNow(c, dateKey, s + k);
        rows.push({ crop: c, units: n, coins }); total += coins;
    }
    return { rows, total };
}
/**
 * Sell the crates, never past `room` coins (what the career cap has left today): whole units, in crop order. The caller
 * pays `coins` through the engine. → { coins, units, by: { crop: n }, left (units still in the crates) }
 */
export function sell(F, now, dateKey, room, mult = 1) {
    const day = dayNo(now), by = soldBy(F, day), out = { coins: 0, units: 0, by: {}, left: 0 };
    let cap = Math.max(0, room | 0);
    for (const c of CROP_IDS) {
        let n = F.crates[c] | 0;
        while (n > 0) {
            const p = Math.max(1, Math.round(priceNow(c, dateKey, by[c] | 0) * mult));
            if (p > cap) break;
            cap -= p; out.coins += p; out.units++; out.by[c] = (out.by[c] | 0) + 1; by[c] = (by[c] | 0) + 1; n--;
        }
        if (n) F.crates[c] = n; else delete F.crates[c];
        out.left += n;
    }
    return out;
}

// ── what other players get (a field of one small event): 12 beds × 2 characters, hers first ──
/** "a3b1--…": crop letter (a–f, - = empty / not hers) + stage (0–3, +4 = wet). */
export function toWire(F, rank, now, rest = saturday) {
    const d = dayNo(now), n = leased(F, now) ? bedsFor(rank) : 0;
    let s = "";
    for (let i = 0; i < BEDS; i++) {
        const b = i < n ? F.beds[i] : null;
        if (!b) { s += "--"; continue; }
        const st = bedAt(b, d, rest);
        s += String.fromCharCode(97 + CROP_IDS.indexOf(b.c)) + (st.stage + (st.wet ? 4 : 0));
    }
    return s.replace(/(--)+$/, "");
}
export function fromWire(w) {
    const out = [];
    if (typeof w !== "string" || w.length > BEDS * 2 || w.length % 2) return out;
    for (let i = 0; i < w.length; i += 2) {
        const c = CROP_IDS[w.charCodeAt(i) - 97], v = w.charCodeAt(i + 1) - 48;
        out.push(c && v >= 0 && v <= 7 ? { crop: c, stage: v & 3, wet: v >= 4 } : null);
    }
    return out;
}
