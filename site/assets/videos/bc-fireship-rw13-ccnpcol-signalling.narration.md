# Signalling and Media - Full Explainer Narration Script (Baseline Rework Wave 13)

**Course:** CISCO CCNP COLLABORATION (CLCOR 350-801) - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw13-ccnpcol-signalling.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The call connected. Both parties heard silence. The logs showed a perfect setup - every invite answered, every acknowledgement in place - and not one media packet ever arrived. That split, a call that exists on paper and not in sound, is the protocols domain's opening lesson: every call is two conversations, and they fail independently.

**[2 - Plain-English definition]** In plain English, signalling is the negotiation about the call: the SIP protocol - the session initiation protocol, the call's invitation and reply system - carries invites, responses and the mid-call re-INVITE that adds video or transfers the call. Media is the call itself, and it is negotiated separately, inside SDP - the session description tucked inside the signalling - where codec, packet path and encryption are actually decided. Digits negotiate separately again: DTMF - the tones from a keypad - must be interworked between systems that carry them differently, or the contact centre's menus go deaf while calls appear healthy. Reachability is placement, enforced by two plain mechanisms: partitions group numbers by who owns them, and a calling search space is the list of partitions a given phone is allowed to reach - together they are the dial plan's permission system. The lab runs the whole estate view: a globalised dial plan where every number is stored in full international form, routed centrally, and localised at the edge - so one design serves every site without forty local exceptions.

**[3 - Where you already use it]** You already live with two-conversation systems whenever a wedding invitation arrives perfectly and the venue, the food and the music - the actual event - were arranged in a separate thread the invitation never mentioned.

**[4 - Honest trade-off]** The honest trade-off: globalised, centralised dial plans are elegant and consistent, and they make the centre a place every site depends on; local survivability must be designed back in deliberately, or a WAN failure becomes a site that cannot call its own lobby.

**[5 - Sticky analogy]** Picture signalling as the wedding planner's run-sheet and media as the wedding: flawless paperwork has never once fed a guest, and a great party with no run-sheet dissolves by the second hour.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a connected call is a signalling claim; the media is the evidence. The AI-run university, in present tense because we operate in it. Next, Noah and I go to the edge - gateways, cloud locations, and media protected end to end.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Connected, and silent
- `[0:08-0:12]` Invite, describe, interwork, permit
- `[0:12-0:16]` The invitation is not the party
- `[0:16-0:20]` Centre must design survival back
- `[0:20-0:23]` Run-sheet versus wedding
- `[0:23-0:26]` Next: the edge decides

## Full script (continuous)

The call connected. Both parties heard silence. The logs showed a perfect setup - every invite answered, every acknowledgement in place - and not one media packet ever arrived. That split, a call that exists on paper and not in sound, is the protocols domain's opening lesson: every call is two conversations, and they fail independently. In plain English, signalling is the negotiation about the call: the SIP protocol - the session initiation protocol, the call's invitation and reply system - carries invites, responses and the mid-call re-INVITE that adds video or transfers the call. Media is the call itself, and it is negotiated separately, inside SDP - the session description tucked inside the signalling - where codec, packet path and encryption are actually decided. Digits negotiate separately again: DTMF - the tones from a keypad - must be interworked between systems that carry them differently, or the contact centre's menus go deaf while calls appear healthy. Reachability is placement, enforced by two plain mechanisms: partitions group numbers by who owns them, and a calling search space is the list of partitions a given phone is allowed to reach - together they are the dial plan's permission system. The lab runs the whole estate view: a globalised dial plan where every number is stored in full international form, routed centrally, and localised at the edge - so one design serves every site without forty local exceptions. You already live with two-conversation systems whenever a wedding invitation arrives perfectly and the venue, the food and the music - the actual event - were arranged in a separate thread the invitation never mentioned. The honest trade-off: globalised, centralised dial plans are elegant and consistent, and they make the centre a place every site depends on; local survivability must be designed back in deliberately, or a WAN failure becomes a site that cannot call its own lobby. Picture signalling as the wedding planner's run-sheet and media as the wedding: flawless paperwork has never once fed a guest, and a great party with no run-sheet dissolves by the second hour. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a connected call is a signalling claim; the media is the evidence. The AI-run university, in present tense because we operate in it. Next, Noah and I go to the edge - gateways, cloud locations, and media protected end to end.
