// 🎬 THE CUT, as data: which take, from where, how long (in BARS of the song or in seconds), the words, the voices, the sound.
// build.py reads it (node scripts/trailer/edit.js → JSON). Music: 'Left Lane Getaway' (3d/assets/music/chase.mp3, the game's chase song, made for it):
// 173.72 beats a minute, a bar = 1.3816 s; stop-time hits from 58.6 s, the groove lands at 64.1 s, its climax ends on a dead stop at 91.76 s, and the
// song's own last hit is at 107.6 s.
const BAR = 4 * 60 / 173.72, HIT = 58.585, GROOVE = HIT + 4 * BAR, STOP = GROOVE + 20 * BAR, LAST = 107.63;
// at the end of a line: [text, y (0–1), yTall]; kind: big (white, ink edge) · tag (a cream pill) · card (on black) · play (the pink button) · logo
const TITLES = {
  milk: { text: "SHE WENT OUT FOR <b>MILK.</b>", tall: "SHE WENT OUT<br>FOR <b>MILK.</b>", y: 0.86, yTall: 0.80 },
  night: { kind: "tag", text: "LAST NIGHT", y: 0.90, yTall: 0.86 },
  four: { kind: "card", text: "FOUR MINUTES LATER", tall: "FOUR<br>MINUTES<br>LATER", y: 0.5 },
  still: { text: "STILL NO <b>MILK.</b>", y: 0.86, yTall: 0.80 },
  forgot: { text: "SHE FORGOT THE <b>MILK.</b>", tall: "SHE FORGOT<br>THE <b>MILK.</b>", y: 0.86, yTall: 0.82 },
  logo: { kind: "logo", y: 0.27, yTall: 0.26 },
  play: { kind: "play", text: "Play free at <b>lulu.boats</b>", y: 0.635, yTall: 0.56 },
};
// a cut: shot · from (s into the take) · bars | sec · words: [[title, in, out]] (s into the cut) · say: [[voice line, at, "phone" | "door"]] · snd: the game's own sound, dB · grade
const N = { gamma: 1.32, gain: 1.12, sat: 1.05 };       // (a night on a phone in daylight: lifted a little)
const D = { gamma: 1.22, gain: 1.1, sat: 1.12 }, DI = { gamma: 1.85, gain: 1.2, sat: 1.08 };      // (dawn; the porch's shade at dawn)
const wide = [
  { shot: "chopper", from: 0.1, bars: 3, snd: -7, words: [["milk", 0.8, 9]], say: [["ima.mother", 0.02, "phone"]], song: LAST - 4 * BAR - 4 * BAR },
  { shot: "home", from: 0.2, sec: 4.6, snd: 6, grade: N, words: [["night", 0.1, 1.7]] },
  { shot: "drive", from: 0.1, bars: 2, snd: -4, grade: { gamma: 1.18, gain: 1.08, sat: 1.05 }, say: [["ima.drive", 0.75, "door"]], song: HIT },
  { shot: "rain", from: 0.1, bars: 1, snd: 0, grade: { gamma: 1.08, sat: 1.1 } },
  { black: true, bars: 1, words: [["four", 0, 9]] },
  { shot: "chase", from: 0.1, bars: 2, snd: -5, say: [["cop.pink", 0.12, "horn"]] },
  { shot: "play", from: 1.9, bars: 1, snd: -6 },
  { shot: "net", from: 0.1, bars: 2, snd: -5 },
  { shot: "fry", from: 0.1, bars: 2.5, snd: 2, say: [["ima.eat", 0.1, "phone"]] },
  { shot: "gala", from: 0.1, bars: 2, snd: -1 },
  { shot: "square", from: 0.1, bars: 2, snd: -2, grade: { gamma: 1.12, gain: 1.05, sat: 1.05 }, say: [["ima.sweater", 0.35, "phone"]] },
  { shot: "coaster", from: 0.15, bars: 2, snd: 0, grade: { gamma: 1.14, gain: 1.05, sat: 1.05 } },
  { shot: "bunker", from: 0.4, bars: 1.5, snd: 0 },
  { shot: "stage", from: 0.1, bars: 1, snd: -4 },
  { shot: "qtrain", from: 0.1, bars: 1, snd: -4 },
  { shot: "farm", from: 0.6, bars: 0.5, snd: 0 },
  { shot: "gold", from: 0.1, bars: 0.5, snd: -6 },
  { shot: "yacht", from: 0.15, bars: 2, snd: -4, words: [["still", 1.0, 9]] },
  { shot: "horn", from: 0, sec: 2.5, snd: 9, stop: true },
  { shot: "home2", from: 0.1, sec: 2.3, snd: 5, grade: D },
  { shot: "ima", from: 0.2, sec: 2.1, snd: 8, grade: DI, say: [["ima.worried", 0.35, "door"]] },
  { shot: "back", from: 1.7, sec: 3.4, snd: 8, grade: D, words: [["forgot", 1.1, 9]] },
  { shot: "away", from: 0.1, sec: 5.7, snd: -10, words: [["logo", 0.05, 99], ["play", BAR, 99]], say: [["ima.call", 3 * BAR + 0.32, "phone"]], song: LAST - 3 * BAR },
];
const tall = [
  { shot: "chopper", from: 0.1, bars: 2, snd: -7, words: [["milk", 0.6, 9]], say: [["ima.mother", 0.02, "phone"]], song: LAST - 8 * BAR },
  { shot: "home", from: 0.45, sec: 3.0, snd: 6, grade: N, words: [["night", 0.05, 1.3]] },
  { black: true, bars: 1, words: [["four", 0, 9]], song: GROOVE - BAR },
  { shot: "net", from: 0.1, bars: 2, snd: -5, song: STOP - 9 * BAR, say: [["cop.pink", 0.05, "horn"]] },
  { shot: "fry", from: 0.1, bars: 2, snd: 2, say: [["ima.eat", 0.05, "phone"]] },
  { shot: "gala", from: 0.1, bars: 1, snd: -1 },
  { shot: "coaster", from: 1.6, bars: 1, snd: 0, grade: { gamma: 1.25, gain: 1.08, sat: 1.0 } },
  { shot: "stage", from: 0.1, bars: 1, snd: -4 },
  { shot: "yacht", from: 0.15, bars: 2, snd: -4, words: [["still", 0.9, 9]] },
  { shot: "horn", from: 0, sec: 1.7, snd: 9, stop: true },
  { shot: "ima", from: 0.3, sec: 1.9, snd: 8, grade: DI, say: [["ima.worried", 0.25, "door"]] },
  { shot: "back", from: 2.2, sec: 2.7, snd: 8, grade: D, words: [["forgot", 0.7, 9]] },
  { shot: "away", from: 0.1, sec: 3.95, snd: -10, words: [["logo", 0.05, 99], ["play", BAR * 0.75, 99]], say: [["ima.call", 2 * BAR + 0.3, "phone"]], song: LAST - 2 * BAR },
];
module.exports = { BAR, TITLES, wide, tall };
if (require.main === module) console.log(JSON.stringify(module.exports));
