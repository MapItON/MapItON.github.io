# Ontario public library coverage plan

The current reviewed snapshot contains **300 library locations across 31 public library systems**, in **34 physical municipalities and eight areas**. Coverage includes Toronto's original 100 branches, 137 additions in Hamilton, Peel, Halton, Ottawa and Waterloo Region, and 63 additions across all nine York and eight Durham municipal library systems. The source of truth is `data/library-coverage-reviewed.json` and the accepted branch manifests, not the fire-station municipality register.

## Next major areas

| Order | Area or systems | Work required |
| --- | --- | --- |
| 1 | London/Middlesex, Niagara and Windsor/Essex | Start with larger city systems, then county and township branches. Avoid duplicating county branches under each municipality served. |
| 2 | Kingston/Frontenac, Belleville, Quinte West, Peterborough, Guelph/Wellington and neighbouring systems | Record the system separately from the physical municipality; verify shared buildings and municipal boundary cases. |
| 3 | Northern city systems and remaining county/community libraries | Begin with Greater Sudbury, Thunder Bay, North Bay, Sault Ste. Marie and Timmins; continue through the remaining public systems and community libraries. |
| 4 | Provincial reconciliation and refresh | Compare all public systems with a current provincial directory, recheck replacements, temporary service sites and closures, and audit remaining gaps before claiming Ontario-wide coverage. |

York and Durham's current fixed branches were reviewed on 30 December 2026. Their six excluded directory entries are pickup-only, vending or mobile services. This scope does not claim to map every library service access point, or complete Ontario-wide coverage.

## Review rules

1. Use the current official library-system directory to establish physical service locations and operating arrangements. Record source and review date.
2. Include public branch locations, their temporary replacements, public library studios and scheduled satellite branches with clear service notices. Exclude lockers, mobile stops, StoryWalks, administration-only sites and unrelated school/academic libraries. A public library branch sharing a school building is still a public branch.
3. Record operator/system and physical municipality separately. A postal city does not establish the municipal boundary. Do not mark fire-station coverage reviewed when adding a library.
4. Prefer reusable municipal points or the library's current published branch map. Otherwise save geocoder candidates, manually accept an exact address or uniquely identified venue, and label the pin as address-based. Reject road centroids, wrong streets and wrong municipalities.
5. Keep a closed branch and its temporary replacement from being shown as two operating branches. Preserve notices for renovation and scheduled access; direct people to official details for current hours.
6. Keep expected system counts and frozen directory/map fields. Changed counts, civic addresses, source IDs or positions must trigger review. Source refreshes never approve publication by themselves.
7. Run data checks, production build, cross-layer regression checks and in-app browser verification before publishing only to the MapItON repository.

## Current batch

The [major-regions report](library-import-2026-12-30-major-regions.md) records the first 13 added systems. The [York and Durham report](library-import-2026-12-30-york-durham.md) records the next 17 systems, all 63 additions and the map-pin limitations. The app remains static: research snapshots and scripts stay in the repository, while the client downloads only normalized library records. A backend is not required for this dataset.
