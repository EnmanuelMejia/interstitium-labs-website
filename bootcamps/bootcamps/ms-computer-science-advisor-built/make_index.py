#!/usr/bin/env python3
import pathlib
src = pathlib.Path.home()/"workspace/cbt-individual/bs-computer-science-engineering/index.html"
out = pathlib.Path.home()/"workspace/cbt-individual/ms-computer-science-advisor-built/index.html"
html = src.read_text()
TITLE = "Carnegie Mellon \u2014 Master of Science in Computer Science"
DISCLAIMER = "Independent study companion. Original educational material aligned to the publicly published curriculum of Master of Science in Computer Science at Carnegie Mellon University. Not affiliated with, endorsed by, or sponsored by Carnegie Mellon University. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced."
TAGLINE = "Carnegie Mellon's advisor-built Master of Science in Computer Science, distilled: the 108-unit degree and its Applied Study and Foundational Studies variants, the AI / Systems / Theory breadth lists, the qualifying-versus-elective unit rules, and the independent-study-to-thesis path \u2014 taught in original exposition."
DESC = "Carnegie Mellon \u2014 Master of Science in Computer Science: degree variants and unit rules, Systems, Theoretical Foundations and AI breadth, qualifying vs elective accounting, foundational gaps, research, thesis and internships. Independent study companion; no affiliation, confers no degree."
UF_TAGLINE = "The entire published Engineering computer science degree at UF, distilled: the calculus-to-capstone prerequisite chains, the CISE core from COP 3502C to CIS 4914, and the topic scope of the program's required books \u2014 in original exposition."
UF_DISCLAIMER = "Independent study companion. Original educational material aligned to the publicly published curriculum of Bachelor of Science in Computer Science at University of Florida. Not affiliated with, endorsed by, or sponsored by University of Florida. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced."
UF_DESC = "University of Florida \u2014 BS in Computer Science (Engineering / CISE): foundations and critical tracking, programming fundamentals, discrete structures and algorithms, computer organization, operating systems and networks, software engineering, databases, electives and the senior project. Independent study companion; no affiliation, confers no degree."
UF_TITLE = "University of Florida \u2014 BS in Computer Science (Engineering / CISE)"
swaps = [
 (f'<meta name="description" content="{UF_DESC}" />', f'<meta name="description" content="{DESC}" />'),
 (f'<title>{UF_TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>', f'<title>{TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>'),
 (':root{--accent:#0021a5;--accent-soft:rgba(0,33,165,.10);--accent-ink:#040a24;}',
  ':root{--accent:#c41230;--accent-soft:rgba(196,18,48,.10);--accent-ink:#17030a;}'),
 ('slug: "bs-computer-science-engineering",', 'slug: "ms-computer-science-advisor-built",'),
 (f'title: "{UF_TITLE}"', f'title: "{TITLE}"'),
 ('<span id="heroVendor">University of Florida \u00b7 Herbert Wertheim College of Engineering \u2014 CISE</span>',
  '<span id="heroVendor">Carnegie Mellon University \u00b7 School of Computer Science \u2014 Computer Science Department</span>'),
 (f'<h1 id="heroTitle">{UF_TITLE}</h1>', f'<h1 id="heroTitle">{TITLE}</h1>'),
 (f'<p class="lede" id="heroTagline">{UF_TAGLINE}</p>', f'<p class="lede" id="heroTagline">{TAGLINE}</p>'),
 (f'<p class="disclaimer" id="heroDisclaimer">{UF_DISCLAIMER}</p>', f'<p class="disclaimer" id="heroDisclaimer">{DISCLAIMER}</p>'),
 ('<span id="heroSlug">bs-computer-science-engineering</span>', '<span id="heroSlug">ms-computer-science-advisor-built</span>'),
]
for old, new in swaps:
    assert old in html, f"NOT FOUND: {old[:70]}"
    html = html.replace(old, new, 1)
assert "uf-bs" not in html and "Florida" not in html
out.write_text(html)
print("index.html written, swaps applied:", len(swaps))
