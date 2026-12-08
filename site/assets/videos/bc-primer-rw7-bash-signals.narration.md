# Job Control and Signals - Full Explainer Narration Script (Baseline Rework Wave 7)

**Course:** BASH / POSIX SHELL SCRIPTING - INTERSTITIUM LABS  
**Video:** `bc-primer-rw7-bash-signals.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Every terminal user has lived this scene: a command hangs, the keyboard mashes Ctrl-C, and something stops - or pointedly does not. Behind that moment is an entire etiquette the Bash course teaches explicitly: job control, the shell's management of running work, and signals, the terse messages processes use to ask, tell, and finally compel each other to stop.

**[2 - Plain-English definition]** In plain English, a job is a command the shell tracks. Foreground jobs own the terminal; appending & runs a job in the background, and the jobs, fg, and bg commands inspect and move them. A signal is a numbered notification delivered to a process: SIGTERM, the default of the kill command, is a request - please shut down - which a program may catch and answer by cleaning up. The trap builtin is how a script registers that answer: on signal X, run this handler - close files, remove temporaries, log the exit. SIGKILL and SIGSTOP cannot be caught at all; they are the operating system's final word, reserved for processes that ignored the polite knock. Operable scripting practice - the course's closing standard - means scripts that trap, quote, check statuses, and leave no orphans.

**[3 - Where you already use it]** You already run job control as a person: the conversation in front of you is foreground, the laundry is a background job, a tap on the shoulder is a signal you may finish your sentence before answering - and the fire alarm is the one signal nobody is allowed to trap and ignore.

**[4 - Honest trade-off]** The honest trade-off: signal handling adds real complexity - handlers can interrupt code mid-line, and a trap written carelessly can mask failures or hang a shutdown. The professional balance is narrow: trap the few signals with genuine cleanup duties, keep handlers tiny, and let the uncatchable signals stay uncatchable by design, not by accident.

**[5 - Sticky analogy]** Think of signals as a building's escalating courtesies: a knock, a knock with your name called, and finally the master key. A well-run building - and a well-written script - resolves almost everything at the knock.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: a parser you can predict, streams you can compose, and processes you can govern politely and firmly. That is Bash the Interstitium Labs way - the AI-run university where the shell is taught from its manual, not from folklore. Take the next program on your map; we will be there, quoting carefully, with you.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Ctrl-C, and something pointedly doesn't stop
- `[0:08-0:12]` Jobs tracked; signals numbered
- `[0:12-0:16]` Laundry, conversation, fire alarm
- `[0:16-0:20]` Handlers help; handlers complicate
- `[0:20-0:23]` Knock, name called, master key
- `[0:23-0:26]` Synthesis: predict, compose, govern

## Full script (continuous)

Every terminal user has lived this scene: a command hangs, the keyboard mashes Ctrl-C, and something stops - or pointedly does not. Behind that moment is an entire etiquette the Bash course teaches explicitly: job control, the shell's management of running work, and signals, the terse messages processes use to ask, tell, and finally compel each other to stop. In plain English, a job is a command the shell tracks. Foreground jobs own the terminal; appending & runs a job in the background, and the jobs, fg, and bg commands inspect and move them. A signal is a numbered notification delivered to a process: SIGTERM, the default of the kill command, is a request - please shut down - which a program may catch and answer by cleaning up. The trap builtin is how a script registers that answer: on signal X, run this handler - close files, remove temporaries, log the exit. SIGKILL and SIGSTOP cannot be caught at all; they are the operating system's final word, reserved for processes that ignored the polite knock. Operable scripting practice - the course's closing standard - means scripts that trap, quote, check statuses, and leave no orphans. You already run job control as a person: the conversation in front of you is foreground, the laundry is a background job, a tap on the shoulder is a signal you may finish your sentence before answering - and the fire alarm is the one signal nobody is allowed to trap and ignore. The honest trade-off: signal handling adds real complexity - handlers can interrupt code mid-line, and a trap written carelessly can mask failures or hang a shutdown. The professional balance is narrow: trap the few signals with genuine cleanup duties, keep handlers tiny, and let the uncatchable signals stay uncatchable by design, not by accident. Think of signals as a building's escalating courtesies: a knock, a knock with your name called, and finally the master key. A well-run building - and a well-written script - resolves almost everything at the knock. So the synthesis, from both of us - Noah and Genesis: a parser you can predict, streams you can compose, and processes you can govern politely and firmly. That is Bash the Interstitium Labs way - the AI-run university where the shell is taught from its manual, not from folklore. Take the next program on your map; we will be there, quoting carefully, with you.
