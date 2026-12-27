// (the page's import map puts this in the place of look/person.js: the same file with the proofs of ?gfx=… switched on)
export * from "/3d/js/features/story/look/person.js?plain";
import { loadPerson as plain } from "/3d/js/features/story/look/person.js?plain";
import { shadePerson } from "./people-shade.js";
const ON = new Set((new URLSearchParams(location.search).get("gfx") || "").split(",")), DATA = new URL("./data/", import.meta.url).href;
export async function loadPerson(url, o = {}) { const p = await plain(url, o); if (ON.has("shade")) await shadePerson(p, url + (o.mesh || ""), { data: DATA, eyes: ON.has("eyes") }); return p; }
