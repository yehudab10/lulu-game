// features/react/cast.js — 👥 THE PEOPLE as small records (landing 1: the ones the situations + the wired talks need;
// landing 4 grows it to the whole neighbourhood). A record:
//   { name, icon, color, group (data.js › GROUPS), town ("" = anywhere), nature: [traits] (how stances land — stances.js),
//     rel: { otherId: "family" | "friend" | "feud" | "debt" } (who tells whom — gossip in landing 4), at (where to find them) }
// Natures (≤ 6): soft (a sucker for kindness) · proud (hates a big shot, hates being told) · greedy (an envelope works) ·
//   strict (by the book: no envelope, no lie) · nosy (sees through a lie, tells everyone) · tough (respects blunt, laughs
//   at a threat). Parody names only; nobody real.

export const CAST = {
    // 🍸 the bar crowd (features/interiors › bar)
    sol: { name: "Sol", icon: "🍸", color: "#8E1E3C", group: "bar", town: "midwood", at: "the Thirsty Scholar", nature: ["soft", "proud"], rel: { schlomo: "friend", chaim: "friend" } },
    schlomo: { name: "Big Schlomo", icon: "🕴️", color: "#37474F", group: "bar", town: "midwood", at: "the Thirsty Scholar's door", nature: ["tough", "soft"], rel: { sol: "friend" } },
    chaim: { name: "Chaim", icon: "🧔", color: "#5D4037", group: "bar", town: "midwood", at: "the end of the bar", nature: ["soft"], rel: { sol: "friend", feldman: "family" } },
    // 🚓 the precinct
    pomerantz: { name: "Officer Pomerantz", icon: "🚓", color: "#1A3A6B", group: "law", town: "", at: "the precinct desk", nature: ["strict", "soft"], rel: { knish: "feud" } },
    knish: { name: "Officer Knish", icon: "👮", color: "#283593", group: "law", town: "", at: "the beat", nature: ["greedy"], rel: { pomerantz: "feud" } },
    trafficCop: { name: "The officer", icon: "👮", color: "#1A3A6B", group: "law", town: "", at: "the side of the road", nature: ["strict", "greedy"], rel: {} },
    // 🏛️ City Hall
    mayor: { name: "The mayor", icon: "🎩", color: "#4E342E", group: "hall", town: "", at: "City Hall", nature: ["greedy", "proud"], rel: { teitelbaum: "friend" } },
    teitelbaum: { name: "Mrs. Teitelbaum", icon: "📝", color: "#6D4C41", group: "hall", town: "", at: "the Permits window", nature: ["strict", "nosy"], rel: { mayor: "friend", gold: "friend" } },
    kvetchman: { name: "Yenta Kvetchman", icon: "🗞️", color: "#455A64", group: "street", town: "midwood", at: "The Midwood Shmooze", nature: ["nosy", "tough"], rel: { teitelbaum: "friend" } },
    // 🛍️ the shops
    sal: { name: "Sal Mazel", icon: "🏎️", color: "#C9A227", group: "trade", town: "", at: "Mazelati of Monsey", nature: ["greedy", "proud"], rel: {} },
    moti: { name: "Moti", icon: "🍕", color: "#D84315", group: "trade", town: "", at: "the pizza shop", nature: ["soft", "nosy"], rel: { grossman: "friend" } },
    // 🏘️ the block (Midwood, where she lives)
    feldman: { name: "Mrs. Feldman", icon: "👵", color: "#7B1FA2", group: "street", town: "midwood", at: "next door", nature: ["proud", "soft"], rel: { chaim: "family", grossman: "feud" } },
    grossman: { name: "Mr. Grossman", icon: "👴", color: "#5D4037", group: "street", town: "midwood", at: "across the street", nature: ["nosy", "soft"], rel: { feldman: "feud", pincus: "friend", moti: "friend" } },
    pincus: { name: "Mr. Pincus", icon: "🧓", color: "#33691E", group: "street", town: "midwood", at: "the bench on the corner", nature: ["proud", "tough"], rel: { grossman: "friend" } },
    gold: { name: "Mrs. Gold", icon: "👩", color: "#AD1457", group: "street", town: "midwood", at: "two doors down", nature: ["nosy", "strict"], rel: { yanky: "family", teitelbaum: "friend" } },
    yanky: { name: "Yanky", icon: "👦", color: "#1565C0", group: "street", town: "midwood", at: "the stoop with a ball", nature: ["soft"], rel: { gold: "family" } },
};

/** A person's record (never null: an unknown id is a nobody from the street). */
export const person = id => CAST[id] || { name: id || "Someone", icon: "🙂", color: "#607D8B", group: "street", town: "", nature: [], rel: {} };
/** Add someone (another feature's character): add("tuvia", { … }). */
export function addPerson(id, rec) { if (id && rec && !CAST[id]) CAST[id] = Object.assign({ group: "street", town: "", nature: [], rel: {} }, rec); }
