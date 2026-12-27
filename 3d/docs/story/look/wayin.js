// THE WAY IN: click / space turns the stone, hold H lays the hand on it.  ?tier=low|medium|high  &turns=0..5&deep=0..1 (straight to a point)  &spin=1 (turn it)  &t=seconds before the picture  &hand=flat
import * as THREE from "three";
import { makeWayIn } from "look/wayin.js";
const q = new URLSearchParams(location.search), num = (k, d) => q.has(k) ? +q.get(k) : d, R = new THREE.WebGLRenderer({ antialias: q.get("tier") === "low", preserveDrawingBuffer: true }); document.body.append(R.domElement);
const w = window.WAY = await makeWayIn(R, { tier: q.get("tier") || "high", base: q.get("base") || "../../../assets/story/" }); window.LOG = []; w.on = (a, b) => LOG.push([a, b && +b.toFixed(2)]); if (q.has("deep")) w.at(num("turns", 0), num("deep", 0)); await w.warm(); if (q.has("spin")) w.spin(); if (q.get("hand") === "flat") w.down(); window.run = s => { for (let i = 0; i < s * 30; i++) w.frame(1 / 30, true); }; run(num("t", 1)); w.frame(1 / 30); window.READY = true;
addEventListener("pointerdown", () => w.spin()); addEventListener("keydown", e => { if (e.code === "Space") w.spin(); if (e.code === "KeyH") w.down(); }); addEventListener("keyup", e => { if (e.code === "KeyH") w.lift(); });
let t = performance.now(); if (!q.has("still")) (function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, (now - t) / 1000 || .016); t = now; w.frame(dt); })(t);
