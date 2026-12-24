// features/km101/state.js — what Kilometer 101 remembers: meals, the best table, how the last one ended, bags of The Milk + a box on their way home.
import { store } from "../../core/save.js";
export const S = store("km101", { n: 0, best: 0, all: false, last: "", milk: 0, drank: 0, box: false, peeled: 0, tea: 0, from: "" });
export const X = { fast: 1, shut: null, rt: null };          // (tests)
