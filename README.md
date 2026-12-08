# Interstitium Labs — free and open

**685 certification bootcamps · 37 university courses · 722 programs —
free for everyone, and now open source, for the benefit of the world.**

This repository is the complete source of
[interstitiumlabs.dev](https://interstitiumlabs.dev): the website, the
Cloudflare Worker that powers it, the AI tutors (Noah and Genesis),
and the full educational catalog — every bootcamp and course, with its
lessons, scenarios, hands-on labs, and assessments.

- **Code** is MIT-licensed ([`LICENSE`](LICENSE)).
- **Educational content** is CC BY 4.0-licensed
  ([`LICENSE-CONTENT`](LICENSE-CONTENT)).
- See [`LICENSING.md`](LICENSING.md) for exactly what covers what, and
  what is deliberately not in this repository.

## What's inside

| Path | What it is |
| --- | --- |
| `site/` | The flagship website: pages, styles, front-end apps (learning app, cinema, factory), and the Worker source (`site/_worker.js`) that serves it all. |
| `site/university/` | The 37 university courses — data, syllabi, and course pages. |
| `site/learn-app/` | The learning app (dashboard, progress, continue-learning). |
| `site/assets/` | The twin front-end stack (Noah/Genesis widgets, voice and call UI), shared chrome, and site libraries. |
| `bootcamps/` | The cert-bootcamp tree: the player shell plus all 685 bootcamps, each a directory with its `content.json`. |
| `tools/` | The content builders and validators that produce the catalog (`cbt_builder.py`, `validate_content_schema.py`, and friends). |
| `MEDIA-AND-ASSETS.md` | The manifest of media files served on the live site but not redistributed here, and why. |

## Architecture

- **Hosting:** Cloudflare Workers + static assets. One worker
  (`site/_worker.js`) routes the apex and subdomains, serves the
  static tree, and brokers every API.
- **AI tutors:** Noah and Genesis are in-page agents backed by the
  worker's `/api/ai/*` routes, running on Workers AI. The twins speak
  (streamed text-to-speech), listen (streamed transcription), and
  tutor across every course and bootcamp.
- **Content model:** content is data, not pages. Each bootcamp is a
  `content.json` of lessons, scenarios, labs, and assessments rendered
  by one shared shell; each university course is a JSON course file
  rendered by the university app. Counts and catalog pages are
  generated from that data.
- **Free access:** the catalog is free end to end. The worker's
  entitlement and checkout code remains in place (it is part of the
  source) but the catalog is served openly.

## Run it locally

The site is static files plus one worker — no build step for the
front end:

```bash
# any static server works for the pages, e.g.
npx serve site
# or
python3 -m http.server --directory site 8080
```

API routes, auth, and the AI tutors need the worker. With
[Wrangler](https://developers.cloudflare.com/workers/wrangler/):

```bash
cd site
npx wrangler dev _worker.js
```

You will need your own Cloudflare account and your own bindings
(Workers AI, KV, and any API keys your deployment uses) — the worker
reads them from its environment; **no credentials ship in this
repository**.

## Deployment (in shape)

Production deploys publish the `site/` tree as worker assets together
with a bundle built from `_worker.js`, behind a route configuration
that maps the apex and subdomains to the worker. The bootcamp tree
deploys the same way as its own worker. Deploy configuration files
themselves are not published (they contain account identifiers); the
shape above is everything a fresh deployment needs to reproduce it.

## Validate content

```bash
python3 tools/cert-bootcamps/validate_content_schema.py
```

Every bootcamp `content.json` must pass the schema with zero
violations.

## Contributing

Issues and pull requests are welcome — see
[`CONTRIBUTING.md`](CONTRIBUTING.md). You can also send bugs and
improvement requests through the feedback channel on the live site.

## License

Code: MIT. Content: CC BY 4.0. Details: [`LICENSING.md`](LICENSING.md).
