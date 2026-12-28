// features/story/jerusalem2/script.js — CHAPTER 2 TOLD A SECOND TIME, as plain data, after 3d/docs/story/script/2-jerusalem-v2.md: the good year (good.js), up on the mount by day and by night (mount.js) and nine years later (after.js). Built beside the first telling (../jerusalem),
// with its people, places and things. (ids: her = Shappira at eight; grown = Shappira at seventeen)
import first from "../jerusalem/script.js";
import { good } from "./good.js";
import { after } from "./after.js";
import { mount } from "./mount.js";
import { home } from "./home.js";
import { heard } from "./heard.js";
const { father, mother, mama, miriam, ...rest } = first.cast;
export default {
    first: "flour", her: first.her,
    cast: { ...rest, father: { ...father, name: "Abba" }, mother: { ...mother, name: "Ima" }, mama: { ...mama, name: "Ima" }, miriam: { ...miriam, hang: 3.2 }, lulu: { name: "Lulu" }, roofman: { name: "A man on the roof" }, uncle: { name: "The uncle" }, two2: { ...first.cast.two2, name: "A man outside" }, rail1: { name: "A woman", h: 1.6 }, rail2: { name: "A woman", h: 1.58 }, mourner: { name: "A man", color: "#6f6a5e", h: 1.72 }, oldman: { ...first.cast.oldman, name: "The old man" } },
    things: { ...first.things, leaf: { name: "a leaf" }, sandals: { name: "the sandals" }, jug: { name: "the jug" }, cloakwide: { name: "the cloak" } },
    scenes: heard({ ...good, ...mount, ...home, ...after }),
};
