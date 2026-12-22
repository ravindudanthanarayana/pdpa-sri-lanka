#!/usr/bin/env python3
"""Validate the pdpa-sri-lanka Agent Skill. Standard library only.

Checks:
  1. SKILL.md frontmatter against the Agent Skills specification (agentskills.io/specification)
  2. SKILL.md body size (progressive-disclosure budget)
  3. Internal Markdown links and #anchors resolve
  4. Backticked file references (`references/...`, `assets/...`, `x.md`) resolve
  5. Every file in references/ and assets/ is reachable from SKILL.md (directly or via one hop)
  6. Templates start with a header comment naming their legal hooks
  7. Stale legal-status dates and forbidden attribution strings
  8. (--online) external URLs return HTTP < 400

Usage: python3 tests/validate_skill.py [--online] [--root PATH]
Exit code 0 = no errors (warnings allowed).
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import re
import sys
import unicodedata
import urllib.request
from pathlib import Path

ERRORS: list[str] = []
WARNINGS: list[str] = []
# Former-maintainer identifiers that must not appear (base64-encoded so this file doesn't contain them).
FORBIDDEN = re.compile(base64.b64decode("Y2hhbWFsfGNoYW1hbHMzbjR8c2VuYXJhdGhuYQ==").decode(), re.I)
# The MIT License requires the original copyright notice to be kept: it is the only allowed occurrence
# (matched by SHA-256 of the exact LICENSE line).
FORBIDDEN_ALLOWED_SHA256 = {("LICENSE", "279af416634603890c92db4a9c0686576c14a6cb371c4c3255714ad78628cd1c")}
STALE_DATES = re.compile(r"\b12 Dec(?:ember)? 2026\b")
STALE_ALLOWED_DIRS = ("references/source/", "CHANGELOG.md", "tests/results/")


def err(msg: str) -> None:
    ERRORS.append(msg)


def warn(msg: str) -> None:
    WARNINGS.append(msg)


def parse_frontmatter(text: str) -> tuple[dict, str]:
    if not text.startswith("---\n"):
        err("SKILL.md: missing YAML frontmatter")
        return {}, text
    end = text.index("\n---\n", 4)
    raw, body = text[4:end], text[end + 5 :]
    fm: dict = {}
    current = None
    for line in raw.splitlines():
        if not line.strip():
            continue
        if line.startswith("  ") and current:
            k, _, v = line.strip().partition(":")
            fm.setdefault(current, {})[k.strip()] = v.strip()
            continue
        k, _, v = line.partition(":")
        k, v = k.strip(), v.strip()
        if v == "":
            current = k
            fm[k] = {}
        else:
            current = None
            fm[k] = v
    return fm, body


def check_frontmatter(root: Path) -> str:
    text = (root / "SKILL.md").read_text(encoding="utf-8")
    fm, body = parse_frontmatter(text)
    name = fm.get("name", "")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", name) or len(name) > 64:
        err(f"SKILL.md: invalid name {name!r} (lowercase, digits, single hyphens, <=64)")
    if root.resolve().name != name:
        warn(f"Folder is named {root.resolve().name!r} but name is {name!r}: rename the folder when installing (spec: must match)")
    desc = fm.get("description", "")
    if not desc:
        err("SKILL.md: description is required")
    elif len(desc) > 1024:
        err(f"SKILL.md: description is {len(desc)} chars (max 1024)")
    if "compatibility" in fm and len(str(fm["compatibility"])) > 500:
        err("SKILL.md: compatibility > 500 chars")
    md = fm.get("metadata", {})
    if md and not isinstance(md, dict):
        err("SKILL.md: metadata must be a mapping")
    allowed = {"name", "description", "license", "compatibility", "metadata", "allowed-tools"}
    for k in fm:
        if k not in allowed:
            err(f"SKILL.md: unknown frontmatter field {k!r}")
    version = str(md.get("version", "")).strip("\"' ") if isinstance(md, dict) else ""
    readme = (root / "README.md").read_text(encoding="utf-8")
    for label, pat in (("version badge", r"badge/version-([\d.]+)-"), ("version line", r"\*\*Version ([\d.]+)\*\*")):
        m = re.search(pat, readme)
        if not m:
            err(f"README.md: no {label} found")
        elif m.group(1) != version:
            err(f"README.md: {label} says {m.group(1)} but SKILL.md metadata.version is {version}")
    approx_tokens = len(body) / 4
    if approx_tokens > 5000:
        warn(f"SKILL.md body ~{approx_tokens:.0f} tokens (recommended < 5000)")
    print(f"  name={name} description={len(desc)} chars body≈{approx_tokens:.0f} tokens")
    return body


def github_slug(heading: str) -> str:
    s = heading.strip().lower()
    s = re.sub(r"[`*_]", "", s)
    s = "".join(ch for ch in s if ch.isalnum() or ch in " -" or unicodedata.category(ch).startswith("L"))
    return s.replace(" ", "-")


def anchors_of(path: Path) -> set[str]:
    slugs: dict[str, int] = {}
    out = set()
    in_code = False
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.startswith("```"):
            in_code = not in_code
        if in_code:
            continue
        m = re.match(r"#{1,6}\s+(.*)", line)
        if m:
            base = github_slug(m.group(1))
            n = slugs.get(base, 0)
            out.add(base if n == 0 else f"{base}-{n}")
            slugs[base] = n + 1
    return out


def md_files(root: Path) -> list[Path]:
    return [p for p in root.rglob("*.md") if ".git" not in p.parts]


def strip_code(text: str) -> str:
    return re.sub(r"```.*?```", "", text, flags=re.S)


def check_links(root: Path) -> set[str]:
    urls: set[str] = set()
    for f in md_files(root):
        text = strip_code(f.read_text(encoding="utf-8"))
        for m in re.finditer(r"(?<!!)\[[^\]]*\]\(([^)\s]+)\)", text):
            target = m.group(1)
            if target.startswith(("http://", "https://")):
                urls.add(target)
                continue
            if target.startswith("mailto:"):
                continue
            path_part, _, anchor = target.partition("#")
            dest = f if not path_part else (f.parent / path_part)
            if not dest.exists():
                err(f"{f.relative_to(root)}: broken link {target}")
                continue
            if anchor and dest.is_file() and dest.suffix == ".md" and anchor not in anchors_of(dest):
                err(f"{f.relative_to(root)}: missing anchor #{anchor} in {dest.relative_to(root)}")
        for m in re.finditer(r"(?<![(\w/])(https?://[^\s)<>\]`|]+)", text):
            urls.add(m.group(1).rstrip(".,;:*_"))
    return urls


REF = re.compile(r"`((?:references|assets|tests|examples)/[^`\s]+|[a-z0-9-]+\.md)`")


def check_backtick_refs(root: Path) -> dict[Path, set[Path]]:
    graph: dict[Path, set[Path]] = {}
    for f in md_files(root):
        if "references/source" in str(f):
            continue
        text = f.read_text(encoding="utf-8")
        for m in REF.finditer(text):
            ref = m.group(1).split("#")[0].rstrip("/")
            if "<" in ref or "*" in ref:  # placeholders like tests/results/<date>/ and globs
                continue
            candidates = [root / ref, f.parent / ref]
            hit = next((c for c in candidates if c.exists()), None)
            if hit is None:
                err(f"{f.relative_to(root)}: file reference `{ref}` does not resolve")
            else:
                graph.setdefault(f, set()).add(hit.resolve())
    return graph


def check_reachability(root: Path, graph: dict[Path, set[Path]]) -> None:
    skill = (root / "SKILL.md").resolve()
    direct = graph.get(root / "SKILL.md", set())
    reach = set(direct)
    for d in list(direct):
        if d.is_dir():
            reach |= {p.resolve() for p in d.rglob("*") if p.is_file()}
        for k, v in graph.items():
            if k.resolve() == d:
                reach |= v
    for sub in ("references", "assets"):
        for p in (root / sub).rglob("*"):
            if p.is_file() and "source" not in p.parts and p.resolve() not in reach and p.resolve() != skill:
                warn(f"{p.relative_to(root)} is not referenced from SKILL.md (or one hop away)")


def check_templates(root: Path) -> None:
    for t in sorted((root / "assets/templates").glob("*.md")):
        head = t.read_text(encoding="utf-8")[:1500]
        if not head.startswith("<!--"):
            err(f"{t.relative_to(root)}: template must start with a header comment")
        if not re.search(r"\bs\.\s?\d+|Sch\.|section", head):
            warn(f"{t.relative_to(root)}: header names no legal hook")
        if "Not legal advice" not in head and "not legal advice" not in head:
            warn(f"{t.relative_to(root)}: header lacks 'Not legal advice'")


# Legal claims verified as wrong (22 Dec 2026). Each pattern is a known-bad phrasing.
CONTRADICTIONS = [
    (re.compile(r"no rules \(s\. 52\)[^.]*final|lists no final rules", re.I),
     "rules ARE final: Cadre Positions Rules No. 1 of 2025 (Gazette 2456/43); say 'no compliance rules are final'"),
    (re.compile(r"(?<!no )\bright (to|of) (data )?portability\b(?! *(does not|is not))", re.I),
     "the PDPA has no data portability right (DPA FAQ I.10)"),
    (re.compile(r"\b(requires?|need|needs|obtain) (the )?(DPA'?s? |Authority'?s? )?(prior )?approval\b[^.]*\b(transfer|abroad|cross-border)", re.I),
     "transfers need no prior DPA approval (DPA FAQ N.3); they need a directive instrument"),
    (re.compile(r"\bdata (must|shall) (be stored|remain) in Sri Lanka", re.I),
     "the PDPA has no data-localisation requirement (DPA FAQ N.1)"),
    (re.compile(r"adequacy (decision|list)s? (is|are) (required|needed)", re.I),
     "the adequacy model was repealed by Am. 2025 (s. 26 substituted)"),
]
LEGEND_MARKERS = ("🟢", "🟡", "📜", "📘", "📝", "💡")


def check_contradictions(root: Path) -> None:
    for f in md_files(root):
        rel = str(f.relative_to(root))
        if rel.startswith(("references/source/", "tests/", "CHANGELOG.md")):  # tests quote bad claims on purpose
            continue
        for i, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            if line.strip().rstrip("*").endswith("?"):
                continue  # a question, not a claim
            for rx, why in CONTRADICTIONS:
                if rx.search(line):
                    err(f"{rel}:{i}: contradicts verified law: {why}")
    skill = (root / "SKILL.md").read_text(encoding="utf-8")
    missing = [m for m in LEGEND_MARKERS if m not in skill]
    if missing:
        err(f"SKILL.md: status legend lacks {' '.join(missing)}")


def check_text_rules(root: Path) -> None:
    for p in root.rglob("*"):
        if not p.is_file() or ".git" in p.parts or p.suffix in {".pdf", ".png", ".jpg", ".pyc"}:
            continue
        rel = str(p.relative_to(root))
        if rel.startswith("tests/validate_skill.py"):
            continue
        try:
            text = p.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        for i, line in enumerate(text.splitlines(), 1):
            if FORBIDDEN.search(line) and (rel, hashlib.sha256(line.strip().encode()).hexdigest()) not in FORBIDDEN_ALLOWED_SHA256:
                err(f"{rel}:{i}: forbidden attribution string: {line.strip()[:80]}")
            if STALE_DATES.search(line) and not rel.startswith(STALE_ALLOWED_DIRS):
                err(f"{rel}:{i}: stale status date (12 Dec 2026)")
    # Draft instruments must never be described as final law
    for f in md_files(root):
        if "references/source" in str(f):
            continue
        for i, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            if re.search(r"72[- ]hour", line, re.I) and not re.search(r"draft|📝", line, re.I):
                warn(f"{f.relative_to(root)}:{i}: '72 hours' without a draft label")


def curl_status(u: str) -> int | None:
    """Fallback to the system curl (uses the OS trust store) when urllib can't verify TLS."""
    import shutil, subprocess
    if not shutil.which("curl"):
        return None
    p = subprocess.run(["curl", "-s", "-o", "/dev/null", "-L", "-m", "30", "-A", "Mozilla/5.0 (pdpa-skill-link-check)",
                        "-w", "%{http_code}", u], capture_output=True, text=True)
    return int(p.stdout) if p.stdout.isdigit() and p.stdout != "000" else None


def check_urls(urls: set[str]) -> None:
    for u in sorted(urls):
        if any(x in u for x in ("example", "<", "localhost")):
            continue
        req = urllib.request.Request(u, method="GET", headers={"User-Agent": "Mozilla/5.0 (pdpa-skill-link-check)"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                code = r.status
        except urllib.error.HTTPError as e:
            code = e.code
        except Exception as e:  # noqa: BLE001
            code = curl_status(u)  # e.g. Python builds without CA certificates (CERTIFICATE_VERIFY_FAILED)
            if code is None:
                warn(f"URL unreachable: {u} ({type(e).__name__}: {getattr(e, 'reason', e)})")
                continue
        if code == 403 and ("claude.ai" in u or "npmjs.com" in u):
            warn(f"URL {u} returned 403 (login- or bot-gated site; check in a browser)")
        elif code >= 400:
            err(f"URL {u} returned HTTP {code}")
        else:
            print(f"  {code} {u}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--online", action="store_true")
    ap.add_argument("--root", default=str(Path(__file__).resolve().parents[1]))
    a = ap.parse_args()
    root = Path(a.root)
    print(f"Validating {root}")
    print("[1-2] frontmatter & size");     check_frontmatter(root)
    print("[3] links & anchors");           urls = check_links(root)
    print("[4] file references");           graph = check_backtick_refs(root)
    print("[5] reachability");              check_reachability(root, graph)
    print("[6] templates");                 check_templates(root)
    print("[7] text rules");                check_text_rules(root)
    print("[7b] verified-law contradictions & legend"); check_contradictions(root)
    if a.online:
        print(f"[8] {len(urls)} external URLs"); check_urls(urls)
    for w in WARNINGS:
        print("WARN ", w)
    for e in ERRORS:
        print("ERROR", e)
    print(f"\n{len(ERRORS)} error(s), {len(WARNINGS)} warning(s)")
    return 1 if ERRORS else 0


if __name__ == "__main__":
    sys.exit(main())
