// features/react/cast.js — 👥 THE PEOPLE as small records (landing 4: the whole neighbourhood, ~36). A record:
//   { name, icon, color, group (data.js › GROUPS), town ("" = anywhere), nature: [traits] (how stances land — stances.js),
//     rel: { otherId: "family" | "friend" | "feud" | "debt" } (who tells whom — social.js › knowers; read both ways),
//     at (where to find them), hrs: { day, eve, night } (where by the hour; missing = `at`) }
// Natures (≤ 6): soft (a sucker for kindness) · proud (hates a big shot, hates being told) · greedy (an envelope works) ·
//   strict (by the book: no envelope, no lie) · nosy (sees through a lie, tells everyone) · tough (respects blunt, laughs
//   at a threat; KEEPS QUIET — a tough one never passes a story on, except to family). Parody names only; nobody real.
// The game's own characters are reused (Sol, Big Schlomo, Sal, Ima, Dodah Ruchie, Tuvia, the gabbai, the Eim Bayit, the
// teller, Captain Ostrow, Sheldon, Lenny, Shmerel…) — the records are only what THIS feature needs to know about them.
// What they can DO for her (favours) is favours.js; what she can learn about them is secrets.js. Small data, no per-frame cost.

export const CAST = {
    // 🍸 the bar crowd (features/interiors › bar)
    sol: { name: "Sol", icon: "🍸", color: "#8E1E3C", group: "bar", town: "midwood", at: "the Thirsty Scholar", nature: ["soft", "proud"], rel: { schlomo: "friend", chaim: "friend", tuvia: "debt" }, hrs: { day: "home, asleep", eve: "behind the bar", night: "behind the bar" } },
    schlomo: { name: "Big Schlomo", icon: "🕴️", color: "#37474F", group: "bar", town: "midwood", at: "the Thirsty Scholar's door", nature: ["tough", "soft"], rel: { sol: "friend", yossi: "family" }, hrs: { day: "the gym", eve: "the bar's door", night: "the bar's door" } },
    chaim: { name: "Chaim", icon: "🧔", color: "#5D4037", group: "bar", town: "midwood", at: "the end of the bar", nature: ["soft"], rel: { sol: "friend", feldman: "family" }, hrs: { day: "the print shop", eve: "the end of the bar", night: "the end of the bar" } },
    // 🚓 the precinct
    pomerantz: { name: "Officer Pomerantz", icon: "🚓", color: "#1A3A6B", group: "law", town: "", at: "the precinct desk", nature: ["strict", "soft"], rel: { knish: "feud", ostrow: "friend" }, hrs: { day: "the precinct desk", eve: "the precinct desk", night: "home" } },
    knish: { name: "Officer Knish", icon: "👮", color: "#283593", group: "law", town: "", at: "the beat", nature: ["greedy"], rel: { pomerantz: "feud", moti: "debt" }, hrs: { day: "the beat", eve: "Moti's, on the house", night: "the beat" } },
    ostrow: { name: "Captain Ostrow", icon: "🎖️", color: "#0D47A1", group: "law", town: "", at: "the captain's office", nature: ["strict", "proud"], rel: { pomerantz: "friend", mayor: "feud" } },
    trafficCop: { name: "The officer", icon: "👮", color: "#1A3A6B", group: "law", town: "", at: "the side of the road", nature: ["strict", "greedy"], rel: {} },
    // 🏛️ City Hall
    mayor: { name: "The mayor", icon: "🎩", color: "#4E342E", group: "hall", town: "", at: "City Hall", nature: ["greedy", "proud"], rel: { teitelbaum: "friend", ostrow: "feud", lefkowitz: "friend" } },
    teitelbaum: { name: "Mrs. Teitelbaum", icon: "📝", color: "#6D4C41", group: "hall", town: "", at: "the Permits window", nature: ["strict", "nosy"], rel: { mayor: "friend", gold: "friend" }, hrs: { day: "the Permits window", eve: "home", night: "home" } },
    lefkowitz: { name: "Mrs. Lefkowitz", icon: "👩‍💼", color: "#00695C", group: "hall", town: "", at: "Lefkowitz Realty", nature: ["greedy", "nosy"], rel: { mayor: "friend", grossman: "debt" } },
    // 🗞️ the street's own voice
    kvetchman: { name: "Yenta Kvetchman", icon: "🗞️", color: "#455A64", group: "street", town: "midwood", at: "The Midwood Shmooze", nature: ["nosy", "tough"], rel: { teitelbaum: "friend", rubin: "friend", pincus: "feud" } },
    // 🛍️ the shops
    sal: { name: "Sal Mazel", icon: "🏎️", color: "#C9A227", group: "trade", town: "", at: "Mazelati of Monsey", nature: ["greedy", "proud"], rel: { tuvia: "friend", lenny: "debt" } },
    moti: { name: "Moti", icon: "🍕", color: "#D84315", group: "trade", town: "", at: "the pizza shop", nature: ["soft", "nosy"], rel: { grossman: "friend", knish: "debt", yossi: "friend" }, hrs: { day: "the pizza shop", eve: "the pizza shop", night: "home" } },
    rubin: { name: "Mrs. Rubin", icon: "🥐", color: "#A1887F", group: "trade", town: "midwood", at: "the bakery", nature: ["soft", "nosy"], rel: { kvetchman: "friend", ima: "friend" }, hrs: { day: "the bakery", eve: "home", night: "home" } },
    tuvia: { name: "Tuvia", icon: "🚛", color: "#F57F17", group: "trade", town: "", at: "Tuvia's Towing", nature: ["tough", "greedy"], rel: { sal: "friend", sol: "debt" } },
    teller: { name: "The teller", icon: "🏦", color: "#2E7D32", group: "trade", town: "", at: "the bank", nature: ["strict"], rel: { teitelbaum: "family" } },
    sheldon: { name: "Sheldon", icon: "🎳", color: "#6A1B9A", group: "trade", town: "", at: "the lanes", nature: ["soft", "proud"], rel: { lenny: "friend" } },
    lenny: { name: "Lenny", icon: "🤵", color: "#4527A0", group: "trade", town: "", at: "the hotel lobby", nature: ["greedy", "soft"], rel: { sheldon: "friend", sal: "debt" } },
    shmerel: { name: "Shmerel", icon: "🚐", color: "#3E2723", group: "trade", town: "", at: "his van", nature: ["greedy", "tough"], rel: { tuvia: "friend" } },
    // 🏘️ the block (Midwood, where she lives)
    ima: { name: "Ima", icon: "💜", color: "#7E57C2", group: "street", town: "midwood", at: "home", nature: ["soft", "nosy"], rel: { ruchie: "family", rubin: "friend", feldman: "friend" } },
    feldman: { name: "Mrs. Feldman", icon: "👵", color: "#7B1FA2", group: "street", town: "midwood", at: "next door", nature: ["proud", "soft"], rel: { chaim: "family", grossman: "feud", ima: "friend" } },
    grossman: { name: "Mr. Grossman", icon: "👴", color: "#5D4037", group: "street", town: "midwood", at: "across the street", nature: ["nosy", "soft"], rel: { feldman: "feud", pincus: "friend", moti: "friend" } },
    pincus: { name: "Mr. Pincus", icon: "🧓", color: "#33691E", group: "street", town: "midwood", at: "the bench on the corner", nature: ["proud", "tough"], rel: { grossman: "friend", kvetchman: "feud" }, hrs: { day: "the bench on the corner", eve: "the bench on the corner", night: "home" } },
    gold: { name: "Mrs. Gold", icon: "👩", color: "#AD1457", group: "street", town: "midwood", at: "two doors down", nature: ["nosy", "strict"], rel: { yanky: "family", teitelbaum: "friend", malka: "family" } },
    yanky: { name: "Yanky", icon: "👦", color: "#1565C0", group: "street", town: "midwood", at: "the stoop with a ball", nature: ["soft"], rel: { gold: "family" }, hrs: { day: "school", eve: "the stoop with a ball", night: "home" } },
    malka: { name: "Malka", icon: "👩‍🦰", color: "#C2185B", group: "street", town: "midwood", at: "the library steps", nature: ["proud", "soft"], rel: { gold: "family" } },
    yossi: { name: "Yossi", icon: "🛵", color: "#00838F", group: "street", town: "midwood", at: "on his e-bike", nature: ["soft", "nosy"], rel: { schlomo: "family", moti: "friend" } },
    gabbai: { name: "The gabbai", icon: "📋", color: "#5D4037", group: "street", town: "midwood", at: "the shul's office (the lists, the seats)", nature: ["proud", "nosy"], rel: { feldman: "friend", grossman: "friend" } },
    rebbetzin: { name: "The rebbetzin", icon: "💜", color: "#8E24AA", group: "street", town: "midwood", at: "home", nature: ["soft", "strict"], rel: { gabbai: "friend", eimBayit: "friend" } },
    // 🏫 school + the doctor
    eimBayit: { name: "The Eim Bayit", icon: "🏫", color: "#6D4C41", group: "street", town: "", at: "the dorm office", nature: ["strict", "soft"], rel: { rebbetzin: "friend" } },
    drFeh: { name: "Dr. Feh", icon: "🩺", color: "#00796B", group: "street", town: "", at: "the clinic", nature: ["strict", "proud"], rel: { teitelbaum: "friend" } },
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
