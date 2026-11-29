// features/repairs — the first RECIPES: who comes to put each kind of damage right (ci/repairs). Any feature can add its
// own with ctx.repairs.add(kind, recipe) — see index.js. Existing models only: the plain van / truck, the townsfolk
// models (npcMan / npcWoman) in work colours. Lines are bubbles over the crew, seeded from the record's key.
import { ctx } from "../../core/ctx.js";
import { easeParked, restoreParked, restoreTaken } from "../town/parked.js";
import { models, cloneWithColors } from "../../models.js";
import { rakePile, restorePile } from "../life/wind.js";

const VEST = { Shirt: "#FF6F00", Pants: "#37474F" }, WATER = { Shirt: "#1565C0", Pants: "#263238" }, SUIT = { Shirt: "#FAFAFA", Pants: "#212121" };
const inMidwood = () => !!(ctx.town && ctx.town.active && ctx.town.id === "midwood");

export function registerRecipes(api) {
    const streets = () => ctx.streets || {};

    // 🚒 a fire hydrant: it sprays until the water department's van comes and a worker with a wrench shuts it off
    api.add("hydrant", {
        dur: 360, lead: 120,
        vehicle: { model: "van" }, models: ["npcMan"],
        crew: () => [{ model: "npcMan", colors: WATER, role: "work" }],
        near: r => { if (streets().keepSpray) streets().keepSpray(r.key); },
        fix: r => { if (streets().restoreProp) streets().restoreProp(r.key); },
        lines: {
            arrive: ["Water Department! Who opened the hydrant?", "Free car wash is CLOSED, folks.", "Somebody call in a geyser?"],
            work: ["Righty-tighty… righty-tighty…", "Half of Lakewood's water bill, right here.", "You know how many kids this hydrant's cooled off? And you HIT it."],
            again: ["Seriously?! I'm STANDING right here!", "Again? I just tightened it!"],
            done: ["Good as new. Don't do it again.", "Shut off. You're welcome, America."],
        },
    });

    // 📮 knocked-over street props (a mailbox, a trash can, a newspaper box, a fence, a fruit stand, a phone booth):
    // a city truck and a worker set it back up (the fruit stand: its vendor, who has OPINIONS)
    const NAMES = { mailbox: "mailbox", trashcan: "trash can", newsbox: "newspaper box", fence: "fence", fruitstand: "stand", phonebooth: "phone booth" };
    api.add("prop", {
        dur: 420, lead: 120,
        vehicle: { model: "truck" }, models: ["npcMan"],
        crew: r => r.data && r.data.kind === "fruitstand"
            ? [{ model: "npcMan", colors: { Shirt: "#2E7D32", Pants: "#3E2723" }, role: "work" }]
            : [{ model: "npcMan", colors: VEST, role: "work" }, { model: "npcMan", colors: VEST, role: "watch" }],
        fix: r => { if (streets().restoreProp) streets().restoreProp(r.key); },
        lines: {
            arrive: r => r.data && r.data.kind === "fruitstand"
                ? ctx.repairs.seedPick(r.key, ["My melons! My beautiful melons!", "Who drives THROUGH a fruit stand?!", "Insurance won't believe this. Again."])
                : ctx.repairs.seedPick(r.key, [`City works. Somebody flattened a ${NAMES[r.data && r.data.kind] || "thing"}.`, `Another ${NAMES[r.data && r.data.kind] || "one"}? Third this week.`, "Cones out, Morty. Cones out."]),
            work: ["Lift with your legs, Morty.", "I'm supervising. It's a skill.", "Bolts. Where are the bolts.", "Union break in five."],
            again: ["We're STANDING here! With a TRUCK!", "Lady, we JUST put that up!"],
            done: ["Back on its feet.", "There. Like it never happened. Like it ALWAYS never happens."],
        },
    });

    // 🚗 a parked car she shoved: its owner comes back from wherever he was and puts it back where it was
    // (in Midwood: with a neighbour or two "helping" — five watching, one working, the People's Repair Brigade way)
    api.add("parked", {
        dur: 150, lead: 55,
        vehicle: null, models: ["npcMan", "npcWoman"],
        crew: r => inMidwood()
            ? [{ model: "npcMan", colors: SUIT, role: "work" }, { model: "npcMan", colors: VEST, role: "watch" }, { model: "npcWoman", role: "watch" }]
            : [{ model: "npcMan", colors: SUIT, role: "work" }],
        // (no truck: the owner walks up from down the block — the "door" is a few metres along the kerb)
        park: (r, P) => { const pk = ctx.repairs.pt(r.at && r.at.park, r.at && r.at.town) || P; const h = pk.h; return { x: pk.x + Math.sin(h) * 6, z: pk.z + Math.cos(h) * 6, h }; },
        spot: (r, P) => { const pk = ctx.repairs.pt(r.at && r.at.park, r.at && r.at.town); return pk ? { x: pk.x - Math.cos(pk.h) * 1.6, z: pk.z + Math.sin(pk.h) * 1.6 } : { x: P.x, z: P.z }; },
        work: (r, f) => easeParked(r.key, Math.min(1, f * 1.15)),
        fix: r => restoreParked(r.key),
        lines: {
            arrive: ["My car! I was gone FIVE minutes!", "Who moves a parked car? Who DOES that?", "The alarm, the alarm, I'm coming!"],
            work: ["Push… push… a little more…", "In Midwood we park by FEEL.", "Exactly where it was. To the inch.", "Don't help. Everybody's helping. Nobody's helping."],
            again: ["AGAIN?! I'm standing NEXT to it!", "This is a parked car! PARKED!"],
            done: ["There. Exactly where it was.", "And it STAYS there."],
        },
    });

    // 🅿️ a parked car she drove off in: the spot stays empty until somebody else parks there — a car pulls in, sits, and
    // is simply part of the street again (no crew: a driver who's run inside)
    api.add("parkgone", {
        dur: 480, lead: 70,
        vehicle: { model: "sedan", build: r => { const m = models[(r.data && r.data.model) || "sedan"] || models.sedan; return m ? cloneWithColors(m, r.data && r.data.paint ? { Paint: r.data.paint } : null) : null; } },
        models: ["sedan"],
        crew: () => [],
        park: r => r.at.park,
        // (from the moment it's parked it IS the street's car: at until the town's own takes over, this one goes)
        step: (r, sc, t, T) => { if (sc.veh && t >= T.F) sc.veh.visible = false; },
        fix: r => restoreTaken(r.key),
        lines: {},
    });

    // 🍂 a raked leaf pile she burst: the neighbour who raked it rakes it again — and complains the whole time
    api.add("leaves", {
        dur: 240, lead: 60,
        vehicle: null, models: ["npcMan"],
        crew: () => [{ model: "npcMan", colors: { Shirt: "#795548", Pants: "#33691E" }, role: "work" }],
        park: (r, P) => ({ x: P.x + Math.sin(P.h) * 6, z: P.z + Math.cos(P.h) * 6, h: P.h }),
        work: (r, f) => rakePile(r.key, f),
        fix: r => restorePile(r.key),
        lines: {
            arrive: ["I raked that. For an HOUR.", "Every year. EVERY year somebody jumps in it."],
            work: ["One leaf… two leaves… my back…", "My son-in-law said get a leaf blower. A blower! In THIS economy.", "They're not your leaves. They're MY leaves."],
            again: ["I'm STILL RAKING IT!", "Oh, come ON."],
            done: ["There. Now NOBODY touch it.", "A masterpiece. For the pickup."],
        },
    });
}
