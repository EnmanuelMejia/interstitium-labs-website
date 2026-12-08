#!/usr/bin/env python3
import pathlib, re
src = pathlib.Path.home()/"workspace/cbt-individual/bs-computer-science-engineering/index.html"
out = pathlib.Path.home()/"workspace/cbt-individual/ms-data-science/index.html"
html = src.read_text()
SLUG="ms-data-science"
TITLE="Stanford \u2014 MS in Data Science"
TAGLINE="Stanford's MS in Data Science (Statistics), distilled: a 45-unit curriculum with its own statistics core, computational methods, applied machine learning and AI, data science electives and a practical requirement \u2014 distinct from the MS in Statistics, in original exposition."
DISCLAIMER="Independent study companion. Original educational material aligned to the publicly published curriculum of MS in Data Science at Stanford University. Not affiliated with, endorsed by, or sponsored by Stanford University. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced."
DESC="Stanford \u2014 MS in Data Science: the Statistics department's 45-unit data science curriculum \u2014 statistics core, computational methods, applied ML and AI, electives and a practical requirement. Independent study companion; no affiliation, confers no degree."
VENDOR="Stanford University \u00b7 Department of Statistics"
def sub(pattern, repl, flags=0):
    global html
    html2 = re.sub(pattern, lambda m: repl, html, count=1, flags=flags)
    assert html2 != html, f"NO SWAP: {pattern[:60]}"
    html = html2
sub(r'<meta name="description" content="[^"]*" />', f'<meta name="description" content="{DESC}" />')
sub(r'<title>[^<]*</title>', f'<title>{TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>')
sub(r':root\{--accent:[^}]*\}', ':root{--accent:#8c1515;--accent-soft:rgba(140,21,21,.10);--accent-ink:#1a0303;}')
sub(r'slug: "[^"]*",', f'slug: "{SLUG}",')
sub(r'title: "University of Florida[^"]*"', f'title: "{TITLE}"')
sub(r'<span id="heroVendor">[^<]*</span>', f'<span id="heroVendor">{VENDOR}</span>')
sub(r'<h1 id="heroTitle">[^<]*</h1>', f'<h1 id="heroTitle">{TITLE}</h1>')
sub(r'<p class="lede" id="heroTagline">[^<]*</p>', f'<p class="lede" id="heroTagline">{TAGLINE}</p>')
sub(r'<p class="disclaimer" id="heroDisclaimer">[^<]*</p>', f'<p class="disclaimer" id="heroDisclaimer">{DISCLAIMER}</p>')
sub(r'<span id="heroSlug">[^<]*</span>', f'<span id="heroSlug">{SLUG}</span>')
assert SLUG in html
for bad in ["bs-computer-science-engineering","Florida","University of Florida","COP 3502","CISE core","Herbert Wertheim"]:
    assert bad not in html, f"remnant: {bad}"
out.write_text(html)
print("index.html written for", SLUG)
