// features/athome/voices.js — MADE BY docs/story/sound/make/five-voice.py, don't edit: which lines of season 2 have a recording (3d/assets/athome/voice/<key>.mp3). key: [what its words are remembered by (fivemin/spoken.js › mark), seconds]
//     hear("1.3")      a scene begins: fetch what's said in it and in the next one. Nobody waits for it; talk.say() speaks by itself when the recording is there
import * as voice from "../fivemin/voice.js";
export const VOICES = {
};
/** what is said in which scene */
export const SCENES = {
};
voice.more(VOICES, new URL("../../../assets/athome/voice/", import.meta.url).href);
const nr = n => { const [a, b] = n.split(".").map(Number); return a * 1000 + b; };
export function hear(n) { const L = Object.keys(SCENES).sort((a, b) => nr(a) - nr(b)), now = L.filter(q => nr(q) <= nr(n)).pop(), next = L.find(q => nr(q) > nr(n)); return voice.lines([...(SCENES[now] || []), ...(SCENES[next] || [])]); }      // (a scene without a line keeps the one before it)
