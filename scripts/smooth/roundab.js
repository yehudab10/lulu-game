// The iPad's round (scripts/perfroute.js, leg "ipad") on this machine: main as it was, then this checkout. For a GitHub machine, where nobody else is counting.
const { spawnSync, spawn } = require("child_process"), fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "../..");
const sh = c => { const r = spawnSync("bash", ["-c", c], { cwd: ROOT, encoding: "utf8" }); if (r.status) throw new Error(c.slice(0, 80) + ": " + (r.stderr || "").slice(-400)); return r.stdout; };
exports.base = rev => {
  const B = path.join(process.env.RUNNER_TEMP || "/tmp", "lulu-base"); sh(`rm -rf ${B}; mkdir -p ${B}/3d ${B}/scripts; git cat-file -e ${rev}^{commit} 2>/dev/null || git fetch -q --depth 1 origin ${rev}; git archive ${rev} 3d/js 3d/index.html 3d/style3d.css | tar x -C ${B}`);
  sh(`for f in 3d/*; do [ -e ${B}/$f ] || ln -s $PWD/$f ${B}/$f; done; for f in *; do [ -e ${B}/$f ] || ln -s $PWD/$f ${B}/$f; done; for f in scripts/*; do [ -e ${B}/$f ] || ln -s $PWD/$f ${B}/$f; done; rm ${B}/scripts/perfroute.js; cp scripts/perfroute.js ${B}/scripts/`); return B; };
exports.run = (root, tag, env = {}) => new Promise(res => { let s = ""; const out = path.join(ROOT, "smoke-shots", "round"); fs.mkdirSync(out, { recursive: true });
  const c = spawn(process.execPath, [path.join(root, "scripts/perfroute.js")], { cwd: root, env: Object.assign({}, process.env, { PERFROUTE_LEGS: "ipad", PERFROUTE_PR: "0.3", PERFROUTE_BUSY: "1", PERFROUTE_OUT: path.join(out, tag + ".json") }, env) });
  for (const p of [c.stdout, c.stderr]) p.on("data", d => { s += d; }); c.on("close", () => { fs.writeFileSync(path.join(out, tag + ".log"), s); res(s); }); });
