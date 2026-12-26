// features/feel/lensincar.js — on foot beside her own car, looking all the way up, the lens drops to the ground behind her: into the car. One
// seat or a door filled the whole screen and she was gone. The car isn't drawn for as long as the lens is inside it.
import { ctx, hook, on } from "../../core/ctx.js";

const HALF = 1.0, LEN = 2.2, TOP = 1.2;
let hid = null;
const show = () => { if (hid) { hid.visible = true; hid = null; } };
hook("prerender", (dt, camera) => {
    const F = ctx.state === "footRun" && ctx.foot && ctx.foot.debug && ctx.foot.debug.F, s = F && F.phase === "walk" && F.car && F.car.stub, c = camera && camera.position;
    if (!s || !s.obj || !c || !/lulu/.test(s.kind || "")) return show();
    const dx = c.x - s.x, dz = c.z - s.z, cs = Math.cos(s.h), sn = Math.sin(s.h), inside = Math.abs(dx * cs - dz * sn) < HALF && Math.abs(dx * sn + dz * cs) < LEN && c.y < TOP;
    if (!inside || hid && hid !== s.obj) show();
    if (inside && s.obj.visible) { s.obj.visible = false; hid = s.obj; }
});
on("title", show);
