// features/fivemin/held.js — WHOSE PICTURE IS IT? While the story holds the picture or the car, "I'm stuck" and "Camera" have no business in the pause menu: the one took the car away from under a scene (two people in a close-up, and then an empty street), the other changes nothing one sees.
// No list of scenes: it's measured, every frame. The lens: where the game's own camera put it, and where it is once everybody has laid their picture on. The car: whether anybody but the driving moves it. Whoever is stuck in a picture of the story goes to its first page, and "Go on" begins the scene anew.
//   ctx.theirs() → true: it's the story's (core/screens.js › Camera, features/unstuck: both ask before they do anything. In the regular game there's no such question)
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { world as W } from "./stage.js";
/** more than so many metres off, or turned by so much (rad), it's a picture of its own (a drive that leans over to something stays below that) · so long after the last push it still counts (s) */
export const HELD = { off: 1.3, turn: 0.35, after: 0.6 };
const P = new THREE.Vector3(), Q = new THREE.Quaternion(), C = new THREE.Vector3(); let lens = false, pushed = 0;
hook("prerender", (dt, cam) => { if (ctx.paused) return; const c = cam || ctx.camera; P.copy(c.position); Q.copy(c.quaternion); }, 99999);
hook("prerender", (dt, cam) => { if (ctx.paused) return; const c = cam || ctx.camera; lens = P.distanceTo(c.position) > HELD.off || Q.angleTo(c.quaternion) > HELD.turn; }, -99999);
hook("tick", () => { if (!ctx.paused && ctx.car) C.copy(ctx.car.pos); }, 99999);
hook("tick", dt => { if (ctx.paused || !ctx.car) return; pushed = C.distanceTo(ctx.car.pos) > 0.001 ? HELD.after : Math.max(0, pushed - dt); }, -99999);
ctx.theirs = () => ctx.state !== "playing" || !!ctx.view || lens || pushed > 0 || W.hold;
