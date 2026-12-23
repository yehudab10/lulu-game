// features/world — 🌍 A WORLD, NOT A MENU. The game is one place Lulu lives in;
// the menus are a light layer on top of it.
//
//   🏡 home.js    Lulu's street behind the title menu: the cul-de-sac at the start of the
//                 road, her house (pink door, porch, garage), the pink car nose-out in the driveway,
//                 Lulu chatting with Dina at the porch steps, Mr. Pinsky watering across the
//                 street, a minivan lapping the cul-de-sac. The sky follows the device's
//                 clock (via atmos), lit windows at night, holiday dressing on the house
//                 (a sukkah at Sukkot, a menorah in the window + blue/white lights at
//                 Chanukah, Dina's Purim hat, honey / matzah on the porch table). Back to
//                 the title = she drives home and parks.
//   🚶 depart.js  A RUN STARTS AT HOME, ON FOOT: Cruise / Story leg 1 / the Shabbos Rush from
//                 the title (or Restart) — the camera pushes in behind Lulu at the porch steps,
//                 Ima in the doorway, the car nose-out in the driveway; walk over, ✋ GET IN
//                 (foot's hop-in) and driving off IS the run. No cutscene, no countdown.
//   📍 places.js  Places you pull into from the road (Cruise): ⛽ Gas 'n' Go, 🌄 the
//                 Lookout, and the family's driveways (Bubbe's, Heshy's pool, the beach,
//                 Avigail's, Uncle Burry's). Stop in the bay → a short in-world beat.
//   map.js        🏡 Family & places — a small card (a 📱 phone app when ctx.phone.addApp exists,
//                 else a row in the 📒 Scrapbook drawer): who lives where, visits, family lore.
//   path.js       scripted car paths (Catmull-Rom) + a kinematic ride helper.
//
// Continuity: the car is the same object all the way (paint, decor, dents stay); the
// time of day on the title is the device's local time and Cruise carries it on.
//
// Service: ctx.places { add(def), get(id), list(), spots(), at(id), visits(id), inside, visit(key),
//                       home: { ready, phase, park, parked(), depart: info() }, debug }
// Events:  world:homeStart {mode, first} · world:depart {mode} (she drove off) · world:home {} · world:visit {id, s} · world:holiday {id}
// States:  worldVisit (skippable pull-in beat) — the run's start is foot's "footRun" (reason "home")
// Gating:  the home street is always on (static, deterministic); the pull-out, the places
//          and the live clock need ctx.enabled("world") (tests opt in with &enable=world;
//          a party turns them off).
import { ctx, on, hook } from "../../core/ctx.js";
import { registerModels } from "../../models.js";
import * as H from "../../hud.js";
import { houseCamClip, houseSolidAt, underEave, lensMaxY, onPorch } from "./home.js";
import { home, homeTick, titleCamera, onTitle, streetVisibility, applyHoliday, placeParked, holidayNow, S_HOME, tendSite, relocate, FIT } from "./home.js";
import { store, saveSoon } from "../../core/save.js";
import { departInfo, comeHome } from "./depart.js";
import { placesApi, reservePlaces } from "./places.js";
import { openFamilyMap } from "./map.js";
import "./lapsigns.js";        // 🌍 ci/onemap: real distances on the highway's boards
import "./uturn.js";           // ↺ ci/twoway: a painted U-turn crossover before each exit, for drivers coming down the lap
import { clockFor, hourOf } from "../../core/daytime.js";

registerModels({ world_home: "world_home" }, { preload: true });
registerModels({ world_gas: "world_gas", world_lookout: "world_lookout" });

// ── the device's local time → the atmos day clock: the game's one hour formula (core/daytime.js clockFor — the 📱, the
//    shop doors and the households read the same hour off the sky) ──
export function localClock(date = new Date()) { return clockFor(date.getHours() + date.getMinutes() / 60); }
let clockOverride = null;
// (lookpass6 C, the coordinator 2026-12-16: "the title should show the same hour as the world she'll land in … so there's
//  no sunny → night cut". The look is now the device's own hour, nudged at most TITLE_SHIFT hours toward that part of the
//  day's best light — the afternoon's golden hour by day, dawn from 5, the blue hour after 18, deep night as it is — so ▶ PLAY's
//  ease is a small one: a night title is the lit street under the moon she'll walk out onto. ?titlelook=<clock> still pins it.)
export const TITLE_SHIFT = 1.5;
const TITLE_PINNED = (() => { try { return new URLSearchParams(location.search).get("titlelook") != null; } catch (e) { return false; } })();
/** The drawn title clock for the real one (see above). */
export function titleLookFor(real) {
    if (TITLE_LOOK == null) return null;
    if (TITLE_PINNED) return TITLE_LOOK;
    // (deep night stays the night — a lit street under the moon is the world she'll land in; dawn and dusk lean to their best
    //  light; the day to the afternoon's golden hour)
    const h = hourOf(real), target = h < 5 || h >= 20.5 ? h : h < 6.6 ? 6.6 : h < 18 ? hourOf(TITLE_LOOK) : 19.4;
    let d = target - h;
    d -= Math.round(d / 24) * 24;
    d = Math.max(-TITLE_SHIFT, Math.min(TITLE_SHIFT, d));
    return clockFor(h + d);
}
const TITLE_LOOK = (() => { try { const q = new URLSearchParams(location.search).get("titlelook"); if (q === "0") return null; if (q != null && isFinite(+q)) return ((+q % 1) + 1) % 1; } catch (e) { /* no URL */ } return 0.42; })();

on("boot", () => {
    // the title is a live street, not an attract-mode loop
    const title = ctx.states.title;
    if (title && !title.__world) {
        const orig = title.update;
        title.__world = true;
        title.update = function (dt, P) {
            if (!home.ready) return orig.call(this, dt, P);
            H.menuInput(P);
            tendSite(dt);
            homeTick(dt);
        };
    }
    reservePlaces(ctx.world);
    // atmos keeps the day + weather running on the title, on the device's clock
    if (ctx.atmos && ctx.enabled("world")) ctx.atmos.titleClock = () => clockOverride != null ? clockOverride : localClock();
    // …but DRAWN at its best light (ci/icons), near the device's hour (titleLookFor: at most TITLE_SHIFT hours off — atmos keeps
    // the real clock under it and eases to it on PLAY). A pinned clock (a test, ctx.places.debug.clock) is drawn as it is. ?titlelook=0 = the real hour.
    if (ctx.atmos && ctx.enabled("world")) ctx.atmos.titleLook = () => {
        if (clockOverride != null || TITLE_LOOK == null) return null;
        let real = null;
        try { real = ctx.atmos.titleClock ? ctx.atmos.titleClock() : localClock(); } catch (e) { real = null; }
        return real == null ? TITLE_LOOK : titleLookFor(real);
    };
});
hook("titleCamera", (dt, camera) => titleCamera(dt, camera), -1000);
hook("update", dt => { tendSite(dt); streetVisibility(); }, -90);
// (on foot the driving update doesn't run: re-check near / far there too, or a house left hidden while she drove away stays hidden when she walks back)
hook("prerender", () => { if (ctx.state === "footRun") streetVisibility(); });
hook("hud", dt => { if (!home.ready) tendSite(dt); });
on("state", ({ from, to }) => {
    if (to === "title") onTitle(from);
    streetVisibility();
});
on("run:start", () => streetVisibility());

// ── ctx.home: where Lulu lives (roadmap 14 — the family house on its Midwood lot) ──
const HM = store("home", { startAt: null });
/** Is (x, z) on a lot: inside its w × d rectangle (+pad), from its centre along ux/uz and nx/nz. */
function onLot(sp, x, z, pad = 1) {
    if (!sp) return false;
    const dx = x - sp.x, dz = z - sp.z, a = dx * sp.ux + dz * sp.uz, b = dx * sp.nx + dz * sp.nz;
    return Math.abs(a) <= (sp.w || 14) / 2 + pad && Math.abs(b) <= (sp.d || 24) / 2 + pad;
}
ctx.home = {
    /** The walking camera vs the family house's real box (lookpass6 G): foot's clipCam asks these. */
    camClip: (tgt, dx, dy, dz, D) => houseCamClip(tgt, dx, dy, dz, D),
    camSolid: (x, z, pad) => houseSolidAt(x, z, pad),
    /** The lens under / at the edge of the porch roof? (x, y, z) — tests. */
    underEave: (x, y, z) => underEave(x, y, z),
    /** The highest the walking camera may sit at (x, z) — by the porch roof — or null. */
    lensMaxY: (x, z) => lensMaxY(x, z),
    /** On the family porch (under its roof)? — the walking camera may swing round her there. */
    onPorch: (x, z) => onPorch(x, z),
    /** "town" (the family house on its lot) | "highway" (the old cul-de-sac — only while the town engine has no lot). */
    get site() { return home.site; },
    /** The town the family house is in ("midwood"), or null on the highway site. */
    get town() { return home.site === "town" ? home.town : null; },
    /** The family lot (world coords: x, z, nx, nz, ux, uz, door, drive, w, d) or null. */
    get lot() { return home.site === "town" ? home.lotSpot : null; },
    /** The name of her street, from the town's data (the lot's spot: `street`) — the owner wants East 34th St. */
    get street() { return home.site === "town" && home.lotSpot ? (home.lotSpot.street || "") : ""; },
    get ready() { return home.ready; },
    /** The parked car's pose in the driveway {x, z, h}. */
    get park() { return home.park ? { x: home.park.x, z: home.park.z, h: home.park.h } : null; },
    /** Inside the family lot? (features/realestate never lists it.) */
    isFamily: (x, z) => onLot(home.lotSpot, x, z, 1),
    /** Within r m of the family house (world distance — works on the highway site too). */
    near(x, z, r = 90) { const h = home.hp; return !!h && Math.hypot(x - h.x, z - h.z) < r; },
    /** Where a day starts (features/realestate: "🏠 Start my day here"): null = the family house, else
     *  { town, key, door: {x, z}, face, label, car?: {x, z, h} }. Persists in the 3D save. */
    get startAt() { return HM.startAt || null; },
    setStartAt(v) { HM.startAt = v && Number.isFinite(v.door && v.door.x) ? Object.assign({}, v) : null; saveSoon(); return HM.startAt; },
    debug: { relocate: force => relocate(!!force), home },
};

ctx.places = Object.assign(placesApi, {
    openMap: back => openFamilyMap(back),
    home: {
        get ready() { return home.ready; },
        get phase() { return home.phase; },
        get park() { return home.park; },
        get people() { return home.people; },
        /** The end of a day (features/day): park, walk up to the porch, the title. opts { line } (a banner). */
        comeHome: opts => comeHome(opts),
        parked() { const c = ctx.car, P = home.park; return !!P && Math.hypot(c.pos.x - P.x, c.pos.z - P.z) < 0.6; },
        depart: departInfo,
        holiday: () => { const c = holidayNow(); return c ? c.id : null; },
        get decor() { return Object.fromEntries(Object.entries(home.deco).map(([k, o]) => [k, o.visible])); },
        get extras() { return (home.extras || []).map(o => o.name); },
        S: S_HOME,
        get site() { return home.site; },
    },
    debug: {
        /** Pin the title clock (0..1 or null = the device's time). */
        clock(v) { clockOverride = v == null ? null : v; return clockOverride; },
        localClock,
        parkNow: () => { placeParked(); return true; },
        /** The title camera's composition (what it measured + how it moved). */
        fit: () => FIT,
        home,
        holiday: () => { home.decoFor = null; return applyHoliday(); },
    },
});
