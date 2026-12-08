# Pipelines and Redirection - Full Explainer Narration Script (Baseline Rework Wave 7)

**Course:** BASH / POSIX SHELL SCRIPTING - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw7-bash-pipes.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** In 1973 a Unix programmer named Doug McIlroy wrote a memo arguing that programs should connect like garden hoses - screw one onto another and let data flow. The pipeline that memo inspired is now half a century old, still taught in this course verbatim, and still the fastest way to make a computer do something new: not by writing a program, but by composing programs that already exist.

**[2 - Plain-English definition]** In plain English, every process is born with three streams: standard input, its inbox; standard output, its results; and standard error, its complaints and logs - kept separate so results stay clean. A pipe, spelled |, connects one program's output to the next program's input, and the shell runs them concurrently, data flowing as it is produced. Redirection spells the landings: > writes output to a file, >> appends, < feeds a file as input, and 2> routes the error stream separately. Control structures - loops, conditionals, functions - then let a script make decisions, and parameters and expansion feed it arguments safely.

**[3 - Where you already use it]** You already pipeline in a kitchen sink assembly line: wash, rinse, dry, rack - each station does one thing, hands its output to the next station's input, and the person routing dishes never re-washes a dry plate. Nobody designs one mega-tool that does all four; the line is the tool.

**[4 - Honest trade-off]** The honest trade-off: pipelines are opaque at the joints. A stage that fails silently can pass empty input downstream and produce a confident, wrong result; quoting and exit-status checks - the shell's discipline for noticing failures - are what separate a pipeline from a prayer. Long chains also strain readability, which is why grown scripts promote important chains into functions with names.

**[5 - Sticky analogy]** Picture each program as a Lego brick with exactly two studs: one accepts a stream, one emits one. The shell's genius is not any brick - it is that every brick ever made fits every other, across fifty years of authors who never met.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a pipeline's output is a claim; its exit statuses are the audit. Next, Noah and I take the signals: job control, traps, and scripts that behave like citizens of the machine.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` A 1973 memo about garden hoses
- `[0:08-0:12]` Out becomes in; errors kept separate
- `[0:12-0:16]` Wash, rinse, dry, rack
- `[0:16-0:20]` Silent stages produce confident wrongs
- `[0:20-0:23]` Bricks that fit across fifty years
- `[0:23-0:26]` Next: signals and citizens

## Full script (continuous)

In 1973 a Unix programmer named Doug McIlroy wrote a memo arguing that programs should connect like garden hoses - screw one onto another and let data flow. The pipeline that memo inspired is now half a century old, still taught in this course verbatim, and still the fastest way to make a computer do something new: not by writing a program, but by composing programs that already exist. In plain English, every process is born with three streams: standard input, its inbox; standard output, its results; and standard error, its complaints and logs - kept separate so results stay clean. A pipe, spelled |, connects one program's output to the next program's input, and the shell runs them concurrently, data flowing as it is produced. Redirection spells the landings: > writes output to a file, >> appends, < feeds a file as input, and 2> routes the error stream separately. Control structures - loops, conditionals, functions - then let a script make decisions, and parameters and expansion feed it arguments safely. You already pipeline in a kitchen sink assembly line: wash, rinse, dry, rack - each station does one thing, hands its output to the next station's input, and the person routing dishes never re-washes a dry plate. Nobody designs one mega-tool that does all four; the line is the tool. The honest trade-off: pipelines are opaque at the joints. A stage that fails silently can pass empty input downstream and produce a confident, wrong result; quoting and exit-status checks - the shell's discipline for noticing failures - are what separate a pipeline from a prayer. Long chains also strain readability, which is why grown scripts promote important chains into functions with names. Picture each program as a Lego brick with exactly two studs: one accepts a stream, one emits one. The shell's genius is not any brick - it is that every brick ever made fits every other, across fifty years of authors who never met. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a pipeline's output is a claim; its exit statuses are the audit. Next, Noah and I take the signals: job control, traps, and scripts that behave like citizens of the machine.
