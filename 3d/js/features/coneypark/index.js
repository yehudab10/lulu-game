// features/coneypark — 🎢 the rides and the games of Coney Island (roadmap 50, ci/coneypark): THE KRECHTZER (coaster.js on
// track.js), THE GANTZE WHEEL (wheel.js), THE GREAT HERRING DASH, BAGEL TOSS and FINK'S FINEST JUNK (booths.js on rules.js).
// Each stands on its plot of the place (ctx.coney.addAttraction, features/coney/layout.js), built when she's there and freed
// when she leaves. No switch of its own: no Coney Island (coney/data.js › SWITCH), no rides.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import * as coaster from "./coaster.js";
import * as wheel from "./wheel.js";
import { skee, rings, fink } from "./booths.js";
import * as K from "./kit.js";
import { picture, printNo } from "./print.js";
import * as lot from "./lot.js";

// (dx, dz: the ride's own frame on its plot — its front line where people stand comes to the plot's front)
const RIDES = [["coaster", "coaster", coaster, 8], ["wheel", "slow", wheel, 5], ["skee", "skee", skee, 0], ["rings", "rings", rings, 0], ["fink", "prizes", fink, 0], ["lot", "extra", lot, 0]];
on("boot", () => {
    if (!ctx.coney || !ctx.coney.addAttraction) return;
    for (const [id, plot, mod, dz] of RIDES) if (id !== "lot" || !(ctx.works && ctx.works.debug.SWITCH.on)) ctx.coney.addAttraction({          // (the empty plot is features/works': what she builds there)
        id, plot, models: ["npcMan", "npcKid", "npcWoman"],
        *build(group, P, kit) { K.hookSeats(); K.keepShared(); const g = new THREE.Group(); g.position.z = dz; group.add(g); if (mod.debug) mod.debug.kit = kit; const w = mod.build(g, kit); if (w && w.next) yield* w; g.updateMatrixWorld(true); for (const [x, z, r, kind, tall] of mod.solids || []) kit.solid(x, z + dz, r, kind, tall); },
        update(dt, t, kit) { if (kit.dist < 260) mod.update(dt, K.now(id === "skee" ? "dash" : id), kit); },
        actions: mod.actions.map(a => Object.assign({}, a, { z: a.z + dz })),
        dispose() { mod.dispose(); },
    });
});
on("boot", () => picture());          // (her print is decoded before she walks into her house)
hook("tick", dt => { K.tickHow(); if (ctx.coney && ctx.coney.root && ctx.coney.root()) K.tickClock(dt || 0); });

ctx.coneypark = { picture, printNo, debug: { K, coaster: coaster.debug, wheel: wheel.debug, talk: coaster.talk, photo: coaster.lookPhoto, sit: wheel.ride, skee, rings, fink } };
