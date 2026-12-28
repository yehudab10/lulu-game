// The gray toys (chapter.js): one scene each. After each one: once more, or another.
const NEXT = [["ladder", "Elazar's ladder"], ["oven", "Abba's oven"], ["stones", "Miriam's five stones"], ["cellar", "The stones, in the cellar"]].slice(0, 1), again = id => [{ choose: [{ t: "Once more", id: "again", to: id }, ...NEXT.filter(n => n[0] !== id).map(([k, t]) => ({ t, id: k, to: k })), { t: "That's enough", id: "end", then: [{ end: true }] }].slice(0, 4), id: "toy" }];
export default {
    first: "ladder", her: { name: "Shappira", color: "#a07a6c", h: 1.45, hair: "#3a2a20", long: true },
    cast: { elazar: { name: "Elazar", color: "#7f8f6a", h: 1.6, cap: "#d8c9a4" }, father: { name: "Abba", color: "#c9b48f", h: 1.75, cap: "#e6dcc6", beard: "#5a4634" }, mother: { name: "Ima", color: "#6f7f94", h: 1.62, long: true, cap: "#cfd6dc" }, miriam: { name: "Miriam", color: "#8f7a92", h: 1.42, hair: "#5a3a24", long: true }, potter: { name: "The potter", color: "#a9744e", h: 1.68, cap: "#b98f74", beard: "#8d8578" }, uncle: { name: "An uncle", color: "#7c7264", h: 1.7, cap: "#ddd2ba", beard: "#9a9184" }, roofman: { name: "A man upstairs", color: "#7c7264", h: 1.7, cap: "#ddd2ba" }, yose: { name: "Yose", color: "#d9c8a0", h: 0.78, cap: "#8a6a4a" } },
    things: {},
    scenes: {
        ladder: { piece: "home", light: "yardday", bed: "yard", her: [9.12, -2.75, 270], people: { elazar: [8.6, -2.75, 60], father: [8.85, -4.0, 0], potter: [8.3, -1.85, 75], uncle: [6.75, -2.3, 95], miriam: [7.0, -3.6, 80] }, set: { set_good: 1 }, sounds: ["water", "claps-roofs", "bed-yard"], cam: { from: [12.35, 2.15, -2.95], at: [8.2, 1.62, -2.78], fov: 50 }, beats: [{ play: "ladder" }, ...again("ladder")] },
    },
};
