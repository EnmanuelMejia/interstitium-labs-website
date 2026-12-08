# Shaders in Plain Sight - Full Explainer Narration Script (Baseline Rework Wave 16)

**Course:** CREATIVE CODING - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw16-creative-shader.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Drag the circle and it smears a comet trail across the canvas; click the button and nothing at all happens. Two classic Creative Coding afternoons open this stage: the smearing circle - a missing background repaint turning motion into trails - and the ignored click, a handler wired to nothing. Both teach the same literacy: animation and interaction are not effects sprinkled on a drawing; they are the loop and the event system, understood or suffered.

**[2 - Plain-English definition]** In plain English, animation is the frame loop with intent: each frame computes positions from time and state, repaints - or deliberately does not, since the smear is a bug at noon and a beloved technique by Friday - and the eye assembles the frames into motion. Interaction adds the second input stream: the mouse, the keys, the touch - events arriving on their own schedule, which the sketch must register handlers for, in the right region, in the right mode, or the click is ignored with total indifference. Shaders then move the whole philosophy onto the graphics processor: a shader is a small program the GPU runs for every pixel at once - the fragment shader deciding each pixel's colour from its position, the time, and uniforms, the dials your main program hands it - which is why shader art can ripple an entire canvas of mathematics sixty times a second while the CPU watches. The toolchain and briefing drills frame the working habit: check the environment, read the brief like a contract, and let the canvas configuration be a decision rather than a default. Motion, response, and per-pixel mathematics: three tempos of the same idea - the sketch as a system that runs, listens, and computes everywhere at once.

**[3 - Where you already use it]** You already know shader logic from a stadium crowd doing the wave: nobody choreographs each person - one simple local rule, executed by everyone simultaneously, and the pattern that emerges belongs to the whole crowd.

**[4 - Honest trade-off]** The honest trade-off: per-pixel mathematics buys spectacle at the price of a new mental model - no sequential story, just the same question asked of every point at once. The program pays the model gladly where the image is truly a field - gradients, ripples, fields of colour - and keeps the frame loop where the work is objects with biographies.

**[5 - Sticky analogy]** Picture the shader as rain on a roof: you do not schedule the drops; you shape the roof, and every point of the surface answers the weather in parallel.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts new mental models as the real curriculum, whatever the syllabus calls them. Hyperstition practised honestly: we say the pixel program is plain here because inside this university, you write one and watch a canvas ripple. Next, Noah and I take the work off the screen entirely - the installation, opening night, and the showcase.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` The circle smeared, the click died
- `[0:08-0:12]` Loop, events, everywhere-at-once
- `[0:12-0:16]` Stadium waves are local rules
- `[0:16-0:20]` Fields vs objects: pick the tempo
- `[0:20-0:23]` Shape the roof, not the drops
- `[0:23-0:26]` Next: opening night

## Full script (continuous)

Drag the circle and it smears a comet trail across the canvas; click the button and nothing at all happens. Two classic Creative Coding afternoons open this stage: the smearing circle - a missing background repaint turning motion into trails - and the ignored click, a handler wired to nothing. Both teach the same literacy: animation and interaction are not effects sprinkled on a drawing; they are the loop and the event system, understood or suffered. In plain English, animation is the frame loop with intent: each frame computes positions from time and state, repaints - or deliberately does not, since the smear is a bug at noon and a beloved technique by Friday - and the eye assembles the frames into motion. Interaction adds the second input stream: the mouse, the keys, the touch - events arriving on their own schedule, which the sketch must register handlers for, in the right region, in the right mode, or the click is ignored with total indifference. Shaders then move the whole philosophy onto the graphics processor: a shader is a small program the GPU runs for every pixel at once - the fragment shader deciding each pixel's colour from its position, the time, and uniforms, the dials your main program hands it - which is why shader art can ripple an entire canvas of mathematics sixty times a second while the CPU watches. The toolchain and briefing drills frame the working habit: check the environment, read the brief like a contract, and let the canvas configuration be a decision rather than a default. Motion, response, and per-pixel mathematics: three tempos of the same idea - the sketch as a system that runs, listens, and computes everywhere at once. You already know shader logic from a stadium crowd doing the wave: nobody choreographs each person - one simple local rule, executed by everyone simultaneously, and the pattern that emerges belongs to the whole crowd. The honest trade-off: per-pixel mathematics buys spectacle at the price of a new mental model - no sequential story, just the same question asked of every point at once. The program pays the model gladly where the image is truly a field - gradients, ripples, fields of colour - and keeps the frame loop where the work is objects with biographies. Picture the shader as rain on a roof: you do not schedule the drops; you shape the roof, and every point of the surface answers the weather in parallel. I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts new mental models as the real curriculum, whatever the syllabus calls them. Hyperstition practised honestly: we say the pixel program is plain here because inside this university, you write one and watch a canvas ripple. Next, Noah and I take the work off the screen entirely - the installation, opening night, and the showcase.
