# TASK1 — images for This week events (Athena)

Repo: /Users/sol/tripmap (GitHub Pages site, Sol's trip map). The "This week" tab lists local events from
`events/this_week.json` (+ `this_week.js` = `const EVENTS={...}`), produced by `events/scan_events.py`
(run weekly by `events/weekly_scan.sh`). Cards currently have NO images. Goal: give each event an image where one
can be found honestly, without touching the page markup.

## Owned files (you may create/edit)
- `events/event_images.py` (new), `events/images_cache.json` (new), `events/weekly_scan.sh` (add one step),
  `events/this_week.json` + `events/this_week.js` (regenerate via your script), `photos/events/` (new dir),
  `handoff/Athena.md` (your outbox), `events/TASK1.md` (leave as is).
- DO NOT edit `index.html`, `Southeast_Trip_Map.html`, `stops.js`, `add_stop.py`, `verify.mjs`, `publish.sh`
  (another worker is editing the page right now). Do not run publish.sh. Do not touch /Users/sol/nacs-chargers.

## What to build
`python3 events/event_images.py [--limit N] [--force]` reads `events/this_week.json`, and for every event sets:
- `image`: URL string or null
- `image_credit`: {"source": "event page" | "wikipedia" | "commons", "source_url": ..., "license": ..., "author": ...} or null

Resolution order, stop at first hit:
1. **Event page**: fetch `event.url` (curl with a desktop UA, 15 s timeout; on 403/JS-shell retry with headless Chrome
   `--dump-dom` the way scan_events.py `fetch()` does — reuse that function by importing scan_events, don't copy it).
   Take JSON-LD `image` (string or first of list, or `.url`), else `<meta property="og:image">`, else
   `<meta name="twitter:image">`. Reject images smaller than 200 px on either side (HEAD/partial GET + Pillow is
   fine if available, else accept), reject obvious logos/favicons/placeholder paths (`logo`, `favicon`, `default`,
   `placeholder`, `sprite`), reject generic site-wide images: if the SAME og:image URL comes back for 2+ different
   events on the same host it is the site banner, not the event → drop it for all of them.
   Store the absolute URL (hotlink, no re-hosting of third-party promo art) with credit source "event page".
2. **Venue photo** (Wikipedia / Wikimedia Commons, CC/PD only): search Wikipedia for the venue name + city
   (`venue`, `venue_city`), take the page's lead image if the title matches the venue; else Commons geosearch within
   150 m of `lat,lon` picking a photo whose filename/description mentions the venue name. Reuse helpers from
   `/Users/sol/tripmap/fetch_photos.py` (`api`, `imageinfo`, `title_match`, `toks`) by import. Download these to
   `photos/events/<venue-slug>.jpg` resized to max 800 px wide (Pillow if importable, else `sips -Z 800` on macOS),
   set `image` to the relative path `photos/events/<slug>.jpg` and the credit from imageinfo (license, author, URL).
3. Else `image: null`. Never invent a URL. No Google Images, no Facebook/Instagram, no scraping behind logins.

Caching: `events/images_cache.json` keyed by venue slug for venue photos and by event URL for og:images, with a
`checked_at`; skip anything checked within 14 days unless `--force`. Nominatim-style politeness: ≤ 1 request/s to
any one host, a proper `User-Agent: tripmap/1.0 (+https://heizalo.github.io/southeast-trip-map/)`.

Output: rewrite `events/this_week.json` with the added fields and regenerate `events/this_week.js` exactly the way
scan_events.py does (`'const EVENTS=' + json.dumps(out, ensure_ascii=False) + ';\n'`). Then add one line to
`events/weekly_scan.sh` right after the scan step so images are refreshed each week (non-fatal: a failure in
event_images.py must not block the publish; `|| echo "images: failed"`).

## Definition of done (also your progress steps)
1. Script runs end-to-end on the current 29 events, prints a table: title | venue | source (event page / wikipedia /
   commons / none) | image. Report the counts per source.
2. Spot-check: open 5 of the resulting image URLs/files yourself and confirm they show the event/venue, not a logo.
   Put a 3x3 contact sheet of up to 9 found images at `events/images_contact.jpg` (ffmpeg at
   /Users/sol/clipper/bin/ffmpeg, or Pillow).
3. `node -e "require('fs').readFileSync('events/this_week.js','utf8')"` loads and `python3 -c "import json;json.load(open('events/this_week.json'))"` parses; `git add` your owned files only; commit with subject `TASK: event images (og:image + venue Commons photos)`; do NOT push (the head publishes with the page change).

Write progress after each step to `/Users/sol/.hermes/state/workers/Athena.progress.json` =
{"name":"Athena","task":"tripmap event images","step":N,"total":3,"label":"...","updated":<unix time>} (write temp then rename).

## Report (handoff/Athena.md and your final message, plain English, short)
Counts per source, the table, which events got nothing and why (403, no og:image, banner image rejected, no Commons
match), paths of contact sheet and cache, commit hash, anything unverified. Mark your own work "unverified by head".
Run `unset PYTHONPATH` before python commands. python3 here is the system one; check `import PIL` before relying on it.
