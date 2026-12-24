// 🎬 THE CUT, as data: which take, from where, how long (in BARS of the song or in seconds), the words, the voices, the sound.
// build.py reads it (node scripts/trailer/edit.js → JSON). Music: 'Left Lane Getaway' (3d/assets/music/chase.mp3, the game's chase song, made for it):
// 173.72 beats a minute, a bar = 1.3816 s; stop-time hits from 58.6 s, the groove lands at 64.1 s, its climax ends on a dead stop at 91.76 s, and the
// song's own last hit is at 107.6 s.
const BAR = 4 * 60 / 173.72, HIT = 58.585, GROOVE = HIT + 4 * BAR, STOP = GROOVE + 20 * BAR, LAST = 107.63;
// at the end of a line: [text, y (0–1), yTall]; kind: big (white, ink edge) · tag (a cream pill) · card (on black) · play (the pink button) · logo
const TITLES = {
  five: { text: "SHE SAID <b>FIVE MINUTES.</b>", tall: "SHE SAID<br><b>FIVE MINUTES.</b>", y: 0.86, yTall: 0.735 },
  night: { kind: "tag", text: "LAST NIGHT", y: 0.90, yTall: 0.77 },
  four: { kind: "card", text: "FOUR MINUTES LATER", tall: "FOUR<br>MINUTES<br>LATER", y: 0.5 },
  one: { text: "ONE MORE <b>MINUTE.</b>", tall: "ONE MORE<br><b>MINUTE.</b>", y: 0.86, yTall: 0.73 },
  six: { text: "OKAY. <b>SIX MINUTES.</b>", tall: "OKAY.<br><b>SIX MINUTES.</b>", y: 0.86, yTall: 0.73 },
  // texts from Ima (her voice is not in the film): lines the game has her say
  tMother: { kind: "text", text: "Lulu, it's your mother.", tall: "Lulu, it's your<br>mother.", y: 0.13, yTall: 0.205 },
  tDrive: { kind: "text", text: "Drive carefully, sweetheart.", tall: "Drive carefully,<br>sweetheart.", y: 0.13, yTall: 0.205 },
  tEat: { kind: "text", text: "Did you eat something today?", tall: "Did you eat<br>something today?", y: 0.13, yTall: 0.205 },
  tSweater: { kind: "text", text: "Are you wearing a sweater?", tall: "Are you wearing<br>a sweater?", y: 0.13, yTall: 0.205 },
  tCall: { kind: "text", text: "Call your mother.", y: 0.905, yTall: 0.755 },
  // the slow game's captions: small, polite, in a font that has never done anything wrong. (p = on its page · the same words later, on a strip, over the disaster)
  p1: { kind: "polite", text: "A relaxing driving game.", y: 0.885, yTall: 0.675 },
  p2: { kind: "polite", text: "Obey the speed limit.", y: 0.885, yTall: 0.675 },
  p3: { kind: "polite", text: "Collect coins.", y: 0.885, yTall: 0.675 },
  p4: { kind: "polite", text: "That’s it. That’s the game.", y: 0.885, yTall: 0.675 },
  q1: { kind: "strip", text: "A relaxing driving game.", y: 0.88, yTall: 0.755 },
  q2: { kind: "strip", text: "Obey the speed limit.", y: 0.88, yTall: 0.755 },
  q3: { kind: "strip", text: "Collect coins.", y: 0.88, yTall: 0.755 },
  q5: { kind: "strip", text: "Help your neighbors.", y: 0.88, yTall: 0.755 },
  q6: { kind: "strip", text: "Enjoy the music.", y: 0.88, yTall: 0.755 },
  q7: { kind: "strip", text: "Stay in your lane.", y: 0.88, yTall: 0.755 },
  // the game nobody asked for: white serif capitals on black, no smile. b = the second line of the same card, a moment later
  n1: { kind: "film", text: "YOU KNOW THAT GAME.", tall: "YOU KNOW<br>THAT GAME.", y: 0.45, yTall: 0.44 }, n1b: { kind: "film2", text: "With the cars. And the crime.", tall: "With the cars.<br>And the crime.", y: 0.585, yTall: 0.575 },
  n2: { kind: "film", text: "THIS IS THAT.", y: 0.5, yTall: 0.48 },
  n3: { kind: "film", text: "BUT JEWISH.", y: 0.5, yTall: 0.48 },
  n4: { kind: "film", text: "SHE ANSWERS TO NOBODY.", tall: "SHE ANSWERS<br>TO NOBODY.", y: 0.5, yTall: 0.48 },
  n5: { kind: "film", text: "STEAL ANYTHING.", tall: "STEAL<br>ANYTHING.", y: 0.5, yTall: 0.48 },
  n6: { kind: "film", text: "FACE JUSTICE.", tall: "FACE<br>JUSTICE.", y: 0.5, yTall: 0.48 },
  n7: { kind: "film", text: "NO RULES.", y: 0.46, yTall: 0.45 }, n7b: { kind: "film2", text: "(some rules.)", y: 0.585, yTall: 0.54 },
  n8: { kind: "film", text: "THE GAME<br>NOBODY ASKED FOR.", tall: "THE GAME<br>NOBODY<br>ASKED FOR.", y: 0.43, yTall: 0.42 }, n8b: { kind: "film2", text: "We made it anyway.", y: 0.62, yTall: 0.565 },
  n9: { kind: "film", text: "NOT FOR KIDS.", tall: "NOT<br>FOR KIDS.", y: 0.45, yTall: 0.43 }, n9b: { kind: "film2", text: "Your mother will also have questions.", tall: "Your mother will also<br>have questions.", y: 0.585, yTall: 0.56 },
  tAte: { kind: "text", text: "Did you eat?", y: 0.13, yTall: 0.205 },
  logo: { kind: "logo", y: 0.245, yTall: 0.275 },
  store: { kind: "play", text: "Download it on the <b>App Store</b> today", tall: "Download it on the<br><b>App Store</b> today", y: 0.585, yTall: 0.505 },
  visit: { kind: "tag", text: "or visit <b>lulu.boats</b> on a computer", tall: "or visit <b>lulu.boats</b><br>on a computer", y: 0.735, yTall: 0.635 },
};
// a cut: shot · from (s into the take) · bars | sec · words: [[title, in, out]] (s into the cut) · say: [[voice line, at, "phone" | "door"]] · snd: the game's own sound, dB · grade
const N = { gamma: 1.32, gain: 1.12, sat: 1.05 };       // (a night on a phone in daylight: lifted a little)
const D = { gamma: 1.22, gain: 1.1, sat: 1.12 }, DI = { gamma: 1.5, gain: 1.15, sat: 1.08 };      // (dawn; the porch's shade at dawn)
const wide = [
  { shot: "chopper", from: 0.1, bars: 3, snd: -7, words: [["tMother", 0.1, 9], ["five", BAR, 9]], song: LAST - 4 * BAR - 4 * BAR },
  { shot: "home", from: 0.2, sec: 3.9, snd: 6, grade: N, spot: { wide: [0.455, 0.42, 0.32, 1.65], tall: [0.27, 0.47, 0.2, 1.65] }, words: [["night", 0.1, 1.7]] },
  { shot: "drive", from: 0.1, bars: 2, snd: -4, grade: { gamma: 1.18, gain: 1.08, sat: 1.05 }, words: [["tDrive", BAR / 2, 9]], song: HIT },
  { shot: "rain", from: 0.1, bars: 1, snd: 0, grade: { gamma: 1.08, sat: 1.1 } },
  { black: true, bars: 1, words: [["four", 0, 9]] },
  { shot: "chase", from: 0.1, bars: 2, snd: -5, say: [["cop.pink", 0.12, "horn"]] },
  { shot: "play", from: 0.75, bars: 1, snd: -6 },
  { shot: "net", from: 0.1, bars: 2, snd: -5 },
  { shot: "fry", from: 0.1, bars: 2, snd: 2, words: [["tEat", 0.05, 1.4]] },
  { shot: "gala", from: 0.1, bars: 1.5, snd: -1 },
  { shot: "square", from: 0.1, bars: 2, snd: -2, grade: { gamma: 1.12, gain: 1.05, sat: 1.05 }, words: [["tSweater", BAR / 4, 9]] },
  { shot: "coaster", from: 0.6, bars: 1.5, snd: 0, grade: { gamma: 1.14, gain: 1.05, sat: 1.05 } },
  { shot: "bunker", from: 0.4, bars: 1.5, snd: 0 },
  { shot: "stage", from: 0.1, bars: 1, snd: -4 },
  { shot: "qtrain", from: 0.1, bars: 1, snd: -4 },
  { shot: "farm", from: 0.6, bars: 0.5, snd: 0 },
  { shot: "fly", from: 0.05, bars: 2, snd: -1, grade: { gamma: 1.02, gain: 1.06, sat: 1.28 } },
  { shot: "yacht", from: 0.15, bars: 2, snd: -4, words: [["one", 1.0, 9]] },
  { shot: "horn", from: 0, sec: 2.4, snd: 1, stop: true },
  { shot: "home2", from: 0.6, sec: 2.0, snd: 5, grade: D },
  { shot: "ima", from: 0.15, sec: 2.4, snd: 8, grade: DI, spot: { wide: [0.43, 0.44, 0.45, 1.6], tall: [0.48, 0.49, 0.26, 1.6] } },
  { shot: "back", from: 3.2, sec: 2.0, snd: 8, grade: D, words: [["six", 0.25, 9]] },
  { shot: "away", from: 0.1, sec: 5.9, snd: -10, words: [["logo", 0.05, 99], ["store", BAR, 99], ["visit", BAR * 1.5, 99], ["tCall", 3 * BAR + 0.2, 99]], song: LAST - 3 * BAR },
];
const tall = [
  { shot: "chopper", from: 0.1, bars: 2, snd: -7, words: [["tMother", 0.1, 9], ["five", BAR * 0.75, 9]], song: LAST - 8 * BAR },
  { shot: "home", from: 0.5, sec: 2.3, snd: 6, grade: N, spot: { wide: [0.455, 0.42, 0.32, 1.65], tall: [0.27, 0.47, 0.2, 1.65] }, words: [["night", 0.05, 1.3]] },
  { black: true, bars: 1, words: [["four", 0, 9]], song: GROOVE - BAR },
  { shot: "net", from: 0.1, bars: 2, snd: -5, song: STOP - 9 * BAR, say: [["cop.pink", 0.05, "horn"]] },
  { shot: "fry", from: 0.1, bars: 2, snd: 2, words: [["tEat", 0.05, 1.4]] },
  { shot: "gala", from: 0.1, bars: 1, snd: -1 },
  { shot: "coaster", from: 1.6, bars: 1, snd: 0, grade: { gamma: 1.25, gain: 1.08, sat: 1.0 } },
  { shot: "fly", from: 0.15, bars: 1.5, snd: -1, grade: { gamma: 1.02, gain: 1.06, sat: 1.28 } },
  { shot: "yacht", from: 0.3, bars: 1.5, snd: -4, words: [["one", 0.5, 9]] },
  { shot: "horn", from: 0, sec: 1.6, snd: 1, stop: true },
  { shot: "ima", from: 0.25, sec: 2.0, snd: 8, grade: DI, spot: { wide: [0.43, 0.44, 0.45, 1.6], tall: [0.48, 0.49, 0.26, 1.6] } },
  { shot: "back", from: 3.2, sec: 2.0, snd: 8, grade: D, words: [["six", 0.25, 9]] },
  { shot: "away", from: 0.1, sec: 4.95, snd: -10, words: [["logo", 0.05, 99], ["store", BAR * 0.75, 99], ["visit", BAR * 1.25, 99], ["tCall", 2 * BAR + 0.6, 99]], song: LAST - 2 * BAR },
];
// the whole story upright (a WhatsApp status: under 60 s): the wide cut with the upright takes
const G = { play: { from: 2.1 }, coaster: { grade: { gamma: 1.25, gain: 1.08, sat: 1.0 } } };
const story = wide.map(c => Object.assign({}, c, G[c.shot]));

// ── 😴 THE SLOW GAME: a small dull picture on a beige page (pane), a tiny tune — then the picture bursts open (burst) ──
// The tune: 'Now Serving 37', the game's own hold music (3d/assets/music/office.mp3), as if from the speaker in an elevator (tiny: s into the song).
// The song comes in half a bar early (21.98 s): that is the BOOM.
const BOOM = HIT - 26 * BAR - BAR / 2, TUNE = 1.0, FLAT = { sat: 0.62, gain: 0.86, lift: 0.1 };
const pane = (shot, from, sec, words, more) => Object.assign({ shot, from, sec, pane: true, snd: -16, grade: FLAT, words }, more);
const slow = shape => [
  pane("slow1", 0.1, 2.1, [["p1", 0.25, 9]], { tiny: TUNE }),
  pane("slow2", 0.55, 3.0, [["p2", 0.15, 9]]),
  pane("slow3", 0.55, 2.0, [["p3", 0.1, 9]], { snd: -2 }),
  pane("slow4", 0.2, 2.2, [["p4", 0.15, 9]], { hush: 0.75 }),
  { shot: "boom", from: 0, bars: 3, snd: 1, song: BOOM, burst: 0.3 },
  { shot: "pursuit", from: 0.4, bars: 1.5, snd: -5, words: [["q2", 0.1, 9]], grade: { gamma: 1.2, gain: 1.08, sat: 1.08 } },
  { shot: "coaster", from: 1.35, bars: 1, snd: 0, grade: { gamma: 1.22, gain: 1.06, sat: 1.02 } },
  { shot: "bank", from: 0.25, bars: 1.5, snd: -2, words: [["q3", 0.1, 9]] },
  { shot: "square", from: 1.1, bars: 1, snd: -2, grade: { gamma: 1.12, gain: 1.05, sat: 1.05 } },
  { shot: "couch", from: 1.0, bars: 1.5, snd: -2, words: [["q5", 0.1, 9]] },
  { shot: "stage", from: 0.1, bars: 1, snd: -4 },
  { shot: "gala", from: 0.1, bars: 2, snd: -1, words: [["q1", 0.35, 9]] },
  { shot: "bunker", from: 0.45, sec: 2.35, snd: 4 },
  { shot: "piano", from: 0, bars: 2.5, snd: 0, words: [["q6", 0.1, 9]], song: HIT },
  { shot: "qtrain", from: 0.1, bars: 1, snd: -4 },
  { shot: "farm", from: 0.6, bars: 0.5, snd: 0 },
  { shot: "chopper", from: 0.4, bars: 1.5, snd: -6 },
  { shot: "yacht", from: 0.3, bars: 1.5, snd: -4 },
  { shot: "fly", from: 0.2, bars: 2, snd: -2, grade: { gamma: 1.02, gain: 1.06, sat: 1.28 }, words: [["q7", 0.5, 9]], song: STOP - 2 * BAR },
  pane("convoy", 0.3, 3.6, [["p2", 0.5, 9]], { stop: true, tiny: TUNE + 9.3, snd: -99 }),
  { shot: "away", from: 0.1, sec: 5.4, snd: -10, words: [["logo", 0.05, 99], ["store", BAR * 0.75, 99], ["visit", BAR * 1.25, 99]], song: LAST - 2.5 * BAR },
];

// ── 🎬 THE GAME NOBODY ASKED FOR: a very serious crime trailer about a girl from Midwood ──
// hit = one low hit under the cut (the song's own stop-time hit, an octave down: build.py), bed = the song itself at half speed, far away.
const NOIR = { sat: 0.72, gamma: 1.06, gain: 1.02 }, card = (bars, words, more) => Object.assign({ black: "#000", bars, words, hit: 1 }, more);
const nobody = [
  { shot: "nchase", from: 0.2, bars: 2, snd: -10, hit: 1, bed: 1, grade: { sat: 0.85, gamma: 1.08, gain: 0.92 } },
  card(2, [["n1", 0.05, 99], ["n1b", BAR * 0.8, 99]]),
  { shot: "nbank", from: 0.3, bars: 1.5, snd: -3, hit: 1, grade: { sat: 0.8, gamma: 1.35, gain: 1.1 } },
  card(1, [["n2", 0.05, 99]]),
  card(1.25, [["n3", 0.05, 99]]),
  { shot: "don", from: 0.45, sec: 3.4, snd: 2, hit: 1, grade: NOIR },
  card(1.25, [["n4", 0.05, 99]]),
  { shot: "drive", from: 1.5, bars: 2, snd: -4, hit: 0.7, grade: { gamma: 1.2, gain: 1.08, sat: 0.85 }, words: [["tAte", 0.7, 99]] },
  card(1, [["n5", 0.05, 99]]),
  { shot: "closed", from: 0.2, sec: 3.1, snd: 4, zoom: { tall: [1.4, 0.44, 0.44], wide: [1.4, 0.44, 0.45] }, grade: { gamma: 1.45, gain: 1.12, sat: 0.9 }, hit: 0.7 },
  card(1, [["n6", 0.05, 99]]),
  { shot: "judge", from: 0.1, sec: 2.0, snd: 4, hit: 1, zoom: { tall: [1.25, 0.4, 0.38], wide: [1.3, 0.5, 0.45] }, grade: NOIR },
  { shot: "bubbe", from: 0.15, sec: 2.5, snd: 4, zoom: { tall: [1.2, 0.43, 0.58], wide: [1.3, 0.62, 0.45] }, grade: NOIR },
  card(1.75, [["n7", 0.05, 99], ["n7b", BAR * 0.85, 99]], { bedEnd: true }),
  { shot: "nvan", from: 1.1, bars: 1.5, snd: -4, song: GROOVE + 8 * BAR, grade: { sat: 0.95, gamma: 1.3, gain: 1.08 } },
  { shot: "pickles", from: 0.75, bars: 1.5, snd: 0 },
  { shot: "piano", from: 0.35, bars: 1.5, snd: 0 },
  { shot: "coaster", from: 1.35, bars: 1, snd: 0, grade: { gamma: 1.22, gain: 1.06, sat: 1.02 } },
  { shot: "pursuit", from: 1.2, bars: 1, snd: -5, grade: { gamma: 1.2, gain: 1.08, sat: 1.08 } },
  { shot: "boom", from: 0.3, bars: 2.5, snd: 0 },
  card(1.9, [["n8", 0.05, 99], ["n8b", BAR * 0.95, 99]], { stop: true, bars: undefined, sec: 2.75 }),
  card(1.9, [["n9", 0.05, 99], ["n9b", BAR * 0.8, 99]], { bars: undefined, sec: 3.0 }),
  { shot: "away", from: 0.1, sec: 5.4, snd: -10, words: [["logo", 0.05, 99], ["store", BAR * 0.75, 99], ["visit", BAR * 1.25, 99]], song: LAST - 2.5 * BAR },
];
module.exports = { nobody, nobodyup: nobody, BAR, TITLES, wide, tall, story, slow: slow("wide"), slowup: slow("tall") };
if (require.main === module) console.log(JSON.stringify(module.exports));
