// features/cinema/state.js — what the Dent remembers about her (save3d.f.cinema): tix (the showing her ticket is for), free, seen { film: times }, corn, candy, nights, fixed, out,
// star / part / poster (star.js), stubs (after.js), job + mended (job.js).
import { store } from "../../core/save.js";
export const S = store("cinema", { tix: -1, free: 0, seen: {}, corn: 0, candy: 0, nights: 0, fixed: 0, out: 0 });
