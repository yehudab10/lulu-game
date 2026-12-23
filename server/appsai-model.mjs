// Shared Road — ✍️ THE ONE PLACE THAT TALKS TO THE MODEL (roadmap 63 stage 4, ci/appdescribe). Anthropic's own library (@anthropic-ai/sdk):
// it runs in a Worker as it is, adds about 115 KB (zipped) to the script, and does the sign-in, the retry, the time-out and the error kinds
// that would otherwise be written here by hand. It is asked for only when the ids below are there AND somebody describes an app.
//
// THERE IS NO KEY. The relay signs in as itself (relay-id.mjs): it hands the library a signed note, the library trades it at
// /v1/oauth/token for a pass of a few minutes, keeps that in memory, renews it before it ends and once more if it is refused. What it needs are
// IDS, set in Cloudflare as secrets of the Worker (they open nothing by themselves, but they are the owner's: not in this public repository, not
// in an answer, not in a log):  ANTHROPIC_FEDERATION_RULE_ID (fdrl_…) · ANTHROPIC_ORGANIZATION_ID · and, only if the rule covers more than one
// workspace, ANTHROPIC_WORKSPACE_ID (wrkspc_…) · ANTHROPIC_SERVICE_ACCOUNT_ID (svac_…) is optional.
// Without them `keyed()` is false and the feature says it is off. (A secret ANTHROPIC_API_KEY works too, when there are no ids.)
//
//   createWriter({ env() → the Worker's secrets, note() → a signed note, api? }) → { keyed(), write(messages, { signal, set }) → { stop, content, usage } }
//      write throws an Error with .kind = "busy" (their side is full or down) · "gone" (she stopped it) · "slow" (no answer in time: it may have
//      cost) · "set" (our request, or the sign-in, was refused)
import { INSTRUCTIONS, SHAPE } from "./appsai-sheet.mjs";

export const API = "https://api.anthropic.com";
export function createWriter({ env, note, api = API }) {
  let lib = null, client = null, of = "";
  const ids = () => { const e = (env && env()) || {}, s = (k) => String(e[k] || "").trim(); return { rule: s("ANTHROPIC_FEDERATION_RULE_ID"), org: s("ANTHROPIC_ORGANIZATION_ID"), sa: s("ANTHROPIC_SERVICE_ACCOUNT_ID"), ws: s("ANTHROPIC_WORKSPACE_ID"), key: s("ANTHROPIC_API_KEY") }; };
  const signs = (I) => !!(I.rule && I.org && note), keyed = () => { const I = ids(); return signs(I) || !!I.key; };
  async function make(set) {
    const I = ids(); if (!signs(I) && !I.key) throw Object.assign(new Error("off"), { kind: "set" });
    const now = JSON.stringify([I, set.retries, set.waitMs]); if (client && of === now) return lib.default;
    if (!lib) lib = await import("@anthropic-ai/sdk");
    const o = { baseURL: api, maxRetries: set.retries, timeout: set.waitMs, logLevel: "off" };
    if (signs(I)) {
      const { oidcFederationProvider } = await import("@anthropic-ai/sdk/lib/credentials/oidc-federation");
      o.credentials = oidcFederationProvider({ identityTokenProvider: note, federationRuleId: I.rule, organizationId: I.org, serviceAccountId: I.sa || undefined, workspaceId: I.ws || undefined, baseURL: api, fetch: (...a) => fetch(...a) });
    } else o.apiKey = I.key;
    client = new lib.default(o); of = now; return lib.default;
  }
  async function write(messages, { signal, set }) {
    const Anthropic = await make(set);
    try {
      const m = await client.messages.create({
        model: set.model, max_tokens: set.maxOut,
        output_config: { effort: set.effort, format: { type: "json_schema", schema: SHAPE } },
        system: [{ type: "text", text: INSTRUCTIONS, cache_control: { type: "ephemeral", ttl: set.cache } }],
        messages,
      }, { signal });
      return { stop: m.stop_reason, content: m.content, usage: m.usage };
    } catch (e) {
      // (only the kind and the status go on: the library's message can quote the request)
      const kind = signal && signal.aborted || e instanceof Anthropic.APIUserAbortError ? "gone" : e instanceof Anthropic.APIConnectionTimeoutError ? "slow"
        : e instanceof Anthropic.RateLimitError || e instanceof Anthropic.InternalServerError || e instanceof Anthropic.APIConnectionError ? "busy" : "set";
      throw Object.assign(new Error(kind), { kind, status: e && (e.status || e.statusCode) });
    }
  }
  return { keyed, write };
}
