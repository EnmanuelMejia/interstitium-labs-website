# 3-way mapping — Model-weight security: RAND's security-level playbook and inference verification (RAND 2024 · Rinberg et al. 2025–2026)

**Seed:** `model-weight-security-rand-inference-verification` — Nevo et al., RAND RR-A2849-1 (2024-05-30) + RAND research brief RBA2849-1 (2024-11-21) + Rinberg et al. arXiv:2511.02620 (2025, v3 2026-03-12); all verified live 2026-10-29

## Decision: (a) YES · (b) YES (full module) · (c) NONE

### (a) Supplemental knowledge — APPLIES

- **IL-23 · Frontier Knowledge** — model-weight security was this pipeline's own remaining watch-list item; the module fragment (below) is written for IL-23 and pairs with the 2026-10-27 open-weight releases seed (the release decision and the security-level decision are the same decision from opposite sides).
- **IL-12 · AI Engineering** — the serving stack is where weight security becomes engineering: interface hardening (reviewed code, rate-limited outputs, air-gapped exceptions), confidential computing for weights-in-use, and inference verification as a serving-side detection control all belong with IL-12's deployment material.
- **IL-31 · Frontier security & evaluation** — the SL ladder is a benchmark system for a security posture: five levels, named attacker classes, and 167 benchmark measures. It supplements IL-31 the same way InjecAgent/AgentDojo did in the 2026-10-28 prompt-injection seed — as an instrument for stating and auditing a claim, not as a claim itself.

### (b) Standalone CBT module — APPLIES (full module, IL-23 core)

The two sources form a complete, teachable unit: a system-level framework (38 attack vectors, an attacker spectrum, five security levels with benchmarks and timelines) and a channel-specific detection result that makes one of its hardest controls measurable (steganographic exfiltration bounded to <0.5%, a >200× adversary slowdown, on a named 30B-class open-weight model). Together they teach a reusable discipline — never accept a weight-security claim that does not name its attacker, its level, and its channel — that neither source teaches alone. Fragment written at `module-model-weight-security.json` (`id: "frontier-seed-model-weight-security"`, `as_of: "2026-10-29"`, ready to append).

### (c) Certification mapping — DOES NOT APPLY

No real certification's published exam objectives that this run verified name the RAND security levels, weight-exfiltration threat models, or inference verification as mapped objectives as of 2026-10-29. General security certifications examine access control, defense-in-depth, and confidential computing in their own terms, but naming a specific certification as mapped would require verifying that credential's published objectives against these sources, which this run did not do. IL-12, IL-23 and IL-31 are this estate's own courses, not vendor certifications. Invented alignment is rejected under the honesty rules.

## Why

The queue watch list carried exactly one unprocessed item — model-weight security — with an explicit coordination note (coordinate with the MCP-security thread; do not duplicate the X-CBT cybersecurity pipeline). With the ranked backlog empty, this run promoted it and held the primary-source line: RAND's own report page and research brief, and the arXiv paper itself. Secondary coverage encountered during research (news and blog explainers of the Rinberg et al. paper, including its framing in RAND-level terms) was used only as a pointer to the primary texts and is not adopted anywhere in this seed. The code repository named in the paper's abstract returned HTTP 404 when checked this run and is therefore not cited. No confirmed theft of frontier weights is reported by any source read this run, and none is claimed.
