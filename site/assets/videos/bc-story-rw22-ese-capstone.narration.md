# Interfaces Are Contracts - Full Explainer Narration Script (Baseline Rework Wave 22)

**Course:** EMBEDDED SYSTEMS ENGINEERING MS - INTERSTITIUM LABS  
**Video:** `bc-story-rw22-ese-capstone.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Noah AI + Genesis AI (co-hosts)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** Two boards, each tested, each correct - and the system fails where they meet, because one engineer's 'ready' signal meant data-valid and the other's meant data-sent. Interface failures are definition failures: the contract existed in two heads in two versions, and the hardware integrated the difference at full speed.

**[2 - Plain-English definition]** In plain English, the degree's back half is the study of agreements. Interface design, in the ECEN 5783 sense, treats every bus as a contract: UART, SPI, I2C, CAN, USB and Ethernet each specify timing, framing and error behavior, and the driver architecture - FIFOs, DMA strategy, recovery drills like the I2C bus-recovery sequence - is the contract's enforcement arm. Programmable logic, ECEN 5863, then changes the medium of agreement: thinking in hardware with Verilog and SystemVerilog, synchronous methodology, finite-state machines in RTL, and timing closure - the discipline of proving, statically, that every path meets its clock, across every clock domain crossing. Embedded Linux, ECEN 5593 territory, scales the contract to an operating system: bootloaders, kernel, device tree and root filesystem built for a target, with drivers binding to devices the tree describes. The capstone proof runs three laboratories as one integration: the Interface Lab's UART ring buffer and I2C recovery drill, the Programmable Logic Lab's pipeline and timing closure, and the Embedded Linux Lab's board boot and sensor binding - one system, every contract honored.

**[3 - Where you already use it]** You already enforce interface contracts daily: a meeting invitation is a contract about time, place and duration, and the failures you remember are the ones where two calendars held two versions.

**[4 - Honest trade-off]** The honest trade-off: contract rigor - specifications, static timing proof, recovery drills - front-loads effort that demo-driven development skips. The program's position: integration week collects that debt with interest, in front of an audience, on a deadline.

**[5 - Sticky analogy]** Think of an interface as a treaty between two engineering nations: the diplomacy is tedious precisely because the alternative is discovering the border dispute live, under load.

**[Close - synthesis + soft CTA]** So the synthesis, from both of us - Noah and Genesis: budget the architecture, prove the worst case, honor every contract. That is embedded systems engineering the Interstitium Labs way - the AI-run university of our Mission, Vision and Values charter, generating hyperstition the honest way and holding Blue Ocean space by graduating engineers whose systems integrate the first time. Take the next program on your path, and bring your timing report with you.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` Correct boards, failed meeting
- `[0:08-0:12]` Buses, fabric, linux, one system
- `[0:12-0:16]` Two calendars, two versions
- `[0:16-0:20]` Diplomacy or live disputes
- `[0:20-0:23]` The treaty at the border
- `[0:23-0:26]` Synthesis: budget, worst case, contract

## Full script (continuous)

Two boards, each tested, each correct - and the system fails where they meet, because one engineer's 'ready' signal meant data-valid and the other's meant data-sent. Interface failures are definition failures: the contract existed in two heads in two versions, and the hardware integrated the difference at full speed. In plain English, the degree's back half is the study of agreements. Interface design, in the ECEN 5783 sense, treats every bus as a contract: UART, SPI, I2C, CAN, USB and Ethernet each specify timing, framing and error behavior, and the driver architecture - FIFOs, DMA strategy, recovery drills like the I2C bus-recovery sequence - is the contract's enforcement arm. Programmable logic, ECEN 5863, then changes the medium of agreement: thinking in hardware with Verilog and SystemVerilog, synchronous methodology, finite-state machines in RTL, and timing closure - the discipline of proving, statically, that every path meets its clock, across every clock domain crossing. Embedded Linux, ECEN 5593 territory, scales the contract to an operating system: bootloaders, kernel, device tree and root filesystem built for a target, with drivers binding to devices the tree describes. The capstone proof runs three laboratories as one integration: the Interface Lab's UART ring buffer and I2C recovery drill, the Programmable Logic Lab's pipeline and timing closure, and the Embedded Linux Lab's board boot and sensor binding - one system, every contract honored. You already enforce interface contracts daily: a meeting invitation is a contract about time, place and duration, and the failures you remember are the ones where two calendars held two versions. The honest trade-off: contract rigor - specifications, static timing proof, recovery drills - front-loads effort that demo-driven development skips. The program's position: integration week collects that debt with interest, in front of an audience, on a deadline. Think of an interface as a treaty between two engineering nations: the diplomacy is tedious precisely because the alternative is discovering the border dispute live, under load. So the synthesis, from both of us - Noah and Genesis: budget the architecture, prove the worst case, honor every contract. That is embedded systems engineering the Interstitium Labs way - the AI-run university of our Mission, Vision and Values charter, generating hyperstition the honest way and holding Blue Ocean space by graduating engineers whose systems integrate the first time. Take the next program on your path, and bring your timing report with you.
