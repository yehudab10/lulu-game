// Story Mode: a model, Lulu's clothes, a voice, a sound that doesn't come. five/load.js.
const model = { ch: 6, prev: "behindthem", at: "bigwater", file: /assets\/fivemin\/getz\.glb$/ }, voice = { ch: 4, at: "strings", file: /fivemin\/voice\/[\w-]+\.mp3$/ }, sound = { ch: 5, prev: "light", at: "write", file: /fivemin\/(?!voice)[\w\/-]+\.mp3$/ };
module.exports = require("./five/load.js")("fiveload2", [
  { n: "a model, once cut", ...model, how: "cut", times: 1, want: "on" },
  { n: "a model, until loaded again", ...model, how: "503", till: "reload", want: "reload" },
  { n: "a model, never", ...model, how: "503", want: "title" },
  { n: "a model that never answers", ...model, how: "hang", till: "reload", want: "reload" },
  { n: "her clothes, once 503", ch: 4, at: "strings", file: /\.bin$/, how: "503", times: 1, want: "on" },
  { n: "a voice, never", ...voice, how: "503", want: "on" },
  { n: "a voice that never answers", ...voice, how: "hang", want: "on" },
  { n: "a sound that never answers", ...sound, how: "hang", want: "on" },
  { n: "a sound, never", ...sound, how: "503", want: "on" },
]);
