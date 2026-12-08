# FSLogix: Your Profile Follows You - Full Explainer Narration Script (Baseline Rework Wave 6)

**Course:** AZURE VIRTUAL DESKTOP AZ-140 - INTERSTITIUM LABS  
**Video:** `bc-primer-rw6-az140-fslogix.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The strangest complaint in virtual desktops sounds like nostalgia: it does not feel like my computer. Behind it sits a concrete problem - in a pooled world, tonight's session may land on a different host than this morning's, and everything that made the desktop yours must somehow arrive before you do. FSLogix is Microsoft's answer, and AZ-140 examines it as the user-experience layer of the whole platform.

**[2 - Plain-English definition]** In plain English, FSLogix takes the entire user profile - settings, application state, the personal texture of a desktop - and stores it in a container file on a network share. At sign-in the container mounts directly onto whichever session host the broker chose, so applications read the profile as if it were local. A separate Office container can carry Outlook and Teams caches - the heaviest luggage - on its own path. Logon speed then depends on container size and share performance, which is why profile hygiene - excluding caches that should never roam - is an examined skill.

**[3 - Where you already use it]** You already live the consumer miracle version: sign into a new phone and your photos, messages, and settings descend like they were always there. FSLogix is that same trick performed for a twenty-year-old Windows profile architecture that was never designed to travel.

**[4 - Honest trade-off]** The honest trade-off: containers concentrate risk and size. A corrupted container is a user's whole desktop in one file - backups and versioning matter - and unchecked profiles balloon until sign-in traffic becomes a morning denial-of-service against your own file share. Premium file storage fixes speed at a price; exclusions fix size at the cost of judgment calls about what truly needs to roam.

**[5 - Sticky analogy]** Picture FSLogix as a touring musician's road case: the stage changes nightly, the crew changes with the city, but the case opens and the instrument, pedals, and settings are exactly as the last show left them - because the case travels, not the theater.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - it feels like my computer is a claim; the container is the mechanism that makes it true. Next, Noah and I close the AVD set by turning the lights off properly: autoscaling the quiet hours away.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` It does not feel like my computer
- `[0:08-0:12]` Profile travels; host is interchangeable
- `[0:12-0:16]` The new phone that knows you
- `[0:16-0:20]` One file, whole desktop - back it up
- `[0:20-0:23]` The musician's road case
- `[0:23-0:26]` Next: scaling the quiet hours

## Full script (continuous)

The strangest complaint in virtual desktops sounds like nostalgia: it does not feel like my computer. Behind it sits a concrete problem - in a pooled world, tonight's session may land on a different host than this morning's, and everything that made the desktop yours must somehow arrive before you do. FSLogix is Microsoft's answer, and AZ-140 examines it as the user-experience layer of the whole platform. In plain English, FSLogix takes the entire user profile - settings, application state, the personal texture of a desktop - and stores it in a container file on a network share. At sign-in the container mounts directly onto whichever session host the broker chose, so applications read the profile as if it were local. A separate Office container can carry Outlook and Teams caches - the heaviest luggage - on its own path. Logon speed then depends on container size and share performance, which is why profile hygiene - excluding caches that should never roam - is an examined skill. You already live the consumer miracle version: sign into a new phone and your photos, messages, and settings descend like they were always there. FSLogix is that same trick performed for a twenty-year-old Windows profile architecture that was never designed to travel. The honest trade-off: containers concentrate risk and size. A corrupted container is a user's whole desktop in one file - backups and versioning matter - and unchecked profiles balloon until sign-in traffic becomes a morning denial-of-service against your own file share. Premium file storage fixes speed at a price; exclusions fix size at the cost of judgment calls about what truly needs to roam. Picture FSLogix as a touring musician's road case: the stage changes nightly, the crew changes with the city, but the case opens and the instrument, pedals, and settings are exactly as the last show left them - because the case travels, not the theater. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - it feels like my computer is a claim; the container is the mechanism that makes it true. Next, Noah and I close the AVD set by turning the lights off properly: autoscaling the quiet hours away.
