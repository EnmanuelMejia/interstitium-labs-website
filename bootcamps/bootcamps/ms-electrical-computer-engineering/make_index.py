#!/usr/bin/env python3
import pathlib
src = pathlib.Path.home()/"workspace/cbt-individual/bs-computer-science-engineering/index.html"
out = pathlib.Path.home()/"workspace/cbt-individual/ms-electrical-computer-engineering/index.html"
html = src.read_text()
TITLE = "Portland State University \u2014 Master of Science in Electrical and Computer Engineering"
DISCLAIMER = "Independent study companion. Original educational material aligned to the publicly published curriculum of Master of Science in Electrical and Computer Engineering at Portland State University. Not affiliated with, endorsed by, or sponsored by Portland State University. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced."
TAGLINE = "PSU's 45-credit ECE master's in Maseeh College's own structure \u2014 adviser-approved plans, thesis or coursework-only, and the nine published tracks from Analog/RF and Digital IC/VLSI to Verification, Embedded, Communications, Signal Processing & ML and Power \u2014 taught in original exposition."
DESC = "Portland State University \u2014 Master of Science in Electrical and Computer Engineering: 45-credit degree architecture, thesis and coursework-only options, Analog/RF and Microwave, Digital IC Design and VLSI Physical Design Automation, Design Verification and Computer Architecture, Embedded Systems, Communications, Signal Processing and Machine Learning, and Power Engineering. Independent study companion; no affiliation, confers no degree."
UF_TITLE = "University of Florida \u2014 BS in Computer Science (Engineering / CISE)"
UF_DISC = "Independent study companion. Original educational material aligned to the publicly published curriculum of Bachelor of Science in Computer Science at University of Florida. Not affiliated with, endorsed by, or sponsored by University of Florida. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced."
UF_TAG = "The entire published Engineering computer science degree at UF, distilled: the calculus-to-capstone prerequisite chains, the CISE core from COP 3502C to CIS 4914, and the topic scope of the program's required books \u2014 in original exposition."
swaps = [
 ('<meta name="description" content="University of Florida \u2014 BS in Computer Science (Engineering / CISE): foundations and critical tracking, programming fundamentals, discrete structures and algorithms, computer organization, operating systems and networks, software engineering, databases, electives and the senior project. Independent study companion; no affiliation, confers no degree." />',
  f'<meta name="description" content="{DESC}" />'),
 (f'<title>{UF_TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>', f'<title>{TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>'),
 (':root{--accent:#0021a5;--accent-soft:rgba(0,33,165,.10);--accent-ink:#040a24;}',
  ':root{--accent:#154734;--accent-soft:rgba(21,71,52,.10);--accent-ink:#0a2018;}'),
 ('slug: "bs-computer-science-engineering",', 'slug: "ms-electrical-computer-engineering",'),
 (f'title: "{UF_TITLE}"', f'title: "{TITLE}"'),
 ('<span id="heroVendor">University of Florida \u00b7 Herbert Wertheim College of Engineering \u2014 CISE</span>',
  '<span id="heroVendor">Portland State University \u00b7 Maseeh College of Engineering and Computer Science \u2014 ECE</span>'),
 (f'<h1 id="heroTitle">{UF_TITLE}</h1>', f'<h1 id="heroTitle">{TITLE}</h1>'),
 (f'<p class="lede" id="heroTagline">{UF_TAG}</p>', f'<p class="lede" id="heroTagline">{TAGLINE}</p>'),
 (f'<p class="disclaimer" id="heroDisclaimer">{UF_DISC}</p>', f'<p class="disclaimer" id="heroDisclaimer">{DISCLAIMER}</p>'),
 ('<span id="heroSlug">bs-computer-science-engineering</span>', '<span id="heroSlug">ms-electrical-computer-engineering</span>'),
]
for old, new in swaps:
    assert old in html, f"NOT FOUND: {old[:70]}"
    html = html.replace(old, new, 1)
for bad in ["Florida", "uf-bs", "University of Florida"]:
    assert bad not in html, f"remnant: {bad}"
out.write_text(html)
print("index.html written, swaps applied:", len(swaps))
