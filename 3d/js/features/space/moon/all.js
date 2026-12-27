// features/space/moon/all.js: 📦 the moon in one piece, fetched only when somebody flies there. (The master's: a builder adds a line, never moves one.)
export * as Far from "./far.js";                 // (first: it puts its parts round the ride's own)
import * as Ground from "./ground.js";
import * as There from "./there.js";
export * as Shared from "./shared.js";
export { Ground, There };
export const back = There.back;                  // (after a refresh: index.js › back)
Ground.setThere(There);
