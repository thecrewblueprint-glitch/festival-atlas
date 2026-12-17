Status: incomplete
Created: 2026-12-17
Review after: 2026-12-18
Assistant: ChatGPT
Work branch: gpt-offline-cache-isolation-20261217
Target branch: research-version
Commits: d38b6a69a8af4a4b12867e4ac63d1cb1eb1ed02f..cb093f52ae5a7c3bd682acf35eed7bbc764e602d

## Scope

Existing issue #12 offline/PWA qualification. Prevent network error responses from replacing working cached pages, scope reads and old-version cleanup to Atlas cache names, await cache writes while preserving successful network responses on quota failures, and return an explicit 503/no-store notice for uncached offline documents. Preserve precache resource list, versioned asset keys and root-only home fallback. No publication, personal data, source expansion, or production deployment.

## Validation status

Native Node 22.16.0, exact original sw.js blob 93885f09d1663428984130646ab222a81a5093c9: 4/11 pass (7 negative-control failures). Exact candidate sw.js blob 4b564b029a9ea90e49fe648a8047e0c6ecd50f08 and tools/test-service-worker.cjs blob f326dece5be247cc03654106b40877dce086443d: 11/11 pass via npm run validate:service-worker; node --check succeeds. Package blob 88de1dd0a14677c43e43e174ce2bd4167faeaa22 adds the new gate to validate:all without weakening existing gates. Synthetic HTTP/cache/browser-lifecycle APIs; no live browser cache mutated. Exact remote readback confirmed after correcting a first branch-only transcription mismatch. Full validate:all not executed locally because private/public repository clone is unavailable from this test environment; actual browser and phone qualification pending.

## Next action

Review the proposed diff and full accepted-head validation; independently exercise actual browser offline navigation and mobile controls. Do not merge or deploy without applicable release authority. Keep issue #12 open for remaining data provenance, freshness, device and acceptance requirements.
