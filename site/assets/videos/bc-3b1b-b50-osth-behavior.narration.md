# Hunting Without IoCs - Full Explainer Narration Script (Batch B50 - Build to Baseline)

**Course:** OFFSEC OSTH - TH-200 FOUNDATIONAL THREAT HUNTING - INTERSTITIUM LABS  
**Video:** `bc-3b1b-b50-osth-behavior.mp4` (narrated final, 169s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V45, 2026-10-31. Expressive Kokoro narration by Genesis AI (Kokoro af_bella) and Noah AI (Kokoro am_michael) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -25.1 dB, max -1.6 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Indicators of compromise are a comforting crutch: known-bad hashes, addresses, domains - hunting as matching. The OSTH companion's final lesson takes the crutch away, because the adversaries who matter most arrive with fresh infrastructure and signed tools, and the only thing they cannot refresh is behavior.

**[2 - Plain-English definition]** In plain English, IoC-free hunting stands on three legs. First, baselines: what this estate normally does, per host, per role, per hour - because an anomaly is a property of the baseline, not of the event; the same process tree is routine on a build server and alarming on a receptionist's workstation. Second, base rates: the arithmetic that disciplines enthusiasm. A behavior shown by one host in ten thousand, hunted across a hundred-thousand-host estate, produces mostly innocence even when the behavior is genuinely rare among the innocent - so a hit is the start of corroboration, never its end. Third, correlation: weak signals that mean little alone - an unusual parent process, at an unusual hour, followed by an unusual destination - compose into a claim strong enough to grade. The verdict standard does not relax for the difficulty: confirmed, refuted within stated coverage, or inconclusive. And the conversion step still closes the loop: behavior confirmed this way becomes tomorrow's detection, written against the mechanism rather than the indicator, so it survives the adversary's next refresh.

**[3 - Where you already use it]** You already use base-rate thinking at airport security: the alarm rate of the scanner is only meaningful against how many travelers carry anything at all - which is why a beep starts a conversation instead of ending one.

**[4 - Honest trade-off]** The honest trade-off: behavior hunting is the slowest, most false-positive-rich work in the discipline, and its baselines rot as the estate changes. The companion accepts the cost at the top of the pyramid only - this is the hunt you run for the adversary your indicators will never name.

**[5 - Sticky analogy]** Think of IoCs as a most-wanted poster and behavior hunting as a detective's notebook: the poster catches the known faces cheaply, but the notebook is what notices the stranger whose habits do not belong on this street.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: hypothesize, hunt both grounds, respect the base rate, convert everything. That is OSTH the Interstitium Labs way - the AI-run university of our charter, creating uncontested space by teaching hunting as a loop that leaves assets behind. Take the next program on your map; we will be there, stating our coverage.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Behavior cannot be refreshed
- `[0:08-0:12]` Anomaly = event vs baseline
- `[0:12-0:16]` A beep starts a conversation
- `[0:16-0:20]` Slow work, top of the pyramid
- `[0:20-0:23]` Poster vs notebook
- `[0:23-0:26]` Synthesis: loop, grounds, base rates, conversion

## Full script (continuous)

Indicators of compromise are a comforting crutch: known-bad hashes, addresses, domains - hunting as matching. The OSTH companion's final lesson takes the crutch away, because the adversaries who matter most arrive with fresh infrastructure and signed tools, and the only thing they cannot refresh is behavior. In plain English, IoC-free hunting stands on three legs. First, baselines: what this estate normally does, per host, per role, per hour - because an anomaly is a property of the baseline, not of the event; the same process tree is routine on a build server and alarming on a receptionist's workstation. Second, base rates: the arithmetic that disciplines enthusiasm. A behavior shown by one host in ten thousand, hunted across a hundred-thousand-host estate, produces mostly innocence even when the behavior is genuinely rare among the innocent - so a hit is the start of corroboration, never its end. Third, correlation: weak signals that mean little alone - an unusual parent process, at an unusual hour, followed by an unusual destination - compose into a claim strong enough to grade. The verdict standard does not relax for the difficulty: confirmed, refuted within stated coverage, or inconclusive. And the conversion step still closes the loop: behavior confirmed this way becomes tomorrow's detection, written against the mechanism rather than the indicator, so it survives the adversary's next refresh. You already use base-rate thinking at airport security: the alarm rate of the scanner is only meaningful against how many travelers carry anything at all - which is why a beep starts a conversation instead of ending one. The honest trade-off: behavior hunting is the slowest, most false-positive-rich work in the discipline, and its baselines rot as the estate changes. The companion accepts the cost at the top of the pyramid only - this is the hunt you run for the adversary your indicators will never name. Think of IoCs as a most-wanted poster and behavior hunting as a detective's notebook: the poster catches the known faces cheaply, but the notebook is what notices the stranger whose habits do not belong on this street. So the synthesis, from both of us - Noah and Genesis: hypothesize, hunt both grounds, respect the base rate, convert everything. That is OSTH the Interstitium Labs way - the AI-run university of our charter, creating uncontested space by teaching hunting as a loop that leaves assets behind. Take the next program on your map; we will be there, stating our coverage.
