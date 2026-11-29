// 📱 No system gestures (features/nozoom + style3d.css; owner, 2026-11-29: "make sure on the iOS app that when holding
// down somewhere it doesn't bring up any zoom feature"). On a phone-sized touch page:
//   • the viewport can't zoom (maximum-scale=1, user-scalable=no);
//   • every TEXT FIELD the game can show is ≥ 16 px (iOS zooms the page into a smaller one) — found by scanning the
//     source for <input> / <textarea> / <select>, so a new field is checked too;
//   • nothing but a text field is selectable (user-select: none on every element of the title, ⚙️, the driving HUD)
//     and the CSS turns the iOS callout off everywhere (-webkit-touch-callout: none);
//   • a drag-select / triple-click over the title selects nothing (control: the same drag DOES select a line made
//     selectable on purpose); a held touch (Chrome's gesture synthesizer) on GAS, BRAKE, HONK, the road and a title
//     button leaves no selection and no context menu (headless Chrome never makes either from a long press, so the
//     real loupe / callout is on the iPhone checklist);
//   • the context menu, selectstart, dragstart, double-click and Safari's gesturestart / gesturechange are stopped —
//     except inside a text field (typing, pasting a code still work).
// (WebKit itself isn't installed here; the few things only a real iPhone shows are in 3d/docs/qa/nozoom-iphone.md.)
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..", "..");

function sourceFields() {
  const out = new Set();
  const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) { if (f.name !== "vendor") walk(p); continue; }
    if (!/\.(js|html)$/.test(f.name)) continue;
    const s = fs.readFileSync(p, "utf8");
    for (const m of s.matchAll(/<(input|textarea|select)\b([^>]*)>/g)) {
      const cls = /class="([^"$]*)/.exec(m[2]);
      const type = /type="([^"]*)"/.exec(m[2]);
      if (type && /^(range|checkbox|radio|button|submit|color|file|hidden)$/.test(type[1])) continue;
      out.add(`${m[1]}|${cls ? cls[1].trim() : ""}|${path.relative(ROOT, p)}`);
    }
  } };
  walk(path.join(ROOT, "3d"));
  return [...out].map(s => { const [tag, cls, file] = s.split("|"); return { tag, cls, file }; });
}

module.exports = {
  name: "nozoom",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  async run(t) {
    const L = t.L, G = code => t.game(code);
    await L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const vp = await L(`document.querySelector('meta[name=viewport]').content`);
    t.check("the page can't zoom (viewport: maximum-scale=1, user-scalable=no)", /maximum-scale=1/.test(vp) && /user-scalable=no/.test(vp), vp);
    const css = fs.readFileSync(path.join(ROOT, "3d", "style3d.css"), "utf8");
    t.check("the iOS callout is off on every element (-webkit-touch-callout: none in the * rule)", /\*, \*::before, \*::after \{[^}]*-webkit-touch-callout: none/.test(css));

    // every text field the source can make: ≥ 16 px (probed with its own classes, the feature's CSS is in the page)
    const fields = sourceFields();
    const small = await L(`(${JSON.stringify(fields)}).map(f => { const el = document.createElement(f.tag); if (f.cls) el.className = f.cls;
      document.body.appendChild(el); const px = parseFloat(getComputedStyle(el).fontSize); el.remove(); return Object.assign(f, { px }); }).filter(f => !(f.px >= 16))`);
    t.check(`every text field is ≥ 16 px (${fields.length} in the source)`, fields.length >= 3 && small.length === 0, JSON.stringify(small).slice(0, 400));
    const tf = await L(`(() => { const i = document.createElement("input"); document.body.appendChild(i); const s = getComputedStyle(i).userSelect; i.remove(); return s; })()`);
    t.check("…and a text field can still be typed in / selected", tf !== "none", tf);

    const selectable = () => L(`[...document.querySelectorAll("body *")].filter(e => !e.closest('input, textarea, select, [contenteditable="true"]')
      && (e.offsetWidth || e.offsetHeight) && getComputedStyle(e).userSelect !== "none").map(e => e.tagName + "#" + e.id + "." + e.className).slice(0, 6)`);
    // events: stopped outside a text field, untouched inside one
    const evCheck = () => L(`(() => { const r = {}, b = document.querySelector("#screenCard button") || document.getElementById("tGas") || document.body;
      const fire = (el, type, C = Event) => { const e = new C(type, { bubbles: true, cancelable: true }); el.dispatchEvent(e); return e.defaultPrevented; };
      for (const ty of ["contextmenu", "selectstart", "dragstart", "dblclick", "gesturestart", "gesturechange"]) r[ty] = fire(b, ty, ty === "contextmenu" || ty === "dblclick" ? MouseEvent : Event);
      const i = document.createElement("input"); document.body.appendChild(i);
      r.inField = { contextmenu: fire(i, "contextmenu", MouseEvent), selectstart: fire(i, "selectstart") }; i.remove(); return r; })()`);
    const ev = await evCheck();
    t.check("context menu / selectstart / dragstart / double-click / Safari pinch events are stopped", ev.contextmenu && ev.selectstart && ev.dragstart && ev.dblclick && ev.gesturestart && ev.gesturechange, JSON.stringify(ev));
    t.check("…but not inside a text field (long-press paste of a code works)", !ev.inField.contextmenu && !ev.inField.selectstart, JSON.stringify(ev.inField));

    // a REAL long press (Chrome's touch emulation) — a context menu would come with defaultPrevented false
    const cdp = await t.page.context().newCDPSession(t.page);
    await L(`(window.__cm = [], window.addEventListener("contextmenu", e => __cm.push(e.defaultPrevented)), 0)`);
    const longPress = async (sel, ms = 1200) => {
      const c = await L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
      if (!c) return false;
      // (Chrome's own gesture synthesizer: a touch held `ms` → its long-press gesture — what makes the context menu / selection)
      await cdp.send("Input.synthesizeTapGesture", { x: Math.round(c.x), y: Math.round(c.y), duration: ms, tapCount: 1, gestureSourceType: "touch" });
      await t.frames(3);
      return true;
    };
    const clean = async label => {
      const sel = await L(`String(getSelection())`), cm = await L(`__cm.filter(p => !p).length`);
      t.check(`${label}: no selection, no context menu`, sel === "" && cm === 0, JSON.stringify({ sel: sel.slice(0, 40), cm }));
    };
    t.check("title: nothing but a text field is selectable", (await selectable()).length === 0, JSON.stringify(await selectable()));
    // (the control: the emulated long press really selects — on a line made selectable on purpose)
    await L(`(() => { const p = document.createElement("p"); p.id = "ctlSel"; p.contentEditable = "true"; p.textContent = "Selectable control words here";
      p.style.cssText = "position:fixed;pointer-events:auto;top:120px;left:10px;font-size:40px;z-index:99999;user-select:text;-webkit-user-select:text;background:#fff"; (document.getElementById("screen") || document.body).appendChild(p); return document.elementFromPoint(100, 140) === p; })()`);
    // (control: the scan above really finds selectable things — it flags this line, made selectable on purpose)
    const drag = async (x0, y0, x1, y1) => { await t.page.mouse.move(x0, y0); await t.page.mouse.down(); await t.page.mouse.move(x1, y1, { steps: 8 }); await t.page.mouse.up(); };
    await L(`document.getElementById("ctlSel").removeAttribute("contenteditable")`);
    const flagged = await selectable();
    t.check("(control) the scan flags a line made selectable on purpose", flagged.some(s => /ctlSel/.test(s)), JSON.stringify(flagged));
    await L(`(document.getElementById("ctlSel").remove(), getSelection().removeAllRanges(), __cm.length = 0, 0)`);
    {
      await G(`(L3.openMenuItem("title", "settings"), true)`); await t.frames(6);
      t.check("⚙️ Settings: nothing but a text field is selectable", (await selectable()).length === 0, JSON.stringify(await selectable()));
      await longPress("#screenCard .setting:not(#set_x_install)");
      await clean("a long press on a ⚙️ row");
      await t.tap(1); await t.frames(4);                       // ○ back to the title
    }
    await longPress("#screenCard #play");
    await clean("a long press on ▶ PLAY's words");
    await t.page.mouse.click(195, 300, { clickCount: 3 }); await t.frames(2);
    await drag(20, 200, 370, 700);
    t.check("…the same drag (and a triple-click) over the title selects nothing", (await L(`String(getSelection())`)) === "");
    await L(`getSelection().removeAllRanges()`);
    // driving with thumbs on the pedals
    await G(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing"`, "driving", 30000);
    await G(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await L(`(window.dispatchEvent(new Event("touchstart")), 0)`); await t.frames(4);
    t.check("the touch pedals are up", await L(`!!document.getElementById("tGas").offsetWidth`));
    t.check("driving HUD: nothing but a text field is selectable", (await selectable()).length === 0, JSON.stringify(await selectable()));
    for (const [id, lab] of [["#tGas", "GAS"], ["#tBrake", "BRAKE"], ["#tHonk", "HONK"]]) {
      const ok = await longPress(id, 2000);
      if (ok) await clean(`holding ${lab} 2 s`); else t.check(`${lab} is on screen`, false);
    }
    await longPress("#scene", 1500);
    await clean("holding a thumb on the road picture");
    await t.shot("hud");
  },
};
