# Browser-verified data wiring fixes

Status: complete
Created: 2026-12-22
Review after: 2027-01-05
Assistant: Claude
Work branch: claude/magical-meitner-g5s2mj
Target branch: research-version
Commit: same commit as this log, based on 7c81f4d

## Scope

Every root page was loaded in Chromium at 1280 px and 375 px, and rendered counts were compared with counts computed from the data files (25 upcoming records on 2026-12-22). No event date, source URL, employer fact, or record was changed.

- IATSE, Matrix, and Schedule rendered an empty content region; the runtime now renders every page it owns.
- `site-footer.js` rebuilds `.navInner`, which removed the Employers filters nested inside it; they now sit beside it.
- Eight pages omitted ten upcoming 2027 records because the runtime depended on `public-cycle-scope.js` being loaded; a cycle year after 2026 is now sufficient.
- Reset on Calendar and Map cleared the controls without redrawing. Text search redrew on blur and swallowed the next click.
- Sources dropped a record's own status source when route research added others.
- Department detail listed an event once per research batch, and older company slugs did not resolve to the employer record.
- "Active festivals" and Market totals counted ended events; they now count upcoming records and are labelled so.
- The analytics page opened festival details without the public-safe modal filter used elsewhere.
- `production-branches.js` had two cache tags; the footer injected a second copy of the map overlay under a third tag.

## Validation status

`npm run validate:all` passed locally, including the new `validate:page-rendering`. A Chromium run of filters, search, saves, modals, calendar, map, deep links, and service-worker upgrade/offline passed. Browser scripts are not stored in this repository.

## Next action

Owner decision: the shared banner and navigation still invite visitors to build a run in Plan Work, while `workspace.html` states that feature is paused.
