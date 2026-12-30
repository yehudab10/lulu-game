// features/realestate/registry.js — WHO OWNS WHICH HOUSE: one small interface, so a server-backed registry (the whole
// online world sharing one market — needs the owner's OK, golden rule 3) can replace the local one later without
// touching the rest of the feature.
//
//   claim(id, info) → { ok, why }      she buys it (why: "taken" | "cap" | "bad")
//   release(id, why)                   she sells it / the bank forecloses
//   ownerOf(id) → { me, name, info } | null
//   listFor(town) → [{ id, …info }]    HER houses in that town (null town = everywhere)
//   mine(id) → bool · count() → n
//   onChange(fn) → remover             fn({ id, from, to, why }) — any change, hers or someone else's
//   addSource(src) → remover           another owner list (a 🎉 party's friends today; a server later):
//                                      src = { ownerOf(id) → { name, … } | null, list?() → [{ id, name }] }
//
// The local registry is HER save (store("realestate").owned): ids are position-based house keys (market.js houseId).
import { store, saveSoon } from "../../core/save.js";
import { isApt, parse as aptOf, TOWN as APT_TOWN } from "../apartments/data.js";

const S = store("realestate", { owned: {}, sold: [], spent: 0, earned: 0, bought: 0, bills: {}, mortgage: {}, rent: {}, days: {}, met: {}, decor: {}, log: [], stuff: { got: [], at: {}, in: {}, home: "" } });          // (stuff: what stands in her apartment, features/apartments/stuff.js)
// (a hand-edited / old save: keep it sane)
{ const X = S.stuff && typeof S.stuff === "object" ? S.stuff : (S.stuff = {}); if (!Array.isArray(X.got)) X.got = []; for (const k of ["at", "in"]) if (!X[k] || typeof X[k] !== "object") X[k] = {}; if (typeof X.home !== "string") X.home = ""; }
for (const k of ["owned", "bills", "mortgage", "rent", "days", "met", "decor"]) if (!S[k] || typeof S[k] !== "object" || Array.isArray(S[k])) S[k] = {};
for (const k of ["sold", "log"]) if (!Array.isArray(S[k])) S[k] = [];
for (const [id, h] of Object.entries(S.owned)) if (!h || typeof h !== "object" || typeof h.town !== "string") delete S.owned[id];

// AN APARTMENT IN THE SAVE (features/apartments) says its town as "midwood 280": a page from before the apartment house looked every home of hers up among the
// town's front doors, didn't find it there, and "bought it back" (the coins, the furniture, the relay's row, all gone). It asks by town, so it never finds
// this one. In here the town is the town: only what is written down says the other thing.
const ALIAS = APT_TOWN + " 280";
/** Home `h` (id) as this page holds it: an apartment is written with the alias. (One that came home on such a page is "a house in Midwood" there: here it's told what it is.) */
export function keep(id, h) { if (!h || !isApt(id)) return h; h.town = APT_TOWN; if (h.restored && /^a house in /.test(h.address || "")) { const a = aptOf(id); Object.assign(h, { address: a.address, kind: "apartment", model: "apartment", rooms: a.front ? 3 : 2, label: a.front ? "three-room apartment" : "two-room apartment" }); } if (!h.toJSON) Object.defineProperty(h, "toJSON", { enumerable: false, configurable: true, value() { return Object.assign({}, this, { town: ALIAS }); } }); return h; }
for (const [id, h] of Object.entries(S.owned)) keep(id, h);
const listeners = new Set(), sources = new Set();
function fire(ev) { for (const fn of [...listeners]) { try { fn(ev); } catch (e) { console.error("[realestate] registry listener", e); } } }

export const registry = {
    /** She buys it: her name on it, in her save. */
    claim(id, info = {}) {
        if (!id || typeof id !== "string") return { ok: false, why: "bad" };
        if (S.owned[id]) return { ok: false, why: "mine" };
        const other = this.ownerOf(id);
        if (other && !other.me) return { ok: false, why: "taken", by: other.name };
        S.owned[id] = keep(id, Object.assign({ since: Date.now() }, info));
        saveSoon();
        fire({ id, from: null, to: "me", why: info.via || "bought" });
        return { ok: true };
    },
    /** It's no longer hers (sold / foreclosed). → the record that was removed | null */
    release(id, why = "sold") {
        const rec = S.owned[id];
        if (!rec) return null;
        delete S.owned[id];
        saveSoon();
        fire({ id, from: "me", to: null, why });
        return rec;
    },
    ownerOf(id) {
        if (S.owned[id]) return { me: true, name: "Lulu", info: S.owned[id] };
        for (const src of sources) { try { const o = src.ownerOf(id); if (o) return Object.assign({ me: false }, o); } catch (e) { /* a source that broke */ } }
        return null;
    },
    mine: id => !!S.owned[id],
    get: id => S.owned[id] || null,
    count: () => Object.keys(S.owned).length,
    listFor(town = null) { return Object.entries(S.owned).filter(([, h]) => !town || h.town === town).map(([id, h]) => Object.assign({ id }, h)); },
    /** Everyone else's houses the sources know about (friends in a party): [{ id, name }]. */
    others() { const out = []; for (const src of sources) { try { if (src.list) out.push(...src.list()); } catch (e) { /* */ } } return out; },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    addSource(src) { sources.add(src); return () => sources.delete(src); },
    /** A source tells us something changed (a friend bought / sold). */
    changed(ev) { fire(Object.assign({ remote: true }, ev)); },
};
export { S };

// ── d3: usernames (after ci/accounts) — the ONE hook. `ctx.accounts` fills these in from the server's names endpoint
//    (never from the party wire); until then, and whenever they return nothing, the generated label / "LULU ♥" stays.
//    NAMES.mine() → her username | null (her mailbox plate) · NAMES.of(houseId, label) → that owner's username | null
export const NAMES = { mine: () => null, of: () => null };
export const ownerName = (id, label) => { try { return NAMES.of(id, label) || label; } catch (e) { return label; } };
export const plateName = () => { try { const n = NAMES.mine(); return n ? String(n).slice(0, 14) : "LULU ♥"; } catch (e) { return "LULU ♥"; } };
