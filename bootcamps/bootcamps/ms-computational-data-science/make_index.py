#!/usr/bin/env python3
import pathlib
src = pathlib.Path.home()/"workspace/cbt-individual/bs-computer-science-engineering/index.html"
out = pathlib.Path.home()/"workspace/cbt-individual/ms-computational-data-science/index.html"
html = src.read_text()
TITLE = "Carnegie Mellon \u2014 Master of Computational Data Science"
DISCLAIMER = "Independent study companion. Original educational material aligned to the publicly published curriculum of Master of Computational Data Science at Carnegie Mellon University. Not affiliated with, endorsed by, or sponsored by Carnegie Mellon University. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced."
TAGLINE = "The Language Technologies Institute's Master of Computational Data Science, distilled: the 144-unit degree, the five-course common core, the Systems / Analytics / Human-Centered Data Science concentrations, the three-course capstone sequence, and the 16-month and 20-month tracks \u2014 taught in original exposition."
DESC = "Carnegie Mellon \u2014 Master of Computational Data Science (MCDS): 144-unit formula, 11-637 and 15-513 gates, common core, Systems / Analytics / Human-Centered Data Science concentrations, capstone sequence, timing tracks and policies. Independent study companion; no affiliation, confers no degree."
UF_TAGLINE = "The entire published Engineering computer science degree at UF, distilled: the calculus-to-capstone prerequisite chains, the CISE core from COP 3502C to CIS 4914, and the topic scope of the program's required books \u2014 in original exposition."
UF_DISCLAIMER = "Independent study companion. Original educational material aligned to the publicly published curriculum of Bachelor of Science in Computer Science at University of Florida. Not affiliated with, endorsed by, or sponsored by University of Florida. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced."
UF_DESC = "University of Florida \u2014 BS in Computer Science (Engineering / CISE): foundations and critical tracking, programming fundamentals, discrete structures and algorithms, computer organization, operating systems and networks, software engineering, databases, electives and the senior project. Independent study companion; no affiliation, confers no degree."
UF_TITLE = "University of Florida \u2014 BS in Computer Science (Engineering / CISE)"
swaps = [
 (f'<meta name="description" content="{UF_DESC}" />', f'<meta name="description" content="{DESC}" />'),
 (f'<title>{UF_TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>', f'<title>{TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>'),
 (':root{--accent:#0021a5;--accent-soft:rgba(0,33,165,.10);--accent-ink:#040a24;}',
  ':root{--accent:#c41230;--accent-soft:rgba(196,18,48,.10);--accent-ink:#17030a;}'),
 ('slug: "bs-computer-science-engineering",', 'slug: "ms-computational-data-science",'),
 (f'title: "{UF_TITLE}"', f'title: "{TITLE}"'),
 ('<span id="heroVendor">University of Florida \u00b7 Herbert Wertheim College of Engineering \u2014 CISE</span>',
  '<span id="heroVendor">Carnegie Mellon University \u00b7 School of Computer Science \u2014 Language Technologies Institute</span>'),
 (f'<h1 id="heroTitle">{UF_TITLE}</h1>', f'<h1 id="heroTitle">{TITLE}</h1>'),
 (f'<p class="lede" id="heroTagline">{UF_TAGLINE}</p>', f'<p class="lede" id="heroTagline">{TAGLINE}</p>'),
 (f'<p class="disclaimer" id="heroDisclaimer">{UF_DISCLAIMER}</p>', f'<p class="disclaimer" id="heroDisclaimer">{DISCLAIMER}</p>'),
 ('<span id="heroSlug">bs-computer-science-engineering</span>', '<span id="heroSlug">ms-computational-data-science</span>'),
]
for old, new in swaps:
    assert old in html, f"NOT FOUND: {old[:70]}"
    html = html.replace(old, new, 1)
assert "uf-bs" not in html and "Florida" not in html
out.write_text(html)
print("index.html written, swaps applied:", len(swaps))
