// features/sherut/model.js — the yellow minibus itself (merged boxes; local, nose toward +z, the door on −x): at each city's stop
// (telaviv/sherut.js), and from outside at the start of a ride (cabin.js).
import { person } from "../jerusalem/geo.js";

/** The minibus: a high yellow box with a dark window band, a sloped nose, wheels, the roof sign (local; nose toward +z). */
/** Its cover, for Shabbos + Yom Tov: a grey cloth over all of it, tied at the bottom. */
export function cover(P, x, z) {
    P.box(2.34, 1.72, 6.5, x, 1.32, z, "#B9B4A6"); P.box(2.2, 0.3, 6.2, x, 2.28, z, "#C4BFB1"); P.box(2.2, 0.95, 1.0, x, 0.92, z + 3.45, "#B9B4A6"); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) P.box(0.07, 1.5, 0.16, x + s * 1.18, 1.25, z - 2.8 + i * 0.94, i % 2 ? "#A8A395" : "#C9C4B6"); P.box(2.4, 0.07, 6.6, x, 0.62, z, "#7E7A6E");
}
export function minibus(P, x, z, ry) {
    const c = Math.cos(ry), s = Math.sin(ry);
    const at = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
    const box = (w, h, d, dx, y, dz, hex, look) => { const [px, pz] = at(dx, dz); P.box(w, h, d, px, y, pz, hex, { ry, look }); };
    box(2.05, 1.55, 6.2, 0, 1.25, 0, "#FDD835");                      // the body
    box(2.07, 0.12, 6.22, 0, 0.5, 0, "#424242");                     // the rocker strip
    box(2.08, 0.62, 5.0, 0, 1.62, -0.35, "#263238", "shiny");        // the side windows' band
    box(1.86, 0.62, 0.08, 0, 1.6, 3.12, "#37474F", "shiny");         // the windscreen
    box(1.95, 0.5, 0.7, 0, 0.82, 3.35, "#FBC02D");                   // the nose
    box(1.7, 0.18, 0.06, 0, 0.72, 3.71, "#9E9E9E");                  // the grille
    for (const sx of [-0.72, 0.72]) box(0.32, 0.14, 0.04, sx, 0.98, 3.71, "#FFF8E1", "glow");
    box(2.0, 0.1, 6.0, 0, 2.06, 0, "#F9A825");                       // the roof
    box(0.9, 0.3, 0.3, 0, 2.26, 2.4, "#212121");                     // the roof sign's box
    box(0.03, 1.5, 0.9, -1.04, 1.2, 1.9, "#E0E0E0");                 // the sliding door's line (kerb side = −x)
    for (const [dx, dz] of [[-0.95, 2.1], [0.95, 2.1], [-0.95, -2.1], [0.95, -2.1]]) {
        const [px, pz] = at(dx, dz);
        P.cyl(0.38, 0.38, 0.26, px, 0.38, pz, "#212121", 10, { rz: Math.PI / 2, ry });
    }
    // two passengers already in (the window band hides the rest) + the driver
    for (const [dx, dz, sd] of [[0.45, 1.2, 3], [-0.45, -0.6, 8], [-0.5, 2.6, 11]]) { const [px, pz] = at(dx, dz); person(P, px, pz, ry, { sit: true, seed: sd, y: 0.55 }); }
}

