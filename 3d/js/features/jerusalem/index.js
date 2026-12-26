// ─────────────────────────────────────────────────────────────────────────
//  features/jerusalem — ✈️ JERUSALEM (roadmap 49 · Israel stage 2, ci/jerusalem; brief 3d/docs/next/ISRAEL.md)
//
//  The town itself is DATA on the town engine (town/towns/jerusalem.js: Yaffo St + the light rail, Ben Yehuda, the stone
//  look, the crowd, the people, the Hebrew + English signs). This feature adds what the engine can't do, CODE-BUILT and
//  merged (geo.js: a few draw calls each), on `town:enter` of Jerusalem and gone on `town:leave`:
//    streets.js   Ben Yehuda's café tables, umbrellas, planters + benches (seats: ctx.useit), Zion Square's paving
//    shuk.js      Machane Yehuda: the covered lane, ~50 stalls with their produce, vendors who call out, 4 buys (shops kit
//                 → ctx.perks), the Friday crush, shutters on Shabbos — by ISRAEL'S clock (clock.js)
//    oldcity.js   Jaffa Gate, the walls + the Tower of David's silhouette, David St's steps + arches, the Jewish Quarter's
//                 square, the Kotel plaza (a quiet place: no ✋ — ISRAEL.md › Tone), the far landmarks
//    look.js      what makes it read as Jerusalem (ci/jlm3 landing 2): Yaffo's paving + catenary + trees + planters, Ben
//                 Yehuda's string lights, the stone city out to the terraced hills
//    do.js        THINGS TO DO (ci/jlm3 landing 3): Moti's walking tour, Dodah Ruchie's shuk list (list.js), the tastes
//                 passport, shesh-besh with Zvika (sheshbesh.js), the busker, sitting with someone at a café, a postcard
//                 home — played, repeatable, no coins paid out; words in dolines.js
//    kotel.js     🕊️ A NOTE IN THE WALL (ci/kotel, roadmap 83): the stand on the women's side, she writes, folds, tucks it
//                 into a crack, stands a moment, steps back — quiet, no reward; the words go to the relay (server/notes.mjs)
//  clock.js       regionNow() (yields to ctx.region once stage 1 sets it), Israel's clock (NY + 7 h), shabbosIL, shukState
//
//  Getting there: until stage 1's flight, `?abroad=il&town=jerusalem` — ▶ PLAY, and once the day has started she's put on
//  foot at the west end of Yaffo St (her car is left out of sight: stage 1 owns "her cars stay in America").
//  ctx.jerusalem { active, built, debug }
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, hook, setState } from "../../core/ctx.js";
import { PL, toWorld } from "../town/plan.js";
import { debugTown, regionNow } from "./clock.js";
import { drop } from "./geo.js";
import "./apts.js";             // (Jerusalem's own apartment houses: town templates the town data names — ci/jerusalem2)
import "./people.js";           // (the people standing + sitting about the city: the crowd's own — ci/jlm3)
import { buildStreets } from "./streets.js";
import { buildShuk, shukDebug } from "./shuk.js";
import { buildOldCity, quietHook, oldDebug } from "./oldcity.js";
import { buildLook, LK } from "./look.js";
import { buildDo } from "./do.js";        // (ci/jlm3 landing 3: THINGS TO DO — the tour, Ruchie's list, the tastes passport, shesh-besh, the busker, the cafés, postcards)
import { buildKotel, wireKotel, kotelApi } from "./kotel.js";   // (ci/kotel: 🕊️ a note in the Wall — the plaza's only ✋, quiet; roadmap 83)

export const J = { active: false, group: null, pending: 0, built: [], parts: {}, hooks: [] };
const inJlm = () => !!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem");

/** Pieces other files add: build(group) on entering → { tick?(dt), dispose?() }. */
export function addPiece(name, build) { J.hooks.push({ name, build }); if (J.active) start1(J.hooks[J.hooks.length - 1]); }
function start1(h) {
    try { J.parts[h.name] = h.build(J.group) || {}; J.built.push(h.name); } catch (e) { console.error("[jerusalem]", h.name, e); }
}
/** The town's local frame as a Group (children in local metres, like the town's own root). */
function frameGroup() {
    const g = new THREE.Group();
    g.name = "Jerusalem";
    g.position.set(PL.ORIGIN.x, 0, PL.ORIGIN.z);
    g.rotation.y = PL.ROT;
    g.updateMatrixWorld(true);
    return g;
}
/** A collider at LOCAL (lx, lz). */
export function solid(lx, lz, r, kind = "wall", tall = false) {
    const w = toWorld(lx, lz, {});
    return ctx.town && ctx.town.addCollider ? ctx.town.addCollider({ x: w.x, z: w.z, r, kind, tall }) : null;
}
on("town:enter", e => {
    if (!e || e.town !== "jerusalem") return;
    stop();
    J.active = true;
    J.group = frameGroup();
    ctx.scene.add(J.group);
    for (const h of J.hooks) start1(h);
    J.group.updateMatrixWorld(true);
});
// (every frame while she's in Jerusalem: the pieces' ticks — a hud hook, like the debug entry: it runs in every play state)
hook("hud", dt => {
    if (!J.active) return;
    for (const k in J.parts) { const p = J.parts[k]; if (p.tick) { try { p.tick(dt || 1 / 60); } catch (err) { console.error("[jerusalem] tick", k, err); } } }
});
function stop() {
    for (const k in J.parts) { const p = J.parts[k]; if (p.dispose) { try { p.dispose(); } catch (e) { /* gone */ } } }
    J.parts = {}; J.built = [];
    drop(J.group); J.group = null;
    J.active = false;
}
on("town:leave", e => { if (J.active && (!e || !e.town || e.town === "jerusalem")) stop(); });
on("title", () => { if (J.active) stop(); });

addPiece("streets", buildStreets);
addPiece("shuk", buildShuk);
addPiece("oldcity", buildOldCity);
addPiece("look", buildLook);            // (ci/jlm3 landing 2: what makes it read as Jerusalem — look.js)
addPiece("do", buildDo);                // (ci/jlm3 landing 3: the props of the things to do — do.js)
addPiece("kotel", buildKotel);          // (ci/kotel: the stand with slips + pencils, her slips in the cracks — kotel.js)

// ── 📍 on the 📱 Map while she's in Jerusalem, each with what she gets there (none for the Kotel: a quiet place) ──
const PINS = [
    { id: "jlm:shuk", name: "Machane Yehuda — the shuk", icon: "🧺", cat: "shops", local: [-40, -170], good: "🥐 rugelach → 🍽️ Fed · 🍯 halva → 😎 Charm · 🧃 juice → ☕ Coffee · 🌿 za'atar → 🕶️ Low profile" },
    { id: "jlm:tram", name: "The light rail — Zion Square stop", icon: "🚋", cat: "town", local: [0, -45], good: "🚋 ride it stop to stop down Yaffo St: the shuk · HaDavidka · Zion Square · City Hall · Jaffa Gate" },
    { id: "jlm:benyehuda", name: "Ben Yehuda St", icon: "🪑", cat: "town", local: [40, 0], good: "🪑 benches under the olive trees, café tables, the buskers — sit a while" },
];
on("boot", () => {
    quietHook();
    wireKotel();
    if (!ctx.pins || !ctx.pins.add) return;
    for (const p of PINS) {
        if (ctx.pins.get(p.id)) continue;
        ctx.pins.add({ id: p.id, name: p.name, icon: p.icon, cat: p.cat, town: "jerusalem", local: p.local, essential: true, hidden: () => !inJlm() });
        if (ctx.pins.good) ctx.pins.good(p.id, p.good);
    }
});

// ── the debug entry: ?abroad=il&town=jerusalem (stage 1's flight replaces it) ──
// (with stage 1 in — features/abroad: ?abroad=il starts the run in Israel — the debug query says WHERE: Jerusalem, and
//  stage 1's own run start takes her there through its destination; without it, this feature's own hop after 1.6 s)
const abroadS = () => (ctx.abroad && ctx.abroad.debug && ctx.abroad.debug.S) || null;
on("boot", () => { const S = abroadS(); if (debugTown() && S) S.at = "jerusalem"; });
on("run:start", () => { if (debugTown()) { const S = abroadS(); if (S) S.at = "jerusalem"; else J.pending = 1.6; } });
hook("hud", dt => {
    if (J.pending > 0 && (ctx.state === "playing" || ctx.state === "footRun")) {
        J.pending -= dt;
        if (J.pending <= 0) { J.pending = 0; if (!inJlm()) goDebug(); }      // (stage 1's runStart may have put her there already)
    }
});
let going = false;
/** Put her on foot at the west end of Yaffo St (loads the town first). → a promise of true once she's there. */
export async function goDebug(at = { along: -232, d: 10.3 }) {
    if (going || !ctx.town) return false;
    going = true;
    try {
        await ctx.town.load("jerusalem");
        if (ctx.foot && ctx.foot.active && ctx.foot.end) ctx.foot.end("test");
        if (ctx.town.active) ctx.town.leave("reset");
        if (ctx.state !== "playing") setState("playing");
        const def = ctx.town.towns.jerusalem;
        const st = def.streets.find(s => s.name === "Yaffo St");
        const o = def.origin, lx = st.c - at.d, lz = at.along;       // (d right of +z = −x)
        if (!ctx.town.enter({ town: "jerusalem", at: { x: o.x + lx, z: o.z + lz, h: 0 }, speed: 0 })) return false;
        // (noCar: her car stays in America — no parked car of hers on Yaffo St, no 🚗 GET BACK IN; see features/telaviv)
        if (ctx.foot && ctx.foot.start) ctx.foot.start("droveOff", { noCar: true });
        // (…and the car she drives is out of sight, far past the town's west edge — stage 1 decides where her cars really are)
        const far = toWorld(-600, -900, {});
        ctx.car.place(far.x, far.z, 0);
        const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
        if (F && F.pos) { const p = toWorld(lx, lz + 1.5, {}); F.pos.set(p.x, 0, p.z); if (F.lulu) F.lulu.obj.position.set(p.x, 0, p.z); }
        return true;
    } catch (e) { console.error("[jerusalem] debug entry", e); return false; } finally { going = false; }
}

ctx.jerusalem = { get active() { return J.active; }, get built() { return J.built.slice(); }, region: regionNow, go: goDebug, kotel: kotelApi, debug: { J, inJlm, shuk: shukDebug, old: oldDebug, look: LK, PINS } };
