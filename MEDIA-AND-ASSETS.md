# Media and assets — what is not in this repository, and why

The live site serves **15,015 media files (~26.9 GB)**. None of them are
in this repository. They are listed, one per line with byte sizes, in
[`media-manifest.csv`](media-manifest.csv) (`repo_path` is where the
file would live in this tree; the same path is served today under
https://interstitiumlabs.dev).

## Why media is excluded

The catalog's media was produced over time with a changing toolchain —
renderers, 3D engines and asset libraries (including Unreal Engine /
MetaHuman / Quixel-class tooling), AI generation services, and stock
sources. Some of those licenses **do not permit redistribution**, and
for much of the media the exact provenance of every embedded asset can
no longer be proven either way.

The rule applied is simple: **when provenance is in doubt, the asset
stays out.** Publishing this repository under MIT / CC BY must never
accidentally re-license someone else's work. The code and the written
educational content — the parts that are unambiguously ours — are all
here.

Classes excluded (counts from the manifest):

| Class | Examples | Reason |
| --- | --- | --- |
| Video (`.mp4`) | lesson and cinema renders | rendered output may embed licensed 3D/stock assets |
| Audio (`.mp3`) | narration and lesson audio | generated under provider terms; provenance mixed |
| Images (`.png`, `.jpg`, `.webp`, `.gif`, `.ico`) | heroes, portraits, cards, icons | mixed first-party, generated, and stock provenance |
| 3D models (`.glb`, `.blend`) | immersive scenes, avatars | MetaHuman/Epic-derived material may be embedded |
| Documents (`.pdf`) | generated PDFs | same content is included in text form (JSON/Markdown) |
| Private artwork (`*sigil*`) | a small set of named files | private family artwork — never published anywhere, by the founder's standing instruction |

## What IS included

- All code (HTML/CSS/JS, the Worker, the player shell, the builders).
- All written educational content: every bootcamp `content.json`,
  every university course file, narration scripts (`.md`), and
  subtitles (`.vtt` / `.srt`).
- Vector markup (`.svg`) that is pure text markup produced by the
  site's own tooling. SVGs embedding raster payloads were excluded
  with the images.
- Vendored open-source libraries, with their own licenses in place
  (see `LICENSING.md`).

If you are a rights holder and believe a file on the live site or in
this manifest infringes your rights, open an issue and it will be
addressed immediately.
