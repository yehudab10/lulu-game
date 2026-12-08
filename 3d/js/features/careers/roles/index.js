// features/careers/roles/index.js — every role row, by id (plan §4.1). PURE (Node imports it for careersrules).
// Stage 1: 👮 cop + 🩺 nurse. Each row says its own stage; the engine only offers a role whose stage is on.
import cop from "./cop.js";
import nurse from "./nurse.js";

cop.stage = 1;
nurse.stage = 1;
export const ROLES = { cop, nurse };
export const roleOf = id => ROLES[id] || null;
