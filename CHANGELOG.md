# Changelog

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
