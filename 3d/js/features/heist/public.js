// features/heist — 🌐 ROBBERIES IN THE SHARED WORLD (ci/crimefix; the relay's claims: MULTIPLAYER.md › Step 4,
// ctx.mp.claim). Out in EVERYONE (not a 🎉 party — that's heist/party.js) a town robbery is still ONE player's
// business — it starts on her screen, near her — but the others around can see it (the robber + the getaway car ride
// on her update as puppets: ctx.mp.showMine) and the FIRST player to catch him wins. The relay is the referee:
//
//   rob:<town>:<spot>          one robber at a time per place — the player whose robbery it is TAKES it when it's
//                              staged (a refusal = somebody's already robbing it: hers quietly doesn't start), HOLDS it
//                              every ~40 s while it runs (≤ 3 min), drops it at the end. d = { k: "npc" | "job", t: town,
//                              s: spot, id, pot, h: 1 once she's helped (a ram / a tackle) }. Lulu's own 💰 heist takes
//                              the same key for the bank: "Someone's already robbing this one."
//   catch:<town>:<spot>:<id>   the first catcher — ONE take. Whoever gets it was first; everyone else's catch is refused
//                              ("Someone already caught him.").
//
// The pot is one robbery's foil pay (PAY.foil), set when it's staged: her OWN catch pays her as it always did; a
// stranger's catch pays the catcher ⅔ of the pot (all of it if the player whose robbery it was never touched it) and her
// the other ⅓ only if she helped — never more than the pot, never multiplied by whoever stands around. A stranger's
// catches pay in full PUB.catchDay a real day (past that each a little less — ci/limits, data.js › thinOf). Late arrivals read the live claims
// (ctx.mp.claims()) — the chip + the beacon show where it is. Claims off (the relay's flag, offline, a party) → every
// call answers null and the robbery is exactly today's.
import { ctx, on, hook } from "../../core/ctx.js";
import { addCoins } from "../../core/driving.js";
import { store, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { PAY, thinOf } from "./data.js";
import { inParty, inTown, onFoot, luluPos, setChip, setBeacon, fmtM, g, sfx, stat, luluSays, pick, burst, confetti } from "./common.js";

export const PUB = { hold: ctx.TEST ? 8 : 40, max: 180, ttl: 60000, catchDay: 3, bumpR: 3.2, bumpV: 4, rams: 3, near: 220 };

const mp = () => ctx.mp || null;
/** The shared-world rules are on: the relay's claims flag, connected, not in a 🎉 party, in a town. */
export function pubOn() {
    const m = mp();
    return !!(m && m.claimsOn && m.claimsOn() && !inParty() && inTown());
}
const key = (pre, raw) => { const m = mp(); return m && m.memKey ? m.memKey(pre, raw) : null; };
export const robKey = (town, spot) => key("rob", `${town}:${spot}`);
export const catchKey = (town, spot, id) => key("catch", `${town}:${spot}:${id}`);
const myId = () => { const m = mp(); return m ? m.myId : null; };
const isMine = by => by != null && myId() != null && String(by) === String(myId());
/** The live claim on a place held by SOMEONE ELSE (or null). */
export function heldByOther(town, spot) {
    if (!pubOn()) return null;
    const k = robKey(town, spot), m = mp(), c = k && m.claims ? m.claims().get(k) : null;
    return c && c.by != null && !isMine(c.by) && (!c.until || c.until > Date.now() - 2000) ? c : null;
}
/** The ⅔ / ⅓ split of one pot (rounded to 5s; the two parts never add up to more than the pot). */
export function split(pot, helped) {
    pot = Math.max(0, pot | 0);
    if (!helped) return { catcher: pot, owner: 0 };
    const catcher = Math.floor(pot * 2 / 3 / 5) * 5;
    return { catcher, owner: Math.floor((pot - catcher) / 5) * 5 };
}
export const newPot = () => Math.round((PAY.foil[0] + Math.random() * (PAY.foil[1] - PAY.foil[0])) / 5) * 5;

// ── the place: take / hold / drop (the player whose robbery — or 💰 heist — it is) ──────────────────────────
/** Take the place. → Promise<{ ok, by } | null> (null = claims are off: go ahead, today's rules). */
export function takePlace(lease) {
    if (!pubOn() || !lease.k) return Promise.resolve(null);
    lease.t0 = ctx.time; lease.tHold = ctx.time;
    return mp().claim(lease.k, "take", { d: lease.d, ttl: PUB.ttl });
}
/** Every frame while it runs: hold it every PUB.hold s, ≤ PUB.max s in all (then it just lapses). */
export function holdPlace(lease, force = false) {
    if (!lease || !lease.ok || lease.dropped || !mp() || !mp().claimsOn || !mp().claimsOn()) return;
    if (!force && ctx.time - lease.t0 > PUB.max) return;
    if (!force && ctx.time - lease.tHold < PUB.hold) return;
    lease.tHold = ctx.time;
    mp().claim(lease.k, "hold", { d: lease.d, ttl: PUB.ttl });
}
/** How it ended, on the place's claim for everyone there (then the drop): "away" (the robber got away) · "done" (her
 *  own job pulled off) · "busted" (her own job, caught). */
export function endPlace(lease, end) {
    if (!lease || !lease.ok || lease.dropped) return;
    lease.d = Object.assign({}, lease.d, { end });
    holdPlace(lease, true);
}
export function dropPlace(lease) {
    if (!lease || !lease.ok || lease.dropped) return;
    lease.dropped = true;
    if (mp() && mp().claimsOn && mp().claimsOn()) mp().claim(lease.k, "drop");
}

// ── 🌐 a stranger's robbery, seen from HERE: the chip, the beacon, a ram (3 bumps on the getaway car) or a tackle ──
const FD = store("heistPub", { d: "", n: 0 });
function today() { const d = new Date(), k = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; if (FD.d !== k || !(FD.n >= 0)) { FD.d = k; FD.n = 0; } return FD.n; }
export const S = { on: null, bumps: 0, bumpT: 0, asking: false, done: new Set(), spotRm: null, log: [] };
const WHO = ["heist_robber", "heist_getaway"];
/** The nearest live stranger robbery in this town: { k, c, robber, car } (puppets: { x, z } or null) — or null. */
function find() {
    const m = mp(), town = ctx.town && ctx.town.id;
    if (!m || !m.claims || !town) return null;
    const pups = m.encDebug ? m.encDebug() : [];
    const me = luluPos();
    let best = null;
    for (const [k, c] of m.claims()) {
        const d = c && c.d;
        if (!d || d.k !== "npc" || d.t !== town || !k.startsWith("rob:") || isMine(c.by) || S.done.has(`${k}:${d.id}`)) continue;
        if (c.until && c.until < Date.now()) continue;
        // (somebody already caught him — the catch claim is taken: it's over here too, nothing left to chase)
        const ck = catchKey(d.t, d.s, d.id), cc = ck ? m.claims().get(ck) : null;
        if (cc && cc.by != null && !isMine(cc.by)) continue;
        let robber = null, car = null;
        for (const p of pups) if (WHO.includes(p.kind) && p.key.slice(0, p.key.lastIndexOf(":")) === String(c.by)) { if (p.kind === "heist_robber") robber = p; else car = p; }
        const sp = ctx.town.spot && ctx.town.spot(d.s);
        const at = robber || car || sp;
        if (!at) continue;
        const dist = Math.hypot(at.x - me.x, at.z - me.z);
        if (dist > PUB.near && !robber && !car) continue;
        if (!best || dist < best.dist) best = { k, c, d, robber, car, at, dist };
    }
    return best;
}
function caughtBy(cur, how) {
    if (S.asking) return;
    const k = catchKey(cur.d.t, cur.d.s, cur.d.id);
    if (!k) return;
    S.asking = true;
    const tag = `${cur.k}:${cur.d.id}`;
    mp().claim(k, "take", { d: { how: how === "tackle" ? 1 : 0 }, ttl: PUB.ttl }).then(res => {
        S.asking = false;
        if (!res) return;                                         // (claims went off: nothing happened)
        S.done.add(tag);
        S.bumps = 0;
        // (the answer to what she just did: always shown, never dropped as flavour)
        if (!res.ok) { H.toast("🙅 Someone already caught him.", "", { key: "heist:pub", prio: 2 }); S.log.push({ how, ok: false, d: cur.d }); return; }
        // (the claim as it stands NOW — she may have rammed it a moment ago: her ⅓ is part of the same pot)
        const now = mp().claims().get(cur.k), d = now && now.d && now.d.id === cur.d.id ? now.d : cur.d;
        // (ci/limits: no wall — past PUB.catchDay today a stranger's catch pays × thinOf: the reward fund's thin)
        const share = split(d.pot || 0, !!d.h).catcher, paid = share > 0 ? Math.max(1, Math.round(share * thinOf(today(), PUB.catchDay))) : 0;
        if (share > 0) { FD.n++; saveSoon(); } if (paid > 0) addCoins(paid, "heist:foilPub");
        stat("heistFoils", 1);
        sfx.yay();
        const at = cur.robber || cur.car;
        if (at) { burst(at.x, 1.0, at.z, 12, 3, [1, 0.85, 0.3], 0.3, 0.6); if (how === "tackle") confetti(at.x, 1.0, at.z, 20); }
        H.banner(`<b>🦸‍♀️ ROBBERY FOILED!${paid ? ` +${paid} 💰` : ""}</b><small>${how === "tackle" ? "a flying tackle" : "three good rams"} · you got him first${paid ? "" : " · the cops say thanks"}</small>`, 3000, { key: "heist:robbery", prio: 3 });
        setTimeout(() => luluSays(pick(["Not in MY town!", "Gotcha, stripey!", "You're welcome, everybody!"]), true), 900);
        S.log.push({ how, ok: true, paid, d: cur.d });
    });
}
function spot() {
    if (S.spotRm || !ctx.foot || !ctx.foot.addSpot) return;
    S.spotRm = ctx.foot.addSpot({ pos: () => (S.on && S.on.robber && !S.asking ? S.on.robber : null), r: 3.4, first: true,
        label: "🏈 TACKLE HIM!", short: "TACKLE", act: () => { if (S.on && S.on.robber) caughtBy(S.on, "tackle"); } });
}
let acc = 0;
hook("hud", dt => {
    if (ctx.paused || (ctx.state !== "playing" && ctx.state !== "footRun")) return;
    if ((acc += dt) < 0.1 && !S.on && !S.saw) return;
    acc = 0;
    const busy = ctx.heist && ctx.heist.busy && ctx.heist.busy();
    const cur = pubOn() && !busy && !(ctx.law && ctx.law.chasing) ? find() : null;
    if (!cur || (S.on && (S.on.k !== cur.k || S.on.d.id !== cur.d.id))) S.bumps = 0;
    S.on = cur;
    if (!cur) {
        if (S.saw && ctx.time < S.saw.until) { setChip(S.saw.title || "🦸‍♀️ CAUGHT!", S.saw.title ? S.saw.who : `${S.saw.who} got him first`, null, "#FF4081"); setBeacon(null); }
        else if (S.saw) { S.saw = null; setChip(""); }
        return;
    }
    spot();
    // a ram: her car right on the getaway puppet, moving (the puppets don't collide — a close pass at speed counts)
    if (cur.car && !onFoot() && ctx.car && !S.asking) {
        const gap = Math.hypot(cur.car.x - ctx.car.pos.x, cur.car.z - ctx.car.pos.z);
        if (gap < PUB.bumpR && (ctx.car.speed || 0) > PUB.bumpV && ctx.time > S.bumpT) {
            S.bumpT = ctx.time + 0.8;
            S.bumps++;
            sfx.pop();
            burst(cur.car.x, 1.0, cur.car.z, 8, 3, [1, 0.85, 0.3], 0.3, 0.5);
            if (S.bumps >= PUB.rams) caughtBy(cur, "ram");
            else H.toast(`💥 BUMP ${S.bumps}/${PUB.rams}`, "gold", { key: "heist:ram" });
        }
    }
    const tgt = cur.robber || cur.car;
    const what = cur.robber && onFoot() ? "🏈 TACKLE THE ROBBER" : "🦹 A ROBBERY — STOP HIM";
    const sub = cur.robber && onFoot() ? `${g("interact")} tackle · ${fmtM(cur.dist)}` : tgt ? `💥 bump it ${S.bumps}/${PUB.rams} · ${fmtM(cur.dist)}` : `at the ${cur.d.s} · ${fmtM(cur.dist)}`;
    setChip(what, sub, null, "#FF4081");
    setBeacon(tgt ? { x: tgt.x, y: 0, z: tgt.z, lift: cur.robber ? 2.9 : 2.6 } : { x: cur.at.x, y: 0, z: cur.at.z, lift: 4 }, "#FF4081");
});
on("town:leave", () => { S.on = null; S.bumps = 0; S.saw = null; });
// 🌐 someone ELSE caught the robber she's watching (the catch claim, as the relay hands it out): her chip says so for a few
// seconds — the same chip, not a pop-up — and it's off her list (golden rule 11: everyone near sees who foiled it)
// (ci/streetshare, the owner 2026-12-04: "when a player foils (or pulls off) a robbery, the other players there see the
//  ending too" — not only the one who had it on her chip: everyone NEAR it (≤ PUB.near of the robber / the place), with a
//  burst where he's caught; the robbery's own claim carries how else it ended — `end`: "away" (he got away), "done" (her
//  bank job pulled off), "busted" (her bank job caught) — set just before it's dropped. Nothing new is sent.)
const RECENT = new Map();          // rob claim key → { d, by, x, z, seen } — the robberies here lately (gone claims too)
const nameOf = by => { const p = mp() && mp().peerById ? mp().peerById(by) : null; return (p && p.name) || "another driver"; };
function remember() {
    const m = mp(), town = ctx.town && ctx.town.id;
    if (!m || !m.claims || !town) return;
    const pups = m.encDebug ? m.encDebug() : [];
    for (const [k, c] of m.claims()) {
        const d = c && c.d;
        if (!d || !k.startsWith("rob:") || d.t !== town || isMine(c.by)) continue;
        let at = null;
        for (const p of pups) if (WHO.includes(p.kind) && p.key.slice(0, p.key.lastIndexOf(":")) === String(c.by)) { at = p; if (p.kind === "heist_robber") break; }
        const sp = !at && ctx.town.spot ? ctx.town.spot(d.s) : null, w = at || sp, prev = RECENT.get(k);
        RECENT.set(k, { d, by: c.by, x: w ? w.x : prev && prev.x, z: w ? w.z : prev && prev.z, seen: Date.now() });
    }
    for (const [k, r] of RECENT) if (Date.now() - r.seen > 90000) RECENT.delete(k);
}
const nearHer = r => { if (!r || r.x == null) return false; const me = luluPos(); return Math.hypot(r.x - me.x, r.z - me.z) <= PUB.near; };
/** Show the ending on her chip (the same chip, never a pop-up) for a few seconds. */
function sawEnd(r, kind, who) {
    const job = r.d.k === "job";
    const t = kind === "caught" ? (job ? ["🚔 BUSTED!", `${who} got caught robbing the bank`] : ["🦸‍♀️ CAUGHT!", `${who} got him first`])
        : kind === "done" ? ["💰 GOT AWAY WITH IT", `${who} pulled off a bank job`] : ["🚓 HE GOT AWAY", "the cops have it from here"];
    S.saw = { title: t[0], who: t[1], until: ctx.time + 3 };
    if (kind === "caught" && r.x != null) { burst(r.x, 1.0, r.z, 12, 3, [1, 0.85, 0.3], 0.3, 0.6); confetti(r.x, 1.0, r.z, 14); }
    S.log.push({ how: "seen", end: kind, ok: false, by: String(r.by), d: r.d });
}
hook("hud", () => { if (pubOn() && ctx.town && ctx.town.active && (ctx.state === "playing" || ctx.state === "footRun")) remember(); });
on("mp:claim", e => {
    if (!e || e.mine || e.by == null || !e.k) return;
    remember();
    if (e.k.startsWith("catch:")) {
        // (the one on her chip counts even if it never made the list — a puppet out of sight, a claim she only just met)
        if (S.on && !RECENT.has(S.on.k)) RECENT.set(S.on.k, { d: S.on.d, by: S.on.c ? S.on.c.by : null, x: S.on.at ? S.on.at.x : null, z: S.on.at ? S.on.at.z : null, seen: Date.now() });
        for (const [k, r] of RECENT) {
            if (r.d.k !== "npc" || e.k !== catchKey(r.d.t, r.d.s, r.d.id) || S.done.has(`${k}:${r.d.id}`)) continue;
            if (S.asking && S.on && S.on.k === k) return;             // (her own catch is in flight: caughtBy answers)
            const had = S.on && S.on.k === k;
            S.done.add(`${k}:${r.d.id}`);
            if (had) { S.on = null; S.bumps = 0; }
            if (had || nearHer(r)) sawEnd(r, "caught", nameOf(e.by));
            return;
        }
        return;
    }
    if (e.k.startsWith("rob:") && e.d && e.d.end) {
        const r = RECENT.get(e.k) || { d: e.d, by: e.by, x: null, z: null };
        r.d = e.d;
        const tag = `${e.k}:${e.d.id}:${e.d.end}`;
        if (S.done.has(tag)) return;
        S.done.add(tag);
        // (a bank job: the whole town hears; a street robbery: whoever's near it)
        if ((S.on && S.on.k === e.k) || nearHer(r) || (e.d.k === "job" && ctx.town && e.d.t === ctx.town.id)) {
            if (S.on && S.on.k === e.k) { S.on = null; S.bumps = 0; }
            sawEnd(r, e.d.end === "busted" ? "caught" : e.d.end === "done" ? "done" : "away", nameOf(e.by));
        }
    }
});
export const pubDebug = { PUB, S, FD, RECENT, remember, endPlace, split, find: () => find(), pubOn, robKey, catchKey, heldByOther, caught: how => S.on && caughtBy(S.on, how) };
