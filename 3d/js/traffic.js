// Traffic: cars in our direction (that Lulu overtakes) and oncoming cars in
// the other two lanes. They follow the road, keep their distance, change lanes
// when you honk at them, flash their lights if you're in their lane head-on, and
// go spinning when you hit them.
import * as THREE from "three";
import { models, cloneWithColors, findNodes } from "./models.js";
import { LANES_OURS, LANES_ONCOMING } from "./world.js";
import { CAR_CIRCLES, CAR_RADIUS, CAR_HALF_W } from "./car.js";
import { farLod, shadowProxy } from "./lod.js";
import { oneDraw, oneWheels } from "./core/onedraw.js";
import { ctx } from "./core/ctx.js";
import "./lowfleet.js";          // (LOW: the fleet drawn as the code-built shapes — ci/worldlook3)

const PAINTS = ["#42A5F5", "#FFFFFF", "#FFCA28", "#66BB6A", "#EF5350", "#8D6E63", "#9E9E9E", "#26C6DA", "#263238", "#FF8A65", "#BA68C8"];
export const KINDS = {
    sedan: { len: 4.4, halfW: 0.9, circles: [1.3, -1.3], r: 0.95, mass: 1.2, model: "sedan", paint: true },
    van:   { len: 4.9, halfW: 0.97, circles: [1.5, -1.5], r: 1.0, mass: 1.5, model: "van", paint: true },
    truck: { len: 7.5, halfW: 1.2, circles: [-2.6, 0, 2.6], r: 1.25, mass: 4.0, model: "truck", paint: true },
    cop:   { len: 4.4, halfW: 0.9, circles: [1.3, -1.3], r: 0.95, mass: 1.4, model: "cop", paint: false },
};

/**
 * Add a vehicle kind (Avigail's car, ice-cream truck, school bus, parade float…).
 * spec: { len, halfW, circles: [offsets along length], r, mass, model: <models key>,
 *         paint: bool (random Paint colour) | colors: {MatName: "#hex"} }
 */
export function registerKind(name, spec) { KINDS[name] = Object.assign({ circles: [0], r: 1, mass: 1.2, paint: false }, spec); }
export function kindSpec(name) { return KINDS[name]; }
/** The kind whose body is model `key` (a ride's shell is named by its model: "foot_bus" → the city bus) — or a kind named so. */
export function specOfModel(key) {
    if (!key) return null;
    if (KINDS[key]) return KINDS[key];
    for (const k in KINDS) if (KINDS[k].model === key) return KINDS[k];
    return null;
}

/** 🚘 How a driver behaves (ci/polish-road; the solo road's own cars — online the shared cars keep to the world's clock, but
 *  they signal, brake and lean the same: `dress`). */
export const DRIVER = {
    signal: 0.75,         // s the blinker runs before a car moves over on its own (a honk: it goes at once, blinking)
    lat: 2.1, latAcc: 3.2,// m/s across a lane at most, and how gently it starts / ends
    slow: 11, slowT: 2.6, // she's crawling (under slow m/s) in front of somebody for slowT s: they honk…
    honkGap: 7,           // …and again after this many seconds, until they're past
    brakeAt: 1.6,         // m/s² of slowing that lights the brake lamps
    near: 75,             // m from her: only these lean on their springs
    lampsAt: 170,         // m from her: only these have brake lamps + blinkers
    pitch: 0.0032, roll: 0.0042, k: 80, c: 8,
};
/** How far ahead in time a driver sees her coming over into its lane (s). */
const SEES_S = 1;

/** The spawner's own random cars carry data.spawned (the shared highway takes over from exactly those). */
const SPAWNED = () => ({ data: { spawned: true } });

export class Traffic {
    constructor(scene, world) {
        this.scene = scene;
        this.world = world;
        this.cars = [];
        this.tmp = {};
        this.spawnT = 0;
        // Tunables features may change (e.g. a quiet desert leg, a busy Vegas strip).
        this.config = {
            enabled: true,          // random spawning on/off (scripted add() still works)
            ours: 5, oncoming: 3,   // base counts; difficulty adds up to +4 each
            mix: { sedan: 0.58, van: 0.28, truck: 0.14 },
            honkMoves: true,
        };
        this.pool = {};
    }

    /** The road the cars follow: the highway, or a district's streets while one is active (see World.setDistrict). */
    get road() { return this.world.road; }

    clear() {
        for (const c of this.cars) this.release(c);
        this.cars = [];
    }

    remove(c) {
        const i = this.cars.indexOf(c);
        if (i >= 0) { this.cars.splice(i, 1); this.release(c); }
    }

    make(kind) {
        const pool = this.pool[kind] || (this.pool[kind] = []);
        if (pool.length) return pool.pop();
        const spec = KINDS[kind];
        const colors = spec.colors || (spec.paint ? { Paint: PAINTS[Math.floor(Math.random() * PAINTS.length)] } : null);
        const obj = cloneWithColors(models[spec.model || kind], colors);
        const wheels = findNodes(obj, "Wheel_").map(w => { w.rotation.order = "YXZ"; return w; });
        const heads = [];
        obj.traverse(o => { if (o.isMesh && o.material.name === "Headlight") { o.material = o.material.clone(); heads.push(o.material); } });
        oneDraw(obj);              // near: its plain-painted parts in one draw (core/onedraw.js)
        oneWheels(wheels);
        const lod = farLod(obj);   // one draw call once it's far away (lod.js)
        return { obj, kind, wheels, heads, spec: KINDS[kind], lod, shadow: shadowProxy(obj, { lod }) };   // …and one in the shadow pass
    }

    release(c) {
        this.scene.remove(c.obj);
        if (c.lean) c.obj.rotation.x = c.obj.rotation.z = 0;
        if (c.onRemove) { try { c.onRemove(c); } catch (e) { console.error(e); } }
        (this.pool[c.kind] || (this.pool[c.kind] = [])).push({ obj: c.obj, kind: c.kind, wheels: c.wheels, heads: c.heads, spec: c.spec, lod: c.lod, shadow: c.shadow });
    }

    laneFree(s, d, dir, gap) {
        for (const c of this.cars) {
            if (c.hit || c.dir !== dir) continue;
            if (Math.abs(c.d - d) < 2 && Math.abs(c.s - s) < gap) return false;
        }
        // …and HER car (update() notes where she is): a car pulling out to pass used to swerve into her side
        const me = this.me;
        if (me && Math.abs(me.d - d) < 2.6 && Math.abs(me.s - s) < gap + 4) return false;
        return true;
    }

    spawn(playerS, difficulty) {
        const cfg = this.config;
        // (shared: the highway's traffic is the world's, the same on every screen — features/party/traffic.js configureWorld)
        if (!cfg.enabled || this.shared) return;
        // (counted in place, no arrays: this runs every frame)
        let ours = 0, onc = 0;
        // (heading DOWN the lap — the far carriageway, ci/twoway; `dir` set by core/driving.js: the road ahead of her is
        //  lower s, so the cars come from there: the far side's going her way, ours coming toward her)
        const D = this.dir === -1 ? -1 : 1;
        for (let i = 0; i < this.cars.length; i++) {
            const c = this.cars[i];
            if (c.hit || c.ai || (c.s - playerS) * D <= -50) continue;
            if (c.dir > 0) ours++; else if (c.dir < 0) onc++;
        }
        const maxOurs = cfg.ours + Math.floor(difficulty * 4);
        const maxOnc = cfg.oncoming + Math.floor(difficulty * 4);
        const mix = cfg.mix;
        let tot = 0, kind = "sedan";
        for (const k in mix) tot += mix[k];
        let r = Math.random() * tot;
        for (const k in mix) { if ((r -= mix[k]) <= 0) { kind = k; break; } }
        if (ours < maxOurs && Math.random() < 0.6) {
            const d = LANES_OURS[Math.floor(Math.random() * 2)];
            const s = D > 0 ? playerS + 320 + Math.random() * 240 : playerS - 460 - Math.random() * 140;
            if (this.laneFree(s, d, 1, 40)) this.add(kind, s, d, 1, (kind === "truck" ? 14 : 16) + Math.random() * 9, SPAWNED());
        } else if (onc < maxOnc) {
            const d = LANES_ONCOMING[Math.floor(Math.random() * 2)];
            const s = D > 0 ? playerS + 460 + Math.random() * 140 : playerS - 320 - Math.random() * 240;
            if (this.laneFree(s, d, -1, 45)) this.add(kind, s, d, -1, (kind === "truck" ? 16 : 18) + Math.random() * 8, SPAWNED());
        }
    }

    /**
     * Put a car on the road. opts:
     *   ai(dt, car, traffic) — custom driver (chasing cop, Avigail…): set car.s/d/speed/dTarget
     *        yourself (or car.x/z/h with car.free = true for off-road driving) — default lane AI is skipped
     *   data — anything you like (stored as car.data) · onRemove(car) · noNearMiss
     *   immune — crashes don't knock it into a spin (heavy / scripted vehicles)
     */
    add(kind, s, d, dir, speed, opts = {}) {
        const c = this.make(kind);
        // (a pooled body comes back as it was put away: a feature that hid it — a town's far-car LOD, a party's loop
        //  cars — mustn't hand the next owner an invisible car)
        c.obj.visible = true;
        Object.assign(c, {
            s, d, dTarget: d, dir, speed, want: speed, base: speed, hit: false, hitT: 0,
            vx: 0, vz: 0, spinV: 0, h: 0, x: 0, z: 0, passed: false, lon: null,
            honked: false, flash: 0, laneCooldown: 0, free: false,
            latV: 0, sig: 0, sigT: 0, sigTo: null, brk: 0, vs: speed, hPrev: null, moved: 0, lean: null, behindT: 0,
            ai: opts.ai || null, data: opts.data || {}, onRemove: opts.onRemove || null,
            noNearMiss: !!opts.noNearMiss, immune: !!opts.immune, keep: !!opts.keep,
        });
        this.scene.add(c.obj);
        this.place(c, 0);
        this.cars.push(c);
        return c;
    }

    place(c, dt) {
        if (c.free) {   // custom AI drives in world space
            c.obj.position.set(c.x, 0, c.z);
            c.obj.rotation.y = c.h;
            for (const w of c.wheels) w.rotation.x += c.speed * dt / 0.34;
            return;
        }
        const p = this.road.point(c.s, c.d, this.tmp);
        const lane = (c.dTarget - c.d);
        // (≤ 12° off the road: slow — pulling round a stopped player — it was up to 50°, a skid; at speed it's ~3° either way)
        // (a car that eases across — c.latV — points where it's really going; the others' plain slide turns the nose a touch)
        const yawOff = c.latV ? THREE.MathUtils.clamp(Math.atan2(c.latV * 1.15, Math.max(c.speed, 1)), -0.21, 0.21)
            : c.ai ? THREE.MathUtils.clamp(Math.atan2(lane > 0 ? 1.2 : lane < 0 ? -1.2 : 0, Math.max(c.speed, 1)), -0.21, 0.21) * (Math.abs(lane) > 0.05 ? 1 : 0) : 0;
        c.x = p.x; c.z = p.z;
        // forward along travel; lane drift turns the nose a touch
        c.h = c.dir > 0 ? p.h - yawOff : p.h + Math.PI + yawOff;
        c.obj.position.set(c.x, 0, c.z);
        c.obj.rotation.y = c.h;
        for (const w of c.wheels) w.rotation.x += c.speed * dt / 0.34;
    }

    /**
     * LULU'S CAR as a driver sees it (ci/traffichit): → { gap, v } — how far ahead of car c she is (middle to middle) and how
     * fast she's going ITS way — or null when she isn't in its way. In its way = in its lane; or on her way INTO it (a merge
     * off a ramp, a lane change, coming back across the road: her side gets there within a second); or in the lane it is
     * itself moving into. An oncoming car keeps coming only at a player who is DRIVING AT IT (chicken is her choice, its
     * near misses her bonus): one stopped or crossing in its lane it brakes for, like anybody. The same object every call.
     */
    herAhead(c) {
        const me = this.me;
        if (!me) return null;
        const gap = (me.s - c.s) * c.dir;
        if (!(gap > 0)) return null;
        const off = me.d - c.d, w = Math.abs(off);
        // (2.6 m, not a lane's 2.2: a car pulling out to pass her keeps braking until its side clears hers)
        if (w >= 2.6 && !(off * me.vd < 0 && Math.abs(me.vd) > 0.6 && w - 2.6 < Math.abs(me.vd) * SEES_S)
            && !(Math.abs(c.dTarget - c.d) > 0.3 && Math.abs(me.d - c.dTarget) < 2.2)) return null;
        const v = me.vx * Math.sin(c.h) + me.vz * Math.cos(c.h);
        if (c.dir < 0 && v < -3) return null;
        const H = this._her || (this._her = { gap: 0, v: 0 });
        H.gap = gap; H.v = Math.max(0, v);
        return H;
    }
    /** Her speed limit for a driver `gap` m behind her doing v: it can always stop ≥ 9 m off, and even if she stops DEAD
     *  (a barricade, a goat) it doesn't end up in her trunk. */
    safeSpeed(gap, v) { return Math.min(Math.sqrt(v * v + 24 * Math.max(0, gap - 9)), Math.sqrt(40 * Math.max(0, gap - 6.5))); }
    /** How hard car c brakes behind her (m/s²): 14, or as hard as it takes when she turned up close in front of it (≤ 24). */
    brakeFor(c, gap, v) { return Math.min(24, Math.max(14, (c.speed * c.speed - v * v) / (2 * Math.max(0.5, gap - 6.5)))); }

    /** Main update. Returns events: [{type:"nearMiss"}...] */
    update(dt, player, playerS, playerD, difficulty, honked, time) {
        const events = [];
        // (laneFree: her car's lane — not on foot: foot's PROXY has no vF)
        // (not in a 🎉 party: its traffic is the SHARED, seeded one — every screen must see the same cars do the same thing)
        const solo = !(ctx.party && ctx.party.active);
        if (solo && typeof player.vF === "number") {
            const m = this._me || (this._me = { s: 0, d: 0, vd: 0, vx: 0, vz: 0 }), h = this.road.point(playerS, playerD, this.tmp).h;
            m.s = playerS; m.d = playerD; m.vx = player.vx || 0; m.vz = player.vz || 0;
            m.vd = m.vz * Math.sin(h) - m.vx * Math.cos(h);        // (how fast she's coming across the lanes, + = to the right)
            this.me = m;
        } else this.me = null;
        this.spawnT -= dt;
        if (this.spawnT <= 0) { this.spawn(playerS, difficulty); this.spawnT = 0.35; }

        // honk: the car ahead in Lulu's lane gets out of the way
        // (heading DOWN the lap — the far carriageway, ci/twoway: the car ahead is a far-side one, at lower s)
        if (honked && this.config.honkMoves) {
            const D = this.dir === -1 ? -1 : 1;
            let best = null, bestGap = 55;
            for (const c of this.cars) {
                if (c.hit || c.dir !== D || c.ai || c.laneCooldown > 3.5) continue;   // already swerving for this honk
                const gap = (c.s - playerS) * D;
                if (gap > 2 && gap < bestGap && Math.abs(c.d - playerD) < 2.2) { best = c; bestGap = gap; }
            }
            if (best) {
                const other = (D > 0 ? LANES_OURS : LANES_ONCOMING).find(l => Math.abs(l - best.dTarget) > 1);
                if (other !== undefined && this.laneFree(best.s, other, D, 14)) {
                    best.dTarget = other; best.laneCooldown = 4;
                    events.push({ type: "moved" });
                } else {
                    best.want = Math.min(best.want + 6, 30);
                    events.push({ type: "speedup" });
                }
            }
        }

        const fx = Math.sin(player.h), fz = Math.cos(player.h);
        const rx = -Math.cos(player.h), rz = Math.sin(player.h);

        for (const c of this.cars) {
            if (c.hit) {
                // tumbling wreck
                c.hitT += dt;
                c.x += c.vx * dt; c.z += c.vz * dt;
                const damp = Math.exp(-1.6 * dt);
                c.vx *= damp; c.vz *= damp;
                c.spinV *= Math.exp(-2 * dt);
                c.h += c.spinV * dt;
                c.obj.position.set(c.x, 0, c.z);
                c.obj.rotation.y = c.h;
                c.s = this.road.nearest(c.x, c.z, c.s, this.tmp).s;
            } else if (c.ai) {
                try { c.ai(dt, c, this); } catch (e) { console.error("[traffic ai]", e); c.ai = null; }
                this.place(c, dt);
            } else {
                // follow the car ahead in the same lane
                let ahead = null, gap = 1e9;
                for (const o of this.cars) {
                    if (o === c || o.dir !== c.dir || Math.abs(o.d - c.d) > 2.2) continue;
                    const g = (o.s - c.s) * c.dir;
                    if (g > 0 && g < gap) { gap = g; ahead = o; }
                }
                // (cars only another screen drives — friends on their own runs, features/party: { s, d, dir, speed } —
                //  are followed the same way, so my traffic never drives through a friend from behind)
                if (this.leads) for (const o of this.leads) {
                    if (o.dir !== c.dir || Math.abs(o.d - c.d) > 2.2) continue;
                    const g = (o.s - c.s) * c.dir;
                    if (g > 0 && g < gap) { gap = g; ahead = o; }
                }
                // …and LULU herself, when she's in its lane ahead of it (our direction): a car she just passed used to plough
                // into her the moment she braked or stopped ("Tailgating doesn't pay" — for being rear-ended). Her CAR only
                // (it has a vF): on foot (foot's PROXY) the drivers' own rules apply (foot/index.js: footAttn / the beep)
                // (who counts as ahead, merging, crossing or oncoming: herAhead)
                const her = this.herAhead(c), HER = !!her && her.gap < gap;
                if (HER) { gap = her.gap; ahead = her; }
                let target = c.want;
                if (ahead && gap < 26) {
                    target = Math.min(target, HER ? her.v - 1.5 : ahead.hit ? 0 : ahead.speed - 1.5);
                    // try to pass a slow / wrecked car
                    if (c.laneCooldown <= 0 && gap < 22) {
                        const lanes = c.dir > 0 ? LANES_OURS : LANES_ONCOMING;
                        const other = lanes.find(l => Math.abs(l - c.dTarget) > 1);
                        // (the blinker first, then over — if the lane's still free by then)
                        if (this.laneFree(c.s, other, c.dir, 16)) {
                            if (c.sigTo !== other) { c.sigTo = other; c.sigT = DRIVER.signal; }
                            else if ((c.sigT -= dt) <= 0) { c.dTarget = other; c.laneCooldown = 5; c.sigTo = null; }
                        } else c.sigTo = null;
                    }
                }
                if (c.sigTo != null && (!ahead || gap >= 24)) c.sigTo = null;      // (the way cleared: it stays where it is)
                // (stuck behind HER crawling along: they lean on the horn, like anybody would)
                if (HER && gap < 32 && her.v < DRIVER.slow && c.speed < DRIVER.slow + 3) {
                    c.behindT += dt;
                    if (c.behindT > DRIVER.slowT) { c.behindT = DRIVER.slowT - DRIVER.honkGap * (0.8 + Math.random() * 0.5); events.push({ type: "behindHonk", car: c }); }
                } else c.behindT = Math.max(0, Math.min(c.behindT, DRIVER.slowT) - dt);
                if (ahead && gap < 9) target = 0;
                // (a FAST car — a responding Hatzalah at 33+ m/s — can't stop from 26 m at the brakes' 14 m/s²: it needs ~39 m,
                //  and rear-ended her as she slowed in its lane. No faster than it can still stop behind what's ahead, ≥ 9 m off,
                //  braking a touch softer than its brakes (12 m/s²); at ordinary speeds it only reaches a little past 26 m)
                if (ahead) target = Math.min(target, Math.sqrt(Math.max(0, HER ? her.v : ahead.hit ? 0 : ahead.speed) ** 2 + 24 * Math.max(0, gap - 9)));
                if (HER) target = Math.min(target, this.safeSpeed(gap, her.v));
                c.laneCooldown -= dt;
                // (moving over into HER: she's beside it in that lane, or on her way there — back to where it came from)
                if (this.me && Math.abs(c.dTarget - c.d) > 0.3 && Math.abs(this.me.s - c.s) < 7 && Math.abs(this.me.d - c.d) > 1.8
                    && (Math.abs(this.me.d - c.dTarget) < 2.2 || Math.abs(this.me.d + this.me.vd * SEES_S - c.dTarget) < 1.2)) {
                    const back = (c.dir > 0 ? LANES_OURS : LANES_ONCOMING).find(l => Math.abs(l - c.dTarget) > 1);
                    if (back !== undefined && Math.abs(back - c.d) < 2.2) { c.dTarget = back; c.laneCooldown = 2; }
                }
                c.speed += Math.max(-(HER ? this.brakeFor(c, gap, her.v) : 14) * dt, Math.min(5 * dt, target - c.speed));
                c.speed = Math.max(0, c.speed);
                c.want += (c.base - c.want) * Math.min(1, dt * 0.25); // honk boosts fade
                const ds = c.dTarget - c.d;
                // (over in an S: it starts across gently and straightens out gently — it used to slide sideways at one speed)
                const wantLat = Math.sign(ds) * Math.min(DRIVER.lat, Math.sqrt(2 * DRIVER.latAcc * Math.abs(ds)) * 0.8 + 0.05);
                const la = (wantLat * c.latV < 0 || Math.abs(wantLat) < Math.abs(c.latV) ? 2.6 : 1) * DRIVER.latAcc * dt;      // (straightening out is quicker: no swinging past the lane)
                c.latV += Math.max(-la, Math.min(la, wantLat - c.latV));
                if (Math.abs(ds) < 0.03 || ds * c.latV > 0 && Math.abs(c.latV * dt) >= Math.abs(ds)) { c.d = c.dTarget; c.latV = 0; } else c.d += c.latV * dt;
                c.s += c.speed * c.dir * dt;
                this.place(c, dt);

                // oncoming car sees Lulu in its lane: flash the brights and honk
                // (not when she's driving its way — down the lap on the far carriageway: the cars behind her flashed + honked)
                if (c.dir < 0) {
                    const dist = c.s - playerS;
                    const withIt = typeof player.vF === "number" && (player.vx || 0) * Math.sin(c.h) + (player.vz || 0) * Math.cos(c.h) > 1;
                    const inLane = Math.abs(playerD - c.d) < 2.4 && !withIt;
                    if (inLane && dist > 10 && dist < 90) {
                        c.flash = 1;
                        if (!c.honked && dist < 75) { c.honked = true; events.push({ type: "oncomingHonk", dist }); }
                    } else c.flash = Math.max(0, c.flash - dt * 2);
                    for (const m of c.heads) m.emissiveIntensity = 2 + c.flash * (Math.sin(time * 30) > 0 ? 10 : 2);
                }
            }

            this.dress(c, dt, player);

            // ── collision with Lulu ──
            const res = this.collide(c, player);
            if (res) events.push(res);

            // ── near miss ──
            if (!c.hit && !c.passed && !c.noNearMiss) {
                const dx = c.x - player.pos.x, dz = c.z - player.pos.z;
                const lon = dx * fx + dz * fz;
                const lat = dx * rx + dz * rz;
                if (c.lon !== null && c.lon > 0 && lon <= 0 && Math.abs(lon) < 8) {
                    const clearance = Math.abs(lat) - c.spec.halfW - CAR_HALF_W;
                    if (clearance < 1.15 && clearance > -0.2 && player.speed > 17) {
                        events.push({ type: "nearMiss", oncoming: c.dir < 0, clearance });
                    }
                    c.passed = true;
                }
                c.lon = lon;
            }
        }

        // recycle
        for (let i = this.cars.length - 1; i >= 0; i--) {
            const c = this.cars[i];
            // (a car without a place — a bad sum somewhere: every test below is false for it, so it stayed for good and threw her off the map
            //  from wherever she was. Gone, whoever keeps it)
            if (!Number.isFinite(c.x + c.z + c.s + c.h)) { console.warn("[traffic] a car without a place:", c.kind, c.ai ? "driven" : c.free ? "free" : "lane"); this.release(c); this.cars.splice(i, 1); continue; }
            const rel = (c.s - playerS) * (this.dir === -1 ? -1 : 1);      // (along the way she's going)
            if (!c.keep && (rel < -160 || rel > 900 || (c.hit && c.hitT > 12 && rel < -40))) {
                this.release(c);
                this.cars.splice(i, 1);
            }
        }
        return events;
    }

    /** What a car SHOWS of what its driver does, whoever drives it (the solo road, the shared conveyor, a town's loop, a
     *  cruiser): brake lamps when it slows, a blinker before + while it moves over, both when it's been hit, and the body
     *  rocking on its springs near her. The lamps are flares in atmos/lights.js' one mesh; nothing here costs a draw. */
    dress(c, dt, player) {
        if (!(dt > 0)) return;
        const o = c.obj, dx = o.position.x - player.pos.x, dz = o.position.z - player.pos.z, d2 = dx * dx + dz * dz;
        if (d2 > DRIVER.lampsAt * DRIVER.lampsAt) { c.brk = 0; c.sig = 0; c.hPrev = null; c.vs = c.speed; if (c.lean) { c.lean = null; o.rotation.x = o.rotation.z = 0; } return; }
        const v = c.hit ? 0 : c.speed || 0, was = c.vs;
        c.vs += (v - c.vs) * Math.min(1, dt * 7);
        const acc = (c.vs - was) / dt;
        c.moved = v > 1.5 ? 8 : Math.max(0, c.moved - dt);          // (parked long ago = dark; stopped at a light just now = lit)
        const braking = !c.hit && (acc < -DRIVER.brakeAt || (v < 0.5 && c.moved > 0));
        c.brk = braking ? Math.min(1, c.brk + dt * 10) : Math.max(0, c.brk - dt * 5);
        const to = c.sigTo != null ? c.sigTo - c.d : c.dTarget - c.d;
        c.sig = c.hit ? 2 : !c.free && Math.abs(to) > 0.9 && v > 1 ? Math.sign(to) * (c.dir || 1) : Math.abs(to) > 0.25 && !c.free ? c.sig : 0;
        // the springs (near her only)
        if (d2 > DRIVER.near * DRIVER.near || !o.visible) { if (c.lean) { c.lean = null; o.rotation.x = o.rotation.z = 0; } c.hPrev = null; return; }
        const h = c.h, dh = c.hPrev == null || c.hit ? 0 : Math.atan2(Math.sin(h - c.hPrev), Math.cos(h - c.hPrev)) / dt;
        c.hPrev = h;
        const L = c.lean || (c.lean = { p: 0, r: 0, vp: 0, vr: 0, dh: 0 });
        L.dh += (dh - L.dh) * Math.min(1, dt * 8);
        const tp = Math.max(-0.03, Math.min(0.045, -acc * DRIVER.pitch)), tr = Math.max(-0.05, Math.min(0.05, v * L.dh * DRIVER.roll));
        for (let left = Math.min(dt, 0.1); left > 1e-5; left -= 1 / 60) {
            const s = Math.min(left, 1 / 60);
            L.vp += ((tp - L.p) * DRIVER.k - L.vp * DRIVER.c) * s; L.p += L.vp * s;
            L.vr += ((tr - L.r) * DRIVER.k - L.vr * DRIVER.c) * s; L.r += L.vr * s;
        }
        if (o.rotation.order !== "YXZ") o.rotation.order = "YXZ";
        o.rotation.x = L.p; o.rotation.z = L.r;
    }

    collide(c, player) {
        const ph = player.h;
        const pfx = Math.sin(ph), pfz = Math.cos(ph);
        const cfx = Math.sin(c.h), cfz = Math.cos(c.h);
        // quick reject
        const dx0 = c.x - player.pos.x, dz0 = c.z - player.pos.z;
        if (dx0 * dx0 + dz0 * dz0 > (player.circles ? 225 : 100)) return null;
        const cvx = c.hit ? c.vx : cfx * c.speed;
        const cvz = c.hit ? c.vz : cfz * c.speed;
        let best = null;
        // (her body: her car's two circles — or a longer ride's own, features/rides: a bus no longer passes through traffic
        //  with its back half)
        const pc = player.circles || CAR_CIRCLES, pr = player.radius || CAR_RADIUS;
        for (const po of pc) {
            const px = player.pos.x + pfx * po, pz = player.pos.z + pfz * po;
            for (const co of c.spec.circles) {
                const qx = c.x + cfx * co, qz = c.z + cfz * co;
                const dx = px - qx, dz = pz - qz;
                const rr = pr + c.spec.r;
                const d2 = dx * dx + dz * dz;
                if (d2 < rr * rr && d2 > 1e-6) {
                    const d = Math.sqrt(d2);
                    if (!best || rr - d > best.pen) best = { nx: dx / d, nz: dz / d, pen: rr - d, po };
                }
            }
        }
        if (!best) return null;
        const { nx, nz, pen } = best;
        const vrx = player.vx - cvx, vrz = player.vz - cvz;
        const vn = vrx * nx + vrz * nz;
        const mP = player.mass || 1, mC = c.spec.mass;   // a heavy ride (features/rides) shoves harder
        // separate
        const share = mC / (mP + mC);
        player.pos.x += nx * pen * share; player.pos.z += nz * pen * share;
        if (vn >= 0) return null;
        // (asked BEFORE the bump throws her back: afterwards she was always the slower one, and a parked bus she had rammed was at fault)
        // who was moving into whom (along the contact line, n points from them to her): a car that drove into a slower Lulu
        // (a rear-end, a cruiser ramming her) is THEIR fault — law + the crash lines read it
        const herIn = -(player.vx * nx + player.vz * nz), theirIn = cvx * nx + cvz * nz;
        // (an oncoming car hit on ITS side of the road: she's the one in the wrong lane, however slow she was)
        //  (…heading against it: driving down the far carriageway WITH its traffic is her side too)
        //  (which way she FACES, once she's nearly stopped: spun across the line and rolling back a little, she was "with" its traffic and it was their fault)
        const hers = Math.hypot(player.vx, player.vz) > 6 ? player.vx * cfx + player.vz * cfz : Math.sin(ph) * cfx + Math.cos(ph) * cfz;
        const wrongSide = c.dir < 0 && Number.isFinite(player.d) && player.d * c.d > 0 && hers < 0;
        // (…and the other way round: one that has wandered over into HER lane, head-on, is at fault at any speed)
        const theyCrossed = hers < 0 && !c.hit && Number.isFinite(player.d) && c.d * c.dir < -0.3 && player.d * c.dir < 0;
        const fault = theyCrossed || theirIn > herIn + 1 && !wrongSide ? "them" : "lulu";
        const j = -(1.3) * vn / (1 / mP + 1 / mC);
        player.applyImpulse(nx * j / mP, nz * j / mP, (best.po > 0 ? 1 : -1) * (nx * -Math.cos(ph) + nz * Math.sin(ph)) * j * 0.05);
        const impact = -vn;
        if (!c.immune && (impact > 3.5 && c.kind !== "truck" || impact > 9)) {
            if (!c.hit) {
                c.hit = true; c.hitT = 0;
                c.vx = cvx; c.vz = cvz;
                for (const w of c.heads) w.emissiveIntensity = 2;
            }
            c.vx -= nx * j / mC; c.vz -= nz * j / mC;
            c.spinV += (Math.random() < 0.5 ? -1 : 1) * Math.min(6, impact * 0.25);
        } else if (!c.hit) {
            c.speed = Math.max(0, c.speed - impact);
        }
        return { type: "crash", impact, kind: c.kind, oncoming: c.dir < 0, fault, car: c, x: (player.pos.x + c.x) / 2, z: (player.pos.z + c.z) / 2 };
    }
}
