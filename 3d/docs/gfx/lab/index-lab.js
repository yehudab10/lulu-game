// (in the place of look/index.js for the lab's pages: ?gfx=shaft hangs the light in the shop's door and window)
export * from "/3d/js/features/story/look/index.js";
import { makeLook as plain } from "/3d/js/features/story/look/index.js";
import { makeShafts } from "./shaft.js";
const Q = new URLSearchParams(location.search), ON = (Q.get("gfx") || "").split(",");
export async function makeLook(r, o) {
    const L = await plain(r, o), place = L.place;
    L.place = async (id, p) => { const P = await place(id, p); if (ON.includes("shaft") && id === "shop/shop") { L.shafts = makeShafts([{ at: [-1.68, .0, -.36], w: [1.06, 0, 0], h: [0, 2.05, 0], reach: 4.2 }, { at: [.245, .84, -.36], w: [1.75, 0, 0], h: [0, 1.18, 0], reach: 4.2 }], { room: [[-2.42, .02, -7.05], [2.38, 2.8, -.30]], k: +(Q.get("shaftk") || 1.1) }); L.scene.add(L.shafts); const draw = L.draw; L.draw = (...a) => { L.shafts.userData.sync(L.camera); return draw(...a); }; } return P; };
    return L;
}
