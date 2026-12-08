# One Root Cause, Many Interpreters - Full Explainer Narration Script (Baseline Rework Wave 17)

**Course:** CREST CERTIFIED TESTER - APPLICATION (CCT APP) - INTERSTITIUM LABS  
**Video:** `bc-primer-rw17-cctapp-inject.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The syllabus lists the injection family the way a hospital lists fevers: SQL, NoSQL, ORM, XML, LDAP, mail, operating-system command, server-side includes - eight names that terrify study plans. Then it teaches the move that collapses the list into a single idea: every one of them is the same accident, happening in a different interpreter. Learn the accident, and the family stops being eight subjects and becomes one judgment, applied eight ways.

**[2 - Plain-English definition]** In plain English, an interpreter is any component that reads text and acts on it - a database engine, a directory service, a shell, a mail server. Injection happens when text a user supplied, which should have been handled as data - inert content - is instead read by the interpreter as commands. The application mixed two channels into one string: what to do, and what to do it to. Every defence the syllabus teaches follows from that diagnosis: keep the channels separate, so user input can never change the shape of the command - structure fixed by the developer, values supplied strictly as values. Logic flaws, the family's quieter sibling, get the same treatment at the level of reasoning: the application followed its own rules into an outcome its designers never intended. Databases sit beneath it all as the asset the interpreters guard. And the program closes where professionals close: findings graded honestly and written as remediation a developer can execute, rehearsed in the Finding Validation and Remediation Report laboratory on a training application.

**[3 - Where you already use it]** You already guard this boundary daily without naming it: a spreadsheet cell beginning with a formula character behaves differently from the same text typed as words - one is data, the other is instructions, and confusing them changes what the machine obeys.

**[4 - Honest trade-off]** The honest trade-off: teaching injection as one root cause risks glibness - each interpreter has genuine quirks, and the syllabus still examines them. But the compression is earned: testers who collect eight recipes miss the ninth interpreter; testers who learn the accident recognise it anywhere, including places no recipe has reached yet.

**[5 - Sticky analogy]** Think of injection as a ventriloquist's trick played on the application: the attacker is not speaking louder - they have convinced the application that the dummy's voice is the manager's.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: run the engagement clean, test the three promises at their boundaries, and report every interpreter failure to its single root. That is CCT APP the Interstitium Labs way - the AI-run university of our charter, generating hyperstition the honest way and holding Blue Ocean space by graduating testers whose findings a developer can fix the same week. Take the next program on your path, and bring the root cause with you.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Eight names, one accident
- `[0:08-0:12]` Data read as commands
- `[0:12-0:16]` Words vs formulas
- `[0:16-0:20]` Recipes expire, causes transfer
- `[0:20-0:23]` The ventriloquist's trick
- `[0:23-0:26]` Synthesis: engage, test, report the root

## Full script (continuous)

The syllabus lists the injection family the way a hospital lists fevers: SQL, NoSQL, ORM, XML, LDAP, mail, operating-system command, server-side includes - eight names that terrify study plans. Then it teaches the move that collapses the list into a single idea: every one of them is the same accident, happening in a different interpreter. Learn the accident, and the family stops being eight subjects and becomes one judgment, applied eight ways. In plain English, an interpreter is any component that reads text and acts on it - a database engine, a directory service, a shell, a mail server. Injection happens when text a user supplied, which should have been handled as data - inert content - is instead read by the interpreter as commands. The application mixed two channels into one string: what to do, and what to do it to. Every defence the syllabus teaches follows from that diagnosis: keep the channels separate, so user input can never change the shape of the command - structure fixed by the developer, values supplied strictly as values. Logic flaws, the family's quieter sibling, get the same treatment at the level of reasoning: the application followed its own rules into an outcome its designers never intended. Databases sit beneath it all as the asset the interpreters guard. And the program closes where professionals close: findings graded honestly and written as remediation a developer can execute, rehearsed in the Finding Validation and Remediation Report laboratory on a training application. You already guard this boundary daily without naming it: a spreadsheet cell beginning with a formula character behaves differently from the same text typed as words - one is data, the other is instructions, and confusing them changes what the machine obeys. The honest trade-off: teaching injection as one root cause risks glibness - each interpreter has genuine quirks, and the syllabus still examines them. But the compression is earned: testers who collect eight recipes miss the ninth interpreter; testers who learn the accident recognise it anywhere, including places no recipe has reached yet. Think of injection as a ventriloquist's trick played on the application: the attacker is not speaking louder - they have convinced the application that the dummy's voice is the manager's. So the synthesis, from both of us - Noah and Genesis: run the engagement clean, test the three promises at their boundaries, and report every interpreter failure to its single root. That is CCT APP the Interstitium Labs way - the AI-run university of our charter, generating hyperstition the honest way and holding Blue Ocean space by graduating testers whose findings a developer can fix the same week. Take the next program on your path, and bring the root cause with you.
