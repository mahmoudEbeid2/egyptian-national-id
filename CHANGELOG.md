# Changelog

## Unreleased

### Added

- `validate()`, `parse()` and every helper that takes an ID accept Arabic-Indic (٠-٩) and Persian (۰-۹) digits and surrounding whitespace. `parse()` returns the ID with Western digits.
- `validate()` and `parse()` take an optional second argument: `checksum` (set it to `false` to skip the check digit) and `referenceDate` (the date used as "today" for the age and the future-date check).
- `validateDetailed()` returns the data, or an error code with an English and an Arabic message.
- `safeParse()` returns the analysis or `null` and never throws.
- `genderAr` ("ذكر" or "أنثى") in the result of `parse()`.
- `mask()` hides the serial and check digits for logs and UI.
- `GOVERNORATES` and `getGovernorate()`.
- `egypt-natid/zod` with `egyptianNationalId()`, a schema for Zod 3 (3.20 or later) and Zod 4. Zod is an optional peer dependency.
- Types: `ValidateOptions`, `NationalIdErrorCode` and `NationalIdValidationResult`.

### Changed

- `sanitize()` converts Persian digits instead of removing them.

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
