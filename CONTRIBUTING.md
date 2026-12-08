# Contributing

Thank you for helping make free, world-class certification education
better. Contributions of every size are welcome.

## Ways to contribute

- **Fix or improve course content** — the bootcamps live in
  `bootcamps/bootcamps/<slug>/content.json` and the university courses
  in `site/university/data/courses/`. Content contributions are
  licensed CC BY 4.0 (see `LICENSING.md`).
- **Fix bugs in the site or the player** — code contributions are
  licensed MIT.
- **Report problems without a fix** — open an issue, or use the
  feedback channel on the live site itself:
  https://interstitiumlabs.dev (the "feedback" link in the footer).
  Learner-reported bugs from the live site feed the same queue as
  GitHub issues.

## Ground rules

1. **Accuracy first.** Exam-prep content must match the current vendor
   blueprint for the certification it targets. Cite the blueprint or
   official documentation in your pull request.
2. **Validate before you push.** Run
   `python3 tools/cert-bootcamps/validate_content_schema.py` against
   any bootcamp content you touch; the schema must pass with zero
   violations.
3. **Additive by default.** The builders only add content; do not
   rewrite or delete existing lessons in a content PR unless the PR is
   specifically a correction, and say so in the description.
4. **No secrets, ever.** Never commit keys, tokens, `.env` files, or
   personal data. Pull requests containing them will be closed and the
   history treated as compromised.
5. **Media.** Do not add binary media (video, audio, images, 3D
   models) — the repository is text-first by design; media is served
   from the live site (see `MEDIA-AND-ASSETS.md`).

## Pull request flow

1. Fork, branch, make the change.
2. Run the validator for any content you touched.
3. Describe what changed and why; for content, name the certification
   and blueprint version you aligned to.
4. A maintainer reviews for accuracy, schema compliance, and licensing
   fit, then merges.

By contributing you agree your code contribution is MIT-licensed and
your content contribution is CC BY 4.0-licensed, as described in
`LICENSING.md`.
