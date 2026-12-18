// features/arcade/kit.js — the room's building blocks: static parts MERGED BY COLOUR (a handful of draws for the whole room,
// like features/lanes), a cabinet's local frame (each machine is built in its own metres: +z toward the player standing
// at it, the floor at 0 — `cab.w(lx, ly, lz)` → the world), and THE SCREEN ATLAS: every cabinet's screen is a cell of ONE
// canvas and all screens are ONE merged mesh (one draw for every attract screen in the room; redrawn a few times a second).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** A bag of geometry → ONE mesh per kind of material for the whole room (vertex colours): solid · metal · neon (unlit) ·
 *  glass. The room's static parts are ~4 draws however many colours it uses. */
export function kit(rt, prefix = "arcade") {
    const groups = new Map(), C = new THREE.Color();
    const put = (geo, color, o = {}) => {
        const type = o.emissive ? "neon" : o.glass ? "glass" : o.metal ? "metal" : "solid";
        if (!groups.has(type)) groups.set(type, []);
        const g = geo.index ? geo.toNonIndexed() : geo;
        if (g !== geo) geo.dispose();
        for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
        C.set(color);
        const n = g.attributes.position.count, a = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; }
        g.setAttribute("color", new THREE.BufferAttribute(a, 3));
        groups.get(type).push(g);
    };
    const api = {
        /** A box w × h × d, its middle at (x, y, z), turned ry. */
        box(w, h, d, color, x, y, z, o = {}) {
            const g = new THREE.BoxGeometry(w, h, d);
            if (o.rx) g.rotateX(o.rx);
            if (o.rz) g.rotateZ(o.rz);
            if (o.ry) g.rotateY(o.ry);
            g.translate(x, y, z);
            put(g, color, o);
            return api;
        },
        /** Any geometry, already placed. */
        geo(g, color, o = {}) { put(g, color, o); return api; },
        cyl(rt0, rb, h, color, x, y, z, o = {}, seg = 16) {
            const g = new THREE.CylinderGeometry(rt0, rb, h, seg);
            if (o.rx) g.rotateX(o.rx);
            if (o.rz) g.rotateZ(o.rz);
            if (o.ry) g.rotateY(o.ry);
            g.translate(x, y, z); put(g, color, o); return api;
        },
        finish() {
            const meshes = [];
            for (const [type, list] of groups) {
                const merged = mergeGeometries(list, false);
                for (const g of list) g.dispose();
                const m = rt.own(type === "neon" ? new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
                    : type === "glass" ? new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false })
                        : type === "metal" ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.7 })
                            : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }));
                const mesh = new THREE.Mesh(rt.own(merged), m);
                mesh.receiveShadow = type === "solid";
                mesh.name = prefix + "_" + type;
                if (type === "glass") mesh.renderOrder = 3;
                rt.add(mesh);
                meshes.push(mesh);
            }
            groups.clear();
            return meshes;
        },
    };
    return api;
}

/** A cabinet's frame: at (x, z) on the floor, turned ry (local +z = toward the player). */
export function cabinet(id, x, z, ry = 0, extra = {}) {
    const c = Math.cos(ry), s = Math.sin(ry);
    const cab = Object.assign({ id, x, z, ry }, extra);
    /** local → world (a fresh {x, y, z}) */
    cab.w = (lx, ly = 0, lz = 0) => ({ x: x + lx * c + lz * s, y: ly, z: z - lx * s + lz * c });
    cab.v3 = (lx, ly, lz, out = new THREE.Vector3()) => out.set(x + lx * c + lz * s, ly, z - lx * s + lz * c);
    /** world → local */
    cab.l = (wx, wz) => { const dx = wx - x, dz = wz - z; return { x: dx * c - dz * s, z: dx * s + dz * c }; };
    /** A box in this cabinet's metres into kit K. */
    cab.box = (K, w, h, d, color, lx, ly, lz, o = {}) => { const p = cab.w(lx, ly, lz); return K.box(w, h, d, color, p.x, p.y, p.z, Object.assign({}, o, { ry: (o.ry || 0) + ry })); };
    cab.cyl = (K, r0, r1, h, color, lx, ly, lz, o = {}, seg) => { const p = cab.w(lx, ly, lz); return K.cyl(r0, r1, h, color, p.x, p.y, p.z, Object.assign({}, o, { ry: (o.ry || 0) + ry }), seg); };
    /** Where she stands to play it (world) + the way she faces. */
    cab.stand = (d = 0.55) => { const p = cab.w(0, 0, d); return { x: p.x, z: p.z, ry: ry + Math.PI }; };
    return cab;
}

// ── THE SCREEN ATLAS ────────────────────────────────────────────────────────────────────────────────────────────
// cells: COLS × ROWS of CW × CH px. atlas.cell(draw) → a cell id; atlas.quad(cab, cell, w, h, lx, ly, lz, tilt) puts its
// screen on a cabinet; atlas.finish() merges every quad into one mesh; atlas.tick(dt) redraws the cells (≈ 8 a second).
export function screenAtlas(rt, { cols = 4, rows = 4, cw = 256, ch = 160, fps = 8 } = {}) {
    const cv = document.createElement("canvas");
    cv.width = cols * cw; cv.height = rows * ch;
    const g = cv.getContext("2d");
    const tex = rt.own(new THREE.CanvasTexture(cv));
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const cells = [], quads = [];
    let T = 0, acc = 1;
    const A = {
        canvas: cv, tex, cells, mesh: null, draws: 0,
        cell(draw) { const i = cells.length; if (i >= cols * rows) throw new Error("atlas full"); cells.push({ i, draw, dirty: true }); return i; },
        /** Mark a cell to redraw now (its picture changed: a score). */
        dirty(i) { if (cells[i]) cells[i].dirty = true; acc = 1; },
        quad(cab, i, w, h, lx, ly, lz, tilt = 0) {
            const geo = new THREE.PlaneGeometry(w, h);
            const u0 = (i % cols) / cols, v1 = 1 - Math.floor(i / cols) / rows, u1 = u0 + 1 / cols, v0 = v1 - 1 / rows;
            const uv = geo.attributes.uv;
            // (a hair inside the cell: no bleeding from the next one)
            const e = 0.5 / cv.width, f = 0.5 / cv.height;
            uv.setXY(0, u0 + e, v1 - f); uv.setXY(1, u1 - e, v1 - f); uv.setXY(2, u0 + e, v0 + f); uv.setXY(3, u1 - e, v0 + f);
            if (tilt) geo.rotateX(-tilt);
            geo.rotateY(cab.ry);
            const p = cab.w(lx, ly, lz);
            geo.translate(p.x, p.y, p.z);
            quads.push(geo);
        },
        finish() {
            const merged = mergeGeometries(quads.map(q => q.index ? q.toNonIndexed() : q), false);
            for (const q of quads) q.dispose();
            const mat = rt.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
            A.mesh = new THREE.Mesh(rt.own(merged), mat);
            A.mesh.name = "arcade_screens";
            A.mesh.userData.keepClear = true;
            rt.add(A.mesh);
            A.redraw(true);
            return A.mesh;
        },
        redraw(all = false) {
            let any = false;
            for (const c of cells) {
                if (!all && !c.dirty && !c.anim) continue;
                const x = (c.i % cols) * cw, y = Math.floor(c.i / cols) * ch;
                g.save(); g.beginPath(); g.rect(x, y, cw, ch); g.clip(); g.translate(x, y);
                try { const r = c.draw(g, cw, ch, T); c.anim = r !== false; } catch (e) { console.error("[arcade] screen", e); }
                g.restore();
                c.dirty = false; any = true;
            }
            if (any) { tex.needsUpdate = true; A.draws++; }
        },
        tick(dt) {
            T += dt; acc += dt;
            if (acc < 1 / fps) return;
            acc = 0;
            A.redraw(false);
        },
        get t() { return T; },
    };
    return A;
}

/** Text helper for the screens (centred, fitted to maxW). */
export function txt(g, s, x, y, size, color, { weight = 800, align = "center", maxW = 0, glow = 0, font = "Fredoka, Arial, sans-serif" } = {}) {
    g.font = `${weight} ${size}px ${font}`;
    g.textAlign = align; g.textBaseline = "middle";
    if (glow) { g.shadowColor = color; g.shadowBlur = glow; }
    g.fillStyle = color;
    g.fillText(String(s), x, y, maxW || undefined);
    g.shadowBlur = 0;
}
