// core/labels.js — 🏷️ ONE WAY TO WRITE IT (ci/polish-connect): prices and people, on a choice (dialog.js) and on the ✋ line (hud.js › prompt).
// PRICES (moved out of dialog.js). A label says what it costs at its end:
// "A knish · 4 💰" (or "· 4": on a button a bare number after a dot is a price, so never write a COUNT that way: "Tops + coats (5)").
// What the player sees is a drawn coin + the number, on a choice (dialog.js) and on the ✋ line (hud.js › prompt); the characters
// themselves stay in the page as hidden text, for screen readers and the tests.
// PEOPLE. A ✋ on somebody says "Talk to Mordy", never just "Mordy": write the label "💬 Mordy" and the line does the rest.
import { icon } from "./icons.js";
const ESC = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const COIN = "💰";
const NUM = "~?[\\d][\\d,.]*[kK]?(?:\\s?[–-]\\s?[\\d][\\d,.]*[kK]?)?";      // ("125–175 💰": a range is one price)
// "(💰12 fine, no strike)", "(costs 💰45)", "(~💰40)", "(💰 500 coins)" — a bracket around ONE coin amount (an optional <small>)
const RX_PAREN = new RegExp(`(?:<small>\\s*)?\\(([^()<]*?)([+−-]?)(?:${COIN}\\s?(${NUM})|(${NUM})\\s?${COIN})([^()<]*?)\\)(?:\\s*</small>)?`, "u");
// "Buy it — 1,200 💰", "Rugelach · 💰3", "Sell — +40 💰" at the end
const RX_TAIL = new RegExp(`\\s*(?:[—–·:|-]\\s*|\\s)([+−-]?)(?:${COIN}\\s?(${NUM})|(${NUM})\\s?${COIN})\\s*((?:</small>|</b>)*)\\s*$`, "u");
// "Order a seltzer · 2" (the hotel / plane bars: a bare number after a dot is a price)
const RX_DOT = /\s+·\s+(\d[\d,]*)\s*$/u;
const WORDS_GONE = /\b(costs?|coins?|for|of|price|pay)\b/giu;
function chipHtml(orig, sign, n, words) {
    const sub = String(words || "").replace(WORDS_GONE, "").replace(/^[\s,;:·—–-]+|[\s,;:·—–-]+$/g, "").replace(/\s{2,}/g, " ");
    const plus = sign === "+";
    return `<span class="dl-chip${plus ? " plus" : ""}"><span class="dl-amt" data-n="${ESC((plus ? "+" : "") + n)}">${icon("coin")}</span>` +
        (sub ? `<span class="dl-sub" data-l="${ESC(sub.replace(/<[^>]*>/g, ""))}"></span>` : "") + `<span class="dl-vh">${orig}</span></span>`;
}
/** Pull ONE coin price out of a choice / line (HTML) → { rest, chip } (chip "" when there's none, or more than one). */
export function coinChip(html, dot, make = chipHtml) {
    if (typeof html !== "string") return { rest: String(html == null ? "" : html), chip: "" };
    const count = (html.match(/💰/gu) || []).length;
    if (count === 1) {
        let m = html.match(RX_PAREN);
        if (m) return { rest: html.slice(0, m.index) + html.slice(m.index + m[0].length), chip: make(m[0], m[2], m[3] || m[4], `${m[1]} ${m[5]}`), at: m.index };
        m = html.match(RX_TAIL);
        if (m) return { rest: html.slice(0, m.index) + (m[4] || ""), chip: make(m[0].replace(/(<\/small>|<\/b>)+\s*$/, ""), m[1], m[2] || m[3], ""), at: m.index };
    } else if (count === 0 && dot) {
        const m = html.match(RX_DOT);
        if (m && !/<[^>]*$/.test(html.slice(0, m.index))) return { rest: html.slice(0, m.index), chip: make(m[0], "", m[1], ""), at: m.index };
    }
    return { rest: html, chip: "" };
}
const VERB = /^(talk|say|ask|chat|just|something|never|stay|not|call|tell|listen|hear|wake|help|thank)\b/i;
const SOMEBODY = /^((?:\s|<[^>]*>[^<]*<\/[a-z]+>|<[^>]*>)*)💬\s+([\s\S]+)$/u;
/** The ✋ line as she reads it: "💬 Mordy" → "💬 Talk to Mordy"; its price as a coin + the number, in the line's own type. */
export function promptLabel(html) {
    if (typeof html !== "string") return html;
    const p = html.match(SOMEBODY);
    if (p && !VERB.test(p[2])) html = `${p[1]}💬 ${/[a-z]/.test(p[2].replace(/<[^>]*>/g, "")) ? "Talk to" : "TALK TO"} ${/[a-z]/.test(p[2].replace(/<[^>]*>/g, "")) ? p[2].replace(/^(The|A|An|Your)\b/, w => w.toLowerCase()) : p[2]}`;
    let star = "";
    const { rest, chip } = coinChip(html.replace(/\s*⭐\s*$/u, m => ((star = m.trimEnd()), "")), true, (orig, sign, n, words) => {
        const sub = String(words || "").replace(WORDS_GONE, "").trim();
        return ` <span class="pr-price" data-n="${ESC(sign + n + (sub ? " " + sub : ""))}">${icon("coin")}</span><span class="ic-vh">${orig}</span>`;
    });
    return chip ? rest + star + chip : html;
}
