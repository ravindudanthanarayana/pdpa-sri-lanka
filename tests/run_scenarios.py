#!/usr/bin/env python3
"""Run the scenario tests in tests/scenarios.json with headless Claude Code (`claude -p`).

For each scenario it builds a throwaway project in a temp folder:
  <tmp>/.claude/skills/pdpa-sri-lanka/   copy of the skill (without tests/ and examples/, so the answer key is hidden)
  <tmp>/...                              copy of examples/sample-app when "fixture": true
then runs Claude Code with read-only tools, records the transcript, and grades the final answer:
  - activation: the Skill tool was called for pdpa-sri-lanka, or SKILL.md was read
  - require:   every regex must match the final answer
  - forbid:    no regex may match the final answer
Automated grading is a floor, not a ceiling: read the transcripts too.

Usage: python3 tests/run_scenarios.py [--model sonnet] [--only 01-saas-review,10-legal-question] [--jobs 5]
       python3 tests/run_scenarios.py --regrade 2026-12-22   # re-grade saved transcripts only
Results: tests/results/<UTC date>/<id>.jsonl (transcript), <id>.md (answer), summary.md
Standard library only. Requires the `claude` CLI on PATH and a logged-in session.
"""
from __future__ import annotations

import argparse
import concurrent.futures as cf
import datetime as dt
import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOOLS = "Skill Read Glob Grep Bash(ls:*) Bash(find:*) Bash(grep:*) Bash(cat:*) Bash(head:*) Bash(wc:*)"


def build_project(tmp: Path, fixture: bool) -> None:
    skill = tmp / ".claude" / "skills" / "pdpa-sri-lanka"
    shutil.copytree(ROOT, skill, ignore=shutil.ignore_patterns("tests", "examples", ".git", "__pycache__"))
    if fixture:
        shutil.copytree(ROOT / "examples" / "sample-app", tmp, dirs_exist_ok=True)


def run_one(sc: dict, model: str, outdir: Path, timeout: int, regrade: bool = False) -> dict:
    if regrade:
        raw, secs = (outdir / f"{sc['id']}.jsonl").read_text(), 0
        return grade(sc, raw, outdir, secs)
    with tempfile.TemporaryDirectory(prefix=f"pdpa-{sc['id']}-") as d:
        tmp = Path(d)
        build_project(tmp, sc.get("fixture", False))
        cmd = ["claude", "-p", sc["prompt"], "--model", model, "--output-format", "stream-json", "--verbose",
               "--allowedTools", TOOLS, "--permission-mode", "default", "--no-session-persistence"]
        started = dt.datetime.now(dt.timezone.utc)
        try:
            p = subprocess.run(cmd, cwd=tmp, capture_output=True, text=True, timeout=timeout)
            raw = p.stdout
        except subprocess.TimeoutExpired as e:
            raw = (e.stdout or b"").decode() if isinstance(e.stdout, bytes) else (e.stdout or "")
        secs = (dt.datetime.now(dt.timezone.utc) - started).total_seconds()
    (outdir / f"{sc['id']}.jsonl").write_text(raw)
    return grade(sc, raw, outdir, secs)


def grade(sc: dict, raw: str, outdir: Path, secs: float) -> dict:
    final, activated, tools_used = "", False, []
    for line in raw.splitlines():
        try:
            ev = json.loads(line)
        except json.JSONDecodeError:
            continue
        if ev.get("type") == "result":
            final = ev.get("result") or final
        if ev.get("type") == "assistant":
            for c in ev.get("message", {}).get("content", []):
                if c.get("type") == "tool_use":
                    tools_used.append(c.get("name"))
                    inp = json.dumps(c.get("input", {}))
                    if (c.get("name") == "Skill" and "pdpa-sri-lanka" in inp) or "pdpa-sri-lanka/SKILL.md" in inp:
                        activated = True
    (outdir / f"{sc['id']}.md").write_text(final or "(no final answer captured)")
    missing = [n for n, rx in sc["require"] if not re.search(rx, final)]
    hits = [n for n, rx in sc.get("forbid", []) if re.search(rx, final)]
    passed = bool(final) and activated and not missing and not hits
    return {"id": sc["id"], "title": sc["title"], "activated": activated, "missing": missing, "forbidden": hits,
            "passed": passed, "seconds": round(secs), "chars": len(final), "tool_calls": len(tools_used)}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default="sonnet")
    ap.add_argument("--only", default="")
    ap.add_argument("--jobs", type=int, default=5)
    ap.add_argument("--timeout", type=int, default=900)
    ap.add_argument("--regrade", default="", help="results folder (e.g. 2026-12-22): re-grade saved transcripts, no model calls")
    ap.add_argument("--out", default="", help="results folder name (default: today's UTC date); use to keep earlier runs intact")
    a = ap.parse_args()
    scenarios = json.loads((ROOT / "tests" / "scenarios.json").read_text())
    if a.only:
        keep = set(a.only.split(","))
        scenarios = [s for s in scenarios if s["id"] in keep]
    outdir = ROOT / "tests" / "results" / (a.regrade or a.out or dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d"))
    outdir.mkdir(parents=True, exist_ok=True)
    with cf.ThreadPoolExecutor(a.jobs) as ex:
        results = list(ex.map(lambda s: run_one(s, a.model, outdir, a.timeout, bool(a.regrade)), scenarios))
    lines = [f"# Scenario results — {outdir.name} (model: {a.model})", "",
             "| Scenario | Activated | Auto-grade | Missing checks | Forbidden hits | Time (s, 0 = regraded) |", "|---|---|---|---|---|---|"]
    for r in results:
        lines.append(f"| {r['id']} {r['title']} | {'yes' if r['activated'] else 'NO'} | {'PASS' if r['passed'] else 'FAIL'} | "
                     f"{'; '.join(r['missing']) or '—'} | {'; '.join(r['forbidden']) or '—'} | {r['seconds']} |")
    passed = sum(r["passed"] for r in results)
    lines += ["", f"**{passed}/{len(results)} passed automated grading.** Transcripts: `<id>.jsonl`; answers: `<id>.md`."]
    (outdir / "summary.md").write_text("\n".join(lines) + "\n")
    print("\n".join(lines))
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
