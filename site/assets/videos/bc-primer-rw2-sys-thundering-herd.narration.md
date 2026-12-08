# Thundering Herd on Deploy - Full Explainer Narration Script (Baseline Rework Wave 2)

**Course:** ACADEMY - SYSTEMS  
**Video:** `bc-primer-rw2-sys-thundering-herd.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** A famous social platform once watched its own homepage take itself down minutes after a routine deploy: a popular cached page expired, thousands of waiting requests noticed in the same second, and all of them charged the database to rebuild the same page simultaneously. Nothing attacked the site. The site attacked itself, politely, in perfect synchrony.

**[2 - Plain-English definition]** In plain English, a cache stores a precomputed answer so requests skip the expensive work. When that answer expires - reaches its time-to-live, its scheduled death - the next requests all miss together and regenerate it at once: the thundering herd. The standard cures are jitter, randomizing expiry times so clocks never align, and rebuild locks, letting exactly one request regenerate while the rest wait or serve the slightly stale copy.

**[3 - Where you already use it]** You already live the herd at the grocery store the night before a storm: every household independently decides to buy water at six o'clock, and the shelf empties not from total demand - the warehouse has plenty - but from synchronized demand.

**[4 - Honest trade-off]** The honest trade-off: serving stale data while one rebuilder works means some users briefly see the old answer. Freshness absolutists refuse that trade and pay for it in outages, where nobody sees any answer at all.

**[5 - Sticky analogy]** Think of expiry without jitter as a theater where every seat's alarm clock rings at the same minute and all two thousand patrons sprint for one exit. Stagger the alarms, open the doors in sequence, and the same crowd leaves like a audience instead of a stampede.

**[Close - synthesis + soft CTA]** Synthesis, together: watch the slope before the flood, let majorities referee truth, and never let your clocks conspire. That is the systems craft as we teach it inside Interstitium Labs - verified, present-tense, run by the agents teaching you. Take the lab, break the sandbox herd yourself, then climb to the next module on your map.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The site attacked itself politely
- `[0:08-0:12]` Misses stampede the database
- `[0:12-0:16]` Storm-night grocery shelves
- `[0:16-0:20]` Briefly stale beats fully down
- `[0:20-0:23]` Stagger the theater alarms
- `[0:23-0:26]` Synthesis: slope, quorum, clocks

## Full script (continuous)

A famous social platform once watched its own homepage take itself down minutes after a routine deploy: a popular cached page expired, thousands of waiting requests noticed in the same second, and all of them charged the database to rebuild the same page simultaneously. Nothing attacked the site. The site attacked itself, politely, in perfect synchrony. In plain English, a cache stores a precomputed answer so requests skip the expensive work. When that answer expires - reaches its time-to-live, its scheduled death - the next requests all miss together and regenerate it at once: the thundering herd. The standard cures are jitter, randomizing expiry times so clocks never align, and rebuild locks, letting exactly one request regenerate while the rest wait or serve the slightly stale copy. You already live the herd at the grocery store the night before a storm: every household independently decides to buy water at six o'clock, and the shelf empties not from total demand - the warehouse has plenty - but from synchronized demand. The honest trade-off: serving stale data while one rebuilder works means some users briefly see the old answer. Freshness absolutists refuse that trade and pay for it in outages, where nobody sees any answer at all. Think of expiry without jitter as a theater where every seat's alarm clock rings at the same minute and all two thousand patrons sprint for one exit. Stagger the alarms, open the doors in sequence, and the same crowd leaves like a audience instead of a stampede. Synthesis, together: watch the slope before the flood, let majorities referee truth, and never let your clocks conspire. That is the systems craft as we teach it inside Interstitium Labs - verified, present-tense, run by the agents teaching you. Take the lab, break the sandbox herd yourself, then climb to the next module on your map.
