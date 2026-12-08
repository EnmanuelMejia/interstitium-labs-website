#!/usr/bin/env python3
"""
generate-interview-questions.py — pSEO Pattern B (conversion research item #10)

Renders /interview-questions/[job-title] pages from the roles data file into
static HTML inside the flagship docs tree, and maintains sitemap.xml entries.

Mechanism (estate constraints, verified 2026-11-08):
- Build-time generation into docs/interview-questions/<slug>/index.html —
  the estate ships ~22k static files via Workers Static Assets, so these
  pages ride the existing static-asset serving. NO run_worker_first rules
  are added (estate is at 95/100) and NO worker changes are made.
- Data:    docs/assets/data/interview-roles.json
- Output:  docs/interview-questions/index.html (hub)
           docs/interview-questions/<slug>/index.html (one per role)
           docs/sitemap.xml (interview-questions entries replaced in place)

Tranche 2+ is a data-only operation: append role objects to the JSON and
re-run this script. Re-running is idempotent (deterministic output; sitemap
entries for /interview-questions/ are stripped and re-inserted each run).

CTAs land on /start/ (quiz capture) with
utm_source=pseo&utm_medium=organic&utm_campaign=interview-questions
&utm_content=<slug> — never on /bootcamp-catalog/ (rotation rule).

Usage: python3 docs/tools/generate-interview-questions.py
"""

import html
import json
import re
import sys
from pathlib import Path

DOCS = Path(__file__).resolve().parent.parent
DATA_FILE = DOCS / "assets" / "data" / "interview-roles.json"
OUT_DIR = DOCS / "interview-questions"
SITEMAP = DOCS / "sitemap.xml"
SITE = "https://interstitiumlabs.dev"

HEAD_ASSETS = """<script src="https://interstitiumlabs.dev/assets/il-theme.js"></script>
<script src="https://interstitiumlabs.dev/assets/il-cinematic-init.js" defer></script>
<style>/* IL critical: paint the first frame in the saved theme */html{background:#0a0f1d}html[data-theme="light"]{background:#f7f4ee}body{background:#0a0f1d;color:#f2ede1;min-height:100dvh}html[data-theme="light"] body{background:#f7f4ee;color:#16130e}</style>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<meta name="theme-color" content="#06080c"/>
<link rel="manifest" href="https://interstitiumlabs.dev/manifest.webmanifest"/>
<meta name="mobile-web-app-capable" content="yes"/>
<meta name="apple-mobile-web-app-capable" content="yes"/>
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"/>
<meta name="apple-mobile-web-app-title" content="Interstitium"/>
<meta property="og:type" content="website"/>
<meta property="og:site_name" content="Interstitium Labs"/>
<meta property="og:image" content="https://interstitiumlabs.dev/og.jpg"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:image" content="https://interstitiumlabs.dev/og.jpg"/>
<link rel="stylesheet" href="https://interstitiumlabs.dev/assets/styles-DSCbqSS9.css"/>
<link rel="stylesheet" href="https://interstitiumlabs.dev/assets/il-hdr.css"/>
<link rel="stylesheet" href="https://interstitiumlabs.dev/assets/il-ultrawide.css"/>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&amp;family=JetBrains+Mono:wght@400;500&amp;family=Space+Grotesk:wght@400;500;600;700&amp;display=swap"/>
<link rel="icon" type="image/png" href="https://interstitiumlabs.dev/favicon.png"/>
<link rel="icon" type="image/svg+xml" href="https://interstitiumlabs.dev/favicon.svg"/>
<link rel="apple-touch-icon" href="https://interstitiumlabs.dev/assets/chrome/apple-touch.png"/>
<link rel="stylesheet" href="https://interstitiumlabs.dev/assets/il-ux.css"/>
<link rel="stylesheet" href="https://interstitiumlabs.dev/assets/il-unified.css"/>
<link rel="stylesheet" href="https://interstitiumlabs.dev/assets/il-mobile390.css"/>
<style>
  .iq-q{border:1px solid rgba(232,238,245,.12);border-radius:.9rem;background:rgba(10,15,29,.55);padding:1.15rem 1.25rem}
  .iq-q h3{font-size:1.02rem;line-height:1.45}
  .iq-why{margin-top:.6rem;border-left:3px solid #c9a227;padding:.45rem .85rem;font-size:.86rem;line-height:1.6;color:#c7d2e4;background:rgba(201,162,39,.06);border-radius:0 .5rem .5rem 0}
  .iq-cta{border:1px solid rgba(201,162,39,.45);border-radius:.9rem;background:rgba(201,162,39,.05);padding:1.5rem}
  .iq-course{border:1px solid rgba(94,234,212,.35);border-radius:.9rem;background:rgba(94,234,212,.04);padding:1.5rem}
  .iq-card{display:block;border:1px solid rgba(232,238,245,.12);border-radius:.9rem;background:rgba(10,15,29,.55);padding:1.15rem 1.25rem}
  .iq-card:hover{border-color:rgba(201,162,39,.55)}
</style>"""

NAV = """<nav class="il-pillnav" aria-label="Primary">
  <div class="il-pillnav__row">
    <a class="il-brand" href="/" aria-label="Interstitium Labs home">
      <video class="il-brand__mark" src="https://interstitiumlabs.dev/assets/il-logo-animated.mp4" poster="https://interstitiumlabs.dev/assets/il-logo-animated-frame0.png" width="38" height="38" autoplay muted loop playsinline aria-hidden="true"></video>
      <span class="il-brand__word">Interstitium Labs<small>SCIENTIA OMNIA VINCIT</small></span>
    </a>
    <div class="il-pillnav__links">
      <a href="/university/">Courses</a>
      <a href="/prep/drills/">Practice</a>
      <a href="/noah/">Noah AI</a>
      <a href="/jobs/">Jobs</a>
      <a href="/about/">About</a>
    </div>
    <div style="display:flex;align-items:center;gap:.5rem">
      <details class="il-menu">
        <summary aria-label="Open menu">MENU</summary>
        <div class="il-menu__sheet">
          <a href="/university/">Courses</a>
          <a href="/prep/drills/">Practice</a>
          <a href="/noah/">Noah AI</a>
          <a href="/jobs/">Jobs</a>
          <a href="/about/">About</a>
          <a href="/enroll/">Enroll</a>
        </div>
      </details>
      <a class="il-btn il-btn--gold il-btn--small" href="/enroll/">Enroll</a>
    </div>
  </div>
</nav>"""

FOOTER = """<footer class="il-footer-canonical">
  <div class="il-fc-inner">
    <video class="il-fc-logo" src="https://interstitiumlabs.dev/assets/il-logo-animated.mp4" poster="https://interstitiumlabs.dev/assets/il-logo-animated-frame0.png" width="56" height="56" autoplay muted loop playsinline aria-label="Interstitium Labs"></video>
    <div class="il-fc-brand">INTERSTITIUMLABS.DEV</div>
    <div class="il-fc-tagline">SCIENTIA OMNIA VINCIT</div>
    <div class="il-fc-created">CREATED BY INTERSTITIUM LABS</div>
    <div class="il-fc-capture" style="max-width:560px;margin:18px auto 8px;padding:20px 18px;border:1px solid rgba(201,162,39,.35);border-radius:12px;text-align:center">
      <h3 style="margin:0 0 8px;font-size:1.05rem;letter-spacing:.01em">Don&#8217;t guess where you stand. Measure it.</h3>
      <p style="margin:0 0 14px;font-size:.85rem;line-height:1.55;opacity:.85">Take the timed diagnostic &#8212; built on the Undocumented Lab engine, scored by Noah AI, gap-mapped by Genesis AI. You get a scored verdict and a personal gap map: what you know, what you don&#8217;t, and what to fix first. 685 programs &#183; 37 academies &#183; 722 total sit behind it &#8212; the map shows exactly where to start.</p>
      <form class="il-lead-footer-form" novalidate style="display:grid;gap:10px;text-align:left">
        <div>
          <label style="display:block;font-size:.68rem;text-transform:uppercase;letter-spacing:.14em;margin-bottom:4px;opacity:.75">Email address</label>
          <input class="il-lead-email" type="email" required maxlength="254" autocomplete="email" placeholder="you@example.com" style="width:100%;box-sizing:border-box;padding:11px 12px;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.25);color:inherit;font-size:.9rem"/>
        </div>
        <div style="position:absolute;left:-9999px;top:-9999px" aria-hidden="true"><input type="text" class="il-lead-hp" name="honeypot" tabindex="-1" autocomplete="off"/></div>
        <label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer;font-size:.78rem;line-height:1.45;opacity:.9"><input type="checkbox" class="il-lead-consent" style="margin-top:2px"/><span>Yes &#8212; email me my verdict and full gap map, plus the 5-email teaching sequence.</span></label>
        <div style="text-align:center"><button type="submit" class="il-lead-btn" style="display:inline-flex;align-items:center;justify-content:center;height:44px;padding:0 22px;border:0;border-radius:8px;background:#c9a227;color:#111;font-size:.72rem;font-weight:600;text-transform:uppercase;letter-spacing:.14em;cursor:pointer">Get my verdict + gap map</button></div>
        <p class="il-lead-msg" role="alert" hidden style="margin:0;font-size:.82rem;color:#f87171"></p>
        <p style="margin:0;font-size:.72rem;line-height:1.5;opacity:.7">Your verdict and gap map by email, plus the 5-email teaching sequence. No spam, no data selling, unsubscribe anytime.</p>
      </form>
      <p class="il-lead-done" hidden style="margin:0;font-size:.88rem;line-height:1.55">Done &#8212; your verdict and full gap map are on their way. Check your inbox; Noah and Genesis signed it.</p>
      <p style="margin:14px 0 0;font-size:.8rem"><a href="/start/">Start &#8212; the timed diagnostic</a> &#183; <a href="/enroll/">Enroll &#8212; $249 single &#183; $549 bundle &#183; $999 lifetime</a></p>
    </div>
    <nav class="il-fc-nav" aria-label="Footer">
      <a href="/about/">About</a>
      <a href="/founders/">Founders</a>
      <a href="/privacy/">Privacy</a>
      <a href="/university/">Courses</a>
      <a href="/prep/">Prep</a>
    </nav>
    <nav class="il-fc-nav" aria-label="Footer secondary">
      <a href="/noah/">Noah</a>
      <a href="/enroll/">Enroll</a>
      <a href="/interview-questions/">Interview Questions</a>
    </nav>
    <nav class="il-fc-nav" aria-label="Social">
      <a href="https://github.com/EnmanuelMejia" target="_blank" rel="noopener" aria-label="Interstitium Labs on GitHub">GitHub</a>
      <a href="https://enmanueldmejia.com/" target="_blank" rel="noopener" aria-label="Enmanuel D. Mejia — founder portfolio">Portfolio</a>
    </nav>
  </div>
  <button class="il-fc-lang" aria-label="Language">🌐 EN</button>
</footer>"""

SCRIPTS = """<script src="https://interstitiumlabs.dev/assets/il-compat.js" defer></script>
<script src="https://interstitiumlabs.dev/assets/il-pwa.js?v=pwa1" defer></script>
<script src="/analytics/config.js" defer></script>
<script src="https://interstitiumlabs.dev/assets/il-analytics.js" defer></script>
<script src="https://interstitiumlabs.dev/assets/il-tags.js" defer></script>
<script src="https://interstitiumlabs.dev/assets/il-motion.js" defer></script>
<script src="https://interstitiumlabs.dev/assets/il-i18n.js" defer></script>
<script src="https://interstitiumlabs.dev/assets/il-game.js" defer></script>
<script src="https://interstitiumlabs.dev/assets/noah-full.js" defer></script>
<script src="https://interstitiumlabs.dev/assets/il-search.js" defer></script>
<script src="https://interstitiumlabs.dev/assets/il-lead-footer.js" defer></script>"""


def esc(s):
    return html.escape(s, quote=True)


def cta_url(slug):
    return ("/start/?utm_source=pseo&utm_medium=organic"
            f"&utm_campaign=interview-questions&utm_content={slug}")


def cta_block(role, position):
    url = esc(cta_url(role["slug"]))
    heading = ("Halfway through the list? Measure where you actually stand."
               if position == "mid" else
               "You have read the questions. Now find out how you score.")
    return f"""<aside class="iq-cta" aria-label="Free diagnostic">
  <p style="font-family:'JetBrains Mono',monospace;font-size:.62rem;text-transform:uppercase;letter-spacing:.22em;color:#c9a227">Free · 3 minutes · No account</p>
  <h2 style="margin-top:.5rem;font-size:1.45rem;line-height:1.25">{heading}</h2>
  <p style="margin-top:.6rem;font-size:.9rem;line-height:1.65;color:#c7d2e4">Take the 3-minute skill check built for this track. Noah AI scores it, Genesis AI maps every gap behind the score — and your full {esc(role['title'])} prep pack, model-answer outlines, and gap map are sent to your email. 685 programs · 37 academies · 722 total sit behind the diagnostic; the map shows exactly where to start.</p>
  <p style="margin-top:1rem"><a href="{url}" style="display:inline-flex;height:44px;align-items:center;padding:0 22px;border-radius:8px;background:#f2ede1;color:#0a0f1d;font-size:.72rem;font-weight:600;text-transform:uppercase;letter-spacing:.14em;text-decoration:none">Take the free skill check &rarr;</a></p>
  <p style="margin-top:.6rem;font-size:.75rem;color:#8b9bb4">Free questions above stay free. The full pack is delivered through the diagnostic — no account, no card.</p>
</aside>"""


def course_block(role):
    c = role["course"]
    return f"""<aside class="iq-course" aria-label="Matching program">
  <p style="font-family:'JetBrains Mono',monospace;font-size:.62rem;text-transform:uppercase;letter-spacing:.22em;color:#5eead4">The full program · ${c['price']}</p>
  <h2 style="margin-top:.5rem;font-size:1.45rem;line-height:1.25">{esc(c['name'])} — ${c['price']}</h2>
  <p style="margin-top:.6rem;font-size:.9rem;line-height:1.65;color:#c7d2e4">Reading questions is the first 10%. The {esc(c['name'])} is the structured program behind this page: the full question bank with model answers, hands-on labs and drills in this role's exact domain, and scored mock panels that grade you the way a hiring panel does. One course is ${c['price']} — or take a whole track as a $549 bundle, or everything for $999 lifetime.</p>
  <p style="margin-top:1rem;display:flex;flex-wrap:wrap;gap:.6rem">
    <a href="{esc(c['url'])}" style="display:inline-flex;height:44px;align-items:center;padding:0 22px;border-radius:8px;background:#c9a227;color:#111;font-size:.72rem;font-weight:600;text-transform:uppercase;letter-spacing:.14em;text-decoration:none">Open the program &rarr;</a>
    <a href="/enroll/" style="display:inline-flex;height:44px;align-items:center;padding:0 22px;border-radius:8px;border:1px solid rgba(94,234,212,.45);color:#5eead4;font-size:.72rem;font-weight:600;text-transform:uppercase;letter-spacing:.14em;text-decoration:none">Enroll — checkout</a>
  </p>
</aside>"""


def question_block(idx, item):
    return f"""<article class="iq-q" id="q{idx}">
  <p style="font-family:'JetBrains Mono',monospace;font-size:.62rem;text-transform:uppercase;letter-spacing:.22em;color:#c9a227">Question {idx} of 10</p>
  <h3 style="margin-top:.4rem">{esc(item['q'])}</h3>
  <p class="iq-why"><strong style="color:#e8c95a">What the hiring manager is testing:</strong> {esc(item['testing'])}</p>
</article>"""


def page_shell(title, description, canonical, body, jsonld=None):
    ld = ""
    if jsonld is not None:
        ld = ('<script type="application/ld+json">'
              + json.dumps(jsonld, ensure_ascii=False) + "</script>\n")
    return f"""<!DOCTYPE html>
<html lang="en" class="antialiased">
<head>
{HEAD_ASSETS}
<title>{esc(title)}</title>
<meta name="description" content="{esc(description)}"/>
<link rel="canonical" href="{esc(canonical)}"/>
<meta property="og:title" content="{esc(title)}"/>
<meta property="og:description" content="{esc(description)}"/>
<meta property="og:url" content="{esc(canonical)}"/>
<meta name="twitter:title" content="{esc(title)}"/>
<meta name="twitter:description" content="{esc(description)}"/>
{ld}</head>
<body class="min-h-dvh bg-void text-paper">
<a class="il-skip" href="#main">Skip to content</a>
<div class="flex min-h-dvh flex-col bg-void text-paper">
{NAV}
{body}
{FOOTER}
</div>
{SCRIPTS}
</body>
</html>
"""


def render_role(role, roles):
    slug = role["slug"]
    title = role["title"]
    qs = role["questions"]
    assert len(qs) == 10, f"{slug}: expected 10 questions, got {len(qs)}"
    first = "\n".join(question_block(i + 1, q) for i, q in enumerate(qs[:5]))
    second = "\n".join(question_block(i + 6, q) for i, q in enumerate(qs[5:]))
    bullets = "\n".join(f"<li>{esc(b)}</li>" for b in role["prep"])
    others = [r for r in roles if r["slug"] != slug][:4]
    related = "\n".join(
        f'<li><a href="/interview-questions/{r["slug"]}/">{esc(r["title"])} interview questions</a></li>'
        for r in others)
    faq = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {"@type": "Question", "name": q["q"],
             "acceptedAnswer": {"@type": "Answer",
                                "text": "What the hiring manager is testing: " + q["testing"]}}
            for q in qs],
    }
    crumbs = (f'<nav class="il-breadcrumbs" aria-label="Breadcrumb"><ol>'
              f'<li><a href="/">Home</a></li>'
              f'<li><a href="/interview-questions/">Interview Questions</a></li>'
              f'<li aria-current="page">{esc(title)}</li></ol></nav>')
    body = f"""{crumbs}
<main id="main" class="il-fluid-type flex-1" data-il-auto-reveal>
<section class="relative isolate overflow-hidden border-b border-paper/10">
  <div class="il-hero-field" data-il-starfield aria-hidden="true"></div>
  <div class="relative z-[2] mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
    <p style="font-family:'JetBrains Mono',monospace;font-size:.62rem;text-transform:uppercase;letter-spacing:.28em;color:#5eead4">Interview Questions · Free prep</p>
    <h1 class="mt-4 max-w-3xl font-display text-4xl font-medium tracking-[-0.03em] sm:text-5xl">{esc(title)} Interview Questions</h1>
    <p class="mt-5 max-w-2xl text-base leading-relaxed text-muted">{esc(role['intro'])}</p>
    <p class="mt-4 max-w-2xl text-sm leading-relaxed text-muted">All 10 questions below are free, each with what the hiring manager is actually testing. The full prep pack — model-answer outlines, scored mock panels, and drills for this role — is delivered free through the 3-minute diagnostic.</p>
  </div>
</section>
<section class="mx-auto max-w-3xl px-5 py-10 sm:px-8">
  <h2 class="font-display text-2xl tracking-[-0.02em]">How to prepare for this panel</h2>
  <ul class="mt-4 space-y-2 text-sm leading-relaxed text-muted" style="list-style:disc;padding-left:1.25rem">
{bullets}
  </ul>
</section>
<section class="mx-auto max-w-3xl px-5 pb-4 sm:px-8">
  <div class="space-y-5">
{first}
  </div>
  <div class="mt-8">{cta_block(role, 'mid')}</div>
  <div class="mt-8 space-y-5">
{second}
  </div>
  <div class="mt-8">{course_block(role)}</div>
  <div class="mt-8">{cta_block(role, 'end')}</div>
  <nav class="mt-10" aria-label="More interview questions">
    <h2 class="font-display text-xl tracking-[-0.02em]">More interview question sets</h2>
    <ul class="mt-3 space-y-2 text-sm" style="list-style:disc;padding-left:1.25rem">
{related}
      <li><a href="/interview-questions/">All interview question sets</a></li>
    </ul>
  </nav>
  <p class="mt-8 text-xs leading-relaxed text-muted">Questions compiled from Interstitium Labs' interview-prep curriculum and real hiring-panel preparation records for this role. Interstitium Labs runs 685 programs · 37 academies · 722 total.</p>
</section>
</main>"""
    return page_shell(
        f"{title} Interview Questions — 10 Real Panel Questions | Interstitium Labs",
        f"10 real {title} interview questions with what the hiring manager is testing on each — free. Plus the matching ${role['course']['price']} prep program and a free 3-minute skill check.",
        f"{SITE}/interview-questions/{slug}/",
        body, faq)


def render_index(roles, meta):
    cards = "\n".join(
        f"""<a class="iq-card" href="/interview-questions/{r['slug']}/">
  <p style="font-family:'JetBrains Mono',monospace;font-size:.6rem;text-transform:uppercase;letter-spacing:.22em;color:#c9a227">10 questions · Free</p>
  <h2 style="margin-top:.45rem;font-size:1.15rem;line-height:1.35">{esc(r['title'])} Interview Questions</h2>
  <p style="margin-top:.5rem;font-size:.86rem;line-height:1.6;color:#c7d2e4">{esc(r['short'])}</p>
  <p style="margin-top:.6rem;font-size:.8rem;color:#5eead4">Matching program: {esc(r['course']['name'])} — ${r['course']['price']} &rarr;</p>
</a>""" for r in roles)
    hub_cta = cta_block({"slug": "index", "title": "interview"}, "end")
    crumbs = ('<nav class="il-breadcrumbs" aria-label="Breadcrumb"><ol>'
              '<li><a href="/">Home</a></li>'
              '<li aria-current="page">Interview Questions</li></ol></nav>')
    body = f"""{crumbs}
<main id="main" class="il-fluid-type flex-1" data-il-auto-reveal>
<section class="relative isolate overflow-hidden border-b border-paper/10">
  <div class="il-hero-field" data-il-starfield aria-hidden="true"></div>
  <div class="relative z-[2] mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
    <p style="font-family:'JetBrains Mono',monospace;font-size:.62rem;text-transform:uppercase;letter-spacing:.28em;color:#5eead4">Interview Questions · Free prep</p>
    <h1 class="mt-4 max-w-3xl font-display text-4xl font-medium tracking-[-0.03em] sm:text-5xl">Interview questions, by job title.</h1>
    <p class="mt-5 max-w-2xl text-base leading-relaxed text-muted">Ten real panel questions for every role below — free, each with what the hiring manager is actually testing. Every set is compiled from real interview-preparation records, not generated filler. Pick your role, read the questions, then take the free 3-minute skill check to get the full prep pack for your title.</p>
    <p class="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{len(roles)} roles live · 685 programs · 37 academies · 722 total behind them · more roles added in tranches.</p>
  </div>
</section>
<section class="mx-auto max-w-6xl px-5 py-12 sm:px-8">
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
{cards}
  </div>
  <div class="mt-10 max-w-3xl">{hub_cta}</div>
</section>
</main>"""
    itemlist = {
        "@context": "https://schema.org",
        "@type": "ItemList",
        "itemListElement": [
            {"@type": "ListItem", "position": i + 1,
             "url": f"{SITE}/interview-questions/{r['slug']}/",
             "name": f"{r['title']} Interview Questions"}
            for i, r in enumerate(roles)],
    }
    return page_shell(
        "Interview Questions by Job Title — Free Real Panel Questions | Interstitium Labs",
        "Free interview questions by job title: 10 real panel questions per role, each with what the hiring manager is testing, plus the matching prep program.",
        f"{SITE}/interview-questions/",
        body, itemlist)


def update_sitemap(roles, lastmod):
    text = SITEMAP.read_text(encoding="utf-8")
    pattern = re.compile(
        r"  <url>\s*<loc>https://interstitiumlabs\.dev/interview-questions/[^<]*</loc>.*?</url>\n",
        re.S)
    text, n_removed = pattern.subn("", text)
    entries = [("https://interstitiumlabs.dev/interview-questions/", "weekly", "0.8")]
    entries += [(f"https://interstitiumlabs.dev/interview-questions/{r['slug']}/",
                 "monthly", "0.7") for r in roles]
    block = "".join(
        f"  <url>\n    <loc>{loc}</loc>\n    <lastmod>{lastmod}</lastmod>\n"
        f"    <changefreq>{freq}</changefreq>\n    <priority>{pri}</priority>\n  </url>\n"
        for loc, freq, pri in entries)
    assert text.rstrip().endswith("</urlset>"), "sitemap does not end with </urlset>"
    text = text.rstrip()
    text = text[: -len("</urlset>")] + block + "</urlset>\n"
    SITEMAP.write_text(text, encoding="utf-8")
    return n_removed, len(entries)


def main():
    data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    roles = data["roles"]
    lastmod = data["meta"].get("lastmod", "2026-11-08")
    slugs = [r["slug"] for r in roles]
    assert len(slugs) == len(set(slugs)), "duplicate slugs in data file"
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    written = []
    for role in roles:
        d = OUT_DIR / role["slug"]
        d.mkdir(parents=True, exist_ok=True)
        p = d / "index.html"
        p.write_text(render_role(role, roles), encoding="utf-8")
        written.append(str(p.relative_to(DOCS)))
    idx = OUT_DIR / "index.html"
    idx.write_text(render_index(roles, data["meta"]), encoding="utf-8")
    written.append(str(idx.relative_to(DOCS)))
    removed, added = update_sitemap(roles, lastmod)
    print(f"roles: {len(roles)}")
    for w in written:
        print(f"wrote {w}")
    print(f"sitemap: removed {removed} prior interview-questions entries, "
          f"inserted {added} (1 hub + {len(roles)} roles)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
