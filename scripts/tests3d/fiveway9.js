// scripts/tests3d/fiveway9.js — home with the cake, nobody at the wheel, and the car stands on the pavement side of a row of parked cars, its nose against one of them (backing up with the brake held gets it there): it finds the end of the row by itself.
// (It used to back off and come back to the same car for as long as anybody watched.)
const { play, DRIVES } = require("./five/way.js"), HUNG = [-230.1, 2871.5, 3.25], MOST = 125;
const ready = `(${DRIVES.cake.ready}) && (window.__hung = window.__hung || (() => { const c = __lulu3d.ctx.car; c.pos.x = ${HUNG[0]}; c.pos.z = ${HUNG[1]}; c.h = ${HUNG[2]}; c.vF = c.speed = 0; return 1; })())`;
module.exports = { name: "fiveway9", save2d: { totalCoins: 777 }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 }, async run(t) { DRIVES.hung = { ...DRIVES.cake, ready, alone: MOST }; await play(t, "hung", "none", { shots: false }); } };
