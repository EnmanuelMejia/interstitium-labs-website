#!/usr/bin/env python3
import pathlib, json
src = pathlib.Path.home()/"workspace/cbt-individual/bs-computer-science-engineering/index.html"
here = pathlib.Path(__file__).parent
out = here/"index.html"
html = src.read_text()
content = json.loads((here/"content.json").read_text())
TITLE = 'Master of Science (SM) in Computational Science and Engineering — Interstitium Labs Degree-Map CBT'
TAGLINE = content["tagline"]
DISCLAIMER = content["disclaimer"]
DESC = 'Master of Science (SM) in Computational Science and Engineering — Interstitium Labs Degree-Map CBT: the 32-credit eight-course degree — AM 205 numerical methods, stochastic methods and modeling, high performance computing, electives and the AC 297r capstone, plus the ME thesis option. Independent study companion; no affiliation, confers no degree.'
UF_TITLE = "University of Florida \u2014 BS in Computer Science (Engineering / CISE)"
UF_DESC = "University of Florida \u2014 BS in Computer Science (Engineering / CISE): foundations and critical tracking, programming fundamentals, discrete structures and algorithms, computer organization, operating systems and networks, software engineering, databases, electives and the senior project. Independent study companion; no affiliation, confers no degree."
UF_TAGLINE = "The entire published Engineering computer science degree at UF, distilled: the calculus-to-capstone prerequisite chains, the CISE core from COP 3502C to CIS 4914, and the topic scope of the program's required books \u2014 in original exposition."
UF_DISCLAIMER = "Independent study companion. Original educational material aligned to the publicly published curriculum of Bachelor of Science in Computer Science at University of Florida. Not affiliated with, endorsed by, or sponsored by University of Florida. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced."
swaps = [
 (f'<meta name="description" content="{UF_DESC}" />', f'<meta name="description" content="{DESC}" />'),
 (f'<title>{UF_TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>', f'<title>{TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>'),
 (':root{--accent:#0021a5;--accent-soft:rgba(0,33,165,.10);--accent-ink:#040a24;}', ':root{--accent:#a51c30;--accent-soft:rgba(165,28,48,.10);--accent-ink:#1c050a;}'),
 ('slug: "bs-computer-science-engineering",', f'slug: "{content["slug"]}",'),
 (f'title: "{UF_TITLE}"', f'title: "{TITLE}"'),
 ('<span id="heroVendor">University of Florida \u00b7 Herbert Wertheim College of Engineering \u2014 CISE</span>', f'<span id="heroVendor">Harvard University · Harvard John A. Paulson School of Engineering and Applied Sciences (SEAS) — IACS</span>'),
 (f'<h1 id="heroTitle">{UF_TITLE}</h1>', f'<h1 id="heroTitle">{TITLE}</h1>'),
 (f'<p class="lede" id="heroTagline">{UF_TAGLINE}</p>', f'<p class="lede" id="heroTagline">{TAGLINE}</p>'),
 (f'<p class="disclaimer" id="heroDisclaimer">{UF_DISCLAIMER}</p>', f'<p class="disclaimer" id="heroDisclaimer">{DISCLAIMER}</p>'),
 ('<span id="heroSlug">bs-computer-science-engineering</span>', f'<span id="heroSlug">{content["slug"]}</span>'),
]
for old, new in swaps:
    assert old in html, f"NOT FOUND: {old[:70]}"
    html = html.replace(old, new, 1)
for bad in ["bs-computer-science-engineering","University of Florida","Florida","UF \u2014","Herbert Wertheim"]:
    assert bad not in html, f"LEFTOVER: {bad}"
assert content["slug"] in html
out.write_text(html)
print("index.html written for", content["slug"], "swaps:", len(swaps))
