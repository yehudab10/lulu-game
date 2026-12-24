// 🎬 THE CUT, as data: which take, from where, how long (in BARS of the song or in seconds), the words, the voices, the sound.
// build.py reads it (node scripts/trailer/edit.js → JSON). Music: 'Left Lane Getaway' (3d/assets/music/chase.mp3, the game's chase song, made for it):
// 173.72 beats a minute, a bar = 1.3816 s; stop-time hits from 58.6 s, the groove lands at 64.1 s, its climax ends on a dead stop at 91.76 s, and the
// song's own last hit is at 107.6 s.
const BAR = 4 * 60 / 173.72, HIT = 58.585, GROOVE = HIT + 4 * BAR, STOP = GROOVE + 20 * BAR, LAST = 107.63;
// at the end of a line: [text, y (0–1), yTall]; kind: big (white, ink edge) · tag (a cream pill) · card (on black) · play (the pink button) · logo
const TITLES = {
  milk: { text: "SHE WENT OUT FOR <b>MILK.</b>", tall: "SHE WENT OUT<br>FOR <b>MILK.</b>", y: 0.86, yTall: 0.735 },
  night: { kind: "tag", text: "LAST NIGHT", y: 0.90, yTall: 0.77 },
  four: { kind: "card", text: "FOUR MINUTES LATER", tall: "FOUR<br>MINUTES<br>LATER", y: 0.5 },
  still: { text: "STILL NO <b>MILK.</b>", y: 0.86, yTall: 0.74 },
  forgot: { text: "SHE FORGOT THE <b>MILK.</b>", tall: "SHE FORGOT<br>THE <b>MILK.</b>", y: 0.86, yTall: 0.73 },
  // texts from Ima (her voice is not in the film): lines the game has her say
  tMother: { kind: "text", text: "Lulu, it's your mother.", tall: "Lulu, it's your<br>mother.", y: 0.13, yTall: 0.205 },
  tDrive: { kind: "text", text: "Drive carefully, sweetheart.", tall: "Drive carefully,<br>sweetheart.", y: 0.13, yTall: 0.205 },
  tEat: { kind: "text", text: "Did you eat something today?", tall: "Did you eat<br>something today?", y: 0.13, yTall: 0.205 },
  tSweater: { kind: "text", text: "Are you wearing a sweater?", tall: "Are you wearing<br>a sweater?", y: 0.13, yTall: 0.205 },
  tCall: { kind: "text", text: "Call your mother.", y: 0.905, yTall: 0.755 },
  logo: { kind: "logo", y: 0.245, yTall: 0.275 },
  store: { kind: "play", text: "Download it on the <b>App Store</b> today", tall: "Download it on the<br><b>App Store</b> today", y: 0.585, yTall: 0.505 },
  visit: { kind: "tag", text: "or visit <b>lulu.boats</b> on a computer", tall: "or visit <b>lulu.boats</b><br>on a computer", y: 0.735, yTall: 0.635 },
};
// a cut: shot · from (s into the take) · bars | sec · words: [[title, in, out]] (s into the cut) · say: [[voice line, at, "phone" | "door"]] · snd: the game's own sound, dB · grade
const N = { gamma: 1.32, gain: 1.12, sat: 1.05 };       // (a night on a phone in daylight: lifted a little)
const D = { gamma: 1.22, gain: 1.1, sat: 1.12 }, DI = { gamma: 1.5, gain: 1.15, sat: 1.08 };      // (dawn; the porch's shade at dawn)
const wide = [
  { shot: "chopper", from: 0.1, bars: 3, snd: -7, words: [["tMother", 0.1, 9], ["milk", BAR, 9]], song: LAST - 4 * BAR - 4 * BAR },
  { shot: "home", from: 0.2, sec: 4.6, snd: 6, grade: N, spot: { wide: [0.455, 0.42, 0.32, 1.65], tall: [0.27, 0.47, 0.2, 1.65] }, words: [["night", 0.1, 1.7]] },
  { shot: "drive", from: 0.1, bars: 2, snd: -4, grade: { gamma: 1.18, gain: 1.08, sat: 1.05 }, words: [["tDrive", BAR / 2, 9]], song: HIT },
  { shot: "rain", from: 0.1, bars: 1, snd: 0, grade: { gamma: 1.08, sat: 1.1 } },
  { black: true, bars: 1, words: [["four", 0, 9]] },
  { shot: "chase", from: 0.1, bars: 2, snd: -5, say: [["cop.pink", 0.12, "horn"]] },
  { shot: "play", from: 1.9, bars: 1, snd: -6 },
  { shot: "net", from: 0.1, bars: 2, snd: -5 },
  { shot: "fry", from: 0.1, bars: 2.5, snd: 2, words: [["tEat", 0.05, 1.75]] },
  { shot: "gala", from: 0.1, bars: 2, snd: -1 },
  { shot: "square", from: 0.1, bars: 2, snd: -2, grade: { gamma: 1.12, gain: 1.05, sat: 1.05 }, words: [["tSweater", BAR / 4, 9]] },
  { shot: "coaster", from: 0.15, bars: 2, snd: 0, grade: { gamma: 1.14, gain: 1.05, sat: 1.05 } },
  { shot: "bunker", from: 0.4, bars: 1.5, snd: 0 },
  { shot: "stage", from: 0.1, bars: 1, snd: -4 },
  { shot: "qtrain", from: 0.1, bars: 1, snd: -4 },
  { shot: "farm", from: 0.6, bars: 0.5, snd: 0 },
  { shot: "gold", from: 0.1, bars: 0.5, snd: -6 },
  { shot: "yacht", from: 0.15, bars: 2, snd: -4, words: [["still", 1.0, 9]] },
  { shot: "horn", from: 0, sec: 2.4, snd: 1, stop: true },
  { shot: "home2", from: 0.1, sec: 2.3, snd: 5, grade: D },
  { shot: "ima", from: 0.15, sec: 2.4, snd: 8, grade: DI, spot: { wide: [0.43, 0.44, 0.45, 1.6], tall: [0.48, 0.49, 0.26, 1.6] } },
  { shot: "back", from: 1.7, sec: 3.4, snd: 8, grade: D, words: [["forgot", 1.1, 9]] },
  { shot: "away", from: 0.1, sec: 5.9, snd: -10, words: [["logo", 0.05, 99], ["store", BAR, 99], ["visit", BAR * 1.5, 99], ["tCall", 3 * BAR + 0.2, 99]], song: LAST - 3 * BAR },
];
const tall = [
  { shot: "chopper", from: 0.1, bars: 2, snd: -7, words: [["tMother", 0.1, 9], ["milk", BAR * 0.75, 9]], song: LAST - 8 * BAR },
  { shot: "home", from: 0.5, sec: 2.6, snd: 6, grade: N, spot: { wide: [0.455, 0.42, 0.32, 1.65], tall: [0.27, 0.47, 0.2, 1.65] }, words: [["night", 0.05, 1.3]] },
  { black: true, bars: 1, words: [["four", 0, 9]], song: GROOVE - BAR },
  { shot: "net", from: 0.1, bars: 2, snd: -5, song: STOP - 9 * BAR, say: [["cop.pink", 0.05, "horn"]] },
  { shot: "fry", from: 0.1, bars: 2, snd: 2, words: [["tEat", 0.05, 1.6]] },
  { shot: "gala", from: 0.1, bars: 1, snd: -1 },
  { shot: "coaster", from: 1.6, bars: 1, snd: 0, grade: { gamma: 1.25, gain: 1.08, sat: 1.0 } },
  { shot: "stage", from: 0.1, bars: 1, snd: -4 },
  { shot: "yacht", from: 0.15, bars: 2, snd: -4, words: [["still", 0.9, 9]] },
  { shot: "horn", from: 0, sec: 1.6, snd: 1, stop: true },
  { shot: "ima", from: 0.25, sec: 2.0, snd: 8, grade: DI, spot: { wide: [0.43, 0.44, 0.45, 1.6], tall: [0.48, 0.49, 0.26, 1.6] } },
  { shot: "back", from: 2.4, sec: 2.2, snd: 8, grade: D, words: [["forgot", 0.7, 9]] },
  { shot: "away", from: 0.1, sec: 4.95, snd: -10, words: [["logo", 0.05, 99], ["store", BAR * 0.75, 99], ["visit", BAR * 1.25, 99], ["tCall", 2 * BAR + 0.6, 99]], song: LAST - 2 * BAR },
];
// the whole story upright (a WhatsApp status: under 60 s): the wide cut with the upright takes
const G = { play: { from: 0.3 }, home: { from: 0.4 }, coaster: { grade: { gamma: 1.25, gain: 1.08, sat: 1.0 } } };
const story = wide.map(c => Object.assign({}, c, G[c.shot]));
module.exports = { BAR, TITLES, wide, tall, story };
if (require.main === module) console.log(JSON.stringify(module.exports));
