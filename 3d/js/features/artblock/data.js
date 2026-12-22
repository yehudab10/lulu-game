// features/artblock — the block as data (town-local metres; Avenue J runs along x at z 245).
export const BLOCK = { town: "midwood", x0: -79, x1: 6, z: 245, south: 226, north: 264, see: 150 };
// what each front is: which of the three buildings, its brick, cloth and wood; which shop is behind the glass. By build order
// along the street, so neighbours always differ; a shop's own trade picks the room and the goods.
export const LOOKS = [
    { model: "storeA", Walls: "#d6735a", Awning: "#c23b30", Wood: "#3a8f79", door: 1, Trim: "#efe3cc" },
    { model: "storeC", Walls: "#e0a878", Awning: "#2f7a62", Wood: "#b9493c", door: 0, Trim: "#f0e2c4" },
    { model: "storeB", Walls: "#b9604f", Awning: "#e0902f", Wood: "#3f73a8", door: 3, Trim: "#e8dcc6" },
    { model: "storeA", Walls: "#e8c090", Awning: "#2d5f8e", Wood: "#2f8797", door: 1, Trim: "#f4ead6" },
    { model: "storeC", Walls: "#c9664e", Awning: "#8d4a8f", Wood: "#7a62b3", door: 3, Trim: "#efe1c8" },
    { model: "storeB", Walls: "#d98860", Awning: "#c23b30", Wood: "#4b9462", door: 2, Trim: "#eadfc9" },
];
/** → [room, goods] for a front by its state + name (rooms: artblock/pics.py). */
export function roomOf(name, state) {
    if (state === "lease" || state === "soon" || state === "gone") return [6, 15];
    if (state === "dentist" || /dentist|doctor|optic/i.test(name)) return [7, 15];
    if (state === "office" || /account|lawyer|realty|insur|travel/i.test(name)) return [5, 15];
    if (/shoe|sole|boot|heel/i.test(name)) return [1, 1];
    if (/balloon|party|toy|gift/i.test(name)) return [2, 2];
    if (/pickle|deli|herring|appetiz/i.test(name)) return [3, 3];
    if (/pizza|slice|falafel|burger/i.test(name)) return [4, 15];
    return [0, 0];
}
// the signs' hands: ground, letters, second line, line work
export const SIGNS = [
    { bg: "#1f4a40", fg: "#f6e3b0", sub: "#e9b85a", style: "gold" }, { bg: "#f7ecd4", fg: "#b2342b", sub: "#2f4f63", style: "block" },
    { bg: "#7d2a28", fg: "#fbeccb", sub: "#f0b95c", style: "gold" }, { bg: "#24435f", fg: "#ffffff", sub: "#ffd37a", style: "block" },
    { bg: "#f2c14e", fg: "#3a2230", sub: "#8f2f2a", style: "block" }, { bg: "#33302f", fg: "#ffd9a0", sub: "#f4896b", style: "gold" },
];
