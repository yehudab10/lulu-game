// Story Mode, season two, the third chapter: its script, a scene's, the drive's, a model and a voice that don't come. five/load.js.
/* (early: the drive is fetched while the scene before it still plays) */ const next = { ch: 8, at: "hmcar", then: 8, file: /fivemin\/ch9\.js$/ }, scene = { ch: 9, prev: "hmlunch", at: "hmboard", file: /athome\/switchboard\.js$/ }, way = { ch: 9, prev: "hmcorner", at: "hmway", file: /athome\/way\.js$/ };
module.exports = require("./five/load.js")("fiveload4", [
  { n: "the chapter, once 503", ...next, how: "503", times: 1, want: "on or reload" },
  { n: "a scene's script, once 503", ...scene, how: "503", times: 1, want: "on or reload" },
  { n: "a scene's script, until loaded again", ...scene, how: "cut", till: "reload", want: "reload" },
  { n: "the drive, until loaded again", ...way, early: true, how: "cut", till: "reload", want: "reload" },
  { n: "the drive, never", ...way, early: true, how: "503", want: "title" },
  { n: "a model, until loaded again", ch: 9, prev: "hmsecond", at: "hmcards", early: true, file: /assets\/fivemin\/gus\.glb$/, how: "503", till: "reload", want: "reload" },
  { n: "a voice, never", ch: 9, at: "hmboard", file: /athome\/voice\/[\w-]+\.mp3$/, how: "503", want: "on" },
]);
