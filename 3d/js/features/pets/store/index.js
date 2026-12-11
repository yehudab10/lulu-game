// ─────────────────────────────────────────────────────────────────────────
//  features/pets/store — 🐾 KVETCH & FETCH, THE PET STORE (ci/petstore; behind the pets switch — ?pets=1)
//
//  The owner (2026-12-11): "let's work on adding a pet store and system in place. Must be viewable for all players. Must
//  be integrated nicely." This folder is the PLACE and the adopting / shopping flow; the animals and the pet system are
//  features/pets' (ctx.pets + rig.js, ci/pets) — the store asks for them through animals.js and never builds its own.
//   data.js     the store's own numbers + every line (the name, the hours, where each pen stands, Tzippy's opinions)
//   animals.js  the one door to the pet system + where a pen / window animal is RIGHT NOW (a pure function of the clock)
//   art.js      the store's mark (an ear in a speech bubble), for canvases + cards
//   front.js    the storefront: the claim (storefronts `reserved: "petstore"`), the sign, the two bay windows, the pin
//   room.js     inside (the interiors engine; shared with whoever is in it): the pens, the tanks, the counter…
//
//  ctx.petstore = { on, live, open(), front(), debug }
//  events: petstore:enter { front, town } · petstore:adopt { species, look, name, price } · petstore:home { pet }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, hook } from "../../../core/ctx.js";
import { ID, TUNE, FRONTS, PENS, L } from "./data.js";
import { FS, claimTown, drop, frontHere, enter, shopOpen, tick as frontTick, BAY } from "./front.js";
import * as AN from "./animals.js";
import { ROOM_ID } from "./room.js";

// ── the switch: the PETS switch (features/pets/data.js › SWITCH, ci/pets — `?pets=1`). Until that file is on main the
//    store keeps its own copy of the same rule, and follows ctx.pets.on the moment it exists. ──
export const SWITCH = { on: false };
const Q = typeof location !== "undefined" ? location.search : "";
const QP = new URLSearchParams(Q).get("pets");
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\bpets\b/.test(Q);
const switchOn = () => (ctx.pets && typeof ctx.pets.on === "boolean" ? ctx.pets.on : SWITCH.on);

const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
const live = () => switchOn() && !dina();
FS.live = live;

// (the front: claimed as the town builds — and again if storefronts' list came after us; the windows move every frame)
let t = 0;
hook("hud", dt => {
    t -= dt || 0.033;
    if (t <= 0) {
        t = 1;
        if (live() && ctx.town && ctx.town.active && !FS.f) claimTown();
        else if (!live() && FS.f) drop();
    }
    if (FS.g) { try { frontTick(dt || 0.016); } catch (e) { console.error("[petstore] front", e); FS.g.visible = false; } }
});

ctx.petstore = {
    get on() { return switchOn(); },
    get live() { return live(); },
    open: () => shopOpen(),
    front: () => { const f = frontHere(); return f ? { id: f.id, town: FS.town, door: { x: f.door.x, z: f.door.z } } : null; },
    on_(v = true) { SWITCH.on = !!v; if (ctx.pets && typeof ctx.pets.on_ === "function") ctx.pets.on_(v); },
    debug: { ID, SWITCH, FS, TUNE, FRONTS, PENS, L, BAY, AN, ROOM_ID, claimTown, drop, frontHere, enter, shopOpen },
};
