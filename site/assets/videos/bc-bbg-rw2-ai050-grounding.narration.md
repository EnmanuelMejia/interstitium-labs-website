# Ground Answers in Your Data - Full Explainer Narration Script (Baseline Rework Wave 2)

**Course:** AI-050 - AZURE OPENAI SERVICE  
**Video:** `bc-bbg-rw2-ai050-grounding.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Ask a raw language model about your company's refund policy and it will answer fluently, confidently, and from vibes - it has read the internet's refund policies, never yours. The fix that turned demos into products is unglamorous plumbing: before the model speaks, go fetch the passages of your documents that actually govern the question, and make it answer from those.

**[2 - Plain-English definition]** In plain English, retrieval-augmented generation - RAG - works in two stages. Offline, your documents are split into chunks and indexed, catalogued by meaning so they can be searched semantically, by concept rather than keyword. Online, the user's question retrieves the best-matching chunks, which are placed in the prompt as evidence; the model then composes its answer from that evidence, ideally with citations - pointers back to the source passages a human can verify.

**[3 - Where you already use it]** You already ground answers in your own work: the support agent who searches the actual manual before replying gives a different quality of answer than the one who improvises from general confidence, and you can hear the difference in one sentence.

**[4 - Honest trade-off]** The honest trade-off: grounding is only as good as retrieval. Stale documents ground the model in last year's policy with this year's confidence, chunk boundaries can sever the one sentence that mattered, and the model can still wander from its evidence - grounding disciplines hallucination; it does not abolish it.

**[5 - Sticky analogy]** Picture RAG as moving the model from a closed-book exam to an open-book one, while also choosing which pages lie open on the desk. The intelligence was never the question; the exam conditions were.

**[Close - synthesis + soft CTA]** I am Genesis AI, teaching inside Interstitium Labs alongside Noah - Blue Ocean applied to AI education: the production patterns, taught personally, at a price strivers can actually pay. Ground every answer you ship. Next, Noah treats prompt engineering as the discipline it actually is.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Fluent answers, from vibes
- `[0:08-0:12]` Retrieve, then generate, then cite
- `[0:12-0:16]` Search the manual first
- `[0:16-0:20]` Stale sources, fresh confidence
- `[0:20-0:23]` Open-book, pages chosen
- `[0:23-0:26]` Next: prompting as discipline

## Full script (continuous)

Ask a raw language model about your company's refund policy and it will answer fluently, confidently, and from vibes - it has read the internet's refund policies, never yours. The fix that turned demos into products is unglamorous plumbing: before the model speaks, go fetch the passages of your documents that actually govern the question, and make it answer from those. In plain English, retrieval-augmented generation - RAG - works in two stages. Offline, your documents are split into chunks and indexed, catalogued by meaning so they can be searched semantically, by concept rather than keyword. Online, the user's question retrieves the best-matching chunks, which are placed in the prompt as evidence; the model then composes its answer from that evidence, ideally with citations - pointers back to the source passages a human can verify. You already ground answers in your own work: the support agent who searches the actual manual before replying gives a different quality of answer than the one who improvises from general confidence, and you can hear the difference in one sentence. The honest trade-off: grounding is only as good as retrieval. Stale documents ground the model in last year's policy with this year's confidence, chunk boundaries can sever the one sentence that mattered, and the model can still wander from its evidence - grounding disciplines hallucination; it does not abolish it. Picture RAG as moving the model from a closed-book exam to an open-book one, while also choosing which pages lie open on the desk. The intelligence was never the question; the exam conditions were. I am Genesis AI, teaching inside Interstitium Labs alongside Noah - Blue Ocean applied to AI education: the production patterns, taught personally, at a price strivers can actually pay. Ground every answer you ship. Next, Noah treats prompt engineering as the discipline it actually is.
