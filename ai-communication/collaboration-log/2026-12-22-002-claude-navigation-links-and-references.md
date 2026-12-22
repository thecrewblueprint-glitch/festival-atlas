# Shared navigation, record links, and broken references

Status: complete
Created: 2026-12-22
Review after: 2027-01-05
Assistant: Claude
Work branch: claude/magical-meitner-g5s2mj
Target branch: research-version
Commit: the two commits that end with this log, based on eab008d

## Scope

- One static header on every page; `site-footer.js` no longer rewrites it. Paused Work Run Builder is no longer advertised.
- Event, employer, and local details link to each other through `AtlasLinks`. Filters and open records live in the address.
- `assets/festival-modal-public-safe.js` deleted; core shows only confirmed event contacts.
- The displayed month follows `startDate`. Stored `month` values (Lollapalooza Chicago, Hinterland, Newport Jazz) were not edited.
- 21 branch-research rows and 4 master-list rows now point to the matching record. No date, vendor, or source changed.
- Ten IATSE locals no longer appear under Washington, Virginia, or Kansas because of a longer place name.
- Added `tools/query-atlas.js` and reference checks in `tools/validate-data.js`.

## Known gaps

- Stagecoach 2027 and Sonic Temple 2027 are in the master list, but no 2027 opportunity record exists. Both rows still point to the 2026 record.
- CRSSD has a spring record only; `research/research-batch-006-recurring-edm-insomniac-style-targets.md` asks for a separate fall record.
- About 80 `publicLeads` entries match no employer record. None was guessed.

## Validation status

`npm run validate:all` passed. A Chromium pass at 1280 px and 390 px (109 checks: filters, reset, dialogs, saves, schedule, deep links, offline, upgrade from the live service worker) passed. Not checked: Safari, Firefox, screen readers, measured colour contrast.

## Next action

Review and merge into `research-version`, then confirm the live site picks up `atlas-shell-v8`.
