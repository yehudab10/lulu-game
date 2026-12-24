// features/ilstreet/data.js — every switch, number and place of ISRAEL'S STREETS (roadmap 109, ci/il-street): 🧆 the falafel
// war on Yaffo, 🚪 the few real shops behind painted doors, ❄️ one flake. Pure data (the guarded `location` read below aside):
// Node reads it for the money table (scripts/money-benchmark.mjs) and the rules test.

/** THE SWITCHES (`?falafel=0` / `?ilshops=0` / `?ilweather=0` for a page). A test page: only with `&enable=…ilstreet…`. */
export const SWITCH = { falafel: true, shops: true, weather: true };
{
    const Q = typeof location !== "undefined" ? location.search : "", P = new URLSearchParams(Q);
    const off = /[?&]test\b/.test(Q) && !/[?&]enable=[^&]*\bilstreet\b/.test(Q);
    for (const [k, q] of [["falafel", "falafel"], ["shops", "ilshops"], ["weather", "ilweather"]]) {
        const v = P.get(q);
        SWITCH[k] = v === "1" || v === "on" ? true : v === "0" || v === "off" ? false : !off;
    }
}

// ── 🧆 THE FALAFEL WAR ──
/** Where (Jerusalem's local metres; the frame of a stand: `r` = to the RIGHT as you look at it from the street, `n` = out of
 *  the shop toward the street). SHMALAFEL stands in front of the painted shop of that name by the City Hall tram stop
 *  (towns/jerusalem.js, Yaffo's east side); THE OTHER stands straight across the tracks, on the empty face before City Hall:
 *  Rafi put it there so he'd see his brother every day. */
export const STANDS = {
    s: { id: "s", x: 13.45, z: 50.2, nx: -1, nz: 0, rx: 0, rz: 1 },
    r: { id: "r", x: -13.45, z: 53.4, nx: 1, nz: 0, rx: 0, rz: -1 },
    o: { id: "o", x: -121.0, z: -158.4, nx: 1, nz: 0, rx: 0, rz: -1 },          // (the OLD stand on Agrippas, behind its shutter: hers, if she opens it. The street lamp at z -154 stays out of the lens: ≥ 4 m to its side)
};
/** Their mother's chair: outside her building on Agrippas (the emptiest street), under the shutter of the OLD stand. */
export const SAVTA = { x: -118.2, z: -150, face: Math.PI / 2 };

/** The six tubs along the counter, left to right as you look at the stand. */
export const TUBS = ["tahini", "salad", "pickle", "cabbage", "harissa", "chips"];

export const SHIFT = {
    line: 6,                    // customers in a shift (two more if she out-shouts the other side)
    free: 10,                   // shifts a real day before the street has eaten (then earn's own slope: each one a little thinner)
    wage: 6, tip: 6,            // coins a served customer: the wage + up to `tip` for getting it right and fast
    redo: 4,                    // an order handed back: the brother takes the pita out of her pay
    clean: 12,                  // every order right
    back: 0.45,                 // below this score the customer hands it back
    mins: 2.6,                  // a shift with the walk and the talking (the money table)
};
/** What the crooked road pays and costs. Found out = the brother wants back EVERY coin she made on the side since the last
 *  time it blew over (`dirty`), and she's out until it's mended. */
export const SIDE = {
    spy: 45, twice: 45,         // told one brother the other's secret · told the other one about it too
    swap: 100,                  // the signs swapped at night: the losing brother's envelope in the morning
    recipe: 140,                // the tahini page, sold once
    found: [0.05, 0.13],        // the chance an errand like that comes out: at no heat · more for each point of heat
    heat: { spy: 1, twice: 1.6, swap: 1.6, recipe: 2 }, cool: 0.8,        // …and how much an honest shift cools it
    sorry: 40,                  // the flowers for their mother (what mending it costs)
    mendMins: 5,
};
/** Her own stand: the losing brother's, bought (he sits down for the first time in nineteen years), or a third one between them. */
export const OWN = {
    third: 650, buy: 900, bossAt: 4,        // a brother sells once he's this far behind
    cost: 4, rent: 14, wages: 0, base: 9, fair: 13, slope: 0.9, cap: 10,      // a portion's cost · the pitch · customers at the fair price
    prices: [10, 13, 16, 20], stocks: [6, 9, 14, 20], tip: 4,
    recipe: 1,                  // …customers more with the good tahini
    mins: 3.2, inspector: 0.2, fine: 110,
};
/** Who's winning: −5 (Rafi) … +5 (Prosper). A good shift moves it, a night's work moves it a lot; the queues show it. */
export const LEAD = { max: 5, shift: 0.7, duel: 0.35, swap: 2.4, recipe: 1.2, drift: 0.25 };
/** What each of them eats up of her day: the street empties on Shabbos; hours by Israel's sky. */
export const HOURS = { open: 7, close: 23.5 };
