// features/athome/backtry.js — a trial page for the first six seconds of 4.5 (fivemin/backseat.js): storymode.html?storymode=1&athome=backseat. A tap (or &wakes=1): the finger, and she wakes up. Once more: again from the start
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { platzCar } from "../fivemin/platzcar.js";
import { settle, readyPlatz } from "../fivemin/platz.js";
import { needBackseat, wakesUp } from "../fivemin/backseat.js";
import { unwatch } from "../fivemin/guard.js";
import { Scene } from "./walkin.js";
export const open = async (o = {}) => { await Promise.all([needBackseat(), readyPlatz("all")]); const car = platzCar(), T = settle(car), W = await wakesUp(car, { T }); return new Try(o, car, T, W); };
class Try extends Scene {
    constructor(o, car, T, W) {
        super(o); this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; Object.assign(this, { car, T, W, said: [] }); const R = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#171b2e" }); R.sun.color.set("#ffc988"); R.sun.intensity = 0.85; R.sun.position.set(-1.6, 3.2, 1.8); R.hemi.color.set("#7f8cc0"); R.hemi.groundColor.set("#3a2f2c"); R.hemi.intensity = 0.75;
        car.clock(2, 58).lights(0, 0.5).sky({ top: "#10142a", low: "#38324a", ground: "#14131a", gloss: 0.6 }).glazed(false); car.update(0); R.add(car.obj); this.warm = new THREE.PointLight("#ffd9a4", 0.9, 2.6, 1.2); this.warm.position.set(0.02, 1.34, -0.15); R.add(this.warm);
        for (const [n, w] of [["up", 0], ["wide", 1]]) (this.SHOTS.back ||= {})[n] = () => this.W.lens(w); W.on = (n, i) => this.said.push([n, i, +W.t.toFixed(2)]); this.use(R, null); this.cut("back"); unwatch(R.camera); this.every = dt => this.W.update(dt); const el = document.getElementById("scene"), tap = () => this.W.wakes(); el.addEventListener("pointerup", tap); if (o.wakes) W.wakes(); this.away = () => { el.removeEventListener("pointerup", tap); this.W.free(); for (const k in T) if (T[k].removeFromParent) T[k].removeFromParent(); car.dispose(); };
    }
}
