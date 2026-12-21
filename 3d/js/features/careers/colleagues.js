// features/careers/colleagues.js — 👮🩺 THE PEOPLE SHE WORKS WITH, AT WORK (ci/careers-world; the owner 2026-12-20: "more
// immersive around the game"). The precinct and the hospital each get ONE colleague who does something BY THE HOUR
// (the game's own clock, core/daytime › hourNow — the same hour on a friend's screen in the same room: golden rule 11
// (a), 0 messages): Officer Knish (the lines' Knish — coffee at the machine in the morning, typing one-fingered at the
// detectives' desk, the WANTED board in the afternoon, talking to The Schmear through the bars, rounds by the door in
// the evening, asleep on his report at night) and Nurse Faigy (rounds across the waiting room, the vending machine,
// the reception desk, the TV at night). They walk between their spots, act with gestures (core/people GESTURES), hold
// their mug / clipboard, and ✋ talk: a line for the hour — another for a colleague (she holds the role), with her rank.
// Nothing here pays or saves; with this file missing the rooms are as they were.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { current } from "../interiors/engine.js";
import { hourNow } from "../../core/daytime.js";
import { live, has, rank } from "./engine.js";

const MATS = new Map();
const mat = hex => { let m = MATS.get(hex); if (!m) { m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.6 }); MATS.set(hex, m); } return m; };
/** A mug (white, a red stripe) / a clipboard (brown board, a white page, a clip). Small, code-built, held in the hand. */
const PROPS = {
    mug() {
        const g = new THREE.Group();
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 10), mat("#F5F5F5")); c.position.y = 0.0; g.add(c);
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.022, 10), mat("#1F2A6B")); s.position.y = 0.02; g.add(s);
        const h = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 5, 8, Math.PI), mat("#F5F5F5")); h.position.set(0.05, 0, 0); h.rotation.z = -Math.PI / 2; g.add(h);
        return g;
    },
    clipboard() {
        const g = new THREE.Group();
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.012), mat("#8D6E4B")); g.add(b);
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.22, 0.004), mat("#FFFFFF")); p.position.set(0, -0.015, 0.008); g.add(p);
        const k = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.02), mat("#B0BEC5")); k.position.set(0, 0.13, 0.01); g.add(k);
        return g;
    },
};

/** Each room's colleague: where things are (room metres, from the room's own spots + police-set's detectives' pod) and
 *  the day: [from hour, what] — `at` a spot (+ `face` a point, `acts` gestures cycled, `sit`, `type`, `nap`) or `walk`
 *  between spots; `prop` in his hand. Lines: `L[what]` to anyone, `mine[what]` to a colleague ({t} = her title). */
export const CREW = {
    police: {
        id: "knish", name: "Officer Knish", model: "copPerson", role: "cop",
        spots: {
            coffee: { x: -1.15, z: -3.0, face: [-1.7, -3.9] },
            desk: { x: 2.1, z: 0.12, ry: 0, sit: true },
            board: { x: 5.95, z: -0.3, face: [6.9, -0.3] },
            cell: { x: 4.3, z: -0.55, face: [4.4, -3.6] },
            door: { x: 5.3, z: 1.6 }, hall: { x: -0.6, z: 1.6 },
        },
        day: [
            [6, { what: "coffee", at: "coffee", acts: ["drink", "yawn", "drink", "gab"], prop: "mug" }],
            [10, { what: "desk", at: "desk", type: true }],
            [13, { what: "cell", at: "cell", acts: ["gab", "shrug", "point", "facepalm"] }],
            [15, { what: "board", at: "board", acts: ["point", "look", "write", "sigh"] }],
            [18, { what: "rounds", walk: ["door", "hall"], acts: ["look", "drink"], prop: "mug" }],
            [22, { what: "nap", at: "desk", nap: true }],
        ],
        L: {
            coffee: "Coffee? It's terrible. I'm on my fourth.",
            desk: "Don't mind me. Report. One finger at a time.",
            cell: "Schmear, for the last time: there's no WiFi in there.",
            board: "See this guy? Bigfoot. I'm close. I can feel it.",
            rounds: "Evening rounds. Door, hallway, door. Very dangerous hallway.",
            nap: "Huh? I'm awake. I was resting my eyes on the case.",
        },
        mine: {
            coffee: "Morning, {t}! I saved you the good mug. It's chipped, but it's good.",
            desk: "{t}! How do you spell \"suspicious\"? Two s's? Four?",
            cell: "{t}, tell him. There's no WiFi. He won't believe me.",
            board: "{t}, look. Bigfoot again. Same hat. I think it's personal.",
            rounds: "Going out, {t}? Bring me back a coffee. A real one.",
            nap: "{t}! I wasn't sleeping. I was… undercover. In my report.",
        },
    },
    hospital: {
        id: "faigy", name: "Nurse Faigy", model: "npcWoman", role: "nurse",
        colors: { Top: "#7E57C2", Bottom: "#5E35B1", Hair: "#4E342E", Shoes: "#ECEFF1" },
        spots: {
            west: { x: -4.4, z: -0.5 }, east: { x: 3.6, z: -0.5 },
            vending: { x: 6.0, z: -2.6, face: [6.6, -3.6] },
            desk: { x: 1.35, z: -2.75, face: [0.2, -3.7] },
            tv: { x: -5.0, z: -2.2, face: [-5.6, -3.9] },
        },
        day: [
            [6, { what: "rounds", walk: ["west", "east"], acts: ["write", "look"], prop: "clipboard" }],
            [11, { what: "vending", at: "vending", acts: ["take", "eat", "sigh", "look"] }],
            [15, { what: "desk", at: "desk", acts: ["write", "gab", "nod", "write"], prop: "clipboard" }],
            [19, { what: "rounds", walk: ["west", "east"], acts: ["write", "look"], prop: "clipboard" }],
            [22, { what: "tv", at: "tv", acts: ["laugh", "yawn", "look", "clap"] }],
        ],
        L: {
            rounds: "Rounds! Everybody's fine. Everybody's ALWAYS fine. Then they're not.",
            vending: "Lunch. From the machine. B4. It's always B4.",
            desk: "Charts, charts, charts. Who wrote this? It's a drawing of a duck.",
            tv: "Shh. The cooking show. She's about to burn it. I can tell.",
        },
        mine: {
            rounds: "{t}! Bed four wants pudding. Bed four ALWAYS wants pudding.",
            vending: "{t}, want half a pretzel? It's the good half.",
            desk: "{t}, sign here. And here. And here. Thank you, love.",
            tv: "{t}! Sit, sit. Five minutes. Nobody's fainted yet.",
        },
    },
};

/** The game's hour now (0–23; no day clock → the real hour). Tests pin it with CO.hour. */
export const CO = { hour: null, rec: null, cur: null, i: 0, t: 0, leg: 0, prop: null, propKey: "", stats: { built: 0, acts: 0, talks: 0 } };
const hour = () => { if (CO.hour != null) return CO.hour; const g = hourNow(); return g != null ? Math.floor(g) : new Date().getHours(); };
/** What the colleague of `room` does at hour h. */
export function slot(room, h = hour()) {
    const c = CREW[room];
    if (!c) return null;
    let cur = c.day[c.day.length - 1][1];          // (before the first slot: still the last one — the night)
    for (const [from, s] of c.day) if (h >= from) cur = s;
    return cur;
}
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
/** Her title in the colleague's mouth ("Officer", "Sergeant", "Nurse"…) — only while she holds that role. */
function titleFor(c) {
    if (!has(c.role)) return "";
    const R = ctx.careers && ctx.careers.debug && ctx.careers.debug.ROLES, r = R && R[c.role], n = rank(c.role);
    return (r && r.ranks[n - 1] && r.ranks[n - 1].name) || "partner";
}
export function lineFor(room, h = hour()) {
    const c = CREW[room], s = slot(room, h);
    if (!c || !s) return "";
    const t = titleFor(c);
    return t && c.mine[s.what] ? c.mine[s.what].replace(/\{t\}/g, t) : c.L[s.what];
}

function hold(rt, rec, key) {
    if (CO.propKey === key) return;
    if (CO.prop) { CO.prop.removeFromParent(); CO.prop = null; }
    CO.propKey = key || "";
    if (key && PROPS[key]) { try { CO.prop = rt.hold(rec.p, PROPS[key](), key === "clipboard" ? { y: -0.42, z: 0.1, rx: -1.1 } : { y: -0.46, z: 0.06 }); } catch (e) { CO.prop = null; } }
}
/** Put him in the slot's place (a new slot, or the room just built): at its spot, sitting or standing. */
function place(rt, rec, c, s) {
    CO.cur = s; CO.i = 0; CO.t = 1 + Math.random() * 1.5; CO.leg = 0;
    const sp = c.spots[s.at || s.walk[0]], o = rec.p.obj;
    o.position.set(sp.x, 0, sp.z);
    o.rotation.y = sp.face ? faceTo(sp.x, sp.z, sp.face[0], sp.face[1]) : sp.ry || 0;
    rec.pose = sp.sit ? { sit: true } : {};
    hold(rt, rec, s.prop);
}
function tick(rt, rec, c, p, dt, t) {
    if (rec._talk && ctx.dialogOpen) return;
    rec._talk = false;
    const s = slot(c.room);
    if (s !== CO.cur) place(rt, rec, c, s);
    const o = p.obj;
    // walking a beat between two spots, a pause (+ a gesture) at each end
    if (s.walk) {
        const sp = c.spots[s.walk[CO.leg % s.walk.length]], dx = sp.x - o.position.x, dz = sp.z - o.position.z, m = Math.hypot(dx, dz);
        if (m > 0.08 && CO.t <= 0) {
            const st = Math.min(m, 1.1 * dt);
            o.position.x += dx / m * st; o.position.z += dz / m * st;
            p.face(o.position.x + dx, o.position.z + dz, dt, 7);
            rec.pose = { walk: 1.1 };
        } else if (m <= 0.08 && CO.t <= 0) {
            rec.pose = {};
            CO.t = 2.2 + (CO.i % 2);
            if (s.acts && s.acts.length) { p.act(s.acts[CO.i++ % s.acts.length]); CO.stats.acts++; }
            CO.leg++;
        } else { CO.t -= dt; rec.pose = {}; }
    } else if (s.type || s.nap) {
        // at the desk: two fingers on the keys (fast, then a pause to read it back) / asleep on the report
        const a = p.limbs.Arm_R, b = p.limbs.Arm_L;
        if (s.type) {
            const k = (t % 5) < 3.4 ? 1 : 0;
            if (a) a.rotateX(-1.05 - k * Math.max(0, Math.sin(t * 13)) * 0.12);
            if (b) b.rotateX(-1.0 - k * Math.max(0, Math.sin(t * 13 + 1.7)) * 0.12);
        } else {
            // (arms folded on the desk, his head dropped onto them, breathing slow)
            if (a) a.rotateX(-1.15); if (b) b.rotateX(-1.15);
            if (p.limbs.Body) p.limbs.Body.rotateX(0.1 + Math.sin(t * 1.2) * 0.02);
            if (p.limbs.Head) p.limbs.Head.rotateX(0.5);
            if ((CO.t -= dt) <= 0) { CO.t = 7 + Math.random() * 3; p.act("yawn"); CO.stats.acts++; }
        }
    } else if ((CO.t -= dt) <= 0) {
        CO.t = 2.6 + (CO.i % 3) * 0.8;
        if (s.acts && s.acts.length) { p.act(s.acts[CO.i++ % s.acts.length]); CO.stats.acts++; }
    }
    // the ✋ follows him
    if (CO.hot) { CO.hot.x = o.position.x; CO.hot.z = o.position.z; }
}

on("interior:enter", e => {
    if (!e || !live() || dina()) return;
    const c = CREW[e.id], rt = current();
    if (!c || !rt || !rt.person || rt.byId[c.id]) return;
    c.room = e.id;
    CO.cur = null; CO.propKey = ""; CO.prop = null;
    let rec = null;
    try {
        rec = rt.person(c.id, c.model, { x: 0, z: 0, ry: 0 }, { name: c.name, colors: c.colors || null, collide: false, faceLulu: false,
            post: (p, dt, t) => { try { tick(rt, rec, c, p, dt, t); } catch (er) { console.error("[careers] colleague", er); } } });
    } catch (er) { console.error("[careers] colleague", er); return; }
    CO.rec = rec;
    CO.stats.built++;
    place(rt, rec, c, slot(e.id));
    CO.hot = rt.hot({ id: c.id, x: rec.p.obj.position.x, z: rec.p.obj.position.z, r: 1.3, who: c.id,
        label: () => `💬 ${c.name}`,
        action: r => { rec._talk = true; CO.stats.talks++; if (!rec.pose.sit) rec.p.face(r.lulu ? r.lulu.obj.position.x : 0, r.lulu ? r.lulu.obj.position.z : 0, 1, 99);
            return r.say(c.name, lineFor(e.id), { person: rec }); } });
});

export const colleaguesDebug = { CO, CREW, slot, lineFor };
