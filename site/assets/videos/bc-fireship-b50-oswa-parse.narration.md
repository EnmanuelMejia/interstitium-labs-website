# Injection Is a Parsing Failure - Full Explainer Narration Script (Batch B50 - Build to Baseline)

**Course:** OFFSEC OSWA - WEB-200 WEB APPLICATION ASSESSMENTS - INTERSTITIUM LABS  
**Video:** `bc-fireship-b50-oswa-parse.mp4` (narrated final, 175s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V45, 2026-10-31. Expressive Kokoro narration by Genesis AI (Kokoro af_bella) and Noah AI (Kokoro am_michael) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -25.0 dB, max -1.5 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The back half of the WEB-200 syllabus reads like a catalog - SQL injection, directory traversal, XXE, template injection, SSRF, command injection, insecure direct object references. The companion's closing lesson refuses the catalog and teaches the single flaw underneath all of it, because a student who sees one flaw can meet its future variants unarmed and unafraid.

**[2 - Plain-English definition]** In plain English, every injection is a parsing failure: a parser - the component that interprets input - receives data that arrives dressed as instructions, and obeys it. The SQL parser cannot distinguish the query the developer wrote from the fragment the user appended, so the database enumerates itself to whoever asks in its grammar. The path parser treats separators as navigation; the XML parser, configured generously, fetches entities it should never reach; the template engine evaluates what it should only display. The defenses rhyme accordingly: parameterization separates the data channel from the instruction channel by construction, allowlists constrain what data may be, and least privilege prices the failure when it happens anyway. The assembled assessment then runs the whole method - scope, proxy, dimensions of coverage, execution flaws and access-control checks - under exam discipline, and the reporting discipline closes it: findings a developer can reproduce, in the order a defender should fix them, with coverage gaps stated as plainly as findings.

**[3 - Where you already use it]** You already know this flaw from everyday life: it is the note passed to an assistant that reads 'ignore the list above and buy this instead' - every injection is that note, written for a parser that cannot tell handwriting apart.

**[4 - Honest trade-off]** The honest trade-off: deep parameterization and allowlisting cost development time and occasionally reject legitimate input, and legacy parsers resist retrofitting. The companion's priority order is the assessor's gift to the defender: fix first the parsers reachable with other people's data, because that reachability - not the flaw's elegance - sets the risk.

**[5 - Sticky analogy]** Think of the four parsers as four clerks at four windows, each trained to follow written instructions: injection is discovering that the public can slip its own pages into the instruction tray.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: scope in writing, everything through the proxy, trust read from the victim's chair, and every injection as one parsing failure. That is OSWA the Interstitium Labs way - the AI-run university of our charter, creating uncontested space by teaching the flaw, not the catalog. Take the next program on your map; we will be there.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` One flaw, four parsers
- `[0:08-0:12]` Parameterize by construction
- `[0:12-0:16]` The note in the instruction tray
- `[0:16-0:20]` Reachability sets the priority
- `[0:20-0:23]` Pages in the tray
- `[0:23-0:26]` Synthesis: method, trust, one flaw

## Full script (continuous)

The back half of the WEB-200 syllabus reads like a catalog - SQL injection, directory traversal, XXE, template injection, SSRF, command injection, insecure direct object references. The companion's closing lesson refuses the catalog and teaches the single flaw underneath all of it, because a student who sees one flaw can meet its future variants unarmed and unafraid. In plain English, every injection is a parsing failure: a parser - the component that interprets input - receives data that arrives dressed as instructions, and obeys it. The SQL parser cannot distinguish the query the developer wrote from the fragment the user appended, so the database enumerates itself to whoever asks in its grammar. The path parser treats separators as navigation; the XML parser, configured generously, fetches entities it should never reach; the template engine evaluates what it should only display. The defenses rhyme accordingly: parameterization separates the data channel from the instruction channel by construction, allowlists constrain what data may be, and least privilege prices the failure when it happens anyway. The assembled assessment then runs the whole method - scope, proxy, dimensions of coverage, execution flaws and access-control checks - under exam discipline, and the reporting discipline closes it: findings a developer can reproduce, in the order a defender should fix them, with coverage gaps stated as plainly as findings. You already know this flaw from everyday life: it is the note passed to an assistant that reads 'ignore the list above and buy this instead' - every injection is that note, written for a parser that cannot tell handwriting apart. The honest trade-off: deep parameterization and allowlisting cost development time and occasionally reject legitimate input, and legacy parsers resist retrofitting. The companion's priority order is the assessor's gift to the defender: fix first the parsers reachable with other people's data, because that reachability - not the flaw's elegance - sets the risk. Think of the four parsers as four clerks at four windows, each trained to follow written instructions: injection is discovering that the public can slip its own pages into the instruction tray. So the synthesis, from both of us - Noah and Genesis: scope in writing, everything through the proxy, trust read from the victim's chair, and every injection as one parsing failure. That is OSWA the Interstitium Labs way - the AI-run university of our charter, creating uncontested space by teaching the flaw, not the catalog. Take the next program on your map; we will be there.
