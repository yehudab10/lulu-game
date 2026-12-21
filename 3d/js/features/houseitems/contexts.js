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
    fayge: p => { const f = ctx.family && ctx.family.fayge; return f && near(p, f.x, f.z, 3) ? f : null; },
};
export const WHEN = {
    wet: () => !!(ctx.atmos && (ctx.atmos.weather === "rain" || ctx.atmos.weather === "snow")),
    lagbaomer: () => !!(ctx.seasons && ctx.seasons.is("lagBaomer")),
    chanukah: () => !!(ctx.seasons && ctx.seasons.is("chanukah")),
    pesachPrep: () => !!(ctx.seasons && (ctx.seasons.is("pesachPrep") || ctx.seasons.is("erevPesach"))),
    friday: () => !!(ctx.seasons && ctx.seasons.is("friday")),
    shabbos: () => !!(ctx.seasons && ctx.seasons.is("shabbos")),
};

/** The first row that fits the thing in hand here: { row, target } | null. where: "street" | "room:<id>". */
export function matchContext(itemId, where, force = null) {
    const p = herPos();
    for (const row of CONTEXTS) {
        if (!row.items.includes(itemId)) continue;
        if (row.where !== where) continue;
        if (force && force.context && force.context !== row.id) continue;
        if (row.when && !(force && force.when) && !(WHEN[row.when] && WHEN[row.when]())) continue;
        let target = true;
        if (row.near) { target = force && force.near ? force.near : (PROBES[row.near] ? PROBES[row.near](p) : null); if (!target) continue; }
        return { row, target };
    }
    return null;
}
