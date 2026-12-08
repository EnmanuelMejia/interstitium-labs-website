#!/usr/bin/env python3
import pathlib
src = pathlib.Path.home()/"workspace/cbt-individual/bs-computer-science-engineering/index.html"
out = pathlib.Path.home()/"workspace/cbt-individual/ms-robotics/index.html"
html = src.read_text()
TITLE = "Carnegie Mellon \u2014 Master of Science in Robotics (MSR)"
DISCLAIMER = "Independent study companion. Original educational material aligned to the publicly published curriculum of Master of Science in Robotics at Carnegie Mellon University. Not affiliated with, endorsed by, or sponsored by Carnegie Mellon University. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced."
TAGLINE = "The Robotics Institute's research master's, distilled: the 168-unit half-coursework/half-research architecture, the four core areas \u2014 Sensing and Perception, Thinking about Actions, Robot Embodiment, Environment Interaction \u2014 and the advisor, committee and thesis machinery that turns a student into a robotics researcher."
DESC = "Carnegie Mellon \u2014 Master of Science in Robotics (MSR): the 168-unit research master's, foundations and the four core areas, perception, planning and control, embodiment and interaction, supervised research, and the thesis and public talk. Independent study companion; no affiliation, confers no degree."
swaps = [
 ('<meta name="description" content="University of Florida \u2014 BS in Computer Science (Engineering / CISE): foundations and critical tracking, programming fundamentals, discrete structures and algorithms, computer organization, operating systems and networks, software engineering, databases, electives and the senior project. Independent study companion; no affiliation, confers no degree." />',
  f'<meta name="description" content="{DESC}" />'),
 ('<title>University of Florida \u2014 BS in Computer Science (Engineering / CISE) \u2014 CBT \u00b7 Interstitium Labs</title>',
  f'<title>{TITLE} \u2014 CBT \u00b7 Interstitium Labs</title>'),
 (':root{--accent:#0021a5;--accent-soft:rgba(0,33,165,.10);--accent-ink:#040a24;}',
  ':root{--accent:#c41230;--accent-soft:rgba(196,18,48,.10);--accent-ink:#2a0208;}'),
 ('slug: "bs-computer-science-engineering",', 'slug: "ms-robotics",'),
 ('title: "University of Florida \u2014 BS in Computer Science (Engineering / CISE)"', f'title: "{TITLE}"'),
 ('<span id="heroVendor">University of Florida \u00b7 Herbert Wertheim College of Engineering \u2014 CISE</span>',
  '<span id="heroVendor">Carnegie Mellon University \u00b7 Robotics Institute \u2014 School of Computer Science</span>'),
 ('<h1 id="heroTitle">University of Florida \u2014 BS in Computer Science (Engineering / CISE)</h1>', f'<h1 id="heroTitle">{TITLE}</h1>'),
 ('<p class="lede" id="heroTagline">The entire published Engineering computer science degree at UF, distilled: the calculus-to-capstone prerequisite chains, the CISE core from COP 3502C to CIS 4914, and the topic scope of the program\'s required books \u2014 in original exposition.</p>',
  f'<p class="lede" id="heroTagline">{TAGLINE}</p>'),
 ('<p class="disclaimer" id="heroDisclaimer">Independent study companion. Original educational material aligned to the publicly published curriculum of Bachelor of Science in Computer Science at University of Florida. Not affiliated with, endorsed by, or sponsored by University of Florida. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; no course or textbook content is reproduced.</p>',
  f'<p class="disclaimer" id="heroDisclaimer">{DISCLAIMER}</p>'),
 ('<span id="heroSlug">bs-computer-science-engineering</span>', '<span id="heroSlug">ms-robotics</span>'),
]
for old, new in swaps:
    assert old in html, f"NOT FOUND: {old[:70]}"
    html = html.replace(old, new, 1)
assert "uf-bs" not in html and "Florida" not in html
out.write_text(html)
print("index.html written, swaps applied:", len(swaps))
