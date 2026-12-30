// features/fivemin/waits.js — WHAT A SCENE WAITS FOR, in the story's own time: a pause stops it, and a scene that's gone leaves whoever waits waiting.
//   const Z = waits();  await Z.wait(2) · await Z.when(() => done, 14) → true, or false after 14 s · await Z.over(3, k => …) k runs from 0 to 1, softly · once a frame Z.tick(dt)
const ease = k => (k = Math.min(1, Math.max(0, k)), k * k * (3 - 2 * k));
export function waits() {
    const L = [], when = (fn, max = 1e9) => new Promise(res => L.push({ fn, max, t: 0, res })), Z = {
        when, wait: s => when(() => false, s), over: (sec, f) => { let t = 0; return when(dt => { t += dt || 0; f(ease(t / sec), t); return t >= sec; }); },
        tick(dt) { for (const q of [...L]) { q.t += dt; const r = q.fn(dt); if (r || q.t >= q.max) { L.splice(L.indexOf(q), 1); q.res(!!r); } } },
    }; return Z;
}
