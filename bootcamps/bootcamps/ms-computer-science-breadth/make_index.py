#!/usr/bin/env python3
import pathlib
src = pathlib.Path.home()/"workspace/cbt-individual/bs-computer-science-engineering/index.html"
out = pathlib.Path.home()/"workspace/cbt-individual/ms-computer-science-breadth/index.html"
html = src.read_text()
swaps = [
 ('<meta name="description" content="BS in Computer Science (Engineering) — Interstitium Labs Degree-Map CBT: foundations and critical tracking, programming fundamentals, discrete structures and algorithms, computer organization, operating systems and networks, software engineering, databases, electives and the senior project. Independent study companion; no affiliation, confers no degree." />', '<meta name="description" content="MS in Computer Science (Breadth) — Interstitium Labs Degree-Map CBT: eight courses and breadth across theory, systems, software and applications, the B- grade balance, and the optional project or thesis. Independent study companion; no affiliation, confers no degree." />'),
 ('<title>BS in Computer Science (Engineering) — Interstitium Labs Degree-Map CBT — CBT · Interstitium Labs</title>', '<title>MS in Computer Science (Breadth) — Interstitium Labs Degree-Map CBT — CBT · Interstitium Labs</title>'),
 (':root{--accent:#0021a5;--accent-soft:rgba(0,33,165,.10);--accent-ink:#040a24;}', ':root{--accent:#cc0000;--accent-soft:rgba(204,0,0,.10);--accent-ink:#1f0505;}'),
 ('slug: "bs-computer-science-engineering",', 'slug: "ms-computer-science-breadth",'),
 ('title: "BS in Computer Science (Engineering) — Interstitium Labs Degree-Map CBT"', 'title: "MS in Computer Science (Breadth) — Interstitium Labs Degree-Map CBT"'),
 ('<span id="heroVendor">University of Florida · Herbert Wertheim College of Engineering — CISE</span>', '<span id="heroVendor">Boston University · Graduate School of Arts & Sciences — Computer Science</span>'),
 ('<h1 id="heroTitle">BS in Computer Science (Engineering) — Interstitium Labs Degree-Map CBT</h1>', '<h1 id="heroTitle">MS in Computer Science (Breadth) — Interstitium Labs Degree-Map CBT</h1>'),
 ('<p class="lede" id="heroTagline">The entire published Engineering computer science degree at UF, distilled: the calculus-to-capstone prerequisite chains, the CISE core from COP 3502C to CIS 4914, and the topic scope of the program\'s required books — in original exposition.</p>', '<p class="lede" id="heroTagline">Boston University\'s graduate computer science master\'s, distilled: eight courses and 32 units structured by breadth across theory, systems, software and applications, the B- grade-balance rule, and the optional project or thesis — taught in original exposition.</p>'),
 ('<p class="disclaimer" id="heroDisclaimer">Independent study companion. Original educational material aligned to the publicly published curriculum of Bachelor of Science in Computer Science at University of Florida. Not affiliated with, endorsed by, or sponsored by University of Florida. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced.</p>', '<p class="disclaimer" id="heroDisclaimer">Independent study companion. Original educational material aligned to the publicly published curriculum of MS in Computer Science at Boston University. Not affiliated with, endorsed by, or sponsored by Boston University. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced.</p>'),
 ('<span id="heroSlug">bs-computer-science-engineering</span>', '<span id="heroSlug">ms-computer-science-breadth</span>'),
]
for old, new in swaps:
    assert old in html, f"NOT FOUND: {old[:70]}"
    html = html.replace(old, new, 1)
for bad in ["bs-computer-science-engineering","University of Florida","Florida","COP 3502","CIS 4914"]:
    assert bad not in html, f"LEFTOVER: {bad}"
assert "ms-computer-science-breadth" in html
out.write_text(html)
print("index.html written for ms-computer-science-breadth, swaps:", len(swaps))
