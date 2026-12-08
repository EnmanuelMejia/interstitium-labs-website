#!/usr/bin/env python3
"""RQ-18 / EA-04 builder validation gate — engine-read schema for CBT content.json.

WHY THIS EXISTS (T3): the shared `_shell` engine reads ONE schema, builders
have emitted another, and the drift shipped estate-wide (see
~/workspace/recursive-loop/REWORK-QUEUE.md RQ-18). The engine's coercion
layers (shell-core.js ingest, learn.js resources/lecture fallbacks) are
tolerance layers — logged defects, not fixes. This gate is the builder-side
fix: a build whose content.json violates the engine-read schema FAILS.

ENGINE-READ SCHEMA (the exact paths the engine reads):
  1. objectives — `domains[].scenarios[].objectives`
     shell-core.js `ingest()`: native shape is an ARRAY of strings
     (it semicolon-splits a string only as a coercion).
     GATE: every scenario's `objectives` must be a non-empty list
     (the `empty` kind landed 2026-10-21 wave-8; spec:
     estate-completion build-objectives24.md S5 — shell-core.js
     renderBench renders an empty list as an empty objectives block).
  2. cheatsheet — `resources.cheatsheet`
     learn.js `resourcesHTML()`: native shape is a DICT with a non-empty
     `sections` list (a flat list is normalised only as a coercion; each
     section is read as {heading, items[]}).
     GATE: `resources` must be a dict and `resources.cheatsheet` must be a
     dict with a non-empty `sections` list whose entries are dicts with an
     `items` list.
  3. lectures — `sections[].lectures`
     learn.js `resolveSectionLectures()`: reads `section.lectures` (id list);
     when empty it falls back to `section.drill_domain_ids`.
     GATE: lectures are POPULATED-OR-EXPLICIT — every section must carry
     either a non-empty `lectures` list or a non-empty `drill_domain_ids`
     list (the explicit fallback reference). A file with no `sections` at
     all passes only when it carries a non-empty top-level `lessons` list
     (the learn.js `sections()` fallback source); otherwise it fails.
  4. resolvability — `sections[].lectures` ids + `sections[].drill_domain_ids`
     (K-C7, landed 2026-10-21 wave-5; spec: estate-completion
     build-resolvability-fix.md §6, §§4a–4c only). §4a: every lecture id
     resolves (c- against this deck's lessons, f-/m- against the
     foundations/math registries indexed by entry id). §4b: every section
     resolves to at least one lecture (lectures, else lesson-backed
     drill_domain_ids). §4c: every drill_domain_id is a domain of THIS
     deck. SS4d (items->domains) landed 2026-10-21 wave-6 after the
     domain_id tie-break cleared the last 3 residuals (see SS4d below);
     SS5 (checks->profile) belongs to a Node harness, not this validator.
  4d. items->domains — `consoleSims[].domain_id` (K-C7, landed
     2026-10-21 wave-6; spec: estate-completion
     build-resolvability-fix.md S6). Every consoleSim's domain_id must
     be a domains[].id of the same deck (engine consumers resolve by
     strict equality); aggregated per deck in the S1 style.
  4e. sections->labs — `sections[].lab_ids` (K-C7 fourth instance,
     landed 2026-10-21 wave-6; spec: estate-completion
     build-labids-fix.md S6). Every lab_id must resolve to a lab id in
     the SAME deck (learn.js sectionStats counts it in the section's
     Labs denominator). One-directional only: curated lists, empty
     lists, unreferenced labs and positional assignment are all legal.
  5. lesson-field shape — `lessons[].pitfalls` / `lessons[].concepts`
     (K-C2, landed 2026-10-21 wave-6; spec: estate-completion
     build-pitfalls-fix.md S5: SS5a + SS5b hard; SS5c example is
     warn-only by spec and is NOT landed here). SS5a: pitfalls must be
     a list of strings, length >= 1 (learn.js lessonToSlides/narrate
     reads it as a list — a string throws). SS5b: concepts must be a
     list of strings (same function's extractNodes/bullets path).

USAGE:
  python3 validate_content_schema.py <content.json|dir|glob> [...]
  Exit 0 = every file conforms. Exit 1 = at least one file drifted
  (each violation is printed). Exit 2 = usage / unreadable input.

INTEGRATION: generator/build.py `validate_content()` calls
`schema_gate_errors()` and treats every gate violation as a hard build
error (the file's content.json is excluded and the build exits 2, per
build.py's existing contract). The cbt-individual root has no single
builder program (595 courses emitted by many scripts), so this script is
the gate for that root: run it over any emitted tree before distribution.
"""
import glob
import json
import os
import re
import sys


def _index_by_id(collection):
    """Index a registry collection by entry ``id``; accepts a list of
    id-carrying entries or a map (mirror of learn.js registryById)."""
    out = {}
    if isinstance(collection, list):
        for entry in collection:
            if isinstance(entry, dict) and entry.get("id"):
                out[entry["id"]] = entry
    elif isinstance(collection, dict):
        for key, entry in collection.items():
            if isinstance(entry, dict):
                out[entry.get("id") or key] = entry
    return out


def load_registries(base_dir):
    """Load the foundations/math registries for the §4 resolvability checks.

    Returns {"foundations": {track_id: track}, "math": {module_id: module}}
    or None when no registry file is found near ``base_dir``.
    """
    foundations = None
    for cand in (os.path.join(base_dir, "site/bootcamps/_shell/foundations.json"),
                 os.path.join(base_dir, "generator/foundation-tracks.json")):
        if os.path.exists(cand):
            with open(cand, encoding="utf-8") as f:
                foundations = _index_by_id(json.load(f).get("tracks"))
            break
    math = None
    for cand in (os.path.join(base_dir, "site/bootcamps/_shell/math.json"),
                 os.path.join(base_dir, "engine/math.json")):
        if os.path.exists(cand):
            with open(cand, encoding="utf-8") as f:
                math = _index_by_id(json.load(f).get("modules"))
            break
    if foundations is None and math is None:
        return None
    return {"foundations": foundations or {}, "math": math or {}}


def schema_gate_errors(slug, data, registries=None):
    """Return a list of engine-schema violations for one parsed content dict."""
    errors = []
    if not isinstance(data, dict):
        return ["%s: content is not a JSON object" % slug]

    # 1. objectives at domains[].scenarios[].objectives (non-empty;
    #    `empty` kind landed 2026-10-21 wave-8, spec build-objectives24.md S5;
    #    scoped to this path ONLY — terminalMissions objectives are a
    #    separate pool and simulations legitimately lack the key)
    domains = data.get("domains")
    if isinstance(domains, list):
        bad = {"string": 0, "missing": 0, "other": 0, "empty": 0}
        first_where = {}
        for d in domains:
            if not isinstance(d, dict):
                continue
            for s in d.get("scenarios") or []:
                if not isinstance(s, dict):
                    continue
                where = "domain '%s' scenario '%s'" % (d.get("id"), s.get("id"))
                if "objectives" not in s:
                    bad["missing"] += 1
                    first_where.setdefault("missing", where)
                elif isinstance(s["objectives"], list):
                    if not s["objectives"]:
                        bad["empty"] += 1
                        first_where.setdefault("empty", where)
                elif isinstance(s["objectives"], str):
                    bad["string"] += 1
                    first_where.setdefault("string", where)
                else:
                    bad["other"] += 1
                    first_where.setdefault("other", where)
        for kind, n in bad.items():
            if n:
                if kind == "empty":
                    errors.append(
                        "%s: objectives must be a NON-EMPTY ARRAY at "
                        "domains[].scenarios[].objectives (engine shell-core.js "
                        "renderBench renders item.objectives as the scenario "
                        "objectives list \u2014 an empty list renders an empty "
                        "objectives block); %d scenario(s) carry empty shape, "
                        "first: %s" % (slug, n, first_where[kind]))
                else:
                    errors.append(
                        "%s: objectives must be an ARRAY at domains[].scenarios[].objectives "
                        "(engine shell-core.js ingest); %d scenario(s) carry %s shape, first: %s"
                        % (slug, n, kind, first_where[kind]))

    # 2. cheatsheet at resources.cheatsheet
    res = data.get("resources")
    cs = res.get("cheatsheet") if isinstance(res, dict) else None
    if cs is None:
        errors.append(
            "%s: resources.cheatsheet is MISSING (engine learn.js resourcesHTML "
            "reads resources.cheatsheet.sections); resources shape: %s"
            % (slug, type(res).__name__))
    elif isinstance(cs, list):
        errors.append(
            "%s: resources.cheatsheet must be a {sections[]} DICT, got a flat list "
            "(engine learn.js resourcesHTML)" % slug)
    elif isinstance(cs, dict):
        secs = cs.get("sections")
        if not isinstance(secs, list) or not secs:
            errors.append(
                "%s: resources.cheatsheet.sections must be a non-empty list" % slug)
        else:
            for i, sec in enumerate(secs):
                if not isinstance(sec, dict) or not isinstance(sec.get("items"), list):
                    errors.append(
                        "%s: resources.cheatsheet.sections[%d] must be an object "
                        "with an 'items' list" % (slug, i))
                    break
    else:
        errors.append(
            "%s: resources.cheatsheet must be a {sections[]} DICT, got %s"
            % (slug, type(cs).__name__))

    # 3. lectures at sections[].lectures — populated-or-explicit
    secs = data.get("sections")
    if isinstance(secs, list) and secs:
        for i, sec in enumerate(secs):
            if not isinstance(sec, dict):
                errors.append("%s: sections[%d] is not an object" % (slug, i))
                continue
            lectures = sec.get("lectures")
            ddi = sec.get("drill_domain_ids")
            if isinstance(lectures, list) and lectures:
                continue
            if isinstance(ddi, list) and ddi:
                continue  # explicit fallback reference (learn.js)
            errors.append(
                "%s: sections[%d] ('%s') has empty lectures and no "
                "drill_domain_ids — lectures must be populated-or-explicit "
                "(engine learn.js resolveSectionLectures)"
                % (slug, i, sec.get("id")))
    elif secs is None or (isinstance(secs, list) and not secs):
        lessons = data.get("lessons")
        if not (isinstance(lessons, list) and lessons):
            errors.append(
                "%s: no sections and no top-level lessons — learn.js sections() "
                "has nothing to render" % slug)
    else:
        errors.append("%s: sections must be a list" % slug)

    # 4. Reference resolvability (K-C7, landed wave-5 2026-10-21, spec in
    #    estate-completion-20261021/build-resolvability-fix.md §6: §§4a-4c).
    #    §4d (items->domains) is NOT landed here: two consoleSim domain_id
    #    residuals (md102-csim-2, plateng-console-4) remain by design, so a
    #    hard §4d would fail the post-fix tree; land it when they are ruled.
    if isinstance(secs, list):
        domain_ids = {d.get("id") for d in data.get("domains") or []
                      if isinstance(d, dict)}
        lesson_domains = {l.get("domain_id") for l in data.get("lessons") or []
                          if isinstance(l, dict)}
        lab_id_set = {l.get("id") for l in data.get("labs") or []
                      if isinstance(l, dict)}
        tracks = (registries or {}).get("foundations")
        modules = (registries or {}).get("math")

        def f_resolves(lid):
            m = re.match(r"^f-(.+)-(\d+)$", lid)
            if not m or tracks is None or m.group(1) not in tracks:
                return False
            lecs = tracks[m.group(1)].get("lectures") or []
            i = int(m.group(2))
            return i < len(lecs) and bool(lecs[i].get("slides"))

        def m_count(lid):
            if modules is None or lid[2:] not in modules:
                return 0
            return sum(1 for lec in modules[lid[2:]].get("lectures") or []
                       if lec.get("slides"))

        for i, sec in enumerate(secs):
            if not isinstance(sec, dict):
                continue
            sec_id = sec.get("id")
            lectures = sec.get("lectures") or []
            # §4a — lecture-id resolvability
            resolved = 0
            has_fm = False
            for lid in lectures:
                if not isinstance(lid, str):
                    errors.append(
                        "%s: sections[%d] ('%s') lecture id %r is not a string"
                        % (slug, i, sec_id, lid))
                    continue
                if lid.startswith("c-"):
                    if lid[2:] in lesson_domains:
                        resolved += 1
                    else:
                        errors.append(
                            "%s: sections[%d] ('%s') lecture id '%s' does not "
                            "resolve — no lesson with domain_id '%s' in this deck"
                            % (slug, i, sec_id, lid, lid[2:]))
                elif lid.startswith("f-"):
                    has_fm = True
                    if tracks is not None:
                        if f_resolves(lid):
                            resolved += 1
                        else:
                            errors.append(
                                "%s: sections[%d] ('%s') lecture id '%s' does "
                                "not resolve against the foundations registry"
                                % (slug, i, sec_id, lid))
                elif lid.startswith("m-"):
                    has_fm = True
                    if modules is not None:
                        n = m_count(lid)
                        if n:
                            resolved += n
                        else:
                            errors.append(
                                "%s: sections[%d] ('%s') lecture id '%s' does "
                                "not resolve against the math registry"
                                % (slug, i, sec_id, lid))
                else:
                    errors.append(
                        "%s: sections[%d] ('%s') lecture id '%s' has an "
                        "unknown prefix (expected c-/f-/m-)"
                        % (slug, i, sec_id, lid))
            # §4b — section renderability (skipped for f/m-carrying sections
            # when no registries were supplied: they cannot be judged here)
            if registries is not None or not has_fm:
                total = resolved
                if total == 0:
                    total += sum(1 for d in sec.get("drill_domain_ids") or []
                                 if d in domain_ids and d in lesson_domains)
                if total == 0:
                    errors.append(
                        "%s: sections[%d] ('%s') resolves to zero lectures — "
                        "renders empty in learn.js (gate-green/render-empty class)"
                        % (slug, i, sec_id))
            # §4c — drill referential integrity (same-deck domains only;
            # in-deck but lesson-less entries are legal mastery references)
            for d in sec.get("drill_domain_ids") or []:
                if d not in domain_ids:
                    errors.append(
                        "%s: sections[%d] ('%s') drill_domain_id '%s' is not "
                        "a domain of this deck (cross-deck/stray reference; "
                        "learn.js consumers are same-deck only)"
                        % (slug, i, sec_id, d))
            # SS4e — sections->labs resolvability (same-deck membership
            # only; see header. Spec: build-labids-fix.md S6.)
            for x in sec.get("lab_ids") or []:
                if not isinstance(x, str):
                    errors.append(
                        "%s: sections[%d] ('%s') lab_id %r is not a string"
                        % (slug, i, sec_id, x))
                elif x not in lab_id_set:
                    errors.append(
                        "%s: sections[%d] ('%s') lab_id '%s' does not "
                        "resolve — no lab with id '%s' in this deck "
                        "(learn.js sectionStats counts it in the section's "
                        "Labs denominator)"
                        % (slug, i, sec_id, x, x))
        # SS4d — items->domains, consoleSims instance (deck level,
        # aggregated per deck in the S1 style; spec:
        # build-resolvability-fix.md S6). Landed hard in wave-6 once
        # the domain_id tie-break cleared the final 3 residuals.
        cs_bad = 0
        cs_first = None
        for it in data.get("consoleSims") or []:
            if isinstance(it, dict) and it.get("domain_id") not in domain_ids:
                cs_bad += 1
                if cs_first is None:
                    cs_first = it.get("id")
        if cs_bad:
            errors.append(
                "%s: consoleSims[].domain_id must be a domains[].id of "
                "this deck (engine consumers resolve by strict equality); "
                "%d item(s) carry a non-domain domain_id, first: "
                "consoleSim '%s'" % (slug, cs_bad, cs_first))

    # 5. Lesson-field shape (K-C2, landed wave-6 2026-10-21, spec in
    #    estate-completion-20261021/build-pitfalls-fix.md S5: SS5a + SS5b).
    lessons = data.get("lessons")
    if isinstance(lessons, list):
        for field, kinds_msg in (
                ("pitfalls",
                 "pitfalls must be an ARRAY at lessons[].pitfalls "
                 "(engine learn.js lessonToSlides/narrate reads it as a "
                 "list — a string throws 'p.bullets.join is not a "
                 "function')"),
                ("concepts",
                 "concepts must be an ARRAY at lessons[].concepts "
                 "(engine learn.js lessonToSlides extractNodes/bullets "
                 "path reads it as a list)")):
            bad = {"string": 0, "missing": 0, "other": 0,
                   "non-string item": 0, "empty": 0}
            first_where = {}
            for l in lessons:
                if not isinstance(l, dict):
                    continue
                where = "lesson '%s'" % (l.get("domain_id") or l.get("id"))
                if field not in l:
                    bad["missing"] += 1
                    first_where.setdefault("missing", where)
                elif isinstance(l[field], str):
                    bad["string"] += 1
                    first_where.setdefault("string", where)
                elif isinstance(l[field], list):
                    if field == "pitfalls" and not l[field]:
                        bad["empty"] += 1
                        first_where.setdefault("empty", where)
                    elif any(not isinstance(x, str) for x in l[field]):
                        bad["non-string item"] += 1
                        first_where.setdefault("non-string item", where)
                else:
                    bad["other"] += 1
                    first_where.setdefault("other", where)
            for kind, n in bad.items():
                if n:
                    errors.append(
                        "%s: %s; %d lesson(s) carry %s shape, first: %s"
                        % (slug, kinds_msg, n, kind, first_where[kind]))
    return errors


def _iter_files(args):
    for a in args:
        if os.path.isdir(a):
            for p in sorted(glob.glob(os.path.join(a, "**", "content.json"), recursive=True)):
                yield p
            for p in sorted(glob.glob(os.path.join(a, "*.json"))):
                yield p
        elif any(ch in a for ch in "*?["):
            for p in sorted(glob.glob(a)):
                yield p
        else:
            yield a


def main(argv):
    if not argv:
        print(__doc__)
        return 2
    files = list(dict.fromkeys(_iter_files(argv)))
    if not files:
        print("no files matched", file=sys.stderr)
        return 2
    registries = load_registries(os.path.dirname(os.path.abspath(__file__)))
    if registries is None:
        print("resolvability: registries not found — §4a/§4b f/m checks skipped")
    total_errors = 0
    failed = 0
    for path in files:
        slug = os.path.splitext(os.path.basename(path))[0]
        if slug == "content":
            slug = os.path.basename(os.path.dirname(os.path.abspath(path)))
        try:
            with open(path, encoding="utf-8") as f:
                data = json.load(f)
        except Exception as e:
            print("FAIL %s: unreadable/invalid JSON: %s" % (path, e))
            total_errors += 1
            failed += 1
            continue
        errs = schema_gate_errors(slug, data, registries)
        if errs:
            failed += 1
            total_errors += len(errs)
            for e in errs:
                print("FAIL %s: %s" % (path, e))
    print("schema-gate: %d file(s) checked, %d failed, %d violation(s)"
          % (len(files), failed, total_errors))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
