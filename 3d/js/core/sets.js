// "Sets": small self-contained 3D scenes for interiors and minigames (the
// bar, the courtroom, Dina's bedroom, a parking lot…). A state shows its set
// by assigning ctx.view = set.view in enter() and ctx.view = null in exit();
// the driving world stays intact underneath, ready to resume.
//
//   const set = makeSet({ sky: "#ffe9c7", light: "indoor" });
//   set.add(mesh);  set.camera.position.set(...);  ctx.view = set.view;
//   …later: set.dispose();
import * as THREE from "three";
import { ctx, trackCamera, untrackCamera } from "./ctx.js";

const PRESETS = {
    day:    { hemi: ["#cfeaff", "#5f8a45", 1.35], sun: ["#fff1dc", 2.6], sky: "#a9dcff", fog: null },
    indoor: { hemi: ["#fff6e8", "#8a7a6a", 1.4], sun: ["#fff4e0", 1.4], sky: "#f6e7d0", fog: null, key: ["#ffdcb0", 0.55] },
    night:  { hemi: ["#5a6aa0", "#202030", 0.7], sun: ["#9fb0ff", 0.6], sky: "#121833", fog: null, key: ["#ffc890", 1.1] },
    dusk:   { hemi: ["#ffc7a8", "#5a4a6a", 1.1], sun: ["#ffb070", 2.0], sky: "#f6a77a", fog: null },
};

// 🕯️ a room's darker corners (ci/nightlight): a soft vignette over the picture while an indoor / night set shows — a CSS
// layer right above the canvas, under the HUD (no draw call, no shader). Off for day / dusk sets and outside.
let vig = null, vigOn = false;
const ROOM_BG_MIN = 0.05;      // (a room's backdrop is never darker than this — linear light, ≈ 25 % grey on screen)
/** On / off (app.js also switches it off on any frame without a set: a state that cleared ctx.view by hand). */
export function vignette(on) {
    on = !!on;
    if (on === vigOn && vig) return;
    if (typeof document === "undefined") return;
    if (!vig) {
        const cv = document.getElementById("scene");
        if (!cv || !cv.parentNode) return;
        vig = document.createElement("div");
        vig.id = "roomVignette";
        vig.style.cssText = "position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .4s;" +
            "background:radial-gradient(ellipse 75% 70% at 50% 55%, rgba(0,0,0,0) 50%, rgba(12,6,2,.5) 100%)";
        cv.parentNode.insertBefore(vig, cv.nextSibling);
    }
    vigOn = on;
    vig.style.opacity = on ? "1" : "0";
}

/**
 * opts: light: "day" | "indoor" | "night" | "dusk"; sky: css colour (background);
 *       fog: [near, far] or null; ground: css colour → adds a big floor plane;
 *       shadows: bool (default true); fov: number
 */
export function makeSet(opts = {}) {
    const P = PRESETS[opts.light || "day"];
    const scene = new THREE.Scene();
    scene.userData.warm = true;         // (its new things get their shaders before first sight — core/warm.js)
    scene.background = new THREE.Color(opts.sky || P.sky);
    // 🕯️ a ROOM's backdrop (ci/nightlight): rooms are cut away on the camera's side, so past the open wall you see the
    // background — a near-black void in a dim room (the bar's whole right half). A room (opts.room: the interiors engine)
    // gets a muted, warmer backdrop with a floor on its brightness instead: it reads as the dark beyond a stage set, not a
    // hole. A clear colour — no draw call.
    if (opts.room && P.key) {
        const c = scene.background, warm = new THREE.Color("#8a7266");
        c.lerp(warm, 0.35);
        const lum = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
        const lw = warm.r * 0.3 + warm.g * 0.59 + warm.b * 0.11;
        if (lum < ROOM_BG_MIN) c.lerp(warm, Math.min(1, (ROOM_BG_MIN - lum) / Math.max(0.01, lw - lum)));
    }
    if (opts.fog) scene.fog = new THREE.Fog(opts.sky || P.sky, opts.fog[0], opts.fog[1]);
    const hemi = new THREE.HemisphereLight(...P.hemi);
    const sun = new THREE.DirectionalLight(...P.sun);
    sun.position.set(-8, 16, -6);
    if (opts.shadows !== false) {
        sun.castShadow = true;
        sun.shadow.mapSize.set(1024, 1024);
        Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 0.5, far: 60 });
        sun.shadow.bias = -0.0004;
        sun.shadow.normalBias = 0.03;
    }
    scene.add(hemi, sun, sun.target);
    // 🕯️ the room's KEY (ci/nightlight): a warm light without a shadow from over the camera's shoulder onto what it looks at —
    // Lulu, the people, the wall ahead read in every room (a dim bar was near-black), while the hemisphere fill stays soft so
    // the corners the camera doesn't face stay darker. Indoor + night presets only (day / dusk sets: 0). One light, every
    // tier, no draw call. A room can retune it: set.key.color / set.keyLevel (0 = off).
    const key = new THREE.DirectionalLight(...(P.key || ["#ffffff", 0]));
    key.castShadow = false;
    scene.add(key, key.target);
    // …and a ROOM's walls are surfaces, not a void: a low warm ambient (a dim bowling alley's purple walls read as purple)
    const fill = new THREE.AmbientLight("#ffe2c4", opts.room && P.key ? (P.key[1] > 0.8 ? 0.5 : 0.3) : 0);
    scene.add(fill);
    scene.userData.vignette = !!(P.key && P.key[1] > 0);       // (app.js shows the vignette while this set is on screen)
    const camera = trackCamera(new THREE.PerspectiveCamera(opts.fov || 55, 1, 0.05, 500));
    const disposables = [];
    if (opts.ground) {
        const g = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: opts.ground, roughness: 0.95 }));
        g.rotation.x = -Math.PI / 2;
        g.receiveShadow = true;
        scene.add(g);
        disposables.push(g.geometry, g.material);
    }
    const _d = new THREE.Vector3(), _o = new THREE.Vector3();
    const set = {
        scene, camera, hemi, sun, key, fill, keyLevel: P.key ? P.key[1] : 0,
        view: { scene, camera, frame() {
            key.intensity = set.keyLevel;
            if (!(set.keyLevel > 0)) return;
            // aim: from up + behind the camera (a touch to its right) at a point 5 m along its view
            camera.getWorldDirection(_d);
            key.target.position.copy(camera.position).addScaledVector(_d, 5);
            _o.set(-_d.x + _d.z * 0.35, 1.1, -_d.z - _d.x * 0.35).normalize();
            key.position.copy(key.target.position).addScaledVector(_o, 20);
            key.target.updateMatrixWorld(); key.updateMatrixWorld();
        } },
        add(...objs) { scene.add(...objs); return objs[0]; },
        /** Remember geometries/materials/textures to free in dispose(). */
        own(...things) { disposables.push(...things); return things[0]; },
        show() { ctx.view = set.view; },
        hide() { if (ctx.view === set.view) ctx.view = null; },
        dispose() {
            set.hide();
            untrackCamera(camera);
            scene.userData.disposed = true;      // (what was in it isn't drawn any more: features/lulu's live people drop it)
            for (const d of disposables) if (d && d.dispose) d.dispose();
            scene.traverse(o => {
                if (o.isMesh && o.userData.ownGeometry) o.geometry.dispose();
                // (ci/roomperf: a skinned person's bone texture + a light's shadow map are GPU textures of their own — a room
                //  left ~12 behind a visit. Safe if something here is shown again: three.js remakes both on the next draw.)
                if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose();
                if (o.isLight && o.shadow && o.shadow.map) { o.shadow.dispose(); o.shadow.map = null; }
            });
        },
    };
    return set;
}

/** A simple room: floor, back + side walls (open toward the camera at +Z). */
export function makeRoom(set, { w = 12, d = 10, h = 4, floor = "#c9a27a", walls = "#fbe9d0", trim = "#ffffff" } = {}) {
    const g = new THREE.Group();
    const mat = c => set.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }));
    const box = (sx, sy, sz, c, x, y, z) => {
        const m = new THREE.Mesh(set.own(new THREE.BoxGeometry(sx, sy, sz)), mat(c));
        m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = false;
        g.add(m); return m;
    };
    box(w, 0.1, d, floor, 0, -0.05, 0);
    box(w, h, 0.2, walls, 0, h / 2, -d / 2);
    box(0.2, h, d, walls, -w / 2, h / 2, 0);
    box(0.2, h, d, walls, w / 2, h / 2, 0);
    box(w, 0.25, 0.25, trim, 0, 0.12, -d / 2 + 0.12);
    set.add(g);
    return g;
}

/** Canvas-texture label/sign (for menus, signs, name plates inside sets). */
export function textPlane(lines, { w = 2, h = 0.6, bg = "#ffffff", fg = "#2b1b2e", font = 64 } = {}) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = Math.round(512 * h / w);
    const g = c.getContext("2d");
    g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    const L = Array.isArray(lines) ? lines : [lines];
    L.forEach((t, i) => {
        g.font = `700 ${font}px Fredoka, Arial, sans-serif`;
        g.fillText(t, c.width / 2, c.height * (i + 0.5) / L.length, c.width - 20);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
    m.userData.ownGeometry = true;
    return m;
}
