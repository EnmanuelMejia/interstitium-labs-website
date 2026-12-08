#!/usr/bin/env python3
import pathlib, re, json
base = pathlib.Path.home()/"workspace/cbt-individual"
src = base/"bs-business-administration/index.html"
slug = "mba-flex"
content = json.loads((base/slug/"content.json").read_text())
TITLE = content["title"]; TAGLINE = content["tagline"]; DISCLAIMER = content["disclaimer"]
VENDOR = "Babson College \u00b7 F.W. Olin Graduate School of Business"
DESC = TITLE + ": the part-time Core at 18 credits, in-person-first delivery in Wellesley and Boston, and 27 elective credits at a working professional pace \u2014 45 credits. Independent study companion; no affiliation, confers no degree."
html = src.read_text()
def rep(old, new, cnt=1):
    global html
    assert old in html, f"NOT FOUND: {old[:80]}"
    html = html.replace(old, new, cnt)
rep('<meta name="description" content="Babson College BS in Business Administration (BSBA) core \u2014 the full 128-credit core distilled in program order: the FME venture year, the quantitative and functional cores, the liberal arts core, and STR3000. Independent study companion; no affiliation, no degree." />',
    f'<meta name="description" content="{DESC}" />')
rep('<title>Babson College \u2014 BS in Business Administration (BSBA) Core \u2014 CBT \u00b7 Interstitium Labs</title>',
    f'<title>{TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>')
rep('slug: "bs-business-administration",', f'slug: "{slug}",')
rep('title: "Babson College \u2014 BS in Business Administration (BSBA) Core"', f'title: "{TITLE}"')
rep('<span id="heroVendor">Babson College \u00b7 Undergraduate Program</span>', f'<span id="heroVendor">{VENDOR}</span>')
rep('<h1 id="heroTitle">Babson College \u2014 BS in Business Administration (BSBA) Core</h1>', f'<h1 id="heroTitle">{TITLE}</h1>')
html, n = re.subn(r'<p class="lede" id="heroTagline">.*?</p>', f'<p class="lede" id="heroTagline">{TAGLINE}</p>', html, count=1, flags=re.S)
assert n == 1
html, n = re.subn(r'<p class="disclaimer" id="heroDisclaimer">.*?</p>', f'<p class="disclaimer" id="heroDisclaimer">{DISCLAIMER}</p>', html, count=1, flags=re.S)
assert n == 1
rep('<span id="heroSlug">bs-business-administration</span>', f'<span id="heroSlug">{slug}</span>')
assert "bs-business-administration" not in html and "BSBA" not in html and "FME1000" not in html
(base/slug/"index.html").write_text(html)
print("index.html written for", slug)
