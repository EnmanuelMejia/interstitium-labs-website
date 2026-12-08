#!/usr/bin/env python3
import pathlib, json
base = pathlib.Path.home()/"workspace/cbt-individual"
src = base/"bs-computer-science-engineering/index.html"
outdir = base/"ms-applied-data-science"
content = json.loads((outdir/"content.json").read_text())
TITLE = content["title"]; TAGLINE = content["tagline"]; DISCLAIMER = content["disclaimer"]; SLUG = content["slug"]
DESC = "University of Florida \u2014 Master of Science in Applied Data Science (MSADS): the non-thesis 30-credit program in Engineering Education for non-computing engineers \u2014 programming, mathematical foundations, applied machine learning I and II, an engineering specialization and a capstone project. Independent study companion; no affiliation, confers no degree."
html = src.read_text()
swaps = [
 ('<meta name="description" content="University of Florida \u2014 BS in Computer Science (Engineering / CISE): foundations and critical tracking, programming fundamentals, discrete structures and algorithms, computer organization, operating systems and networks, software engineering, databases, electives and the senior project. Independent study companion; no affiliation, confers no degree." />',
  f'<meta name="description" content="{DESC}" />'),
 ('<title>University of Florida \u2014 BS in Computer Science (Engineering / CISE) \u2014 CBT \u00b7 Interstitium Labs</title>',
  f'<title>{TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>'),
 (':root{--accent:#0021a5;--accent-soft:rgba(0,33,165,.10);--accent-ink:#040a24;}',
  ':root{--accent:#0021a5;--accent-soft:rgba(0,33,165,.10);--accent-ink:#040a24;}'),
 ('slug: "bs-computer-science-engineering",', f'slug: "{SLUG}",'),
 ('title: "University of Florida \u2014 BS in Computer Science (Engineering / CISE)"', f'title: "{TITLE}"'),
 ('<span id="heroVendor">University of Florida \u00b7 Herbert Wertheim College of Engineering \u2014 CISE</span>',
  '<span id="heroVendor">University of Florida \u00b7 Herbert Wertheim College of Engineering \u2014 Department of Engineering Education</span>'),
 ('<h1 id="heroTitle">University of Florida \u2014 BS in Computer Science (Engineering / CISE)</h1>', f'<h1 id="heroTitle">{TITLE}</h1>'),
 ('<p class="lede" id="heroTagline">The entire published Engineering computer science degree at UF, distilled: the calculus-to-capstone prerequisite chains, the CISE core from COP 3502C to CIS 4914, and the topic scope of the program\'s required books \u2014 in original exposition.</p>',
  f'<p class="lede" id="heroTagline">{TAGLINE}</p>'),
 ('<p class="disclaimer" id="heroDisclaimer">Independent study companion. Original educational material aligned to the publicly published curriculum of Bachelor of Science in Computer Science at University of Florida. Not affiliated with, endorsed by, or sponsored by University of Florida. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced.</p>',
  f'<p class="disclaimer" id="heroDisclaimer">{DISCLAIMER}</p>'),
 ('<span id="heroSlug">bs-computer-science-engineering</span>', f'<span id="heroSlug">{SLUG}</span>'),
]
for old, new in swaps:
    assert old in html, f"NOT FOUND: {old[:70]}"
    html = html.replace(old, new, 1)
assert "bs-computer-science-engineering" not in html and "BS in Computer Science" not in html
assert SLUG in html and TITLE in html
(outdir/"index.html").write_text(html)
print("index.html written, swaps applied:", len(swaps))
