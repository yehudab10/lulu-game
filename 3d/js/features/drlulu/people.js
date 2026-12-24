// features/drlulu/people.js — 🪑 WHO SITS DOWN AND WHAT THEY BROUGHT, pure: a number (kept in the save) → the whole person: their name, their clothes, the face they walked in with, the picture in their hand.
import { make, blank, N } from "./clay.js";
import { h01 } from "../evil/rules.js";

const MEN = ["Mr. Bodenheimer", "Mr. Zisskind", "Shmelke from the hardware", "Mr. Lampel", "Uncle Fishel", "Mr. Gutfreund", "Berish the driver", "Mr. Tannenzapf", "Mr. Halberstoch", "Lipa with the van", "Mr. Nudelman", "Mr. Schlaf", "Heinich", "Mr. Birnbaum", "Mr. Pomp", "Getzel"];
const WOMEN = ["Mrs. Birnbaum", "Mrs. Lampel", "Aunt Pesha", "Mrs. Rosenblatt", "Mrs. Kirsch", "Faigy from the bakery", "Mrs. Tannenzapf", "Mrs. Zucker", "Miss Ferber", "Mrs. Nachtigal", "Mrs. Spitz", "Tzirel the florist", "Mrs. Holtz", "Mrs. Pomerantz", "Mrs. Wohl", "Malky with the keys"];
const TOPS = ["#8E24AA", "#FB8C00", "#1E88E5", "#D81B60", "#43A047", "#6D4C41", "#00897B", "#5E35B1", "#C0CA33", "#546E7A", "#E53935", "#3949AB"], BOTS = ["#37474F", "#4E342E", "#263238", "#455A64", "#5D4037"], HAIR = ["#3E2723", "#5D4037", "#8D6E63", "#212121", "#A1887F", "#BDBDBD", "#B5651D"], SKIN = ["#FFD2B0", "#FFD2B0", "#F6C39E", "#EBB48C", "#D99F75", "#C68B62"];
/** What people bring in: { cap: written under the picture, say, card: the color behind it, f: how that face differs from anybody's }. */
export const WANTS = [
    { id: "passport", cap: "ME, 1994", card: "#C9D6B8", say: "That's me in 1994. I was happy in 1994. Put it back.", f: { cheeks: [0.55, 0.45], smile: [0.5, 0.65], hair: [0.35, 0.6] } },
    { id: "movie", cap: "A CHIN", card: "#90A4AE", say: "A chin. Like in the movies. When the chin comes in first, and then the man.", f: { chin: [0.7, -0.6], brows: [-0.3, 0.25] } },
    { id: "pear", cap: "PEAR", card: "#FFF3C4", say: "I like how this pear looks. Calm. Settled. It doesn't owe anybody.", f: { cheeks: [0.85, -0.45], chin: [0.55, 0.15], top: [-0.75, 0.3] } },
    { id: "bulb", cap: "IDEAS", card: "#FFE082", say: "They passed me over at work. They said I don't LOOK like I've got ideas.", f: { top: [0.8, 0.75], chin: [-0.65, 0.2], brows: [0.5, 0.6] } },
    { id: "listen", cap: "LISTENING", card: "#B3E5FC", say: "My wife says I never listen. I want to look like I'm listening. All the time. Also from behind.", f: { ears: [0.8, 0.5], brows: [0.75, 0.15] } },
    { id: "hound", cap: "MY DOG", card: "#D7CCC8", say: "That's my dog. Nobody ever asks him for anything. Look how rested.", f: { ears: [0.6, -0.85], brows: [0.7, -0.45], cheeks: [0.3, -0.75] } },
    { id: "price", cap: "THE BILL", card: "#FFCDD2", say: "Make me look like I just heard the price. It saves me so much time in stores.", f: { brows: [0.9, 0.9], smile: [-0.8, -0.35], top: [0.1, 0.5] } },
    { id: "bank", cap: "FOR THE BANK", card: "#CFD8DC", say: "A face for the bank. The kind of face that already has money.", f: { brows: [-0.55, 0.3], chin: [0.5, -0.25], smile: [-0.45, -0.3], hair: [0, -0.8] } },
    { id: "smile", cap: "HAPPY", card: "#F8BBD0", say: "I want to smile, and I want it to STAY. I've got family coming.", f: { smile: [1, 0.95], cheeks: [0.6, 0.55] } },
    { id: "less", cap: "LESS", card: "#ECEFF1", say: "Less. That's all. I look around, and there's so much of everything.", f: { ears: [-0.8, 0], chin: [-0.45, 0.8], cheeks: [-0.6, 0.2], hair: [-0.3, -0.8] } },
    { id: "tall", cap: "TALLER", card: "#D1C4E9", say: "I want to be taller. Only from the eyebrows up. I'm not greedy.", f: { top: [-0.2, 1], hair: [-0.1, 0.8] } },
    { id: "moon", cap: "THE MOON", card: "#7986CB", say: "The moon. Look at it. Round. Everybody looks up to it. Nobody asks it to move the car.", f: { cheeks: [0.7, 0.1], chin: [0.65, 0.35], top: [0.6, 0.1], hair: [0.1, -0.7] } },
    { id: "worry", cap: "MY MOTHER", card: "#FFE0B2", say: "Like my mother. So when I tell them to put on a sweater, they put on a SWEATER.", f: { brows: [0.85, -0.5], chin: [-0.35, -0.4], smile: [-0.3, -0.55] } },
    { id: "mustard", cap: "IMPORTANT", card: "#DCEDC8", say: "I found this man in a magazine. I don't know who he is. Neither does he. But look how IMPORTANT.", f: { hair: [0.8, 0.85], brows: [-0.75, 0.75], chin: [0.35, -0.45] } },
];
/** kind: none | "famous" | "hide" | "half" (the stories: stories.js). */
export function customer(seed, kind = "") {
    const u = k => h01(`face|${seed}|${k}`), at = (a, k) => a[Math.floor(u(k) * a.length)], w = u("sex") < 0.5, f = blank();
    // (nobody walks in as anybody's twin: a little of everything, gently, and the same on both sides, nearly)
    for (let i = 0; i < N; i++) f[i] = (u("b" + i) - 0.5) * 0.24; for (const [l, r] of [[2, 4], [6, 8], [12, 14]]) for (let k = 0; k < 2; k++) f[r + k] = f[l + k] * 0.8 + f[r + k] * 0.2;
    const W = WANTS[Math.floor(u("want") * WANTS.length)], j = {}; for (const k in W.f) j[k] = W.f[k].map((v, i) => (v ? v * (0.86 + u(k + i) * 0.22) : v));
    return { seed, kind, key: w ? "npcWoman" : "npcMan", name: at(w ? WOMEN : MEN, "name"), colors: { Top: at(TOPS, "top"), Bottom: at(BOTS, "bot"), Hair: at(HAIR, "hair"), Skin: at(SKIN, "skin") }, base: f, want: W, target: make(j, f), sneeze: u("ah") < 0.55 ? 0.35 + u("choo") * 0.4 : 0 };
}

// ── the three who are a story ──
/** What each of them wants, and how their face is judged (index.js): target · a picture with a cross on it · the other half. */
export const STORY = {
    famous: { key: "npcWoman", name: "Goldie Glick", colors: { Top: "#FFC107", Bottom: "#4A148C", Hair: "#F2D16B", Skin: "#FFD2B0" }, pay: 4, want: { id: "famous", cap: "LULU", card: "#F8BBD0", f: { smile: [0.75, 0.7], cheeks: [0.4, 0.4], brows: [0.4, 0.55], top: [0.15, 0.3] } },
        wear: { Top: "#4FC3F7", Bottom: "#283593", Hair: "#8B5A2B" },
        in: ["Don't scream. It's really me. Goldie Glick, from \"Good Evening with Goldie Glick\". Nobody's screaming? Fine.", "I'm tired of my face. EVERYBODY knows it. I want one that people are happy to see, and then a little worried. I brought a picture."], ask: "That's you, Doctor. I want to look like YOU.",
        say: "Like the picture. Like HER. The eyebrows, the cheeks, all of it. Even the part that's about to do something.", good: "I look… oh. I look like I just thought of something. Nobody's going to ask me for an autograph. They're going to ask me to LEAVE.", bad: "This is you? This is how you see YOURSELF? Doctor. Sit down. Have a cookie." },
    hide: { key: "npcMan", name: "Zalman Fleck", colors: { Top: "#78909C", Bottom: "#37474F", Hair: "#5D4037", Skin: "#F6C39E" }, pay: 3, want: { id: "hide", cap: "NOT THIS", card: "#FFE0B2", f: {} },
        in: ["Close the blinds. There aren't any blinds? …Close your eyes.", "My name's not Zalman Fleck, and I don't owe money to six people. Two of them are looking at your window."], ask: "This is a picture of me. I want everything EXCEPT this.",
        say: "Anybody. Make me ANYBODY. Just not him. He's in terrible trouble.", good: "Who's that? …Who's THAT? Oh, he's got nothing to worry about, that man. Look at him. I'm so jealous.", bad: "I still see him. In there. Looking out. He still owes everybody." },
    half: { key: "npcMan", name: "Mr. Tzweifel", colors: { Top: "#AB47BC", Bottom: "#4E342E", Hair: "#8D6E63", Skin: "#FFD2B0" }, pay: 2, want: { id: "half", cap: "", card: "#B2DFDB", f: { ears: [0.7, 0.5], brows: [0.7, 0.7], cheeks: [0.75, 0.35], chin: [0.4, -0.5], smile: [0.5, 0.6], hair: [0.3, 0.5] } },
        in: ["I couldn't decide. One doctor has a license, and one doctor has a cookie jar. So I'm having you both.", "Good afternoon. Dr. Fine. Licensed. Twice, I liked the first one. I've done my half. It took me four minutes. I had a sandwich."], ask: "Your half, \"Doctor\". Let's see it match.",
        say: "Just make it the same as the other side. My wife walks on both sides of me.", good: "Same. It's the SAME. I measured. I went to school for eleven years. …Who's your clay man?", bad: "Hm. From the left he's delighted. From the right he's a different man, and that man needs a lawyer. I'll be mentioning this at the Board." },
};
export function story(kind, seed) {
    const S = STORY[kind], c = customer(seed); Object.assign(c, { kind, key: S.key, name: S.name, colors: S.colors, want: Object.assign({ say: S.say }, S.want), pay: S.pay, sneeze: kind === "half" ? 0.4 : 0 });
    c.target = make(S.want.f, c.base); if (kind === "half") c.start = c.target.map((v, i) => ([2, 3, 6, 7, 12, 13].includes(i) ? c.base[i] : v));      // (Dr. Fine's side is done: hers are the ear, the eyebrow and the cheek on the left)
    return c;
}
