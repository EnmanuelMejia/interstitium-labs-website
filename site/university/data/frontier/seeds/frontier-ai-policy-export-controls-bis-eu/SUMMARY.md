# Seed summary — Frontier AI policy & export controls: the BIS diffusion-rule reversal and the EU GPAI regime

**Slug:** `frontier-ai-policy-export-controls-bis-eu`
**Sources (all verified live, retrieved 2026-10-27; every URL below was content-read this run; all are official agency/Commission documents):**
- http://media.bis.gov/sites/default/files/documents/05.07%20Recission%20of%20AI%20Diffusion%20Press%20Release%20(1)_0.pdf — U.S. Department of Commerce / BIS press release, "Department of Commerce Rescinds Biden-Era Artificial Intelligence Diffusion Rule, Strengthens Chip-Related Export Controls" (dated May 12, 2025 on the document). Read in full.
- https://www.bis.gov/media/documents/bis-guidance-may-31-2026.pdf — BIS, "Guidance Regarding Enforcement of License Requirements for Advanced Computing Items for Entities Headquartered in Country Group D:5 and Macau" (May 31, 2026). Read in full.
- https://www.bis.gov/sites/default/files/documents/DoC%20Revises%20license%20review%20policy%20for%20semiconductors%20exports.pdf — BIS press release, "Department of Commerce Revises License Review Policy for Semiconductors Exported to China" (January 13, 2026). Read in full.
- https://digital-strategy.ec.europa.eu/en/news/eu-rules-general-purpose-ai-models-start-apply-bringing-more-transparency-safety-and-accountability — European Commission (Shaping Europe's Digital Future), "EU rules on general-purpose AI models start to apply" (August 2025 application). Read in full.
**Disposition:** CONSUMED — processed 2026-10-27. Backlog item #2 (frontier AI policy & export controls). Official sources only, per the backlog item's own rule.
**As-of dating:** `as_of: 2026-10-27` for this seed's verification. Policy status is stated as the documents themselves state it, with each document's own date. Where a document announces an intention (a formal rescission notice "to be published", a replacement rule "in the future"), this seed records the intention as announced — not as completed — because no completing document was read this run.

## What this seed is

Frontier AI policy in 2025–2026 is a live demonstration that an announced policy change and an operative legal requirement are two different things. The U.S. side of this seed follows one rule — the AI Diffusion Rule — through issuance, announced rescission, and a 2026 clarification that a pre-existing licence requirement underneath it never went away. The EU side is the contrast case: a regulation whose general-purpose AI obligations actually entered into application on schedule, with dated thresholds a model provider can compute against. Together they teach the governance skill IL-23 needs: read the operative document, date it, and never mistake a press release for the regulation.

## United States — BIS and the AI Diffusion Rule arc

### The rule (January 2025)
Per BIS's own rescission release: the AI Diffusion Rule was issued on January 15, 2025, with compliance requirements set to come into effect on May 15, 2025. It was an interim final framework that would have layered new worldwide licensing requirements over advanced-computing exports. (The rule's internal mechanics are characterised here only as its issuing agency described them in the documents read this run.)

### The announced rescission (May 12, 2025)
The Commerce Department announced it was initiating rescission of the rule, two days before its compliance date. Three elements of the announcement matter for anyone tracking policy status:

1. **Non-enforcement instruction.** The Under Secretary for Industry and Security instructed BIS enforcement officials not to enforce the AI Diffusion Rule.
2. **Formalisation still pending at announcement.** BIS stated it planned to publish a Federal Register notice formalising the rescission and would issue a replacement rule in the future. As of the documents read this run, the announcement itself is the evidence; this seed does not assert the formal notice's publication, which was not read.
3. **Simultaneous tightening elsewhere.** The same release announced strengthened controls: guidance that using Huawei Ascend chips anywhere in the world violates U.S. export controls; guidance warning about consequences of allowing U.S. AI chips to be used for training and inference of Chinese AI models; and guidance to U.S. companies on protecting supply chains against diversion tactics. Rescission of one framework was paired with enforcement guidance, not deregulation across the board.

### The requirement that never left (guidance, May 31, 2026)
A year later, BIS issued guidance answering a question exporters were actually asking: is the older licence requirement still enforced? The guidance's answer is yes, and its reasoning is the seed's core lesson:

- A licence requirement for advanced computing items destined to entities headquartered in Country Group D:5 or Macau — or whose ultimate parent is headquartered there, even if the entity itself is located elsewhere — was first introduced on November 17, 2023, via an end-user control in § 744.23(a)(3) of the Export Administration Regulations, covering items under ECCNs 3A090.a and .b, 4A090.a and .b, and related .z items.
- The January 2025 Diffusion Rule moved that requirement for the ".a" items into § 742.6 as part of its new worldwide requirement. BIS's non-enforcement policy applied to the Diffusion Rule's new destination-based requirements — but because the headquarters-based requirement predates the Diffusion Rule, it continues to apply under § 742.6(a)(6)(iii)(A) to all destinations outside the United States for such entities. Exporters should continue to seek BIS licences for those transactions unless a specified licence exception is available.
- The guidance also states that bona fide data-centre operators acting consistently with the EAR are not required to cease ongoing use, storage, disposal, or servicing of advanced computing items because of the guidance, until further notice.

### Case-by-case, not open: the January 2026 China rule
On January 13, 2026, BIS issued a rule revising licence review policy for semiconductor exports to China: applications for the Nvidia H200, AMD MI325X, and similar chips are now reviewed on a case-by-case basis — replacing the prior posture for those items — provided security requirements are met. Per the BIS release, applicants must demonstrate that exporting will not reduce global semiconductor production capacity currently available to U.S. customers; that the Chinese purchaser has adopted export compliance procedures, including customer screening; and that the product has undergone independent, third-party testing in the United States to verify performance and security. The release states the rule is effective immediately upon publication in the Federal Register, and that it follows a December 8, 2025 presidential announcement on allowing H200-class products to approved customers in China. Case-by-case review is a change in review posture, not a removal of the licence requirement.

## European Union — GPAI obligations enter into application (August 2025)

The European Commission's announcement records a different policy style: phased application on published dates.

- **Definition with a compute threshold.** The Commission's guidelines define general-purpose AI (GPAI) models as those trained with over 10^23 FLOP and capable of generating language.
- **Obligations from August 2, 2025.** From August 2 (2025, the announcement's context), providers must comply with transparency and copyright obligations when placing GPAI models on the EU market. The Commission published a template to help providers summarise the data used to train their models.
- **Legacy deadline.** Models already on the market before August 2, 2025 must ensure compliance by August 2, 2027.
- **Systemic-risk tier.** Providers of the most advanced or impactful models presenting systemic risks — identified in the announcement as those exceeding 10^25 FLOP in training compute — face additional obligations, including notifying the Commission and ensuring the model's safety and security.
- **Code of Practice.** The Commission and Member States confirmed the GPAI Code of Practice, developed by independent experts, as an adequate voluntary tool for demonstrating compliance; providers who sign and adhere to it gain reduced burden and increased legal certainty, per the Commission.

## The synthesis: how to read any frontier-policy headline

1. **Announcement ≠ instrument.** A press release can announce a rescission, instruct non-enforcement, and promise a formal notice — three different acts with three different legal weights. Record which one you have actually read.
2. **Non-enforcement ≠ repeal, and repeal of a layer ≠ repeal of what lay beneath it.** The May 2026 BIS guidance exists precisely because the 2023 headquarters-based requirement survived the 2025 framework that had absorbed it. Always ask what the pre-existing rule was.
3. **Review posture is a dial, not a switch.** Presumption-of-denial → case-by-case (H200/MI325X, January 2026) changes how applications are decided while leaving the licence requirement itself intact, with conditions attached.
4. **Compute thresholds are the EU's regulatory unit.** 10^23 FLOP defines a GPAI model; 10^25 FLOP marks the systemic-risk tier. A provider can compute which tier a training run falls in before any regulator asks — that is the point of a threshold.
5. **Date everything, from the document.** Every status in this seed carries the date of the document that establishes it. A policy claim without its instrument and date decays into exactly the confusion the May 2026 guidance had to correct.

## Fair-use note

This summary restates the contents of four official government documents in original prose, with every source linked and dated. No source prose is reproduced at length; direct quotation across this seed's outputs is kept well under 50 words per work (short agency phrases such as ECCN and regulation citations are technical identifiers, not prose). Nothing here is legal advice; it is a dated teaching summary of public documents, and operative requirements must be checked against the current Export Administration Regulations and EU law.
