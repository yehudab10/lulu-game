// features/careers/dawatch.js — 🌍 A FRIEND WATCHES HER CASE (golden rule 11; the lawyer, plan §6.2 — either side).
// Her hearing (lawshift.js: the defence, or her side "da") is a set scene, not a room, so it shares its cast in its own snapshot extra
// (d.x.da = { z: her town, s: her side, c: the case, r: rows } — the rows of together/rooms.js › shareCast: ids + poses, never
// lines). A friend in her party in that town's courthouse lobby gets "👀 Watch the People's case (<her name>)" (the DA)
// or "👀 Watch the case (<her name>)" (the defence) at the 2B doors: the friend's own copy of Courtroom 2B, the friend
// in the gallery, and in it — her at her table in her blazer (her arm goes up when she objects), the other lawyer and
// the defendant, the witness on the stand, the judge's gavel coming down when hers does. Nothing of it is the friend's: no shift, no picks, no pay.
// When her hearing ends (or the friend skips) back to the lobby. (Night Court's own watch is nightwatch.js.)
import { ctx, on } from "../../core/ctx.js";
import { models } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { current } from "../interiors/engine.js";
import { personKey } from "../party/remote.js";
import LAWYER from "./roles/lawyer.js";
import { pause, prosHome } from "./lawshift.js";
import { SWITCH } from "./data.js";

const CASE_ID = "careers_dawatch";
const MODEL = { woman: "npcWoman", man: "npcMan", kid: "npcKid" };
export const DW = { uid: "", name: "", stats: { watched: 0, seen: 0 }, rows: null };
const town = () => (ctx.town && ctx.town.active ? ctx.town.id || "" : "");
const ok = r => Array.isArray(r) && typeof r[0] === "string" && r[0].length <= 12 && [1, 2, 3, 4, 5].every(k => Number.isFinite(r[k]));
const caseOf = (id, side) => (side === "da" ? LAWYER.sides.da.cases : LAWYER.calls).find(c => c.id === id) || null;
/** A friend in her party arguing a case in 2B in this town now (either side) → { uid, p, c, side, rows } | null. */
export function prosecuting(only) {
    if (!(ctx.party && ctx.party.active && ctx.party.members)) return null;
    for (const uid of ctx.party.members()) {
        if (uid === ctx.party.uid || (only && uid !== only)) continue;
        const p = ctx.party.peer(uid), x = p && p.x && p.x.da;
        if (!x || !ctx.party.fresh(p, 8000) || x.z !== town() || !Array.isArray(x.r) || !caseOf(x.c, x.s) || (x.s === "da" && !SWITCH.da)) continue;
        const rows = x.r.filter(ok).slice(0, 8);
        if (rows.length) return { uid, p, c: caseOf(x.c, x.s), side: x.s === "da" ? "da" : "def", rows };
    }
    return null;
}
const nameOf = uid => { try { return ctx.party.displayName(uid); } catch (e) { return "your friend"; } };

/** Who a row is, in the friend's copy: her (her own hair + outfit), the defendant or the witness (the case's looks). */
function spawn(who, p, c) {
    if (who === "lulu") {
        const outfit = p && p.x && typeof p.x.ot === "string" && ctx.clothes ? ctx.clothes.decode(p.x.ot.slice(0, 160)) : false;
        return spawnPerson(personKey(p && p.hs), { colors: p && p.hc ? { Hair: p.hc } : null, outfit });
    }
    const side = who === "d" ? c.stage : who === "w" ? c.witness : null;
    if (!side) return null;
    const key = MODEL[side.cast] || "npcMan";
    return spawnPerson(models[key] ? key : "npcMan", { colors: side.colors || null });
}

function watchDef() {
    const Q = new Map();        // who → { p }
    let C = null, end = false, gv = false, caseId = "";
    const step = async () => {
        try { while (!end && ctx.state === "placesHearing") { await pause(0.25); if (!prosecuting(DW.uid)) end = true; } } catch (e) { /* the scene is gone */ }
    };
    const clear = () => { for (const q of Q.values()) { try { q.p.obj.removeFromParent(); } catch (e) { /* */ } } Q.clear(); };
    return {
        id: CASE_ID, town: null, title: "COURTROOM 2B", priority: 0, oneADay: false, solo: false,
        cast: { lulu: { name: "LULU", emoji: "👀", color: "#E91E63", seat: "gallery" } },
        label: "👀 Watch the case", models: ["npcWoman", "npcMan", "npcKid"],
        available: () => !!prosecuting(DW.uid),
        hearings: [{ title: "a hearing (watching)", steps: [{ do: step }] }],
        own: ["judge"],
        setup(H) { C = H.C; end = false; gv = false; caseId = ""; Q.clear(); DW.stats.watched++; },
        tick(H, dt) {
            const s = prosecuting(DW.uid), rows = s ? s.rows : [], seen = new Set();
            DW.rows = rows;
            if (s && s.c.id !== caseId) { clear(); caseId = s.c.id; }
            try { if (C.judge && C.judge.update) C.judge.update(dt, {}); } catch (e) { /* */ }
            for (const r of rows) {
                const who = r[0], b = r[5] | 0;
                if (who === "judge") { if (b & 64 && !gv) H.gavelT = 0.45; gv = !!(b & 64); continue; }
                if (who === "counsel") {
                    // (the courtroom's own suited prosecutor, standing in as Mr. Lefkowitz at the defence table)
                    const o = C.prosecutor && C.prosecutor.obj;
                    if (o) { o.position.set(r[1] / 10, r[3] / 10, r[2] / 10); o.rotation.y = r[4] / 10; }
                    continue;
                }
                seen.add(who);
                let q = Q.get(who);
                if (!q) {
                    const p = spawn(who, s.p, s.c);
                    if (!p) continue;
                    p.obj.position.set(r[1] / 10, r[3] / 10, r[2] / 10); p.obj.rotation.y = r[4] / 10;
                    p.obj.traverse(o => { if (o.isMesh) o.castShadow = true; });
                    if (p.every) p.every = () => 1;
                    H.C.set.add(p.obj); H.extra.push(p.obj);
                    q = { p }; Q.set(who, q); DW.stats.seen++;
                }
                const o = q.p.obj, k = Math.min(1, dt * 9);
                o.position.x += (r[1] / 10 - o.position.x) * k; o.position.z += (r[2] / 10 - o.position.z) * k; o.position.y += (r[3] / 10 - o.position.y) * k;
                const want = r[4] / 10, d = Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)); o.rotation.y += d * Math.min(1, dt * 9);
                try { q.p.update(dt, who === "lulu" ? { sit: false, wave: !!(b & 32) } : { sit: who === "w" ? false : undefined, cheer: !!(b & 4), facepalm: !!(b & 128) }); } catch (e) { /* */ }
            }
            for (const [who, q] of Q) if (!seen.has(who)) { try { q.p.obj.removeFromParent(); } catch (e) { /* */ } Q.delete(who); }
        },
        // (the friend's picture is the courtroom's own wide view from the gallery: both tables, the stand, the bench)
        done() { end = true; clear(); prosHome(C); },
    };
}

/** ✋ the 2B doors in the courthouse lobby: while a friend argues a case in this town, "👀 Watch … (her name)". */
on("interior:enter", e => {
    if (!e || e.id !== "courthouse" || !(ctx.careers && ctx.careers.stage && ctx.careers.stage("lawyer"))) return;
    const rt = current(), h = rt && rt.hots && rt.hots.find(x => x.id === "doors2b");
    if (!h || h._dawatch) return;
    h._dawatch = true;
    const label0 = h.label, action0 = h.action;
    h.label = () => { const s = prosecuting(); return s ? `👀 Watch ${s.side === "da" ? "the People's case" : "the case"} (${nameOf(s.uid)})` : typeof label0 === "function" ? label0() : label0; };
    h.action = async rt2 => {
        const s = prosecuting();
        if (!s) return action0(rt2);
        const Cc = ctx.civic && ctx.civic.courts;
        if (!Cc || !Cc.addCase) return action0(rt2);
        DW.uid = s.uid; DW.name = nameOf(s.uid);
        const def = Cc.addCase(watchDef());
        try { const p = Cc.progress(def); p.n = 0; p.day = ""; } catch (e) { /* */ }
        try { const M = await import("../places/courts.js"); if (await M.sitIn(def, () => !!(ctx.civic && ctx.civic.enter && ctx.civic.enter("court")))) return; } catch (err) { console.error("[careers] DA watch", err); }
        return action0(rt2);
    };
});

export const daWatchDebug = { DW, prosecuting, watchDef };
