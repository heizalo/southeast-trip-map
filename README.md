# Road Trips from North Augusta

A single-page trip planner: 37 stops (GA / SC / TN) on a Leaflet map, with filters, real drive times from North Augusta, Google/Apple Maps directions links, a "Visited" tracker, and KML/GPX export.

## Open it
- Just double-click `index.html` (works as `file://`), **or**
- `python3 -m http.server 8765` in this folder, then visit http://localhost:8765/index.html

Needs internet for the Leaflet library (unpkg) and OpenStreetMap tiles. "Visited" ticks are stored in the browser (localStorage) per browser/device.

## Files
- `index.html` – the page (no build step, no dependencies except Leaflet 1.9.4)
- `stops.js` – the data (`HOME` and `STOPS`); edit by hand
- `update_drive_times.py` – refreshes `drive_minutes` / `drive_miles` via the public OSRM API
- `original.html`, `stops_raw.json`, `stops_a.json`, `stops_b.json` – original page and source research data
- `shots/` – desktop and mobile screenshots

## Add a stop
1. Open `stops.js`, copy any object in `STOPS`, paste it before the closing `]`, and edit.
2. Required: unique `id`, `name`, `state`, `lat`, `lon`, `category`. Use `null` for unknown `hours`/`cost` (the card shows ⚠ unverified).
3. Known categories get colors; a new category gets a gray marker and its own legend/KML folder automatically.
4. Run `python3 update_drive_times.py --only-missing` to fill in drive time/miles for the new stop.

## Re-run drive times
```
python3 update_drive_times.py            # all stops (~1 s per stop)
python3 update_drive_times.py --only-missing   # only stops without an OSRM result
```
It calls `router.project-osrm.org` from `HOME` to each stop (1 s pause between calls) and rewrites `stops.js`. If a call fails, the stop falls back to the research worker's rough estimate (`drive_estimate`) and `drive_source` is set to `"estimate"` (card shows an "estimate" badge). macOS system Python has an old LibreSSL that can't handshake with OSRM; the script automatically falls back to `curl` in that case.

Note: OSRM's public demo server often gives longer times than the original estimates on mountain roads (e.g. Caesars Head 3 h 36 min vs the ~2 h 15 min estimate). Treat both as rough and check live traffic before leaving.

## Export
Header buttons download `north-augusta-trips.kml` (one folder per category) and `.gpx`. Import KML into Google My Maps (Create new map → Import) or open it on a Mac/iPhone for Apple Maps/Guides.

Info gathered Nov 2026 — verify hours before driving.
