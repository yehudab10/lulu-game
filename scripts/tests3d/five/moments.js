// Which sound comes when. A test page's Sound.io.log gets every sound with the picture it came in; `check` holds it against a list: [name (without its take), the pictures it belongs to, at least, at most].
/** (goes into the page) window.__heard: [when, name, how loud, how late, the picture, seconds into it, seconds into the scene] */
const LISTEN = `(Q, sea) => { const L = window.__heard = Q.io.log = Q.io.round = []; L.push = q => { const N = sea.st; return Array.prototype.push.call(L, [...q, N ? N.shot : "", N ? N.st : 0, N ? N.t : 0]); }; }`;
// (a hundred cars, five of them not in the line any more: 95 pairs of brakes, each once. The bagel's sound can come back when it moves again)
const BAGEL = [["bagel-drifts", "dark|wave|turns|off|bye|crumbs", 1, 4], ["brake-soft", "dark|wave", 1, 1], ["brakes", "dark|wave|scratch|turns|both|man|lulu|comes|round", 60, 95], ["wade", "round", 2, 60], ["chain-up", "hooks", 1, 1], ["chain-hook", "hooks", 2, 2], ["car-pulls", "off", 1, 1], ["chain-tight", "off", 1, 1], ["crumb", "off|bye|crumbs", 5, 80]];
// what one hears, whoever plays it: Dina on her neck, the blanket and the bowl out of two hands into two others, the bowl on the wall (once), the key; and up there a hand closes round the brass
const SOUP = [["soup-street", "hug", 1, 1], ["soup-given", "bowl", 1, 1], ["soup-wool", "bowl|stays", 2, 2], ["soup-wall", "puts", 1, 1], ["key-hand", "stays", 1, 1], ["car-unlock", "stays", 1, 1], ["lamp-hum", "lamp", 1, 1], ["soup-grip", "lamp", 1, 1]];
/** Which part of which test (five/sea.js, five/soup.js) hears what */
const WHEN = { bagel: BAGEL, soup: SOUP,
  ramp: [["tires-out", "up", 1, 1], ["brake-soft", "past", 1, 1], ["near-horn", "past|getz", 5, 12], ["reed-75", "last", 1, 2], ["reed-pump-Gm", "getz|last", 0, 4], ["reed-bass-Cm", "last", 1, 3], ["splash", "up", 0, 0]],
  hand: [["soup-hug", "hug|all", 2, 3], ["soup-sip", "all", 2, 2], ["soup-crate", "all", 1, 1], ["soup-step", "bowl|all|wall|stays", 5, 60], ["on-brass", "lamp", 0, 0]],
  alone: [["soup-hug", "hug|all", 3, 3], ["soup-sip", "all", 0, 0], ["on-brass", "lamp", 1, 1]],
  empty: [["soup-sip", "all", 5, 5], ["soup-crate", "all", 0, 0], ["on-brass", "lamp", 0, 0]] };
const base = n => n.replace(/-\d+$/, "");
/** Each at its moment, that often, and nowhere else. */
async function check(t, part, list) {
  const h = await t.L("window.__heard.map(q => q.slice())"), bad = [];
  for (const [name, shots, min, max] of list) { const L = h.filter(q => base(q[1]) === name), out = L.filter(q => !new RegExp("^(" + shots + ")$").test(q[4])); if (L.length < min || L.length > max || out.length) bad.push(name + " × " + L.length + " in " + [...new Set(L.map(q => q[4]))].join("/") + ", wanted " + min + "…" + max + " in " + shots); }
  t.check(part + ": every sound at its moment, and only there", !bad.length, bad.join(" · ") + (bad.length ? " | heard: " + [...new Set(h.map(q => q[1]))].join(" ") : "")); return h;
}
module.exports = { LISTEN, WHEN, check };
