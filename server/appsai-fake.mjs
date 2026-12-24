// A PRETEND writer for "Describe it" (server/appsai.mjs), for tests and the local relay: it asks nobody, it costs nothing.
// What it does is said by the sentence itself: "bad once" · "bad always" · "slow" (1.5 s) · "very slow" (7 s) · "never" · "refuse" · "cut once" · "cut always" · "cant" · "down" ·
// "trip" (runs, trips when pressed) · "rude" (a rude word in the app) · "junk" (not the three fields). Anything else: a small app that works.
export const calls = [];
export const USAGE = { input_tokens: 200, output_tokens: 3000, cache_read_input_tokens: 7000, cache_creation_input_tokens: 0 };
export const good = (name = "Tap Counter", colour = "#4A90D9") => `app "${name}"
icon "hand" "${colour}"
about "Counts your taps and keeps the best."

var n = 0

screen main
  text n, "huge center"
  button "Tap me", "primary" do
    n = n + 1
  end
  button "Start over", "quiet" do
    n = 0
  end
end
`;
const said = (o, usage = USAGE) => ({ stop: "end_turn", usage, content: [{ type: "thinking", thinking: "", signature: "x" }, { type: "text", text: typeof o === "string" ? o : JSON.stringify(Object.assign({ can: true, source: "", why: "" }, o)) }] });
export async function write(messages, { signal, set }) {
  calls.push({ messages: JSON.parse(JSON.stringify(messages)), set });
  const first = String(messages[0].content), wish = (/<wish>([\s\S]*)<\/wish>/.exec(first) || [])[1] || "", second = messages.length > 1 || /Keep the app under/.test(first), draft = /<draft>/.test(first);
  const wait = (ms) => new Promise((r, j) => { const h = setTimeout(r, ms); if (signal) { const stop = () => { clearTimeout(h); j(Object.assign(new Error("gone"), { kind: "gone" })); }; if (signal.aborted) stop(); else signal.addEventListener("abort", stop); } });
  await wait(/very slow/.test(wish) ? 7000 : /slow/.test(wish) ? 1500 : /never/.test(wish) ? 600000 : 20);
  if (/down/.test(wish)) throw Object.assign(new Error("busy"), { kind: "busy", status: 529 });
  if (/refuse/.test(wish)) return { stop: "refusal", usage: { input_tokens: 200, output_tokens: 1 }, content: [] };
  if (/cut always/.test(wish) || (/cut once/.test(wish) && !second)) return { stop: "max_tokens", usage: { ...USAGE, output_tokens: set.maxOut }, content: [{ type: "text", text: '{"can":true,"source":"app' }] };
  if (/cant/.test(wish)) return said({ can: false, why: "An app can't call a real taxi." });
  if (/junk/.test(wish)) return said("here is your app!");
  if (/rude/.test(wish)) return said({ source: good().replace("Tap me", "Oh shit") });
  if (/trip/.test(wish)) return said({ source: good().replace("n = n + 1", "n = n + \"1\"") });
  if (/bad always/.test(wish) || (/bad once/.test(wish) && !second)) return said({ source: good().replace("n = n + 1", "n = m + 1") });
  return said({ source: draft ? good("Tap Counter 2", "#C264B8") : good() });
}
