#!/usr/bin/env python3
import pathlib
src = pathlib.Path.home()/"workspace/cbt-individual/az-400/index.html"
out = pathlib.Path.home()/"workspace/cbt-individual/bs-computer-science-engineering/index.html"
html = src.read_text()
TITLE = "University of Florida \u2014 BS in Computer Science (Engineering / CISE)"
DISCLAIMER = "Independent study companion. Original educational material aligned to the publicly published curriculum of Bachelor of Science in Computer Science at University of Florida. Not affiliated with, endorsed by, or sponsored by University of Florida. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced."
TAGLINE = "The entire published Engineering computer science degree at UF, distilled: the calculus-to-capstone prerequisite chains, the CISE core from COP 3502C to CIS 4914, and the topic scope of the program's required books \u2014 in original exposition."
DESC = "University of Florida \u2014 BS in Computer Science (Engineering / CISE): foundations and critical tracking, programming fundamentals, discrete structures and algorithms, computer organization, operating systems and networks, software engineering, databases, electives and the senior project. Independent study companion; no affiliation, confers no degree."
swaps = [
 ('<meta name="description" content="AZ-400: Azure DevOps Engineer Expert \u2014 Microsoft DevOps solutions: flow of work, source control, build and release pipelines, DevSecOps and instrumentation. Independent study companion; no affiliation, no certificate." />',
  f'<meta name="description" content="{DESC}" />'),
 ('<title>AZ-400: Azure DevOps Engineer Expert \u2014 CBT \u00b7 Interstitium Labs</title>',
  f'<title>{TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>'),
 (':root{--accent:#00a4ef;--accent-soft:rgba(0,164,239,.10);--accent-ink:#06121a;}',
  ':root{--accent:#0021a5;--accent-soft:rgba(0,33,165,.10);--accent-ink:#040a24;}'),
 ('slug: "az-400",', 'slug: "bs-computer-science-engineering",'),
 ('title: "AZ-400: Azure DevOps Engineer Expert"', f'title: "{TITLE}"'),
 ('<span id="heroVendor">Microsoft \u00b7 AZ-400 certification prep</span>',
  '<span id="heroVendor">University of Florida \u00b7 Herbert Wertheim College of Engineering \u2014 CISE</span>'),
 (f'<h1 id="heroTitle">AZ-400: Azure DevOps Engineer Expert</h1>', f'<h1 id="heroTitle">{TITLE}</h1>'),
 ('<p class="lede" id="heroTagline">Design and run Microsoft DevOps the AZ-400 way \u2014 traceable flow of work, protected source control, gated YAML pipelines, progressive delivery, and a delivery system that is itself secured and instrumented.</p>',
  f'<p class="lede" id="heroTagline">{TAGLINE}</p>'),
 ('<p class="disclaimer" id="heroDisclaimer">Independent study companion. Original educational material aligned to the public exam objectives of Microsoft Azure DevOps Engineer Expert (AZ-400). Not affiliated with, endorsed by, or sponsored by Microsoft. Confers no certificate. All scenarios and lessons are original practice content; no exam content is reproduced.</p>',
  f'<p class="disclaimer" id="heroDisclaimer">{DISCLAIMER}</p>'),
 ('<span id="heroSlug">az-400</span>', '<span id="heroSlug">bs-computer-science-engineering</span>'),
]
for old, new in swaps:
    assert old in html, f"NOT FOUND: {old[:70]}"
    html = html.replace(old, new, 1)
assert "az-400" not in html and "AZ-400" not in html
out.write_text(html)
print("index.html written, swaps applied:", len(swaps))
