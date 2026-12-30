// features/fivemin/velvet.js — the green velvet couch (features/apartments/velvet.js, where the regular game has it, too) with what the hook needs:
//   c.slings(on)     two straps under it, up to a ring at (0, RING, 0): that's where the hook goes in
import { registerModels, ensureModels, models } from "../../models.js";
import * as C from "../apartments/velvet.js";
export { SEAT, lounge } from "../apartments/velvet.js";
registerModels({ fiveVelvetslings: "fivemin/velvetslings" });
export const readyCouch = () => Promise.all([C.readyCouch(), ensureModels(["fiveVelvetslings"])]), RING = 2.70;
class Hung extends C.Couch { slings(on = true) { if (on && !this.straps) this.obj.add(this.straps = C.part(models.fiveVelvetslings, "Slings", this.mat)); if (this.straps) this.straps.visible = !!on; return this; } }
export const couch = () => new Hung();
