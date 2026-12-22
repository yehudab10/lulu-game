// the page half of scripts/works-sheet.js: one renderer, one small scene a cell.
import * as THREE from "three";
import { rng } from "/3d/js/features/works/parts.js";
import * as R from "/3d/js/features/works/ride.js";
export async function draw(Q) {
    const rd = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }), rows = Math.ceil(Q.n / Q.cols), H = rows * Q.h; rd.setSize(Q.cols * Q.w, H); document.body.appendChild(rd.domElement); rd.toneMapping = THREE.ACESFilmicToneMapping; rd.toneMappingExposure = 1.05; rd.setScissorTest(true);
    const g = rng(Q.seed * 99), pick = a => a[Math.floor(g() * a.length)], only = Object.fromEntries(Q.only.split(",").filter(Boolean).map(s => s.split("="))), log = [];
    let B = null; if (Q.what === "buildings") B = await import("/3d/js/features/works/building.js");
    for (let i = 0; i < Q.n; i++) {
        const s = new THREE.Scene(); s.background = new THREE.Color(Q.night ? "#1B2250" : "#9FD0F2"); s.add(new THREE.HemisphereLight(Q.night ? "#5C6BC0" : "#FFFFFF", "#C9B79A", Q.night ? 0.7 : 1.9)); const sun = new THREE.DirectionalLight("#FFF1D6", Q.night ? 0.3 : 2.2); sun.position.set(18, 30, 24); s.add(sun);
        const gr = new THREE.Mesh(new THREE.CircleGeometry(80, 24), new THREE.MeshLambertMaterial({ color: "#D9CBB0" })); gr.rotation.x = -Math.PI / 2; gr.position.y = -0.02; s.add(gr);
        const cam = new THREE.PerspectiveCamera(38, Q.w / Q.h, 0.1, 400); let label = "", tris = 0, calls = 0;
        if (Q.what === "cars") { const { THEMES, THEME_IDS } = await import("/3d/js/features/works/themes.js"), { Bag } = await import("/3d/js/features/works/parts.js"), id = THEME_IDS[i % THEME_IDS.length], b = new Bag(); b.sub(q => THEMES[id].car(q), -1.6, 0, 1.4, { ry: 0.5 }); b.sub(q => THEMES[id].prop(q), 1.6, 0, -0.6, { ry: -0.1 }); s.add(b.build("c")); cam.position.set(0.4, 3.0, 9.6); cam.lookAt(0.2, 1.45, 0); label = id; }
        else if (B) { const o = B.sample(g, i, Q); s.add(o.group); const h = o.tall, w = o.w; const d = Math.max(h * 1.55, w * 1.5) + 7; cam.position.set(d * 0.42, Math.max(2.2, h * 0.32), o.front + d); cam.lookAt(0, h * 0.46, 0); label = o.label; }
        else {
            const r = R.clean({ move: Q.each === "move" ? R.MOVE_IDS[i % R.MOVE_IDS.length] : pick(R.MOVE_IDS), theme: Q.each === "theme" ? R.THEME_IDS[i % R.THEME_IDS.length] : pick(R.THEME_IDS), size: Math.floor(g() * 3), speed: Math.floor(g() * 3), safety: Math.floor(g() * 3), seed: Math.floor(g() * 60000), }); Object.assign(r, only); for (const k of ["size", "speed", "safety", "seed"]) r[k] = +r[k];
            const o = R.buildRide(r); s.add(o.group); let k = 1; while (R.jams(r, k)) k++; o.update(k * R.period(r) + R.LOAD + o.M.dur * Q.u, { night: Q.night }); const h = Math.max(6, o.M.tall); cam.position.set(9 + h * 0.3, 3.4 + h * 0.22, 19 + h * 1.35); cam.lookAt(0, h * 0.42, 0); label = R.nameOf(r);
            log.push(`${i + 1}. ${label} — ${r.move}/${r.theme} size ${r.size} speed ${r.speed} safety ${r.safety} seed ${r.seed} · ${Math.round(o.M.dur)} s`);
        }
        const x = (i % Q.cols) * Q.w, y = H - (Math.floor(i / Q.cols) + 1) * Q.h; rd.setViewport(x, y, Q.w, Q.h); rd.setScissor(x, y, Q.w, Q.h); rd.render(s, cam); tris = rd.info.render.triangles; calls = rd.info.render.calls; log[i] = (log[i] || label) + ` · ${calls} draws ${(tris / 1000).toFixed(1)}k`;
        const e = document.createElement("div"); e.textContent = (i + 1) + ". " + label; e.style.cssText = `position:absolute;left:${x + 4}px;top:${Math.floor(i / Q.cols) * Q.h + 3}px;font:700 11px Arial;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000`; document.body.appendChild(e);
        s.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    }
    return { log: log.join("\n") };
}
