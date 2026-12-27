// features/story/check.js — is a chapter's script whole? Pure (runs in node: node scripts/story/check.mjs): every word of it known, every name there, every scene reachable and with a way on.
// It is what the verbs ARE, too: VERBS says what each beat may hold (3d/docs/story/ENGINE.md has the page for people).
export const VERBS = {
    say: "[who, line]", think: "line", note: "text", choose: "[{ t, id?, set?, then?, to? }]", go: "spot", take: "thing", put: "thing", pack: "[things]", walk: "who", face: "who", pose: "who", place: "who", gone: "who", hide: "{ spots, by, secs }", crowd: "{ n, path } | null",
    light: "id", bed: "id | null", sound: "name", cam: "{ from, at } | \"free\"", fade: "\"out\" | \"in\"", wait: "seconds", set: "{ fact: value }", if: "{ fact: value }", to: "scene", next: "piece", quiet: "true", map: "map", end: "true",
};
const WITH = { choose: "ask who id", go: "goal near", take: "goal", put: "at goal", pack: "max until goal", walk: "to speed wait", face: "to", pose: "as", place: "at", hide: "unseen found goal", light: "secs", bed: "secs", fade: "secs", if: "then else", cam: "secs", sound: "vol", note: "secs" };
const LONG = 160;
export function check(script, spots = null) {
    const bad = [], S = script.scenes || {}, cast = { her: 1, ...(script.cast || {}) }, things = script.things || {}, seen = new Set(), no = (at, m) => bad.push(`${at}: ${m}`);
    try { JSON.stringify(script); if (JSON.stringify(script) !== JSON.stringify(structuredClone(script))) no("script", "not plain data"); } catch (e) { no("script", "not plain data (no functions, no classes): " + e.message); }
    const spot = (at, s) => { if (Array.isArray(s)) return s.length >= 2 || no(at, "a place is [x, z]"); if (typeof s !== "string") return no(at, "no place"); if (spots && !(s in spots) && !cast[s]) no(at, `no spot "${s}"`); }, who = (at, w) => cast[w] || no(at, `nobody called "${w}"`), thing = (at, x) => things[x] || no(at, `no thing "${x}"`), line = (at, t) => (typeof t === "string" && t.trim() ? t.length > LONG && no(at, `a line of ${t.length} letters (≤ ${LONG})`) : no(at, "an empty line"));
    /** → does it lead away from the scene whatever she does? */
    const beats = (at, B, top) => {
        let out = false; if (!Array.isArray(B)) { no(at, "beats are a list"); return false; }
        B.forEach((b, i) => { const p = `${at}[${i}]`, v = Object.keys(b).filter(k => k in VERBS), k = v.find(x => !["set", "to"].includes(x)) || v[0], extra = Object.keys(b).filter(x => x !== k && !(WITH[k] || "").split(" ").includes(x)); if (!k) return no(p, `no verb in { ${Object.keys(b).join(", ")} }`); if (extra.length && !(["walk", "face", "place"].includes(k) && extra.every(x => x === "to" || x === "at"))) no(p, `"${k}" doesn't know ${extra.join(", ")}`); if (out) no(p, "never reached"); const x = b[k];
            if (k === "say") { Array.isArray(x) ? (who(p, x[0]), line(p, x[1])) : no(p, "say: [who, line]"); } else if (k === "think" || k === "note") line(p, x);
            else if (k === "choose") { if (!Array.isArray(x) || x.length < 2 || x.length > 4) return no(p, "2 to 4 answers"); if (!b.id) no(p, "a choice needs an id (it is what the save remembers)"); let all = true; x.forEach((c, n) => { line(`${p}.${n}`, c.t); if (c.t && c.t.length > 90) no(`${p}.${n}`, "an answer over 90 letters"); const o = c.then ? beats(`${p}.${n}`, c.then) : false; if (c.to) go(`${p}.${n}`, c.to); all = all && (o || !!c.to); }); if (all) out = true; }
            else if (k === "go") spot(p, x); else if (k === "take") thing(p, x); else if (k === "put") { thing(p, x); spot(p, b.at); } else if (k === "pack") { x.forEach(t => thing(p, t)); spot(p, b.until); if (b.max > 2) no(p, "she has two hands"); }
            else if (k === "walk") { who(p, x); spot(p, b.to); } else if (k === "place") { who(p, x); spot(p, b.at); } else if (["face", "pose", "gone"].includes(k)) who(p, x);
            else if (k === "hide") { (x.spots || []).forEach(s => spot(p, s)); if (!(x.spots || []).length) no(p, "nowhere to hide"); for (const [w, d] of Object.entries(x.by || {})) { who(p, w); (d.path || []).forEach(s => spot(p, s)); } if (!b.unseen || !b.found) return no(p, "a hiding has two endings, unseen and found, and both go on"); const u = beats(p + ".unseen", b.unseen), f = beats(p + ".found", b.found); if (u && f) out = true; }
            else if (k === "if") { const a = b.then ? beats(p + ".then", b.then) : false, e = b.else ? beats(p + ".else", b.else) : false; if (a && e) out = true; } else if (k === "to") { go(p, x); out = true; } else if (k === "map" || k === "end") out = true;
            else if (k === "quiet" && !top) no(p, "quiet only in a scene's own list, not inside an answer"); else if (k === "crowd" && x) x.path.forEach(s => spot(p, s)); });
        return out;
    }, go = (at, s) => { if (!S[s]) return no(at, `no scene "${s}"`); if (!seen.has(s)) { seen.add(s); todo.push(s); } }, todo = [];
    if (!script.first) no("script", "no first scene"); else go("first", script.first);
    while (todo.length) { const id = todo.shift(), s = S[id]; if (!s.piece) no(id, "no piece"); if (s.her) spot(id + ".her", s.her); else no(id, "where is she?"); for (const [w, a] of Object.entries(s.people || {})) { who(id, w); spot(`${id}.${w}`, Array.isArray(a) && typeof a[0] === "string" ? a[0] : a); } for (const [x, a] of Object.entries(s.things || {})) { thing(id, x); spot(`${id}.${x}`, a); } if (!beats(id, s.beats, true)) no(id, "ends without a way on (to, map or end)"); }
    for (const id of Object.keys(S)) if (!seen.has(id)) no(id, "no way leads here"); return bad;
}
