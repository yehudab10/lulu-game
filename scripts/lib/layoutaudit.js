// What a picture's words and buttons do to each other, for whoever LOOKS at a file's shots at a phone's size (SMOKE3D_VIEW=390x844 … --shots):
// text cut off, things over the edge, two buttons / two texts on top of each other. It only prints: a hint where to look, never a red check.
module.exports = function layoutaudit() {
  const W = innerWidth, H = innerHeight, out = [], seen = new Set(), items = [];
  const name = e => (e.id ? "#" + e.id : "." + String(e.className && e.className.baseVal === undefined ? e.className : "").trim().split(/\s+/)[0]) + " “" + (e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40) + "”";
  const shown = e => { for (let q = e, o = 1; q && q !== document.documentElement; q = q.parentElement) { const c = getComputedStyle(q); o *= +c.opacity; if (c.display === "none" || c.visibility === "hidden" || o < 0.15) return false; } return true; };
  const clip = e => { let r = e.getBoundingClientRect(), b = { l: r.left, t: r.top, r: r.right, b: r.bottom }; for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) { if (/hidden|auto|scroll|clip/.test(getComputedStyle(q).overflow)) { const c = q.getBoundingClientRect(); b = { l: Math.max(b.l, c.left), t: Math.max(b.t, c.top), r: Math.min(b.r, c.right), b: Math.min(b.b, c.bottom) }; } } return b; };
  for (const e of document.querySelectorAll("body *")) {
    if (/^(SCRIPT|STYLE|CANVAS)$/.test(e.tagName) || e.closest("svg") && e.tagName !== "svg") continue;
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1), btn = e.tagName === "BUTTON" || e.getAttribute("role") === "button";
    if (!own && !btn) continue;
    const b = clip(e), w = b.r - b.l, h = b.b - b.t; if (w < 4 || h < 4 || !shown(e)) continue;
    if (own && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0 && /hidden|clip/.test(getComputedStyle(e).overflowX)) out.push("cut off: " + name(e));
    if (b.l < -2 || b.r > W + 2 || b.t < -2 || b.b > H + 2) out.push(`over the edge (${b.l | 0},${b.t | 0} – ${b.r | 0},${b.b | 0}): ` + name(e));
    const x = (b.l + b.r) / 2, y = (b.t + b.b) / 2, top = document.elementFromPoint(x, y);
    items.push({ e, b, a: w * h, covered: top && !(e.contains(top) || top.contains(e)) && getComputedStyle(e).pointerEvents !== "none" });
  }
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const p = items[i], q = items[j]; if (p.e.contains(q.e) || q.e.contains(p.e)) continue;
    const x = Math.min(p.b.r, q.b.r) - Math.max(p.b.l, q.b.l), y = Math.min(p.b.b, q.b.b) - Math.max(p.b.t, q.b.t);
    if (x < 6 || y < 6 || x * y < 0.12 * Math.min(p.a, q.a)) continue;
    if (p.covered || q.covered) { const c = p.covered ? p : q; if (c.e.closest("#hud") && document.querySelector("#screenCard button, #dialog button")) continue; }
    const k = name(p.e) + " × " + name(q.e); if (!seen.has(k)) { seen.add(k); out.push("on top of each other: " + k); }
  }
  return out.slice(0, 12);
};
