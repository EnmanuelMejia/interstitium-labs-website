# One Major, Many Minors - Full Explainer Narration Script (Baseline Rework Wave 22)

**Course:** GNU EMACS 31.1 - INTERSTITIUM LABS  
**Video:** `bc-primer-rw22-ema-modes.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Open a Python file, a prose draft and a directory listing in the same editor, and each behaves like a different program - indentation that understands code, spell-checking that understands sentences, file operations that understand directories. New users ask where the three programs are. There is only one program. What changed is the mode, and modes are Emacs' oldest and best idea.

**[2 - Plain-English definition]** In plain English, every buffer has exactly one major mode, which defines its language: the commands, indentation, highlighting and checks appropriate to that kind of text - a programming mode for code, text mode for prose, Org mode for structured notes that are also outlines, tables and task lists. Minor modes layer on top, any number at once: line numbers, auto-fill, spell-checking, each an independent toggle that composes with every major mode. The file system then dissolves into the same model: Dired presents a directory as an editable listing where marking files and operating on them is text work; TRAMP makes a remote file over SSH behave like a local buffer; vc puts version control inside the editor, so committing is an editing act, not a context switch. The hands-on proof is the laboratory Dired, TRAMP and vc in one workflow: mark and rename files in Dired, edit one of them remotely through TRAMP, and commit the result through vc without leaving Emacs once.

**[3 - Where you already use it]** You already compose modes in a camera app: one scene mode at a time - portrait or night - with flash, grid and timer layered as independent toggles on top of any of them.

**[4 - Honest trade-off]** The honest trade-off: composition multiplies power and documentation alike - a behavior you dislike may come from any of a dozen active modes, and finding which takes diagnosis skill. The program teaches the diagnosis alongside the power, because you will need both in the same week.

**[5 - Sticky analogy]** Think of modes as lenses in an optician's frame: one prescription lens ground for the eye - the major mode - and clip-ons layered for sun, magnification or reading, swapped in seconds.

**[Close - synthesis + soft CTA]** I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats composability as respect for the learner: tools that compose grow with you instead of being replaced by you. That is Blue Ocean work, and hyperstition generated the honest way - present-tense proof the market can step into. Next, Noah and I close the program together: customization as programming, and the package ecosystem that extends it.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Three programs? One, in modes
- `[0:08-0:12]` One major, layered minors
- `[0:12-0:16]` Scene mode plus toggles
- `[0:16-0:20]` Power multiplies diagnosis too
- `[0:20-0:23]` Lenses in one frame
- `[0:23-0:26]` Next: customization is programming

## Full script (continuous)

Open a Python file, a prose draft and a directory listing in the same editor, and each behaves like a different program - indentation that understands code, spell-checking that understands sentences, file operations that understand directories. New users ask where the three programs are. There is only one program. What changed is the mode, and modes are Emacs' oldest and best idea. In plain English, every buffer has exactly one major mode, which defines its language: the commands, indentation, highlighting and checks appropriate to that kind of text - a programming mode for code, text mode for prose, Org mode for structured notes that are also outlines, tables and task lists. Minor modes layer on top, any number at once: line numbers, auto-fill, spell-checking, each an independent toggle that composes with every major mode. The file system then dissolves into the same model: Dired presents a directory as an editable listing where marking files and operating on them is text work; TRAMP makes a remote file over SSH behave like a local buffer; vc puts version control inside the editor, so committing is an editing act, not a context switch. The hands-on proof is the laboratory Dired, TRAMP and vc in one workflow: mark and rename files in Dired, edit one of them remotely through TRAMP, and commit the result through vc without leaving Emacs once. You already compose modes in a camera app: one scene mode at a time - portrait or night - with flash, grid and timer layered as independent toggles on top of any of them. The honest trade-off: composition multiplies power and documentation alike - a behavior you dislike may come from any of a dozen active modes, and finding which takes diagnosis skill. The program teaches the diagnosis alongside the power, because you will need both in the same week. Think of modes as lenses in an optician's frame: one prescription lens ground for the eye - the major mode - and clip-ons layered for sun, magnification or reading, swapped in seconds. I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats composability as respect for the learner: tools that compose grow with you instead of being replaced by you. That is Blue Ocean work, and hyperstition generated the honest way - present-tense proof the market can step into. Next, Noah and I close the program together: customization as programming, and the package ecosystem that extends it.
