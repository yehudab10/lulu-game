// meshopt-packed .glb clips -> plain .glb (one buffer), so moves.py can read them.  node unpack.mjs <three dir> <in dir> <out dir> name,name,…
import fs from "fs"; import path from "path";
const [three, src, out, names] = process.argv.slice(2);
const { MeshoptDecoder: D } = await import(path.join(three, "examples/jsm/libs/meshopt_decoder.module.js")); await D.ready; fs.mkdirSync(out, { recursive: true });
for (const n of names.split(",")) {
    const b = fs.readFileSync(path.join(src, n + ".glb")), jl = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jl)), bin = b.subarray(28 + jl), parts = []; let off = 0;
    for (const v of j.bufferViews) {
        const e = v.extensions && v.extensions.EXT_meshopt_compression; let d;
        if (e) { d = new Uint8Array(e.count * e.byteStride); D.decodeGltfBuffer(d, e.count, e.byteStride, bin.subarray(e.byteOffset || 0, (e.byteOffset || 0) + e.byteLength), e.mode, e.filter); v.byteStride = e.byteStride; } else d = bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
        const p = (4 - d.length % 4) % 4; parts.push(Buffer.from(d), Buffer.alloc(p)); v.byteOffset = off; v.byteLength = d.length; v.buffer = 0; off += d.length + p; delete v.extensions;
    }
    j.buffers = [{ byteLength: off }]; delete j.extensionsRequired; let js = Buffer.from(JSON.stringify(j)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]);
    const h = Buffer.alloc(20); h.write("glTF", 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + js.length + off, 8); h.writeUInt32LE(js.length, 12); h.write("JSON", 16); const c = Buffer.alloc(8); c.writeUInt32LE(off, 0); c.write("BIN\0", 4); fs.writeFileSync(path.join(out, n + ".glb"), Buffer.concat([h, js, c, ...parts]));
}
