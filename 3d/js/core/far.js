// core/far.js — WHAT THE IPHONE APP DOESN'T CARRY, BUT FETCHES FROM THE WEBSITE: Story Mode's models, voices and sounds (45 MB; scripts/copy-web.js leaves exactly these at home: FAR there and FAR here say the same, test storyapp).
// So an update stays small enough for any connection (features/native/ota.js › anyNetMB), and Story Mode in the app needs the net. On the website all of this does nothing.
import { isNative } from "../features/native/cap.js";
export const SITE = "https://lulu.boats/3d/", FAR = /assets\/(?:fivemin|athome)\/.*\.(?:glb|mp3)$/;
/** Where to fetch a file: as it stands, but in the app one of FAR from the website. */
export const far = url => { const m = isNative() && FAR.exec(url); return m ? SITE + m[0] : url; };
/** The game's own page from a page beside it. The app hands out its root page for the address of a folder ("./"), so there it's the file. */
export const gamePage = (query = "") => (isNative() ? "./index.html" : "./") + query;
