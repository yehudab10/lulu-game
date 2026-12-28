// features/story/jerusalem2/script.js — CHAPTER 2 TOLD A SECOND TIME, as plain data, after 3d/docs/story/script/2-jerusalem-v2.md: the good year (good.js) and nine years later (after.js). Built beside the first telling (../jerusalem),
// with its people, places and things. Scenes 5 (going up) and 6 (the ladder) come when the mount is there; until then 4 goes over into 7. (ids: her = Shappira at eight; grown = Shappira at seventeen)
import first from "../jerusalem/script.js";
import { good } from "./good.js";
import { after } from "./after.js";
import { heard } from "./heard.js";
const { father, mother, mama, miriam, ...rest } = first.cast;
export default {
    first: "flour", her: first.her,
    cast: { ...rest, father: { ...father, name: "Abba" }, mother: { ...mother, name: "Ima" }, mama: { ...mama, name: "Ima" }, miriam: { ...miriam, hang: 3.2 }, lulu: { name: "Lulu" }, roofman: { name: "A man on the roof" }, two2: { ...first.cast.two2, name: "A man outside" }, oldman: { ...first.cast.oldman, name: "The old man" } },
    things: { ...first.things, leaf: { name: "a leaf" } },
    scenes: heard({ ...good, ...after }),
};
