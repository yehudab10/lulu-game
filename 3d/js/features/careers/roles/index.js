// features/careers/roles/index.js — every role row, by id (plan §4.1). PURE (Node imports it for careersrules).
// Stage 1: 👮 cop + 🩺 nurse · the farmer (plan §6.10, stage 3) has a switch of its own. Each row says its own stage; the engine only offers a role whose stage is on.
import cop from "./cop.js";
import nurse from "./nurse.js";
import farmer from "./farmer.js";
import clerk from "./clerk.js";
import lawyer from "./lawyer.js";
import judge from "./judge.js";
import bt from "./bt.js";
import bcba from "./bcba.js";
import mafia from "./mafia.js";
import guru from "./guru.js";
import advisor from "./advisor.js";
import reporter from "./reporter.js";
import attendant from "./attendant.js";
import { candidate, mayor } from "./mayor.js";

cop.stage = 1;
nurse.stage = 1;
farmer.stage = "farm";       // (its own switch — data.js › SWITCH.farm — out of the plan's order: the owner asked for it first)
clerk.stage = "clerk";        // (stage 2's first role, its own switch — data.js › SWITCH.clerk)
lawyer.stage = "lawyer";      // (stage 2: defence in Courtroom 2B, the game's own clients — data.js › SWITCH.lawyer)
judge.stage = "judge";        // (stage 2: Night Court, NPC small claims — data.js › SWITCH.judge)
bt.stage = "bt";              // (roadmap 69: the behavior technician — the Kollege's certificate first; data.js › SWITCH.bt)
reporter.stage = "reporter";  // (stage 4: the Midwood Shmooze, NPC news only — data.js › SWITCH.reporter)
advisor.stage = "advisor";    // (stage 4: the mayor's advisor, NPC mayors only — data.js › SWITCH.advisor)
guru.stage = "guru";          // (stage 3: the Kvell Method™, 18+ — data.js › SWITCH.guru; ctx.adult)
mafia.stage = "mafia";        // (stage 3: the Shpilkis family at their herring shop — data.js › SWITCH.mafia)
bcba.stage = "bcba";
attendant.stage = "attendant"; // (roadmap 70 stage 3: Dovid & Bubbe's prize counter, hired by Bubbe — data.js › SWITCH.attendant; only where features/arcade is)          // (roadmap 69: the master's + fieldwork + the big exam — data.js › SWITCH.bcba)
candidate.stage = "mayor";    // (stage 4: the election — running for mayor of her town; data.js › SWITCH.mayor — ci/careers-mayor)
mayor.stage = "mayor";        // (stage 4: the elected mayor — office hours, the decree of the week; data.js › SWITCH.mayor)
export const ROLES = { cop, nurse, farmer, clerk, lawyer, judge, bt, bcba, mafia, guru, advisor, reporter, attendant, candidate, mayor };
export const roleOf = id => ROLES[id] || null;
