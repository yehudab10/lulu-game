// features/wallst/hooks.js — what the other Gelt Street sessions plug in (ARCHITECTURE › Gelt Street):
//   addDesk(room, { id, label, x?, z?, spot?, r?, who?, enabled?(), action(rt) })  a ✋ in a room (ci/stocks' broker at the
//        brokerage's desk spot, ci/finance's work on the fund's floor, a tip-off at the regulator's counter)
//   addRoomHook(room, fn(rt))  more business when the room is built (a person, a prop, an every()) — after our own build
//   gate(room, fn(rt) → { ok, line } | null)  who gets past a door inside (the fund's receptionist asks it first)
//   addStand(fn(spot) → THREE.Object3D | { obj, cols: [[x, z, r]] } | null)  something more on the kerb (street.js stands it
//        on a free kerb spot; `cols` are town-local circles added to the street's colliders)
// `room` is a key of ROOMS (exchange · broker · fund · fundFloor · regulator · bank).
export const DESKS = {}, ROOM_HOOKS = {}, GATES = {}, STANDS = [];
/** The named spots in each room (room-local metres, the door at z = −D/2): filled by each room file at import. */
export const SPOTS = {};
export function addDesk(room, def) {
    if (!def || !def.id || typeof def.action !== "function") return false;
    const L = (DESKS[room] = DESKS[room] || []);
    const i = L.findIndex(d => d.id === def.id);
    if (i >= 0) L[i] = def; else L.push(def);
    return true;
}
export function addRoomHook(room, fn) { if (typeof fn === "function") (ROOM_HOOKS[room] = ROOM_HOOKS[room] || []).push(fn); }
export function gate(room, fn) { if (typeof fn === "function") (GATES[room] = GATES[room] || []).push(fn); }
export function addStand(fn) { if (typeof fn === "function") STANDS.push(fn); }
/** Ask a room's gates (the first answer wins) → { ok, line } | null. */
export function askGate(room, rt) {
    for (const f of GATES[room] || []) { try { const r = f(rt); if (r) return r; } catch (e) { console.error("[wallst] gate", e); } }
    return null;
}
/** At the end of a room's build: its desks become ✋ spots, its hooks run. */
export function runHooks(room, rt) {
    for (const d of DESKS[room] || []) {
        const at = d.spot ? (SPOTS[room] || {})[d.spot] : null;
        const x = d.x != null ? d.x : at ? at.x : 0, z = d.z != null ? d.z : at ? at.z + (at.hz || 0) : 0;
        try { rt.hot({ id: d.id, x, z, r: d.r || 1.3, who: d.who, label: d.label, enabled: d.enabled, action: r2 => d.action(r2) }); } catch (e) { console.error("[wallst] desk", e); }
    }
    for (const f of ROOM_HOOKS[room] || []) { try { f(rt); } catch (e) { console.error("[wallst] room hook", e); } }
}
