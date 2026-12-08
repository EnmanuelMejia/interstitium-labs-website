#!/usr/bin/env python3
import pathlib, json, sys
slug = "ms-business-analytics-intensive"
base = pathlib.Path.home()/"workspace/cbt-individual"
content = json.loads((base/slug/"content.json").read_text())
TITLE = content["title"]; TAGLINE = content["tagline"]; DISCLAIMER = content["disclaimer"]
VENDOR = {
 "ms-computer-science-thesis": "Miami University · College of Engineering and Computing — Computer Science and Software Engineering",
 "master-computer-science": "Miami University · College of Engineering and Computing — Computer Science and Software Engineering",
 "ms-statistics-practicum": "Miami University · College of Arts and Science — Department of Statistics",
 "ms-business-analytics-intensive": "Miami University · Farmer School of Business — Information Systems and Analytics",
}[slug]
DESC = {
 "ms-computer-science-thesis": "Master of Science in Computer Science (Thesis) — Interstitium Labs Degree-Map CBT: the 31-hour thesis degree, CSE 601/602/700 research formation, coursework exclusions and 600-level floor, algorithms, AI, systems and software engineering. Independent study companion; no affiliation, confers no degree.",
 "master-computer-science": "Master of Computer Science — Interstitium Labs Degree-Map CBT: the 30-hour coursework degree, culminating experience (internship, project, or CSE 648), published coursework areas and flexible pathways. Independent study companion; no affiliation, confers no degree.",
 "ms-statistics-practicum": "Master of Science in Statistics (Practicum) — Interstitium Labs Degree-Map CBT: the 32-hour degree with a 29-hour prescribed core, theory of statistics, regression and design, practicum, qualifying examinations. Independent study companion; no affiliation, confers no degree.",
 "ms-business-analytics-intensive": "Master of Science in Business Analytics (Intensive) — Interstitium Labs Degree-Map CBT (Farmer School of Business): the fixed 30-hour ISA curriculum, big data, machine learning, causal methods, optimization, communication and the client practicum. Independent study companion; no affiliation, confers no degree.",
}[slug]
src = base/"bs-computer-science-engineering/index.html"
out = base/slug/"index.html"
html = src.read_text()
UF_TITLE = "BS in Computer Science (Engineering) — Interstitium Labs Degree-Map CBT"
UF_TAGLINE = "The entire published Engineering computer science degree at UF, distilled: the calculus-to-capstone prerequisite chains, the CISE core from COP 3502C to CIS 4914, and the topic scope of the program's required books — in original exposition."
UF_DISCLAIMER = "Independent study companion. Original educational material aligned to the publicly published curriculum of Bachelor of Science in Computer Science at University of Florida. Not affiliated with, endorsed by, or sponsored by University of Florida. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced."
UF_DESC = "BS in Computer Science (Engineering) — Interstitium Labs Degree-Map CBT: foundations and critical tracking, programming fundamentals, discrete structures and algorithms, computer organization, operating systems and networks, software engineering, databases, electives and the senior project. Independent study companion; no affiliation, confers no degree."
swaps = [
 (f'<meta name="description" content="{UF_DESC}" />', f'<meta name="description" content="{DESC}" />'),
 (f'<title>{UF_TITLE} — CBT · Interstitium Labs</title>', f'<title>{TITLE} — CBT · Interstitium Labs</title>'),
 (':root{--accent:#0021a5;--accent-soft:rgba(0,33,165,.10);--accent-ink:#040a24;}',
  ':root{--accent:#c3142d;--accent-soft:rgba(195,20,45,.10);--accent-ink:#2a0208;}'),
 ('slug: "bs-computer-science-engineering",', f'slug: "{slug}",'),
 (f'title: "{UF_TITLE}"', f'title: "{TITLE}"'),
 ('<span id="heroVendor">University of Florida · Herbert Wertheim College of Engineering — CISE</span>',
  f'<span id="heroVendor">{VENDOR}</span>'),
 (f'<h1 id="heroTitle">{UF_TITLE}</h1>', f'<h1 id="heroTitle">{TITLE}</h1>'),
 (f'<p class="lede" id="heroTagline">{UF_TAGLINE}</p>', f'<p class="lede" id="heroTagline">{TAGLINE}</p>'),
 (f'<p class="disclaimer" id="heroDisclaimer">{UF_DISCLAIMER}</p>', f'<p class="disclaimer" id="heroDisclaimer">{DISCLAIMER}</p>'),
 ('<span id="heroSlug">bs-computer-science-engineering</span>', f'<span id="heroSlug">{slug}</span>'),
]
for old, new in swaps:
    assert old in html, f"NOT FOUND in source index: {old[:70]}"
    html = html.replace(old, new, 1)
assert "bs-computer-science-engineering" not in html and "University of Florida" not in html and "Florida" not in html, "leftover UF strings"
assert slug in html
out.write_text(html)
print(f"{slug}: index.html written, swaps applied:", len(swaps))
