// features/highlife/apron.js — 📋 LANDING 4 (D): THE LEASING COMPANY'S MAN on the apron. Three statements behind, N-LULU
// isn't taken by a letter any more: Mr. Klotz of Shlep Leasing waits at the private gate with a clipboard and a tug, for
// `LEASE.wait` played days. Pay Mr. Zeitlin what's owed before then and he folds the clipboard and goes; walk up to the
// gate and he says it to her face — the tug pulls N-LULU off the stand while she watches; stay away and it happens anyway
// (the letter, as before). power's jetstand asks `ctx.highlife.apron()` first when she ✋ the gate (an additive hook).
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { spawnPerson } from "../../core/people.js";
import { models } from "../../models.js";
import { say } from "../../core/dialog.js";
import { JS, where } from "../power/jetstand.js";
import { LEASE, LINES as L } from "./data.js";
import { S, live, letter, note, jetOwned } from "./index.js";

export const AP = { person: null, tug: null, t: 0, towing: 0, log: [] };
export const pending = () => S.repoDue != null && jetOwned();
/** The bills fell three statements behind: the man is sent (not the tug yet). */
export function send() {
    if (S.repoDue != null) return false;
    S.repoDue = S.played; saveSoon();
    letter(LEASE.name, "Shlep Leasing: three weeks unpaid on N-LULU. I'll be at the private gate at JFK. With a tug. Mr. Zeitlin knows the number.", LEASE.emoji, LEASE.color);
    note("leaseSent", {}); emit("highlife:lease", { phase: "sent" });
    return true;
}
/** Paid in time: he goes home. */
export function call() { if (S.repoDue == null) return false; S.repoDue = null; saveSoon(); drop(); note("leaseOff", {}); emit("highlife:lease", { phase: "paid" }); return true; }
function take(how) {
    S.repoDue = null; saveSoon();
    try { ctx.power.jet.repossess(how === "face" ? "" : L.repo); } catch (e) { console.warn("[highlife] repo", e); }
    S.walked = false; S.owing = 0; S.behind = 0; saveSoon();
    note("repo", { how }); emit("highlife:repo", { how });
}
/** A played day: waited long enough → the tug comes without her. */
export function day() { if (S.repoDue != null && !jetOwned()) S.repoDue = null; if (pending() && S.played - S.repoDue >= LEASE.wait) take("letter"); }
/** power's private gate asks first: → true when the man took over the gate */
export async function gate() {
    if (!live() || !pending()) return false;
    const P = { emoji: LEASE.emoji, color: LEASE.color };
    await say(LEASE.name, "\"Mr. Klotz, Shlep Leasing. Three weeks. I brought a tug. The tug didn't want to come either.\"", P);
    await say(LEASE.name, "\"Sign here — it says you watched. Thank you. Lovely plane. Lovely. Goodbye, plane.\"", P);
    if (JS.g) { if (!AP.tug) stage(); AP.towing = 6; AP.after = true; } else take("face");      // (the tow first; the lease ends when N-LULU has rolled off)
    return true;
}
function drop() { for (const k of ["person", "tug"]) { const o = AP[k]; if (o) { const m = o.obj || o; if (m.parent) m.parent.remove(m); } AP[k] = null; } }
function stage() {
    const w = where();
    if (!w || !JS.g) return;
    if (!AP.person && models.npcMan) {
        AP.person = spawnPerson("npcMan", { colors: { Top: "#455A64", Bottom: "#263238", Hair: "#9E9E9E" } });
        AP.person.obj.name = "HLKlotz";
        AP.person.obj.position.set(w.gate.x + Math.cos(w.th) * 1.6, 0, w.gate.z - Math.sin(w.th) * 1.6);
        AP.person.obj.rotation.y = w.th + Math.PI;
        ctx.scene.add(AP.person.obj);
    }
    if (!AP.tug) {
        const g = new THREE.Group(); g.name = "HLTug";
        const m = new THREE.MeshStandardMaterial({ color: "#F9A825", roughness: 0.7 }), k = new THREE.MeshStandardMaterial({ color: "#263238", roughness: 0.8 });
        const b = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 2.6), m); b.position.y = 0.55; g.add(b);
        const c = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 0.9), k); c.position.set(0, 1.25, -0.6); g.add(c);
        const off = { x: w.s * 3.2, z: 9.0 };            // in front of the nose (jet-local)
        g.position.set(w.c.x + off.x * Math.cos(w.th) + off.z * Math.sin(w.th), 0, w.c.z - off.x * Math.sin(w.th) + off.z * Math.cos(w.th));
        g.rotation.y = w.th;
        ctx.scene.add(g); AP.tug = g;
    }
}
// staged only while the stand stands (power builds it near the airport) — checked once a second, nothing per frame
let last = 0;
if (typeof setInterval === "function") setInterval(() => {
    try {
        if (AP.towing > 0 && JS.g && AP.tug) {               // (the tow: N-LULU and the tug roll off the stand together, ~6 s)
            const dt = Math.min(1, (performance.now() - last) / 1000) || 0.25; last = performance.now();
            AP.towing -= dt;
            const fx = Math.sin(JS.g.rotation.y), fz = Math.cos(JS.g.rotation.y);
            for (const o of [JS.g, AP.tug]) { o.position.x += fx * 3 * dt; o.position.z += fz * 3 * dt; }
            if (AP.towing <= 0) { drop(); if (AP.after) { AP.after = false; take("face"); } }
            return;
        }
        last = performance.now();
        if (live() && pending() && JS.g) stage(); else if (!AP.towing && (AP.person || AP.tug) && !(pending() && JS.g)) drop();
    } catch (e) { /* */ }
}, 250);
on("run:start", () => { AP.towing = 0; drop(); if (AP.after) { AP.after = false; take("face"); } });
export const api = { AP, pending, send, call, gate, day };
