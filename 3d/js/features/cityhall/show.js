// features/cityhall/show.js — 👀 CITY HALL'S PEOPLE, SEEN BY THE PLAYERS NEAR HER (ci/protest-sync, the owner's rough-edges
// round 2026-12-16: "the inspector and the work crews are solo only: a friend does not see them"). What's out in the street
// on HER business rides along so whoever is near sees it, as scenery — the talking (✋), the fee, the cut stay hers:
//
//   📋 the inspector at her home / at a shop (inspect.js IN.cur / IN.shop) — Pinchas or Pnina
//   🚧 the brother-in-law's paving crew in front of city hall (story.js ST.crew)
//
//   friends in a group   d.x.chi = [town, ≤ 3 × (code, x×10, z×10, h×100)] (code 1 Pinchas · 2 Pnina · 3 the crew) on the
//                        update she already sends; a friend in the same town draws them (the crew is the same set, built on
//                        the friend's screen; not twice if the friend's own crew is already there)
//   strangers (online)   ctx.mp.showMine("ch_pinchas" / "ch_pnina" / "ch_crew") — her update's d.ec, drawn by multiplayer
// 0 new messages. Old copies ignore both (unknown extra / unregistered kind).
import { ctx, on, hook } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { ID, INSPECTOR } from "./data.js";
import { IN } from "./inspect.js";
import { ST, crewSet, crewDrop, crewModel, crewPlace } from "./story.js";
import { inTown, townId } from "./state.js";
import { mode as syncMode, friendsIn, setX } from "./sync.js";

const CODE = { pinchas: 1, pnina: 2, crew: 3 }, WHO = { 1: "pinchas", 2: "pnina" };
export const SHOW = { sendT: 0, pup: new Map(), crews: new Map(), log: [] };
const wrapH = h => ((h % 6.2832) + 6.2832) % 6.2832;

/** What of her City Hall business is out in the street right now: [{ code, x, z, h }] (≤ 3). */
export function mine() {
    const out = [];
    for (const rec of [IN.cur, IN.shop]) {
        if (!rec || !rec.alive || !CODE[rec.who]) continue;
        const o = rec.p && rec.p.obj, x = o ? o.position.x : rec.x, z = o ? o.position.z : rec.z;
        const h = o ? o.rotation.y : Math.atan2((rec.faceX || x) - x, (rec.faceZ || z) - z);
        if (Number.isFinite(x) && Number.isFinite(z)) out.push({ code: CODE[rec.who], x, z, h: Number.isFinite(h) ? h : 0 });
    }
    const C = ST.crew;
    if (C && C.g) out.push({ code: CODE.crew, x: C.x, z: C.z, h: C.g.rotation.y });
    return out.slice(0, 3);
}

// ── strangers: the encounter puppets (multiplayer/net.js) ──
on("boot", () => {
    const mp = ctx.mp;
    if (!mp || !mp.showMine || !ctx.enabled(ID)) return;     // (City Hall off: nothing registered, no model loaded)
    const of = code => () => { if (syncMode() === "party") return null; const l = mine().filter(e => e.code === code).map(e => ({ x: e.x, z: e.z, h: wrapH(e.h) })); return l.length ? l : null; };
    mp.showMine("ch_pinchas", { model: INSPECTOR.pinchas.key, colors: INSPECTOR.pinchas.colors, source: of(CODE.pinchas) });
    mp.showMine("ch_pnina", { model: INSPECTOR.pnina.key, colors: INSPECTOR.pnina.colors, source: of(CODE.pnina) });
    mp.showMine("ch_crew", { model: "cityhallCrew", source: of(CODE.crew) });
    ensureModels(["npcMan"]).then(() => crewModel()).catch(() => { });
});

// ── friends in a group: publish mine, draw theirs ──
function publish(dt) {
    if (syncMode() !== "party" || !inTown()) { setX("chi", null); return; }
    if ((SHOW.sendT += dt) < 0.25) return;
    SHOW.sendT = 0;
    const l = mine();
    setX("chi", l.length ? [townId(), ...l.flatMap(e => [e.code, Math.round(e.x * 10), Math.round(e.z * 10), Math.round(wrapH(e.h) * 100)])] : null);
}
function inspectorPuppet(who) {
    const D = INSPECTOR[who];
    const key = models[D.key] ? D.key : models[D.fallback] ? D.fallback : null;
    if (!key) { ensureModels([D.key, D.fallback]).catch(() => { }); return null; }
    const p = spawnPerson(key, { colors: D.colors });
    p.obj.userData.cityhallShow = true;
    ctx.scene.add(p.obj);
    return { p, who, placed: false, t: 0 };
}
function draw(dt) {
    const town = syncMode() === "party" && inTown() ? townId() : "";
    const want = new Map(), crews = new Set();
    if (town) for (const f of friendsIn(town)) {
        const a = f.x && f.x.chi;
        if (!Array.isArray(a) || a[0] !== town) continue;
        for (let i = 1; i + 3 < a.length && i < 13; i += 4) {
            const [code, x, z, h] = a.slice(i, i + 4);
            if (![x, z, h].every(Number.isFinite)) continue;
            if (code === CODE.crew) crews.add(f.uid);
            else if (WHO[code]) want.set(`${f.uid}:${i}`, { who: WHO[code], x: x / 10, z: z / 10, h: h / 100 });
        }
    }
    // 📋 the inspector(s)
    for (const [k, P] of SHOW.pup) if (!want.has(k) || want.get(k).who !== P.who) { P.p.obj.removeFromParent(); SHOW.pup.delete(k); }
    for (const [k, w] of want) {
        let P = SHOW.pup.get(k);
        if (!P) { P = inspectorPuppet(w.who); if (!P) continue; SHOW.pup.set(k, P); }
        const o = P.p.obj, s = P.placed ? Math.min(1, dt * 6) : 1;
        o.position.x += (w.x - o.position.x) * s; o.position.z += (w.z - o.position.z) * s; o.position.y = 0;
        let dh = ((w.h - o.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        o.rotation.y += P.placed ? dh * Math.min(1, dt * 5) : dh;
        P.placed = true; P.t += dt;
        try { P.p.update(dt, { talk: P.t % 4 < 2, point: P.t % 5 > 3.5 }); } catch (e) { /* */ }
    }
    // 🚧 a friend's crew (one set per town is plenty; not when my own crew is already there)
    const showCrew = crews.size > 0 && !ST.crew;
    for (const [k, C] of SHOW.crews) if (!showCrew || k !== town) { crewDrop(C); SHOW.crews.delete(k); }
    if (showCrew && !SHOW.crews.has(town) && crewPlace()) { const C = crewSet(town); if (C) { SHOW.crews.set(town, C); SHOW.log.push({ ev: "crew", town }); } }
    for (const C of SHOW.crews.values()) { C.t += dt; C.people.forEach((p, k) => { try { p.update(dt, { walk: 0, point: k === 2 && C.t % 6 > 4, talk: k === 2 && C.t % 6 < 2 }); } catch (e) { /* */ } }); }
}
export function showClear() {
    for (const P of SHOW.pup.values()) P.p.obj.removeFromParent();
    SHOW.pup.clear();
    for (const C of SHOW.crews.values()) crewDrop(C);
    SHOW.crews.clear();
}
hook("hud", dt => {
    if (!ctx.enabled(ID)) return;
    try { publish(dt); draw(dt); } catch (e) { console.error("[cityhall] show", e); }
});
on("town:leave", () => { showClear(); setX("chi", null); });
on("title", () => { showClear(); setX("chi", null); });
/** Tests: what a friend's business looks like on my screen. */
export const showDebug = () => ({ inspectors: [...SHOW.pup.entries()].map(([k, P]) => ({ k, who: P.who, x: +P.p.obj.position.x.toFixed(1), z: +P.p.obj.position.z.toFixed(1) })), crews: [...SHOW.crews.keys()], mine: mine() });
