#!/usr/bin/env node
// 📦 THE PACK — what a player's browser downloads instead of ~1,430 script files (ci/polish-engine, 2026-12-23).
//
//   node scripts/pack.js            # build 3d/play/ + the import map line in 3d/index.html (scripts/land.sh does it for you)
//   node scripts/pack.js --check    # exit 1 if the pack isn't what 3d/js makes (guard.js runs this)
//   node scripts/pack.js --settle   # inside a merge: drop conflicts that are only in the pack's own files, then build again
//   node scripts/pack.js --off      # no pack: players load 3d/js file by file (the way back; land it like anything else)
//
// 3d/js stays the source: edit it, test it (`?test` and `?src=1` load it file by file), never edit 3d/play/.
// The same modules in the same order: the order the browser would run them in (depth first, as imported) is cut into
// chunks, so a chunk only ever needs earlier ones. Import cycles stay inside one chunk. A cut is made after a file whose NAME
// says so (cutHere), not "every 200 KB": a new or longer file changes its own chunk, the others keep their name and
// stay in the player's cache. Comments + spaces go, names stay (a player's bug report still reads like the source).
// A chunk's file name holds its content's hash, and the import map in index.html says which are today's: the page
// and its chunks always belong together. The chunks of every build that was live in the last KEEP_H hours stay (at least KEEP builds): a page opened
// before a landing may still ask for one (Safari before 17 knows no modulepreload: there a lazy chunk is fetched when it's needed).
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { execFileSync } = require("child_process");
//
// TWO PAGES, two packs, one after the other: the game (3d/index.html → 3d/play/) and Story Mode (3d/storymode.html → 3d/play/story/, features/index.js being
// features/fivemin/cast.js there, as in its import map). They share nothing, so the iPhone app can take the one and leave the other.
const ROOT = path.resolve(__dirname, ".."), JS = path.join(ROOT, "3d/js");
const GAME = { name: "the game", dir: "3d/play", html: "3d/index.html", at: "./play/", up: "../js/", as: {} };
const FIVE = { name: "Story Mode", dir: "3d/play/story", html: "3d/storymode.html", at: "./play/story/", up: "../../js/", as: { "features/index.js": "features/fivemin/cast.js" }, story: true };
let P, OUT, HTML, BUILD; const page = p => { P = p; OUT = path.join(ROOT, p.dir); HTML = path.join(ROOT, p.html); BUILD = path.join(OUT, "build.json"); }; page(GAME);
// (MIN was 90e3 until 2026-12-27: with 2,114 files that made 167 chunks at the start, now 138. Raising it renames every chunk: everybody downloads the game once more, so not often)
const KEEP = 4, KEEP_H = 24, MIN = 140e3, MAX = 420e3, ONE_IN = 9;
const TOOLS = { esbuild: "0.25.12", rollup: "4.53.3" };
// (Story Mode, season 2 in features/athome with it, is a page of its own, never in the game's pack: the iPhone app plays the pack. A story file in here stops the build)
const STORY = f => /(^|\/)features\/(story\/|athome\/|fivemin\/(?!(door|switch)\.js$))/.test(f.split(path.sep).join("/"));
const sha = s => crypto.createHash("sha256").update(s).digest("hex");
const walk = (d, out = []) => { for (const f of fs.readdirSync(d).sort()) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p, out); else if (f.endsWith(".js")) out.push(p); } return out; };
/** What the pack was made from: every source file, this script, the tools. */
const sourceKey = () => { const h = crypto.createHash("sha256"); for (const f of walk(JS)) if (P.story ? !/features\/story\//.test(f.split(path.sep).join("/")) : !STORY(f)) h.update(path.relative(JS, f) + "\0").update(fs.readFileSync(f)); h.update(fs.readFileSync(__filename)); return h.digest("hex").slice(0, 16); };
const readBuild = () => { try { return JSON.parse(fs.readFileSync(BUILD, "utf8")); } catch (e) { return null; } };
/** The builds players have had, newest first: [{ at, files }] — main's list, not this branch's own tries (those were never live). */
function liveBuilds() {
  let b = null; try { b = JSON.parse(execFileSync("git", ["show", `origin/main:${P.dir}/build.json`], { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 16 << 20 })); } catch (e) { b = readBuild(); }
  const list = ((b && b.builds) || []).map(x => Array.isArray(x) ? { at: Date.now(), files: x } : x);      // (the first day's list had no times)
  // (its last day begins when a newer one took its place, not when it was made)
  return list.filter((x, i) => (i < KEEP - 1 || Date.now() - list[i - 1].at < KEEP_H * 3600e3) && x.files.every(f => fs.existsSync(path.join(OUT, f))));
}

// the line in index.html: three.js' two entries are written by hand, the "./play/" ones by us
const MAP_RE = /(<script type="importmap">)([\s\S]*?)(<\/script>)/;
const setMap = chunks => { const html = fs.readFileSync(HTML, "utf8"), m = MAP_RE.exec(html), im = JSON.parse(m[2]).imports;
  for (const k of Object.keys(im)) if (k.startsWith("./play/")) delete im[k];
  for (const [name, file] of chunks) im[`${P.at}${name}.js`] = P.at + file;
  if (P.story) im["./play/app.js"] = im[`${P.at}app.js`];      // (js/main.js asks for that name)
  const next = html.replace(MAP_RE, (_, a, b, c) => `${a}\n${JSON.stringify({ imports: im })}\n    ${c}`); if (next !== html) fs.writeFileSync(HTML, next); };
const mapped = () => Object.entries(JSON.parse(MAP_RE.exec(fs.readFileSync(HTML, "utf8"))[2]).imports).filter(([k]) => k.startsWith(P.at)).map(([, v]) => path.basename(v));

/** quiet: only whether (build() makes only the pack that needs it). */
function check(quiet) {
  const say = quiet ? () => {} : m => console.error(m);
  const b = readBuild();
  if (!b) { say(`pack: ${P.dir}/build.json is missing: run node scripts/pack.js`); return 1; }
  if (b.off) return 0;
  const files = mapped(), gone = files.filter(f => !fs.existsSync(path.join(OUT, f)));
  if (b.key === sourceKey() && !gone.length && files.length && files.join() === [].concat(b.builds[0].files || b.builds[0]).join()) return 0;
  say(gone.length ? `pack: ${P.html} names chunks that aren't there: ${gone.slice(0, 3)}` : `pack: ${P.dir}/ is older than 3d/js: players would get yesterday's game. Run scripts/land.sh (or node scripts/pack.js) and commit 3d/play + the two pages`);
  return 1;
}

/** esbuild + rollup: from node_modules if they're there, else once into a folder of our own (never into the repo). */
function tools() {
  const dir = process.env.LULU_PACK_TOOLS || path.join(require("os").homedir(), ".cache/lulu-pack", Object.values(TOOLS).join("-"));
  const load = () => { const r = require("module").createRequire(path.join(dir, "x.js")); return { esbuild: r("esbuild"), rollup: r("rollup") }; };
  try { return load(); } catch (e) { /* first time on this machine */ }
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, "package.json"), "{\"private\":true}");
  execFileSync("npm", ["i", "--no-audit", "--no-fund", "--silent", ...Object.entries(TOOLS).map(([k, v]) => `${k}@${v}`)], { cwd: dir, stdio: "inherit" });
  return load();
}

async function build() {
  const t0 = Date.now(), { esbuild, rollup } = tools(), key = sourceKey(), rel = id => path.relative(JS, id).split(path.sep).join("/");
  const name = new Map();        // module → its chunk
  const bundle = await rollup.rollup({
    input: { app: path.join(JS, "app.js") }, external: id => id === "three" || id.startsWith("three/"), treeshake: false, preserveEntrySignatures: "allow-extension",
    onwarn: w => { if (!["CIRCULAR_DEPENDENCY", "EVAL"].includes(w.code)) console.warn("pack:", w.message); },
    plugins: [{ name: "where-am-i", resolveImportMeta: (prop, { moduleId }) => prop === "url" ? `new URL("${P.up}${rel(moduleId)}", import.meta.url).href` : null,
      resolveId: (id, from) => { const to = from && /^\./.test(id) && P.as[rel(path.resolve(path.dirname(from), id))]; return to ? path.join(JS, to) : null; } }],
  });
  const cut = (_, { getModuleInfo }) => {
    // the browser's own order: depth first, a module after everything it imports
    const order = [], seen = new Set(), root = [...bundle.watchFiles].find(f => rel(f) === "app.js"), stack = [[root, 0]]; seen.add(root);
    while (stack.length) { const top = stack[stack.length - 1], deps = getModuleInfo(top[0]).importedIds; if (top[1] < deps.length) { const d = deps[top[1]++]; if (!seen.has(d) && !getModuleInfo(d).isExternal) { seen.add(d); stack.push([d, 0]); } } else { order.push(top[0]); stack.pop(); } }
    // a cycle can't be cut: where does the furthest import back into the list reach?
    const at = new Map(order.map((id, i) => [id, i])), until = order.map((id, i) => Math.max(i, ...getModuleInfo(id).importedIds.map(d => at.get(d) ?? -1)));
    const cutHere = id => parseInt(sha(rel(id)).slice(0, 8), 16) % ONE_IN === 0; let mine = [], size = 0, open = 0; const used = new Set();
    order.forEach((id, i) => { mine.push(id); size += getModuleInfo(id).code.length; open = Math.max(open, until[i]);
      if (open <= i && (i === order.length - 1 || (size > MIN && cutHere(id)) || size > MAX)) { let n = rel(mine[mine.length - 1]).replace(/^features\//, "").replace(/\.js$/, "").replace(/[^\w]+/g, "-"); if (used.has(n)) n += "-2"; used.add(n); for (const m of mine) name.set(m, n); mine = []; size = 0; } });
    name.order = order;
  };
  const { output } = await bundle.generate({ format: "es", chunkFileNames: "[name].js", entryFileNames: "[name].js", minifyInternalExports: false, hoistTransitiveImports: false, generatedCode: { constBindings: true },
    manualChunks: (id, api) => { if (!name.size) cut(id, api); return name.get(id); } });
  await bundle.close();
  const told = P.story ? [] : name.order.filter(STORY); if (told.length) throw new Error(`pack: the game imports a file of Story Mode (${rel(told[0])}): it would be in the iPhone app`);
  // nothing may need a LATER chunk: that would change the order the game's files run in
  const chunks = output.filter(o => o.type === "chunk"), pos = new Map(); [...new Set(name.order.map(m => name.get(m)))].forEach((n, i) => pos.set(n + ".js", i));
  for (const c of chunks) for (const d of c.imports) if (pos.has(c.fileName) && pos.get(d) > pos.get(c.fileName)) throw new Error(`pack: ${c.fileName} needs ${d}, which runs after it`);
  const ran = chunks.filter(c => pos.has(c.fileName)).sort((a, b) => pos.get(a.fileName) - pos.get(b.fileName)).flatMap(c => c.moduleIds), odd = name.order.findIndex((m, i) => m !== ran[i]);
  if (odd >= 0 || ran.length !== name.order.length) throw new Error(`pack: ${rel(name.order[odd] || ran[ran.length - 1])} would run at another moment than in 3d/js`);
  fs.mkdirSync(OUT, { recursive: true });
  const made = []; let raw = 0;
  await Promise.all(chunks.map(async c => {
    const { code } = await esbuild.transform(c.code, { loader: "js", format: "esm", target: "es2022", minifyWhitespace: true, minifySyntax: true, charset: "utf8", legalComments: "none", sourcefile: c.fileName });
    const n = c.fileName.replace(/\.js$/, ""), file = `${n}.${sha(code).slice(0, 10)}.js`; if (!fs.existsSync(path.join(OUT, file))) fs.writeFileSync(path.join(OUT, file), code); made.push([n, file]); raw += code.length; }));
  made.sort((a, b) => (pos.get(a[0] + ".js") ?? 999) - (pos.get(b[0] + ".js") ?? 999));
  const files = made.map(m => m[1]), builds = [{ at: Date.now(), files }, ...liveBuilds().filter(b => b.files.join() !== files.join())], live = new Set(builds.flatMap(b => b.files));
  for (const f of fs.readdirSync(OUT)) if (f.endsWith(".js") && !live.has(f)) fs.unlinkSync(path.join(OUT, f));
  fs.writeFileSync(BUILD, JSON.stringify({ "//": "made by scripts/pack.js from 3d/js: never edit", key, builds }, null, 1) + "\n"); setMap(made);
  console.log(`pack, ${P.name}: ${name.order.length} files → ${made.length} chunks, ${(raw / 1e6).toFixed(1)} MB, in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

/** Two landings built the pack at once: theirs will do, it's built again right after the merge. */
function settle() {
  const git = (...a) => execFileSync("git", a, { cwd: ROOT }).toString().trim(), bad = git("diff", "--name-only", "--diff-filter=U").split("\n").filter(Boolean);
  for (const f of bad) {
    if (f.startsWith("3d/play/")) { try { git("checkout", "--theirs", "--", f); git("add", "--", f); } catch (e) { git("rm", "-q", "--cached", "--ignore-unmatch", "--", f); fs.rmSync(path.join(ROOT, f), { force: true }); } }
    else if (f === GAME.html || f === FIVE.html) { const p = path.join(ROOT, f), s = fs.readFileSync(p, "utf8").replace(/<<<<<<< [^\n]*\n([^\n]*\n)=======\n([^\n]*\n)>>>>>>> [^\n]*\n/g, (m, a, b) => a.startsWith("{\"imports\"") && b.startsWith("{\"imports\"") ? b : m); fs.writeFileSync(p, s); if (!/^<<<<<<< /m.test(s)) git("add", "--", f); }
  }
  const left = git("diff", "--name-only", "--diff-filter=U"); if (left) console.error("pack: conflicts that are yours to resolve:\n" + left); return left ? 1 : 0;
}

const both = async fn => { let r = 0; for (const p of [GAME, FIVE]) { page(p); r = (await fn()) || r; } return r; };
if (process.argv.includes("--check")) both(check).then(r => process.exit(r));
else if (process.argv.includes("--settle")) process.exit(settle());
else if (process.argv.includes("--off")) { for (const p of [FIVE, GAME]) { page(p); setMap([]); fs.rmSync(OUT, { recursive: true, force: true }); } for (const p of [GAME, FIVE]) { page(p); fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(BUILD, JSON.stringify({ off: true }) + "\n"); } console.log("pack: off, players load 3d/js file by file"); }
else both(async () => { if (check(true)) await build(); }).catch(e => { console.error(e); process.exit(1); });
