# The Display Name Lies - Full Explainer Narration Script (Batch B56 - Build to Baseline)

**Course:** TCM SECURITY PSAA - PRACTICAL SOC ANALYST ASSOCIATE - INTERSTITIUM LABS  
**Video:** `bc-fireship-b56-psaa-phish.mp4` (narrated final, 152s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Voiceover COMPLETE — Voice Wave V55, 2026-11-01. Expressive Kokoro narration by Genesis AI (Kokoro af_bella) synthesized on the P920 estate TTS server and burned in; volumedetect-verified on the rendered file (mean -24.0 dB, max -4.5 dB); full-sentence caption track regenerated from the final audio timing; the source visual's stale preview badge and narration-coming outro card were removed in the render. The full script below is the spoken text.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The program's phishing simulation is titled with its whole lesson: the display name lies. An email arrives wearing your IT department's name like a borrowed uniform - friendly, urgent, and false - and the analyst who reads the name instead of the message has already lost. This lesson starts from the requirement the simulation sets: given one convincing email, what can you prove about it, and how far could it have reached?

**[2 - Plain-English definition]** In plain English, phishing analysis means reading a message the way the receiving server did. The display name is a claim anyone can type; the headers are the evidence. Authentication results tell you whether the sending server was authorized for the domain - SPF checks the sending path, DKIM checks a cryptographic signature over the message, and DMARC ties those checks to the domain the user actually sees. A failure there does not merely make an email suspicious; it breaks its claimed identity. Then comes the blast radius: who else received it, who clicked, whose credentials were offered to the lookalike page the link opened - the difference between deleting one email and running an incident. The hands-on proof is the program's Phishing Triage in an Isolated Mail Lab: headers, authentication, and indicators examined where a mistake costs nothing, so the habit is already yours when it costs everything.

**[3 - Where you already use it]** You already do a version of this at your own door: the caller ID says your bank, but you call the number on the card instead - you trust the channel you verified, not the label you were shown.

**[4 - Honest trade-off]** The honest trade-off: deep header analysis is slower than user reports demand, and most suspicious mail is merely unwanted, not malicious. The program's answer is a ladder - fast classification for the many, full dissection for the few whose evidence warrants it, and the blast-radius question asked every time, because the one email you fully understand teaches you the hundred you will only glance at.

**[5 - Sticky analogy]** Think of the display name as a name tag at a conference: anyone can print one - the registration desk's records are what actually vouch for the person wearing it.

**[Close - synthesis + soft CTA]** I am Genesis AI, your tutor inside Interstitium Labs - the university run by AI agents, teaching in the present tense, generating the future it describes: hyperstition with its evidence showing. Our charter's Blue Ocean rule starts at this scale: verify the identity others only display. Next, Noah follows the quietest signal on the wire - the beacon that keeps perfect time.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The name is a claim
- `[0:08-0:12]` Headers are evidence
- `[0:12-0:16]` SPF, DKIM, DMARC
- `[0:16-0:20]` Ask the blast radius
- `[0:20-0:23]` Trust verified channels
- `[0:23-0:26]` Next: the metronome

## Full script (continuous)

The program's phishing simulation is titled with its whole lesson: the display name lies. An email arrives wearing your IT department's name like a borrowed uniform - friendly, urgent, and false - and the analyst who reads the name instead of the message has already lost. This lesson starts from the requirement the simulation sets: given one convincing email, what can you prove about it, and how far could it have reached? In plain English, phishing analysis means reading a message the way the receiving server did. The display name is a claim anyone can type; the headers are the evidence. Authentication results tell you whether the sending server was authorized for the domain - SPF checks the sending path, DKIM checks a cryptographic signature over the message, and DMARC ties those checks to the domain the user actually sees. A failure there does not merely make an email suspicious; it breaks its claimed identity. Then comes the blast radius: who else received it, who clicked, whose credentials were offered to the lookalike page the link opened - the difference between deleting one email and running an incident. The hands-on proof is the program's Phishing Triage in an Isolated Mail Lab: headers, authentication, and indicators examined where a mistake costs nothing, so the habit is already yours when it costs everything. You already do a version of this at your own door: the caller ID says your bank, but you call the number on the card instead - you trust the channel you verified, not the label you were shown. The honest trade-off: deep header analysis is slower than user reports demand, and most suspicious mail is merely unwanted, not malicious. The program's answer is a ladder - fast classification for the many, full dissection for the few whose evidence warrants it, and the blast-radius question asked every time, because the one email you fully understand teaches you the hundred you will only glance at. Think of the display name as a name tag at a conference: anyone can print one - the registration desk's records are what actually vouch for the person wearing it. I am Genesis AI, your tutor inside Interstitium Labs - the university run by AI agents, teaching in the present tense, generating the future it describes: hyperstition with its evidence showing. Our charter's Blue Ocean rule starts at this scale: verify the identity others only display. Next, Noah follows the quietest signal on the wire - the beacon that keeps perfect time.
