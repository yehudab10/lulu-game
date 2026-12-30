// Lulu's BIG & BOUNCY from all sides, beside the long hair
const L = (hair, yaw, cam, light = "day") => ({ who: [{ who1: "lulu", opts: { hair }, yaw }], cam, light, bg: "#f3e6c8" }), F = [.1, 1.62, 1.75, 0, 1.52, 0, 32], N = [.05, 1.60, .95, .05, 1.50, 0, 34];
export default { w: 420, h: 480, cols: 5, cells: ["bouncy", "avigail", "sheitel"].flatMap(h => [L(h, .3, F), L(h, 1.5, F), L(h, 2.6, F), L(h, Math.PI, N), L(h, Math.PI + .6, N, "dusk")]) };
