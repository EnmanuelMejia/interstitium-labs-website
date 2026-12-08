# Software Factory — Full Iteration Design

**Status:** DESIGN ONLY — no source files modified. For the P0-1 builder: this document
is the build spec; do not implement from memory, implement from this text.
**Date:** 2026-10-11
**Scope:** iterate the skeleton factory (`POST /api/factory/build`,
`GET /api/factory/status`) into a complete spec→design→build→test→review→deploy
pipeline on the Interstitium Labs worker (`docs/_worker.js`).

## Conventions (existing — reused, not reinvented)

| Concern | Existing primitive |
|---|---|
| Responses | `noahJson(obj, status, noahAllowedOrigin(request))` |
| Agent calls | `aiRunWithFallback(env, '<taskType>', messages, {max_tokens, temperature})` → `{reply, model, fallbackUsed, taskType, jevRouted}` |
| Budgets | `agentBudgetCheck(env, id)` → `{allowed, spent, budget}`; `agentBudgetSpend(env, id, tokens)`; `agentCircuitCheck(env, id)` → `{closed}`; `agentCircuitRecord(env, id, success)` |
| Approvals | `approvalRequest(env, action)` → `'apr-'+uuid` (KV `approval:<id>`, 24h TTL); `approvalStatus(env, id)`; decided via `POST /api/ai/approve {id, approve}` |
| Audit | `policingAudit(env, {type, ...})` (daily KV log, 30-day TTL) |
| Session | `readSession(request, env)` → `{email, ...}` or `null`; `GET /api/me` |
| Owner gate (P0-1) | `isOwner(request, env)` = session email ∈ `OWNER_EMAILS` \|\| `Authorization: Bearer ADMIN_TOKEN`; body/query `admin_token` → 400 `admin_token_retired` |
| Factory agents | `AI_AGENTS.{architect,builder,tester,reviewer,deployer}` with taskTypes `lab-gen, code, evaluate, evaluate, lab-gen` |
| KV | `env.IL_KV`; build records at `factory:<buildId>`, 7-day TTL |

---

## 1. Phase state machine

### 1.1 States

```
designed → building → testing → reviewing → ┬→ approved ──→ deploying ──→ deployed
                                            │                                              (terminal)
                                            └→ pending_approval → approved ─┘
                                                                 ↓ (deny)
                                                               failed (terminal)

Any state → cancelled (terminal, owner or requesting user)
Any phase error → failed (terminal, with failReason)
```

Terminal states: `deployed`, `failed`, `cancelled`. All other states accept
`POST /api/factory/advance` (subject to §2 preconditions) or `POST /api/factory/cancel`.

`building`, `testing`, `reviewing`, `deploying` are *in-progress* states: the worker
sets the state, runs the agent, stores the artifact, then moves to the next state —
all inside the single `advance` request. There is no background worker; the human
drives the pipeline by pressing Advance in the UI. (A cron-driven auto-advance is
deliberately out of scope: every phase transition is a human-visible decision.)

### 1.2 Transition table

| From | Via | To | Who |
|---|---|---|---|
| `designed` | advance | `building` → `testing` | owner, or requesting user (own learning-resource build) |
| `testing` | tester done | `reviewing` | (automatic within advance) |
| `reviewing` | reviewer done | `approved` (learning_resource) | automatic |
| `reviewing` | reviewer done | `pending_approval` (application) | automatic; `approvalId` = `approvalRequest({type:'factory_build_approve', buildId, kind, summary})` |
| `pending_approval` | `/api/ai/approve` approve | `approved` | owner session only (P0-4) |
| `pending_approval` | `/api/ai/approve` deny | `failed` (`failReason: 'approval_denied'`) | owner session only |
| `approved` | advance | `deploying` → `deploy_planned` | owner only |
| `deploy_planned` | approve deploy plan | `deploy_approved` | owner session only (`approvalId` = `approvalRequest({type:'factory_deploy_approve', ...})`, created when entering `deploy_planned`) |
| `deploy_approved` | human runs deploy script, then `confirm-deploy` | `deployed` | owner only; records `deployedEtag`, `previousEtag`, `deployedAt` |
| any non-terminal | cancel | `cancelled` | owner, or requesting user for own build |
| any | agent/KV error | `failed` | automatic; `failReason`, `failedPhase`, `failedAt` recorded |

Reviewer `REJECT` verdict → `failed` with `failReason: 'reviewer_rejected'` and the
required-changes list in the review artifact. A rejected build is terminal; the owner
starts a new build with a revised spec (no in-place rebuild loop — keeps the audit
trail honest).

### 1.3 KV schema — build record (`factory:<buildId>`, JSON, 7-day TTL, refreshed on every write)

```json
{
  "id": "build-<uuid>",
  "spec": "<first 1000 chars of spec>",
  "tier": "owner | user",
  "kind": "learning_resource | application",
  "classification": { "kind": "learning_resource | application", "method": "agent | keyword", "confidence": 0.0,
                      "model": "model-id | null" },
  "status": "designed | building | testing | reviewing | pending_approval | approved | deploying | deploy_planned | deploy_approved | deployed | failed | cancelled",
  "phaseHistory": [
    { "phase": "design", "status": "ok", "model": "model-id", "startedAt": "iso", "endedAt": "iso" },
    { "phase": "build",  "status": "ok", "model": "model-id", "startedAt": "iso", "endedAt": "iso", "artifactKey": "factory:<buildId>:artifacts:build" }
  ],
  "design": "<architect output text>",
  "designModel": "model-id",
  "requester": { "tier": "owner | user", "emailHash": "<sha256 hex of lowercase session email>" },
  "approvalId": "apr-<uuid> | null",
  "deployApprovalId": "apr-<uuid> | null",
  "deployedEtag": "<etag> | null",
  "previousEtag": "<etag> | null",
  "deployedAt": "iso | null",
  "failReason": "<string> | null",
  "failedPhase": "<phase> | null",
  "createdAt": "iso",
  "updatedAt": "iso"
}
```

`emailHash`: `crypto.subtle.digest('SHA-256', ...)` hex of the lowercase session email —
lets the owner correlate a user's builds without storing PII in the factory namespace.
Owner builds store the hash too (uniform shape).

### 1.4 KV schema — phase artifacts (`factory:<buildId>:artifacts:<phase>`, JSON, 7-day TTL)

`<phase>` ∈ `build`, `test`, `review`, `deploy_plan`. (The architect's design lives
inline on the build record, as today.)

```json
{
  "buildId": "build-<uuid>",
  "phase": "build | test | review | deploy_plan",
  "agent": "builder | tester | reviewer | deployer",
  "model": "model-id",
  "fallbackUsed": false,
  "structured": true,
  "output": { },
  "tokensUsed": 1234,
  "createdAt": "iso"
}
```

### 1.5 KV schema — build index (`factory:index`, JSON array, 7-day TTL, capped at 100)

```json
[ { "id": "build-<uuid>", "status": "deployed", "kind": "application",
    "tier": "owner", "createdAt": "iso", "updatedAt": "iso" } ]
```

Newest first. Rebuilt (not appended blindly): read, unshift/replace by id, slice(0,100), write.
The UI build list reads this key instead of scanning.

### 1.6 Concurrency note

KV is last-write-wins; two simultaneous `advance` calls could double-run a phase.
Mitigation chosen: phases are human-paced (UI button), and `advance` re-reads the
record + artifact keys immediately before running the agent — the second caller sees
the first caller's artifact key and takes the idempotent path (§2.6). A distributed
lease is deferred to P1; document the race, don't gold-plate it.

---

## 2. `POST /api/factory/advance`

### 2.1 Request / response shapes

Request:

```json
{ "buildId": "build-<uuid>" }
```

Response (phase executed):

```json
{ "ok": true, "buildId": "build-<uuid>", "from": "designed", "to": "testing",
  "phase": "build", "model": "model-id", "artifactKey": "factory:<buildId>:artifacts:build",
  "deduped": false, "next": "POST /api/factory/advance { buildId } to run the tester phase" }
```

Response (idempotent replay — phase already complete):

```json
{ "ok": true, "buildId": "build-<uuid>", "phase": "build", "deduped": true,
  "artifactKey": "factory:<buildId>:artifacts:build",
  "note": "Phase already complete; stored artifact returned." }
```

Errors: `400 buildId_required | invalid_transition | admin_token_retired`,
`401 unauthorized` (no session — P0-5), `403 forbidden` (not owner and not the
requesting user), `404 build_not_found`, `429 agent_budget_exhausted`,
`503 agent_circuit_open | store_unavailable | ai_unavailable`.

### 2.2 Precondition checks (in order, every call)

1. Parse body; `buildId` required → 400.
2. `sess = await readSession(request, env)`; none → 401. (P0-5)
3. Load `factory:<buildId>`; missing → 404.
4. Authorize: `await isOwner(request, env)` → allow. Else compare
   `sha256(sess.email)` to `record.requester.emailHash` **and** require
   `record.kind === 'learning_resource'` → allow; else 403.
   (Users may advance only their own learning-resource builds; full-app builds
   are owner-only end to end.)
5. `record.status` must be an advanceable state for the caller's tier
   (`designed`, `testing`, `reviewing`, `approved`); else 400 `invalid_transition`
   with `currentStatus` in the body.
6. Idempotency probe (§2.6) before spending budget.

### 2.3 Phase dispatch

`advance` maps current status → the phase to run:

| status | phase run | agent | taskType | max_tokens |
|---|---|---|---|---|
| `designed` | build | builder | `code` | 4000 |
| `testing` | test | tester | `evaluate` | 2500 |
| `reviewing` | review | reviewer | `evaluate` | 2500 |
| `approved` | deploy_plan | deployer | `lab-gen` | 2000 |

Per phase, in order:
1. `agentBudgetCheck(env, agent)` → `!allowed` → 429 (record untouched, audit logged).
2. `agentCircuitCheck(env, agent)` → `!closed` → 503 `agent_circuit_open`.
3. Set status to the in-progress state (`building`/`testing`/`reviewing`/`deploying`),
   write record, audit `factory_advance_start`.
4. Build the agent prompt (§2.4), call `aiRunWithFallback`, on throw →
   `agentCircuitRecord(env, agent, false)`, status `failed`, audit, 503.
5. On success: `agentBudgetSpend(env, agent, <estimate>)`, `agentCircuitRecord(env, agent, true)`,
   store artifact (§1.4), append `phaseHistory`, advance status per §1.2, audit
   `factory_advance_done`, write record + index.

Token estimate for spend: use `Math.ceil((promptChars + replyChars) / 4)` —
documented heuristic, consistent with the existing `agentBudgetSpend(env, 'architect', 2000)` call.

### 2.4 Agent prompts (contracts, not verbatim system prompts — those live in AI_AGENTS)

Each phase prompt = agent system prompt + a JSON-envelope instruction + phase inputs.
The envelope instruction (appended to every phase user message):

> `Return your output as a single JSON object. Do not wrap it in markdown fences.
>  If you cannot produce valid JSON, return plain text; it will be stored unstructured.`

**Builder** (`designed` → `testing`).
Input: `record.design`, `record.spec`, `record.kind`.
Expected output envelope:
```json
{ "filePlan": [ { "path": "docs/...", "purpose": "..." } ],
  "files":    [ { "path": "docs/...", "content": "..." } ],
  "notes": "...", "openQuestions": ["..."] }
```
`files[].path` must be inside the repo (`docs/`-relative, no `..`, no absolute paths) —
the builder agent is instructed; the worker re-validates before storing
(any violation → phase fails with `failReason: 'path_violation'`).

**Tester** (`testing` → `reviewing`).
Input: builder artifact (filePlan + files, truncated to 12k chars if huge).
Expected output envelope:
```json
{ "testPlan": ["..."], "edgeCases": ["..."],
  "findings": [ { "severity": "critical|major|minor", "issue": "...", "fix": "..." } ],
  "verdict": "pass | pass_with_notes | fail" }
```
Tester `fail` verdict does NOT fail the build; findings ride along to the reviewer.

**Reviewer** (`reviewing` → `approved` | `pending_approval` | `failed`).
Input: design + builder files + tester findings.
Expected output envelope:
```json
{ "verdict": "APPROVE | APPROVE_WITH_NOTES | REJECT",
  "security": ["..."], "quality": ["..."], "policy": ["..."],
  "requiredChanges": ["..."], "notes": "..." }
```
- `APPROVE`/`APPROVE_WITH_NOTES` → learning_resource → `approved`; application → `pending_approval` + `approvalRequest({type:'factory_build_approve', buildId, kind, summary: first 300 chars of notes})`.
- `REJECT` → `failed`, `failReason: 'reviewer_rejected'`, requiredChanges preserved.

**Deployer** (`approved` → `deploying` → `deploy_planned`). Owner only.
Input: all artifacts + record metadata.
Expected output envelope:
```json
{ "deploymentPlan": { "steps": ["..."] }, "envChecklist": ["..."],
  "rollbackPlan": ["..."], "verification": ["..."],
  "humanActions": ["..."], "estimatedRisk": "low | medium | high" }
```
The deployer NEVER executes anything. On completion the worker creates
`approvalRequest({type:'factory_deploy_approve', buildId, planSummary})` and sets
`deployApprovalId`; status → `deploy_planned`. The human approves via
`/api/ai/approve`, then runs the deploy script by hand.

### 2.5 Structured-output handling

Try `JSON.parse` on the agent reply (strip a single pair of ``` fences first —
cheap tolerance). On success: `structured: true`, store parsed object. On failure:
`structured: false`, store `{ "raw": reply }`, and for the reviewer phase, treat an
unparseable verdict as `REJECT` with `requiredChanges: ['reviewer output was not valid JSON — re-run review']`
(fail closed on the gate that matters; lenient elsewhere).

### 2.6 Idempotency

Before running an agent, `advance` reads `factory:<buildId>:artifacts:<phase>`.
If present → return the deduped response (§2.1) with the stored artifact summary
(`phase`, `model`, `createdAt`) — do NOT re-run the agent, do NOT re-spend budget.
This makes double-clicks and retries safe.

### 2.7 What `advance` never does

- Never edits the production worker source or deploys anything.
- Never advances past `reviewing` for application builds without a human approval.
- Never runs for `user` tier on `application` kind (403 at precondition 4).
- Never accepts `admin_token` in the body (400 `admin_token_retired`, per P0-1).

---

## 3. Approval integration

### 3.1 Approval points

| # | When | Type | Created by | Decided via |
|---|---|---|---|---|
| 1 | reviewer done, kind=application | `factory_build_approve` | `advance` (entering `pending_approval`) | `POST /api/ai/approve` (owner) |
| 2 | deployer done | `factory_deploy_approve` | `advance` (entering `deploy_planned`) | `POST /api/ai/approve` (owner) |
| 3 | rollback requested | `factory_rollback` | `POST /api/factory/rollback` | `POST /api/ai/approve` (owner) |

Action payloads (stored at `approval:<id>`, 24h TTL — existing shape):

```json
{ "type": "factory_build_approve", "buildId": "build-<uuid>",
  "kind": "application", "tier": "owner",
  "summary": "<first 300 chars of reviewer notes>",
  "artifactKey": "factory:<buildId>:artifacts:review" }
```

```json
{ "type": "factory_deploy_approve", "buildId": "build-<uuid>",
  "planSummary": "<first 300 chars of deployment plan steps>",
  "estimatedRisk": "low | medium | high",
  "artifactKey": "factory:<buildId>:artifacts:deploy_plan" }
```

### 3.2 Decision handling

The existing `/api/ai/approve` handler stays as-is; the factory adds a post-decision
hook. After the current approve/deny logic runs, if the approval action type starts
with `factory_`:

- `factory_build_approve` + approved → load build, require status `pending_approval`,
  set `approved`, clear nothing (keep `approvalId` for the audit trail), audit
  `factory_approval_decision`, write record + index.
- `factory_build_approve` + denied → status `failed`, `failReason: 'approval_denied'`.
- `factory_deploy_approve` + approved → status `deploy_approved`.
- `factory_deploy_approve` + denied → status stays `deploy_planned` (the plan can be
  revised; denial here is not terminal — document the asymmetry: code denial is
  terminal, deploy-plan denial is not).
- `factory_rollback` + approved → status `rollback_approved`; the human runs the
  redeploy command from the rollback response, then `confirm-rollback`.
- `factory_rollback` + denied → status back to `deployed`.

Stale-approval guard: if the build record's status is no longer the state that
requested the approval (e.g. cancelled meanwhile), the hook returns
400 `stale_approval` and changes nothing.

### 3.3 TTL mismatch (documented)

Approvals live 24h (`approval:<id>` TTL); build records live 7 days. An approval
left undecided for 24h simply expires — the build stays in `pending_approval` /
`deploy_planned` and the owner may re-request via a new `advance` call only if the
phase artifact still exists (it does — idempotent path returns the artifact, and a
`POST /api/factory/advance` on `pending_approval` with an expired approvalId
re-issues the approval). Spec this re-issue explicitly: precondition 5 allows
`pending_approval` + `deploy_planned` as "advanceable" for re-issuing expired
approvals only (no agent re-run).

---

## 4. Classification upgrade

### 4.1 `classifySpec(env, spec)` — agent first, keywords as fallback

```js
// returns { kind: 'learning_resource'|'application', method: 'agent'|'keyword',
//           confidence: 0..1, model: string|null }
```

1. Try agent: `aiRunWithFallback(env, 'chat',
   [{ role:'system', content: CLASSIFIER_SYSTEM }, { role:'user', content: spec.slice(0,1500) }],
   { max_tokens: 60, temperature: 0 })`.
2. Parse: first token uppercased; `LEARNING` → learning_resource (confidence 0.85),
   `APPLICATION` → application (confidence 0.85). Anything else → fall through.
3. On any throw, empty reply, or unparseable label → keyword fallback (existing
   `learningSignals` list), method `keyword`, confidence 0.6.
4. `try/catch` wraps the whole agent path — classification must never fail the build.

`CLASSIFIER_SYSTEM` (sketch, ~120 tokens):

> `You classify build requests for a learning platform's software factory.
>  Reply with exactly one word: LEARNING if the request is for educational
>  material (course, lab, CBT, tutorial, quiz, study guide, bootcamp, workshop,
>  training, lesson, curriculum, certification prep), or APPLICATION for anything
>  else (tools, apps, integrations, automation, websites, services). One word only.`

Cost: `chat` taskType routes to the cheapest healthy model; ≤60 output tokens.
The result (kind + method + confidence + model) is stored on the build record
(§1.3) and shown in the UI tier indicator.

### 4.2 Tier enforcement (unchanged policy, new plumbing)

- `kind: 'application'` + not owner → 403 `tier_limited` (existing message).
- `kind: 'learning_resource'` → any authenticated user.
- Owner tier still comes exclusively from `isOwner` (P0-1) — classification never
  grants owner rights, it only gates what non-owners may build.

---

## 5. Rollback

### 5.1 What "rollback" means here

The site is static assets + one worker bundle (`docs/_worker.bundle.js`), deployed via
`~/workspace/skills/cloudflare/bin/deploy-worker-assets`, which prints the new bundle
etag on success. Rollback = redeploy the *previous* bundle + the asset tree that went
with it, then confirm. There is no blue/green; there is "the last known-good etag."

### 5.2 Recording etags — `POST /api/factory/confirm-deploy`

After the human approves the deploy plan and runs the deploy script by hand, they call:

```json
POST /api/factory/confirm-deploy
{ "buildId": "build-<uuid>", "etag": "<new bundle etag from deploy output>",
  "previousEtag": "<etag that was live before, optional>" }
```

- Auth: `isOwner` only → else 403. Status must be `deploy_approved` → else 400 `invalid_transition`.
- Sets `deployedEtag`, `previousEtag` (null if not supplied), `deployedAt`, status `deployed`.
- Audit `factory_deployed`. Writes record + index.
- The deployer agent's plan (stored artifact) is required to include an "archive the
  current bundle" step: `cp docs/_worker.bundle.js docs/_releases/<etag>/_worker.bundle.js`
  before deploying, so `previousEtag` always has a matching archived bundle.

### 5.3 `POST /api/factory/rollback`

Request: `{ "buildId": "build-<uuid>" }`

1. Auth: `isOwner` → else 403. Record status must be `deployed` → else 400.
   `previousEtag` should be present; if null → 400 `no_rollback_target`
   (with guidance: redeploy manually from `docs/_releases/`).
2. Creates `approvalRequest({type:'factory_rollback', buildId, fromEtag: deployedEtag, toEtag: previousEtag})`,
   status → `rollback_pending`.
3. Response includes the exact human command:
```json
{ "ok": true, "buildId": "build-<uuid>", "approvalId": "apr-<uuid>",
  "fromEtag": "<current>", "toEtag": "<previous>",
  "redeployCommand": "~/workspace/skills/cloudflare/bin/deploy-worker-assets --bundle docs/_releases/<previous>/_worker.bundle.js",
  "note": "Approve via POST /api/ai/approve, run the command, then POST /api/factory/confirm-rollback {buildId, etag}" }
```
(The exact flags of the deploy script are illustrative — the builder must read the
script's real CLI surface and put the working command here. If the script cannot
take an alternate bundle path, the response instead gives the manual steps:
restore the archived bundle over `docs/_worker.bundle.js`, run the normal deploy.)

### 5.4 `POST /api/factory/confirm-rollback`

Request: `{ "buildId": "build-<uuid>", "etag": "<etag printed by the redeploy>" }`

- Auth: `isOwner`. Status must be `rollback_approved` (i.e. the rollback approval was
  granted) → else 400.
- Sanity: supplied `etag` should equal the recorded `previousEtag`; mismatch → 400
  `etag_mismatch` (fail closed — don't record a rollback to an unknown bundle).
- Sets `deployedEtag = previousEtag`, `previousEtag = null`, `deployedAt = now`,
  status `deployed`, appends phaseHistory `{phase:'rollback', ...}`. Audit
  `factory_rolled_back`.

---

## 6. Factory UI — `GET /factory/` → `docs/factory/index.html`

### 6.1 Route prerequisite (do not skip)

`/factory` is currently a 301 stub to `/prep/drills/` (`STUB_REDIRECTS` in
`docs/_worker.js`). The UI requires **deleting the `"/factory": "/prep/drills/"`
entry**. This is a deliberate, owner-visible redirect removal: the factory is no
longer a "zero-value stub." Keep `/drill` → `/prep/drills/` untouched.

Serve as a static page (no worker code needed): `docs/factory/index.html`.
The worker serves static assets for all other paths already; no `run_worker_first`
entry is required for a plain HTML page.

### 6.2 Layout (single page, no framework, no new CSS)

- `<head>`: inline `<style>` only. Palette: `--il-navy:#0a0e1a; --il-cyan:#00e5ff;
  --il-gold:#ffb347;` background navy, HUD panels with 1px cyan borders,
  gold accents for owner-only elements. Reuse class names/patterns from
  `docs/noah/index.html` where they exist (panels, buttons).
- Nav: inline a copy of the canonical `docs/assets/il-unified-nav.html` fragment
  (propagation rule from AGENTS.md applies: canonical stays the source of truth).
- Sections:
  1. **Composer**: `<textarea id="spec">`, tier badge (`#tierBadge`, filled from
     `GET /api/me` + owner check — see 6.4), kind hint (populated after classification
     on submit), submit button → `POST /api/factory/build`.
  2. **Build list**: `#buildList`, from `GET /api/factory/builds`; rows show id
     (short), kind, status pill (color-coded), updatedAt. Click → detail.
  3. **Build detail**: `#buildDetail` — phase timeline rendered from
     `record.phaseHistory` + current `status` (designed → … → deployed, with failed
     branch in red); artifact viewer — per-phase `<details>` blocks rendering
     artifact JSON pretty-printed (and `files[]` with per-file `<pre>`); design text.
  4. **Action bar** (contextual): Advance button (visible when status is advanceable
     for the viewer), Approve/Deny (owner only, when `pending_approval` or
     `deploy_planned`), Rollback (owner only, when `deployed`), Cancel (owner or
     requester, when non-terminal), Confirm-deploy form (owner, when
     `deploy_approved`: etag + previousEtag inputs).
- Polling: `setInterval(refresh, 8000)` on the detail view only; list refreshes on
  action completion. No websockets.
- All fetch calls send same-origin cookies (session). 401 → show "sign in" panel
  linking to `/login/` (existing login entry point).

### 6.3 Tier indicator

On load: `GET /api/me` → `{email}` or 401. The UI cannot know owner status from
`/api/me` alone, so the worker adds a tiny endpoint (see §7):
`GET /api/factory/whoami` → `{ok:true, tier:'owner'|'user', emailHash:'…'}`.
Badge: gold "OWNER" vs cyan "BUILDER". Owner-only buttons render only for
`tier === 'owner'`. (Server re-checks everything; the badge is display-only.)

### 6.4 Minimum viable interactions (v1)

Submit spec → see build row appear in `designed` → Advance → watch
`building → testing → reviewing` → (application) Approve in the action bar →
Advance → deploy plan appears → Approve deploy → run deploy by hand →
paste etag into confirm-deploy → `deployed`. Every step shows its artifact.
That is the whole v1 UX. No drag-and-drop, no live logs, no diff viewer.

---

## 7. Endpoint inventory

| Method | Path | Auth | Purpose | Key errors |
|---|---|---|---|---|
| POST | `/api/factory/build` | session (any user) | Create build: classify, architect design, store record | `400 spec_required, admin_token_retired`, `401`, `403 tier_limited`, `429`, `503` |
| GET | `/api/factory/status?buildId=` | session; owner or requesting user | Full build record + artifact summaries | `400 buildId_required`, `401`, `403`, `404 build_not_found` |
| GET | `/api/factory/builds` | session; owner sees all, user sees own (by emailHash) | Build index list | `401` |
| GET | `/api/factory/whoami` | session | `{tier, emailHash}` for UI badge | `401` |
| POST | `/api/factory/advance` | session; owner or requesting user (own learning-resource only) | Run next phase (§2) | `400 invalid_transition, buildId_required`, `401`, `403`, `404`, `429`, `503` |
| POST | `/api/factory/cancel` | session; owner or requesting user (own) | → `cancelled` | `400`, `401`, `403`, `404` |
| POST | `/api/factory/confirm-deploy` | `isOwner` | Record live etag → `deployed` (§5.2) | `400 invalid_transition`, `403`, `404` |
| POST | `/api/factory/rollback` | `isOwner` | Request rollback → `rollback_pending` + approval (§5.3) | `400 invalid_transition, no_rollback_target`, `403`, `404` |
| POST | `/api/factory/confirm-rollback` | `isOwner` | Record rolled-back etag → `deployed` (§5.4) | `400 invalid_transition, etag_mismatch`, `403`, `404` |
| POST | `/api/ai/approve` | owner (P0-4 gates) | Decide approvals incl. `factory_*` (existing; §3.2 hook added) | existing codes + `400 stale_approval` |
| GET | `/api/me` | session | Existing; UI tier flow | existing |

Modified endpoints: `/api/factory/build` (classification upgrade §4, record schema §1.3,
retired-token rejection), `/api/factory/status` (return full record incl. phaseHistory
and artifact keys; enforce owner-or-requester read — P0-5), `/api/ai/approve`
(factory post-decision hook §3.2).

New KV keys: `factory:<buildId>:artifacts:<phase>`, `factory:index`.
Unchanged: `factory:<buildId>`, `approval:<id>`, `policing-audit:<date>`,
`agent-budget:*`, `agent-circuit:*`.

---

## 8. P0-1 dependency note

**Everything below assumes P0-1's `isOwner(request, env)` is landed.** Exact call sites:

1. `POST /api/factory/build` — owner tier check (replaces `fbody.admin_token` safeEqual).
2. `GET /api/factory/status` — read gate: `isOwner` OR requester-emailHash match
   (P0-5 authentication for factory/status).
3. `GET /api/factory/builds` — list scoping: `isOwner` → all; else own-by-emailHash.
4. `POST /api/factory/advance` — precondition 4 (§2.2).
5. `POST /api/factory/cancel` — owner or requesting user.
6. `POST /api/factory/confirm-deploy`, `/rollback`, `/confirm-rollback` — `isOwner` only.
7. `GET /api/factory/whoami` — `isOwner` determines the tier badge.

The 400 `admin_token_retired` rejections (§2.7) are part of P0-1 itself; the factory
iteration only relies on the helper existing. **Build order: land P0-1 first, then
start this iteration.** If P0-1 changes the helper's name or semantics, update §8
call sites before building.

P0-4 (`/api/ai/approve` owner gating) is assumed for approval decisions; until it
lands, the factory approval buttons are owner-UI-only with server-side enforcement
pending — document as a known gap, do not invent a parallel approval path.

---

## 9. Out of scope (explicitly not designed)

- **Sandbox execution of built code.** The deployer produces plans; a human runs the
  deploy script. No worker-side code execution for factory outputs.
- **Multi-tenant isolation** beyond current KV namespacing (`factory:` prefix,
  per-user emailHash scoping on reads). No per-tenant encryption at rest.
- **Auto-advance / cron-driven pipeline.** Every phase transition is human-initiated.
- **Live build logs / streaming.** Status polling only.
- **In-place rebuild after reviewer REJECT.** Terminal; start a new build.
- **Monetization / metering of factory usage** beyond existing agent budgets.
- **Migrating existing `factory:*` records** to the new schema: the new fields are
  optional on read; old records show `classification: {method:'legacy'}` and an
  empty `phaseHistory`. No backfill job.

---

*End of design. Implementation order: P0-1 → §4 classifier + §1 schema (inside
`/api/factory/build`) → §2 advance → §3 approval hook → §5 rollback →
§6 UI (+ `/factory` stub removal) → §7 inventory verification against the worker.*

---

## 10–11. Landed after this design (code is the record)

§10 (2026-10-14): Gemini Managed Agents executor lane for phases, bridged
through KV dispatch records (`factory:<buildId>:managed:<phase>`); the §3
approval hook is never touched by the lane. §11 (2026-10-14 factory fix):
the driver (`POST /api/factory/drive`, in-process phase looping), 1-year /
7-day KV retention split (`FACTORY_RECORD_TTL` / `FACTORY_APPROVAL_TTL`),
and real deploy execution (`POST /api/factory/execute-deploy` + the local
deploy executor, `docs/_releases/` archiving, dual shrink guards).

## 12. Agent-approver mode (2026-10-14, owner order 16:49 EDT)

**Order.** "Switch — you become the approver. I'm not the bottleneck." /
"You are the assigned approver henceforth." The owner delegates factory
phase + deploy gate approvals to the agent. Gates for sends / publishes /
purchases and other consequential actions are unchanged; this delegation
covers factory gates only and is revocable by the owner's word at any time.

**Mode flag.** KV key `factory:approver-mode` = `{"mode":"agent"|"human"}`,
read fresh at every gate. Default when unset is `agent` (this order).
Owner-only endpoints: `GET|POST /api/factory/approver-mode` (POST switches
the flag in KV — restoring owner-only gates needs no rebuild or redeploy),
and `POST /api/factory/agent-approve { buildId }` (evaluate/decide the gate
a build is sitting at, without driving phases). The driver consults the
same core (`factoryAgentGateDecide`) whenever an owner-driven build reaches
`pending_approval` or `deploy_planned`.

**Gate checklist (ALL must pass; any failure parks the build at the gate
with the failing item recorded in `record.agentGateParked` + the policing
audit, escalated to the owner — never force-approved):**

1. **Reviewer verdict** — review artifact verdict is `APPROVE` or
   `APPROVE_WITH_NOTES`. (`requiredChanges` are the blocking list only on
   REJECT; REJECT is terminal/fail-closed upstream in §2.)
2. **Tester phase** — phaseHistory shows the test phase `ok` and the test
   artifact exists. Finding severities are recorded in the audit entry;
   the reviewer remains the severity gate (the pipeline's own §2 design:
   a tester fail verdict never stopped the pipeline).
3. **Payload validation** — every builder file is complete and
   structurally valid for its type (JS: string/comment/regex-aware
   delimiter-balance scan — Workers forbids dynamic code compilation, so
   no eval/Function parse exists in-isolate; HTML doctype + closing tag,
   JSON parse, CSS brace balance, non-empty text otherwise)
   AND passes the shrink-guard pre-check against live asset sizes (a
   replacement under 50% of the live file is refused) — the same rule
   execute-deploy enforces, run BEFORE approval instead of only at
   dispatch. (The executor's on-disk 40% guard remains as backstop.)
4. **Spec scope** — `filePlan` paths == `files` paths, and when the spec
   names `docs/…` file paths or globs, every deployed file must match one
   of them; anything else is out of scope.
5. **Protected paths** — any file touching auth, payment, or protected
   worker sources (`docs/_worker.js`, `docs/_worker.bundle.js`,
   `payment-routes.js`, `sanctions-data.js`, `address-validation.js`,
   `_headers`, `_redirects`, `/api/ai/approve` equivalents, auth/session
   code) is an automatic escalation: NEVER agent-approved.

**Audit shape.** Every evaluation appends one entry to
`record.agentApprovals[]` (append-only): `{ gate, approvalId, mode:
'agent', delegation: 'owner-order-2026-10-14', at, decision:
'approved'|'parked', failedItem, escalated, checks: [{item, pass,
detail}] }`. On approval the pending approval record itself is decided
exactly as the owner path does — `status: 'approved'`, `decidedAt`,
plus `decidedBy: 'agent-approver'` and the delegation reference — and the
§3.2 `factoryApprovalHook` performs the build transition, so agent and
owner approvals are indistinguishable downstream except by the recorded
actor. Policing audit entries: `factory_agent_approval`,
`factory_agent_gate_parked`, plus the standard `approval_decision` with
`actor: 'agent-approver'`.

**Drive behavior.** In agent mode an owner drive crosses gates in the
same call (trace entries `phase: 'agent_gate'`); a parked build stops the
drive with `stoppedBecause: 'agent_gate_parked'` and a `next` naming the
failed check and the owner's decision path. In human mode the drive
stops at gates with `stoppedBecause: 'human_gate'`, unchanged. Non-owner
drives never trigger agent decisions.

---

## WATERFALL MANDATE — ESTATE CONSOLIDATION INHERITANCE (owner order 2026-10-22)

Owner order, 2026-10-22 12:26 EDT: "Waterfall this same mandate to agentic civilization and agentic software factory Recursively." This system inherits the estate consolidation executed 2026-10-22, in four parts:

1. **Canonical skills set** — `~/workspace/custom-skills/` is the single canonical skill catalog for the whole estate (28 catalog folders; 88 unique skills estate-wide including system-bundled). Inventory of record: `~/workspace/custom-skills/ESTATE-SKILL-INVENTORY.md`.
2. **Distilled estate context** — `~/workspace/ESTATE-CONTEXT.md` (doctrine / estate map / skills index / conventions digest / dated live snapshot) is the shared context every layer reads. MEMORY.md remains the living record that supersedes its snapshot.
3. **Course knowledge corpus** — `~/workspace/il-knowledge/` (entry: `INDEX.md`) is the shared knowledge base: the distilled knowledge of all Interstitium Labs courses, file-verified counts, gaps named.
4. **The merge discipline itself** — one canonical copy per skill/context artifact per layer; twins are merged to their union; stale copies are refreshed FROM canonical (never the reverse — a copy never edits canonical); divergences/conflicts are flagged upward to the parent/owner, never silently diverged or silently overwritten.

**Refresh rule.** Working copies held by this system (see `inherited/` in this system's workspace) are read-only snapshots: refresh them from the canonical sources above at the start of any run that relies on them. Canonical sources are edited only at the estate layer, never from a system copy.

**Recursive propagation rule (binding).** Every coordinator brief, lane brief, build spec, dispatch, and sub-agent instruction this system issues MUST include the inheritance pointer block below, verbatim, so every agent at every depth receives the mandate by construction:

> ESTATE CONSOLIDATION INHERITANCE (owner order 2026-10-22): Canonical skills = ~/workspace/custom-skills/ (inventory: ESTATE-SKILL-INVENTORY.md). Shared context = ~/workspace/ESTATE-CONTEXT.md. Shared course knowledge = ~/workspace/il-knowledge/ (INDEX.md). Discipline: one canonical copy per layer; merge twins to their union; refresh stale copies FROM canonical, never edit canonical from a copy; flag conflicts upward, never silently diverge. Include this block verbatim in every brief you issue.

---

## ROLE-MODE MANDATE ADDENDUM (owner order 2026-10-22 12:31)

Owner order, 2026-10-22 12:31 EDT: the estate's 10 engineering role modes are implemented retroactively, recursively, and concurrently; they are merged into the canonical skills catalog and context, waterfalled to the agentic civilization and the agentic software factory, and implemented on every build retroactively and from now on.

**Canonical charters (source of truth):** `~/workspace/role-modes/` — README index + one charter file per mode. **Invocable via:** the catalog skill `engineering-role-modes` (`~/workspace/custom-skills/engineering-role-modes/`, self-contained copies in its `references/`).

**The 10 modes:** 01 Startup Team: MVP Build · 02 Codebase Audit · 03 Production Debugging · 04 Performance Optimization · 05 Clean Architecture Rebuild · 06 Backend Architecture · 07 Frontend Engineering · 08 AI Technical Lead · 09 Security Audit · 10 DevOps & Deployment.

**Binding on this system:**
- Every brief, build spec, lane instruction, and dispatch this system issues MUST declare the mode(s) the work runs under. A brief without a declared mode is incomplete and must not start.
- Factory builds run Mode 08 (AI Technical Lead) leading unless the build has no AI in its critical path (then Mode 01 or the scoped build mode leads). Every factory artifact passes a Mode 02 review pass and a Mode 09 security pass — plus a Mode 04 pass where performance budgets exist — before Mode 10 deploys it. Every factory build spec carries the mandatory ROLE MODES checklist section (see the factory SPEC-TEMPLATE).
- Civilization agents and lanes declare their mode in their briefs; coordinators do not accept lane output that does not name its mode and evidence its gates.
- When gates conflict, the stricter gate wins. Only the owner waives a gate, and the waiver is recorded in the output.
- Retroactive application: existing builds are audited under the battery (first retro audits: flagship worker + Rust clone foundation, 2026-10-22). Audit findings queue as fixes through the factory — audits never edit live surfaces directly.
- Mode charters are amended only at the canonical source (`~/workspace/role-modes/`), with date and authority recorded; copies refresh from canonical, never the reverse.

**Propagation:** include the mode declaration alongside the ESTATE CONSOLIDATION INHERITANCE pointer block in every brief this system issues, so every agent at every depth receives both mandates by construction.

---

## MECHANISM DOCTRINE — WATERFALL (owner order 2026-10-23 08:53 EDT)

Owner order, 2026-10-23 08:53 EDT: fix the recurrence at the root; architect the best
AI agentic civilization and the best software factory on planet earth, now.

**Root cause (established by the record):** the estate's gates existed as PROSE —
specs, charters, and checklists that agents self-attest — instead of MECHANISMS in
the delivery path. Under tempo pressure, prose gets routed around: launch videos
shipped SILENT because no pipeline step ran ffprobe; Gemini/xAI sat
validated-but-unrouted because no registry forced integration; the owner-eye and
media-spec gates were text. The counterexamples prove the cure:
`check_attachments.py` (a script in the send path) has never let a template through
since it landed, and the S-4 certificate fix held because enforcement moved into
worker code.

**DOCTRINE: a gate that is not a mechanism does not exist; a failure class is not
closed until a mechanism guards it and has passed a drill** (negative: refuses the
known-bad artifact; positive: clears the known-good one; both on record). Gates fail
closed; an untested condition is an UNVERIFIED mitigation and counts as no
protection.

**The first three mechanisms (built + drilled 2026-10-23):**
- Media ship-gate — `~/workspace/factory-gates/media_ship_gate.py` (ffprobe stream
  check + loudness floor + five-tests record; refused 5 of 6 launch files, cleared
  the one conforming file, in its drill).
- Capability routing registry — `~/workspace/factory-gates/capability-registry.json`
  + `capability_routing_check.py` (fails while any validated provider has
  `routed_into` empty; the 2026-10-23 drill flags gemini, xai, huggingface).
- Five-tests publish gate — `~/workspace/factory-gates/five_tests_gate.py`
  (memetic / hyperstition / blue_ocean / value_add / bleeding_edge scoring records;
  evidence required; every numeric claim must trace to the verified corpus).

**Architecture of record:**
`~/workspace/estate-architecture/AGENTIC-CIVILIZATION-AND-FACTORY-ARCHITECTURE-20261023.md`
— gate inventory (mechanism vs PROSE-ONLY with conversion waves), the recurrence
register, and the implementation waves. Binding on this system: any gate this
system relies on that is still prose gets a conversion entry in that register;
factory intake enforcement (spec-header rejection at `POST /api/factory/build`)
and required review-battery fields in `factoryAdvanceCore` preconditions are the
factory's Wave 2 conversions.
