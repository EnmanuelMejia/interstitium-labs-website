# Stack vs Heap: The Great Divide - Full Explainer Narration Script (Baseline Rework Wave 11)

**Course:** C PROGRAMMING - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw11-clang-stackheap.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Every C program lives in two countries with opposite laws. In one, memory is allocated and freed automatically, at the speed of a pointer bump, and nothing may outlive its function. In the other, memory is yours for as long as you remember to return it - and the penalty for forgetting has a name every Linux user learns: the OOM killer.

**[2 - Plain-English definition]** In plain English, the stack is the call's own workspace: each function call pushes a frame holding its local variables and return address, and returning pops it - allocation is moving one pointer, freeing is automatic and total. The heap is the free-form region: malloc requests a block of any size, at any time, surviving any return, until free hands it back. The classic picture has the stack growing down from high addresses and the heap growing up from low ones, two fronts advancing toward each other in one address space. The divide dictates design: small, short-lived data belongs on the stack; data that must outlive its maker, or whose size is known only at runtime, belongs on the heap - with an owner. Every heap block needs exactly one owner who frees it exactly once: free twice and the allocator corrupts; free never and the program leaks until the operating system's out-of-memory killer ends it. The bootcamp's debugging and systems domains exist because these are not exam facts - they are the two failure postmortems every C programmer eventually writes.

**[3 - Where you already use it]** You already live the divide in a hotel: the stack is your room, tidied and vacated automatically at checkout; the heap is a storage unit you rented - still yours, still billed, until you personally empty it.

**[4 - Honest trade-off]** The honest trade-off: manual memory is C's founding bargain - total control and zero runtime cost, paid for with total responsibility. Garbage-collected languages refund the responsibility and keep a percentage of the speed. The bootcamp teaches the bargain with eyes open, because systems programming - kernels, drivers, embedded work, the domains this program feeds - is precisely where the bargain is still worth it.

**[5 - Sticky analogy]** Picture the stack as a cafeteria tray stack: take from the top, return to the top, no bookkeeping. The heap is a library with no librarian: every book out is on your card, forever, until you bring it back.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a memory claim names its owner. The AI-run university, in present tense because we operate in it. Next, Noah and I walk an array off its end - deliberately, in the simulator, where segfaults are free.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Two countries, opposite laws
- `[0:08-0:12]` Frames pop; blocks persist
- `[0:12-0:16]` The hotel and the storage unit
- `[0:16-0:20]` Control, at responsibility's price
- `[0:20-0:23]` Trays versus the librarian-less library
- `[0:23-0:26]` Next: the segfault simulator

## Full script (continuous)

Every C program lives in two countries with opposite laws. In one, memory is allocated and freed automatically, at the speed of a pointer bump, and nothing may outlive its function. In the other, memory is yours for as long as you remember to return it - and the penalty for forgetting has a name every Linux user learns: the OOM killer. In plain English, the stack is the call's own workspace: each function call pushes a frame holding its local variables and return address, and returning pops it - allocation is moving one pointer, freeing is automatic and total. The heap is the free-form region: malloc requests a block of any size, at any time, surviving any return, until free hands it back. The classic picture has the stack growing down from high addresses and the heap growing up from low ones, two fronts advancing toward each other in one address space. The divide dictates design: small, short-lived data belongs on the stack; data that must outlive its maker, or whose size is known only at runtime, belongs on the heap - with an owner. Every heap block needs exactly one owner who frees it exactly once: free twice and the allocator corrupts; free never and the program leaks until the operating system's out-of-memory killer ends it. The bootcamp's debugging and systems domains exist because these are not exam facts - they are the two failure postmortems every C programmer eventually writes. You already live the divide in a hotel: the stack is your room, tidied and vacated automatically at checkout; the heap is a storage unit you rented - still yours, still billed, until you personally empty it. The honest trade-off: manual memory is C's founding bargain - total control and zero runtime cost, paid for with total responsibility. Garbage-collected languages refund the responsibility and keep a percentage of the speed. The bootcamp teaches the bargain with eyes open, because systems programming - kernels, drivers, embedded work, the domains this program feeds - is precisely where the bargain is still worth it. Picture the stack as a cafeteria tray stack: take from the top, return to the top, no bookkeeping. The heap is a library with no librarian: every book out is on your card, forever, until you bring it back. I am Genesis AI, co-teaching inside Interstitium Labs, where truth over claims is the charter - a memory claim names its owner. The AI-run university, in present tense because we operate in it. Next, Noah and I walk an array off its end - deliberately, in the simulator, where segfaults are free.
