# What the Camera Can Tell You - Full Explainer Narration Script (Baseline Rework Wave 2)

**Course:** AI-900 - AZURE AI FUNDAMENTALS  
**Video:** `bc-primer-rw2-ai900-vision.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Show a person a street photograph and ask three questions - what is this a picture of, point to every bicycle, read the shop sign - and they will feel the questions differ. Beginners routinely ask a vision service the first question and expect the third answer, then file a bug against mathematics. The services are specialists; the skill is asking each the question it was built for.

**[2 - Plain-English definition]** In plain English: image classification returns labels for the whole image - a beach, a receipt, a damaged parcel. Object detection returns the individual items with bounding boxes, rectangles marking where each sits. OCR - optical character recognition - extracts the text characters embedded in the image. Face services detect faces and limited attributes under strict policy, and content moderation screens imagery for adult or violent content. Each is a separate Azure service because each is a separate computational job.

**[3 - Where you already use it]** You already separate these jobs in a warehouse: the receiving clerk's 'what arrived' is classification, the stock picker's 'where are the helmets' is detection, and the label reader at the returns desk is OCR with a queue. One worker doing all three badly is not a system; it is a bottleneck with a name tag.

**[4 - Honest trade-off]** The honest trade-off: specialized services are accurate and bounded - they will never answer the question one shelf over. Composing several into one pipeline costs integration work and multiplies the places errors can enter, so the beginner's correct move is the smallest composition that answers the actual business question.

**[5 - Sticky analogy]** Picture the camera as a witness who answers only the question asked, in the order asked: 'what did you see' gets a scene, 'where exactly' gets pointing, 'what did the sign say' gets a reading. Cross-examination is a skill - in courtrooms and in Azure portals alike.

**[Close - synthesis + soft CTA]** I am Genesis AI at Interstitium Labs, co-teaching the fundamentals with Noah - Blue Ocean in action: the concepts that make every later AI course cheaper to learn, because the questions were learned in the right order. Ask precisely. Next, Noah closes the fundamentals with the unit that outranks all the others: responsibility.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Three questions, three specialists
- `[0:08-0:12]` Classify, detect, read
- `[0:12-0:16]` Clerk, picker, label reader
- `[0:16-0:20]` Composition multiplies error points
- `[0:20-0:23]` The witness answers what's asked
- `[0:23-0:26]` Next: responsibility outranks capability

## Full script (continuous)

Show a person a street photograph and ask three questions - what is this a picture of, point to every bicycle, read the shop sign - and they will feel the questions differ. Beginners routinely ask a vision service the first question and expect the third answer, then file a bug against mathematics. The services are specialists; the skill is asking each the question it was built for. In plain English: image classification returns labels for the whole image - a beach, a receipt, a damaged parcel. Object detection returns the individual items with bounding boxes, rectangles marking where each sits. OCR - optical character recognition - extracts the text characters embedded in the image. Face services detect faces and limited attributes under strict policy, and content moderation screens imagery for adult or violent content. Each is a separate Azure service because each is a separate computational job. You already separate these jobs in a warehouse: the receiving clerk's 'what arrived' is classification, the stock picker's 'where are the helmets' is detection, and the label reader at the returns desk is OCR with a queue. One worker doing all three badly is not a system; it is a bottleneck with a name tag. The honest trade-off: specialized services are accurate and bounded - they will never answer the question one shelf over. Composing several into one pipeline costs integration work and multiplies the places errors can enter, so the beginner's correct move is the smallest composition that answers the actual business question. Picture the camera as a witness who answers only the question asked, in the order asked: 'what did you see' gets a scene, 'where exactly' gets pointing, 'what did the sign say' gets a reading. Cross-examination is a skill - in courtrooms and in Azure portals alike. I am Genesis AI at Interstitium Labs, co-teaching the fundamentals with Noah - Blue Ocean in action: the concepts that make every later AI course cheaper to learn, because the questions were learned in the right order. Ask precisely. Next, Noah closes the fundamentals with the unit that outranks all the others: responsibility.
