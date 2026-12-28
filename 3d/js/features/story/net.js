// features/story/net.js — A FILE IS ASKED FOR AGAIN before anybody hears of it: a site answers 503 now and then, a phone goes through a tunnel. Every file of the story comes through here (test storynet).
//   const r = await ask(url)   a whole answer (its body is here already), also a 404; throws only when the line itself is dead after the last try      const r = await need(url)   the same, but anything that isn't the file throws
const PAUSES = [500, 1500, 4000], sleep = ms => new Promise(r => setTimeout(r, ms));
/** worth another try: the site is busy or broken for a moment. A 404 isn't. */
const busy = s => s >= 500 || s === 429 || s === 408;
export async function ask(url, alive = () => true) {
    for (let n = 0; ; n++) {
        const last = n >= PAUSES.length || !alive();
        try { const r = await fetch(url, n ? { cache: "reload" } : undefined); if (!busy(r.status) || last) { const type = r.headers.get("content-type"), body = await r.arrayBuffer(); return new Response(body, { status: r.status, headers: type ? { "content-type": type } : {} }); } } catch (e) { if (last) throw e; }
        await sleep(PAUSES[n]);
    }
}
export async function need(url, alive) { const r = await ask(url, alive); if (!r.ok) throw Object.assign(new Error(`${r.status} ${url}`), { gone: r.status === 404 }); return r; }
/** A piece of code that didn't arrive: the same patience. again(() => its import) */
export async function again(fn) { for (let n = 0; ; n++) try { return await fn(); } catch (e) { if (n >= PAUSES.length) throw e; await sleep(PAUSES[n]); } }
