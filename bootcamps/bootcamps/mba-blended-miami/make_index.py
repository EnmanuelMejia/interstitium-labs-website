#!/usr/bin/env python3
import pathlib, json
base = pathlib.Path(__file__).parent
src = pathlib.Path.home()/"workspace/cbt-individual/bs-computer-science-engineering/index.html"
html = src.read_text()
content = json.loads((base/"content.json").read_text())
TITLE = content["title"]; TAGLINE = content["tagline"]; DISCLAIMER = content["disclaimer"]; SLUG = content["slug"]
VENDOR = "Babson College · F.W. Olin Graduate School of Business — Babson Miami"
DESC = "Master of Business Administration - Blended Learning Miami MBA — Interstitium Labs Degree-Map CBT: the 46-credit, 21-month cohort MBA at Babson's Miami campus — Entrepreneurial Thought & Action, the functional core and the 6-credit Corporate Entrepreneurship capstone. Independent study companion; no affiliation, confers no degree."
UF_TITLE = "University of Florida \u2014 BS in Computer Science (Engineering / CISE)"
UF_TAGLINE = "The entire published Engineering computer science degree at UF, distilled: the calculus-to-capstone prerequisite chains, the CISE core from COP 3502C to CIS 4914, and the topic scope of the program's required books \u2014 in original exposition."
UF_DESC = "University of Florida \u2014 BS in Computer Science (Engineering / CISE): foundations and critical tracking, programming fundamentals, discrete structures and algorithms, computer organization, operating systems and networks, software engineering, databases, electives and the senior project. Independent study companion; no affiliation, confers no degree."
UF_DISCLAIMER = "Independent study companion. Original educational material aligned to the publicly published curriculum of Bachelor of Science in Computer Science at University of Florida. Not affiliated with, endorsed by, or sponsored by University of Florida. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced."
swaps = [
 ('<meta name="description" content="' + UF_DESC + '" />', '<meta name="description" content="' + DESC + '" />'),
 ('<title>' + UF_TITLE + ' \u2014 CBT \u00b7 Interstitium Labs</title>', '<title>' + TITLE + ' \u2014 CBT \u00b7 Interstitium Labs</title>'),
 (':root{--accent:#0021a5;--accent-soft:rgba(0,33,165,.10);--accent-ink:#040a24;}', ':root{--accent:#006644;--accent-soft:rgba(0,102,68,.10);--accent-ink:#04120b;}'),
 ('slug: "bs-computer-science-engineering",', 'slug: "' + SLUG + '",'),
 ('title: "' + UF_TITLE + '"', 'title: "' + TITLE + '"'),
 ('<span id="heroVendor">University of Florida \u00b7 Herbert Wertheim College of Engineering \u2014 CISE</span>', '<span id="heroVendor">' + VENDOR + '</span>'),
 ('<h1 id="heroTitle">' + UF_TITLE + '</h1>', '<h1 id="heroTitle">' + TITLE + '</h1>'),
 ('<p class="lede" id="heroTagline">' + UF_TAGLINE + '</p>', '<p class="lede" id="heroTagline">' + TAGLINE + '</p>'),
 ('<p class="disclaimer" id="heroDisclaimer">' + UF_DISCLAIMER + '</p>', '<p class="disclaimer" id="heroDisclaimer">' + DISCLAIMER + '</p>'),
 ('<span id="heroSlug">bs-computer-science-engineering</span>', '<span id="heroSlug">' + SLUG + '</span>'),
]
for old, new in swaps:
    assert old in html, "NOT FOUND: " + old[:70]
    html = html.replace(old, new, 1)
for bad in ["bs-computer-science-engineering", "University of Florida", "Florida"]:
    assert bad not in html, "remnant: " + bad
(base/"index.html").write_text(html)
print("index.html written for", SLUG, "swaps:", len(swaps))
