# Issue #12 offline shell, PWA and mobile audit fixes

Status: incomplete
Created: 2026-12-05
Review after: 2026-12-19
Assistant: Claude
Work branch: local patch based on research-version 89d4d64 (no existing PR branch for #12; not pushed)
Target branch: research-version
Commit: see patch header (local commit on top of 89d4d64)

## Findings (exact research-version 89d4d64)

- `sw.js` precached stale asset tags (`atlas.css?v=atlas7`, `atlas-core-v2.js?v=multi30`, `site-footer.js?v=footer14`) while pages request `atlas10`, `multi34`, `footer22`, and did not precache the home page stylesheets at all. Cache keys include the query string, so a phone that visited once and then went offline got an unstyled home shell.
- `index.html` (the manifest `start_url`), `market.html` and `workspace.html` did not link `manifest.json`.
- `atlas-v3-home.css` was requested as `v3-3` on the home page but `v3-2` on market, workspace and employers; the cache-version validator only covered scripts.
- `tools/validate-static-app.js` required the retired `Branch: research-version` collaboration-log field, so a log written to the current AGENTS.md section 6 format failed validation.

## Changes

- Precache list updated to the current tags plus home stylesheets; `CACHE_VERSION` bumped to `atlas-shell-v4`.
- Manifest link added to the three pages; `atlas-v3-home.css` set to `v3-3` everywhere.
- Validator now checks stylesheet cache-version consistency, stale or missing service-worker precache entries for the home shell, the home manifest link, and accepts `Work branch:` + `Target branch: research-version` as well as the historical field.
- No data records, labor discovery, historical logs or public copy changed.

## Validation status

`npm run validate:all` run twice on the patched tree (exit 0 both). Playwright (Chromium, iPhone 13 profile, origin served with Cache-Control: no-store and stopped before the offline phase so only the service worker can answer): unpatched first-visit-then-offline home shell served 0/3 local stylesheets/scripts; patched served 3/3 in both runs. After two controlled visits both trees serve 73/73 Opportunities assets offline. 10 pages rendered with 0 horizontal overflow and 0 console/page errors; state filters on Opportunities and Map (51 options) changed results without errors; manifest linked on 10/10 sampled pages after the patch (7/10 before). The unpatched validator passes the stale tree; the patched validator reports 6 failures against the original `sw.js` (negative check).

## Next action

Owner/agent with branch authority: create a work branch from current research-version, apply this patch, open a PR targeting research-version, and review. Not merged, not deployed.
