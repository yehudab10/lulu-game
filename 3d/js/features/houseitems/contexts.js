// features/houseitems — 🧭 MORE WAYS TO USE EVERYTHING (round 2, the owner: "more immersion… think creatively"): what the
// thing in her hand does depends on WHERE she is and WHO is near — discovered by trying. Each row is DATA:
//
//   { id, label (what the hand chip says the press will do — "🍳 Flip a latke"), items: [item ids | "pepper"], where: "street" | "room:<interior id>", near: a probe name (PROBES below) or null,
//     when: a calendar / clock rule (WHEN below) or null, do: an effect name (index.js / gadgets.js EFFECTS), lines: [...],
//     fx: what it LOOKS like (an action in act.js › KINDS — her gesture, the stuff that flies, the sound),
//     consume: true (the thing is used up) }
//
// The first row that matches wins; nothing matches → the item's own verbs (data.js). Add a row (+ a probe / an effect if
// it needs a new one) and nothing else changes. Nothing here pays coins; nothing holy is a prop or a punchline.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { PR } from "../cityhall/protest.js";
import { WAS } from "../cityhall/wrongaddress.js";
import { AL } from "../life/alarm.js";

export const CONTEXTS = [
    // ── ci/props, landing 2: every prop is FOR something (first: a porch / a stoop / the rain beat the pigeons) ──
    // the pan is a hat ONLY where a hat helps: the rain / the snow, a flock overhead
    { id: "panRain", label: "🍳 Pan on your head — it's pouring", fx: "WEAR", items: ["pan"], where: "street", when: "wet", do: "wearIt",
        lines: ["*the pan goes on like a helmet* — *plink plink plink* …bone dry. A lady under a newspaper stares. \"…SMART girl.\"", "*pan on, rain off* …every Bubbe on the block wants one now."] },
    { id: "panPigeons", label: "🍳 Pan on your head — pigeons above", fx: "WEAR", items: ["pan"], where: "street", near: "pigeons", do: "wearIt",
        lines: ["*pan on* — *plop… PLINK* …the pan took that one for her. Hero pan.", "*wears the pan under the pigeons* …they CAN'T get her. They're furious."] },
    // the broom sweeps a shopkeeper's stoop — he remembers (the shops' crowd: react, once a front a played day)
    { id: "broomStoop", label: "🧹 Sweep the shop's stoop", fx: "SWEEP", items: ["broom"], where: "street", near: "stoop", do: "sweepStoop",
        lines: ["*sweeps the front of {shop}* — the owner leans out: \"Nu, who sent you? …nobody? A MENSCH. I won't forget it.\"", "*sweeps {shop}'s stoop till it shines* — \"Look at that! You want a job? …I'm kidding. But I'll remember.\""] },
    // the spray bottle waters a family's porch plants — they owe her a favour (homes remembers, once a door a played day)
    { id: "sprayPlants", label: "🧴 Water their porch plants", fx: "SPRITZ", items: ["spray"], where: "street", near: "porch", do: "waterPlants",
        lines: ["*psst psst* on the {family}' geraniums — a voice through the screen door: \"Who's watering my— oh! Lulu! What a doll.\"", "*mists the {family}' porch ferns* — they perk right up. So does the curtain twitching in the window."] },
    // the rubber chicken is the best fetch toy in Brooklyn: her pet plays (features/pets — its mood)
    { id: "chickenFetch", label: "🐔 Play fetch with your pet", fx: "SQUEAK", items: ["chicken"], where: "street", near: "pet", do: "petFetch",
        lines: ["*SQUEAK* — {pet} goes BANANAS. Fetch, drop, squeak, repeat. Forever.", "*squeaks it at {pet}* — {pet} brings it back, very proud, very slobbery."] },
    // the pillow: a soft spot for her pet to flop on (pets — petted)
    { id: "pillowPet", label: "🛏️ A pillow for your pet", fx: "DROP", items: ["pillow"], where: "street", near: "pet", do: "petPillow",
        lines: ["*puts the pillow down* — {pet} circles it three times and FLOPS. Happiest animal in Brooklyn.", "*plumps the pillow for {pet}* — instant nap. Snoring. Tiny, happy snoring."] },
    // ── ci/props, part 2: the thin props get a purpose (the owner: "what purpose does Lulu have for…") ──
    // 💡 a lampshade in a chase: she freezes under it by the kerb — the cop runs right past the "lamp" (once a chase: he learns)
    { id: "lampHide", label: "💡 Be a lamp — freeze!", fx: "WEAR", wear: true, items: ["lampshade"], where: "street", near: "chase", do: "lampHide",
        lines: ["*lampshade on. Perfectly still.* — the cop runs past… stops… looks at the lamp. \"…nice lamp.\" He runs on.", "*becomes a lamp* — the cop pants right past her. \"Where'd she GO?\" The lamp says nothing. Lamps never do."] },
    // 💡 Purim: the best costume on the block (the street turns, kids cheer)
    { id: "lampPurim", label: "💡 Wear it — it's Purim!", fx: "WEAR", wear: true, items: ["lampshade"], where: "street", when: "purim", do: "purimCostume",
        lines: ["*the lampshade goes on* — \"A LAMP! Best costume on the block!\" A Bubbe gives her a hamantasch. For the LAMP.", "*Purim lamp* — three kids follow her chanting \"LAMP! LAMP!\""] },
    // 🍂 the blower clears a family's front walk (they owe her a favour — the walk gets messy again with the next wind)
    { id: "blowerWalk", label: "🍂 Clear their front walk", fx: "DRY", items: ["blower"], where: "street", near: "porch", do: "clearWalk",
        lines: ["*VRRRM* — the {family}' walk, spotless. A voice from the window: \"Lulu?! …the LEAVES! Gone! You're an angel.\"", "*blows the {family}' steps clean* — Mr. {fam1} comes out in his slippers. \"Now THAT'S a neighbour.\""] },
    // 🍂 after the rain: blow-dry herself (the rain flies off — she's dry, the street laughs)
    { id: "blowerDry", label: "🍂 Blow-dry yourself", fx: "DRY", items: ["blower"], where: "street", when: "wet", do: "line",
        lines: ["*points the blower at herself* — *FWOOSH* …dry. Mostly. Her hair is now a SCULPTURE.", "*VRRRM* — the rain flies off her in a spray. A man under an awning: \"…can I borrow that?\""] },
    // 🏆 her OWN trophy (never one taken from a house) to a kid — a gift: "now I'm a champion"
    { id: "trophyKid", label: "🏆 Give the kid your trophy", fx: "GIVE", items: ["trophy"], where: "street", near: "kid", do: "kidTrophy", consume: true,
        lines: ["*hands the kid the trophy* — \"For ME? …I lost at hopscotch TODAY. Now I'm a CHAMPION!\" Their Mommy mouths: thank you.", "*gives the kid her trophy* — the kid holds it over their head and runs a lap of the block. Twice."] },
    // 🏆 a trophy from somebody's shelf: read the plate — it says whose (the way home)
    { id: "trophyPlate", label: "🏆 Read the plate", fx: "SHOW", items: ["trophy"], where: "street", near: "plate", do: "readPlate", lines: ["*reads the plate*"] },
    // 🛒 Gelt Street's carts (wallst): the broom sweeps round a cart (the vendors remember) · a cold seltzer for the vendor
    { id: "broomCart", label: "🧹 Sweep round {vendor}'s cart", fx: "SWEEP", items: ["broom"], where: "street", near: "vendor", do: "cartSweep",
        lines: ["*sweeps round {vendor}'s cart* — \"Look at this! A girl with a BROOM on Gelt Street! The bankers walk past the mess for YEARS.\"", "*sweeps the kerb by the cart* — {vendor} leans over: \"For that? The next one's with a SMILE. A big one.\""] },
    { id: "seltzerCart", label: "🍾 A cold seltzer for {vendor}", fx: "GIVE", items: ["seltzer"], where: "street", near: "vendor", do: "cartSeltzer",
        lines: ["*pours {vendor} a seltzer* — \"Since SIX I'm yelling! You're a lifesaver. …don't tell the coffee cart.\"", "*a spritz of seltzer in a paper cup* — {vendor}: \"Ahh. THAT'S Brooklyn water. You're all right, kid.\""] },
    // 🧴 Kugel Acres (farm): mist the tilled beds — Yankel nods
    { id: "sprayBeds", label: "🧴 Water the farm beds", fx: "SPRITZ", items: ["spray"], where: "street", near: "farmBeds", do: "waterBeds",
        lines: ["*psst psst* over the beds — Yankel, from the stand: \"With a SPRAY BOTTLE? …it's the thought. The soil thanks you. So do I.\"", "*mists a row of the farm's beds* — the goats watch, deeply suspicious. Yankel tips his hat."] },
    // 🎈 her own parked car: one water balloon = a rinse (a little of the dirt off — a real wash is still the car wash)
    { id: "balloonCar", label: "🎈 Rinse your car", fx: "SPLOOSH", items: ["balloon"], where: "street", near: "myCar", do: "rinseCar", consume: true,
        lines: ["*SPLOOSH* on the windshield — a streak of clean through the dust. …it's a START.", "*lobs the balloon at her own car* — SPLOOSH. The bird thing on the hood: gone. Worth it."] },
    // ── the street ──
    { id: "blowerPigeons", label: "🍂 Blow the pigeons away", fx: "BLOW", items: ["blower"], where: "street", near: "pigeons", do: "scatterPigeons",
        lines: ["*VRRRM* — every pigeon on the block takes off at once. They'll be back. They're ALWAYS back."] },
    { id: "foodPigeons", label: "{e} Feed the pigeons", fx: "CRUMBS", items: ["rugelach", "kugel"], where: "street", near: "pigeons", do: "feedPigeons", consume: true,
        lines: ["*crumbles the {item}* — forty pigeons arrive from NOWHERE. She is their queen now.", "*one crumb* …the pigeons have formed a LINE. An orderly line. In Brooklyn."] },
    { id: "blowerPile", label: "🍂 Blow the leaf pile", fx: "BLOW", items: ["blower"], where: "street", near: "leafPile", do: "kickPile",
        lines: ["*VRRRRM* — the neighbour's raked pile is now the WHOLE street's pile. Sorry, Mr. Feldman!"] },
    { id: "pinPile", label: "🪵 Flatten the leaf pile", fx: "BONK", items: ["rollingpin"], where: "street", near: "leafPile", do: "kickPile",
        lines: ["*rolls the leaf pile flat* …a leaf pancake. Nobody asked for a leaf pancake."] },
    { id: "blowerProtest", label: "🍂 Blow their flyers", fx: "BLOW", items: ["blower"], where: "street", near: "protest", do: "line",
        lines: ["*VRRRRM* — the protest's flyers go EVERYWHERE. Three people chase them. Nobody remembers what they were protesting."] },
    { id: "pillowAlarm", label: "🛏️ Muffle that alarm", fx: "PUSH", items: ["pillow"], where: "street", near: "carAlarm", do: "muffleAlarm",
        lines: ["*stuffs the pillow against the car's grille* …WEE-oo… *mmff* …blessed silence. The whole street applauds."] },
    { id: "seltzerBonfire", label: "💦 Put out the bonfire", fx: "STEAM", items: ["seltzer", "spray"], where: "street", near: "bonfire", when: "lagbaomer", do: "line",
        lines: ["*PSSSHT* at the bonfire — FORTY kids turn round. \"…did she just— she did. She put out the FIRE.\" (Nobody is talking to her for a week.)"] },
    { id: "panLatke", label: "🍳 Flip a latke", fx: "FLIP", items: ["pan"], where: "street", near: "stall", when: "chanukah", do: "line",
        lines: ["*FLIP* — a latke, off the stall's griddle, a perfect double turn, back in the pan. The stall lady: \"…you're HIRED.\""] },
    { id: "broomPesach", label: "🧹 Sweep for Pesach", fx: "SWEEP", items: ["broom"], where: "street", when: "pesachPrep", do: "line",
        lines: ["*sweeps the kerb for Pesach* — every Bubbe on the block nods. One brings her a second broom. \"For the CORNERS.\""] },
    { id: "chickenChani", label: "🐔 Squeak for Chani", fx: "SQUEAK", items: ["chicken"], where: "street", near: "fayge", do: "line",
        lines: ["*SQUEAK* — Chani laughs so hard she falls over. \"AGAIN!\" (Fayge: \"…you're babysitting tonight. You did this.\")"] },
    { id: "challahFriday", label: "🍞 Give Fayge the challah", fx: "GIVE", items: ["challah"], where: "street", near: "fayge", when: "friday", do: "line", consume: true,
        lines: ["Fayge: \"A challah! For Shabbos! …you BOUGHT it? …it's good. It's a good one. Thank you, Lulu.\""] },
    { id: "sprayPigeons", label: "🧴 Shoo the pigeons", fx: "SPRITZ", items: ["spray"], where: "street", near: "pigeons", do: "scatterPigeons",
        lines: ["*psst psst* — the pigeons look personally offended. They leave. Slowly. Making a point."] },
    // ── inside (interior id) ──
    { id: "hatRack", label: "🎩 Hand it to the gabbai", fx: "WEAR", items: ["hat"], where: "room:shul", do: "line", consume: true,
        lines: ["*hands the black hat to the gabbai* — \"Somebody's good hat! I'll find whose. …you're a good girl, Lulu.\""] },
    { id: "trophyPhil", label: "🏆 Present it to Phil", fx: "SHOW", items: ["trophy"], where: "room:cityhall", do: "line", consume: true,
        lines: ["*presents the bowling trophy at the mic* — Pothole Phil, in tears: \"Finally. RECOGNITION.\" (The pothole vote is deferred again.)"] },
    { id: "pepperFitting", label: "🌶️ Try it like perfume", fx: "PEPPER", items: ["pepper"], where: "room:clothesShop", do: "spendPepper",
        lines: ["*tries the pepper spray like a perfume* …AAACHOO! The shop lady: \"…we have TESTERS, sweetie.\""] },
    // 🪵 the bakery (shopsBakery): help roll the dough — the baker puts a rugelach in her bag (her patience: once a while)
    { id: "pinBakery", label: "🪵 Help roll the dough", fx: "ROLL", items: ["rollingpin"], where: "room:shopsBakery", do: "bakeHelp",
        lines: ["*rolls out the dough* — Mrs. Feldman: \"Even! EVEN! Who taught you? …take a rugelach. Take. TAKE.\""] },
    // 🛏️ the jet (power): her own pillow on the long flight — a real nap (a heart if she's hurt, the food cap)
    { id: "pillowJet", label: "🛏️ Nap on your own pillow", fx: "NAP", items: ["pillow"], where: "room:powerJet", do: "jetNap",
        lines: ["*fluffs her own pillow against the window* — out like a light. Captain Bracha dims the cabin.", "*her pillow, the clouds, the hum* …the best sleep she's had all week."] },
    // 🔔 Shtick & Sons (wallst boiler room): her pan on the sales bell — forty phones cheer a sale nobody made (a bit of trouble)
    { id: "panBell", label: "🍳 Ring the sales bell", fx: "RING", items: ["pan", "rollingpin"], where: "room:wallstBoiler", do: "ringBell",
        lines: ["*BONGGG* — the whole floor jumps up: \"WHO CLOSED?!\" …nobody closed. The boss comes out of the glass office, red as a stock chart.", "*rings the bell with her {item}* — forty callers cheer, high-five, hang up on their marks… then look round. \"…wait, WHO?\""] },
    { id: "lampshadeShop", label: "💡 Try it in the mirror", fx: "WEAR", items: ["lampshade"], where: "room:clothesShop", do: "line",
        lines: ["*tries the lampshade on in the mirror* — the shop lady: \"…it's a STATEMENT. I'll give you that.\""] },
];

// ── who / what is near (her position → a target or null) ──
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || null;
const near = (p, x, z, r) => !!p && Math.hypot(p.x - x, p.z - z) < r;
export const PROBES = {
    pigeons: p => { const f = ctx.life && ctx.life.debug && ctx.life.debug.flock && ctx.life.debug.flock(""); return f && !f.away && near(p, f.x, f.z, 14) ? f : null; },
    leafPile: p => { const pl = ctx.life && ctx.life.debug && ctx.life.debug.pile && ctx.life.debug.pile(); return pl && near(p, pl.x, pl.z, 3.2) ? pl : null; },
    protest: p => { const W = PR.on || WAS.on; return W && near(p, W.x != null ? W.x : W.sp.x, W.z != null ? W.z : W.sp.z, 16) ? W : null; },
    carAlarm: p => (AL.list.length ? AL.list[0] : null),
    bonfire: p => { const it = ctx.seasons && ctx.seasons.debug && ctx.seasons.debug.items ? ctx.seasons.debug.items("bonfire").find(b => near(p, b.x, b.z, 6)) : null; return it || null; },
    stall: p => { const st = ctx.seasons && ctx.seasons.debug && ctx.seasons.debug.stands ? ctx.seasons.debug.stands().find(s => near(p, s.x, s.z, 4)) : null; return st || null; },
    /** An open shop's front door within 4 m (storefronts) → { x, z, id, name } */
    stoop: p => { if (!p || !ctx.storefronts || !ctx.storefronts.fronts) return null; for (const f of ctx.storefronts.fronts()) if (f.door && f.state === "open" && near(p, f.door.x, f.door.z, 4)) return { x: f.door.x, z: f.door.z, id: f.id, name: f.name }; return null; },
    /** A family's porch she stands at (homes: a household's door, someone lives there) → { x, z, key, name } */
    porch: p => { if (!p || !ctx.homes || !ctx.homes.householdAt) return null; const h = ctx.homes.householdAt(p.x, p.z, 3.5); return h && !h.status ? { x: h.ap.x, z: h.ap.z, key: h.id, name: h.name || h.family || "neighbours" } : null; },
    /** Her pet walking with her (features/pets) → { name } */
    pet: p => { try { const a = p && ctx.pets && ctx.pets.live && ctx.pets.live() && ctx.pets.active ? ctx.pets.active() : null; return a ? { name: a.name, id: a.id } : null; } catch (e) { return null; } },
    /** ci/props part 2 — a chasing cop within 14 m (the foot chase) → { x, z, obj, chase } */
    chase: p => { const f = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, c = f && f.chase; if (!c || !c.p || !c.p.obj) return null; const o = c.p.obj.position; return near(p, o.x, o.z, 14) ? { x: o.x, z: o.z, obj: c.p.obj, chase: c } : null; },
    /** A kid of homes' crowd within 2.6 m, by day — only for a thing that's HERS (never something taken from a house) */
    kid: (p, it) => { if (!p || !it || it.stolen || (ctx.atmos && ctx.atmos.night > 0.5)) return null; const peds = ctx.homes && ctx.homes.debug && ctx.homes.debug.CR && ctx.homes.debug.CR.peds || []; let b = null, bd = 2.6; for (const q of peds) { if (q.look !== "kid" || q.x == null) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = q; } } return b ? { x: b.x, z: b.z, ped: b, name: "the kid" } : null; },
    /** A thing taken from a family whose door still stands (its plate / label says whose) → { key, name } */
    plate: (p, it) => { if (!it || !it.stolen || !it.from || !ctx.homes || !ctx.homes.household) return null; const h = ctx.homes.household(it.from); return h && !h.status ? { key: h.id, name: h.name || h.family || "a family", street: h.street || "" } : null; },
    /** A Gelt Street vendor at a cart within 3 m (wallst's kerb carts, out in the light hours) → { x, z, kind, name } */
    vendor: p => { const O = ctx.wallst && ctx.wallst.debug && ctx.wallst.debug.out && ctx.wallst.debug.out.OUT; if (!p || !O || !O.vendors || !O.vendors.length) return null; for (const v of O.vendors) { if (!v.p || !v.p.obj || !v.p.obj.visible || !v.p.obj.parent) continue; v.p.obj.getWorldPosition(_w); if (near(p, _w.x, _w.z, 3)) return { x: _w.x, z: _w.z, kind: v.c.kind, name: VENDOR[v.c.kind] || "the vendor" }; } return null; },
    /** Kugel Acres' tilled beds within 5 m (features/farm) → { x, z, i } */
    farmBeds: p => { try { if (!p || !ctx.farm || !ctx.farm.on || !ctx.farm.at(160)) return null; for (const b of ctx.farm.plots()) { const w = b.world(); if (w && near(p, w.x, w.z, 5)) return { x: w.x, z: w.z, i: b.i }; } } catch (e) { /* */ } return null; },
    /** Her own car, parked, within 4 m (the one she got out of — not the minivan, not a borrowed one) → { x, z, key } */
    myCar: p => { const f = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, s = f && f.car && f.car.stub; if (!s || f.car.key !== "lulu" || !ctx.car || !ctx.car.skinKey || !near(p, s.x, s.z, 4)) return null; return { x: s.x, z: s.z, key: ctx.car.skinKey }; },
    fayge: p => { const f = ctx.family && ctx.family.fayge; return f && near(p, f.x, f.z, 3) ? f : null; },
};
const _w = new THREE.Vector3();
const VENDOR = { knish: "Moe", coffee: "Esti", shine: "Shloimy", news: "Faigy" };
export const WHEN = {
    purim: () => !!(ctx.seasons && ctx.seasons.is("purim")),
    wet: () => !!(ctx.atmos && (ctx.atmos.weather === "rain" || ctx.atmos.weather === "snow")),
    lagbaomer: () => !!(ctx.seasons && ctx.seasons.is("lagBaomer")),
    chanukah: () => !!(ctx.seasons && ctx.seasons.is("chanukah")),
    pesachPrep: () => !!(ctx.seasons && (ctx.seasons.is("pesachPrep") || ctx.seasons.is("erevPesach"))),
    friday: () => !!(ctx.seasons && ctx.seasons.is("friday")),
    shabbos: () => !!(ctx.seasons && ctx.seasons.is("shabbos")),
};

/** The first row that fits the thing in hand here: { row, target } | null. where: "street" | "room:<id>". */
export function matchContext(itemId, where, force = null, it = null) {
    const p = herPos();
    for (const row of CONTEXTS) {
        if (!row.items.includes(itemId)) continue;
        if (row.where !== where) continue;
        if (force && force.context && force.context !== row.id) continue;
        if (row.when && !(force && force.when) && !(WHEN[row.when] && WHEN[row.when]())) continue;
        let target = true;
        if (row.near) { target = force && force.near ? force.near : (PROBES[row.near] ? PROBES[row.near](p, it) : null); if (!target) continue; }
        return { row, target };
    }
    return null;
}
