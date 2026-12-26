// What of the screen lies under an iPhone's camera cut-out or home bar (runs in the page; the page gets those edges from safeEdges(page)).
const AUDIT = () => { const W = innerWidth, Hh = innerHeight, land = W > Hh, I = land ? { l: 59, r: 59, t: 0, b: 21 } : { l: 0, r: 0, t: 59, b: 34 }, out = [], seen = new Set();
 const vis = e => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden" || +c.opacity < 0.15) return false; } return true; };
 const all = [...document.querySelectorAll("body *")].filter(e => !e.closest("svg, canvas") && (e.matches("button,a,input,[role=button],.opt") || [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim().length > 1)));
 for (const e of all) { const btn = e.matches("button,a,input,[role=button],.opt"); let r; if (btn) r = e.getBoundingClientRect(); else { const g = document.createRange(); g.selectNodeContents(e); r = g.getBoundingClientRect(); }
  { let L = r.left, R = r.right, T2 = r.top, B = r.bottom, hid = false; for (let n = e; n && n.nodeType === 1 && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.clipPath !== 'none' && n.offsetWidth < 3) hid = true; if (n !== e && /auto|scroll|hidden|clip/.test(c.overflowX + c.overflowY)) { const q = n.getBoundingClientRect(); L = Math.max(L, q.left); R = Math.min(R, q.right); T2 = Math.max(T2, q.top); B = Math.min(B, q.bottom); } if (c.position === 'fixed') break; } if (hid || R - L < 3 || B - T2 < 3) continue; r = { left: L, right: R, top: T2, bottom: B, width: R - L, height: B - T2 }; }
  if (!r.width || !r.height || r.right < 4 || r.left > W - 4 || r.bottom < 4 || r.top > Hh - 4) continue; if (r.width > W * .95 && r.height > Hh * .8) continue; if (!vis(e)) continue;
  const cx = Math.min(W - 2, Math.max(2, r.left + r.width / 2)), cy = Math.min(Hh - 2, Math.max(2, r.top + r.height / 2)), o = document.elementFromPoint(cx, cy); const pe = getComputedStyle(e).pointerEvents === "none" || (e.parentElement && getComputedStyle(e.parentElement).pointerEvents === "none");
  if (!pe && o && !(e.contains(o) || o.contains(e))) continue; if ((e.closest("button") && !btn) || e.id === "qaTab") continue;          /* (the bug tab grows out of the edge: its picture is what moves in) */
  const T = 9, why = []; if (land) { const mid = Hh / 2; if (r.left < I.l - T) why.push("left " + Math.round(r.left)); if (r.right > W - I.r + T) why.push("right " + Math.round(W - r.right)); if (btn && r.bottom > Hh - 8) why.push("bottom " + Math.round(Hh - r.bottom)); }
  else { if (r.top < I.t - T) why.push("top " + Math.round(r.top)); if (r.bottom > Hh - (btn ? 14 : 8)) why.push("bottom " + Math.round(Hh - r.bottom)); }
  if (!why.length) continue; const id = (e.id ? "#" + e.id : "." + String(e.className).split(" ")[0]) + " “" + (e.textContent || "").trim().slice(0, 34) + "”", k = why + id.replace(/\d/g, ""); if (seen.has(k)) continue; seen.add(k); out.push(why.join(", ") + ": " + id); }
 return out; }
/** Give a page an iPhone's real edges, upright and sideways (none on the short phones: those have a home button) (they follow t.page.setViewportSize). */
async function safeEdges(page) {
  const cdp = await page.context().newCDPSession(page), vs = page.setViewportSize.bind(page);
  const set = () => { const v = page.viewportSize(); return cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: Math.max(v.width, v.height) < 780 ? { left: 0, right: 0, top: 0, bottom: 0 } : v.width > v.height ? { left: 59, right: 59, top: 0, bottom: 21 } : { left: 0, right: 0, top: 59, bottom: 34 } }); };
  page.setViewportSize = async v => { await vs(v); await set(); }; await set();
  return async () => { page.setViewportSize = vs; await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { left: 0, right: 0, top: 0, bottom: 0 } }); };          // (a plain screen again)
}
module.exports = { AUDIT, safeEdges };
