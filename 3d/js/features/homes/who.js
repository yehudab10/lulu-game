// features/homes — 👪 WHO LIVES HERE (roadmap 71 a; the owner 2026-12-20: "while houses can have different layouts, they're all
// similar with props and people"). life.js knows a household's two TRAITS and its schedule; this is the rest of who they
// are — pure from the door's stable id (`town:lx:lz`) + the family (index.js family()) + the traits, so the same house is
// the same house on every visit and on a friend's screen:
//
//   stage    where they are in life: newlyweds · a young family · a family · a big family · Bubbe on her own · three
//            generations under one roof
//   trade    what the main grown-up does for a living (a plumber's hall has his toolbox, a baker's kitchen her trays) —
//            leans on the traits (handy → the trades, bakers → the bakery…)
//   money    tight · comfortable · well-off (a new-build leans well-off, a basement tight)
//   hobby    what fills a shelf: snow globes, clocks, model trains, teapots, puzzles, knitting, a fish tank, a birdcage…
//   state    how the house is right now: settled · just moved in (boxes) · mid-renovation (a ladder, a dust sheet) ·
//            spotless · lived-in (piles)
//   teen     a kid old enough to have a teenager's room (posters, headphones, a "KNOCK FIRST" sign)
//
// Nothing holy is a prop, a gag or a reward: no trade, hobby or thing here is one. Read by house.js (what's in the house),
// the residents' looks + lines, and other features through ctx.homes.who(id) (features/secrets picks its houses by it).
import { hash, rngOf } from "./life.js";

/** Trades (label, the things they bring home — dress.js draws them, by id; leaning on a trait ×4). */
export const TRADES = {
    plumber: { label: "a plumber", trait: "handy", look: { Top: "#1565C0", Bottom: "#1565C0" } },
    electrician: { label: "an electrician", trait: "handy", look: { Top: "#F9A825", Bottom: "#37474F" } },
    contractor: { label: "a contractor", trait: "handy", look: { Top: "#E65100", Bottom: "#5D4037" } },
    baker: { label: "a baker", trait: "bakers", look: { Top: "#FFFFFF", Bottom: "#8D6E63" } },
    caterer: { label: "a caterer", trait: "hosts", look: { Top: "#FFFFFF", Bottom: "#212121" } },
    musicTeacher: { label: "a music teacher", trait: "musical", look: { Top: "#7E57C2", Bottom: "#263238" } },
    weddingBand: { label: "a wedding-band keyboardist", trait: "musical", look: { Top: "#212121", Bottom: "#212121" } },
    teacher: { label: "a teacher", trait: "learners", look: { Top: "#90A4AE", Bottom: "#37474F" } },
    taxi: { label: "a car-service driver", trait: "travellers", look: { Top: "#FFEB3B", Bottom: "#263238" } },
    travelAgent: { label: "a travel agent", trait: "travellers", look: { Top: "#4FC3F7", Bottom: "#37474F" } },
    accountant: { label: "an accountant", trait: "games", look: { Top: "#ECEFF1", Bottom: "#37474F" } },
    nurse: { label: "a night-shift nurse", trait: "nightOwls", look: { Top: "#80CBC4", Bottom: "#80CBC4" } },
    dentist: { label: "a dentist", trait: "neat", look: { Top: "#E0F7FA", Bottom: "#455A64" } },
    salesman: { label: "a car salesman", trait: "loud", look: { Top: "#C62828", Bottom: "#212121" } },
    programmer: { label: "a programmer (works from home)", look: { Top: "#546E7A", Bottom: "#37474F" } },
    shopkeeper: { label: "runs a little shop", look: { Top: "#6D4C41", Bottom: "#263238" } },
    tailor: { label: "a tailor", look: { Top: "#AD1457", Bottom: "#263238" } },
    florist: { label: "a florist", look: { Top: "#66BB6A", Bottom: "#3E2723" } },
    mechanic: { label: "a mechanic", look: { Top: "#455A64", Bottom: "#455A64" } },
    realtor: { label: "a real-estate agent", look: { Top: "#1A237E", Bottom: "#1A237E" } },
    retired: { label: "retired (busier than ever)", look: null },
};
export const TRADE_IDS = Object.keys(TRADES);
export const HOBBIES = {
    snowglobes: "snow globes from everywhere", clocks: "clocks (every one a different time)", trains: "a model railway",
    teapots: "teapots", puzzles: "jigsaw puzzles", knitting: "knitting", fish: "a fish tank", bird: "a budgie",
    plants: "house plants (a jungle)", chess: "chess", radios: "old radios", photos: "photography",
};
export const HOBBY_IDS = Object.keys(HOBBIES);
export const STATES = { settled: "settled", moving: "just moved in", reno: "mid-renovation", spotless: "spotless", lived: "lived-in" };

/** Who lives behind this door (pure). home: { key, cast, traits? } (life.js identity() fills the traits). */
export function whoOf(home, htype = null) {
    if (!home || !home.key) return null;
    if (home.who && home.who.k === home.key) return home.who;
    const R = rngOf(hash(home.key + ":who")), cast = home.cast || [], traits = home.traits || [];
    const has = k => cast.includes(k);
    const kids = cast.filter(k => k === "boy" || k === "girl").length, little = kids + (has("baby") ? 1 : 0), parents = has("mom") || has("dad");
    const stage = has("bubbe") && !parents ? "bubbe" : has("bubbe") ? "three" : !little ? "newlyweds" : little >= 3 ? "big" : has("baby") && kids <= 1 ? "young" : "family";
    // the trade: the traits pull their own trades (×4), the rest share what's left; Bubbe on her own is usually retired
    const w = {};
    for (const id of TRADE_IDS) w[id] = TRADES[id].trait ? (traits.includes(TRADES[id].trait) ? 4 : 0.35) : 1;
    w.retired = stage === "bubbe" ? 14 : 0.2;
    if (stage === "newlyweds") { w.programmer += 1; w.dentist += 0.5; w.realtor += 0.5; }
    const trade = wpick(w, R);
    const mw = { tight: 1, comfortable: 2, wellOff: 0.8 };
    if (htype === "newbuild") { mw.wellOff += 2.5; mw.tight = 0.2; }
    if (htype === "basement" || htype === "starter") { mw.tight += 2; mw.wellOff = 0.15; }
    if (["dentist", "realtor", "salesman", "accountant"].includes(trade)) mw.wellOff += 1;
    const money = wpick(mw, R);
    const hobby = HOBBY_IDS[Math.floor(R() * HOBBY_IDS.length)];
    const sw = { settled: 4, moving: stage === "newlyweds" || htype === "starter" ? 3 : 0.3, reno: traits.includes("handy") ? 2.5 : 0.6, spotless: traits.includes("neat") ? 4 : 0.4, lived: stage === "big" || traits.includes("loud") ? 3 : 1 };
    const state = wpick(sw, R);
    // ages: the boy / the girl 5–16 (a teenager's room from 13)
    const ages = {};
    for (const k of ["boy", "girl"]) if (has(k)) ages[k] = 5 + Math.floor(R() * 12);
    const teen = Object.keys(ages).find(k => ages[k] >= 13) || null;
    return { k: home.key, stage, trade, money, hobby, state, ages, teen, label: TRADES[trade].label };
}
function wpick(w, R) {
    const ks = Object.keys(w).filter(k => w[k] > 0), tot = ks.reduce((a, k) => a + w[k], 0);
    let r = R() * tot;
    for (const k of ks) { r -= w[k]; if (r < 0) return k; }
    return ks[ks.length - 1];
}
