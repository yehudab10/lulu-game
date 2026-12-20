// features/react/known.js — 🪪 THE NAME AUDIT (the coordinator, 2026-12-07: "a player who hears 'Moti's canned sauce' and
// then meets Shloimy at the counter sees two different worlds"). Every cast member who IS someone the game already has
// takes that person's name, place and look FROM THAT FEATURE'S DATA (read here, not retyped). Where a role differs per
// town (the pizza server, the teller, the realtor, the bakery, the hospital) it's MIDWOOD's (where Lulu lives).
// Two kinds of source:
//   KNOWN[id] = { src, get() → { name, at?, key?, colors? } } — an exported record, read live and laid over CAST at load;
//   TEXT[id]  = { src, file (under features/, no .js), name } — a person who exists only inside a room builder (not exported): the name is kept in
//               cast.js and the `react` test checks the file still says `name: "<that name>"`.
// ids never change (saves keep working); only what's shown does. The table: 3d/docs/next/ci-react.md › The name audit.
import { CAST } from "./cast.js";
import { ROOMS, BLACK } from "../shops/data.js";
import { BAR, NAME as HOTEL } from "../hotel/data.js";
import { BANKS } from "../bank/data.js";
import { SHELDON } from "../lanes/data.js";
import { SAL } from "../dealers/data.js";
import { REALTORS } from "../realestate/data.js";
import { TOWNS } from "../cityhall/data.js";
import { CAST as SEM } from "../sem/data.js";
import { NAMES as PLACES } from "../places/data.js";
import { CAPTAIN, STORY } from "../power/data.js";
import { PLACES as IL } from "../ilhotel/data.js";
import { ORGS } from "../community/lines.js";

/** "Sid (the bar)" → "Sid": a person's name without the role in brackets. */
export const bare = s => String(s || "").replace(/\s*\(.*\)\s*$/, "").trim();
/** The other features' material names (Shirt / Pants) → the town models' (Top / Bottom). */
const town = c => { const o = {}; for (const k in c || {}) o[k === "Shirt" ? "Top" : k === "Pants" ? "Bottom" : k] = c[k]; return o; };

export const KNOWN = {
    moti: { src: "shops/data.js › ROOMS.pizza.midwood.server", get: () => { const R = ROOMS.pizza.midwood; return { name: R.server.name, at: R.name, key: R.server.key, colors: R.server.colors }; } },
    rubin: { src: "shops/data.js › ROOMS.bakery.midwood.server", get: () => { const R = ROOMS.bakery.midwood; return { name: R.server.name, at: R.name, key: R.server.key, colors: R.server.colors }; } },
    shmerel: { src: "shops/data.js › BLACK.name", get: () => ({ name: BLACK.name.split("'")[0], at: "his van " + (BLACK.where.midwood || "") }) },
    lenny: { src: "hotel/data.js › BAR", get: () => ({ name: bare(BAR.name), at: `${HOTEL.replace(/^The /, "the ")}'s bar`, colors: town(BAR.colors) }) },
    teller: { src: "bank/data.js › BANKS.midwood.teller", get: () => ({ name: BANKS.midwood.teller, at: `the bank (${BANKS.midwood.short})`, colors: { Top: BANKS.midwood.tellerColor } }) },
    sheldon: { src: "lanes/data.js › SHELDON", get: () => ({ name: SHELDON.name, key: SHELDON.key, colors: town(SHELDON.colors) }) },
    sal: { src: "dealers/data.js › SAL", get: () => ({ name: SAL.name, colors: SAL.colors }) },
    lefkowitz: { src: "realestate/data.js › REALTORS.midwood", get: () => ({ name: REALTORS.midwood.name, at: REALTORS.midwood.firm, key: "npcMan", colors: REALTORS.midwood.colors }) },
    eimBayit: { src: "sem/data.js › CAST.eim", get: () => ({ name: bare(SEM.eim.name), colors: town(SEM.eim.colors) }) },
    ostrow: { src: "power/data.js › CAPTAIN", get: () => ({ name: CAPTAIN.name }) },
    ruchie: { src: "ilhotel/data.js › PLACES.ruchie.aunt", get: () => ({ name: IL.ruchie.aunt.name, colors: town(IL.ruchie.aunt.colors) }) },
    ima: { src: "community/lines.js › ORGS.ima", get: () => ({ name: ORGS.ima.name }) },
    // the PLACE is read; the person is the room's (TEXT below)
    drFeh: { src: "places/data.js › NAMES.midwood.hospital (+ interiors/hospital.js › doctor)", get: () => ({ name: "The doctor", at: PLACES.midwood.hospital.name }) },
    // her look only: the mayor's NAME stays "The mayor" — react's mayor asks for a crooked favour, and Midwood's mayor's
    // name is a pun on a real one (cityhall/data.js › MIDWOOD_MAYOR); a corruption story never hangs on it (no real politics)
    mayor: { src: "cityhall/data.js › TOWNS.midwood.mayor (look; name withheld)", look: true, get: () => ({ name: "The mayor", at: TOWNS.midwood.name, colors: TOWNS.midwood.mayor.colors }) },
};
export const TEXT = {
    sol: { src: "interiors/bar.js › bartender", file: "interiors/bar", name: "Sol" },
    schlomo: { src: "interiors/bar.js › bouncer", file: "interiors/bar", name: "Big Schlomo" },
    pomerantz: { src: "interiors/police.js › deskcop (+ connect/data.js › PEOPLE.desk)", file: "interiors/police", name: "Officer Pomerantz" },
    teitelbaum: { src: "cityhall/lobby.js › CLERK_LOOKS.permits", file: "cityhall/lobby", name: "Mr. Stempler" },
    tuvia: { src: "coach/index.js › PEOPLE.tuvia", file: "coach/index", name: "Tuvia" },
    gabbai: { src: "shul/room.js › gabbai", file: "shul/room", name: "The gabbai" },
    rebbetzin: { src: "shul/room.js › rebb", file: "shul/room", name: "The rebbetzin" },
    drFeh: { src: "interiors/hospital.js › doctor", file: "interiors/hospital", name: "The doctor" },
    // (she was react's own until careers' reporter gave her a desk: the Midwood Shmooze's newsroom, 2026-12-16)
    kvetchman: { src: "careers/reporter.js › ROW.who (the Shmooze's newsroom)", file: "careers/reporter", name: "Yenta Kvetchman" },
    // (react's own until careers gave him his day at the precinct — coffee, the desk, the board, rounds: 2026-12-20)
    knish: { src: "careers/colleagues.js › CREW.police (the precinct, by the hour)", file: "careers/colleagues", name: "Officer Knish" },
};

/** Lay the existing records over the cast (once, at load) and give the walk-up figure their look. */
export function applyKnown(LOOKS) {
    for (const id in KNOWN) {
        if (!CAST[id]) continue;
        let k; try { k = KNOWN[id].get(); } catch (e) { continue; }
        if (!k) continue;
        if (k.name) CAST[id].name = k.name;
        if (k.at) CAST[id].at = k.at;
        if (LOOKS && k.colors) LOOKS[id] = [k.key || (LOOKS[id] && LOOKS[id][0]) || "npcMan", Object.assign({}, (LOOKS[id] || [])[1], k.colors)];
    }
}
/** The audit, as rows: { id, name, src } ("new" when nobody else has this person). */
export function audit() {
    return Object.keys(CAST).map(id => ({ id, name: CAST[id].name, src: (KNOWN[id] && KNOWN[id].src) || (TEXT[id] && TEXT[id].src) || "new" }));
}
