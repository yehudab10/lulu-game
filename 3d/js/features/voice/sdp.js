// features/voice/sdp.js — A CALL'S PAPERS, SMALL AND STRICT. A browser's own description of a call is 2–4 KB of text; two friends need six things from it
// (who, a password, a fingerprint, which side starts, and how to reach me). `pack` takes those out, `check` lets only those shapes in, `unpack` writes a
// fresh description around them. So a message is ~300 bytes (the relay's events carry 512), and nothing a friend's page sends is ever fed to the browser
// as text: only checked fields. Voice only, Opus only, with silence not sent (DTX) and ~28 kbit/s at most.
export const KBPS = 28;
const UF = /^[A-Za-z0-9+/]{4,32}$/, PW = /^[A-Za-z0-9+/]{22,64}$/, FP = /^[0-9A-F]{64}$/, MID = /^[A-Za-z0-9]{1,4}$/;
const IP4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/, IP6 = /^[0-9a-f:]{3,39}$/i, MDNS = /^[0-9a-f-]{8,40}\.local$/i;
const okIp = a => { const m = IP4.exec(a); return m ? m.slice(1).every(x => +x < 256) : MDNS.test(a) || (a.includes(":") && IP6.test(a)); };
const KIND = { h: "host", s: "srflx", p: "prflx", r: "relay" }, SHORT = { host: "h", srflx: "s", prflx: "p", relay: "r" };
export const MAX_WAYS = 8;

/** The ways to reach me, the useful ones first: every kind gets a place (a laptop with ten networks must not push out the one that works). */
function pick(list) {
    const by = { r: [], s: [], h: [], p: [] };
    for (const c of list) if (!by[c[3]].some(o => o[0] === c[0] && o[1] === c[1])) by[c[3]].push(c);
    for (const k in by) by[k].sort((a, b) => b[2] - a[2]);
    return [...by.r.slice(0, 2), ...by.s.slice(0, 2), ...by.h.slice(0, 4), ...by.p.slice(0, 1)].slice(0, MAX_WAYS);
}
/** The browser's description → { u, w, f, s, m, t, c } or null. */
export function pack(sdp) {
    const one = re => { const m = re.exec(sdp); return m ? m[1].trim() : ""; };
    const o = { u: one(/^a=ice-ufrag:(.+)$/m), w: one(/^a=ice-pwd:(.+)$/m), f: one(/^a=fingerprint:sha-256 (.+)$/im).replace(/:/g, "").toUpperCase(),
        s: { actpass: "b", active: "a", passive: "p" }[one(/^a=setup:(.+)$/m)] || "", m: one(/^a=mid:(.+)$/m) || "0", t: +one(/^a=rtpmap:(\d+) opus\/48000/im) };
    const list = [];
    for (const m of sdp.matchAll(/^a=candidate:\S+ 1 udp (\d+) (\S+) (\d+) typ (host|srflx|prflx|relay)/gim)) list.push([m[2], +m[3], +m[1], SHORT[m[4].toLowerCase()]]);
    o.c = pick(list);
    return check(o);
}
/** Only what we know, in the shape we know it → a clean copy, or null. */
export function check(o) {
    if (!o || typeof o !== "object") return null;
    const S = v => (typeof v === "string" ? v : "");
    if (!UF.test(S(o.u)) || !PW.test(S(o.w)) || !FP.test(S(o.f)) || !MID.test(S(o.m)) || !["a", "p", "b"].includes(o.s)) return null;
    if (!Number.isInteger(o.t) || o.t < 96 || o.t > 127 || !Array.isArray(o.c) || o.c.length > MAX_WAYS) return null;
    const c = [];
    for (const x of o.c) {
        if (!Array.isArray(x) || typeof x[0] !== "string" || !okIp(x[0]) || !Number.isInteger(x[1]) || x[1] < 1 || x[1] > 65535 || !Number.isInteger(x[2]) || x[2] < 1 || x[2] > 2147483647 || !Object.hasOwn(KIND, x[3])) return null;
        c.push([x[0], x[1], x[2], x[3]]);
    }
    return { u: o.u, w: o.w, f: o.f, s: o.s, m: o.m, t: o.t, c };
}
/** …→ a whole description the browser takes. v = its version number (rises with every new one of the same call). */
export function unpack(o, v = 1) {
    const L = ["v=0", `o=- 4611731400430051336 ${v} IN IP4 127.0.0.1`, "s=-", "t=0 0", `a=group:BUNDLE ${o.m}`, `m=audio 9 UDP/TLS/RTP/SAVPF ${o.t}`, "c=IN IP4 0.0.0.0", "a=rtcp:9 IN IP4 0.0.0.0",
        `a=ice-ufrag:${o.u}`, `a=ice-pwd:${o.w}`, `a=fingerprint:sha-256 ${o.f.match(/../g).join(":")}`, `a=setup:${{ a: "active", p: "passive", b: "actpass" }[o.s]}`, `a=mid:${o.m}`, "a=sendrecv", "a=rtcp-mux",
        `a=rtpmap:${o.t} opus/48000/2`, `a=fmtp:${o.t} minptime=10;useinbandfec=1;usedtx=1;stereo=0;maxaveragebitrate=${KBPS * 1000}`];
    o.c.forEach((c, i) => L.push(`a=candidate:${i + 1} 1 udp ${c[2]} ${c[0]} ${c[1]} typ ${KIND[c[3]]}${c[3] === "h" ? "" : " raddr 0.0.0.0 rport 0"}`));
    L.push("a=end-of-candidates");
    return L.join("\r\n") + "\r\n";
}
