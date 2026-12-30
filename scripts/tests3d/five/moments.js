// Which sound comes when. A test page's Sound.io.log gets every sound with the picture it came in; `check` holds it against a list: [name (without its take), the pictures it belongs to, at least, at most].
/** (goes into the page) window.__heard: [when, name, how loud, how late, the picture, seconds into it, seconds into the scene] */
const LISTEN = `(Q, sea) => { const L = window.__heard = Q.io.log = []; L.push = q => { const N = sea.st; return Array.prototype.push.call(L, [...q, N ? N.shot : "", N ? N.st : 0, N ? N.t : 0]); }; }`;
const base = n => n.replace(/-\d+$/, "");
/** Each at its moment, that often, and nowhere else. */
async function check(t, part, list) {
  const h = await t.L("window.__heard.map(q => q.slice())"), bad = [];
  for (const [name, shots, min, max] of list) { const L = h.filter(q => base(q[1]) === name), out = L.filter(q => !new RegExp("^(" + shots + ")$").test(q[4])); if (L.length < min || L.length > max || out.length) bad.push(name + " × " + L.length + " in " + [...new Set(L.map(q => q[4]))].join("/") + ", wanted " + min + "…" + max + " in " + shots); }
  t.check(part + ": every sound at its moment, and only there", !bad.length, bad.join(" · ") + (bad.length ? " | heard: " + [...new Set(h.map(q => q[1]))].join(" ") : "")); return h;
}
module.exports = { LISTEN, check };
