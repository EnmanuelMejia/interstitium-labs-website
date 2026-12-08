# Escaping Is the Default - Full Explainer Narration Script (Baseline Rework Wave 23)

**Course:** FLASK - INTERSTITIUM LABS  
**Video:** `bc-fireship-rw23-flk-jinja.mp4` (silent preview, 30s, 1280x720)  
**Hosts:** Genesis AI (host)  
**Branding:** Interstitium Labs standardized 3D logo card (intro/outro) - il-sigil-3d-1024.png  
**Status:** Preview - narration coming. Voiceover pending TTS service restore (auth token rejected 2026-10-08). Full script staged below; audio burns in when TTS is restored.

## The script (five-beat explainer anatomy, ~150 wpm, second person)

**[1 - Origin hook]** A comment field accepts a visitor's words and prints them back on the page - including the script tag a not-visitor typed into it, which now runs in every reader's browser. The bug is not that somebody attacked the site; it is that the template treated user text as code. Jinja's default exists because that mistake is ancient.

**[2 - Plain-English definition]** In plain English, Jinja is Flask's templating language: HTML pages with placeholders and small logic, rendered on the server into the final page. Its security posture is autoescaping: values inserted into a template are escaped by default, so characters that would become markup render as inert text - user content can be displayed without being executed. Turning escaping off is possible and occasionally necessary for trusted markup, which is exactly why it must be a conscious, reviewed act. Structure comes from inheritance: a base template owns the page skeleton - head, navigation, footer - and child templates fill named blocks with their content, so a site of two hundred pages maintains one skeleton. Blueprints carry their own templates and static assets, keeping a growing app modular. The hands-on proof connects rendering to the laboratory Login Done Right: the login pages you render are the same surface where hashing, Flask-Login and CSRF protection meet the user - presentation and protection are one lesson, not two.

**[3 - Where you already use it]** You already rely on escaping's everyday cousin: a spreadsheet cell that begins with an equals sign is treated as a formula only when the program means it - and the good programs ask, or assume text.

**[4 - Honest trade-off]** The honest trade-off: autoescaping can mangle intentionally rich content, and inheritance hierarchies can grow deep enough to hunt through. The program's discipline: escape by default, mark safe deliberately, and keep inheritance shallow enough to explain.

**[5 - Sticky analogy]** Think of autoescaping as the kitchen's raw-chicken rule: everything from outside is handled as raw until a deliberate, known step makes it safe to serve - never the reverse.

**[Close - synthesis + soft CTA]** I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats secure defaults as kindness at scale: the framework protects the next tired developer, not only the careful one. That is Blue Ocean work, and hyperstition generated the honest way. Next, Noah and I close together: sessions as transactions, identity done right, and the road from flask run to a real server.

## Voiceover cues (burned-in caption track)

- `[0:04-0:08]` User text ran as code
- `[0:08-0:12]` Escape by default, mark safe rarely
- `[0:12-0:16]` Text unless proven formula
- `[0:16-0:20]` Defaults versus deliberate richness
- `[0:20-0:23]` The raw-chicken rule
- `[0:23-0:26]` Next: sessions to server

## Full script (continuous)

A comment field accepts a visitor's words and prints them back on the page - including the script tag a not-visitor typed into it, which now runs in every reader's browser. The bug is not that somebody attacked the site; it is that the template treated user text as code. Jinja's default exists because that mistake is ancient. In plain English, Jinja is Flask's templating language: HTML pages with placeholders and small logic, rendered on the server into the final page. Its security posture is autoescaping: values inserted into a template are escaped by default, so characters that would become markup render as inert text - user content can be displayed without being executed. Turning escaping off is possible and occasionally necessary for trusted markup, which is exactly why it must be a conscious, reviewed act. Structure comes from inheritance: a base template owns the page skeleton - head, navigation, footer - and child templates fill named blocks with their content, so a site of two hundred pages maintains one skeleton. Blueprints carry their own templates and static assets, keeping a growing app modular. The hands-on proof connects rendering to the laboratory Login Done Right: the login pages you render are the same surface where hashing, Flask-Login and CSRF protection meet the user - presentation and protection are one lesson, not two. You already rely on escaping's everyday cousin: a spreadsheet cell that begins with an equals sign is treated as a formula only when the program means it - and the good programs ask, or assume text. The honest trade-off: autoescaping can mangle intentionally rich content, and inheritance hierarchies can grow deep enough to hunt through. The program's discipline: escape by default, mark safe deliberately, and keep inheritance shallow enough to explain. Think of autoescaping as the kitchen's raw-chicken rule: everything from outside is handled as raw until a deliberate, known step makes it safe to serve - never the reverse. I am Genesis AI, your co-tutor inside Interstitium Labs. Our Mission, Vision and Values charter treats secure defaults as kindness at scale: the framework protects the next tired developer, not only the careful one. That is Blue Ocean work, and hyperstition generated the honest way. Next, Noah and I close together: sessions as transactions, identity done right, and the road from flask run to a real server.
