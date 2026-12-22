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

Sinhala and Tamil versions of user-facing templates are welcome. Mark them as translations for legal review. The Sinhala text of the Act prevails over the English (s. 57).
