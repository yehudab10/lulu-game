// features/react/secrets.js — 🤫 SECRETS ABOUT OTHER PEOPLE (landing 4; data). She LEARNS one by overhearing it on foot
// (`from` says it to someone as she walks past — a street line, once) or from a situation; then the one who'd WANT it
// (`wants`: a feud, the paper) asks her, and she can keep it, tell them, warn the person instead, or use it on them
// (situations/social.js › secretAsk). Cartoon secrets: vanity, food, fibs — never anything holy, nobody's health, nothing
// sexual, no real-world politics.

export const SECRETS = {
    roses: { about: "grossman", short: "his prize roses are plastic", from: "yossi", wants: "feldman", line: "Mr. Grossman's prize roses? Plastic. He dusts them." },
    kugel: { about: "feldman", short: "her kugel is from the bakery", from: "rubin", wants: "grossman", line: "Mrs. Birnbaum's famous kugel comes from MY bakery. Tuesdays. In a bag." },
    glasses: { about: "pincus", short: "he reads the pictures, not the paper", from: "grossman", wants: "kvetchman", line: "Pincus hasn't read the paper in a year. Won't wear the glasses. He kvetches from the PICTURES." },
    patrol: { about: "knish", short: "his patrol is a back table", from: "moti", wants: "pomerantz", line: "Officer Knish's \"patrol\"? It's my back table. Every night. Extra cheese." },
    shirts: { about: "mayor", short: "his mother irons his shirts", from: "teitelbaum", wants: "ostrow", line: "The mayor's \"self-made man\" speech? His mother still irons his shirts. Starch, level four." },
    jersey: { about: "sal", short: "his Italian cars are from Jersey", from: "tuvia", wants: "lenny", line: "Sal's \"Italian\" Mazelatis? Bolted together in New Jersey. I tow the crates." },
    sauce: { about: "moti", short: "the secret sauce comes in a can", from: "yossi", wants: "kvetchman", line: "Shloimy's \"secret family sauce\"? Number ten can. I deliver it." },
};
/** The order she can overhear them in (one per overheard line). */
export const ORDER = ["roses", "patrol", "kugel", "glasses", "sauce", "shirts", "jersey"];
