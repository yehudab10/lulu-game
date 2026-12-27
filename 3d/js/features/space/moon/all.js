// features/space/moon/all.js: 📦 the moon in one piece, fetched only when somebody flies there.
export * as Far from "./far.js";                 // (first: it puts its parts round the ride's own)
export * as Ground from "./ground.js";
import * as Ground from "./ground.js";
import * as There from "./there.js";
export { There };
export const back = There.back;
Ground.setThere(There);
