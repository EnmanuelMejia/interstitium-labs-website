# Licensing — what covers what

This repository is published by Interstitium Labs for the benefit of the
world. Two licenses apply, plus a short list of things that are **not**
in this repository at all.

## Code — MIT

All source code in this repository is licensed under the **MIT License**
(see [`LICENSE`](LICENSE)):

- the website front end (`site/` — HTML, CSS, JavaScript),
- the Cloudflare Worker source (`site/_worker.js`),
- the bootcamp/course player shell (`bootcamps/`),
- the content build and validation tooling (`tools/`).

## Educational content — CC BY 4.0

All educational content is licensed under the **Creative Commons
Attribution 4.0 International** license (see
[`LICENSE-CONTENT`](LICENSE-CONTENT)):

- the 685 certification bootcamps (lessons, scenarios, labs, quizzes —
  the `content.json` files under `bootcamps/bootcamps/`),
- the 37 university courses (`site/university/`),
- narration scripts, subtitles (`.vtt` / `.srt`), and study materials.

Attribution: "Interstitium Labs — interstitiumlabs.dev" with a link back
to https://interstitiumlabs.dev is sufficient.

## Third-party components

A small number of vendored third-party libraries ship inside the site
source. They are **not** covered by the MIT grant above; each retains
its own license, included in place:

- `site/assets/vendor/openui/` — © Thesys Inc, MIT (see its `LICENSE`
  and `VENDOR-MANIFEST.json`).
- `site/enroll/vendor/qrcode.js` — © Kazuhiko Arase, MIT (see the
  license header in the file).

## What is NOT in this repository

Published on the live site but withheld here, deliberately:

- **Media binaries** (video `.mp4`, audio `.mp3`, images, 3D models).
  Several thousand media files are served from
  https://interstitiumlabs.dev but are not redistributed in this
  repository: some were produced with third-party tools, libraries, or
  services whose terms may restrict redistribution, and rather than
  guess, we exclude the whole media class. See
  [`MEDIA-AND-ASSETS.md`](MEDIA-AND-ASSETS.md) for the full manifest.
- **Private brand artwork.** A small set of private family artwork is
  never published anywhere, by the founder's standing instruction.
  Code references to those asset paths remain; the assets do not.
- **Secrets and deployment credentials.** None. The worker reads its
  configuration from environment bindings at deploy time; no keys,
  tokens, account identifiers, or user data exist in this tree.
- **User data.** Accounts, progress, entitlements, feedback, and
  telemetry live only in production systems and are never exported.

If you believe something in this repository is yours and should not be
here, open an issue — it will be removed promptly.
