// A PHONE'S OWN READING of the proofs: open phone.html on the phone, press one button, send a photo of the table. Nothing leaves the phone, no save is read or written, the
// game never starts. Hidden: no link leads here, noindex, not in the app and not in the pack. Safe to delete (the whole folder lab/) once the phone has been read.
const $ = s => document.querySelector(s), f = $("#f"), wait = ms => new Promise(r => setTimeout(r, ms)), med = a => [...a].sort((x, y) => x - y)[a.length >> 1], frame = () => new Promise(r => requestAnimationFrame(r));
const say = t => { $("#s").textContent = t; }, until = async (q, ms = 90000) => { for (const t = Date.now(); Date.now() - t < ms; await wait(120)) { try { const v = q(); if (v) return v; } catch (e) { /* not there yet */ } } throw new Error("took too long"); }, load = async u => { f.src = "about:blank"; await wait(300); f.src = u; };
function table(rows) { const b = rows[0].ms; $("#t").innerHTML = "<tr><th>way</th><th>one picture</th><th>against before</th></tr>" + rows.map(r => `<tr><td>${r.k}</td><td><b>${r.ms.toFixed(2)} ms</b></td><td>${r === rows[0] ? "" : (r.ms / b >= 1 ? "+" : "") + ((r.ms / b - 1) * 100).toFixed(1) + " %"}</td></tr>`).join("") + `<tr><td colspan=3><small>${innerWidth} × ${innerHeight} × ${devicePixelRatio} · ${navigator.userAgent.replace(/^.*?\(/, "(").slice(0, 90)}</small></td></tr>`; }
/** n pictures, then wait for the chip: the only way a web page can time it */
const timed = (draw, gl, n) => { const px = new Uint8Array(4), t = performance.now(); for (let i = 0; i < n; i++) draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (performance.now() - t) / n; };
async function story(tier, shot) {
    const W = { "as it is": "", "+ light on faces": "shade", "+ eyes": "shade,eyes", "+ folds": "shade,eyes,folds", "+ light shafts": "shade,eyes,folds,shaft" }, got = Object.keys(W).map(k => ({ k, a: [] }));
    for (let r = 0; r < 3; r++) for (const g of r % 2 ? [...got].reverse() : got) { say(`Story Mode, ${tier}: ${g.k} (round ${r + 1} of 3)`); await load(`corner.html?base=assets/&hold=1&clean=1&t=1&m=dusk&tier=${tier}&shot=${shot}&gfx=${W[g.k]}`); const w = f.contentWindow; await until(() => w.READY); const gl = w.document.querySelector("canvas").getContext("webgl2"), d = () => w.LOOK.draw(w.LOOK.places[0], false, 1 / 60); timed(d, gl, 5); for (let i = 0; i < 9; i++) { g.a.push(timed(d, gl, 12)); await frame(); } }
    got.forEach(g => { g.ms = med(g.a); }); table(got); say(`Story Mode, ${tier}. Done.`); f.src = "about:blank";
}
async function street() {
    const W = { "as it is": "?shadow=old", "the chip reads it": "?", "no shadow at all": "?shadow=none" }, got = Object.keys(W).map(k => ({ k, a: [] }));
    for (let r = 0; r < 4; r++) for (const g of r % 2 ? [...got].reverse() : got) { say(`Street shadow: ${g.k} (round ${r + 1} of 4)`); await load("street.html" + W[g.k]); const w = f.contentWindow; await until(() => w.READY); const gl = w.document.querySelector("canvas").getContext("webgl2"), d = w.STREET.draw; timed(d, gl, 8); for (let i = 0; i < 9; i++) { g.a.push(timed(d, gl, 12)); await frame(); } }
    got.forEach(g => { g.ms = med(g.a); }); table(got); say("Street shadow. Done."); f.src = "about:blank";
}
const run = fn => async () => { $("#b").inert = true; try { await fn(); } catch (e) { say("Stopped: " + e.message); } $("#b").inert = false; };
for (const [t, fn] of [["Story, light phone", () => story("low", "two")], ["Story, good phone", () => story("medium", "two")], ["Street shadow", street]]) { const b = document.createElement("button"); b.textContent = t; b.onclick = run(fn); $("#b").append(b); } window.LABPHONE = { story, street };
