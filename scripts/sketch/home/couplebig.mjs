// the same, large
import q from "./couple.mjs"; const c = q.cells, w = c[4].who;
export default { w: 960, h: 760, cols: 2, cells: [{ ...c[5], cam: [.7, 1.35, 2.7, 0, .86, .1, 32] }, { ...c[8], cam: [.55, 20.55, 3.6, .02, 20.88, 0, 34] }, { ...c[14], cam: [.4, 1.4, 3.6, 0, .98, .8, 32] }, { cam: [-1.9, 1.35, 2.5, -.5, .52, 0, 36], who: w }] };
