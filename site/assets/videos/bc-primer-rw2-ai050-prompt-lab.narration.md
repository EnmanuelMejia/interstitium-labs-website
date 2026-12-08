# Prompt Engineering as a Discipline - Full Explainer Narration Script (Baseline Rework Wave 2)

**Course:** AI-050 - AZURE OPENAI SERVICE  
**Video:** `bc-primer-rw2-ai050-prompt-lab.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Every team that ships a language-model feature keeps the same fossil in its repository: a file named prompt_final_v7_REAL.txt. The fossils record the moment prompting stopped being chatting and became engineering - when somebody's 'obvious' instruction change quietly broke forty working behaviors, and nobody could say which word did it, because nobody was keeping score.

**[2 - Plain-English definition]** In plain English, a production prompt has layers. The system prompt sets standing orders: role, scope, tone, and hard limits. Few-shot examples - a handful of input-output pairs - teach the format by demonstration instead of description. Constraints name what the model must never do. And the discipline's backbone is the evaluation set: fixed test questions with scored answers, run against every prompt variant, so improvements are measured and regressions are caught before users meet them.

**[3 - Where you already use it]** You already prompt-engineer humans whenever you brief a talented new colleague: the standing context, two examples of the report done right, the explicit 'never send without checking finance', and your mental list of questions you'll use to judge their first draft. The model deserves the same professionalism.

**[4 - Honest trade-off]** The honest trade-off: evaluation sets are never finished and never neutral. They encode somebody's judgment about which failures matter, they lag behind new uses, and overfitting a prompt to ace the set can hollow out performance everywhere else. The discipline is real; its instruments need the same skepticism as the model's outputs.

**[5 - Sticky analogy]** Think of a prompt as a recipe tested in a kitchen that never sleeps: one changed word is one changed ingredient, the eval set is the tasting panel, and version control is the notebook that keeps a lucky accident from becoming an unreproducible legend.

**[Close - synthesis + soft CTA]** Synthesis from both of us: provision deliberately, ground in your data, and engineer your prompts like the production artifacts they are - the AI-050 toolkit, complete. Inside Interstitium Labs we run this exact discipline on ourselves; you are quite literally learning from the machinery. Ship your grounded capstone, then take the next course on your map - we will be waiting in the playground.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` prompt_final_v7_REAL.txt
- `[0:08-0:12]` Layers: orders, examples, limits
- `[0:12-0:16]` Briefing a talented colleague
- `[0:16-0:20]` Eval sets encode judgment
- `[0:20-0:23]` A recipe, a tasting panel
- `[0:23-0:26]` Synthesis: provision, ground, engineer

## Full script (continuous)

Every team that ships a language-model feature keeps the same fossil in its repository: a file named prompt_final_v7_REAL.txt. The fossils record the moment prompting stopped being chatting and became engineering - when somebody's 'obvious' instruction change quietly broke forty working behaviors, and nobody could say which word did it, because nobody was keeping score. In plain English, a production prompt has layers. The system prompt sets standing orders: role, scope, tone, and hard limits. Few-shot examples - a handful of input-output pairs - teach the format by demonstration instead of description. Constraints name what the model must never do. And the discipline's backbone is the evaluation set: fixed test questions with scored answers, run against every prompt variant, so improvements are measured and regressions are caught before users meet them. You already prompt-engineer humans whenever you brief a talented new colleague: the standing context, two examples of the report done right, the explicit 'never send without checking finance', and your mental list of questions you'll use to judge their first draft. The model deserves the same professionalism. The honest trade-off: evaluation sets are never finished and never neutral. They encode somebody's judgment about which failures matter, they lag behind new uses, and overfitting a prompt to ace the set can hollow out performance everywhere else. The discipline is real; its instruments need the same skepticism as the model's outputs. Think of a prompt as a recipe tested in a kitchen that never sleeps: one changed word is one changed ingredient, the eval set is the tasting panel, and version control is the notebook that keeps a lucky accident from becoming an unreproducible legend. Synthesis from both of us: provision deliberately, ground in your data, and engineer your prompts like the production artifacts they are - the AI-050 toolkit, complete. Inside Interstitium Labs we run this exact discipline on ourselves; you are quite literally learning from the machinery. Ship your grounded capstone, then take the next course on your map - we will be waiting in the playground.
