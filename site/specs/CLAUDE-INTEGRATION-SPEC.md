# Claude Integration Specification — Interstitium Labs

**Status:** DRAFT — architecture documentation, not a functioning integration.
**Date:** 2026-10-11
**Owner:** Interstitium Labs (Noah / Genesis civilization)
**Source:** Anthropic platform documentation (docs.platform.claude.com), user-supplied,
distilled and contradiction-checked. This file contains no Anthropic documentation
verbatim; it records decisions, constraints, and build requirements for Interstitium Labs.

## Status legend

| Marker | Meaning |
|---|---|
| DECIDED | Agreed architecture. Build to this. |
| PROPOSED | Recommended default, not yet approved or built. |
| BLOCKED | Cannot proceed until the named prerequisite (usually a P0 security item) is done. |
| NOT IMPLEMENTED | Documented capability with no Interstitium implementation. |
| NOT CONFIGURED | No credentials, billing, model access, or deployment state exists. |

Anything marked PROPOSED / BLOCKED / NOT IMPLEMENTED / NOT CONFIGURED must never be
described to the user as working. The standing completion standard applies:
code written is not completion; only a verified live endpoint counts.

## 1. Architecture decision (DECIDED)

**Primary surface: Direct Claude API** (`https://api.anthropic.com/v1/messages`).

Rationale: the desired capability set — Advisor, Batches API, Models API, Skills API,
Files API, MCP connector, structured outputs, server-side fallback, diagnostics,
browser use, tool search, programmatic tool calling, code execution — is only
available together on the Direct API. Every other surface drops at least one
required capability (see §2).

**Secondary route (PROPOSED):** Bedrock Mantle as an AWS-bound fallback for
Messages-compatible traffic only. It lacks Files, Skills, MCP connector, structured
outputs, batches, Models/Admin APIs, and server-side fallback, so it can only serve
plain chat/tool-use workloads.

**Model catalog freshness (DECIDED):** never hardcode the model list. The in-worker
35-model catalog predates several model families named in current docs
(Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable 5.1, Mythos 5.1, Fable 5, Mythos 5,
Mythos Preview, Opus 4.6–4.8, Sonnet 4.6). Refresh the catalog from the Models API
(`capabilities` fields, including `capabilities.thinking.types.disabled.supported`)
and treat any hardcoded list as stale after 30 days.

## 2. Deployment-surface capability matrix

Seven surfaces are tracked because recent docs distinguish **Claude Platform on AWS**
from Bedrock legacy. "Yes" = documented support, not Interstitium availability —
every surface below is NOT CONFIGURED (no credentials, billing, or model access
established for any of them).

| Capability | Direct API | Foundry (Azure-hosted) | Foundry (Anthropic-hosted) | Vertex / Google Agent Platform | Bedrock legacy | Bedrock Mantle | Claude Platform on AWS |
|---|---|---|---|---|---|---|---|
| Messages + tool use | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Thinking (adaptive) | Yes | Partial | Partial | Partial | Partial | Partial | Yes |
| Strict tool use | Yes | — | — | — | — | — | Yes |
| Programmatic tool calling | Yes | No | Yes | No | No | No | Yes |
| Tool search (regex/BM25) | Yes | No | — | No | No | No | Yes |
| Code execution | Yes | No | Yes | No | No | No | Yes |
| Browser use | Yes | No | — | Yes | No | No | — |
| Web search / web fetch (20260318) | Yes | Basic only | Yes | Basic search only / No fetch | No | No | Yes |
| Files API | Yes | No | Yes | No | No | No | Yes |
| Skills API | Yes | No | — | No | No | No | Yes |
| MCP connector | Yes | No | — | No | No | No | — |
| Batches API | Yes | No | — | No | No | No | Yes |
| Models / Admin API | Yes | No | — | No | No | No | — |
| Structured outputs | Yes | — | — | — | — | No | — |
| Server-side fallback | Yes | No | — | No | No | No | — |
| Advisor | Yes | No | — | — | — | — | — |

"—" = not documented for that surface; treat as unsupported until verified via the
Models API, never as "probably works."

Key deltas from the earlier (pre-20260318) matrix, reconciled 2026-10-11:
- Web search/fetch versions `20260318` add `response_inclusion: "excluded"` and
  dynamic filtering via code execution (non-ZDR by default).
- Azure-hosted Foundry supports only *basic* web search/fetch versions.
- Anthropic-hosted Foundry supports Files, code execution, programmatic calling,
  and newer web tools — but no Interstitium resource, deployment, or auth exists there.
- Google supports browser use and basic web search; not web fetch, Files, Skills,
  MCP connector, batches, or Models/Admin APIs.
- Bedrock legacy: no web search/fetch at all; Converse visual PDF analysis requires citations.
- Claude Platform on AWS correction (2026-10-11): launched 2026-05-11; supports
  Messages, Files, Batches, Managed Agents, Skills, code execution, and tools.
  Matrix updated accordingly — earlier "—" cells for Files/Skills/Batches were stale.
- Files API and Skills API reached GA 2026-08-19 (was beta in earlier docs).
- Microsoft Foundry distinction preserved: Azure-hosted vs Anthropic-hosted are
  separate columns; do not collapse them — capability and data-boundary differences remain.

## 3. Mandatory enforcement chokepoint (P0-2) — Claude-specific requirements (DECIDED)

One chokepoint authorizes **every** model call and **every** tool execution —
Direct API requests, programmatic calls from code execution, batch tool results,
and server-tool continuations. Claude features that interact with the chokepoint:

1. **Strict mode is not a security boundary.** `strict: true` guarantees schema
   conformance via grammar-constrained sampling; it does not authorize the call.
   The chokepoint still validates tool, principal, payload, session, approval, and policy.
2. **`allowed_callers` is guidance, not a boundary.** Programmatic tool calling
   (`allowed_callers: ["code_execution_20260120"]`) constrains *which* caller may
   invoke a tool, but every programmatic call must still pass the chokepoint with
   the originating `server_tool_use` `tool_id` attached for audit lineage.
3. **Parallel batches multiply the enforcement surface.** Each `tool_use` block in
   a batch is authorized independently. A denied member returns `is_error: true`
   with a policy explanation; the rest of the batch proceeds only if the tools are
   independent (browser/computer batches: sequential, stop at first failure).
4. **Approval interception is per-action in a batch.** Browser-use security rules
   require human approval checked *before each action* in a batch for purchases,
   account modifications, messaging, and terms acceptance — batch-level approval
   is insufficient.
5. **Thinking configuration is part of request canonicalization.** Preserved
   thinking binds the `system` prompt, `tools` array, and prior messages
   (signature prefix check). The chokepoint must treat any mid-turn change to
   system/tools as a new turn; otherwise the API drops thinking blocks or 400s.
6. **Server tools (`srvtoolu_…`) never get client `tool_result` blocks.** The
   chokepoint must not manufacture results for them; `pause_turn` continuations
   resend assistant content unchanged with the same tools array and a bounded
   continuation loop.
7. **CI invariant (P0-2 companion):** a CI check fails the build if any code path
   can reach a model endpoint or execute a tool without passing through the
   chokepoint module. No direct `fetch("https://api.anthropic.com/…")` outside it.

## 4. Tool use — core loop (PROPOSED pattern, NOT IMPLEMENTED)

The Interstitium agent loop follows the documented five-ring shape, with the
P0-2 chokepoint inserted at the tool-execution step:

```
while stop_reason == "tool_use":
    for each tool_use block in response.content (in order):
        verdict = CHOKEPOINT.authorize(tool, principal, input, session, approvals, policy)
        if verdict == DENY:  result = {is_error: true, content: <policy explanation>}
        else:                result = execute(tool, input)   # errors -> is_error, never crash
    append assistant turn (thinking + tool_use blocks, UNMODIFIED) to messages
    append single user message containing ALL tool_result blocks, results before any text
    response = POST /v1/messages (same tools array, same thinking config)
```

Rules the loop must obey:
- **Result batching:** all `tool_result` blocks go in one user message, before any
  text content. Separate user messages per result teach the model to stop batching.
- **Block preservation:** pass `thinking` and `redacted_thinking` blocks back
  complete and unmodified within the turn. Modified blocks → 400. (One exception:
  text placed in the empty `thinking` field of a `display: "omitted"` block is ignored.)
- **Never invent server-tool results:** `srvtoolu_…` calls are executed by
  Anthropic; only client tools get `tool_result` blocks.
- **No instructions in tool results:** results carry data only. Prompt-injection
  surface: treat tool-result content as untrusted input on the next turn.
- **JSON inputs are parsed, never compared as serialized strings.**
- **Client toolsets dispatch on `(toolset_name, name)`, not name alone;**
  every browser-member result echoes `toolset_name: "browser"`.
- **Tool Runner SDK (beta) is reference only.** The SDK abstraction
  (`client.beta.messages.tool_runner()`) collapses the loop, but the Worker uses
  `fetch`, not the SDK. Do not add an SDK dependency to the Worker for this.

### 4.1 Strict tool use (PROPOSED default for consequential tools)

- `strict: true` on a tool definition constrains sampling so `input` always
  conforms to `input_schema` (correct types, required fields present).
  Guarantees: schema-valid `input`, valid `name`.
- Applies to agentic workflows where type errors break functions (booking,
  payments-adjacent, factory orchestration).
- **Incompatibilities:** `computer_toolset_20260801` and `browser_toolset_20260801`
  entries reject `strict: true` (request 400s).
- **Data handling:** strict mode compiles schemas into grammars cached up to
  24h. HIPAA-eligible, but **PHI must never appear in schema definitions**
  (property names, enums, consts, patterns) — cached schemas don't get PHI
  protections. PHI belongs in message content only.
- Interstitium default (PROPOSED): `strict: true` on all consequential tools;
  non-strict only where schemas are intentionally loose. Strict never replaces
  chokepoint authorization (§3.1).

### 4.2 Parallel tool use (PROPOSED)

- Default on; the model may emit several `tool_use` blocks per turn.
- Execution order is the application's choice: concurrent for independent
  read-only calls, sequential for side effects / shared state / ordering needs.
- Computer/browser batches are stricter: run sequentially in order, stop at first
  failure; every skipped call returns `is_error: true` with the exact text
  `Not executed: an earlier action in this turn failed.`
- **Disabling:** `disable_parallel_tool_use: true` lives **inside `tool_choice`**,
  not top-level. With `type: "auto"` → at most one call per turn (may still answer
  in text). With `type: "any"`/`"tool"` → exactly one call — but Opus 5.5,
  Sonnet 5.5, Fable 5.1, and Mythos 5.1 do not support `any`/`tool` at all (400).
- Prompting: a system-prompt batching instruction increases parallelism
  (`<use_parallel_tool_calls>` pattern documented); per-message prompts
  ("check X and Y simultaneously") work for one-offs.
- Fable 5.1 issues fewer parallel calls in long agent loops; add the batching
  instruction for custom coding-agent harnesses.
- Troubleshooting order: (1) result formatting (single user message),
  (2) stronger prompting, (3) measure avg tools/message (should exceed 1.0),
  (4) declare independence requirements in the system prompt for dependent calls.
- Interstitium note: parallelism is a cost/latency win but each parallel call is
  a separate authorization and budget event. Default PROPOSED: allow parallel for
  read-only tools; force sequential (`disable_parallel_tool_use`) for any batch
  containing a consequential tool until per-action approval UX exists.

### 4.3 Programmatic tool calling (BLOCKED — post-P0 candidate)

- GA, non-ZDR. Requires `code_execution_20260120` or later.
- Tools opt in via `allowed_callers: ["code_execution_20260120"]`; calls return
  `caller.type: "code_execution_20260120"` linked to the originating
  `server_tool_use` via `tool_id`.
- While code is paused: return a user message with **only** `tool_result` blocks,
  all pending results together, same container ID, same tools array.
- Pending calls time out ~4 min; idle containers reclaimed ~5 min.
- Intermediate results do **not** enter Claude's context — only final code output
  does. Strong fit: fan-out, filtering, aggregation, search-heavy work. Weak fit:
  small/sequential flows needing model reasoning between calls.
- **Incompatible with:** strict tool schemas, forced programmatic `tool_choice`,
  `disable_parallel_tool_use: true`, recursive `$ref` schemas, MCP connector
  tools, computer use, browser use.
- Interstitium position: candidate only after P0 (identity, chokepoint, egress),
  initially read-only/non-consequential tools only. `allowed_callers` is NOT a
  security boundary (§3.2).

### 4.4 Tool search for large catalogs (PROPOSED, post-P0)

- Server-side regex (`tool_search_tool_regex_20251119`) and BM25
  (`tool_search_tool_bm25_20251119`) variants; documented >85% definition
  reduction in large-tool setups. Deferred definitions never enter model context
  (though full definitions are still sent in the API request).
- Constraints: ≥1 tool stays non-deferred; the search tool itself must not be
  deferred; max 10,000 deferred tools; search default 5 matches, limit 1–10,000.
- `defer_loading: true` cannot coexist with `cache_control` on the same tool.
- Deferred tools preserve prompt-cache prefixes; do not manufacture
  `tool_result` for built-in `srvtoolu_…` search results.
- Interstitium fit: the 25-agent civilization's catalog is the motivating case.
  PROPOSED default: ~3–5 frequently used tools loaded, specialists deferred,
  BM25 variant for natural-language discovery. Post-P0 only.

### 4.5 Prompt caching for tools (PROPOSED)

- Put `cache_control: {"type": "ephemeral"}` on the last immediately loaded tool
  to cache the tool-definition prefix. Deferred tools are excluded (appear later
  as inline `tool_reference` blocks).
- Hierarchy: tools → system → messages. Tool-definition changes invalidate all
  levels. Web search/citation changes invalidate system + messages. `tool_choice`,
  parallel-use setting, image presence, thinking config, and effort changes can
  invalidate message caches.
- Server-tool results get automatic 5-minute breakpoints only when caching is
  already enabled.
- Interstitium default (PROPOSED): stable immediately loaded core tools +
  deferred specialists. Caching reduces **cost**, not context-window occupancy —
  do not present it as a context saver.

## 5. Thinking (PROPOSED configuration; NOT IMPLEMENTED)

### 5.1 Configuration model

Current-generation models think adaptively by default or one parameter away.
`thinking.type` values: `"adaptive"` (model decides depth), `"enabled"` +
`budget_tokens` (manual extended thinking; deprecated on 4.6/4.7),
`"between_tools"` (Sonnet 5.5 only — up-front thinking off, progress updates kept),
`"disabled"` (only where supported; Opus 5.5 / Fable 5.1 / Mythos 5.1 / Fable 5 /
Mythos 5 / Mythos Preview reject it with 400).

- **Effort is separate from thinking.** `effort` controls whole-response work
  budget (which in adaptive mode includes thinking depth). Never pass
  `"adaptive"` as an effort value. Cost/latency lever: lower `effort` first;
  hard spend ceiling: `max_tokens` (strict limit; effort is soft guidance).
- **Display** (`"summarized"` / `"omitted"` / `"updates"`-beta) controls whether
  thinking text is returned. `display` defaults to `"omitted"` on current models.
  `"omitted"` reduces time-to-first-text-token when streaming, not cost —
  thinking tokens are billed as output either way and count toward `max_tokens`.
  What you see is always a *summary*; no setting returns raw chain of thought.
- **Sampling parameters:** non-default `temperature`/`top_p`/`top_k` → 400 on
  Fable 5.1, Mythos 5.1, Fable 5, Mythos 5, Mythos Preview, Opus 5.5, Opus 5,
  Opus 4.8/4.7, Sonnet 5.5, Sonnet 5, Haiku 5.5 (on these, even `top_p: 1` or
  `temperature`+`top_p` together at defaults 400s). Older models: restriction
  applies only while thinking is on.
- **Response prefill** is rejected (400) on 4.6+ models regardless of thinking.
- **Check support at runtime** via Models API
  `capabilities.thinking.types.disabled.supported` rather than hardcoding.

Interstitium defaults (PROPOSED): adaptive thinking, `display: "omitted"`
(latency), `display: "summarized"` only where the user explicitly wants to see
reasoning. `display: "updates"` (beta header `thinking-display-updates-2026-08-18`)
is the future agent-status-line mechanism — reconsider post-beta.

### 5.2 Thinking with tool use

- Manual extended thinking (`type: "enabled"`) supports only
  `tool_choice: {"type": "auto"}` or `{"type": "none"}`; forced tool use
  (`any`/`tool`) errors. Adaptive thinking supports forced tool use **except**
  on Opus 5.5, Sonnet 5.5, Fable 5.1, Mythos 5.1 (400 on every forced-use
  request) — there, use `auto` + strict mode or structured outputs instead.
  Where forced use is accepted, the response starts with the tool call and has
  no thinking block; to let the model think first, use `auto` and prompt for
  tool timing.
- **One assistant turn = the whole tool loop.** You cannot toggle thinking
  mid-turn; doing so silently disables thinking for that request (graceful
  degradation, no error). Toggle between turns. Toggling invalidates prompt
  caching.
- **Interleaved thinking** (reasoning between tool calls) is automatic with
  adaptive thinking on all supporting models; no beta header. Haiku 4.5 does
  not support it. Chaining tool calls does not require interleaving.
- **Progress updates** (Fable 5.1, Mythos 5.1, Opus 5.5, Sonnet 5.5, Fable 5):
  at most one per tool call, as its own `thinking` block with its own
  signature, immediately before the `tool_use`/`server_tool_use` block it
  introduces. Under `display: "updates"`, any thinking block with non-empty
  text is a progress update — render those, nothing else. Under `"summarized"`
  they are indistinguishable from reasoning; under `"omitted"` both are empty.
  Interrupted responses may end with a progress-update block whose text is
  exactly `This part of the response was interrupted before it finished.`
  Pass progress-update blocks back unchanged like any thinking block.
- **Disabled-thinking caveats:** with thinking off, Opus 5 can emit tool calls
  as plain text or leak internal XML tags (needs prompting mitigations);
  Haiku 5.5 with thinking off can skip a needed tool call when JSON output is
  also requested.

### 5.3 Preserved thinking and the prefix contract

Starting with Fable 5.1, every `thinking`/`redacted_thinking` block's signature
is verified for (a) producing model — each model reads its own blocks plus a
fixed set of others (cross-model matrix is directional and platform-dependent;
e.g. Fable 5.1 reads Opus 5/5.5 blocks, not vice versa); and (b) unchanged
prefix — `system`, `tools`, and all messages before the block must be byte-
identical, else the API 400s or drops blocks (behavior selectable via beta
header `thinking-binding-controls-2026-08-01` and
`block_binding.prefix_mismatch_behavior: "error" | "drop_block"`, with an
`input_transformations` array reporting dropped blocks).

- Sonnet 5.5 / Haiku 5.5 thinking blocks are additionally **account-bound**.
- Enforcement is default-on for accounts created ≥ 2026-08-31; older accounts
  only when the beta field is set. **Build append-only integrations regardless.**
- Replace history edits with the sanctioned features: mid-conversation system
  messages, `tool_addition`/`tool_removal` blocks, per-message `output_config`
  effort, server-side compaction and context editing.

Interstitium implications (DECIDED as constraints on the chokepoint):
- The chokepoint's dynamic tool injection must use `tool_addition` blocks, not
  request-body edits, or thinking validity breaks.
- Never strip or reorder thinking blocks to "save context" except via the
  `clear_thinking_20261015` context-editing strategy.
- Signatures are opaque; `redacted_thinking` (`data` field, no readable text)
  must be round-tripped like any thinking block — content-block filters must
  include both types.

### 5.4 Thinking, caching, and context

- Thinking/prompt-cache interaction: any thinking-config or resolved-effort
  change starts a new cache prefix. Thinking blocks are cached with tool results
  automatically on follow-up requests (counted as input tokens when read).
- **Keep-all models** (Opus 4.5+, Sonnet 4.6+, Haiku 5.5, Fable 5.1/5, Mythos
  5.1/5, Mythos Preview): prior turns' thinking stays in context and cache —
  budget context as ordinary history; reclaim with thinking-block clearing.
- **Last-turn-only models** (earlier Opus/Sonnet, Haiku ≤ 4.5): older thinking
  is stripped automatically once a non-tool-result user message arrives.
- Current-turn thinking always counts toward `max_tokens` and the context
  window. On 4.5+ models, input + `max_tokens` exceeding the window is accepted
  at request time and stops with `model_context_window_exceeded` at generation
  time; earlier models 400 at request time.
- Streaming: thinking arrives as `thinking_delta` events, then one
  `signature_delta` before `content_block_stop`. With `display: "omitted"`,
  deltas carry empty text (fast path to first text token). Reassemble with the
  SDK accumulator pattern, never manual delta concatenation.
- Long thinking sessions routinely exceed the 5-minute cache lifetime —
  PROPOSED: 1-hour cache duration for agentic workloads.

## 6. Stop reasons and fallback credit (NOT IMPLEMENTED)

### 6.1 Stop-reason handling (PROPOSED state machine)

`stop_reason` values: `end_turn`, `max_tokens`, `stop_sequence`, `tool_use`,
`pause_turn`, `refusal`, `model_context_window_exceeded`.

- `tool_use` → run the §4 loop.
- `pause_turn` → server-tool continuation: resend assistant content unchanged,
  same tools array, bounded continuation loop (never unbounded).
- `max_tokens` / `model_context_window_exceeded` / `stop_sequence` →
  continuation is a new turn; pass the assistant turn back unchanged and append
  a user message (with `tool_result` for each pending `tool_use`).
- `refusal` → surface the refusal category; on classifier refusals, the
  fallback-credit path (§6.2) may apply. Never silently retry a refusal with a
  reworded prompt to evade it.
- Eliciting internal reasoning as response text may be refused with
  `stop_details.category: "reasoning_extraction"` (Fable 5.1, Opus 5.5, Opus 5,
  Sonnet 5.5, Fable 5) — read thinking blocks instead of prompting for reasoning.

### 6.2 Fallback credit (NOT IMPLEMENTED; design constraint)

- Credit ID `fallback-credit-2026-07-01`; 5-minute expiry; scoped to the original
  organization/workspace/platform identity.
- Redeeming requires the request body **unchanged** — do not strip thinking
  blocks when redeeming.
- Never rerun completed server tools when redeeming.
- Interstitium: fallback redemption must go through the chokepoint like any
  other model call; the 5-minute expiry bounds retry loops.

## 7. Files API and PDFs (BLOCKED — post-P0)

- Files API is workspace-scoped: 500 MB/file, 1 TB/org, ~500 ops/min,
  1-hour–90-day expiry. Non-ZDR. Server-side user/file mappings required.
- PDF support: 32 MB/request, 600 pages / 1M context, 100 pages under 1M context.
- Retention/tenant-isolation rules (DECIDED as requirements):
  - One workspace per tenant; never share file IDs across tenants.
  - Expiry set to the minimum the workflow tolerates; explicit delete after use.
  - Code-execution containers: uploads via Files API `container_upload`;
    generated artifacts download via Files API; artifacts retained up to 30 days.
  - Generated image/audio/video may carry C2PA credentials; PDFs and office
    documents do not — do not claim provenance where the format lacks it.
- No Files/API key, workspace, or mapping exists. NOT CONFIGURED.

## 8. Skills (PROPOSED governance; NOT IMPLEMENTED)

- Skills are versioned capability bundles (SKILL.md + scripts). Governance
  requirements (DECIDED):
  - Every skill is pinned to a version/hash; unpinned skill loads are rejected.
  - Skill file writes go through the §10 text-editor contract (workspace-root
    allowlist, backups, exact-one-match replacement).
  - A skill's tools enter the catalog through the chokepoint; skills never
    bypass authorization.
  - Artifact workflow: skills that generate files (code execution outputs)
    land in the tenant workspace and are registered in the Library, never
    served from the container directly.
- No Skills API access exists. NOT CONFIGURED.

## 9. MCP — connector and server (EMERGENCY STATE)

**Live incident (2026-10-11):** `/api/mcp` accepted unauthenticated
`tools/call`. Emergency source patch disables `tools/call` (initialize,
tools/list, ping remain), but the deployment failed and **the live door is not
verified closed**. See `~/workspace/apex-audit/SECURITY-REVIEW-20261011.md`.

Claude MCP-connector rules to encode once P0 lands:
- **Pinning:** pin connector server name, version, and tool schemas; reject
  unpinned or silently-updated servers.
- **Allowlisting:** per-agent, per-tool, per-task server allowlist; deny by default.
- **Tunnel caveats:** tunneled/local MCP servers must be treated as untrusted
  network input — validate, sanitize, and never forward credentials.
- **Incompatibilities:** MCP connector tools cannot use programmatic tool
  calling (§4.3).
- OAuth for remote MCP servers follows the Secure Vault flow; tokens never in
  source, logs, or chat.
- Status: MCP client code exists in source; server endpoint exists but
  `tools/call` is emergency-disabled pending verified deployment. BLOCKED on P0.

## 10. Mid-conversation system messages (PROPOSED; NOT IMPLEMENTED)

- System prompts may be injected mid-conversation as `role: "system"` messages
  inside `messages` — the sanctioned replacement for editing history when new
  instructions or per-turn reminders are needed (preserves thinking validity,
  §5.3).
- Strict placement rules: system messages only where the API accepts them;
  never interleave inside a tool-use turn.
- Interstitium use (PROPOSED): per-turn policy reminders and principal context
  via mid-conversation system messages rather than rebuilding the system prompt.

## 11. Orchestration mode (PROPOSED — post-P0 candidate)

- Orchestration is an application pattern, not an API parameter: a coordinator
  model fans work out to subagents and aggregates results.
- Maps directly onto the Noah/Genesis civilization (19 agents): the orchestrator
  must route through the chokepoint for every subagent model call and tool use.
- Candidate only after P0 identity, chokepoint, budgets, and approvals exist.

## 12. Context management: cache diagnostics, compaction, editing (PROPOSED)

- **Cache diagnostics:** GA as of 2026-09-23 (no beta header required). Read
  `usage.cache_creation_input_tokens` / `cache_read_input_tokens` to verify
  breakpoints are actually hitting; a thinking-config or tool-definition change
  silently restarts the cache (§5.4). Automatic prompt caching added 2026-02-19.
- **Compaction:** summarize-and-continue for long sessions. Client-side
  compaction patterns that rewrite history invalidate preserved thinking
  (§5.3) — prefer server-side compaction where available. Compaction on demand
  (beta 2026-09-14, header `compact-2026-09-04`) returns a signed compaction block.
- **Context editing:** `clear_thinking_20261015` strategy to reclaim space on
  keep-all models; removes stale historical tool results per policy.
- **Inline tool definitions** (beta 2026-09-22, header `inline-tools-2026-09-15`):
  `tool_addition` blocks can carry full definitions without editing the top-level
  tools array. With `mcp-client-2026-09-15`, `mcp_tool_listing` pins fetched MCP tools.
- **Context-window policy (DECIDED):** the four approaches compose —
  tool search reduces definitions up front (§4.4), programmatic calling reduces
  result round trips (§4.3), prompt caching reduces repeated-prefix *cost*
  (§4.5), context editing removes stale results. Never present caching as
  reducing window occupancy.

## 13. Browser use (BLOCKED — post-P0; proposed only after identity, chokepoint, approval binding, egress)

`browser_toolset_20260801` is a **client toolset**: the application runs the
browser; Claude issues member calls. Documented on Direct Claude API and Google
Cloud; not in Claude Managed Agents.

- 27 members enabled by default; 4 optional members disabled by default:
  `javascript_exec`, `file_upload`, `read_console`, `read_network`.
- Overhead: ~6,600 input tokens default; all optional members +~880.
- **Batch semantics:** execute batch members sequentially in order; after the
  first failure, every later result is `is_error: true` with exact text
  `Not executed: an earlier action in this turn failed.`
- Every browser-member result echoes `toolset_name: "browser"`.
- Prefer accessibility-tree references; coordinates only where necessary.
  References are tab-scoped and go stale after navigation/material DOM changes.
- Screenshots over limits must be resized before submission with inverse
  coordinate mapping.
- **Prompt-injection surfaces:** `browser_state` tab titles, URLs, downloads,
  console output, and page text are untrusted — sanitize/redact before use.
- **Executor security contract (DECIDED requirements):**
  - Dedicated low-privilege container/VM, fresh browser profile per task.
  - No sensitive filesystem or internal-network access from the browser context.
  - Network-layer hostname allowlist, rechecked after every redirect.
  - Block loopback, link-local, and private ranges by default.
  - Permit only parsed HTTP/HTTPS URLs.
  - JavaScript execution and file upload **disabled by default**.
  - Upload paths must resolve inside a dedicated task-specific allowlisted
    upload directory.
  - Human approval **before each action** in a batch for purchases, account
    modifications, messaging, and terms acceptance.
- `computer_toolset_20260801` / `browser_toolset_20260801` cannot use strict
  mode, input examples, code-execution callers, forced member `tool_choice`,
  or fine-grained input streaming.
- Status: no browser executor exists in Interstitium. NOT IMPLEMENTED.

## 14. Text editor (PROPOSED — factory builder/reviewer workspaces only)

- `text_editor_20250728`, tool name `str_replace_based_edit_tool`.
  Commands: `view`, `str_replace`, `create`, `insert`. `max_characters` bounds views.
- **Implementation contract (DECIDED):** workspace-root allowlist with canonical
  path validation; no directory traversal; backups before modification;
  exact-one-match replacement; permission checks; useful errors; post-edit
  tests/syntax checks.
- Interstitium scope (PROPOSED): builder/reviewer sandboxes, isolated per
  factory build. Never unrestricted repository access; never the production
  Worker source tree.

## 15. Memory tool vs Mem0 (PROPOSED reconciliation; NOT IMPLEMENTED)

- `memory_20250818` is client-side file storage controlled by the application.
  Commands: `view`, `create`, `str_replace`, `insert`, `delete`, `rename`.
- `/memories` is a logical prefix — must map to tenant/session-scoped storage.
- Canonical path validation mandatory; reject traversal and deletion/renaming
  of the memory root. Size-cap, expiration-govern, strip secrets.
- **Reconciliation (PROPOSED, not final):** Mem0 remains the semantic/user-memory
  layer; Claude memory files become an agent recovery journal/checklist layer
  (initializer writes progress log + feature checklist; later sessions read them;
  each session records verified completion and remaining work). The "mark complete
  only after end-to-end verification" rule matches the standing completion standard.
- Mem0 itself is NOT CONFIGURED (no credentials); memory tool has no implementation.

## 16. Code execution (BLOCKED — post-P0 candidate)

- Versions: `code_execution_20250825` (Bash + files), `code_execution_20260120`
  (REPL persistence + programmatic tool calling), `code_execution_20260521`
  (same runtime + disclosed 90s per-cell limit).
- Runtime: Python 3.11, Linux x86-64, 5 GiB RAM / 5 GiB disk, 1 CPU, **no internet**.
- Container artifacts/outputs retained up to 30 days; **non-ZDR**.
- Files written to `$OUTPUT_DIR` return as Files API artifacts.
- **Distinguish the Anthropic sandbox from any client-side Bash/environment** —
  state is not shared. Never confuse the two in docs, UX, or audit trails.
- Interstitium role (PROPOSED): analysis, safe artifact generation, and test
  work on staged inputs — not production deployment, not arbitrary egress.
- Version selection (PROPOSED): `code_execution_20260521`, subject to Models API
  capability checks and P0 completion.

## 17. Web search, web fetch, server tools (BLOCKED — post-P0)

- Latest versions: `web_search_20260318`, `web_fetch_20260318`.
- Web search: citations always enabled; preserve `encrypted_content` and
  `encrypted_index` unchanged across turns. Documented price: $10/1,000 searches
  + tokens (verify against current pricing before budgeting).
- Web fetch: specific URLs and PDFs; citations optional; no per-tool charge
  beyond tokens (verify); JavaScript-rendered pages need browser use instead;
  `use_cache: false` only for explicitly fresh/rapidly changing content.
- `20260318` adds `response_inclusion: "excluded"` for completed dynamically
  filtered results. Dynamic filtering uses code execution and is **non-ZDR by
  default**; to preserve ZDR eligibility where applicable, set
  `allowed_callers: ["direct"]` (disables dynamic filtering).
- Server tools (`srvtoolu_…`): executed by Anthropic — never return client
  `tool_result` for them. `pause_turn` continuation resends assistant content
  unchanged, same tools, bounded loop. Mixed server+client emission: run client
  tools, send a user message with **only** all client `tool_result` blocks, the
  pending server tool resumes.
- Domain rules: ASCII-only allowlists; allow and block lists cannot coexist;
  request-level lists must stay within organization-level restrictions.
- **Web-fetch URL validation permits only prior-context URLs and retains
  residual exfiltration risk.** Interstitium stays stricter than provider
  defaults (DECIDED): deny-by-default egress, explicit allowlists per
  agent/tool/task, credential stripping, human approval for consequential
  operations. No web capability is configured.

## 18. Vision: preprocessing and coordinate mapping (PROPOSED)

- Preprocess screenshots before submission: resize over-limit images, then apply
  **inverse coordinate mapping** so model-returned coordinates align with the
  original frame.
- Coordinate references from browser/computer tools are tab-scoped and stale
  after navigation or material DOM changes — re-acquire, never cache across
  navigations.
- No vision pipeline exists in Interstitium. NOT IMPLEMENTED.

## 19. Embeddings (NOT IMPLEMENTED; candidate)

- **Anthropic offers no embedding model.** The documented partner is Voyage AI
  (MongoDB): `voyage-4-large` / `voyage-4` / `voyage-4-lite` (general),
  `voyage-code-4` (code), `voyage-context-4` (contextualized chunks, 120k tokens
  with auto-chunking), `voyage-multimodal-3.5` (text+image+video),
  domain models (`voyage-finance-2`, `voyage-law-2`), rerankers (`rerank-3`
  family). Matryoshka truncation + quantization (`int8`, `binary`) supported.
- Access: MongoDB Atlas model API key (`ai.mongodb.com`), `voyageai` Python
  package ≥ 0.3.7, or AWS Marketplace.
- Interstitium position (PROPOSED): candidate for curriculum semantic search and
  agent-memory retrieval. Requires: Voyage API key (NOT CONFIGURED), egress
  allowlist entry for `ai.mongodb.com` (BLOCKED on P0-3), and a tenant-isolation
  design for the vector store. Mem0's internal embedding choice must be
  reconciled before adopting Voyage to avoid double-vendoring.

## 20. Retention and ZDR classifications (DECIDED as policy inputs)

| Feature | Retention class |
|---|---|
| Messages / prompts / responses | Per API retention policy; ZDR-eligible on request where offered |
| Strict-mode compiled schemas | Cached up to 24h; **no PHI in schemas** |
| Code execution (all versions) | **Non-ZDR**; artifacts up to 30 days |
| Programmatic tool calling | **Non-ZDR** (inherits code execution) |
| Web search dynamic filtering | **Non-ZDR by default**; ZDR-eligible only with `allowed_callers: ["direct"]` |
| Files API | **Non-ZDR**; workspace-scoped, explicit expiry + delete |
| Thinking summaries (`display: summarized/updates`) | Billed at full thinking length; treat as model output for retention |
| Langfuse traces | **Metadata-only until redaction + consent** (P0-6); `input: null, output: null` |

## 21. Security prerequisites (P0 — BLOCKED until complete)

From `~/workspace/apex-audit/SECURITY-REVIEW-20261011.md`, in accepted order:

1. **P0-1:** Session identity; remove body `admin_token`; rotate `ADMIN_TOKEN`.
2. **P0-2:** One mandatory model/tool enforcement chokepoint (§3) + CI invariant.
3. **P0-3:** Deny-by-default egress allowlist.
4. **P0-4:** Approvals owner-session-only, payload-hash-bound, single-use, crypto IDs.
5. **P0-5:** Authenticate factory/status, policing/status, MCP; unguessable IDs.
6. **P0-6:** Langfuse metadata-only until redaction + consent.
7. Branch protection, CODEOWNERS, CI-only deployment, deploy-token removal from VM.
8. Fail-closed tool gating (Jev absent/exception → deny) — source-patched, deployment unverified.
9. Cloudflare request/Workers AI log inspection for prior `/api/mcp` abuse.

**Activation rule (DECIDED):** no external provider credential (Anthropic, Gemini,
Grok, Hugging Face, OpenRouter, Voyage, Mem0, Langfuse) is activated until P0-1
through P0-6 are implemented **and verified live**.

## 22. Not configured / not implemented inventory

- Anthropic API key: HELD in Secure Vault (`custom.anthropic`, connected 2026-10-11) — NOT in the Worker, NOT active. Activation blocked on P0-1..P0-6 per §21.
- No Gemini, Grok, Hugging Face, OpenRouter, Mem0, or Langfuse credentials.
- No Voyage AI key; no vector store.
- No Skills API, Files API, Batches API, or Models API usage.
- No MCP servers pinned or allowlisted; `/api/mcp` `tools/call` emergency-disabled.
- No browser/computer executor; no code-execution sandbox wired to any agent.
- No thinking configuration; no preserved-thinking handling; no fallback-credit flow.
- Provider logos exist in source (`docs/assets/providers/`) but are not verified deployed.

## 23. Deduplication and contradiction log

User-supplied documentation arrived with repetitions; each is recorded once in
this spec:

- Troubleshooting (tool use) — pasted 2×, no differences found.
- Browser use — pasted 2×, no differences found.
- Text editor — pasted 2×, no differences found.
- Cache diagnostics / compaction — pasted 2× earlier, no differences found.

Contradictions and version notes resolved 2026-10-11:

1. **Thinking configuration:** older docs use `type: "enabled"` + `budget_tokens`
   (extended thinking); current docs deprecate it on 4.6/4.7 in favor of
   `type: "adaptive"`, and 400 it on 5.x models. This spec uses adaptive.
2. **Model availability:** the in-worker 35-model catalog (2026-10-11) predates
   Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable 5.1, Mythos 5.1 and others named in
   current docs. Catalog must be refreshed from the Models API (§1).
3. **`disabled` thinking support** varies by model and effort level (table §5.1);
   never assume it is available — check `capabilities.thinking.types.disabled`.
4. **Forced tool use (`any`/`tool`)** is incompatible with manual extended
   thinking everywhere, and rejected outright on Opus 5.5 / Sonnet 5.5 /
   Fable 5.1 / Mythos 5.1. Earlier integrations assuming forced use will 400.
5. **Web search/fetch on Foundry/Google/Bedrock:** newer `20260318` docs narrow
   earlier broad claims — Azure-hosted Foundry = basic versions only; Google =
   basic search only, no fetch; Bedrock = neither. The matrix (§2) reflects the
   newer docs.
6. **MCP `tools/call` HTTP status:** the emergency patch comment says "returns
   403" but the code throws JSON-RPC `-32603`, which may surface as HTTP 200
   with a JSON-RPC error. Intended behavior must be corrected and verified live.
7. **ZDR scope:** code execution and programmatic calling are non-ZDR even where
   Messages is ZDR-eligible; dynamic web-search filtering is non-ZDR by default.
   Do not market any Claude-backed feature as "zero retention" without
   per-feature verification.
8. **Strict/tool-calling "security" language:** provider docs describe
   `strict` and `allowed_callers` as validation/guidance. This spec treats both
   as non-boundaries; the Interstitium chokepoint is the only authorization.

## 24. Managed Agents runtime surface (NOT IMPLEMENTED; candidate post-P0)

Managed Agents is a **distinct runtime surface**, not a replacement for the
Direct Messages API decision (§1). It replaces a hand-written Messages loop
with server-managed Agents/Sessions.

### 24.1 Core model

- Conversation history stored server-side (client does not rebuild message arrays).
- Built-in tools execute automatically in the Anthropic sandbox.
- Custom tools arrive as `agent.custom_tool_use` events; the client responds
  with `user.custom_tool_result`.
- Completion signaled by `session.status_idle` (event-driven via SSE).
- Agents and environments created once; sessions reuse **pinned agent versions**.
- Sessions are event-driven through SSE; the client handles the event loop.

### 24.2 What the client still owns

- Custom-tool **authorization and execution** — every custom tool call must
  still pass the §3 chokepoint before execution.
- Plan-mode separation, output styles and slash commands, turn counting,
  approval responses.
- Migration checklist (from the migration guide):
  1. Create environment with networking/runtime constraints.
  2. Port system prompt and tools to an agent definition.
  3. Replace custom loop with sessions/events.
  4. Upload/mount files as resources.
  5. Handle custom tools via event loop.
  6. Test before production.
- Model upgrades become **versioned agent-definition updates** and affect new
  sessions only.
- Managed Agents does **not** expose every Messages-level request field; it
  manages thinking and request-shape migration internally. Anything requiring
  §4/§5-level protocol control stays on Direct API.

### 24.3 Permission policies — critical caveat (DECIDED constraint)

Built-in tool permissions: `always_allow`, `always_ask`, `auto`
(`auto` added 2026-09-10).

- `auto` lets the platform evaluate "safe" calls and execute them **without
  reaching the client**.
- Therefore `auto` **cannot** replace the Interstitium chokepoint for
  consequential actions. Any Managed Agents use must configure `always_ask`
  or route through custom-tool interception so every consequential action
  remains interceptable and governed.
- Candidate only after P0, and only if this interception is verified.

### 24.4 Environments, networking, and context restrictions

- Environments carry networking/runtime constraints.
- `limited` networking applies `allowed_hosts` to web search/fetch.
- `web_fetch` only accepts URLs already present in **qualifying session context**
  — it cannot be pointed at arbitrary fresh URLs. This is stricter than Direct
  API web fetch and must be reflected in any allowlist design (P0-3).

### 24.5 Dynamic workflows (beta 2026-10-09)

- Header: `managed-agents-2026-04-01`.
- Agent setting: `multiagent: {"type":"multiagent_20261001","workflows":{"type":"enabled"}}`.
- Workflow runs execute **phased multi-agent programs in the background** and
  emit `workflow_run.*` events.
- Status: beta, NOT IMPLEMENTED in Interstitium, candidate only post-P0 under
  the same interception constraints as §24.3.

### 24.6 Sessions, budgets, memory, deployments

Documented Managed Agents capabilities (all NOT IMPLEMENTED, none configured):
- Session budgets, advisors, inference geography, GitHub-loaded skills,
  vault credentials, webhooks, memory stores, self-hosted sandboxes,
  scheduled deployments.
- `ant apply` (2026-09-03) for agents, environments, skills, memory stores,
  deployments; writes `claude-lock.json` (pinning artifact — aligns with the
  skill-pinning requirement in §8).
- **Inference hooks** (beta 2026-08-05, Claude Enterprise): organization
  security server can allow/deny prompts before inference. This resembles the
  desired chokepoint but **does not replace** Interstitium's own mandatory
  authorization layer (§3) — defense in depth only, never delegation.
- Workload Identity Federation (2026-05-04) — future auth path, NOT CONFIGURED.

## 25. Direct API vs Managed Agents vs hybrid (DECIDED)

**DECIDED:** Direct Claude API remains the primary integration surface (§1).
Managed Agents is a distinct candidate/runtime surface. Hybrid is PROPOSED,
not decided.

| Dimension | Direct Messages API | Managed Agents | Hybrid (PROPOSED) |
|---|---|---|---|
| Protocol control | Maximum: tool loop (§4), preserved thinking (§5.3), cache (§4.5/§12), fallback credit (§6.2), feature-level retention | Managed internally; not every Messages field exposed | Direct where control matters; Managed where delegation is safe |
| Execution ownership | Interstitium owns execution and the mandatory §3 chokepoint | Anthropic manages sessions, history, sandbox, built-in tools, workflows, budgets, memory, deployments, webhooks | Split by risk tier |
| Custom tools | Client executes; every call passes chokepoint | Arrive as `agent.custom_tool_use`; client still authorizes/executes | Same rule both sides |
| Built-in tools | Client runs browser/computer executors (§13) | Auto-execute in sandbox under `always_allow`/`always_ask`/`auto` | Managed only with `always_ask` or custom-tool interception |
| Consequential actions | Chokepoint + P0-4 approvals | `auto` may bypass client — **unacceptable** for consequential actions | Never use `auto` for consequential actions |
| Thinking | Full §5 configuration | Managed internally | Direct for reasoning-critical paths |
| Best fit | Noah/Genesis interactive civilization, tightly governed custom tools | Isolated background research/build workflows | PROPOSED: Direct for interactive civilization; Managed for isolated background workflows with `always_ask`/interception |

**Hybrid (PROPOSED, not decided):** Direct API for Noah/Genesis interactive
civilization and tightly governed custom tools; Managed Agents for isolated
background research/build workflows with `always_ask` or custom-tool
interception. Requires P0-1..P0-6 verified live first (§21), plus proof that
every consequential action remains interceptable.

## 26. Model lifecycle and release-note freshness (DECIDED policy)

### 26.1 Freshness policy

- Never hardcode model capabilities. Refresh from the Models API and treat any
  hardcoded list as stale after 30 days (§1).
- Use capability fields, not model-name assumptions:
  - `capabilities.server_tools` (2026-10-06): web search and code execution support.
  - `capabilities.thinking.types.disabled` (2026-10-05).
  - `line` field (2026-10-01) for model-family grouping.

### 26.2 Model updates folded 2026-10-11

- **Haiku 5.5** (2026-10-07): `claude-haiku-5-5`; 1M context, 128K output,
  adaptive thinking; available across Direct API, Bedrock, Claude Platform on
  AWS, Google Cloud, Microsoft Foundry. Breaking changes: no manual thinking
  budget, no non-default sampling, no prefill, preserved-thinking prefix
  binding, computer-tool version changes.
- **Opus 5.5** (2026-09-22): 1M context, 128K output, always-on adaptive
  thinking; release notes state $4/$20 per MTok — verify against current
  pricing before budgeting. No `thinking: disabled`, no manual thinking
  budget, no forced `tool_choice: any`/`tool`.
- **Sonnet 4.5** (`claude-sonnet-4-5-20250929`) retires 2026-11-30 — remove
  from catalog after retirement; do not accept it as a fallback target.
- Fable 5/5.1 and Mythos models require 30-day retention; unavailable under
  ZDR without express authorization — model-specific, not provider-wide (§27).
- Refusals in selected categories billed again from 2026-09-24 — budget
  refusal paths as billable.

## 27. Retention classification updates (DECIDED)

- Retention is **feature-specific**, never provider-wide. Do not treat the
  whole provider as ZDR.
- Dynamic filtering (web search), Files API, code execution, and programmatic
  tool calling are non-ZDR individually (§20); model-specific retention
  (Fable/Mythos 30-day) is per-model.
- Per-feature verification required before any "zero retention" claim.

## 28. Deduplication addendum (2026-10-11 update)

- Release notes and Managed Agents migration guide pasted once each;
  no internal duplication found.
- Matrix corrections (§2) supersede earlier "—" cells for Claude Platform on
  AWS (Files/Skills/Batches).
- Cache diagnostics GA (2026-09-23) supersedes earlier beta-header requirement.
- Files/Skills GA (2026-08-19) supersedes earlier beta status.

---
*End of spec (updated 2026-10-11 — release notes + Managed Agents migration
folded in as §§24–28; Direct API primary status preserved). Next actions:
verify emergency MCP deployment (§9), complete P0 (§21), then implement §4
loop behind the §3 chokepoint before any provider activation.*
