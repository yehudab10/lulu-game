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
  // the new stories (the two huge ones)
  r1: { kind: "strip", text: "Lend a hand.", y: 0.88, yTall: 0.755 },
  r2: { kind: "strip", text: "Try a new look.", y: 0.88, yTall: 0.755 },
  r3: { kind: "strip", text: "Eat something warm.", y: 0.88, yTall: 0.755 },
  r4: { kind: "strip", text: "Help with the dishes.", y: 0.88, yTall: 0.755 },
  r5: { kind: "strip", text: "Be a good neighbor.", y: 0.88, yTall: 0.755 },
  r6: { kind: "strip", text: "Read the small print.", y: 0.88, yTall: 0.755 },
  r7: { kind: "strip", text: "Let him rest.", y: 0.88, yTall: 0.755 },
  s1: { kind: "strip", text: "Learn the piano.", y: 0.88, yTall: 0.755 },
  s2: { kind: "strip", text: "Play nicely.", y: 0.88, yTall: 0.755 },
  s3: { kind: "strip", text: "Slow down in the corners.", y: 0.88, yTall: 0.755 },
  s4: { kind: "strip", text: "Find a quiet spot for lunch.", y: 0.93, yTall: 0.755 },
  k1: { kind: "film", text: "THEN SHE LEFT<br>THE PLANET.", tall: "THEN SHE<br>LEFT THE<br>PLANET.", y: 0.5, yTall: 0.48 },
  h1: { kind: "film", text: "SHE WAS HIRED<br>TO GET RID OF HIM.", tall: "SHE WAS<br>HIRED TO GET<br>RID OF HIM.", y: 0.5, yTall: 0.48 },
  h2: { kind: "film", text: "HE’S VERY HAPPY.", tall: "HE’S VERY<br>HAPPY.", y: 0.5, yTall: 0.48 },
  l1: { kind: "film", text: "SHE FAKED<br>HER OWN DEATH.", tall: "SHE FAKED<br>HER OWN<br>DEATH.", y: 0.5, yTall: 0.48 },
  h3: { kind: "film", text: "THEN SHE WAS<br>INVITED TO DINNER.", tall: "THEN SHE<br>WAS INVITED<br>TO DINNER.", y: 0.5, yTall: 0.48 },
  // the two big ones
  p5: { kind: "polite", text: "Sorry about that.", y: 0.885, yTall: 0.675 },
  p6: { kind: "polite", text: "Back to driving.", y: 0.885, yTall: 0.675 },
  q8: { kind: "strip", text: "Take public transport.", y: 0.88, yTall: 0.755 },
  q9: { kind: "strip", text: "Be kind to animals.", y: 0.8, yTall: 0.2 },
  q10: { kind: "strip", text: "Get some fresh air.", y: 0.88, yTall: 0.755 },
  q11: { kind: "strip", text: "Drive safely in the rain.", y: 0.88, yTall: 0.802 },
  q12: { kind: "strip", text: "Buy a little fruit.", y: 0.88, yTall: 0.755 },
  q13: { kind: "strip", text: "Settle things calmly.", y: 0.88, yTall: 0.755 },
  q14: { kind: "strip", text: "Watch your speed.", y: 0.88, yTall: 0.755 },
  q17: { kind: "strip", text: "Stop for lunch.", y: 0.88, yTall: 0.755 },
  q18: { kind: "strip", text: "Take a day off.", y: 0.88, yTall: 0.755 },
  q19: { kind: "strip", text: "Give way to others.", y: 0.88, yTall: 0.755 },
  q16: { kind: "strip", text: "Meet new people.", y: 0.12, yTall: 0.2 },
  g1: { kind: "film", text: "YOU KNOW GTA.", tall: "YOU KNOW<br>GTA.", y: 0.5, yTall: 0.48 },
  g2: { kind: "film", text: "SHE BUILT AN EMPIRE.", tall: "SHE BUILT<br>AN EMPIRE.", y: 0.5, yTall: 0.48 },
  g3: { kind: "film", text: "SHE MADE ENEMIES.", tall: "SHE MADE<br>ENEMIES.", y: 0.5, yTall: 0.48 },
  g4: { kind: "film", text: "THEY CAME FOR HER.", tall: "THEY CAME<br>FOR HER.", y: 0.5, yTall: 0.48 },
  g5: { kind: "film", text: "SHE DID HER TIME.", tall: "SHE DID<br>HER TIME.", y: 0.46, yTall: 0.45 }, g5b: { kind: "film2", text: "(It was a Tuesday.)", y: 0.585, yTall: 0.57 },
  g6: { kind: "film2", text: "(one moment.)", y: 0.5, yTall: 0.48 },
  g7: { kind: "film", text: "JEWISH GTA.", tall: "JEWISH<br>GTA.", y: 0.46, yTall: 0.45 }, g7b: { kind: "film2", text: "(no relation.)", y: 0.585, yTall: 0.57 },
  logo: { kind: "logo", y: 0.245, yTall: 0.275 },
  store: { kind: "play", text: "Download it on the <b>App Store</b> today", tall: "Download it on the<br><b>App Store</b> today", y: 0.585, yTall: 0.505 },
  webplay: { kind: "play", text: "Play on <b>lulu.boats</b>", y: 0.585, yTall: 0.515 },
  webon: { kind: "tag", text: "on your computer or mobile device", tall: "on your computer<br>or mobile device", y: 0.735, yTall: 0.62 },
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
// ── 😴 THE SLOW GAME, BIG: it bursts open, it apologises, it bursts open again — and midnight is the biggest hit ──
const NY = { gamma: 1.45, gain: 1.25, sat: 1.12 }, ST = { gamma: 1.35, gain: 1.15, sat: 1.12 }, CO = { gamma: 1.22, gain: 1.06, sat: 1.02 }, SQ = { gamma: 1.12, gain: 1.05, sat: 1.05 }, FL = { gamma: 1.02, gain: 1.06, sat: 1.28 }, PU = { gamma: 1.2, gain: 1.08, sat: 1.08 }, RO = { gamma: 1.02, gain: 1.03, sat: 1.18 };
const END = (sec, a = 0.75) => ({ shot: "away", from: 0.1, sec, snd: -10, words: [["logo", 0.05, 99], ["store", BAR * a, 99], ["visit", BAR * (a + 0.5), 99]], song: LAST - 2.5 * BAR });
const DESERT = { gamma: 1.06, sat: 1.1 }, NYF = { gamma: 1.25, gain: 1.12, sat: 1.1 }, SHUK = { gamma: 1.25, gain: 1.1, sat: 1.12 };
const FALSEEND = [pane("slow2", 0.2, 1.35, [["p5", 0.1, 9]], { stop: true, tiny: TUNE + 5.2, snd: -30 }), pane("slow1", 0.4, 1.55, [["p6", 0.05, 9]], { snd: -30, hush: 0.55 })];
const bigslow = [
  pane("slow1", 0.1, 1.9, [["p1", 0.2, 9]], { tiny: TUNE }),
  pane("slow2", 0.55, 2.5, [["p2", 0.15, 9]]),
  pane("slow3", 0.55, 1.8, [["p3", 0.1, 9]], { snd: -2 }),
  pane("slow4", 0.2, 2.1, [["p4", 0.1, 9]], { hush: 0.7 }),
  { shot: "boom", from: 0, bars: 2.5, snd: 1, song: BOOM, burst: 0.3 },
  { shot: "pursuit", from: 0.4, bars: 1.5, snd: -5, words: [["q2", 0.1, 9]], grade: PU },
  { shot: "coaster", from: 0.9, bars: 1.5, snd: 0, words: [["q1", 0.1, 9]], grade: CO },
  { shot: "chairs", from: 0.3, bars: 1.75, snd: 0, words: [["q3", 0.1, 9]] },
  { shot: "stage", from: 0.1, bars: 1, snd: -4 },
  { shot: "camel", from: 0.4, bars: 1.75, snd: 0, words: [["q17", 0.1, 9]], grade: DESERT },
  { shot: "couch", from: 1.0, bars: 1.5, snd: -2, words: [["q5", 0.1, 9]] },
  { shot: "ride", from: 0.8, bars: 1, snd: 0 },
  { shot: "float", from: 0.4, bars: 1.75, snd: 0, words: [["q18", 0.1, 9]] },
  { shot: "bird", from: 0.1, bars: 1.5, snd: 0, words: [["q9", 0.1, 9]] },
  { shot: "isle", from: 1.0, bars: 1.25, snd: -2 },
  { shot: "knight", from: 0.4, bars: 1.5, snd: 0, words: [["q8", 0.05, 9]] },
  { shot: "shuk", from: 0.1, bars: 1.5, snd: 0, grade: SHUK, words: [["q12", 0.1, 9]] },
  { shot: "camels", from: 0.2, bars: 1.75, snd: -2, grade: DESERT, words: [["q19", 0.1, 9]] },
  { shot: "piano", from: 0.2, bars: 1.75, snd: 0, words: [["q6", 0.1, 9]] },
  ...FALSEEND,
  { shot: "storm", from: 0.05, bars: 2.25, snd: -2, song: HIT, burst: 0.3, grade: { gamma: 1.08, gain: 1.0, sat: 1.12 }, words: [["q11", 0.45, 9]] },
  { shot: "hoops", from: 0.5, bars: 2, snd: -2, grade: RO, words: [["q14", 0.1, 9]] },
  { shot: "carts", from: 1.2, bars: 1.25, snd: -2, grade: RO },
  { shot: "snow", from: 0.02, bars: 1.55, snd: 0, words: [["q10", 0.05, 9]] },
  { shot: "parade", from: 0.1, bars: 1.75, snd: 0 },
  { shot: "gym", from: 1.3, bars: 1.25, snd: 0, words: [["q13", 0.05, 9]] },
  { shot: "qtrain", from: 0.1, bars: 1, snd: -4 },
  { shot: "farm", from: 0.6, bars: 0.75, snd: 0 },
  { shot: "beach", from: 0.1, bars: 1.25, snd: -2 },
  { shot: "fly", from: 0.2, bars: 2, snd: -2, grade: FL, words: [["q7", 0.4, 9]] },
  // a breath: three, two, one
  { shot: "ball", from: 0.33, sec: 2.97, snd: 4, stop: true, grade: SQ, steady: true },
  { shot: "ball", from: 3.3, bars: 2.5, snd: 0, grade: SQ, steady: true, song: STOP - 2.5 * BAR },
  pane("convoy", 0.3, 3.3, [["p2", 0.4, 9]], { stop: true, tiny: TUNE + 9.3, snd: -99 }),
  END(5.0),
];
// (the second half ends on the song's own dead stop, whatever is in it)
const toStop = (list, from, to) => { const i = list.findIndex(c => c.shot === from), j = list.findIndex((c, n) => n > i && to(c)); list[i] = Object.assign({}, list[i], { song: STOP - list.slice(i, j).reduce((n, c) => n + c.bars, 0) * BAR }); return list; };
toStop(bigslow, "storm", c => c.shot === "ball");
/** A shorter cut: the panes, titles and the end card stay; want = the shots that stay, with their new length in bars. */
const slowkeep = (list, want) => list.filter(c => c.pane || c.sec || want[c.shot]).map(c => c.pane || c.sec ? c : Object.assign({}, c, c.shot === "ball" ? {} : { bars: want[c.shot] }));
const bigslowshort = toStop(slowkeep(bigslow, { boom: 2, pursuit: 1.25, coaster: 1.25, chairs: 1.5, camel: 1.5, couch: 1.25, float: 1.5, bird: 1.25, piano: 1.25, storm: 1.75, hoops: 1.5, snow: 1.25, gym: 1, fly: 1.5, ball: 2.5 }), "storm", c => c.shot === "ball");
// ── 🎬 THE GAME NOBODY ASKED FOR, BIG: crime, power, family, the neighborhood. No picture of the slow game's is in it (the check is below) ──
const said = { zoom: { tall: [1.25, 0.4, 0.38], wide: [1.3, 0.5, 0.45] } };
const ENDNIGHT = sec => Object.assign(END(sec), { shot: "awaynight", grade: { gamma: 1.2, gain: 1.08, sat: 1.05 } });
const bignobody = [
  { shot: "jvan", from: 1.0, bars: 1.7, snd: -10, hit: 1, bed: 1, grade: { sat: 0.92, gamma: 1.35, gain: 1.12 } },
  card(1.25, [["g1", 0.05, 99]]),
  { shot: "nbank", from: 0.3, bars: 1.25, snd: -3, hit: 1, grade: { sat: 0.8, gamma: 1.35, gain: 1.1 } },
  card(1, [["n2", 0.05, 99]]),
  { shot: "vault", from: 0.2, bars: 1, snd: 0, hit: 0.8, grade: { sat: 0.8, gamma: 1.05, gain: 0.95 } },
  card(1.25, [["n3", 0.05, 99]]),
  { shot: "don", from: 0.45, sec: 3.3, snd: 2, hit: 1, grade: NOIR },
  card(1, [["n4", 0.05, 99]]),
  { shot: "drive", from: 1.5, bars: 1.6, snd: -4, hit: 0.7, grade: { gamma: 1.2, gain: 1.08, sat: 0.85 }, words: [["tAte", 0.5, 99]] },
  card(0.85, [["n5", 0.05, 99]]),
  { shot: "closed", from: 0.3, sec: 2.8, snd: 4, zoom: { tall: [1.4, 0.44, 0.44], wide: [1.4, 0.44, 0.45] }, grade: { gamma: 1.45, gain: 1.12, sat: 0.9 }, hit: 0.7 },
  card(1, [["g2", 0.05, 99]]),
  { shot: "crane", from: 0.5, bars: 1, snd: -2, hit: 0.6, grade: NOIR },
  { shot: "jet", from: 0.8, bars: 0.75, snd: -4, hit: 0.6, grade: NOIR },
  { shot: "tiara", from: 0.4, bars: 1, snd: -3, hit: 0.6, grade: { sat: 0.85 } },
  { shot: "pent", from: 0.7, bars: 0.75, snd: -3, hit: 0.6, grade: NOIR },
  { shot: "boat", from: 0.8, bars: 1, snd: -3, hit: 0.6, grade: NOIR },
  card(0.85, [["g3", 0.05, 99]]),
  { shot: "speech", from: 0.3, sec: 3.2, snd: 0, hit: 1, grade: NOIR },
  card(0.85, [["g4", 0.05, 99]]),
  { shot: "raid", from: 0.2, sec: 2.8, snd: 3, hit: 1, grade: NOIR },
  card(0.85, [["n6", 0.05, 99]]),
  { shot: "judge", from: 0.1, sec: 1.9, snd: 4, hit: 1, ...said, grade: NOIR },
  { shot: "bubbe", from: 0.15, sec: 2.4, snd: 4, zoom: { tall: [1.2, 0.43, 0.58], wide: [1.3, 0.62, 0.45] }, grade: NOIR },
  card(1.6, [["g5", 0.05, 99], ["g5b", BAR * 0.75, 99]]),
  { shot: "yard", from: 0.4, bars: 1, snd: 0, hit: 0.7, grade: NOIR },
  card(1.6, [["n7", 0.05, 99], ["n7b", BAR * 0.8, 99]], { bedEnd: true }),
  { shot: "nyc", from: 0.5, bars: 1.25, snd: -6, song: GROOVE, grade: NY },
  { shot: "pickles", from: 0.75, bars: 1.25, snd: 0 },
  { shot: "swap", from: 0.4, bars: 1.25, snd: 0 },
  { shot: "exchange", from: 1.6, bars: 1, snd: -2 },
  { shot: "river", from: 1.4, bars: 1.25, snd: 0 },
  { shot: "gala", from: 0.1, bars: 1.5, snd: -1 },
  { shot: "cabin", from: 0.8, bars: 0.75, snd: -2 },
  { shot: "hatch", from: 0.6, bars: 1.75, snd: 0 },
  card(1, [["g6", 0.12, 99]], { stop: true, bars: undefined, sec: 1.15, hit: undefined }),
  { shot: "nyfly", from: 0.1, bars: 2.5, snd: 1, song: STOP - 2.5 * BAR, grade: NYF },
  card(1.9, [["g7", 0.05, 99], ["g7b", BAR * 0.8, 99]], { stop: true, bars: undefined, sec: 2.5 }),
  card(1.9, [["n8", 0.05, 99], ["n8b", BAR * 0.85, 99]], { bars: undefined, sec: 2.6 }),
  card(1.9, [["n9", 0.05, 99], ["n9b", BAR * 0.8, 99]], { bars: undefined, sec: 2.7 }),
  ENDNIGHT(5.0),
];
const pick = (list, want) => want.map(([k, more]) => { const c = list.find(c => c.shot === k || (c.words && c.words[0] && c.black && c.words[0][0] === k)); if (!c) throw new Error("no such cut: " + k); return Object.assign({}, c, more); });
const bignobodyshort = pick(bignobody, [["jvan", { bars: 1.5 }], ["g1"], ["nbank", { bars: 1 }], ["n2", { bars: 0.85 }], ["n3", { bars: 1 }], ["don", { sec: 3.2 }], ["n5"], ["closed", { sec: 2.7 }], ["g2", { bars: 0.85 }], ["jet"], ["tiara", { bars: 0.85 }], ["boat", { bars: 0.75 }], ["g3"], ["speech", { sec: 3 }], ["g4"], ["raid", { sec: 2.6 }], ["n6"], ["judge"], ["bubbe"],
  ["n7", { bars: 1.5 }], ["nyc", { bars: 1, song: GROOVE + 8 * BAR }], ["pickles", { bars: 1 }], ["swap", { bars: 1 }], ["river", { bars: 1 }], ["gala", { bars: 1.25 }], ["hatch", { bars: 1.5 }], ["g6"], ["nyfly", { bars: 2, song: STOP - 2 * BAR }], ["g7"], ["awaynight", { sec: 5.0 }]]);
// ── 🎬 THE TWO HUGE ONES: the big films with the new stories in them (shots-huge.js). Nothing of one is in the other, as before. ──
/** Put cuts in after a shot (or a card, by its first word's id). */
const at = (list, k) => { const i = list.findIndex(c => c.shot === k || (c.black && c.words[0][0] === k)); if (i < 0) throw new Error("no such cut: " + k); return i; };
const insert = (list, more) => { list = list.map(c => Object.assign({}, c)); for (const [k, ...cs] of more) list.splice(at(list, k) + 1, 0, ...cs); return list; };
const INN = { gamma: 1.12, gain: 1.05, sat: 1.05 }, NIGHTIN = { gamma: 1.4, gain: 1.12, sat: 1.05 }, HGR = { gamma: 1.02, gain: 0.9, sat: 1.05 };
const WAIT = [];      // (shots that wait for something in the game: left out until then)
const hugeslow = insert(bigslow, [
  ["chairs", { shot: "flip", from: 2.55, bars: 1.5, snd: 0, words: [["r1", 0.1, 9]] }],
  ["couch", { shot: "drface", from: 0.35, bars: 1.75, snd: 0, words: [["r2", 0.1, 9]] }],
  ["float", { shot: "kugel", from: 0.4, bars: 1.25, snd: 0, words: [["r3", 0.05, 9]], grade: INN }, { shot: "dishes", from: 0.0, bars: 1.5, snd: 0, words: [["r4", 0.1, 9]] }],
  ["isle", { shot: "inch", from: 0.0, bars: 1.5, snd: 0, words: [["r5", 0.1, 9]], grade: NIGHTIN }],
  ["camels", { shot: "print2", from: 0.5, bars: 1.75, snd: 0, grade: { gamma: 0.62, gain: 0.97 }, words: [["r6", 0.05, 9]], zoom: { wide: [1.25, 0.32, 0.5], tall: [1.12, 0.5, 0.45] } }],
  ["piano", { shot: "boss", from: 1.25, bars: 2.25, snd: 2, words: [["r7", 0.1, 9]] }],
]);
/** The song goes back twelve bars (its own phrases) at this shot, so the longer first half still ends before its big hit. */
const again = (list, k) => { const j = at(list, k), i = at(list, "boom"); list[j] = Object.assign({}, list[j], { song: BOOM + (list.slice(i, j).reduce((n, c) => n + c.bars, 0) - 12) * BAR }); return list; };
// (the piano: long enough that he springs up again out of it)
Object.assign(hugeslow[at(hugeslow, "piano")], { from: 0.6, bars: 2, zoom: { wide: [1.14, 0.47, 0.38], tall: [1.28, 0.45, 0.36] } });
for (const k of WAIT) hugeslow.splice(at(hugeslow, k), 1);
again(hugeslow, "bird");
const hugeslowup = again(insert(slowkeep(hugeslow, { boom: 2, pursuit: 1.5, coaster: 1.25, chairs: 1.5, flip: 1.5, camel: 1.5, couch: 1.25, drface: 1.75, float: 1.5, kugel: 1.25, dishes: 1.25, bird: 1.5, inch: 1.5, knight: 1.25, shuk: 1.25, camels: 1.5, print2: 1.75, piano: 2, boss: 2.25, storm: 2, hoops: 1.75, snow: 1.5, parade: 1.25, gym: 1.25, qtrain: 0.75, beach: 1, fly: 1.75, ball: 2.5 }).map(c => { c = Object.assign({}, c); if (!["boom", "ball", "away"].includes(c.shot)) delete c.song; return c; }), []), "bird");
toStop(hugeslowup, "storm", c => c.shot === "ball");
const hugeslowshort = toStop(slowkeep(hugeslow, { boom: 1.75, pursuit: 1.25, coaster: 1.25, flip: 1.25, drface: 1.5, camel: 1.25, kugel: 1, dishes: 1, inch: 1.25, camels: 1.25, boss: 2.25, storm: 1.75, hoops: 1.5, gym: 1, fly: 1.5, ball: 2.25 }).map(c => { c = Object.assign({}, c); if (!["boom", "ball", "away"].includes(c.shot)) delete c.song; return c; }), "storm", c => c.shot === "ball");
const DINNER = [
  card(1.6, [["h3", 0.05, 99]], { stop: true, bars: undefined, sec: 2.1, hit: 0.8, bed: 1 }),
  { shot: "hgtable", from: 0.2, sec: 3.2, snd: -4, hit: 0.7, grade: HGR },
  { shot: "hgsoup", from: 0.4, sec: 2.4, snd: 0, hit: 0.5, grade: HGR },
  { shot: "hgpoint", from: 1.0, sec: 2.3, snd: 0, hit: 0.7, grade: HGR },
  { shot: "hgcarry", from: 0.6, sec: 2.9, snd: 0, hit: 0.5, grade: HGR },
  { shot: "hgforks", from: 0.6, sec: 2.2, snd: 0, hit: 0.5, grade: HGR },
  { shot: "hgduck", from: 0.3, sec: 2.6, snd: 3, bedEnd: true, grade: HGR },
  { shot: "hgcake", from: 1.7, bars: 1.5, snd: 2, grade: HGR, song: STOP - 4 * BAR },
];
const hugenobody = (() => {
  let l = insert(bignobody, [
    ["n5", { shot: "bkopen", from: 0.1, bars: 1.75, snd: 0, hit: 0.7, grade: { sat: 0.85, gamma: 1.05 } }],
    ["speech", card(1.35, [["h1", 0.05, 99]]), { shot: "hitphoto", from: 0.7, sec: 2.7, snd: 2, hit: 0.8, grade: { gamma: 0.95, gain: 0.94 }, zoom: { wide: [1.1, 0.5, 0.8], tall: [1, 0.5, 0.5] } }, card(0.9, [["h2", 0.05, 99]]), { shot: "corn", from: 1.0, bars: 1.5, snd: 0, hit: 0.5 }, card(1.1, [["l1", 0.05, 99]]), { shot: "latepull", from: 0.1, bars: 1.2, snd: 0, hit: 0.7 }, { shot: "latecoat", from: 0.05, bars: 1, snd: 0, hit: 0.7 }, { shot: "latehand", from: 0.4, bars: 1.1, snd: 0, hit: 0.5, zoom: { wide: [1.3, 0.38, 0.45], tall: [1, 0.5, 0.5] } }],
    ["g4", { shot: "fedsmen", from: 0.65, bars: 1.4, snd: 0, hit: 1, grade: NOIR }],
    ["swap", { shot: "board", from: 0.0, bars: 1.25, snd: 0 }],
  ]);
  l[at(l, "nbank")] = { shot: "bkwalk", from: 0.2, bars: 1.5, snd: -3, hit: 1, grade: { sat: 0.8, gamma: 1.1, gain: 1.02 } }; l[at(l, "vault")] = { shot: "bkdial", from: 0.15, sec: 2.2, snd: 3, hit: 0.8, grade: { sat: 0.8, gamma: 1.12, gain: 1.03 } };
  l = l.filter(c => !["jet", "cabin", "exchange", "pent", "river", "pickles"].includes(c.shot)); l.splice(at(l, "g6"), 1, ...DINNER); return l;
})();
const hugenobodyup = pick(hugenobody, [["jvan", { bars: 1.5 }], ["g1", { bars: 1 }], ["bkwalk", { bars: 1.25 }], ["n2", { bars: 0.85 }], ["bkdial", { sec: 2 }], ["n3", { bars: 1 }], ["don", { sec: 3.2 }], ["n5"], ["bkopen", { bars: 1.5 }], ["closed", { sec: 2.6 }], ["g2", { bars: 0.85 }], ["tiara", { bars: 0.75 }], ["boat", { bars: 0.75 }], ["g3"], ["speech", { sec: 2.9 }], ["h1", { bars: 1.25 }], ["hitphoto", { sec: 2.6 }], ["h2"], ["corn", { bars: 1.25 }], ["l1"], ["latepull", { bars: 1.1 }], ["latecoat", { bars: 0.9 }], ["latehand", { bars: 1 }], ["g4"], ["fedsmen", { bars: 1.25, from: 0.8 }], ["raid", { sec: 2.6 }], ["n6"], ["judge"], ["bubbe"],
  ["n7", { bars: 1.5 }], ["nyc", { bars: 1.25 }], ["swap", { bars: 1 }], ["board", { bars: 1 }], ["gala", { bars: 1.25 }], ["hatch", { bars: 1.5 }], ["h3", { sec: 1.9 }], ["hgtable", { sec: 2.9 }], ["hgsoup", { sec: 2 }], ["hgpoint", { sec: 2.1 }], ["hgcarry", { sec: 2.6 }], ["hgduck", { sec: 2.3 }], ["hgcake", { bars: 1.5 }], ["nyfly", { bars: 2.5 }], ["g7", { sec: 2.2 }], ["n8", { sec: 2.3 }], ["awaynight", { sec: 4.6 }]]);
const hugenobodyshort = pick(hugenobody, [["jvan", { bars: 1.25 }], ["g1", { bars: 1 }], ["bkwalk", { bars: 1 }], ["n2", { bars: 0.85 }], ["bkdial", { sec: 1.8 }], ["n3", { bars: 0.9 }], ["don", { sec: 3.1 }], ["n5"], ["bkopen", { bars: 1.25 }], ["closed", { sec: 2.5 }], ["h1", { bars: 1.2 }], ["hitphoto", { sec: 2.5 }], ["h2"], ["corn", { bars: 1.1 }], ["l1", { bars: 1 }], ["latecoat", { bars: 0.9 }], ["latehand", { bars: 0.9 }], ["g4"], ["fedsmen", { bars: 1.1, from: 0.95 }],
  ["n7", { bars: 1.4 }], ["nyc", { bars: 1 }], ["gala", { bars: 1 }], ["hatch", { bars: 1.5 }], ["h3", { sec: 1.8 }], ["hgtable", { sec: 2.5 }], ["hgpoint", { sec: 1.9 }], ["hgcarry", { sec: 2.3 }], ["hgduck", { sec: 2.1 }], ["nyfly", { bars: 2, song: STOP - 2 * BAR }], ["g7", { sec: 2.1 }], ["awaynight", { sec: 4.4 }]]);
// ── 🌙 THE MOON ONES (2026-12-27): the huge films with the rocket, the moon, the piano, the hoop, table tennis, the toy train. The slow game has the moon, the other one the launch and the window. ──
const free = l => l.map(c => { c = Object.assign({}, c); if (!["boom", "ball", "away"].includes(c.shot)) delete c.song; return c; });
const NEWSLOW = [
  ["float", { shot: "pong", from: 0.2, bars: 1.25, snd: 0, words: [["s2", 0.05, 9]] }],
  ["shuk", { shot: "toytrain", from: 0.3, bars: 1.5, snd: 2, words: [["s3", 0.05, 9]], zoom: { wide: [1, 0.5, 0.5], tall: [1.7, 0.42, 0.86] } }],
  ["print2", { shot: "playpiano", from: 0.3, bars: 1.5, snd: 2, words: [["s1", 0.05, 9]], grade: { gamma: 1.12, gain: 1.05 } }],
  ["fly", { shot: "picnic", from: 0.3, bars: 2.5, snd: 0, words: [["s4", 0.1, 9]] }],
];
const moonslow = again(insert(free(hugeslow), NEWSLOW).filter(c => !["stage", "ride", "isle", "carts", "farm", "qtrain"].includes(c.shot)), "bird"); toStop(moonslow, "storm", c => c.shot === "ball");
const moonslowup = again(slowkeep(free(moonslow), { boom: 2, pursuit: 1.25, coaster: 1.25, flip: 1.5, camel: 1.25, drface: 1.75, float: 1.25, pong: 1.25, kugel: 1, dishes: 1.25, bird: 1.25, inch: 1.5, knight: 1, toytrain: 1.5, camels: 1.25, print2: 1.75, playpiano: 1.25, piano: 2, boss: 2.25, storm: 1.75, hoops: 1.5, snow: 1.25, gym: 1.25, fly: 1.5, picnic: 2.5, ball: 2.5 }), "bird"); toStop(moonslowup, "storm", c => c.shot === "ball");
const moonslowshort = toStop(slowkeep(free(moonslow), { boom: 1.75, pursuit: 1.25, flip: 1.25, drface: 1.5, camel: 1, inch: 1.25, playpiano: 1.25, piano: 2, boss: 2.25, storm: 1.75, hoops: 1.25, fly: 1.25, picnic: 2.25, ball: 2.25 }), "storm", c => c.shot === "ball");
const LEFT = [
  card(1.3, [["k1", 0.05, 99]], { bars: undefined, sec: 2, hit: 0.8 }),
  { shot: "launch", from: 1.1, bars: 2, snd: 3, song: STOP - 3.6 * BAR },
  { shot: "launch2", from: 0.4, bars: 1.6, snd: 0 },
  { shot: "capsule2", from: 0.1, sec: 4.2, snd: 0, stop: true, words: [["tSweater", 0.9, 99]] },
];
const moonnobody = (() => {
  const l = hugenobody.map(c => Object.assign({}, c)), cake = l[at(l, "hgcake")], fly = l.splice(at(l, "nyfly"), 1)[0]; delete cake.song; delete cake.bars; cake.sec = 2.1; delete l[at(l, "hgduck")].bedEnd; cake.bedEnd = true;
  l.splice(at(l, "hgcake") + 1, 0, ...LEFT); l.splice(at(l, "gala"), 1); l.splice(at(l, "board") + 1, 0, { shot: "shoot", from: 0, bars: 1.4, snd: 0 }); l.splice(at(l, "hatch"), 1, Object.assign({}, fly, { bars: 2, song: undefined }));
  return l.filter(c => !["hgforks", "crane"].includes(c.shot)).map(c => { if (c.song === undefined) delete c.song; return c; });
})();
const moonnobodyup = pick(moonnobody, [["jvan", { bars: 1.4 }], ["g1", { bars: 0.95 }], ["bkwalk", { bars: 1.2 }], ["n2", { bars: 0.85 }], ["bkdial", { sec: 1.9 }], ["n3", { bars: 0.9 }], ["don", { sec: 3.1 }], ["n5"], ["bkopen", { bars: 1.3 }], ["closed", { sec: 2.5 }], ["h1", { bars: 1.2 }], ["hitphoto", { sec: 2.5 }], ["h2"], ["corn", { bars: 1.15 }], ["l1", { bars: 1 }], ["latepull", { bars: 1.1 }], ["latecoat", { bars: 0.9 }], ["latehand", { bars: 0.9 }], ["g4"], ["fedsmen", { bars: 1.25, from: 0.8 }], ["raid", { sec: 2.5 }], ["n6"], ["judge"], ["bubbe", { sec: 2.2 }],
  ["n7", { bars: 1.4 }], ["nyc", { bars: 1 }], ["swap", { bars: 1 }], ["board", { bars: 1 }], ["shoot", { bars: 1.3 }], ["nyfly", { bars: 1.7 }], ["h3", { sec: 1.9 }], ["hgtable", { sec: 2.7 }], ["hgpoint", { sec: 2 }], ["hgcarry", { sec: 2.4 }], ["hgduck", { sec: 2.2 }], ["hgcake", { sec: 2 }], ["k1", { sec: 1.9 }], ["launch"], ["launch2"], ["capsule2", { sec: 3.9 }], ["g7", { sec: 2.1 }], ["n8", { sec: 2.2 }], ["awaynight", { sec: 4.4 }]]);
const moonnobodyshort = pick(moonnobody, [["jvan", { bars: 1.1 }], ["g1", { bars: 0.95 }], ["bkdial", { sec: 1.8 }], ["n2", { bars: 0.85 }], ["n3", { bars: 0.9 }], ["don", { sec: 3 }], ["n5", { bars: 0.8 }], ["bkopen", { bars: 1.1 }], ["closed", { sec: 2.4 }], ["h1", { bars: 1.1 }], ["hitphoto", { sec: 2.4 }], ["h2", { bars: 0.8 }], ["corn", { bars: 1 }], ["l1", { bars: 0.95 }], ["latecoat", { bars: 0.8 }], ["latehand", { bars: 0.85 }],
  ["n7", { bars: 1.3 }], ["nyc", { bars: 1 }], ["shoot", { bars: 1.2 }], ["nyfly", { bars: 1.5 }], ["h3", { sec: 1.8 }], ["hgtable", { sec: 2.3 }], ["hgpoint", { sec: 1.8 }], ["hgcarry", { sec: 2 }], ["hgduck", { sec: 2, bedEnd: true }], ["k1", { sec: 1.8 }], ["launch", { bars: 1.5, from: 1.5, song: STOP - 2.7 * BAR }], ["launch2", { bars: 1.2 }], ["capsule2", { sec: 3.6 }], ["g7", { sec: 2 }], ["awaynight", { sec: 4.2 }]]);
/** Two films that go out together never show the same thing: no shot in both, and no shot of one that is another angle on a shot of the other. */
const TWINS = [["bank", "nbank"], ["pursuit", "nchase"], ["storm", "nchase"], ["convoy", "nchase"], ["pursuit", "nvan"], ["storm", "nvan"]];
for (const [one, two] of [[[bigslow, bigslowshort], [bignobody, bignobodyshort]], [[hugeslow, hugeslowup, hugeslowshort], [hugenobody, hugenobodyup, hugenobodyshort]], [[moonslow, moonslowup, moonslowshort], [moonnobody, moonnobodyup, moonnobodyshort]]]) {
  const of = l => new Set(l.flat().filter(c => c.shot).map(c => c.shot)), A = of(one), B = of(two), both = [...A].filter(k => B.has(k)), twins = TWINS.filter(([a, b]) => (A.has(a) && B.has(b)) || (A.has(b) && B.has(a)));
  if (both.length || twins.length) throw new Error("two films share pictures: " + [...both, ...twins.map(t => t.join(" / "))].join(", "));
}
module.exports = { moonslow, moonslowup, moonslowshort, moonnobody, moonnobodyup, moonnobodyshort, hugeslow, hugeslowup, hugeslowshort, hugenobody, hugenobodyup, hugenobodyshort, bigslow, bigslowup: bigslow, bigslowshort, bignobody, bignobodyup: bignobody, bignobodyshort, nobody, nobodyup: nobody, BAR, TITLES, wide, tall, story, slow: slow("wide"), slowup: slow("tall") };
if (require.main === module) console.log(JSON.stringify(module.exports));
