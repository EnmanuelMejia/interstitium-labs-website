# A Compiler in Your Editor - Full Explainer Narration Script (Baseline Rework Wave 22)

**Course:** ECLIPSE IDE 2026-09 - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw22-ecl-jdt.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The edit-compile-run loop of older toolchains taught a painful rhythm: write for twenty minutes, compile, and receive a list of forty errors that all happened sometime in the past. JDT was built to collapse that loop to zero - and once you have worked with errors appearing at the keystroke that caused them, the old rhythm feels like developing by post.

**[2 - Plain-English definition]** In plain English, the Java Development Tools put a compiler inside the editor. The incremental compiler recompiles only what your edit touched, continuously, so the Problems view is a live feed of the present, not a post-mortem. Content Assist, on Ctrl+Space, proposes completions ranked by relevance - methods, fields, types - drawn from that live model of your code. Quick Fix, on Ctrl+1, goes further: at an error or warning it offers the repairs - add the import, create the missing method, change the type - and applies the one you pick across the code correctly. Save actions automate the housekeeping on every save: formatting and organizing imports, so style stops being a review comment. And because JDT holds a semantic model, its search finds references and declarations by meaning, not by text. The hands-on proof is the laboratory Quick Fix and a workspace-wide rename: repair a broken project using fixes, then rename a type used in hundreds of places and watch the model, not a text search, do the work.

**[3 - Where you already use it]** You already trust this pattern in a word processor: the red underline arrives while the sentence is still in your head, when fixing it costs one keystroke instead of a reread.

**[4 - Honest trade-off]** The honest trade-off: a helpful editor can become a crutch - accepting proposals without reading them ships code you did not quite write. The program's discipline is review-the-fix: assist proposes, you decide, every time.

**[5 - Sticky analogy]** Think of JDT as a co-pilot who reads the chart continuously and taps the one wrong switch the moment your hand moves toward it - not after the alarm sounds.

**[Close - synthesis + soft CTA]** I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats fast, honest feedback as a learning control: the shorter the loop between error and correction, the deeper the understanding compounds. That is Blue Ocean work, and hyperstition generated the honest way - present-tense proof the market can step into. Next, Noah and I close the program together: the build file as truth, team Git, and preferences with scopes.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Errors by post, no more
- `[0:08-0:12]` Assist, quick fix, live compile
- `[0:12-0:16]` The red underline, in time
- `[0:16-0:20]` Assistance versus the crutch
- `[0:20-0:23]` The co-pilot taps the switch
- `[0:23-0:26]` Next: build truth and team artefacts

## Full script (continuous)

The edit-compile-run loop of older toolchains taught a painful rhythm: write for twenty minutes, compile, and receive a list of forty errors that all happened sometime in the past. JDT was built to collapse that loop to zero - and once you have worked with errors appearing at the keystroke that caused them, the old rhythm feels like developing by post. In plain English, the Java Development Tools put a compiler inside the editor. The incremental compiler recompiles only what your edit touched, continuously, so the Problems view is a live feed of the present, not a post-mortem. Content Assist, on Ctrl+Space, proposes completions ranked by relevance - methods, fields, types - drawn from that live model of your code. Quick Fix, on Ctrl+1, goes further: at an error or warning it offers the repairs - add the import, create the missing method, change the type - and applies the one you pick across the code correctly. Save actions automate the housekeeping on every save: formatting and organizing imports, so style stops being a review comment. And because JDT holds a semantic model, its search finds references and declarations by meaning, not by text. The hands-on proof is the laboratory Quick Fix and a workspace-wide rename: repair a broken project using fixes, then rename a type used in hundreds of places and watch the model, not a text search, do the work. You already trust this pattern in a word processor: the red underline arrives while the sentence is still in your head, when fixing it costs one keystroke instead of a reread. The honest trade-off: a helpful editor can become a crutch - accepting proposals without reading them ships code you did not quite write. The program's discipline is review-the-fix: assist proposes, you decide, every time. Think of JDT as a co-pilot who reads the chart continuously and taps the one wrong switch the moment your hand moves toward it - not after the alarm sounds. I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats fast, honest feedback as a learning control: the shorter the loop between error and correction, the deeper the understanding compounds. That is Blue Ocean work, and hyperstition generated the honest way - present-tense proof the market can step into. Next, Noah and I close the program together: the build file as truth, team Git, and preferences with scopes.
