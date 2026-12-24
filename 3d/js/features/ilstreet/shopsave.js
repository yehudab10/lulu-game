// features/ilstreet/shopsave.js — what the shops remember: how often she did each one's thing, her best, what's on its way home.
import { store } from "../../core/save.js";
export const SS = store("ilshops", { shops: {}, home: [], given: {}, walk: {}, flake: null });
if (!SS.shops) SS.shops = {}; if (!Array.isArray(SS.home)) SS.home = []; if (!SS.given) SS.given = {}; if (!SS.walk) SS.walk = {};
