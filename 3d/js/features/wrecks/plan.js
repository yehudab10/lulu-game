// features/wrecks/plan.js — 📐 the floor plan: kitchen, living room, bedroom in a row; where things stand. PURE.
export const W = 5.4, D = 5.6, HT = 2.8, CX = { kitchen: -W, living: 0, bed: W }, Z0 = -D / 2, Z1 = D / 2, X0 = -W * 1.5, X1 = W * 1.5, DOORX = 0.95, WALLX = [-W / 2, W / 2], BATH = -3.72, DRIP = -5.55;
export const AT = { sofa: [-0.55, -2.0, 0], pic: [-0.55, 1.68, Z0 + 0.06], lamp: [2.25, -2.3, 0], bed: [6.5, -1.62, 0], table: [-5.15, 0.75, 0], tableIn: [-7.15, 1.55, 0] };
export const JUNKAT = [[-1.5, -0.6], [1.55, -1.2], [-0.4, 1.75], [-4.0, 1.95], [4.0, 1.85], [7.35, 1.2]], KEEPAT = [[3.25, -2.32], [7.72, -2.25]];
