# Changelog

## 1.2.1 - 2026-12-26

### Changed

- The npm description. No code changes.

## 1.2.0 - 2026-12-26

### Added

- `validate()`, `parse()` and every helper that takes an ID accept Arabic-Indic (٠-٩) and Persian (۰-۹) digits and surrounding whitespace. `parse()` returns the ID with Western digits.
- `validate()` and `parse()` take an optional second argument: `checksum` (set it to `false` to skip the check digit) and `referenceDate` (the date used as "today" for the age and the future-date check).
- `validateDetailed()` returns the data, or an error code with an English and an Arabic message.
- `safeParse()` returns the analysis or `null` and never throws.
- `genderAr` ("ذكر" or "أنثى") in the result of `parse()`.
- `mask()` hides the serial and check digits for logs and UI.
- `ageOn()` returns the age in full years on a given date. A "YYYY-MM-DD" string is read as a calendar date, so the result does not depend on the timezone.
- `GOVERNORATES` (frozen) and `getGovernorate()`, which returns a copy.
- `egypt-natid/zod` with `egyptianNationalId()`, a schema for Zod 3 (3.20 or later) and Zod 4. Zod is an optional peer dependency.
- Types: `ValidateOptions`, `NationalIdErrorCode` and `NationalIdValidationResult`.
- The CLI command is now `egypt-natid`. `egyid` still works.
- CLI `filter` and `stats` accept one or more IDs instead of a JSON file.
- CLI `filter` options: `--gender`, `--region`, `--gov`, `--age-from` and `--age-to`.
- CLI `validate --json`, and `--no-checksum` for `validate` and `analyze`.

### Fixed

- About 9% of IDs could be rejected although they are genuine. The check digit rule is not officially published, and public implementations disagree when the remainder of the weighted sum modulo 11 is 0: some expect 1 and others 0. Both digits are now accepted in that case; before, only 1 was. A genuine ID could still break the rule, so when rejecting one is costly, pass `{ checksum: false }`, or use `validateDetailed()` and treat `INVALID_CHECKSUM` as a warning.
- `generateId()` no longer generates IDs with remainder 0, so they pass under both variants of the rule.
- Editing the `governorate` object returned by `parse()` changed the result of later calls.
- TypeScript projects that use ES modules get ES module type declarations.

### Changed

- `sanitize()` converts Persian digits instead of removing them.
- The package has no runtime dependencies: the CLI no longer uses `commander`. Some usage error messages have a different text; the exit codes are the same.
- The package declares Node.js 18 or later and `"sideEffects": false`, so bundlers can drop unused code.
- The package is smaller: no source maps and a single build of the CLI.

## 1.1.0 - 2026-12-25

### Added

- `birthDateISO` ("YYYY-MM-DD") in the result of `parse()`. It does not depend on the timezone, unlike `birthDate` after `JSON.stringify`.
- `mapWithAnalysis()` accepts arrays of strings or numbers and returns `{ nationalId, analysis }` for each valid item.
- LICENSE file and this changelog.

### Fixed

- Governorate code 31 (Red Sea, البحر الأحمر) was missing, so `validate()` rejected every ID issued with it.
- `isFromRegion()` is now case-insensitive, like `filter()`.
- `mapWithAnalysis()` no longer spreads string items into `{ 0: "3", 1: "0", ... }`.
- `generateId()` never returns a future birth date.
- CLI `filter` returned only minors when `--adult` was omitted. It now returns everyone.
- CLI `analyze`, `stats`, `filter` and `generate` print errors to stderr and exit with code 1.
- CLI `--version` prints the real package version.
- Wrong examples and commands in the README.

### Changed

- `generateId()` throws a `RangeError` for invalid options: a date that does not exist or is in the future, a year outside 1900 to today, an unknown governorate code or an unknown gender.
- CLI `filter --adult` accepts only `true` or `false`.
