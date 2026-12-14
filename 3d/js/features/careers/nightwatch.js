// features/careers/nightwatch.js — 🌍 A FRIEND WATCHES NIGHT COURT (golden rule 11). Her sitting (nightcourt.js) is a set
// scene, not a room, so it shares its cast in its own snapshot extra (d.x.nc = { z: her town, r: rows }, the rows of
// together/rooms.js › shareCast: ids + poses, never lines). A friend in her party in that town's courthouse lobby gets
// "👀 Watch Night Court (<her name>)" at the 2B doors: the friend's own copy of the courtroom dressed for the night, the
// friend in the gallery, and in it — her on the bench in her robe with the gavel (it comes down when hers does), the
// bailiff asleep or awake, the two sides of the claim walking in, up to the bench, cheering or a face in a hand, out.
// Nothing of it is the friend's: no shift, no picks, no pay. When her sitting ends (or the friend skips) back to the lobby.
import { ctx, on } from "../../core/ctx.js";
import { models } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { current } from "../interiors/engine.js";
import { personKey } from "../party/remote.js";
import JUDGE from "./roles/judge.js";
import { NIGHT, NC } from "./nightcourt.js";
import { pause } from "./lawshift.js";

const CASE_ID = "careers_nightwatch";
export const NW = { uid: "", name: "", stats: { watched: 0, seen: 0 }, rows: null };
const town = () => (ctx.town && ctx.town.active ? ctx.town.id || "" : "");
const ok = r => Array.isArray(r) && typeof r[0] === "string" && r[0].length <= 24 && [1, 2, 3, 4, 5].every(k => Number.isFinite(r[k]));
/** A friend in her party sitting Night Court in this town now → { uid, p, rows } | null. */
export function sitting(only) {
    if (!(ctx.party && ctx.party.active && ctx.party.members)) return null;
    for (const uid of ctx.party.members()) {
        if (uid === ctx.party.uid || (only && uid !== only)) continue;
        const p = ctx.party.peer(uid), nc = p && p.x && p.x.nc;
        if (!nc || !ctx.party.fresh(p, 8000) || nc.z !== town() || !Array.isArray(nc.r)) continue;
        const rows = nc.r.filter(ok).slice(0, 8);
        if (rows.length) return { uid, p, rows };
    }
    return null;
}
const nameOf = uid => { try { return ctx.party.displayName(uid); } catch (e) { return "your friend"; } };

/** Who a row is, in the friend's copy: her (in her own hair + outfit), or a claim's side (the claim's own looks). */
function spawn(who, p) {
    if (who === "lulu") {
        const outfit = p && p.x && typeof p.x.ot === "string" && ctx.clothes ? ctx.clothes.decode(p.x.ot.slice(0, 160)) : false;
        return spawnPerson(personKey(p && p.hs), { colors: p && p.hc ? { Hair: p.hc } : null, outfit });
    }
    const m = /^([pd]):(\w{1,16})$/.exec(who);
    const call = m && JUDGE.calls.find(c => c.id === m[2]);
    if (!call) return null;
    const side = call[m[1]], key = NIGHT.MODEL[side.cast] || "npcMan";
    return spawnPerson(models[key] ? key : "npcMan", { colors: side.colors || null });
}

function watchDef() {
    const Q = new Map();        // who → { p (a person), gv (her gavel), A (her arm now) }
    let C = null, end = false, view = "room";
    const step = async (H, api) => {
        try {
            while (!end && ctx.state === "placesHearing") {
                await pause(0.25);
                if (!sitting(NW.uid)) end = true;
            }
        } catch (e) { /* the scene is gone */ }
    };
    return {
        id: CASE_ID, town: null, title: "NIGHT COURT", priority: 0, oneADay: false, solo: false,
        cast: { lulu: { name: "LULU", emoji: "👀", color: "#E91E63", seat: "gallery" } },
        label: "👀 Watch Night Court", models: ["npcWoman", "npcMan", "npcKid"],
        available: () => !!sitting(NW.uid),
        hearings: [{ title: "the evening docket (watching)", steps: [{ do: step }] }],
        own: ["judge", "bailiff"],
        setup(H, api) {
            C = H.C; end = false; Q.clear(); NW.stats.watched++;
            NIGHT.undress(); NC.night = NIGHT.dress(H);
            let eyes = null; try { eyes = NIGHT.lids(C.bailiff); } catch (e) { /* */ }
            Q.eyes = eyes;
            const put = NC.night;
            NC.night = () => { for (const q of Q.values()) { try { q.p.obj.removeFromParent(); } catch (e) { /* */ } } Q.clear(); if (eyes && eyes.parent) eyes.parent.remove(eyes); if (put) put(); };
        },
        tick(H, dt, api) {
            const s = sitting(NW.uid), rows = s ? s.rows : [], seen = new Set();
            NW.rows = rows;
            for (const r of rows) {
                const who = r[0], b = r[5] | 0;
                if (who === "bailiff") {
                    const bl = C.bailiff;
                    if (bl && bl.update) {
                        bl.update(dt, {});
                        const nod = NC.wnod = (NC.wnod || 0) + (((b & 16) ? 1 : 0) - (NC.wnod || 0)) * Math.min(1, dt * ((b & 16) ? 1.6 : 9));
                        try { const bd = bl.limbs && bl.limbs.Body; if (bd && nod > 0.01) { bd.rotation.x += (0.2 + Math.sin(H.t * 1.3) * 0.035) * nod; bd.rotation.z += Math.sin(H.t * 0.9) * 0.05 * nod; } if (Q.eyes) Q.eyes.visible = nod > 0.5; } catch (e) { /* */ }
                        NIGHT.tickZ(H, dt, nod > 0.5);
                    }
                    continue;
                }
                seen.add(who);
                let q = Q.get(who);
                if (!q) {
                    const p = spawn(who, s.p);
                    if (!p) continue;
                    p.obj.position.set(r[1] / 10, r[3] / 10, r[2] / 10); p.obj.rotation.y = r[4] / 10;
                    p.obj.traverse(o => { if (o.isMesh) o.castShadow = true; });
                    if (p.every) p.every = () => 1;
                    api.add(p);
                    q = { p, A: NIGHT.ARM.rest.slice(), gv: null };
                    if (who === "lulu") { try { q.gv = NIGHT.gavelFor(); (p.limbs && p.limbs.Arm_L ? p.limbs.Arm_L : p.obj).add(q.gv); q.gv.position.set(0, -0.5, 0.05); } catch (e) { q.gv = null; } }
                    Q.set(who, q); NW.stats.seen++;
                }
                const o = q.p.obj, k = Math.min(1, dt * 9), px = o.position.x, pz = o.position.z;
                o.position.x += (r[1] / 10 - px) * k; o.position.z += (r[2] / 10 - pz) * k; o.position.y += (r[3] / 10 - o.position.y) * k;
                const want = r[4] / 10, d = Math.atan2(Math.sin(want - o.rotation.y), Math.cos(want - o.rotation.y)); o.rotation.y += d * Math.min(1, dt * 9);
                const sp = dt > 0 ? Math.hypot(o.position.x - px, o.position.z - pz) / dt : 0;
                if (who === "lulu") {
                    q.p.update(dt, { sit: false });
                    const T = b & 64 ? NIGHT.ARM.down : b & 32 ? NIGHT.ARM.up : NIGHT.ARM.rest;
                    q.A = NIGHT.mix(q.A, T, Math.min(1, dt * (b & 64 ? 22 : 9)));
                    try { const B = q.p.bones; if (B && B.UpperArmL) { NIGHT.poseBone(B.UpperArmL, q.A[0], q.A[2]); NIGHT.poseBone(B.ForeArmL, q.A[1]); NIGHT.poseBone(B.UpperArmR, -0.5, -0.05); NIGHT.poseBone(B.ForeArmR, -1.3); if (q.p.snap) q.p.snap(); } if (q.gv) q.gv.rotation.set(q.A[3], 0, q.A[4]); } catch (e) { /* */ }
                } else q.p.update(dt, { walk: (b & 8) || sp > 0.4 ? Math.max(1.2, Math.min(2.6, sp || 2.3)) : 0, cheer: !!(b & 4), facepalm: !!(b & 128) });
            }
            for (const [who, q] of Q) if (!seen.has(who)) { try { q.p.obj.removeFromParent(); } catch (e) { /* */ } Q.delete(who); }
            // (the camera: the whole room from the aisle while it's quiet; the bench when the two of them are up at it)
            const atBar = rows.some(r => /^[pd]:/.test(r[0]) && r[2] < -25);
            const v = atBar ? "bench" : "room";
            if (v !== view) { view = v; try { api.shotOn("lulu"); } catch (e) { /* */ } }
        },
        shot: () => (NIGHT.SHOTS[view] || NIGHT.SHOTS.room)(),
        done() { end = true; },
    };
}

/** ✋ the 2B doors in the courthouse lobby: while a friend sits Night Court in this town, "👀 Watch Night Court (…)". */
on("interior:enter", e => {
    if (!e || e.id !== "courthouse" || !(ctx.careers && ctx.careers.stage && ctx.careers.stage("judge"))) return;
    const rt = current(), h = rt && rt.hots && rt.hots.find(x => x.id === "doors2b");
    if (!h || h._nightwatch) return;
    h._nightwatch = true;
    const label0 = h.label, action0 = h.action;
    h.label = () => { const s = sitting(); return s ? `👀 Watch Night Court (${nameOf(s.uid)})` : typeof label0 === "function" ? label0() : label0; };
    h.action = async rt2 => {
        const s = sitting();
        if (!s) return action0(rt2);
        const Cc = ctx.civic && ctx.civic.courts;
        if (!Cc || !Cc.addCase) return action0(rt2);
        NW.uid = s.uid; NW.name = nameOf(s.uid);
        const def = Cc.addCase(watchDef());
        try { const p = Cc.progress(def); p.n = 0; p.day = ""; } catch (e) { /* */ }
        try { const M = await import("../places/courts.js"); if (await M.sitIn(def, () => !!(ctx.civic && ctx.civic.enter && ctx.civic.enter("court")))) return; } catch (err) { console.error("[careers] night watch", err); }
        return action0(rt2);
    };
});

export const watchDebug = { NW, sitting, watchDef };
