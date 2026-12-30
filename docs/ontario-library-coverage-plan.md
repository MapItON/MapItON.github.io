# Ontario public library coverage plan

The current reviewed snapshot contains **237 library locations across 14 public library systems**, in **17 physical municipalities and six areas**. Coverage includes Toronto's original 100 branches plus 137 additions in Hamilton, Peel, Halton, Ottawa and Waterloo Region. The source of truth is `data/library-coverage-reviewed.json` and the accepted branch manifests, not the fire-station municipality register.

## Next major areas

| Order | Area or systems | Work required |
| --- | --- | --- |
| 1 | York Region | Review Vaughan, Markham, Richmond Hill, Aurora, Newmarket, King, Georgina, East Gwillimbury and Whitchurch-Stouffville separately. Reconcile current branch directories and reusable municipal points. |
| 2 | Durham Region | Review Ajax, Pickering, Whitby, Oshawa, Clarington, Scugog, Uxbridge and Brock. Treat new or replaced branches explicitly. |
| 3 | London/Middlesex, Niagara and Windsor/Essex | Start with larger city systems, then county and township branches. Avoid duplicating county branches under each municipality served. |
| 4 | Kingston/Frontenac, Belleville, Quinte West, Peterborough, Guelph/Wellington and neighbouring systems | Record the system separately from the physical municipality; verify shared buildings and municipal boundary cases. |
| 5 | Northern city systems and remaining county/community libraries | Begin with Greater Sudbury, Thunder Bay, North Bay, Sault Ste. Marie and Timmins; continue through the remaining public systems and community libraries. |
| 6 | Provincial reconciliation and refresh | Compare all public systems with a current provincial directory, recheck replacements, temporary service sites and closures, and audit remaining gaps before claiming Ontario-wide coverage. |

The initial GIS discovery includes unreviewed York and Durham candidates. They are research records, not accepted libraries or proof of complete coverage.

## Review rules

1. Use the current official library-system directory to establish physical service locations and operating arrangements. Record source and review date.
2. Include public branch locations, their temporary replacements, public library studios and scheduled satellite branches with clear service notices. Exclude lockers, mobile stops, StoryWalks, administration-only sites and unrelated school/academic libraries. A public library branch sharing a school building is still a public branch.
3. Record operator/system and physical municipality separately. A postal city does not establish the municipal boundary. Do not mark fire-station coverage reviewed when adding a library.
4. Prefer reusable municipal points or the library's current published branch map. Otherwise save geocoder candidates, manually accept an exact address or uniquely identified venue, and label the pin as address-based. Reject road centroids, wrong streets and wrong municipalities.
5. Keep a closed branch and its temporary replacement from being shown as two operating branches. Preserve notices for renovation and scheduled access; direct people to official details for current hours.
6. Keep expected system counts and frozen directory/map fields. Changed counts, civic addresses, source IDs or positions must trigger review. Source refreshes never approve publication by themselves.
7. Run data checks, production build, cross-layer regression checks and in-app browser verification before publishing only to the MapItON repository.

## Current batch

The [30 December import report](library-import-2026-12-30-major-regions.md) records all 13 new systems, selected sources and corrections. The app remains static: research snapshots and scripts stay in the repository, while the client downloads only normalized library records. A backend is not required for this dataset.
