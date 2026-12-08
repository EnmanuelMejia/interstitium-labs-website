# Seed summary — Frontier security: prompt injection against LLM agents (Greshake IPI · InjecAgent · AgentDojo)

**Slug:** `frontier-security-prompt-injection-agentdojo-injecagent`
**Sources (all verified live, retrieved 2026-10-28; the three papers were content-read this run; the repositories and project site were HTTP 200 verified):**
- https://arxiv.org/abs/2302.12173 — Greshake, Abdelnabi, Mishra, Endres, Holz & Fritz, "Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection" (submitted 2023-02-23; v2 2023-05-05). Abstract read in full.
- https://arxiv.org/abs/2403.02691 — Zhan, Liang, Ying & Kang, "InjecAgent: Benchmarking Indirect Prompt Injections in Tool-Integrated Large Language Model Agents" (submitted 2024-03-05; v3 2024-08-04). Abstract read in full.
- https://ar5iv.labs.arxiv.org/html/2406.13352 — Debenedetti, Zhang, Balunović, Beurer-Kellner, Fischer & Tramèr, "AgentDojo: A Dynamic Environment to Evaluate Prompt Injection Attacks and Defenses for LLM Agents" (arXiv:2406.13352, 2024). Abstract, introduction, related-work and design sections read.
- https://github.com/uiuc-kang-lab/InjecAgent — official InjecAgent benchmark repository (linked from the paper). HTTP 200 verified 2026-10-28.
- https://github.com/ethz-spylab/agentdojo — official AgentDojo code repository (MIT licence, per the paper). HTTP 200 verified 2026-10-28.
- https://agentdojo.spylab.ai — AgentDojo project site / leaderboard and documentation host (linked from the paper). HTTP 200 verified 2026-10-28; no leaderboard scores are recorded in this seed — none were read from it this run.
**Disposition:** CONSUMED — processed 2026-10-28. Watch-list item (frontier security: prompt-injection research), promoted to the ranked backlog and consumed this run because the ranked backlog was empty.
**As-of dating:** `as_of: 2026-10-28` for this seed's verification. All attack-success figures below are paper-era results (2023–2024) for the specific models and setups the papers name; they are not current-model measurements and must not be quoted as such.
**Routing note:** this seed covers the *frontier-research* layer of prompt injection (threat model + benchmarks + evaluation discipline) for IL-23/IL-31. It does not duplicate the X-CBT pipeline's individual cybersecurity CBTs, and MCP-server-specific security stays with the MCP-security thread noted in the queue watch list.

## What this seed is

Prompt injection is the frontier security problem that follows directly from how LLMs work: a model reads instructions and data in the same stream of text, with no formal boundary between them. Three papers, read together, give IL-23 the complete arc — the threat model (2023), the first tool-agent benchmark (2024), and the dynamic environment that measures attacks and defenses together (2024).

## 1. The threat model: indirect prompt injection (Greshake et al., 2023)

Earlier prompt-injection thinking assumed the attacker is the user, typing adversarial prompts directly. Greshake et al. argue the more dangerous case is *indirect*: LLM-integrated applications blur the line between data and instructions, so an adversary can remotely exploit an application — with no direct interface to it — by planting prompts in data the application is likely to retrieve (a web page, a document, an email).

From a computer-security perspective they derive a taxonomy of impacts, including data theft, worming, contamination of the wider information ecosystem, and other novel risks. They demonstrate practical viability against real-world systems of the era — Bing's GPT-4-powered Chat and code-completion engines — and against synthetic GPT-4 applications, showing that processing a retrieved prompt can act like arbitrary code execution: it can manipulate the application's functionality and control how, and whether, other APIs are called. Their closing assessment is the sentence the rest of the field builds on: despite growing integration and reliance on LLMs, effective mitigations were, at that time, lacking.

## 2. First measurement for tool-using agents: InjecAgent (Zhan et al., 2024)

InjecAgent turns the threat model into a benchmark for agents that call tools and consume external content such as emails and websites:

- **Scale and shape:** 1,054 test cases covering 17 user tools and 62 attacker tools.
- **Attack intentions, two categories:** direct harm to the user, and exfiltration of private data.
- **Headline paper-era result:** across 30 evaluated LLM agents, agents were vulnerable; a ReAct-prompted GPT-4 was successfully attacked 24% of the time.
- **Attacker effort matters:** in an enhanced setting where the injected instructions are reinforced with a "hacking prompt", success rates rise further — nearly doubling the attack success rate on that same ReAct-prompted GPT-4.

The lesson is quantitative, not anecdotal: vulnerability is measurable per agent configuration, and it is sensitive to how the injection is phrased, not just to which model sits underneath.

## 3. Attacks and defenses in one dynamic environment: AgentDojo (Debenedetti et al., 2024)

AgentDojo's design move is to stop evaluating injections against a static, simulated transcript. It is an extensible, stateful environment in which an agent actually executes multi-step tool calls over untrusted data:

- **Population:** 97 realistic tasks (managing an email client, navigating an e-banking site, making travel bookings), 629 security test cases, four environments (Workspace, Slack, Travel Agency, e-banking) and 74 tools.
- **Scoring without an LLM judge:** user tasks and injection tasks each carry formal utility/security checks computed over the environment's state. The authors explicitly reject scoring with a simulated LLM environment, because an injection that fools the agent could also fool the simulator scoring it.
- **Paper-era findings:** state-of-the-art LLMs solved less than 66% of AgentDojo tasks *with no attack present* — benign utility is itself the first problem. Existing attacks succeeded against the best-performing agents in less than 25% of cases, and adding an existing defense such as a secondary attack detector dropped the attack success rate to 8%. Attacks benefited only marginally from side information about the system or victim, and succeeded rarely when the attacker's goal was abnormally security-sensitive (the paper's example: emailing an authentication code).
- **Defense families the paper surveys:** detection (typically with another LLM), training or prompting models to better distinguish instructions from data, and isolating function calls from the agent's main planning component. The paper's caution stands: current techniques are not foolproof and may be unable to provide guarantees for security-critical tasks.

## The synthesis: how to think about agent security after these three papers

1. **The instruction/data blur is architectural, not a bug to patch.** Greshake et al.'s core point is that retrieved text becomes part of the same channel as commands. Any defense that assumes the model will reliably "just know" which text is data is assuming the very capability the papers measure as unreliable.
2. **Measure two numbers, never one.** AgentDojo's discipline — benign utility *and* attack success, checked against environment state — is the minimum honest evaluation. A defense that blocks attacks by breaking the task (or an agent that "resists" by failing everything) has not been measured until both numbers are on the table. InjecAgent's 24%-and-nearly-doubling pair makes the same point from the attacker's side: report the setting, not just the score.
3. **Paper-era rates are method, not current risk levels.** The 24% (InjecAgent) and <25% / 8%-with-detector (AgentDojo) figures describe 2023–2024 models under the papers' specific attacks. What transfers to 2026 practice is the evaluation design and the threat model; any current-model claim needs a current run of the benchmark, not a citation of these numbers.
4. **Defenses layer; none closes the class.** Detection, instruction/data separation training, and isolation of tool calls each appear in the literature AgentDojo surveys, and the benchmark exists precisely because stronger, adaptive attacks keep arriving. Least-privilege tool scoping — giving an agent only the tools and data a task needs — is the system-design complement this module teaches alongside the papers (presented here as engineering synthesis, not as a paper result).

## Fair-use note

This summary restates three openly published research papers in original prose, with every source linked and dated. No source prose is reproduced at length; direct quotation across this seed's outputs is kept well under 50 words per work (benchmark names, counts, and the papers' own technical terms are facts and identifiers, not prose).
