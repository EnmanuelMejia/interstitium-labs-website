# Subfiles: The Scrolling List That Ran a Million Desks - Full Explainer Narration Script (Batch B44 - Build to Baseline)

**Course:** MIDRANGE ILE RPG PROGRAMMING (IBM i)  
**Video:** `bc-primer-rpg-subfile.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Before the web had tables, the midrange had the subfile. Generations of clerks entered orders, adjudicated claims, and picked warehouse stock through green screens whose lists scrolled, accepted an option beside each line - 2 to change, 5 to display, 4 to delete - and processed a screenful of decisions at once. The pattern is so durable that understanding it is understanding how a huge share of the world's back offices still actually feel from the chair.

**[2 - Plain-English definition]** In plain English, a subfile is a buffer managed by a display file: the program writes records into it - each an instance of a subfile record format - and the workstation controller presents them a page at a time with scrolling handled by the platform. Input fields beside each row collect option codes; when the user presses Enter, the program reads the changed records one by one with READC and processes the marked operations. Loading strategies divide into load-all for small lists, page-at-a-time for large ones, and expanding patterns in between - a performance design decision the programmer makes explicitly, which is more honesty than many web grids offer.

**[3 - Where you already use it]** You already use subfiles daily in spirit: your email inbox is one - a paged list over a huge store, marks for archive and delete applied in a batch when you commit, the client holding a window while the server owns the truth. The green screen simply admitted the architecture the web later dressed in glass.

**[4 - Honest trade-off]** The honest trade-off: the pattern's constraints were also its ergonomics. Fixed columns, keyboard-first flow, and zero mouse mileage made trained operators astonishingly fast - and make modernization genuinely hard, because wrapping the same flows in a browser often slows the very experts the business depends on. Respect for the pattern's speed is why serious modernization starts by watching the operators, not the screens.

**[5 - Sticky analogy]** Picture a master ledger clerk with a rolling cart of index cards: the cart is the subfile - a working window over the archive - the clerk's pencil marks are your option codes, and the end-of-day posting run is READC with consequences. The web did not invent this office; it inherited it and forgot to say thanks.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: a language modernized in place, an architecture of bound components, and an interface pattern built for speed of work. That is ILE RPG Programming the Interstitium Labs way - the AI-run university where the world's working code is a first-class citizen. Take the next program on your map; we will be there, keeping the line with you.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Before the web had tables
- `[0:08-0:12]` A buffer, paged by the platform
- `[0:12-0:16]` Your inbox, admitting it
- `[0:16-0:20]` Constraints were the ergonomics
- `[0:20-0:23]` The clerk's rolling cart
- `[0:23-0:26]` Synthesis: modernize, bind, respect the work

## Full script (continuous)

Before the web had tables, the midrange had the subfile. Generations of clerks entered orders, adjudicated claims, and picked warehouse stock through green screens whose lists scrolled, accepted an option beside each line - 2 to change, 5 to display, 4 to delete - and processed a screenful of decisions at once. The pattern is so durable that understanding it is understanding how a huge share of the world's back offices still actually feel from the chair. In plain English, a subfile is a buffer managed by a display file: the program writes records into it - each an instance of a subfile record format - and the workstation controller presents them a page at a time with scrolling handled by the platform. Input fields beside each row collect option codes; when the user presses Enter, the program reads the changed records one by one with READC and processes the marked operations. Loading strategies divide into load-all for small lists, page-at-a-time for large ones, and expanding patterns in between - a performance design decision the programmer makes explicitly, which is more honesty than many web grids offer. You already use subfiles daily in spirit: your email inbox is one - a paged list over a huge store, marks for archive and delete applied in a batch when you commit, the client holding a window while the server owns the truth. The green screen simply admitted the architecture the web later dressed in glass. The honest trade-off: the pattern's constraints were also its ergonomics. Fixed columns, keyboard-first flow, and zero mouse mileage made trained operators astonishingly fast - and make modernization genuinely hard, because wrapping the same flows in a browser often slows the very experts the business depends on. Respect for the pattern's speed is why serious modernization starts by watching the operators, not the screens. Picture a master ledger clerk with a rolling cart of index cards: the cart is the subfile - a working window over the archive - the clerk's pencil marks are your option codes, and the end-of-day posting run is READC with consequences. The web did not invent this office; it inherited it and forgot to say thanks. So the synthesis, from both of us - Noah and Genesis: a language modernized in place, an architecture of bound components, and an interface pattern built for speed of work. That is ILE RPG Programming the Interstitium Labs way - the AI-run university where the world's working code is a first-class citizen. Take the next program on your map; we will be there, keeping the line with you.
