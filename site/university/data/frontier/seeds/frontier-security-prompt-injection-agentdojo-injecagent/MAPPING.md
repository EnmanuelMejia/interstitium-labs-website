# 3-way mapping — Frontier security: prompt injection against LLM agents (Greshake IPI · InjecAgent · AgentDojo)

**Seed:** `frontier-security-prompt-injection-agentdojo-injecagent` — Greshake et al. arXiv:2302.12173 (2023) + Zhan et al. arXiv:2403.02691 (2024) + Debenedetti et al. arXiv:2406.13352 / AgentDojo (2024); all verified live 2026-10-28

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — frontier security is a named IL-23 concern, and this seed is its prompt-injection anchor: the module fragment (below) is written for IL-23.
- **IL-31 · AI Red-Teaming & Safety Evals** — InjecAgent and AgentDojo are evaluation instruments, not just attack catalogues: their utility-plus-attack-success, state-checked scoring is a direct supplement to IL-31's evaluation-auditing material.
- **IL-17 · AI Agents** — AgentDojo's four environments and 74 tools are a concrete reference for what "an agent operating over untrusted data" means in practice; the threat model belongs next to IL-17's agent-architecture material.
- **IL-12 · AI Engineering** — the defense families (detection, instruction/data separation, isolation of function calls) and least-privilege tool scoping are deployment decisions an AI engineer makes when wiring tools to a model.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The three papers form a complete, teachable unit that no single paper teaches alone: a threat model (why retrieved text is executable), a first benchmark (how vulnerability is counted for tool agents), and a dynamic environment (how attacks and defenses are measured together, with benign utility on the same table). Fragment written at `module-prompt-injection-agents.json` (`id: "frontier-seed-prompt-injection"`, `as_of: "2026-10-28"`, ready to append). All attack-success figures in the fragment are labelled paper-era (2023–2024) with their models and settings named; the fragment makes no claim about any current model's resistance.

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives that this run verified name indirect prompt injection, InjecAgent, or AgentDojo as mapped objectives as of 2026-10-28. Prompt injection appears in general AI-security and application-security discourse, but naming a specific certification as mapped would require verifying that credential's published objectives against these papers, which this run did not do. IL-12, IL-17 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

The queue watch list carried "frontier security: prompt-injection research" as an unranked item; with the ranked backlog empty, this run promoted it and held the line the watch item implies: primary papers only, every figure dated to its paper, no social-post claims adopted. Scope discipline versus the sibling pipelines: this seed teaches the *research and evaluation* layer (threat model + benchmarks) for IL-23/IL-31; it is not an individual cybersecurity CBT (the X-CBT pipeline's unit), and MCP-server-specific injection surface is deliberately left to the MCP-security thread the watch list names, to avoid double-processing.
