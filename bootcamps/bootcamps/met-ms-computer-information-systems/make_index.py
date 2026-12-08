#!/usr/bin/env python3
import pathlib, json
base = pathlib.Path.home()/"workspace/cbt-individual"
src = base/"bs-computer-science-engineering/index.html"
outdir = base/"met-ms-computer-information-systems"
html = src.read_text()
c = json.loads((outdir/"content.json").read_text())
TITLE = c["title"]; TAGLINE = c["tagline"]; DISCLAIMER = c["disclaimer"]; SLUG = c["slug"]
DESC = "Boston University \u2014 MET MS in Computer Information Systems: degree architecture and preparatory labs, the four-course core (MET CS 520/521, 625, 669, 682), and all eight concentrations \u2014 Computer Networks, Cybersecurity, Data Analytics, Database Management & Business Intelligence, Digital Forensics, Health Informatics, IT Project & Product Management, and Web Application Development. Independent study companion; no affiliation, confers no degree."
swaps = [
 ('<meta name="description" content="University of Florida \u2014 BS in Computer Science (Engineering / CISE): foundations and critical tracking, programming fundamentals, discrete structures and algorithms, computer organization, operating systems and networks, software engineering, databases, electives and the senior project. Independent study companion; no affiliation, confers no degree." />',
  f'<meta name="description" content="{DESC}" />'),
 ('<title>University of Florida \u2014 BS in Computer Science (Engineering / CISE) \u2014 CBT \u00b7 Interstitium Labs</title>',
  f'<title>{TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>'),
 (':root{--accent:#0021a5;--accent-soft:rgba(0,33,165,.10);--accent-ink:#040a24;}',
  ':root{--accent:#cc0000;--accent-soft:rgba(204,0,0,.10);--accent-ink:#1a0000;}'),
 ('slug: "bs-computer-science-engineering",', f'slug: "{SLUG}",'),
 ('title: "University of Florida \u2014 BS in Computer Science (Engineering / CISE)"', f'title: "{TITLE}"'),
 ('<span id="heroVendor">University of Florida \u00b7 Herbert Wertheim College of Engineering \u2014 CISE</span>',
  '<span id="heroVendor">Boston University \u00b7 Metropolitan College (MET) \u2014 Department of Computer Science</span>'),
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
for bad in ["bs-computer-science-engineering", "University of Florida", "Florida"]:
    assert bad not in html, f"remnant: {bad}"
assert "CISE" not in html.replace("EXERCISES", ""), "remnant: CISE (outside generic EXERCISES)"
(outdir/"index.html").write_text(html)
print("index.html written, swaps applied:", len(swaps))
