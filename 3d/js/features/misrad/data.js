// features/misrad/data.js — 🪟 WINDOW 4, the switch, the papers and the words said about them (the room's own words: lines.js).

/** THE SWITCH (on since the room opened): `?misrad=0` turns it off for a page; a test page only with `&enable=…misrad…`. */
export const SWITCH = { on: true };

/** The papers. stand / beach / building open what other features built; chair is the office's own. fee: what the window charges (₪ are coins here). */
export const PAPERS = {
    stand: { name: "a permit for a food stand", short: "FOOD STAND", row: "A permit for a food stand", fee: 40, ask: "A stand? What goes in the pita? …Don't tell me. There's a form for what goes in the pita." },
    beach: { name: "a permit for a row of chairs", short: "ROW OF CHAIRS", row: "A permit for chairs on the beach", fee: 40, ask: "Chairs. On the SEA. The sea is Tel Aviv. We're Jerusalem. …Leave it, leave it, I'll do it. We hate them." },
    building: { name: "a building permit", short: "BUILDING", row: "A building permit", fee: 80, ask: "One floor, or one floor and we'll see? Write 'one floor.' Everybody writes 'one floor.'" },
    chair: { name: "a permit for one chair", short: "ONE CHAIR", row: "A permit for one chair", fee: 15, ask: "One chair. On the sidewalk. Facing the sun. …I've worked here nineteen years. Nobody ever asked me for something I understood." },
};
/** What other people send her in for, once she has the chair (their paper is theirs: it never lands in her folder). */
export const ERRANDS = ["a paper that says his balcony was always there", "a permit to repaint a door the same color", "a certificate that her cat is one cat", "a form to cancel a form", "permission to whistle before nine", "a paper that says he's the tall brother", "a permit for a bigger mailbox", "a copy of the copy they lost", "a letter that proves she's from here", "a license for a very quiet drum"];
/** Somebody told her where to go (📱, once a paper). {w} who · {p} the paper */
export const WANT = { text: "{w} is right. For {p} you go to City Hall, on Yaffo Street. Window 4. Don't ask who's first. Ask who's LAST.", from: "Dodah Ruchie", emoji: "🧕", color: "#AD1457" };
/** Somebody looks at a homemade one. */
export const CAUGHT = ["This stamp… it's very nice. It's nicer than ours. That's how I know.", "Why does your stamp smell like a potato?", "The lion on the stamp has five legs. We have FOUR. We had a meeting about it."];
export const PASSED = ["Stamp, stamp, signature. Fine. Go in peace.", "A paper! She has a PAPER! Leave her alone, she has a paper."];
export const NONE = ["Where's the paper? …In your heart? Your heart isn't stamped.", "No paper. Window 4, City Hall, Yaffo Street. Bring water."];
/** 📍 */
export const PIN = { id: "jlm:misrad", name: "City Hall: Window 4", icon: "🏛️", local: [-9.5, 99], good: "papers for a stand, a row of chairs, a building; a glass of tea; and one chair in the sun" };
