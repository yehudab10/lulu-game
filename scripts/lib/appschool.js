// scripts/lib/appschool.js — a thumb on the phone, for the app lessons' tests (appschool*.js): every touch is a real touch at the middle of the
// thing, and a thing that is covered or off the page is NOT touched (it is reported) — the way a beginner would find out.
module.exports = (t, box = "#lpApp") => {          // (box: "#lpApp" the phone, "#lcApp" a computer)
  const J = JSON.stringify, miss = [];
  const where = sel => t.L(`(() => { const e = typeof ${J(sel)} === "string" ? document.querySelector(${J(sel)}) : null; if (!e) return { no: "isn't there" }; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return { x, y, h: r.height, ok: !!h && (h === e || e.contains(h) || h.contains(e)), over: h ? (h.id || h.className || h.tagName) + "" : "nothing" }; })()`);
  /** Touch `sel`. scroll: she may have to scroll to it first (else it must be right there). → bool */
  const thumb = async (sel, { scroll = false } = {}) => {
    await t.frames(2);
    let w = await where(sel);
    if (!w.no && !w.ok && scroll) { await t.L(`(() => { const e = document.querySelector(${J(sel)}), sc = e.closest(".lp-appbody, .lc-code, .lc-body"), bar = document.getElementById("asBar"), r = e.getBoundingClientRect(), b = (bar ? bar.getBoundingClientRect().top : sc.getBoundingClientRect().bottom) - 6; sc.scrollTop += r.bottom - b; return true; })()`); await t.frames(2); w = await where(sel); }
    if (w.no || !w.ok) { miss.push(`${sel}: ${w.no || "under " + String(w.over).slice(0, 40)}`); return false; }
    await t.page.touchscreen.tap(w.x, w.y); await t.frames(3); return true;
  };
  const type = async (key, text) => { await thumb(`${box} input[data-k="${key}"]`); await t.L(`(() => { const e = document.querySelector('${box} input[data-k="${key}"]'); e.value = ${J(text)}; e.blur(); return true; })()`); await t.frames(1); };
  const bar = () => t.L(`((document.querySelector("#asBar p") || {}).textContent || "")`);
  const go = () => thumb("#asBar [data-as]"), glow = () => thumb(box + " .as-glow"), save = () => thumb(`[data-do="save"]`, { scroll: true });
  const press = () => thumb("#pwStage .pa-btn");
  /** A touch on the first idea under the blank, then Save. */
  const idea = async (n = 0) => { const s = await t.L(`(() => { const e = document.querySelectorAll("${box} .as-idea")[${n}]; if (e) e.id = "asIdeaN"; return !!e; })()`); if (!s) { miss.push("no idea " + n); return; } await thumb("#asIdeaN"); await save(); };
  const src = () => t.game(`(() => { const D = ctx.apps.debug, d = D.WS.byId(D.NAV.id); return d ? d.src : ""; })()`);
  const S = () => t.game(`JSON.parse(JSON.stringify(ctx.appschool.debug.S))`);
  const beat = () => t.game(`(() => { const R = ctx.appschool.debug.coach.R, b = R.les && R.les.beats[R.i]; return R.les ? R.les.id + ":" + (b ? b.id : "bye") : ""; })()`);
  /** What is on the screen fits it: nothing sticks out, nothing under 13 px in a lesson, every button big enough for a thumb. */
  const fits = () => t.L(`(() => { const el = document.querySelector("${box}"); if (!el) return "no app"; const r = el.getBoundingClientRect(), bad = [];
    if (el.scrollWidth > el.clientWidth + 1) bad.push("scrolls sideways");
    el.querySelectorAll("button, p, small, i, b, input, span").forEach(e => { if (e.closest("[inert]")) return; const x = e.getBoundingClientRect(); if (!x.width || !e.textContent.trim() || e.children.length) return; const f = parseFloat(getComputedStyle(e).fontSize); if (f < 13) bad.push(e.className + " " + e.tagName + " " + f + "px “" + e.textContent.trim().slice(0, 18) + "”"); });
    el.querySelectorAll("button").forEach(e => { if (e.closest("[inert]")) return; const x = e.getBoundingClientRect(); if (x.width && x.height < 34) bad.push("small button " + e.textContent.trim().slice(0, 18) + " " + Math.round(x.height)); });
    return bad.length ? [...new Set(bad)].slice(0, 6).join(" · ") : "ok"; })()`);
  const drafts = () => t.game(`ctx.apps.drafts()`), nav = () => t.game(`(() => { const n = ctx.apps.debug.NAV; return { page: n.page, tab: n.tab, id: n.id, card: n.card, add: !!n.add }; })()`);
  /** Lesson 1 as somebody who does what she is told. */
  const lesson1 = async () => { await press(); await go(); await glow(); await idea(); await glow(); await idea(); await glow(); await glow(); await glow(); await go(); await press(); await go(); await glow(); await idea(); };
  return { thumb, type, bar, go, glow, save, press, idea, src, S, beat, fits, drafts, nav, lesson1, miss };
};
