// (in the place of look/pack.js: with ?gfx=folds the people whose pictures were worked over by 3d/blender/gfx/folds.py wear those)
export * from "/3d/js/features/story/look/pack.js?plain";
import { picture as plain } from "/3d/js/features/story/look/pack.js?plain";
const ON = (new URLSearchParams(location.search).get("gfx") || "").split(",").includes("folds"), HAVE = /people\/(oro|mose)_(c|n)$/;
export const picture = (base, o) => plain(ON && HAVE.test(base) ? new URL("./data/", import.meta.url).href + base.split("/").pop() : base, o);
