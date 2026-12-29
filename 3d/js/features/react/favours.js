// features/react/favours.js — 🤝 FAVOURS + DEBTS (landing 5; the data + the pure rules, tested in reactrules). The general
// form of what power does today: every person has a short list of things THEY can really do, each wired to a hook the
// game already has (index.js › DO runs them — a favour can only be one of these kinds):
//   waive  { where, max }   → connect's one waiting offer: that place's next charge ≤ max, on the house (interiors engine,
//                             coach, … already ask ctx.connect.waive)
//   open   { where, pct }   → connect's "open" offer (Sal's haggle opens under the sticker)
//   heat   {}               → ctx.law.clearHeat (an alibi / a cop looks away: the chase ends; warrants stay on file)
//   ticket { max }          → ctx.cameras.lose (one open camera ticket owed ≤ max goes away)
//   boost  { boost }        → ctx.perks.give (fed · rested · coffee · lowkey — what a kugel, a couch, a coffee, a cop who
//                             doesn't look are)
//   flag   { flag }         → a one-shot react flag another talk asks (the bouncer's door, the Permits window's stamp)
// NO COINS OUT (golden rule 5): no kind pays her; a waive / open only lowers a charge she was going to pay anyway, and
// connect keeps ONE such offer at a time. Every favour is ONE-SHOT per debt (asking spends what they owe) AND has a
// cooldown (`cd` played days) — reactrules proves both.
// She EARNS a favour (S.owe[id] > 0) by what she does for them: a situation branch's `owe`, a secret she kept for them, a
// hush she let slide; she OWES (S.owe[id] < 0) when they did one for her (a hush, a rent covered back) — and they CALL IT IN.

export const KINDS = ["waive", "open", "heat", "ticket", "boost", "flag"];

export const FAVOURS = {
    pomerantz: [{ id: "fine", label: "Lose one small fine", do: "waive", where: "police", max: 120, cd: 7 }],
    knish: [{ id: "look", label: "Look the other way for a while", do: "boost", boost: "lowkey", cd: 5 }],
    ostrow: [{ id: "ticket", label: "Lose a camera ticket", do: "ticket", max: 150, cd: 14 }],
    sal: [{ id: "price", label: "A price below the one on the car", do: "open", where: "sal", pct: 0.05, cd: 14 }],
    sol: [{ id: "round", label: "A drink on the house", do: "waive", where: "bar", max: 25, cd: 3, adult: true }],
    schlomo: [{ id: "door", label: "The door, no questions", do: "flag", flag: "door", cd: 3, adult: true }],
    moti: [{ id: "slice", label: "A slice on the house", do: "waive", where: "shopsPizza", max: 20, cd: 3 }],
    rubin: [{ id: "coffee", label: "A coffee, on the house", do: "boost", boost: "coffee", cd: 2 }],
    teitelbaum: [{ id: "stamp", label: "Skip the forms, once", do: "flag", flag: "stamp", cd: 14 }],
    feldman: [{ id: "kugel", label: "A plate of kugel", do: "boost", boost: "fed", cd: 2 }, { id: "alibi", label: "\"She was with me all night\"", do: "heat", cd: 14 }],
    chaim: [{ id: "couch", label: "His couch for a nap", do: "boost", boost: "rested", cd: 3 }],
    sheldon: [{ id: "lane", label: "A lane on the house", do: "waive", where: "lanes", max: 20, cd: 3 }],
    lenny: [{ id: "drink", label: "A drink at the hotel bar", do: "waive", where: "hotelLobby", max: 60, cd: 7, adult: true }],
    lefkowitz: [{ id: "charm", label: "Talk her up around town", do: "boost", boost: "charm", cd: 7 }],
    grossman: [{ id: "alibi", label: "\"I saw her on the porch all night\"", do: "heat", cd: 14 }],
    yossi: [{ id: "coffee", label: "A coffee off the back of the bike", do: "boost", boost: "coffee", cd: 2 }],
};
/** Who has no favour on purpose: Tuvia (no tow hook takes a favour yet), the teller (the bank's fees aren't a hook), the
 *  gabbai (paperwork only — never the service; no hook for the lists), Miriam the Eim Bayit (curfew lives in yeshiva, no hook),
 *  the doctor at Midwood General (court takes no note yet), Ima (she does it anyway), the mayor (that's features/power's ladder). */

/** What she can ask `who` right now (pure): S = { owe, used: { "who:id": played day }, cold: { who: until day } }. */
export function askable(who, S, day, adult) {
    const L = FAVOURS[who] || [];
    if (!((S.owe || {})[who] > 0)) return [];
    if (((S.cold || {})[who] | 0) > day) return [];
    return L.filter(f => (!f.adult || adult) && !(((S.used || {})[who + ":" + f.id]) != null && day - S.used[who + ":" + f.id] < f.cd));
}
/** Spend: one owed favour gone, its cooldown starts. → the favour | null */
export function spend(who, id, S, day, adult) {
    const f = askable(who, S, day, adult).find(x => x.id === id);
    if (!f) return null;
    S.owe[who] = (S.owe[who] | 0) - 1;
    if (!S.owe[who]) delete S.owe[who];
    (S.used || (S.used = {}))[who + ":" + id] = day;
    return f;
}
/** Earn / owe: n > 0 they owe her, n < 0 she owes them; capped both ways. */
export function owe(S, who, n, cap) {
    if (!who || !n) return 0;
    const v = Math.max(-cap, Math.min(cap, ((S.owe || (S.owe = {}))[who] | 0) + n));
    if (v) S.owe[who] = v; else delete S.owe[who];
    return v;
}
/** The ledger → { theyOwe: [[who, n]], sheOwes: [[who, n]] } */
export function ledger(S) {
    const a = [], b = [];
    for (const [w, n] of Object.entries(S.owe || {})) (n > 0 ? a : b).push([w, Math.abs(n)]);
    return { theyOwe: a, sheOwes: b };
}

/** What they ask back when they call it in (a call-in: a small real thing she does, a sink or a yes; never coins to her). */
export const CALLIN = {
    default: { ask: "Remember that thing? I need one back. Can you chip in for the block's leaf pickup?", yes: "Chip in", cost: 30 },
    feldman: { ask: "Lulu, sweetheart. My nephew's moving Sunday. You have a car. You see where I'm going.", yes: "I'll drive the boxes", cost: 0 },
    knish: { ask: "Hey. Remember me looking away? My cousin's raffle. Tickets are thirty.", yes: "Buy a ticket", cost: 30 },
    mayor: { ask: "A ribbon-cutting Sunday. I need a crowd. You're a crowd.", yes: "Show up and clap", cost: 0 },
    gold: { ask: "You owe me. Ezzy needs someone to hear his spelling words. All forty.", yes: "Forty words it is", cost: 0 },
    kvetchman: { ask: "I kept quiet for you. Now: an exclusive. Anything. Make it juicy.", yes: "Give her a small one", cost: 0 },
    lefkowitz: { ask: "I need a warm body at an open house Sunday. Look interested.", yes: "Look VERY interested", cost: 0 },
    grossman: { ask: "My gutters. You're young. I'm not.", yes: "Clean the gutters", cost: 0 },
};
