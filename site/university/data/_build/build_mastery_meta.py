#!/usr/bin/env python3
"""Build public mastery-metadata derivatives for university courses.

WHY (2026-11-03, owner order — "Mastery data unavailable is unacceptable"):
academy.html's Mastery section fetched data/courses/<slug>.json, which the
worker paywall answers 402 to every non-entitled visitor, so the section
rendered "Mastery data unavailable." on all 32 courses. The full course JSON
(lessons, labs, scenarios — ~2.4 MB) must stay gated. This generator emits a
metadata-only derivative per the estate's syllabus/metadata split doctrine:

  data/courses-meta/<slug>.json = { courseId, code, title,
    modules: [{ id, code, title, quiz: [{ q, choices, answerHash }] }],
    certifications, certGates }

It carries NO lesson/lab/scenario content. Quiz answers are stored as
FNV-1a-32 hashes of String(answer) (never the raw key); js/il-mastery.js
grades same-device stored answers against the hash (answerIndex()).
Re-run after any course content change; output is deterministic.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
COURSES_DIR = os.path.normpath(os.path.join(HERE, "..", "courses"))
OUT_DIR = os.path.normpath(os.path.join(HERE, "..", "courses-meta"))


def fnv1a(s: str) -> str:
    h = 0x811C9DC5
    for b in s.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return "%08x" % h


def js_string(v) -> str:
    """Mirror JS String(v) for the JSON scalar types answers use."""
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v)


def main() -> int:
    os.makedirs(OUT_DIR, exist_ok=True)
    files = sorted(f for f in os.listdir(COURSES_DIR)
                   if f.startswith("il-") and f.endswith(".json"))
    problems = []
    total_modules = 0
    total_quiz = 0
    for fname in files:
        slug = fname[:-5]
        with open(os.path.join(COURSES_DIR, fname), encoding="utf-8") as fh:
            d = json.load(fh)
        modules = []
        for m in d.get("modules") or []:
            quiz = []
            for q in m.get("quiz") or []:
                if not isinstance(q, dict) or "answer" not in q:
                    problems.append("%s module %s: quiz item missing answer"
                                    % (slug, m.get("id")))
                    continue
                if not isinstance(q["answer"], int) or isinstance(q["answer"], bool):
                    # Estate convention is index-form answers (course-shell.js
                    # and il-mastery.js grade ci === q.answer). Text-form
                    # answers (il-31/il-32, fixed 2026-11-03) can never grade;
                    # surface them here instead of shipping an ungradable hash.
                    problems.append("%s module %s: quiz answer is %s, not an "
                                    "index — normalize the source data"
                                    % (slug, m.get("id"), type(q["answer"]).__name__))
                    continue
                quiz.append({
                    "q": q.get("q", ""),
                    "choices": q.get("choices", []),
                    "answerHash": fnv1a(js_string(q["answer"])),
                })
            modules.append({
                "id": m.get("id"),
                "code": m.get("code", ""),
                "title": m.get("title") or m.get("id"),
                "quiz": quiz,
            })
            total_quiz += len(quiz)
        total_modules += len(modules)
        meta = {
            "courseId": d.get("courseId") or slug,
            "code": d.get("code", ""),
            "title": d.get("title", ""),
            "hours": d.get("hours"),
            "modules": modules,
            "certifications": d.get("certifications") or [],
            "certGates": d.get("certGates") or [],
        }
        out = os.path.join(OUT_DIR, fname)
        with open(out, "w", encoding="utf-8") as fh:
            json.dump(meta, fh, ensure_ascii=False, separators=(",", ":"))
        print("wrote %s (%d modules, %d quiz, %d bytes)"
              % (out, len(modules), sum(len(m["quiz"]) for m in modules),
                 os.path.getsize(out)))
    print("TOTAL: %d courses, %d modules, %d quiz items"
          % (len(files), total_modules, total_quiz))
    if problems:
        print("PROBLEMS (%d):" % len(problems))
        for p in problems:
            print("  " + p)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
