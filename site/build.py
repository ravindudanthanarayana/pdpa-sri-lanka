#!/usr/bin/env python3
"""Build and check the project website. Standard library only.

    python3 site/build.py                    # build into _site/ and check it
    python3 site/build.py --base-url http://localhost:8000/pdpa-sri-lanka/

What it does:
1. Reads the version and the last-updated date from SKILL.md (metadata.version and
   metadata.legal-status-as-of), so the site never disagrees with the skill.
2. Copies site/ into _site/ and fills the {{...}} placeholders.
3. Checks the result: no placeholder left, HTML well formed, required SEO tags present,
   every local link, image, script and #anchor resolves, external links use https,
   and no forbidden attribution string. Exits 1 on any error.
"""
from __future__ import annotations

import argparse
import base64
import datetime as dt
import re
import shutil
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "site"
OUT = ROOT / "_site"
DEFAULT_URL = "https://ravindudanthanarayana.github.io/pdpa-sri-lanka/"
TEMPLATED = {".html", ".xml", ".txt"}
SKIP = {"build.py"}
FORBIDDEN = re.compile(base64.b64decode("Y2hhbWFsfGNoYW1hbHMzbjR8c2VuYXJhdGhuYQ==").decode(), re.I)

errors: list[str] = []


def skill_meta() -> tuple[str, str]:
    text = (ROOT / "SKILL.md").read_text(encoding="utf-8")
    fm = text.split("---", 2)[1]
    version = re.search(r'^\s*version:\s*"?([\d.]+)"?', fm, re.M)
    date = re.search(r'^\s*legal-status-as-of:\s*"?(\d{4}-\d{2}-\d{2})"?', fm, re.M)
    if not (version and date):
        sys.exit("SKILL.md frontmatter needs metadata.version and metadata.legal-status-as-of")
    return version.group(1), date.group(1)


def build(base_url: str) -> dict[str, str]:
    if not base_url.endswith("/"):
        base_url += "/"
    version, iso = skill_meta()
    d = dt.date.fromisoformat(iso)
    values = {
        "VERSION": version,
        "UPDATED_ISO": iso,
        "UPDATED": f"{d.day} {d.strftime('%B %Y')}",
        "SITE_URL": base_url,
        "BASE_PATH": urlparse(base_url).path or "/",
    }
    if OUT.exists():
        shutil.rmtree(OUT)
    for src in sorted(SRC.rglob("*")):
        if src.is_dir() or src.name in SKIP or "__pycache__" in src.parts:
            continue
        dst = OUT / src.relative_to(SRC)
        dst.parent.mkdir(parents=True, exist_ok=True)
        if src.suffix in TEMPLATED:
            text = src.read_text(encoding="utf-8")
            for k, v in values.items():
                text = text.replace("{{" + k + "}}", v)
            dst.write_text(text, encoding="utf-8")
        else:
            shutil.copy2(src, dst)
    # No .nojekyll needed: Pages deployed from GitHub Actions serves the artifact as-is.
    return values


class Page(HTMLParser):
    VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}

    def __init__(self) -> None:
        super().__init__()
        self.stack: list[str] = []
        self.refs: list[tuple[str, str]] = []
        self.ids: set[str] = set()
        self.meta: dict[str, str] = {}
        self.base: str | None = None
        self.title = ""
        self._in_title = False
        self.lang = ""
        self.problems: list[str] = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang", "")
        if "id" in a:
            if a["id"] in self.ids:
                self.problems.append(f"duplicate id '{a['id']}'")
            self.ids.add(a["id"])
        if tag == "base":
            self.base = a.get("href")
        for attr in ("href", "src"):
            if attr in a and tag != "base":
                self.refs.append((tag, a[attr]))
        if tag == "meta":
            key = a.get("name") or a.get("property")
            if key:
                self.meta[key] = a.get("content", "")
        if tag == "img" and "alt" not in a:
            self.problems.append(f"<img src={a.get('src')}> has no alt attribute")
        if tag == "title":
            self._in_title = True
        if tag not in self.VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        if tag in self.VOID:
            return
        if not self.stack or self.stack[-1] != tag:
            self.problems.append(f"mismatched </{tag}> (open: {self.stack[-3:]})")
            if tag in self.stack:
                while self.stack and self.stack.pop() != tag:
                    pass
            return
        self.stack.pop()

    def handle_data(self, data):
        if self._in_title:
            self.title += data


def check(values: dict[str, str]) -> None:
    base_path = values["BASE_PATH"]
    pages = sorted(OUT.rglob("*.html"))
    parsed = {}
    for f in pages:
        p = Page()
        p.feed(f.read_text(encoding="utf-8"))
        parsed[f] = p
    for f, p in parsed.items():
        rel = f.relative_to(OUT)
        text = f.read_text(encoding="utf-8")
        for prob in p.problems:
            errors.append(f"{rel}: {prob}")
        if p.stack:
            errors.append(f"{rel}: unclosed tags {p.stack}")
        if not p.lang:
            errors.append(f"{rel}: <html> has no lang")
        if not p.title.strip():
            errors.append(f"{rel}: empty <title>")
        if "viewport" not in p.meta:
            errors.append(f"{rel}: no viewport meta")
        if rel.name == "index.html":
            for key in ("description", "og:title", "og:description", "og:url", "og:image", "twitter:card"):
                if not p.meta.get(key):
                    errors.append(f"{rel}: missing <meta {key}>")
        for key in ("og:image", "og:url"):
            if p.meta.get(key):
                p.refs.append(("meta " + key, p.meta[key]))
        for tag, ref in p.refs:
            if ref.startswith(("mailto:", "tel:")):
                continue
            u = urlparse(ref)
            if u.scheme in ("http", "https"):
                if u.scheme == "http" and u.hostname not in ("localhost", "127.0.0.1"):
                    errors.append(f"{rel}: insecure link {ref}")
                if ref.startswith(values["SITE_URL"]):  # absolute link to our own site
                    local = OUT / ref[len(values["SITE_URL"]):]
                    if ref.endswith("/"):
                        local = local / "index.html"
                    if not local.exists():
                        errors.append(f"{rel}: {ref} points to a missing file")
                continue
            if u.scheme:
                continue
            # resolve local reference: against <base> path (404 page) or the page's folder
            if p.base:
                path = u.path
                target_dir = OUT / p.base[len(base_path):] if p.base.startswith(base_path) else None
                if target_dir is None:
                    errors.append(f"{rel}: <base href={p.base}> does not match base path {base_path}")
                    continue
            else:
                path, target_dir = u.path, f.parent
            target = (target_dir / path) if path else f
            if path.endswith("/") or path in ("", "./"):
                target = (target_dir / path / "index.html") if path else f
            target = target.resolve()
            if not target.exists():
                errors.append(f"{rel}: <{tag}> {ref} -> missing {target.relative_to(OUT.resolve()) if OUT.resolve() in target.parents else target}")
                continue
            if u.fragment:
                tp = parsed.get(Path(target))
                if tp is None or u.fragment not in tp.ids:
                    errors.append(f"{rel}: anchor #{u.fragment} not found")
    for f in OUT.rglob("*"):
        if f.is_file() and f.suffix in TEMPLATED | {".css", ".js", ".svg"}:
            t = f.read_text(encoding="utf-8")
            if "{{" in t and f.suffix in TEMPLATED:
                errors.append(f"{f.relative_to(OUT)}: unfilled placeholder")
            if FORBIDDEN.search(t):
                errors.append(f"{f.relative_to(OUT)}: forbidden attribution string")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base-url", default=DEFAULT_URL, help=f"public URL of the site (default {DEFAULT_URL})")
    a = ap.parse_args()
    values = build(a.base_url)
    check(values)
    files = sorted(p for p in OUT.rglob("*") if p.is_file())
    size = sum(p.stat().st_size for p in files)
    print(f"Built {len(files)} files ({size / 1024:.1f} KiB) into {OUT.relative_to(ROOT)}/ "
          f"for {values['SITE_URL']} · v{values['VERSION']} · updated {values['UPDATED']}")
    for e in errors:
        print("ERROR", e)
    print(f"{len(errors)} error(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
