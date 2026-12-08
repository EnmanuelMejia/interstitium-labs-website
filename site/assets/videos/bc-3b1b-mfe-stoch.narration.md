# Stochastic Calculus: Probability That Moves - Full Explainer Narration Script (Batch B44 - Build to Baseline)

**Course:** MS IN FINANCIAL ENGINEERING - INTERSTITIUM LABS  
**Video:** `bc-3b1b-mfe-stoch.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Ordinary calculus was built for a smooth world: curves with tangents, functions you can differentiate and trust. Prices refused to cooperate. A stock chart zoomed in never smooths out - it stays jagged at every scale - and the mathematics of finance had to be rebuilt for paths that wiggle too violently for the old chain rule to survive. That rebuild is stochastic calculus, the MFE's engine room.

**[2 - Plain-English definition]** In plain English, a stochastic process is a quantity evolving randomly in time. Brownian motion is the canonical one: increments are independent, normally distributed, with variance growing in proportion to elapsed time - the square-root-of-time scaling that runs all of option pricing. Ito's lemma is the field's corrected chain rule: differentiating a function of a Brownian path picks up an extra term from the path's quadratic variation - informally, the wiggle itself contributes drift. Geometric Brownian motion, drift plus proportional noise, becomes the standard model of a stock price, and risk-neutral valuation converts it into prices.

**[3 - Where you already use it]** You already feel square-root scaling in a crowded plaza: a lost child wandering randomly is not twice as far after twice the time in any useful planning sense - the plausible search radius grows like the square root, which is why search teams expand the perimeter slowly and still find people close. Diffusion is patient mathematics.

**[4 - Honest trade-off]** The honest trade-off: the model's elegance rests on fictions - continuous trading, constant volatility, no jumps - that real markets violate on schedule, most violently exactly when prices matter most. Volatility smiles, fat tails, and 2008 are the market's marginalia on Ito's clean page. The engineer prices with the model and capitalizes for its failure modes; only the amateur confuses the two jobs.

**[5 - Sticky analogy]** Picture ordinary calculus as tailoring for mannequins - perfect cloth on perfect stillness - and stochastic calculus as tailoring for dancers mid-performance: the measuring rules themselves must include the movement, or every seam is a lie by exactly the motion you ignored.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - and a model's assumptions are its first claim, so we read them first. Next, Noah and I close with the discipline that keeps the engineering honest: risk, measured before it measures you.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Prices refused to smooth out
- `[0:08-0:12]` Square-root time and Ito's extra term
- `[0:12-0:16]` The search radius in the plaza
- `[0:16-0:20]` Fictions, violated on schedule
- `[0:20-0:23]` Tailoring for dancers
- `[0:23-0:26]` Next: risk, measured first

## Full script (continuous)

Ordinary calculus was built for a smooth world: curves with tangents, functions you can differentiate and trust. Prices refused to cooperate. A stock chart zoomed in never smooths out - it stays jagged at every scale - and the mathematics of finance had to be rebuilt for paths that wiggle too violently for the old chain rule to survive. That rebuild is stochastic calculus, the MFE's engine room. In plain English, a stochastic process is a quantity evolving randomly in time. Brownian motion is the canonical one: increments are independent, normally distributed, with variance growing in proportion to elapsed time - the square-root-of-time scaling that runs all of option pricing. Ito's lemma is the field's corrected chain rule: differentiating a function of a Brownian path picks up an extra term from the path's quadratic variation - informally, the wiggle itself contributes drift. Geometric Brownian motion, drift plus proportional noise, becomes the standard model of a stock price, and risk-neutral valuation converts it into prices. You already feel square-root scaling in a crowded plaza: a lost child wandering randomly is not twice as far after twice the time in any useful planning sense - the plausible search radius grows like the square root, which is why search teams expand the perimeter slowly and still find people close. Diffusion is patient mathematics. The honest trade-off: the model's elegance rests on fictions - continuous trading, constant volatility, no jumps - that real markets violate on schedule, most violently exactly when prices matter most. Volatility smiles, fat tails, and 2008 are the market's marginalia on Ito's clean page. The engineer prices with the model and capitalizes for its failure modes; only the amateur confuses the two jobs. Picture ordinary calculus as tailoring for mannequins - perfect cloth on perfect stillness - and stochastic calculus as tailoring for dancers mid-performance: the measuring rules themselves must include the movement, or every seam is a lie by exactly the motion you ignored. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - and a model's assumptions are its first claim, so we read them first. Next, Noah and I close with the discipline that keeps the engineering honest: risk, measured before it measures you.
