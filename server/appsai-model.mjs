// Shared Road — ✍️ THE ONE PLACE THAT TALKS TO THE MODEL (roadmap 63 stage 4, ci/appdescribe). Anthropic's own library (@anthropic-ai/sdk):
// it runs in a Worker as it is, adds about 115 KB (zipped) to a script of 100, and does the retry, the time-out and the error kinds that
// would otherwise be written here by hand. It is asked for only when there is a key AND somebody describes an app: a relay without the
// key, the local one and the tests never load it.
//
// THE KEY is the Worker's secret ANTHROPIC_API_KEY: the owner sets it in Cloudflare, nobody else has it. It is never in this repository
// (public), never in an answer, never in a log line. Without it `keyed()` is false and the feature says it is off.
//
//   createWriter(key) → { keyed(), write(messages, { signal, set }) → { stop, content, usage } }      throws an Error with .kind =
//      "busy" (their side is full or down) · "gone" (she stopped it) · "slow" (no answer in time: it may have cost) · "set" (our request or key)
import { INSTRUCTIONS, SHAPE } from "./appsai-sheet.mjs";

export function createWriter(key) {
  let lib = null, client = null, of = "";
  const get = () => String((key && key()) || "");
  async function write(messages, { signal, set }) {
    const k = get(); if (!k) throw Object.assign(new Error("off"), { kind: "set" });
    if (!lib) lib = await import("@anthropic-ai/sdk");
    const Anthropic = lib.default;
    if (!client || of !== k) { client = new Anthropic({ apiKey: k, maxRetries: set.retries, timeout: set.waitMs, logLevel: "off" }); of = k; }
    try {
      const m = await client.messages.create({
        model: set.model, max_tokens: set.maxOut,
        output_config: { effort: set.effort, format: { type: "json_schema", schema: SHAPE } },
        system: [{ type: "text", text: INSTRUCTIONS, cache_control: { type: "ephemeral", ttl: set.cache } }],
        messages,
      }, { signal });
      return { stop: m.stop_reason, content: m.content, usage: m.usage };
    } catch (e) {
      // (only the kind goes on: the library's message can quote the request)
      const kind = e instanceof Anthropic.APIUserAbortError ? "gone" : e instanceof Anthropic.APIConnectionTimeoutError ? "slow"
        : e instanceof Anthropic.RateLimitError || e instanceof Anthropic.InternalServerError || e instanceof Anthropic.APIConnectionError ? "busy" : "set";
      throw Object.assign(new Error(kind), { kind, status: e && e.status });
    }
  }
  return { keyed: () => !!get(), write };
}
