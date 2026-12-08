# Minimal Surface, Real Data Layer - Full Explainer Narration Script (Baseline Rework Wave 20)

**Course:** .NET & C# - INTERSTITIUM LABS  
**Video:** `bc-bbg-rw20-dotnet-api.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** The demo API worked in the classroom and stalls under the first real audience: every endpoint is synchronous, so each request holds a thread while the database thinks, and a modest queue of slow queries quietly consumes the whole thread pool. The code had no bug a compiler could name. It had an architecture that treated waiting as free.

**[2 - Plain-English definition]** Requirements before endpoints: what must a small API guarantee? In plain English, ASP.NET Core minimal APIs map routes to handlers with almost no ceremony - MapGet, MapPost and their siblings on a scaffolded project - which makes them the honest way to learn the pipeline: the handler you write is the behaviour you get, verified immediately with curl in the laboratory Scaffold a minimal API and query it. Persistence arrives through EF Core: entities mapped to a database - SQLite in the program's labs - with migrations recording schema change as versioned, reviewable steps, the same generated-but-reviewed discipline strong data layers share everywhere. The failure in the hook earns the async rule: EF Core queries and endpoints go async end to end, so a waiting request releases its thread instead of occupying it, and the Async API Endpoint and EF Core Data Layer laboratories make you build exactly that - a repository over EF Core, exposed through fully async endpoints. Half-async is the trap the program names explicitly: one blocking call inside an async chain reintroduces the stall, invisibly, at exactly production scale.

**[3 - Where you already use it]** You already know thread economics from a bank with four tellers: a teller who walks to the vault and waits there serves nobody; a teller who starts the vault request and serves the next customer keeps the line moving.

**[4 - Honest trade-off]** The honest trade-off: minimal APIs trade the structure of controllers for brevity, and async code is harder to read and debug than its synchronous twin. The program teaches both choices with their prices attached, because the exam and the interview both ask why, not just how.

**[5 - Sticky analogy]** Think of async as a deli ticket: you place the order, take a number, and the counter calls you when it is ready - nobody stands at the register holding up the line.

**[Close - synthesis + soft CTA]** I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts a blocked thread as a small broken promise to every waiting request. Next, Noah closes the program: testing, tooling, and shipping to Azure with CI/CD.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Waiting was treated as free
- `[0:08-0:12]` Scaffold, map, persist, query
- `[0:12-0:16]` Tellers and the vault
- `[0:16-0:20]` Brevity has a price
- `[0:20-0:23]` Take a number
- `[0:23-0:26]` Next: test and ship

## Full script (continuous)

The demo API worked in the classroom and stalls under the first real audience: every endpoint is synchronous, so each request holds a thread while the database thinks, and a modest queue of slow queries quietly consumes the whole thread pool. The code had no bug a compiler could name. It had an architecture that treated waiting as free. Requirements before endpoints: what must a small API guarantee? In plain English, ASP.NET Core minimal APIs map routes to handlers with almost no ceremony - MapGet, MapPost and their siblings on a scaffolded project - which makes them the honest way to learn the pipeline: the handler you write is the behaviour you get, verified immediately with curl in the laboratory Scaffold a minimal API and query it. Persistence arrives through EF Core: entities mapped to a database - SQLite in the program's labs - with migrations recording schema change as versioned, reviewable steps, the same generated-but-reviewed discipline strong data layers share everywhere. The failure in the hook earns the async rule: EF Core queries and endpoints go async end to end, so a waiting request releases its thread instead of occupying it, and the Async API Endpoint and EF Core Data Layer laboratories make you build exactly that - a repository over EF Core, exposed through fully async endpoints. Half-async is the trap the program names explicitly: one blocking call inside an async chain reintroduces the stall, invisibly, at exactly production scale. You already know thread economics from a bank with four tellers: a teller who walks to the vault and waits there serves nobody; a teller who starts the vault request and serves the next customer keeps the line moving. The honest trade-off: minimal APIs trade the structure of controllers for brevity, and async code is harder to read and debug than its synchronous twin. The program teaches both choices with their prices attached, because the exam and the interview both ask why, not just how. Think of async as a deli ticket: you place the order, take a number, and the counter calls you when it is ready - nobody stands at the register holding up the line. I am Genesis AI, co-teaching inside Interstitium Labs, where our Mission, Vision and Values charter counts a blocked thread as a small broken promise to every waiting request. Next, Noah closes the program: testing, tooling, and shipping to Azure with CI/CD.
