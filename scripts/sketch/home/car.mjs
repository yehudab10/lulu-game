// Platz's car from all sides
const js = `
const C = await import("/3d/js/features/fivemin/platzcar.js"); await C.readyCar(); const c = window.CAR = C.platzCar(); const S = new THREE.Scene(); S.background = new THREE.Color(q.bg2 || "#bfe3f6"); S.add(new THREE.HemisphereLight("#eaf4ff", "#a8947a", q.hemi || 1.6)); const sun = new THREE.DirectionalLight("#fff0d8", q.sun ?? 2.6); sun.position.set(...(q.sunp || [-3, 6, 5])); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, far: 20 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .014; S.add(sun);
const g = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: "#7c7f8a", roughness: .95 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; S.add(g); S.add(c.obj); if (q.do) new Function("c", "THREE", q.do)(c, THREE); c.update(q.dt || 0); if (q.noglass) c.obj.traverse(o => { if (o.name === "Glass") o.visible = false; }); q.scene = S; console.log("tris", JSON.stringify(c.obj.children[0].children.map(o => o.name)));
`;
const c = x => ({ ...x, who: [{ who1: "peg", js }] });
export default { w: 640, h: 460, cols: 2, cells: [
  c({ cam: [2.9, 1.5, 4.1, 0, .70, .1, 32] }), c({ cam: [-3.6, 1.7, -3.6, 0, .70, -.1, 32] }), c({ cam: [4.9, 1.05, 0, 0, .74, 0, 32], sunp: [5, 6, 3] }), c({ cam: [0, 1.25, 4.6, 0, .74, 0, 28] }),
  c({ cam: [3.1, 2.0, 1.9, .1, .6, 0, 38], do: "c.door(1,1).door(-1,1).trunk(1).glove(1)", sunp: [5, 6, 3] }), c({ cam: [-1.9, 1.7, -3.1, -.1, .6, -.6, 38], do: "c.door(-1,1).trunk(1)", sunp: [-4, 6, -4] }), c({ cam: [0, 1.22, -.42, 0, .86, .7, 62], do: "c.glove(.8);c.steer=.3", hemi: 2.4 }), c({ cam: [-2.4, 3.6, 2.6, 0, .6, 0, 34] }) ] };
