# Images Are Supply Chains - Full Explainer Narration Script (Baseline Rework Wave 20)

**Course:** DOCKER CERTIFIED ASSOCIATE (DCA) - INTERSTITIUM LABS  
**Video:** `bc-primer-rw20-dca-images.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The team finds the leaked API key in the image history and relaxes: it was deleted in the very next Dockerfile step. The relaxation is the vulnerability. The key still sits in the earlier layer, readable by anyone who pulls the image, because in a layered filesystem a deletion in an upper layer only masks what the lower layer holds - it never removes it.

**[2 - Plain-English definition]** In plain English, an image is a stack of layers plus configuration. Each Dockerfile instruction that changes the filesystem creates a layer; the union of layers is the container's view. That single fact explains image bloat, secret leakage through history, and why 'we deleted it in the next step' is never a cleanup strategy. The build cache is a chain keyed on instruction and inputs: the first miss invalidates everything downstream, so professional Dockerfiles are ordered as an argument about change frequency - base and system packages, then dependency manifests, then the dependency install, then source, then build - each layer changing exactly when its inputs do, with .dockerignore keeping the context, and therefore the cache keys, honest. Multi-stage builds turn the layer model into a security control: the builder stage holds compilers, headers, source and credentials-adjacent material; the runtime stage receives only artifacts via COPY --from, and the final image's size and CVE count are determined by what you copy forward. Registries complete the supply chain: fully qualified names with the registry hostname in front, and provenance you can defend. The hands-on proof is the laboratory From Bloated to Built Right: Image Engineering - rebuild a naive image into a small, cache-friendly, multi-stage one and prove the improvement with measurements, not adjectives.

**[3 - Where you already use it]** You already know masking from a whiteboard photographed before erasing: the eraser changed what the room sees, not what the photograph holds.

**[4 - Honest trade-off]** The honest trade-off: cache-ordered, multi-stage Dockerfiles take longer to author and demand the team understand the layer model. The DCA prices the shortcut honestly: every shortcut is still in the image, layer by layer, waiting for an auditor or an attacker to read it.

**[5 - Sticky analogy]** Think of each layer as a page in a ledger that is never torn out: write every page as if it will be read back to you.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter treats provenance as part of the product. Next, Noah closes the DCA arc: the daemon as a product surface, the container boundary as configuration, and storage that survives the container.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Deleted - and still readable
- `[0:08-0:12]` Layers, cache, copy-forward
- `[0:12-0:16]` The photograph holds it
- `[0:16-0:20]` Shortcuts stay in the image
- `[0:20-0:23]` A ledger never torn out
- `[0:23-0:26]` Next: daemon, boundary, storage

## Full script (continuous)

The team finds the leaked API key in the image history and relaxes: it was deleted in the very next Dockerfile step. The relaxation is the vulnerability. The key still sits in the earlier layer, readable by anyone who pulls the image, because in a layered filesystem a deletion in an upper layer only masks what the lower layer holds - it never removes it. In plain English, an image is a stack of layers plus configuration. Each Dockerfile instruction that changes the filesystem creates a layer; the union of layers is the container's view. That single fact explains image bloat, secret leakage through history, and why 'we deleted it in the next step' is never a cleanup strategy. The build cache is a chain keyed on instruction and inputs: the first miss invalidates everything downstream, so professional Dockerfiles are ordered as an argument about change frequency - base and system packages, then dependency manifests, then the dependency install, then source, then build - each layer changing exactly when its inputs do, with .dockerignore keeping the context, and therefore the cache keys, honest. Multi-stage builds turn the layer model into a security control: the builder stage holds compilers, headers, source and credentials-adjacent material; the runtime stage receives only artifacts via COPY --from, and the final image's size and CVE count are determined by what you copy forward. Registries complete the supply chain: fully qualified names with the registry hostname in front, and provenance you can defend. The hands-on proof is the laboratory From Bloated to Built Right: Image Engineering - rebuild a naive image into a small, cache-friendly, multi-stage one and prove the improvement with measurements, not adjectives. You already know masking from a whiteboard photographed before erasing: the eraser changed what the room sees, not what the photograph holds. The honest trade-off: cache-ordered, multi-stage Dockerfiles take longer to author and demand the team understand the layer model. The DCA prices the shortcut honestly: every shortcut is still in the image, layer by layer, waiting for an auditor or an attacker to read it. Think of each layer as a page in a ledger that is never torn out: write every page as if it will be read back to you. I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter treats provenance as part of the product. Next, Noah closes the DCA arc: the daemon as a product surface, the container boundary as configuration, and storage that survives the container.
