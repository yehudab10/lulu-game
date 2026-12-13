// features/careers/roles/index.js — every role row, by id (plan §4.1). PURE (Node imports it for careersrules).
// Stage 1: 👮 cop + 🩺 nurse · the farmer (plan §6.10, stage 3) has a switch of its own. Each row says its own stage; the engine only offers a role whose stage is on.
import cop from "./cop.js";
import nurse from "./nurse.js";
import farmer from "./farmer.js";
import clerk from "./clerk.js";
import lawyer from "./lawyer.js";

cop.stage = 1;
nurse.stage = 1;
farmer.stage = "farm";       // (its own switch — data.js › SWITCH.farm — out of the plan's order: the owner asked for it first)
clerk.stage = "clerk";        // (stage 2's first role, its own switch — data.js › SWITCH.clerk)
lawyer.stage = "lawyer";      // (stage 2: defence in Courtroom 2B, the game's own clients — data.js › SWITCH.lawyer)
export const ROLES = { cop, nurse, farmer, clerk, lawyer };
export const roleOf = id => ROLES[id] || null;
