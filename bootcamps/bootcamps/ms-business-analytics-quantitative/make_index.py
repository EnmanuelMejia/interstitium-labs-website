#!/usr/bin/env python3
import pathlib, json
src = pathlib.Path.home()/"workspace/cbt-individual/bs-computer-science-engineering/index.html"
root = pathlib.Path(__file__).parent
out = root/"index.html"
content = json.loads((root/"content.json").read_text())
html = src.read_text()
TITLE = 'Master of Business Analytics — Interstitium Labs Degree-Map CBT'
VENDOR = 'Massachusetts Institute of Technology · MIT Sloan School of Management'
DESC = 'Master of Business Analytics — Interstitium Labs Degree-Map CBT (MBAn), MIT Sloan: 12-month STEM program, 111–147 units across fall, IAP, spring and summer, optimization and machine learning core, analytics tools and communication, and the Analytics Capstone with a sponsor organization. Independent study companion; no affiliation, confers no degree.'
TAGLINE = content["tagline"]
DISCLAIMER = content["disclaimer"]
UF_TITLE = "University of Florida \u2014 BS in Computer Science (Engineering / CISE)"
UF_DESC = "University of Florida \u2014 BS in Computer Science (Engineering / CISE): foundations and critical tracking, programming fundamentals, discrete structures and algorithms, computer organization, operating systems and networks, software engineering, databases, electives and the senior project. Independent study companion; no affiliation, confers no degree."
UF_TAGLINE = "The entire published Engineering computer science degree at UF, distilled: the calculus-to-capstone prerequisite chains, the CISE core from COP 3502C to CIS 4914, and the topic scope of the program's required books \u2014 in original exposition."
UF_DISCLAIMER = "Independent study companion. Original educational material aligned to the publicly published curriculum of Bachelor of Science in Computer Science at University of Florida. Not affiliated with, endorsed by, or sponsored by University of Florida. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced."
swaps = [
 (f'<meta name="description" content="{UF_DESC}" />', f'<meta name="description" content="{DESC}" />'),
 (f'<title>{UF_TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>', f'<title>{TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>'),
 (':root{--accent:#0021a5;--accent-soft:rgba(0,33,165,.10);--accent-ink:#040a24;}', ':root{--accent:#a31f34;--accent-soft:rgba(163,31,52,.10);--accent-ink:#1a050a;}'),
 ('slug: "bs-computer-science-engineering",', 'slug: "ms-business-analytics-quantitative",'),
 (f'title: "{UF_TITLE}"', f'title: "{TITLE}"'),
 ('<span id="heroVendor">University of Florida \u00b7 Herbert Wertheim College of Engineering \u2014 CISE</span>', f'<span id="heroVendor">{VENDOR}</span>'),
 (f'<h1 id="heroTitle">{UF_TITLE}</h1>', f'<h1 id="heroTitle">{TITLE}</h1>'),
 (f'<p class="lede" id="heroTagline">{UF_TAGLINE}</p>', f'<p class="lede" id="heroTagline">{TAGLINE}</p>'),
 (f'<p class="disclaimer" id="heroDisclaimer">{UF_DISCLAIMER}</p>', f'<p class="disclaimer" id="heroDisclaimer">{DISCLAIMER}</p>'),
 ('<span id="heroSlug">bs-computer-science-engineering</span>', '<span id="heroSlug">ms-business-analytics-quantitative</span>'),
]
for old, new in swaps:
    assert old in html, f"NOT FOUND: {old[:70]}"
    html = html.replace(old, new, 1)
for bad in ["bs-computer-science-engineering", "University of Florida", "Florida", "0021a5"]:
    assert bad not in html, f"remnant: {bad}"
out.write_text(html)
print("index.html written for ms-business-analytics-quantitative, swaps applied:", len(swaps))
