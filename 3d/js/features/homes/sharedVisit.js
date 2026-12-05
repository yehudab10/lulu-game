// Only friends already matched by together/rooms (town, door, instance).
// Repeated snapshots survive missed packets and late arrivals. Local detection,
// dialogue, quest progress and payments stay personal.
const poseKeys = ["sit", "talk", "cheer", "dance", "point"];
const q = x => Math.round(x * 50);
function actor(r) {
    const o = r.p.obj, p = r.rec.pose || {};
    const rank = r.stun > 0 ? 3 : r.state === "routine" ? 0 : r.state === "suspicious" ? 1 : 2;
    return [rank, q(o.position.x), q(o.position.z), q(o.rotation.y), q(o.position.y),
        poseKeys.reduce((m,k,i) => p[k] ? m | (1 << i) : m, 0), q(p.walk || 0), q(o.rotation.z)];
}

export function shareVisit(rt, party, here, mates, dt) {
    const V = rt.data.V;
    if (!V?.scene?.def) return;
    if (party?.active) {
        V.sharedScene ||= [V.home.key, V.scene.def.id, Math.round((V.scene.w?.hour ?? 12)*10),
            V.home.cast.reduce((m,k,i) => (V.hm.cast || V.home.cast).includes(k) ? m | (1 << i) : m, 0)];
        party.setX("hs", V.sharedScene);
    }
    const me = party?.uid;
    const signature = V.scene.def.id + "/" + V.res.map(r => r.id).join(",");
    const peers = [];
    for (const uid of here) {
        const p = party.peer(uid), snap = p?.x?.hv;
        if (party.fresh(p, 3500) && Array.isArray(snap) && snap[0] === signature && Array.isArray(snap[1]) && Array.isArray(snap[3]))
            peers.push({ uid, snap, person: mates.get(uid)?.person });
    }
    // One driver per resident. An active reaction outranks an idle routine.
    // Equal priorities use the same stable tie-break on every device.
    const poses = [];
    V.res.forEach((r, i) => {
        const own = actor(r);
        let best = own, owner = me;
        for (const {uid, snap} of peers) {
            const a = snap[1][i];
            if (!Array.isArray(a) || a.length !== 8 || !a.every(n => Number.isInteger(n) && Math.abs(n) <= 10000)) continue;
            if (a[0] > best[0] || (a[0] === best[0] && String(uid) < String(owner))) { best = a; owner = uid; }
        }
        const following = best !== own;
        if (following) {
            const o = r.p.obj, ease = r.following ? 1 - Math.exp(-16 * dt) : 1;
            o.position.x += (best[1]/50 - o.position.x) * ease;
            o.position.z += (best[2]/50 - o.position.z) * ease;
            o.position.y = best[4]/50;
            const dy = best[3]/50 - o.rotation.y;
            o.rotation.y += Math.atan2(Math.sin(dy), Math.cos(dy)) * ease;
            o.rotation.z = best[7]/50;
            r.rec.pose = {walk: best[6]/50};
            poseKeys.forEach((k,j) => { if (best[5] & (1 << j)) r.rec.pose[k] = true; });
        }
        r.following = following;
        r.fRank = following ? best[0] : 0;          // (house.js: the driver's alert — "who has seen her" — on every screen)
        poses.push(own);
    });
    const used = [];
    for (const [id, item] of Object.entries(V.items)) {
        let holder = null;
        for (const p of peers) {
            if (p.snap[3].includes(id)) item.used = true;
            if (p.person && p.snap[2] === id && (!holder || String(p.uid) < String(holder.uid))) holder = p;
        }
        if (V.held === id) {
            if (!item.used && (!holder || String(me) < String(holder.uid))) continue;
            rt.luluHold(null); V.held = null; V.heldUses = 0;
        }
        if (item.used) {
            used.push(id); item.taken = true; item.obj.removeFromParent(); item.carrier = null;
        } else if (holder) {
            item.taken = true;
            if (item.carrier !== holder.person) {
                item.carrier = holder.person;
                item.obj.rotation.set(0,0,0);
                rt.hold(holder.person, item.obj, {y:-.45,z:.05});
            }
        } else if (item.carrier) {
            item.carrier = null; item.taken = false;
            item.obj.position.copy(item.home); item.obj.rotation.copy(item.rot); rt.add(item.obj);
        }
    }
    if (party?.active) party.setX("hv", [signature, poses, V.held, used]);
}
