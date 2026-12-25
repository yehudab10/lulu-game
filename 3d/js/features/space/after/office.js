// features/space/after/office.js: 📎 the offices that have an opinion: the Bureau's Office of Up (whoever sneaked aboard), Nebech Mutual (a policy that pays nothing and says so), and what the town makes of her (react's facts, the paper).
import { ctx } from "../../../core/ctx.js";
import { saveSoon, wallet } from "../../../core/save.js";
import * as H from "../../../hud.js";
import { OFFICES } from "../../feds/board.js";
import { TELL } from "../../react/data.js";
import * as R from "./rules.js";
import { OFFICE as O, NEBECH as N } from "./after-data.js";
import { P } from "./people.js";

const post = (W, msg) => { try { if (ctx.phone && ctx.phone.inbox) ctx.phone.inbox.post({ from: W.from, emoji: W.emoji, color: W.color, msg, need: true }); } catch (e) { /* no phone */ } };
const row = i => Math.min(2, Math.max(0, i - 1));
/** Their picture of it: a capsule, the seats as they count them, one too many, two arrows, a clip. */
const svg = n => `<svg viewBox="0 0 300 120" style="width:100%;display:block;border-radius:10px"><rect width="300" height="120" fill="#E9DCC0"/><rect x="16" y="12" width="268" height="96" rx="4" fill="#FBF6E8" stroke="#C9B78E"/><path d="M40 92c-8-34 8-62 38-66 30 4 46 32 38 66z" fill="#F6EEDC" stroke="#23303A" stroke-width="2.4"/><path d="M39 74h78" stroke="#D8432E" stroke-width="7"/>${[0, 1, 2, 3].map(i => `<circle cx="${56 + i * 15}" cy="58" r="5.4" fill="${i === 3 ? "none" : "#2F8F8B"}" stroke="${i === 3 ? "#C62828" : "#23303A"}" stroke-width="2" ${i === 3 ? 'stroke-dasharray="3 2"' : ""}/>`).join("")}<text x="146" y="46" font-family="Fredoka, Arial" font-size="17" fill="#23303A">On the list: 3</text><text x="146" y="70" font-family="Fredoka, Arial" font-size="17" fill="#C62828">In the seats: 4</text>${Array.from({ length: Math.min(4, n) }, (_, i) => `<path d="M${152 + i * 26} 98V82m-6 7 6-8 6 8" stroke="#546E7A" stroke-width="3" fill="none"/>`).join("")}<path d="M262 8v26a6 6 0 0 1-12 0V12a4 4 0 0 1 8 0v20" stroke="#8A8F98" stroke-width="2.4" fill="none"/></svg>`;
export function wire() {
    TELL.kinds["space:home"] = "was away for the afternoon and came home with grass on her shoes"; TELL.kinds["space:stow"] = "was somewhere she had no ticket for";      // (no word of where: this one travels, and somebody in Jerusalem reads it)
    OFFICES.push({ id: "up", on: () => !P.quiet() && R.open(P.S.file, P.now()), icon: O.emoji, title: O.title, sub: () => O.sub[row(P.S.file.n)], html: () => `${svg(P.S.file.n)}<div class="lp-note" style="margin-top:10px"><b>${O.from}</b><br>${O.page[row(P.S.file.n)]}</div><p class="lp-fine">${O.way}</p>` });
    if (ctx.phone && ctx.phone.add) ctx.phone.add({ kind: "notice", id: "space-policy", order: 64, head: N.from, headIcon: N.emoji, visible: () => !P.quiet() && insured() && ["offer", "on"].includes(P.S.pol.st), row: () => ({ icon: N.emoji, color: N.color, title: P.S.pol.st === "on" ? N.rowOn : N.row, sub: P.S.pol.st === "on" ? N.subOn : N.sub(R.premium(P.S.pol.n)) }), render: page });
}
const insured = () => { try { return !!(ctx.insure && ctx.insure.on); } catch (e) { return false; } };
function page(el, api) {
    const S = P.S.pol, n = R.premium(S.n), fine = `<p class="lp-fine">${N.fine.join("<br>")}</p>`, head = `<div class="lp-note"><b>${N.who}</b><br>${S.st === "on" ? N.on : S.st === "no" ? "…Suit yourself. We'll worry anyway." : S.n ? N.dear(n) + " " + N.letter(n) : N.letter(n)}</div>`; el.innerHTML = head + (S.st === "offer" ? fine + `<button class="btn lp-row" data-sign="1"><span class="lp-av">✍️</span><span class="lp-tx"><b>${N.sign(n)}</b></span></button><button class="btn lp-row" data-no="1"><span class="lp-av">🤷‍♀️</span><span class="lp-tx"><b>${N.no}</b></span></button>` : "");
    const on = (q, f) => el.querySelectorAll(q).forEach(b => b.addEventListener("click", f)); on("[data-sign]", () => { const r = sign(); if (!r) H.toast(N.poor); page(el, api); }); on("[data-no]", () => { S.st = "no"; S.no = P.S.n; saveSoon(); page(el, api); });
}
/** She signs: one trip, up and down. A sink: nothing ever comes back but a letter. */
export function sign() { const S = P.S.pol, n = R.premium(S.n); if (S.st !== "offer" || !wallet.spend(n)) return false; S.st = "on"; saveSoon(); return n; }

/** She's home: who writes, who files, what sticks. */
export function home(l) {
    const S = P.S, f = R.filed(S.file, l.kind, P.now()); if (f === "letter") post(O, O.letter); else if (f === "over") post(O, O.over);
    if (insured()) { if (S.pol.st === "on") { post(N, R.refusal(l, S.pol.n)); S.pol.n++; S.pol.st = "offer"; } else if (S.pol.st === "" || (S.pol.st === "no" && S.n - S.pol.no >= 5)) S.pol.st = "offer"; }
    // what the town makes of it: somebody who shows up for work, or somebody who shows up; a second time without a ticket is a story in the paper with her name on it (power's own door: it costs her a little and it fades)
    try { if (ctx.react && ctx.react.did) { if (l.kind === "stow") ctx.react.did("space:stow", { crooked: 1, wild: 1 }, ["grossman"]); else ctx.react.did("space:home", l.kind === "crew" || l.kind === "captain" ? { trusted: 1 } : { wild: 1 }, ["kvetchman", "gold"]); } } catch (e) { console.warn("[space] react", e); }
    if (f === "more") try { if (ctx.power && ctx.power.scandal) ctx.power.scandal({ size: 1, src: "up", head: O.scandal }); } catch (e) { console.warn("[space] paper", e); }
    saveSoon(); return f;
}
