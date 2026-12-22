# Contributing

Everyone is welcome to contribute: developers, Sri Lankan legal professionals, privacy researchers, students, translators and organisations. You don't need to be an expert in both law and code. Most useful contributions are small: one corrected citation, one clearer Sinhala sentence, one new cloud example, one bug report.

This project helps people comply with Sri Lanka's Personal Data Protection Act, so **accuracy comes first**, then usefulness to engineers. The few rules below exist to protect that.

- [Ways to help](#ways-to-help)
- [Contribution policy](#contribution-policy)
- [Your first contribution, step by step](#your-first-contribution-step-by-step)
- [Legal content](#legal-content)
- [Translations](#translations)
- [Website](#website)
- [Code of Conduct](#code-of-conduct)

## Ways to help

| Area | Examples | Where |
|---|---|---|
| **Legal research and verification** | Check a section reference against the Act; add a new gazette, directive or DPA guideline with its official source | `references/legal/`, `references/source/` |
| **Sinhala translations** | Make the website's Sinhala more natural; translate a template; review legal wording | `site/i18n/si.json`, `assets/templates/` |
| **English documentation** | Make an explanation clearer or shorter; fix a broken link | `README.md`, `references/` |
| **Developer compliance examples** | A consent pattern for a framework, a retention job, a safer logging setup | `references/engineering/` |
| **Cloud provider guidance** | Region, encryption and access settings for AWS, Azure, Google Cloud, Vercel, Supabase, Firebase and others | `references/engineering/cross-border-and-hosting.md` |
| **AI and privacy research** | LLM APIs, RAG, vector databases, model training, automated decisions | `references/ai/` |
| **Bug fixes** | Wrong advice, a broken workflow, a validator false positive | anywhere |
| **Website** | Accessibility, layout, wording | `site/` |
| **Testing and QA** | Run the test scenarios with a new model or agent, report what the skill got wrong | `tests/` |

Not ready to change files? [Open an issue](https://github.com/ravindudanthanarayana/pdpa-sri-lanka/issues/new/choose). Reporting a wrong legal statement, with the source that shows it's wrong, is one of the most valuable things you can do.

## Contribution policy

1. **Evidence first.** Every legal claim needs a section, schedule item or instrument paragraph, and an official source: the Act, the Amendment Act, a Gazette, or a publication of the Data Protection Authority (DPA). Secondary commentary can point you to a source, but it isn't one.
2. **Label how firm a statement is.** Use 🟢 in force · 🟡 enacted, not yet in force · 📜 final DPA instrument · 📘 official DPA guidance (not binding) · 📝 draft · 💡 recommendation. **Never present a draft, guidance or a recommendation as law.**
3. **No unsupported claims.** No guessed section numbers, dates, retention periods or vendor features. If you're not sure, say so and mark it for verification.
4. **Sinhala translations are reviewed** for natural language and for legal accuracy. A translation must not change the meaning or legal effect of the English.
5. **Respect copyright and licences.** Keep the existing `LICENSE` notices. Don't paste text from commercial publications or other projects unless their licence allows it, and say where it came from. Official Sri Lankan government texts go in `references/source/`.
6. **Keep changes focused.** One topic per pull request is easier to review and to trust.
7. **No real personal data** in examples. Use obviously fake values.

## Your first contribution, step by step

New to GitHub? These steps work for any change, from a typo to a new section. You need [Git](https://git-scm.com/downloads), a GitHub account and Python 3.

1. **Fork the repository.** Open [the repository](https://github.com/ravindudanthanarayana/pdpa-sri-lanka) and click **Fork**. This makes your own copy on GitHub.

2. **Clone your fork** to your computer (replace `YOUR-USERNAME`):
   ```sh
   git clone https://github.com/YOUR-USERNAME/pdpa-sri-lanka.git
   cd pdpa-sri-lanka
   ```

3. **Create a branch** named after your change:
   ```sh
   git checkout -b fix-section-26-citation
   ```

4. **Make your changes.** Edit the files in any editor. For small text changes you can skip steps 2–3 and use the pencil icon on GitHub instead, which forks and branches for you.

5. **Validate the skill.** This checks the skill's structure, every link, the templates, and a list of statements already confirmed as wrong:
   ```sh
   python3 tests/validate_skill.py
   python3 tests/validate_skill.py --online   # also checks every external URL
   ```
   It must end with `0 error(s)`. If you changed legal content or workflows, also run the relevant scenarios in [`tests/scenarios.md`](tests/scenarios.md).

6. **Test website changes** (only if you touched `site/`):
   ```sh
   python3 site/build.py
   ```
   It must end with `0 error(s)`. To look at it in a browser, see [Website](#website).

7. **Commit and push:**
   ```sh
   git add -A
   git commit -m "Fix the section 26 citation in the transfer guide"
   git push origin fix-section-26-citation
   ```

8. **Open a pull request.** GitHub shows a **Compare & pull request** button on your fork. Fill in the checklist, link the official source for any legal change, and submit. A reviewer will reply on the pull request.

To keep your fork up to date later:
```sh
git remote add upstream https://github.com/ravindudanthanarayana/pdpa-sri-lanka.git
git fetch upstream && git merge upstream/main
```

## Legal content

- **Dates live in one place.** Commencement dates belong in `references/legal/commencement-status.md`; other files point there.
- **When the DPA or the Minister publishes something new,** follow "How to update" in `references/legal/source-register.md`, then add a line to `CHANGELOG.md`.
- **Keep `SKILL.md` lean.** It's loaded in full whenever the skill activates. Put detail in `references/` and link it from the reference map.
- **Language of the Act.** This skill works from the English text. If the Sinhala and Tamil texts of the Act are inconsistent, the Sinhala text prevails (s. 57).

## Translations

Sinhala and Tamil versions of user-facing templates are welcome. Mark them as translations for legal review.

**Website translations** live in `site/i18n/en.json` (English, the default) and `site/i18n/si.json` (Sinhala). The page is one template, `site/index.html`, with `{{t:key}}` placeholders; strings used by the script are the `js.*` keys. The build renders English at the site root and Sinhala at `si/`, and fails if a key is missing from a translation, unknown, or unused.

- Write natural Sri Lankan Sinhala, not word-for-word translation.
- Keep code, commands, file names, URLs, Act numbers, section numbers and dates unchanged.
- Keep standard technical terms in English where developers use them (API, database, consent, DPIA, GitHub, Pull Request), with a short Sinhala explanation the first time if it helps.

## Website

The website in `site/` is plain HTML, CSS and a little JavaScript, with no framework and no dependencies.

- **Build and check:** `python3 site/build.py` writes `_site/` (git-ignored) and fails on broken links, missing assets, missing SEO tags, unfilled placeholders or translation key problems.
- **Preview in a browser:**
  ```sh
  python3 site/build.py --base-url http://localhost:8000/
  python3 -m http.server 8000 --directory _site
  # open http://localhost:8000/ and http://localhost:8000/si/
  ```
- **Version and date are not edited by hand.** They come from `metadata.version` and `metadata.legal-status-as-of` in `SKILL.md`.
- **Deployment.** `.github/workflows/pages.yml` runs on every push to `main` that touches `site/`, `SKILL.md`, the validator or the workflow, and can be run by hand from the Actions tab. It validates the skill, builds the site, deploys it to GitHub Pages and checks that the live page responds.
- **Domain.** The site is served at https://pdpaskill.site/ (the old `ravindudanthanarayana.github.io/pdpa-sri-lanka/` address redirects there). The address is set once, in `DEFAULT_URL` in `site/build.py`.
- **One-time repository settings** (already done here):
  - **Settings → Pages → Source: GitHub Actions** (by API: `gh api -X POST repos/OWNER/REPO/pages -f build_type=workflow`).
  - **Settings → Pages → Custom domain:** `pdpaskill.site`, with **Enforce HTTPS** on. DNS at the registrar: four `A` records for `@` (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and a `CNAME` for `www` to `ravindudanthanarayana.github.io`.
  - Workflow permissions can stay at the default read-only; the deploy job asks only for `pages: write` and `id-token: write`.

## Code of Conduct

Everyone taking part is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md). Be kind, assume good faith, and argue with sources, not with people.
