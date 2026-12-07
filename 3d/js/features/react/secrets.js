// features/react/secrets.js — 🤫 SECRETS ABOUT OTHER PEOPLE (landing 4; data). She LEARNS one by overhearing it on foot
// (`from` says it to someone as she walks past — a street line, once) or from a situation; then the one who'd WANT it
// (`wants`: a feud, the paper) asks her, and she can keep it, tell them, warn the person instead, or use it on them
// (situations/social.js › secretAsk). Cartoon secrets: vanity, food, fibs — never anything holy, nobody's health, nothing
// sexual, no real-world politics.

export const SECRETS = {
    roses: { about: "grossman", from: "yossi", wants: "feldman", line: "Mr. Grossman's prize roses? Plastic. He dusts them." },
    kugel: { about: "feldman", from: "rubin", wants: "grossman", line: "Mrs. Birnbaum's famous kugel comes from MY bakery. Tuesdays. In a bag." },
    glasses: { about: "pincus", from: "grossman", wants: "kvetchman", line: "Pincus hasn't read the paper in a year. Won't wear the glasses. He kvetches from the PICTURES." },
    patrol: { about: "knish", from: "moti", wants: "pomerantz", line: "Officer Knish's \"patrol\"? It's my back table. Every night. Extra cheese." },
    shirts: { about: "mayor", from: "teitelbaum", wants: "ostrow", line: "The mayor's \"self-made man\" speech? His mother still irons his shirts. Starch, level four." },
    jersey: { about: "sal", from: "tuvia", wants: "lenny", line: "Sal's \"Italian\" Mazelatis? Bolted together in New Jersey. I tow the crates." },
    sauce: { about: "moti", from: "yossi", wants: "kvetchman", line: "Shloimy's \"secret family sauce\"? Number ten can. I deliver it." },
};
/** The order she can overhear them in (one per overheard line). */
export const ORDER = ["roses", "patrol", "kugel", "glasses", "sauce", "shirts", "jersey"];
