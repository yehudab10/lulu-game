// Story Mode: a chapter that doesn't come, and a scene's script in the middle of one. five/load.js.
const CH4 = /fivemin\/ch4\.js$/, CH3 = /fivemin\/ch3\.js$/, PAPER = /athome\/paper\.js$/, next = { ch: 3, at: "chain", then: 3, file: CH4 }, joined = { ch: 2, at: "parking", then: 2, file: CH3 }, scene = { ch: 7, prev: "hmlamp", at: "hmpaper", file: PAPER };
module.exports = require("./five/load.js")("fiveload", [
  { n: "next chapter, once 503", ...next, how: "503", times: 1, want: "on or reload" },
  { n: "next chapter, until loaded again", ...next, how: "cut", till: "reload", want: "reload" },
  { n: "next chapter, never", ...next, how: "503", want: "title" },
  { n: "next chapter, no connection at all", ...next, file: /(fivemin\/ch4\.js|storymode\.html)$/, how: "cut", want: "title", loads: 0 },
  { n: "next chapter, never, and nothing may be remembered", ...next, how: "503", noStore: true, want: "title", loads: 0 },
  { n: "joined chapter, once 503", ...joined, how: "503", times: 1, want: "on or reload" },
  { n: "joined chapter, until loaded again", ...joined, how: "cut", till: "reload", want: "reload" },
  { n: "a scene's script, once", ...scene, how: "503", times: 1, want: "on or reload" },
  { n: "a scene's script, until loaded again", ...scene, how: "cut", till: "reload", want: "reload" },
]);
