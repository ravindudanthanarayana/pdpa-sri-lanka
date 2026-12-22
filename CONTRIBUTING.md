# Contributing

Thanks for helping keep this skill accurate. Legal accuracy comes first, then usefulness to engineers.

## Ground rules

1. **Cite the official text.** Every legal claim needs a section, schedule item or instrument paragraph. Add new official texts to `references/source/` and list them in `references/legal/source-register.md` with title, date, status and URL.
2. **Label status.** Use 🟢 in force · 🟡 not yet in force · 📜 final DPA instrument · 📝 draft · 💡 recommendation. Never present a draft or a recommendation as law.
3. **Keep dates in one place.** Commencement dates belong in `references/legal/commencement-status.md`. Other files point there.
4. **Keep `SKILL.md` lean.** It is loaded in full whenever the skill activates. Put detail in `references/` and link it from the reference map.
5. **No invented facts.** No guessed section numbers, dates, retention periods or vendor features. If you're unsure, mark it for verification.
6. **No personal data** in examples. Use obviously fake values.

## When the DPA or the Minister publishes something

Follow "How to update" in `references/legal/source-register.md`, then update `CHANGELOG.md`.

## Before opening a pull request

```sh
python3 tests/validate_skill.py --online
```

If you changed workflows or legal content, re-run the relevant scenarios in `tests/scenarios.md` and record the results in `tests/results/`.

## Translations

Sinhala and Tamil versions of user-facing templates are welcome. Mark them as translations for legal review. If the Sinhala and Tamil texts of the Act are inconsistent, the Sinhala text prevails (s. 57).

**Website translations** live in `site/i18n/en.json` (English, the default) and `site/i18n/si.json` (Sinhala). The page itself is one template, `site/index.html`, with `{{t:key}}` placeholders; strings used by the script are the `js.*` keys. The build renders English at the site root and Sinhala at `si/`, and fails if a key is missing from a translation, unknown, or unused. Keep code, commands, file names, Act numbers, section numbers and dates unchanged; keep standard technical terms (API, database, consent, DPIA) in English where developers use them.

## Website

The website in `site/` is plain HTML, CSS and a few lines of JavaScript, with no framework and no dependencies.

- **Build and check locally:**
  ```sh
  python3 site/build.py
  ```
  This writes `_site/` (git-ignored) and fails on broken links, missing assets, missing SEO tags or unfilled placeholders.
- **Preview at the real GitHub Pages subpath:**
  ```sh
  python3 site/build.py --base-url http://localhost:8000/pdpa-sri-lanka/
  mkdir -p /tmp/pdpa-preview && ln -sfn "$PWD/_site" /tmp/pdpa-preview/pdpa-sri-lanka
  python3 -m http.server 8000 --directory /tmp/pdpa-preview
  # open http://localhost:8000/pdpa-sri-lanka/
  ```
- **Version and date are not edited by hand.** They come from `metadata.version` and `metadata.legal-status-as-of` in `SKILL.md`.
- **Deployment.** `.github/workflows/pages.yml` runs on every push to `main` that touches `site/`, `SKILL.md`, the validator or the workflow. It can also be run by hand from the Actions tab (**Run workflow**). It validates the skill, builds the site, uploads it as a Pages artifact, deploys it, then checks that the live page responds.
- **One-time repository settings** (already done for this repository):
  - **Settings → Pages → Build and deployment → Source: GitHub Actions.** The same setting by API: `gh api -X POST repos/OWNER/REPO/pages -f build_type=workflow`.
  - **Settings → Actions → General → Workflow permissions** can stay at the default **Read repository contents**. The workflow asks for `pages: write` and `id-token: write` only in its deploy job.
  - The `github-pages` environment is created automatically on the first deployment.

