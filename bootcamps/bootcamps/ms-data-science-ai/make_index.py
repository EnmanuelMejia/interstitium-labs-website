#!/usr/bin/env python3
import pathlib, json
base = pathlib.Path.home()/"workspace/cbt-individual"
src = base/"bs-computer-science-engineering/index.html"
outdir = base/"ms-data-science-ai"
content = json.loads((outdir/"content.json").read_text())
html = src.read_text()
TITLE = content["title"]; TAGLINE = content["tagline"]; DISCLAIMER = content["disclaimer"]; SLUG = content["slug"]
DESC = "MS in Data Science and Artificial Intelligence — Interstitium Labs Degree-Map CBT (Knight Foundation School of Computing & Information Sciences): the shared core (CAP 5602, CAP 5768, CAP 5771, STA 6244), five specialization tracks (Artificial Intelligence, Business Analytics, Biostatistics, Computational Data Analytics, Public Policy Analytics) and the IDC 6940 capstone. Independent study companion; no affiliation, confers no degree."
swaps = [
 ('<meta name="description" content="BS in Computer Science (Engineering) — Interstitium Labs Degree-Map CBT: foundations and critical tracking, programming fundamentals, discrete structures and algorithms, computer organization, operating systems and networks, software engineering, databases, electives and the senior project. Independent study companion; no affiliation, confers no degree." />',
  f'<meta name="description" content="{DESC}" />'),
 ('<title>BS in Computer Science (Engineering) — Interstitium Labs Degree-Map CBT — CBT · Interstitium Labs</title>',
  f'<title>{TITLE} — CBT · Interstitium Labs</title>'),
 (':root{--accent:#0021a5;--accent-soft:rgba(0,33,165,.10);--accent-ink:#040a24;}',
  ':root{--accent:#081e3f;--accent-soft:rgba(8,30,63,.10);--accent-ink:#020a18;}'),
 ('slug: "bs-computer-science-engineering",', f'slug: "{SLUG}",'),
 ('title: "BS in Computer Science (Engineering) — Interstitium Labs Degree-Map CBT"', f'title: "{TITLE}"'),
 ('<span id="heroVendor">University of Florida · Herbert Wertheim College of Engineering — CISE</span>',
  '<span id="heroVendor">Florida International University · Knight Foundation School of Computing & Information Sciences</span>'),
 ('<h1 id="heroTitle">BS in Computer Science (Engineering) — Interstitium Labs Degree-Map CBT</h1>', f'<h1 id="heroTitle">{TITLE}</h1>'),
 ('<p class="lede" id="heroTagline">The entire published Engineering computer science degree at UF, distilled: the calculus-to-capstone prerequisite chains, the CISE core from COP 3502C to CIS 4914, and the topic scope of the program\'s required books — in original exposition.</p>',
  f'<p class="lede" id="heroTagline">{TAGLINE}</p>'),
]
# disclaimer swap: replace the whole heroDisclaimer paragraph content generically
import re
html_done = html
for old, new in swaps:
    assert old in html_done, f"NOT FOUND: {old[:70]}"
    html_done = html_done.replace(old, new, 1)
m = re.search(r'(<p class="disclaimer" id="heroDisclaimer">).*?(</p>)', html_done, re.S)
assert m, "disclaimer paragraph not found"
html_done = html_done[:m.start()] + m.group(1) + DISCLAIMER + m.group(2) + html_done[m.end():]
assert "bs-computer-science-engineering" in html_done  # heroSlug still to swap
html_done = html_done.replace('<span id="heroSlug">bs-computer-science-engineering</span>', f'<span id="heroSlug">{SLUG}</span>', 1)
for bad in ["bs-computer-science-engineering", "University of Florida", "Herbert Wertheim", "Gainesville", "(Engineering / CISE)"]:
    assert bad not in html_done, f"remnant: {bad}"
assert SLUG in html_done and "#081e3f" in html_done
(outdir/"index.html").write_text(html_done)
print("index.html written for", SLUG)
