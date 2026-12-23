// The owner's pictures from the running game on one page.   NODE_PATH=… node scripts/lulu/pictures.js <out.jpg> <picture=caption>…     (pictures: game.js at W=844 H=390 S=2)
const fs = require("fs"), { chromium } = require("playwright");
(async () => {
    const [, , out, ...L] = process.argv, src = f => "data:image/png;base64," + fs.readFileSync(f).toString("base64"), cell = (a, i) => { const [f, c] = a.split("="); return `<div class="${i === 0 ? "big" : ""}"><img src="${src(f)}"><b>${c}</b></div>`; };
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1240, height: 700 }, deviceScaleFactor: 2 });
    await p.setContent(`<style>*{box-sizing:border-box;margin:0}body{background:#f6efe2;font-family:"DejaVu Sans",Arial,sans-serif;color:#33262b;padding:20px}.g{display:grid;grid-template-columns:1fr 1fr;gap:18px}.big{grid-column:span 2}img{display:block;width:100%;border-radius:12px}b{display:block;font-size:17px;padding:7px 2px 0}</style><div class="g">${L.map(cell).join("")}</div>`);
    await p.waitForTimeout(400); await p.screenshot({ path: out, fullPage: true, type: "jpeg", quality: 82 }); await b.close();
})().catch(e => { console.error(String(e).slice(0, 400)); process.exit(1); });
