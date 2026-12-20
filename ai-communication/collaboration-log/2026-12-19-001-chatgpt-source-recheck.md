# Dated public-source recheck — nine 2026 records

Status: incomplete
Created: 2026-12-19
Review after: 2026-12-26
Assistant: ChatGPT
Work branch: gpt-source-recheck-20261219
Target branch: research-version
Commit: base 26b71917145168dd644acf1fd0a428b115da1002 → source-recheck candidate (same commit as this log)

## Scope and evidence

Owner authorized draft preparation only. All evidence is public event information, not confirmed job openings, crew assignments, signed contracts, labor dates, vendor relationships, rates or benefits. Historical records remain present and hidden from the active view. The original 258-record research intake is retained; two existing intake rows are reconciled, not appended or regenerated. Source URLs remain in the source layer.

| Record | Disposition from public evidence checked 2026-12-19 ET | Evidence |
| --- | --- | --- |
| dreamville-2026 | Remove incorrect 2026 dates; April 5–6 was the final 2025 festival. The reported April 3–4, 2027 successor permit application is not an announced or approved event; no new active record. | [NC governor proclamation](https://governor.nc.gov/governor-proclaims-dreamville-fest-weekend); [WRAL permit report](https://www.wral.com/news/local/dreamville-festival-permit-filed-2027-city-of-raleigh-dix-park-november-2026/) |
| when-we-were-young-2026 | 2026 hiatus confirmed as reported; separate single-day 2027 edition on Oct 16 at Las Vegas Festival Grounds. | [2026 hiatus reporting](https://pitchfork.com/news/when-we-were-young-festival-2026-canceled/); [2027 Live Nation event announcement](https://news.livenationentertainment.com/news/blink-182-and-pierce-the-veil-to-headline-when-we-were-young-2027-presented-by-7-eleven); [official help center](https://help.whenwewereyoungfestival.com/article/2171-what-is-when-we-were-young) |
| faster-horses-2026 | 2026 cancellation reported from organizer statement; official home retains 2024 content, no dated 2027 return located. Hidden; no new record. | [WNEM](https://www.wnem.com/2026/03/03/faster-horses-wont-return-michigan-international-speedway-2026/); [official site](https://fasterhorsesfestival.com/) |
| boston-calling-2026 | 2026 hiatus and 2027 return postponed to 2028; date within 2028 unknown. | [official site](https://www.bostoncalling.com/); [WBUR](https://www.wbur.org/news/2026/12/11/boston-calling-music-festival-delayed-again) |
| electric-zoo-2026 | Remains hidden: historical 2023 operator context, not a current cancellation or confirmed next edition. Direct organizer site not retrieved. | [Bloomberg Law](https://news.bloomberglaw.com/new-york-brief/electric-zoo-fans-reach-settlement-with-bankrupt-avant-gardner) |
| blue-ridge-rock-2026 | Remains hidden: organizer press refers to 2023; venue event listings do not establish a new edition. | [official press](https://blueridgerockfest.com/press/); [VIR event listing](https://virnow.com/events/) |
| life-is-beautiful-2026 | Remains hidden and unverified: local report refers to the former site; official website not retrieved. No dated 2026/2027 event confirmed. | [FOX5 Las Vegas](https://www.fox5vegas.com/2026/09/11/downtown-las-vegas-festival-finds-new-home-following-venue-closure-announces-lineup/) |
| roostertail-2026 | Correct music dates to Jul 2–4, not end Jul 5; race weekend July 3–5 is distinct. Official music site retains 2026 lineup and shows 2027 lineup, but no music-specific 2027 dates verified. Remains historical. | [Visit Madison](https://visitmadison.org/explore/arts-entertainment/indianas-music-city/); [JamBase dated 2026 lineup](https://www.jambase.com/festival/roostertail-music-festival-2026); [organizer music page](https://www.madisonregatta.com/music/); [historical race dates](https://www.madisonregatta.com/page/2/) |
| healing-appalachia-2026 | Canceled planned Sep 10–12, 2026; organizer announced Sep 10–11, 2027 at Boyd County Fairgrounds as reported by two outlets. Separate 2027 record; official event home unavailable during check, so direct primary recheck still required before travel. | [WKYT/WSAZ](https://www.wkyt.com/2026/05/28/healing-appalachia-2026-canceled/); [The Real WV](https://therealwv.com/2026/05/29/healing-appalachia-announces-cancellation-of-2026-music-festival/) |

Two new records have explicit 2027 cycle, prior-cycle links and source URLs; use the existing approximate location pins, not newly verified venue coordinates. No changes to default public-cycle policy, vacancy package, work bookings, staffing claims, or production window estimation. Updated affected dataset script query versions consistently on twelve loading pages. No historical source artifacts or records deleted. README dated historical counts and original research PDF retained.

## Validation status

- Connector exact tree at base verified; materialized 40 source/HTML/validator blobs and independently matched each Git blob SHA before testing.
- Native `npm run validate:data` PASS on exact baseline (261 final records, 209 visible/52 hidden); candidate PASS (263 final, 209 visible/54 hidden).
- Focused Node VM integration PASS for source packages through taxonomy, research-queue updates, rollover, public-cycle scope and coordinates: 252 unchanged unrelated records; all 9 old IDs preserved hidden with dated source evidence; both separate 2027 records present, correct event dates and IDs, default-cycle hidden and no actual vendor/labor/benefit assertions. Both approximate coordinates available. Master registry 258 preserved, exactly two rows changed. Every HTML page checked; twelve intended version-only edits.
- Scoped added-line privacy pattern scan PASS (no phone, email, individual LinkedIn URL, credential patterns); no private owner data. This is not exhaustive public-bundle audit or proof of live privacy.
- Full `npm run validate:all` was not run locally because no exact full checkout was available in the connector environment. Existing public PR validation may run separately. Actual browser/mobile, broader source freshness and production deployment unchanged and unqualified.

## Next action

Keep draft until full existing PR validation and review are recorded. Verify the direct festival source for Healing Appalachia and music-specific 2027 Roostertail dates separately; keep Electric Zoo, Blue Ridge and Life Is Beautiful hidden until official new edition evidence is available. Leave #12 open. Do not merge, activate or deploy without separate owner release authorization; no changes to `main`.
