// features/react/cast.js — 👥 THE PEOPLE as small records (landing 4: the whole neighbourhood, ~36). A record:
//   { name, icon, color, group (data.js › GROUPS), town ("" = anywhere), nature: [traits] (how stances land — stances.js),
//     rel: { otherId: "family" | "friend" | "feud" | "debt" } (who tells whom — social.js › knowers; read both ways),
//     at (where to find them), hrs: { day, eve, night } (where by the hour; missing = `at`) }
// Natures (≤ 6): soft (a sucker for kindness) · proud (hates a big shot, hates being told) · greedy (an envelope works) ·
//   strict (by the book: no envelope, no lie) · nosy (sees through a lie, tells everyone) · tough (respects blunt, laughs
//   at a threat; KEEPS QUIET — a tough one never passes a story on, except to family). Parody names only; nobody real.
// The game's own characters are reused UNDER THEIR OWN NAMES (the name audit — known.js: each one's name, place and look
// are read from that feature's data and laid over these records at load; where a role differs per town it's MIDWOOD's —
// Shloimy at Slice of Sinai, Mrs. Glick at Challah-Day Inn, Rhoda at Savings & Bagel, Mendel Brick, Midwood General;
// the `react` test checks every name below against its source). Only people nobody else has keep an invented name, and
// none shares a first name with one of the game's (Lipa, Ezzy, Blimi, Bentzy, Mrs. Fruchter…). The ids never change
// (saves) — only what's shown. The records are only what THIS feature needs to know about them.
// What they can DO for her (favours) is favours.js; what she can learn about them is secrets.js. Small data, no per-frame cost.

export const CAST = {
    // 🍸 the bar crowd (features/interiors › bar)
    sol: { name: "Sol", icon: "🍸", color: "#8E1E3C", group: "bar", town: "midwood", at: "the Thirsty Scholar", nature: ["soft", "proud"], rel: { schlomo: "friend", chaim: "friend", tuvia: "debt" }, hrs: { day: "home, asleep", eve: "behind the bar", night: "behind the bar" } },
    schlomo: { name: "Big Schlomo", icon: "🕴️", color: "#37474F", group: "bar", town: "midwood", at: "the Thirsty Scholar's door", nature: ["tough", "soft"], rel: { sol: "friend", yossi: "family" }, hrs: { day: "the gym", eve: "the bar's door", night: "the bar's door" } },
    chaim: { name: "Lipa", icon: "🧔", color: "#5D4037", group: "bar", town: "midwood", at: "the end of the bar", nature: ["soft"], rel: { sol: "friend", feldman: "family" }, hrs: { day: "the print shop", eve: "the end of the bar", night: "the end of the bar" } },
    // 🚓 the precinct
    pomerantz: { name: "Officer Pomerantz", icon: "🚓", color: "#1A3A6B", group: "law", town: "", at: "the precinct desk", nature: ["strict", "soft"], rel: { knish: "feud", ostrow: "friend" }, hrs: { day: "the precinct desk", eve: "the precinct desk", night: "home" } },
    knish: { name: "Officer Knish", icon: "👮", color: "#283593", group: "law", town: "", at: "the beat", nature: ["greedy"], rel: { pomerantz: "feud", moti: "debt" }, hrs: { day: "the beat", eve: "Slice of Sinai, on the house", night: "the beat" } },
    ostrow: { name: "Captain Ostrow", icon: "🎖️", color: "#0D47A1", group: "law", town: "", at: "the captain's office", nature: ["strict", "proud"], rel: { pomerantz: "friend", mayor: "feud" } },
    trafficCop: { name: "The officer", icon: "👮", color: "#1A3A6B", group: "law", town: "", at: "the side of the road", nature: ["strict", "greedy"], rel: {} },
    // 🏛️ City Hall
    mayor: { name: "The mayor", icon: "🎩", color: "#4E342E", group: "hall", town: "", at: "Midwood Borough Hall", nature: ["greedy", "proud"], rel: { teitelbaum: "friend", ostrow: "feud", lefkowitz: "friend" } },
    teitelbaum: { name: "Mr. Stempler", icon: "📝", color: "#6D4C41", group: "hall", town: "", at: "the Permits window", nature: ["strict", "nosy"], rel: { mayor: "friend", gold: "friend" }, hrs: { day: "the Permits window", eve: "home", night: "home" } },
    lefkowitz: { name: "Mendel Brick", icon: "🧑‍💼", color: "#1565C0", group: "hall", town: "", at: "Brick by Brick Realty", nature: ["greedy", "nosy"], rel: { mayor: "friend", grossman: "debt" } },
    // 🗞️ the street's own voice
    kvetchman: { name: "Yenta Kvetchman", icon: "🗞️", color: "#455A64", group: "street", town: "midwood", at: "The Midwood Shmooze", nature: ["nosy", "tough"], rel: { teitelbaum: "friend", rubin: "friend", pincus: "feud" } },
    // 🛍️ the shops
    sal: { name: "Sal Mazel", icon: "🏎️", color: "#C9A227", group: "trade", town: "", at: "Mazelati of Monsey", nature: ["greedy", "proud"], rel: { tuvia: "friend", lenny: "debt" } },
    moti: { name: "Shloimy", icon: "🍕", color: "#1565C0", group: "trade", town: "midwood", at: "Slice of Sinai", nature: ["soft", "nosy"], rel: { grossman: "friend", knish: "debt", yossi: "friend" }, hrs: { day: "Slice of Sinai", eve: "Slice of Sinai", night: "home" } },
    rubin: { name: "Mrs. Glick", icon: "🥐", color: "#6D4C41", group: "trade", town: "midwood", at: "Challah-Day Inn", nature: ["soft", "nosy"], rel: { kvetchman: "friend", ima: "friend" }, hrs: { day: "Challah-Day Inn", eve: "home", night: "home" } },
    tuvia: { name: "Tuvia", icon: "🚛", color: "#F57F17", group: "trade", town: "", at: "Tuvia's Towing", nature: ["tough", "greedy"], rel: { sal: "friend", sol: "debt" } },
    teller: { name: "Rhoda", icon: "🏦", color: "#6D4C41", group: "trade", town: "midwood", at: "the bank (Savings & Bagel)", nature: ["strict"], rel: { teitelbaum: "family" } },
    sheldon: { name: "Sheldon", icon: "🎳", color: "#6A1B9A", group: "trade", town: "", at: "East Midwood Lanes", nature: ["soft", "proud"], rel: { lenny: "friend" } },
    lenny: { name: "Sid", icon: "🛎️", color: "#B71C1C", group: "trade", town: "", at: "the TKA Hotel's bar", nature: ["greedy", "soft"], rel: { sheldon: "friend", sal: "debt" } },
    shmerel: { name: "Shmerel", icon: "🚐", color: "#3E2723", group: "trade", town: "", at: "his van outside the car service on Coney Island Ave", nature: ["greedy", "tough"], rel: { tuvia: "friend" } },
    // 🏘️ the block (Midwood, where she lives)
    ima: { name: "Ima", icon: "💜", color: "#7E57C2", group: "street", town: "midwood", at: "home", nature: ["soft", "nosy"], rel: { ruchie: "family", rubin: "friend", feldman: "friend" } },
    feldman: { name: "Mrs. Birnbaum", icon: "👵", color: "#7B1FA2", group: "street", town: "midwood", at: "next door", nature: ["proud", "soft"], rel: { chaim: "family", grossman: "feud", ima: "friend" } },
    grossman: { name: "Mr. Grossman", icon: "👴", color: "#5D4037", group: "street", town: "midwood", at: "across the street", nature: ["nosy", "soft"], rel: { feldman: "feud", pincus: "friend", moti: "friend" } },
    pincus: { name: "Mr. Pincus", icon: "🧓", color: "#33691E", group: "street", town: "midwood", at: "the bench on the corner", nature: ["proud", "tough"], rel: { grossman: "friend", kvetchman: "feud" }, hrs: { day: "the bench on the corner", eve: "the bench on the corner", night: "home" } },
    gold: { name: "Mrs. Fruchter", icon: "👩", color: "#AD1457", group: "street", town: "midwood", at: "two doors down", nature: ["nosy", "strict"], rel: { yanky: "family", teitelbaum: "friend", malka: "family" } },
    yanky: { name: "Ezzy", icon: "👦", color: "#1565C0", group: "street", town: "midwood", at: "the stoop with a ball", nature: ["soft"], rel: { gold: "family" }, hrs: { day: "school", eve: "the stoop with a ball", night: "home" } },
    malka: { name: "Blimi", icon: "👩‍🦰", color: "#C2185B", group: "street", town: "midwood", at: "the library steps", nature: ["proud", "soft"], rel: { gold: "family" } },
    yossi: { name: "Bentzy", icon: "🛵", color: "#00838F", group: "street", town: "midwood", at: "on his e-bike", nature: ["soft", "nosy"], rel: { schlomo: "family", moti: "friend" } },
    gabbai: { name: "The gabbai", icon: "📋", color: "#5D4037", group: "street", town: "midwood", at: "the shul's office (the lists, the seats)", nature: ["proud", "nosy"], rel: { feldman: "friend", grossman: "friend" } },
    rebbetzin: { name: "The rebbetzin", icon: "💜", color: "#8E24AA", group: "street", town: "midwood", at: "home", nature: ["soft", "strict"], rel: { gabbai: "friend", eimBayit: "friend" } },
    // 🏫 school + the doctor
    eimBayit: { name: "Miriam", icon: "🏫", color: "#6D4C41", group: "street", town: "", at: "the dorm office", nature: ["strict", "soft"], rel: { rebbetzin: "friend" } },
    drFeh: { name: "The doctor", icon: "🩺", color: "#00796B", group: "street", town: "midwood", at: "Midwood General", nature: ["strict", "proud"], rel: { teitelbaum: "friend" } },
    // ✈️ the ones who travel (her standing follows her abroad through them)
    ruchie: { name: "Dodah Ruchie", icon: "🧕", color: "#AD1457", group: "street", town: "jerusalem", at: "Jerusalem", nature: ["nosy", "soft"], rel: { ima: "family" } },
};
/** The ids in a stable order (tests count them). */
export const IDS = () => Object.keys(CAST);

/** A person's record (never null: an unknown id is a nobody from the street). Landing 6's marks (who moved up / lost a
 *  job) are laid over the base record by index.js › marks (OVER). */
export const OVER = {};
export const person = id => {
    const b = CAST[id];
    if (!b) return { name: id || "Someone", icon: "🙂", color: "#607D8B", group: "street", town: "", nature: [], rel: {} };
    return OVER[id] ? Object.assign({}, b, OVER[id]) : b;
};
/** Add someone (another feature's character): add("tuvia", { … }). */
export function addPerson(id, rec) { if (id && rec && !CAST[id]) CAST[id] = Object.assign({ group: "street", town: "", nature: [], rel: {} }, rec); }
/** Where `id` is at hour h (0–23). */
export function whereAt(id, h) {
    const p = person(id), H = p.hrs;
    if (!H) return p.at || "";
    return (h >= 7 && h < 17 ? H.day : h >= 17 && h < 23 ? H.eve : H.night) || p.at || "";
}
