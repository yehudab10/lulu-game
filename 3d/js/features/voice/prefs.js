// features/voice/prefs.js — what she chose, on THIS device only (never in the save, never sent): voice off altogether, "I've joined before", which
// microphone, how loud everybody is, and per friend: silenced / how loud.
const KEY = "lulu3dVoice", MAX = 60;
export const prefs = { off: false, joined: false, talked: false, micId: "", vol: 0.8, who: {} };
try {
    const j = JSON.parse(localStorage.getItem(KEY) || "{}");
    prefs.off = j.off === true; prefs.joined = j.joined === true; prefs.talked = j.talked === true;
    if (typeof j.micId === "string") prefs.micId = j.micId.slice(0, 200);
    if (Number.isFinite(j.vol)) prefs.vol = Math.max(0.2, Math.min(1.4, j.vol));
    for (const [k, v] of Object.entries(j.who || {}).slice(-MAX)) if (v && typeof v === "object") prefs.who[k] = { mute: v.mute === true, vol: Number.isFinite(v.vol) ? Math.max(0.2, Math.min(2, v.vol)) : 1 };
} catch (e) { /* nothing kept: as new */ }
export function keep() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* private mode: for this visit */ } }
const NOBODY = Object.freeze({ mute: false, vol: 1 });
/** id = her friends-id when she has one (it stays), else her id of this visit. */
export const person = id => (Object.hasOwn(prefs.who, id) ? prefs.who[id] : NOBODY);
export function setPerson(id, o) {
    const v = { ...person(id), ...o };
    delete prefs.who[id];
    if (v.mute || v.vol !== 1) prefs.who[id] = v;
    const ks = Object.keys(prefs.who); if (ks.length > MAX) delete prefs.who[ks[0]];
    keep();
}
