// features/athome/graywheel.js — THE GRAY CAR, DRIVEN (season 2, chapter 4: 4.2; docs/next/home/platz.md): the game's own car underneath (car.js: the same road, the same springs, whatever it bumps into), Platz's drawn in its place and as big as it is.
//     const G = new OnWheels(lulu, platz)      both of them in it, Lulu at the wheel, everything on the back seat where it belongs          G.tick(dt, says) once a picture · G.blink = -1 | 0 | 1 (left is 1, as platzcar.js has it) · G.things: settle()'s · G.free(): her own car again
import * as THREE from "three";
import { ctx, MPH } from "../../core/ctx.js";
import { settle, luluIn } from "../fivemin/platz.js";
import { platzCar } from "../fivemin/platzcar.js";
/** Two circles, as car.js has them: 3.3 m long and 1.5 wide with its wax on (Lulu's own: 4.2 and 1.9) */
export const BODY = { circles: [0.88, -0.88], radius: 0.78 }, FULL = 60, OLD = { acc: 0.42, top: 0.62, brake: 0.62 };
/** "Lulu's eyes" (core/camera.js) in this car: height, how far forward, which way they look (up or down), how far left. Her own car's would be in the roof */
export const EYES = [1.16, 0.20, -0.09, 0.33];
/** What lies under it: the game's own shadow belongs to her own car, and is as big as that */
function soft() { const c = document.createElement("canvas"); c.width = 64; c.height = 128; const x = c.getContext("2d"); x.filter = "blur(7px)"; x.fillStyle = "rgba(20,10,12,.78)"; x.beginPath(); x.roundRect(12, 14, 40, 100, 10); x.fill(); const map = new THREE.CanvasTexture(c), m = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 4.0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.position.y = 0.075; m.renderOrder = 3; m.name = "Glass"; return m; }
export class OnWheels {
    constructor(L, p) {
        const c = ctx.car, car = this.car = platzCar(); Object.assign(this, { L, p, blink: 0 }); this.things = settle(car); car.obj.traverse(o => { if (o.isMesh && o.name !== "Glass") o.castShadow = true; }); this.was = { model: c.model.visible, circles: c.circles, radius: c.radius, stats: c.stats }; c.stats = { ...c.stats, ...OLD, eye: EYES }; car.obj.add(this.shade = soft());
        c.tilt.add(car.obj); c.model.visible = false; c.circles = BODY.circles.slice(); c.radius = BODY.radius; c.setRide(car.obj, ["wheelFL", "wheelFR", "wheelRL", "wheelRR"].map(n => car.B[n])); if (L) luluIn(L, car, "driver"); if (p) p.in(car, "passenger");
    }
    /** says: whose mouth is moving. (the figures' own update is whoever has them: a drive has more for them to do than sit there) */
    tick(dt) {
        const c = ctx.car, car = this.car; c.model.visible = false; car.steer = -(c.steerVal || 0) / (1 + c.speed / 25); car.roll += c.vF * dt; car.speed = Math.min(1, c.speed * MPH / FULL); car.brake += ((this.brakes ? 1 : 0) - car.brake) * Math.min(1, dt * 20); car.blink = this.blink; car.update(dt);
    }
    free() { const c = ctx.car, w = this.was; c.setRide(null); this.car.dispose(); c.model.visible = w.model; c.stats = w.stats; for (const x of [this.shade.geometry, this.shade.material.map, this.shade.material]) x.dispose(); c.circles = w.circles; c.radius = w.radius; }
}
