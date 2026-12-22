// The block: Avenue J (z 245) from Coney Island Ave (x −80) to E 15th St (x 5). Town-local coordinates.
module.exports = {
  CAR: [-69, 1.75],
  VIEWS: {
    street: { pos: [-60, 1.7, 235.5], look: [-20, 2.6, 252], fov: 60 },     // on the sidewalk, looking along the block
    front: { pos: [-37, 2.0, 243], look: [-37, 3.2, 260], fov: 60 },
    across: { pos: [-30, 3.0, 254], look: [-36, 3.4, 232], fov: 60 },       // from the north side at the pizza store
    close: { pos: [-38.6, 1.75, 239.2], look: [-43.5, 3.1, 231], fov: 66 },     // one storefront, from the kerb
    upclose: { pos: [-45.8, 1.6, 235.8], look: [-41.2, 1.75, 232.2], fov: 60 },
    line: { pos: [-32.6, 1.5, 238.9], look: [-28.6, 1.15, 236.4], fov: 50 },         // the pizza line, close on people
    car: { pos: [-59.2, 1.5, 236.6], look: [-55.4, 0.8, 240.6], fov: 58 },
    drive: { pos: [-63, 1.45, 246.75], look: [-30, 2.3, 245.4], fov: 62 },     // through the windscreen
    wide: { pos: [-74, 8, 246], look: [-10, 1.5, 244], fov: 55 },
  },
};
