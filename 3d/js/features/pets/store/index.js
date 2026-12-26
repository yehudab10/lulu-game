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
import * as THREE from "three";
import { ctx, hook, css, on } from "../../../core/ctx.js";
import { SWITCH } from "../data.js";
import { isNative } from "../../native/cap.js";
import { ID, TUNE, FRONTS, PENS, L } from "./data.js";
import { FS, claimTown, drop, frontHere, enter, shopOpen, tick as frontTick, BAY } from "./front.js";
import * as AN from "./animals.js";
import { ROOM_ID } from "./room.js";
import * as SH from "./shop.js";

// ── the switch: THE PETS SWITCH (features/pets/data.js › SWITCH — `?pets=1`, a test page with &enable=…pets…). The store has
//    none of its own: off → both fronts keep their COMING SOON paper, the room can't be entered, nothing is sold. ──
// 🍎 THE IPHONE APP: the store is ON there since 2026-12-13 (the owner's word; the App Store notes describe it). The brake
//    itself stays: the store follows the pet system's own answer (`ctx.pets.on()`, which carries the app brake) AND checks
//    the app itself (`SWITCH.app`, unset = off), so both have to say yes — with `app: false` both fronts stay COMING SOON
//    in the app (no door, no pin, no room, nothing sold) and a `?pets=1` there changes nothing.
const APP = { test: null };
const inApp = () => (APP.test != null ? APP.test : isNative());
const switchOn = () => !!SWITCH.on && !(inApp() && !SWITCH.app) && !(ctx.pets && typeof ctx.pets.on === "function" && !ctx.pets.on());

css("petstore", `
.shops-card .dp-opt > i .pst-pic { width: 46px; height: 46px; object-fit: contain; display: block; }
.shops-card .dp-opt > i .pst-ic svg { display: block; }
.pst-t { display: inline-flex; align-items: center; gap: 6px; }
/* the adopt card: small, under the animal — one row of looks, the chips, then THE button (what it costs is on it) */
.card.decor-card.shops-card.pst-card { width: min(560px, 100%); padding: 8px 12px 8px; }
.pst-card .dp-row { grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); }
.pst-card.pst-one .dp-row { grid-template-columns: 96px; }
.pst-card .dp-opt { min-height: 62px; }
.pst-card .dp-desc { margin: 4px 2px 0; }
.card.decor-card.shops-card.pst-card .menu { flex-direction: row; flex-wrap: nowrap; align-items: stretch; gap: 6px; margin-top: 6px; }
.pst-card .menu .btn { width: auto; min-width: 0; margin: 0; white-space: nowrap; }
.pst-card .menu .btn.pst-adopt { flex: 1 1 auto; font-size: 17px; display: inline-flex; flex-wrap: wrap; white-space: normal; line-height: 1.15; text-wrap: balance; align-items: center; justify-content: center; gap: 2px 6px; }      /* (four pets at home: Ima's answer ran out of the button on both sides) */
.pst-card .menu .btn.pst-adopt .ic { width: 18px; height: 18px; }
.pst-card .menu .btn.pst-name, .pst-card .menu .btn.alt { flex: 0 0 auto; padding-left: 14px; padding-right: 14px; font-size: 14px; }
@media (max-width: 560px) { .card.decor-card.shops-card.pst-card .menu { flex-wrap: wrap; } .pst-card .menu .btn.pst-adopt { flex-basis: 100%; font-size: 16px; } .pst-card .menu .btn.pst-name, .pst-card .menu .btn.alt { flex: 1 1 0; } }
@media (max-height: 460px) { .card.decor-card.shops-card.pst-card { width: min(520px, 100%); padding: 5px 10px 6px; } .pst-card .dp-opt { min-height: 46px; } .pst-card .dp-desc { display: none; } .pst-card .menu .btn.pst-adopt { font-size: 15px; } }
body.tv .shops-card .dp-opt > i .pst-pic { width: 68px; height: 68px; }
@media (max-width: 560px), (max-height: 460px) { .shops-card .dp-opt > i .pst-pic { width: 36px; height: 36px; } .shops-card .dp-opt > i .pst-ic svg { width: 30px; height: 30px; } }
`);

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

// ── 🤝 a connection (features/connect — one data row): she took one of Tzippy's animals home → the regulars' price on one
//    buy of supplies, said by Tzippy a beat after she walks in (a discount on a sink: never coins) ──
on("boot", () => {
    const C = ctx.connect;
    if (!C || !C.add || !C.PEOPLE) return;
    C.PEOPLE.tzippy = C.PEOPLE.tzippy || { name: L.clerk, at: "Kvetch & Fetch", icon: "🐾", color: "#1E8A8A" };
    C.add({ id: "petstoreRegular", who: "tzippy", where: ROOM_ID, person: ["clerk"], cap: { days: 7 }, offer: true,
        when: c => live() && c.stat("petsAdopted") >= 1,
        line: () => `One of mine went home with you — that makes you family. Supplies today: ${Math.round(TUNE.regular.pct * 100)} % off, the family price.`,
        effect: (c, A) => A.offer({ kind: "off", where: ROOM_ID, pct: TUNE.regular.pct, cap: TUNE.regular.cap, say: "The family price", wait: `${Math.round(TUNE.regular.pct * 100)} % off one buy at Kvetch & Fetch` }),
        knows: () => "you adopted from her — you get the family price" });
});

on("interior:leave", e => { if (e && e.id === ROOM_ID) SH.handBack(); });

ctx.petstore = {
    get on() { return switchOn(); },
    get live() { return live(); },
    open: () => shopOpen(),
    front: () => { const f = frontHere(); return f ? { id: f.id, town: FS.town, door: { x: f.door.x, z: f.door.z } } : null; },
    on_(v = true) { SWITCH.on = !!v; },
    debug: { THREE, SH, APP, ID, SWITCH, FS, TUNE, FRONTS, PENS, L, BAY, AN, ROOM_ID, claimTown, drop, frontHere, enter, shopOpen },
};
