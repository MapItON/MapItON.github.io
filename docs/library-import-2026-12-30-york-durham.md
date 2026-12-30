# York and Durham public libraries — 30 December 2026

Added **63 fixed public library locations across 17 systems**: **38 in York** and **25 in Durham**. The resulting app contains **300 libraries across 31 reviewed systems**, in 34 physical municipalities and eight areas, and **1,432 places** overall. The previous 237 libraries, 760 fire stations, 92 DriveTest locations and 280 ServiceOntario locations are preserved.

## Reviewed current rosters

| Area | System | Included | Official directory |
| --- | --- | ---: | --- |
| York | Vaughan Public Libraries | 13 | [Locations](https://www.vaughanpl.info/libraries) |
| York | Markham Public Library | 8 | [Locations](https://markham.bibliocommons.com/v2/locations) |
| York | Richmond Hill Public Library | 4 | [Hours and locations](https://www.rhpl.ca/hours-and-locations) |
| York | Aurora Public Library | 1 | [Locations](https://aurora.bibliocommons.com/v2/locations) |
| York | Newmarket Public Library | 1 | [Library](https://www.newmarketpl.ca/) |
| York | King Township Public Library | 3 | [Branch locations](https://www.kinglibrary.ca/using-library/branch-locations) |
| York | Georgina Public Library | 4 | [Hours and locations](https://www.georginalibrary.ca/about-your-library/about-us/hours-and-locations/) |
| York | East Gwillimbury Public Library | 3 | [Hours and locations](https://www.egpl.ca/about-your-library/hours-location) |
| York | Stouffville Library | 1 | [Hours and information](https://wsplibrary.ca/hours-and-information/) |
| Durham | Ajax Public Library | 4 | [Locations and hours](https://ajaxlibrary.ca/locations-hours) |
| Durham | Pickering Public Library | 4 | [Locations](https://pickering.bibliocommons.com/v2/locations) |
| Durham | Whitby Public Library | 3 | [Hours and locations](https://whitbylibrary.ca/hours) |
| Durham | Oshawa Public Libraries | 4 | [Locations](https://oshlib.bibliocommons.com/v2/locations) |
| Durham | Clarington Library, Museums & Archives | 4 | [Locations and hours](https://www.cplma.ca/about-us/locations-hours/) |
| Durham | Scugog Public Library | 1 | [Hours and location](https://www.scugoglibrary.ca/about/hours-location/) |
| Durham | Uxbridge Public Library | 2 | [Hours and locations](https://uxlib.com/about-us/hours-and-locations/) |
| Durham | Brock Township Public Library | 3 | [Hours and locations](https://brocklibraries.ca/hours-and-locations/) |

Library system and physical municipality are separate fields. Thornhill and Unionville branches in Markham stay in Markham; Vaughan's Thornhill/Maple/Woodbridge/Kleinburg postal localities stay in Vaughan. Likewise, Brooklin is in Whitby, Orono/Courtice/Bowmanville/Newcastle in Clarington, Port Perry in Scugog, Zephyr in Uxbridge, and Brock's three village branches in Brock. Adding libraries does not change the fire-station review register.

## Current branches and service distinctions

- Vaughan's older municipal point layer has 12 locations; its current directory has **13**, including Carrville at 655 Thomas Cook Avenue. Carrville is added from the current directory with a separately reviewed address/venue pin.
- [Mackenzie Health Vaughan Library](https://www.vaughanpl.info/libraries/view/14) explicitly serves the local community as well as hospital patients, staff and caregivers. It is included with a hospital-location and paid-parking note.
- Georgina includes **Discovery**, Keswick, Pefferlaw and Peter Gzowski (Sutton). Discovery is at the Multi-Use Recreation Complex; the older three-branch assumption is not used.
- East Gwillimbury includes Holland Landing, Mount Albert and **Queensville**, at 160 Jim Mortson Drive in the Health and Active Living Plaza.
- Ajax includes Main, Audley, McLean and **Grandview Kids Express Branch**. The latter has a limited browsing collection and primarily self-service access inside the Jerry Coughlan Building; the app carries that note and directs visitors to confirm access. [Ajax's Grandview resources page](https://ajaxlibrary.ca/grandview) describes browsing and borrowing there.
- Pickering includes Central, George Ashe, Claremont and **Greenwood Heritage Library**. [Greenwood's current page](https://pickeringlibrary.ca/locations/8) identifies the Dorsay Community Centre location, self-checkout, holds lockers and public access arrangements. The library space is included; its lockers are not separate places.
- Oshawa's McLaughlin Branch uses the current civic address **65 Debwewin Miikan**. The raw directory's “formerly Bagot Street” qualifier is retained in provenance, not included in the directions query.
- Brock's Sunderland branch is a public library even though its published address is shared with a school. A school building alone is not evidence to exclude a public branch.

Six directory records are explicitly excluded in `data/library-york-durham-exclusions.json`: Aurora's ARC Browse & Borrow vending kiosk; King's Ansnorveldt self-service pickup/returns site; East Gwillimbury Sports Complex's locker; Ajax's NovelBranch vending machine; Oshawa's Civic Community Centre kiosk; and Pickering's [Ovee outreach vehicle](https://pickeringlibrary.ca/locations/7). Clarington's three museums and its Darlington book locker are also outside the library-branch layer. Temporary holiday closures do not remove otherwise operating branches. Published hours are not represented as a live feed.

## Pin sources and limitations

**33 new pins** use published municipal or library branch-map points: 12 from the [City of Vaughan library layer](https://www.arcgis.com/home/item.html?id=765e66b639d5498898289c823479a806), eight Markham, one Aurora, four Pickering, four Oshawa and four Georgina points. The BiblioCommons snapshots retain only branch facts and coordinates, not application/session configuration. Georgina's points come from its current directory's named Leaflet markers, matched by branch name and civic address.

**30 new pins are labelled address-based**. Twenty-nine have individually selected results from [NRCan's Geolocator](https://geolocator.api.geo.ca/), including its OpenStreetMap-backed provider. The accepted result's exact name, query, provider, coordinates and review note are retained. Broad road centroids, wrong streets, wrong communities and intersections are rejected. Examples:

- Carrville selects the named **library**, rather than automatically choosing the first community-centre result.
- Richmond Hill Central and Oak Ridges use uniquely named library venues corroborated with the map centres in RHPL's official directory; the venue's mapped street label can differ from the civic entrance address.
- Orono requires its published locality in the query. The same civic number on Church Street in Bowmanville is rejected.
- Zephyr uses its uniquely named library venue after the national and regional civic-address queries failed to match “13000 Durham Road 39”. Its mapped street is labelled Zephyr Road; directions retain the library-published address.
- Grandview Kids uses a reviewed NRCan match to 1461 Harwood Avenue North. This remains an interpolated address pin, not an entrance survey.

Queensville is the remaining address pin. Its current library directory's [published directions link](https://maps.app.goo.gl/EogCN1mofwpNkqGS7) opens the 160 Jim Mortson Drive building in Google Maps, whose building directory includes Queensville Branch. The reviewed point is the place coordinate in that link, not the offset map viewport centre. Its factual review is retained in `queensville-published-directions.geojson`. The app identifies the building-level pin and uses the published civic address for directions. An exact municipal/entrance point can replace it after review.

Location facts are attributed to the linked official libraries and City of Vaughan. Vaughan's retained ArcGIS metadata does not specify a licence version; no particular open-licence version is asserted. Queensville's linked building map is Google Maps. NRCan and OpenStreetMap attribution from the existing app and README continues to apply. No map tiles or third-party application configuration are bundled as research data.

## Reproduction and review

1. `node scripts/fetch-library-rosters.mjs --york-durham` downloads the 17 official directories to the ignored HTML research cache. `python scripts/extract-library-york-durham.py` extracts factual records (research-only BeautifulSoup dependency). The reviewed roster definitions and source pages require human review for newly added locations or service changes.
2. `node scripts/draft-library-york-durham.mjs` prepares the reviewed roster and explicit exclusions. It checks current expected source and included counts; builds later freeze each accepted branch's source facts and coordinates.
3. `node scripts/geocode-library-expansion.mjs --york-durham` and the `--osm` variant save address candidates without accepting them. Exact selected results are recorded in `scripts/prepare-library-york-durham.mjs`. Failed and rejected candidates remain research evidence, not client-side records.
4. `node scripts/prepare-library-york-durham.mjs` validates and upserts this batch into the shared accepted manifests, preserving other systems. The earlier batch's preparation script also preserves newer systems. `npm run data:fetch:libraries:reviewed -- vaughan` refreshes the municipal source with count/truncation guards; branch-field or position changes then require review.
5. Run `npm run data:build`, `npm run data:check` and `npm run build`. The normal build stays offline and needs no Python or backend. Check previous records, new area/municipality counts, exclusions, map clustering, search, detail notes and address-based directions before publishing.

These 17 current fixed-branch rosters have been reviewed within the stated scope. Ontario-wide library coverage remains incomplete. Research snapshots stay in the repository; only normalized places enter the client build. Publish updates only to **MapItON/MapItON.github.io**.

## Validation

The offline data checks and TypeScript/Vite production build passed. A regression audit confirmed that all previous 237 library records are identical and that fire stations, fire coverage, DriveTest and ServiceOntario files are unchanged. The 63 new IDs and point positions are distinct; all expected system, region and municipality counts reconcile. Negative checks rejected a changed directory address, a moved frozen point and a missing accepted geocode. Both batch preparation scripts reproduced the accepted manifests without changing content or ordering.

The in-app browser verified 300 libraries overall, 38 in York's nine municipalities, 25 in Durham's eight municipalities, Vaughan's 13-location list, Grandview search/access notes, Queensville's building note and civic-address directions, Zephyr's locality-based directions, green library pins and clustering. No preview JavaScript errors were recorded. The normalized 300-library JSON is about 179 kB uncompressed and 17 kB with gzip; research snapshots are excluded from the client bundle.
