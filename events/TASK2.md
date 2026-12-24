# TASK2 — venue images from the open web (Athena)

Follow-up to TASK1 (read it and `events/event_images.py` first). Current result: 14/29 events have an image; the 15
misses are venues like Savannah River Brewing Co, Aiken County Farmers Market, Southbound Smokehouse, Govan's,
Market On Main (403), Ikonz. Sol wants EVERY event to have an image, sourced from images already online.

Owned files: same as TASK1 (`events/event_images.py`, `events/images_cache.json`, `events/this_week.json/.js`,
`photos/events/`, `handoff/Athena.md`). Still do NOT edit `index.html`, `stops.js`, `verify.mjs`, `publish.sh`;
do not run publish.sh; do not push. Another worker edits the page concurrently.

## Add these resolution layers AFTER the existing event-page and Wikipedia/Commons layers, in this order
3. **Venue homepage**: derive the venue's own site — `event.urls[*].url`, `event.url`'s origin, or the
   `venues_cache.json` entry; fetch the homepage (reuse scan_events.fetch; headless `--dump-dom` on 403/JS shell).
   Take og:image / twitter:image / JSON-LD `image` of the ORGANIZATION or LocalBusiness, else the largest `<img>`
   (by width/height attributes or `srcset` widest candidate) that is not a logo/icon/sprite/svg and is >= 400 px
   wide. Hotlink the absolute URL, credit `{"source": "venue site", "source_url": homepage}`. Cache per venue slug.
4. **Openverse** (CC-licensed photos, free, no key): `https://api.openverse.org/v1/images/?q=<venue name> <city>&license_type=commercial,modification&page_size=10`
   — accept a result only if the title/tags contain all significant tokens of the venue name (photos.toks logic).
   Download to `photos/events/<slug>.jpg` (max 800 px) with full credit (license, creator, foreign_landing_url).
5. **Flickr CC** (optional; only if `~/.secrets/flickr/api_key` exists — it does not today; skip silently).
6. **DuckDuckGo image search** as the last resort (`https://duckduckgo.com/?q=... &iax=images&ia=images` → obtain the
   `vqd` token from the HTML, then `https://duckduckgo.com/i.js?l=us-en&o=json&q=<venue name> <city> <state>&vqd=<vqd>&f=,,,,,&p=1`).
   Pick the first result whose `title`/`url` host relates to the venue (venue name tokens in title, OR the image
   host == the venue's own domain, OR host in a known venue-listing set: yelp, tripadvisor, untappd, facebook cdn
   fbcdn, instagram cdn — these are fine to HOTLINK but never download/re-host). Store the image URL as `image`,
   credit `{"source": "web", "source_url": result.url (the page it came from), "license": "unknown"}`. Prefer
   landscape images >= 600 px wide (`width`/`height` in the result). Be polite: 1 req/s, desktop UA.
   Every event with `image_credit.source == "web"` must have `image_verify: true` (the URL answered 200 with an image
   content-type on a HEAD/GET-range check) — drop it otherwise.
7. Only if everything fails: `image: null` (the page will fall back to a map snapshot later).

Keep the existing dedupe rule (same image for 2+ different venues on a host = banner → reject), extend it to the new
layers. Different events at the SAME venue may share the venue image — that is expected.

## Definition of done
1. `python3 events/event_images.py --force` runs clean; print the table and counts per source. Target: 29/29 non-null.
2. Contact sheet of ALL found images (`events/images_contact.jpg`, 6 per row, each tile labelled with venue name;
   Pillow if `import PIL` works, else ffmpeg at /Users/sol/clipper/bin/ffmpeg + drawtext). View it yourself and
   replace any tile that is a logo, a map, a person's portrait or unrelated by moving to the next candidate
   (add a `--reject <venue-slug>` flag that blacklists the current URL in the cache and re-resolves that venue).
3. `this_week.json` / `.js` regenerated and parse; commit owned files only: `TASK: event images layer 2 (venue site, Openverse, web search)`; do not push.

Progress file `/Users/sol/.hermes/state/workers/Athena.progress.json` {"name":"Athena","task":"tripmap event images 2","step":N,"total":3,...} after each step (write temp then rename; if the path is not writable, say so and continue).
Report in `handoff/Athena.md` (append a TASK2 section): counts per source, which venues went to the web-search layer, the contact sheet path, commit hash, anything unverified. `unset PYTHONPATH` before python.
