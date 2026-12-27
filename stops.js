/*
 * TRIP STOPS — edit me by hand.
 *
 * HOW TO ADD A STOP: copy any object in STOPS below, paste it at the end (before the closing ]),
 * and change the fields. Required: id (unique lowercase slug), name, state ('GA'|'SC'|'TN'),
 * lat, lon, category. Category is free text, but known ones get a color/legend entry
 * (Food & Drink, Event, State Park, Hike/Nature, Historic, Scenic Overlook, Beach/Coast);
 * anything new gets a gray marker. Optional (use null if unknown — card shows an
 * "unverified" tag when hours or cost are null): town, address, description, highlights[],
 * hours, cost, website, phone, best_time, tips[], source_urls[].
 * Set visited:true to pre-mark a stop (the page also remembers ticks in the browser).
 * Then run `python3 update_drive_times.py --only-missing` to fill drive_minutes / drive_miles
 * from OSRM (drive_estimate is the research worker's rough guess, used only as a fallback;
 * drive_source says which one 'drive_minutes' came from).
 * Data gathered Nov 2026 — verify hours before driving.
 */
const HOME = {name:'North Augusta, SC', lat:33.5018, lon:-81.9651};

const STOPS = [
  {
    "id": "three-star-vineyard-and-orchard",
    "name": "Three Star Vineyard and Orchard",
    "town": "Johnston, SC",
    "state": "SC",
    "address": "172 Holmes Pond Rd, Johnston, SC 29832",
    "lat": 33.78531,
    "lon": -81.79806,
    "category": "Food & Drink",
    "description": "Family vineyard and orchard in Edgefield County with a tasting room and events. A short, easy drive from North Augusta for wine and local produce.",
    "highlights": [
      "Wine tasting",
      "Orchard and vineyard grounds",
      "Special events"
    ],
    "hours": "Normal business hours; check site for current days",
    "cost": "Tasting fees vary; not verified",
    "website": "http://threestarvando.com",
    "phone": "(803) 275-3200",
    "best_time": "Weekends/harvest season; call ahead",
    "tips": [
      "Reservations highly encouraged on Saturdays and special events"
    ],
    "drive_estimate": "40 min",
    "drive_minutes": 46,
    "drive_miles": 24.0,
    "drive_source": "osrm",
    "source_urls": [
      "http://threestarvando.com",
      "https://m.yelp.com/biz/three-star-vineyard-johnston"
    ],
    "visited": false,
    "photo": "https://img1.wsimg.com/isteam/ip/8d1e7a7a-a063-4572-89c9-0bc998caa63e/20190805_194159_Original.jpeg",
    "photo_credit": {
      "source": "threestarvando.com",
      "source_url": "https://threestarvando.com/"
    }
  },
  {
    "id": "jumpingoat-coffee-roasters-tasting-room",
    "name": "JumpinGoat Coffee Roasters & Tasting Room",
    "town": "Cleveland, GA",
    "state": "GA",
    "address": "2404 Helen Hwy, Cleveland, GA 30528",
    "lat": 34.63227,
    "lon": -83.74637,
    "category": "Food & Drink",
    "description": "JumpinGoat's roastery and tasting room, with espresso, mead tasting and mountain views. Where the coffee is roasted.",
    "highlights": [
      "Espresso and roastery",
      "Mead tasting",
      "Live music Saturdays",
      "Dog park"
    ],
    "hours": "Mon-Fri 9-5:30, Sat 10-5:30, Sun 10-5 (per listing; verify)",
    "cost": "Pay per item",
    "website": "https://www.jumpingoatcoffeeroasters.com",
    "phone": "(706) 219-3854",
    "best_time": "Saturday for live music; clear days for Mt Yonah view",
    "tips": [
      "Has a dog park"
    ],
    "drive_estimate": "2 h 25 min",
    "drive_minutes": 207,
    "drive_miles": 161.4,
    "drive_source": "osrm",
    "source_urls": [
      "https://gamountainsguide.com/jumpingoat-coffee-roasters-and-tasting-room",
      "https://www.youtube.com/watch?v=deeZ_qIpZis"
    ],
    "visited": false,
    "photo": "https://gamountainsguide.com/wp-content/uploads/2026/12/jumpingoat-coffee-roasters-yonah-mountain-view.jpg",
    "photo_credit": {
      "source": "gamountainsguide.com",
      "source_url": "https://gamountainsguide.com/jumpingoat-coffee-roasters-and-tasting-room"
    }
  },
  {
    "id": "jumpingoat-coffee-roasters",
    "name": "JumpinGoat Coffee Roasters",
    "town": "Helen, GA",
    "state": "GA",
    "address": "7086 South Main St, Helen, GA 30545",
    "lat": 34.69766,
    "lon": -83.72004,
    "category": "Food & Drink",
    "description": "Coffee shop in historic Nacoochee Village right on the river, where you can watch trout swim. Easy stop near Helen.",
    "highlights": [
      "Riverside coffee",
      "Watch trout in the river",
      "Nacoochee Village"
    ],
    "hours": "Nacoochee Village listing: Mon-Fri 10-4, Sat-Sun 10-5 (verify)",
    "cost": "Pay per item",
    "website": "https://www.jumpingoatcoffeeroasters.com/pages/locations",
    "phone": "706-892-1207",
    "best_time": "Morning; pair with Anna Ruby Falls",
    "tips": [
      "Village listing shows 7082 S Main; site says 7086"
    ],
    "drive_estimate": "2 h 35 min",
    "drive_minutes": 209,
    "drive_miles": 163.8,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.jumpingoatcoffeeroasters.com/pages/locations",
      "https://nacoocheevillage.com/pf/jumpingoat-coffee"
    ],
    "visited": false,
    "photo": "https://foto2.sluurpy.com/locali/us/4137971/45371209.thumb.jpg",
    "photo_credit": {
      "source": "sluurpy.us",
      "source_url": "https://www.sluurpy.us/helen/restaurant/4137971/jumpingoat-coffee-roasters"
    }
  },
  {
    "id": "central-carolina-comic-con",
    "name": "Central Carolina Comic Con",
    "town": "Columbia, SC",
    "state": "SC",
    "address": "1200 Rosewood Dr, Columbia, SC 29201 (SC State Fairgrounds)",
    "lat": 33.97754,
    "lon": -81.01863,
    "category": "Event",
    "description": "Two-day pop-culture convention with guests from film, TV, anime, comics and cosplay. Held Jan 16-17, 2027.",
    "highlights": [
      "Celebrity guest Q&As",
      "Cosplay",
      "Comics and vendors"
    ],
    "hours": "Jan 16-17, 2027 (daily hours not verified)",
    "cost": "Ticket required; prices not verified",
    "website": "https://www.centralcarolinacomiccon.com",
    "phone": null,
    "best_time": "Jan 16-17, 2027",
    "tips": [
      "Buy tickets at the website"
    ],
    "drive_estimate": "1 h 15 min",
    "drive_minutes": 88,
    "drive_miles": 69.5,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.centralcarolinacomiccon.com/tickets",
      "https://www.centralcarolinacomiccon.com/faq"
    ],
    "visited": false,
    "photo": "https://static.wixstatic.com/media/2f131c_aa0d8faf967548c2bb872ffb05388be9~mv2.jpg/v1/fill/w_600,h_400,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/AAF333.jpg",
    "photo_credit": {
      "source": "centralcarolinacomiccon.com",
      "source_url": "https://www.centralcarolinacomiccon.com/tickets"
    }
  },
  {
    "id": "atlanta-christkindl-market",
    "name": "Atlanta Christkindl Market",
    "town": "Lawrenceville, GA",
    "state": "GA",
    "address": "Lawrenceville Lawn, 210 Luckie St, Lawrenceville, GA",
    "lat": 33.95444,
    "lon": -83.98681,
    "category": "Event",
    "description": "German-style Christmas market with about 90 vendors and a 50-foot Ferris wheel, moved to Lawrenceville in 2025. Runs Nov 20-Dec 24, 2026.",
    "highlights": [
      "Vendor stalls",
      "Ferris wheel",
      "Holiday food"
    ],
    "hours": "Wed-Thu 3-9pm, Fri-Sun 11am-9pm; some extra days (Nov 23-25, Dec 21-23); closed some days e.g. Nov 26",
    "cost": "Free admission",
    "website": "https://www.christkindlmarket.com",
    "phone": null,
    "best_time": "Weekday evenings for fewer crowds",
    "tips": [
      "Check official calendar for closed days"
    ],
    "drive_estimate": "2 h 30 min",
    "drive_minutes": 169,
    "drive_miles": 140.3,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.lawrencevillega.org/CivicAlerts.aspx?AID=579",
      "https://wonderfulwanderings.com/united-states/atlanta/christmas-markets"
    ],
    "visited": false,
    "photo": "https://static.wixstatic.com/media/c26250_311118c216db4c33b16dbf9d2296ed97%7Emv2.png/v1/fit/w_2500,h_1330,al_c/c26250_311118c216db4c33b16dbf9d2296ed97%7Emv2.png",
    "photo_credit": {
      "source": "christkindlmarket.org",
      "source_url": "https://www.christkindlmarket.org"
    }
  },
  {
    "id": "providence-canyon-state-park",
    "name": "Providence Canyon State Park",
    "town": "Lumpkin, GA",
    "state": "GA",
    "address": "8930 Canyon Rd, Lumpkin, GA 31815",
    "lat": 32.06445,
    "lon": -84.92191,
    "category": "State Park",
    "description": "'Little Grand Canyon' of Georgia: colorful eroded canyons with overlooks and hiking trails.",
    "highlights": [
      "Canyon rim overlooks",
      "Canyon floor hike",
      "Backcountry trail"
    ],
    "hours": "Park 7am-6pm (Sep 15-Apr 14), 7am-9pm (Apr 15-Sep 14); visitor center 8-5",
    "cost": "GA ParkPass $10/vehicle/day (some sources say $5)",
    "website": "https://gastateparks.org/ProvidenceCanyon",
    "phone": null,
    "best_time": "Spring/fall; sunrise/morning light",
    "tips": [
      "Canyon floor can be muddy",
      "Check for trail closures"
    ],
    "drive_estimate": "3 h 45 min",
    "drive_minutes": 318,
    "drive_miles": 241.3,
    "drive_source": "osrm",
    "source_urls": [
      "https://itsgeorgia.com/places/providence-canyon-state-park",
      "https://www.americasstateparks.org/state-park/providence-canyon"
    ],
    "visited": false,
    "photo": "photos/providence-canyon-state-park.jpg",
    "photo_credit": {
      "author": "Robbie Honerkamp",
      "license": "CC BY-SA 3.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Providence_Canyon_from_rim.jpg"
    }
  },
  {
    "id": "tallulah-gorge-state-park",
    "name": "Tallulah Gorge State Park",
    "town": "Tallulah Falls, GA",
    "state": "GA",
    "address": "338 Jane Hurt Yarn Dr, Tallulah Falls, GA 30573",
    "lat": 34.73975,
    "lon": -83.39523,
    "category": "State Park",
    "description": "1,000-foot-deep gorge with rim trails, overlooks and a suspension bridge. Start at the interpretive center.",
    "highlights": [
      "Rim overlook trails",
      "Suspension bridge",
      "Gorge floor (permit)"
    ],
    "hours": "Park roughly 7am-10pm (sources vary); office 8am-5pm",
    "cost": "ParkPass $10/vehicle; gorge floor permits free but limited to ~100/day",
    "website": "https://gastateparks.org/TallulahGorge",
    "phone": "(706) 754-7981",
    "best_time": "Spring-fall; arrive early on weekends for permits",
    "tips": [
      "Gorge floor is strenuous with many stairs"
    ],
    "drive_estimate": "2 h 10 min",
    "drive_minutes": 192,
    "drive_miles": 153.9,
    "drive_source": "osrm",
    "source_urls": [
      "https://exploregeorgia.org/tallulah-falls/outdoors-nature/fall-color/tallulah-gorge-state-park",
      "https://traveltheparks.com/tallulah-gorge-state-park-georgias-grand-canyon-adventure"
    ],
    "visited": false,
    "photo": "photos/tallulah-gorge-state-park.jpg",
    "photo_credit": {
      "author": "Thomson200",
      "license": "CC0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Tallulah_Gorge_view_from_an_overlook,_May_2017_1.jpg"
    }
  },
  {
    "id": "lula-lake-land-trust",
    "name": "Lula Lake Land Trust",
    "town": "Lookout Mountain, GA",
    "state": "GA",
    "address": "5000 Lula Lake Rd, Lookout Mountain, GA",
    "lat": 34.92187,
    "lon": -85.3806,
    "category": "Hike/Nature",
    "description": "Land trust preserve with 8+ miles of trails, bluff views and a 120-ft waterfall. Core Preserve opens only on Open Gate Days.",
    "highlights": [
      "Lula Falls",
      "Bluff views",
      "8+ miles of trails"
    ],
    "hours": "Open Gate Days, 9am-5pm (e.g., Dec 5-6, 2026)",
    "cost": "$16 per reservation (per listing)",
    "website": "https://www.lulalake.org",
    "phone": null,
    "best_time": "Open Gate Days only; reserve early",
    "tips": [
      "Reservations required, they sell out"
    ],
    "drive_estimate": "3 h 50 min",
    "drive_minutes": 320,
    "drive_miles": 273.5,
    "drive_source": "osrm",
    "source_urls": [
      "https://noogafinder.com/events/open-gate-days-lula-lake-land-trust-december-2026",
      "https://www.walkerrocks.com/event-details/lula-lake-land-trust-open-gate-days-2026-06-07-09-00"
    ],
    "visited": false,
    "photo": "photos/lula-lake-land-trust.jpg",
    "photo_credit": {
      "author": "Creator:Isaac H. Bonsall",
      "license": "CC0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Lulah_Falls,_Lookout_Mountain,_Georgia_MET_DP161903.jpg"
    }
  },
  {
    "id": "cloudland-canyon-state-park",
    "name": "Cloudland Canyon State Park",
    "town": "Rising Fawn, GA",
    "state": "GA",
    "address": "122 Cloudland Canyon Park Rd, Rising Fawn, GA 30738",
    "lat": 34.84026,
    "lon": -85.48288,
    "category": "State Park",
    "description": "3,538-acre park with a deep canyon, overlooks and waterfall hikes.",
    "highlights": [
      "Canyon overlooks",
      "Waterfall stairs/trails",
      "Hiking"
    ],
    "hours": "7am-10pm daily",
    "cost": "ParkPass $10/vehicle/day (some sources say $5)",
    "website": "https://gastateparks.org/CloudlandCanyon",
    "phone": null,
    "best_time": "Fall color; spring waterfalls",
    "tips": [
      "Waterfall trail has hundreds of stairs"
    ],
    "drive_estimate": "4 h",
    "drive_minutes": 336,
    "drive_miles": 272.1,
    "drive_source": "osrm",
    "source_urls": [
      "https://itsgeorgia.com/places/cloudland-canyon-state-park",
      "https://traveltheparks.com/cloudland-canyon-state-park-complete-guide-for-everything-you-need-to-know-before-you-go"
    ],
    "visited": false,
    "photo": "photos/cloudland-canyon-state-park.jpg",
    "photo_credit": {
      "author": "Ronmacal at English Wikipedia",
      "license": "Public domain",
      "source_url": "https://commons.wikimedia.org/wiki/File:Cloudland_Waterfall_2.jpg"
    }
  },
  {
    "id": "mount-le-conte-via-alum-cave",
    "name": "Mount Le Conte via Alum Cave",
    "town": "Gatlinburg, TN",
    "state": "TN",
    "address": "Alum Cave Trailhead, Newfound Gap Rd, Great Smoky Mountains National Park, TN",
    "lat": 35.629,
    "lon": -83.451,
    "category": "Hike/Nature",
    "description": "Strenuous ~10-11 mile round trip to the third-highest peak in the Smokies via Arch Rock and Alum Cave Bluffs, ~2,763 ft gain.",
    "highlights": [
      "Arch Rock",
      "Alum Cave Bluffs",
      "Cabled ledges",
      "LeConte summit"
    ],
    "hours": "Trail open daily; start early",
    "cost": "Free entry; GSMNP parking tag required (fee not verified here)",
    "website": "https://www.nps.gov/grsm",
    "phone": null,
    "best_time": "Spring-fall, start at dawn",
    "tips": [
      "Lodge reservations are separate",
      "Dogs not allowed on trail"
    ],
    "drive_estimate": "4 h 15 min",
    "drive_minutes": 331,
    "drive_miles": 242.3,
    "drive_source": "osrm",
    "source_urls": [
      "https://mysmokymountainguide.com/gsmnp/alum-cave-trail-mt-leconte"
    ],
    "visited": false,
    "photo": "photos/mount-le-conte-via-alum-cave.jpg",
    "photo_credit": {
      "author": "Bneu2013",
      "license": "CC0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Mt._LeConte_Clingmans_Dome_05-31-20.jpg"
    }
  },
  {
    "id": "the-pink-house",
    "name": "The Pink House",
    "town": "Charleston, SC",
    "state": "SC",
    "address": "17 Chalmers St, Charleston, SC 29401",
    "lat": 32.7783,
    "lon": -79.9292,
    "category": "Historic",
    "description": "Circa-1712 Bermuda stone building, one of Charleston's oldest, with a natural pink hue. Private; view from the street.",
    "highlights": [
      "Cobblestone Chalmers St",
      "Photo stop"
    ],
    "hours": "Exterior only",
    "cost": "Free",
    "website": null,
    "phone": null,
    "best_time": "Morning for fewer crowds",
    "tips": [
      "Private property; stay on the street",
      "Combine with Rainbow Row and Dock Street Theatre"
    ],
    "drive_estimate": "2 h",
    "drive_minutes": 199,
    "drive_miles": 155.7,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.charlestonshistory.com/charleston-pink-house",
      "https://historicalcityguide.com/historical-content/pink-house-charleston-preservation-and-the-true-history-of-17-chalmers-street"
    ],
    "visited": false,
    "photo": "photos/the-pink-house.jpg",
    "photo_credit": {
      "author": "Brian Stansberry",
      "license": "CC BY 3.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Pink-house-charleston-sc1.jpg"
    }
  },
  {
    "id": "dock-street-theatre",
    "name": "Dock Street Theatre",
    "town": "Charleston, SC",
    "state": "SC",
    "address": "135 Church St, Charleston, SC 29401",
    "lat": 32.7796,
    "lon": -79.9301,
    "category": "Historic",
    "description": "Historic performing arts venue in the French Quarter hosting plays such as A Christmas Carol in Dec 2026.",
    "highlights": [
      "Live theatre",
      "Historic architecture"
    ],
    "hours": "Varies by performance",
    "cost": "Ticket prices vary by show",
    "website": null,
    "phone": null,
    "best_time": "Check performance schedule",
    "tips": [
      "Buy tickets via the venue's official box office"
    ],
    "drive_estimate": "2 h",
    "drive_minutes": 198,
    "drive_miles": 155.4,
    "drive_source": "osrm",
    "source_urls": [
      "https://buytickets.com/venues/dock-street-theatre"
    ],
    "visited": false,
    "photo": "photos/dock-street-theatre.jpg",
    "photo_credit": {
      "author": "Brian Stansberry",
      "license": "CC BY 3.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Dock-street-theatre-facade-sc2.jpg"
    }
  },
  {
    "id": "old-city-jail",
    "name": "Old City Jail",
    "town": "Charleston, SC",
    "state": "SC",
    "address": "21 Magazine St, Charleston, SC 29401",
    "lat": 32.7797,
    "lon": -79.9376,
    "category": "Historic",
    "description": "Historic Charleston jail, now privately owned and used for events; not open for walk-ins. Visit via evening haunted tour.",
    "highlights": [
      "Haunted Jail Tour",
      "Exterior views"
    ],
    "hours": "Evening tours",
    "cost": "Tours from $39 adult, $29 ages 10-12",
    "website": "https://www.bulldogtours.com/tours/charleston-haunted-jail-tour/3",
    "phone": "(843) 722-8687",
    "best_time": "Evenings",
    "tips": [
      "Not recommended for young children",
      "Tour is about 45 min"
    ],
    "drive_estimate": "2 h",
    "drive_minutes": 198,
    "drive_miles": 155.6,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.bulldogtours.com/tours/charleston-haunted-jail-tour/3",
      "https://nightlyspirits.com/the-old-charleston-jail"
    ],
    "visited": false,
    "photo": "photos/old-city-jail.jpg",
    "photo_credit": {
      "author": "Fayerweather Friend",
      "license": "CC BY-SA 4.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Old_Charleston_Jail_2024.jpg"
    }
  },
  {
    "id": "the-pelican-inn",
    "name": "The Pelican Inn",
    "town": "Pawleys Island, SC",
    "state": "SC",
    "address": "506 Myrtle Ave, Pawleys Island, SC 29585",
    "lat": 33.418,
    "lon": -79.124,
    "category": "Historic",
    "description": "Eight-room bed and breakfast built in the 1840s as a summer home, one of the original houses on Pawleys Island.",
    "highlights": [
      "Historic inn",
      "Beach nearby"
    ],
    "hours": "Lodging; check-in times not verified",
    "cost": "Room rates vary",
    "website": "https://www.pawleyspelican.com",
    "phone": null,
    "best_time": "Spring/fall",
    "tips": [
      "Book ahead"
    ],
    "drive_estimate": "3 h 15 min",
    "drive_minutes": 256,
    "drive_miles": 206.0,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.pawleyspelican.com/our-story-1",
      "https://www.outerbanks.com/the-pelican-inn.html"
    ],
    "visited": false,
    "photo": "https://images.squarespace-cdn.com/content/v1/641a10c36c9c4d70e6c35894/7862a904-b5ce-41e3-a636-698ae75a2664/IMG_5623.JPG",
    "photo_credit": {
      "source": "The Pelican Inn",
      "source_url": "https://www.pawleyspelican.com"
    }
  },
  {
    "id": "crybaby-bridge",
    "name": "Crybaby Bridge",
    "town": "Anderson, SC",
    "state": "SC",
    "address": "High Shoals Rd at Rocky River, Anderson, SC 29621",
    "lat": 34.44718,
    "lon": -82.60219,
    "category": "Historic",
    "description": "Century-old steel truss bridge bypassed by a concrete bridge in 1987, with a local ghost legend. Reportedly walkable.",
    "highlights": [
      "Old steel truss bridge",
      "Rocky River"
    ],
    "hours": "Not applicable",
    "cost": "Free",
    "website": null,
    "phone": null,
    "best_time": "Daytime",
    "tips": [
      "Parking and access unverified; respect nearby property"
    ],
    "drive_estimate": "1 h 45 min",
    "drive_minutes": 133,
    "drive_miles": 88.2,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.southcarolinahauntedhouses.com/real-haunt/cry-baby-bridge.html"
    ],
    "visited": false,
    "photo": "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiJ10KdrZzoNu9hQGBqBmYYvI9TjPAl194Lah3P_ATyy0i2IsPDFnxOX_7UZMlA7JruvJF3ebALn1Kd1SwwPGZK6ryrM1_8zjZl5GNpyOLl6ONMh-NJM24tLqW60DpqB7dZdnKSSSEAPRosgC78o2a9NdrZ0e6NBU6JVK-edof7Q-NqjdB7I48hnIMD/w1200-h630-p-k-no-nu/crybaby1.jpg",
    "photo_credit": {
      "source": "carolinaxroads.com",
      "source_url": "https://www.carolinaxroads.com/2023/02/crybaby-bridge-anderson-county-sc.html?showComment=1729475154910"
    }
  },
  {
    "id": "caesars-head-state-park-overlook",
    "name": "Caesars Head State Park & Overlook",
    "town": "Cleveland, SC",
    "state": "SC",
    "address": "8155 Geer Hwy, Cleveland, SC 29635",
    "lat": 35.105,
    "lon": -82.624,
    "category": "Scenic Overlook",
    "description": "Park on the Blue Ridge Escarpment with a summit overlook, visitor center and trails.",
    "highlights": [
      "Summit overlook",
      "Raptor migration in fall",
      "Trails"
    ],
    "hours": "9am-6pm daily; to sunset during daylight saving; office 9-5",
    "cost": "$3 adult, $1.50 SC seniors, $1 ages 6-15, 5 and under free",
    "website": "https://southcarolinaparks.com/caesars-head",
    "phone": null,
    "best_time": "Fall hawk migration; clear days",
    "tips": [
      "Trails close 1 hour before dark"
    ],
    "drive_estimate": "2 h 15 min",
    "drive_minutes": 216,
    "drive_miles": 143.6,
    "drive_source": "osrm",
    "source_urls": [
      "https://southcarolinaparks.com/caesars-head"
    ],
    "visited": false,
    "photo": "photos/caesars-head-state-park-overlook.jpg",
    "photo_credit": {
      "author": "Thomson200",
      "license": "CC0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Caesars_Head_State_Park_overlook,_June_2019_1.JPG"
    }
  },
  {
    "id": "emery-creek-falls",
    "name": "Emery Creek Falls",
    "town": "Chatsworth, GA",
    "state": "GA",
    "address": "Emery Creek Trailhead (Trail #97), Holly Creek Rd (FS 18), Chatsworth, GA",
    "lat": 34.811,
    "lon": -84.654,
    "category": "Hike/Nature",
    "description": "Hike along Emery Creek in the Chattahoochee National Forest to a waterfall, with rocky, rooty sections and creek crossings.",
    "highlights": [
      "Waterfall",
      "Creek hike",
      "Holly Creek"
    ],
    "hours": "Dawn to dusk",
    "cost": "Free",
    "website": null,
    "phone": null,
    "best_time": "Spring after rain",
    "tips": [
      "Rooty, rocky trail; forest roads"
    ],
    "drive_estimate": "3 h 45 min",
    "drive_minutes": 287,
    "drive_miles": 210.6,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.hikingproject.com/trail/7088014/emery-creek-falls",
      "https://www.atlantatrails.com?p=1618"
    ],
    "visited": false,
    "photo": "photos/emery-creek-falls.jpg",
    "photo_credit": {
      "author": "jeff.g.moore",
      "license": "CC BY-NC 2.0",
      "license_url": "https://creativecommons.org/licenses/by-nc/2.0/",
      "source_url": "https://www.flickr.com/photos/34011185@N05/18793145736"
    }
  },
  {
    "id": "fort-mountain-state-park",
    "name": "Fort Mountain State Park",
    "town": "Chatsworth, GA",
    "state": "GA",
    "address": "181 Fort Mountain Park Rd, Chatsworth, GA 30705",
    "lat": 34.7613,
    "lon": -84.7027,
    "category": "State Park",
    "description": "Mountain park with trails, a fire tower and an ancient stone wall.",
    "highlights": [
      "Fire tower",
      "Hiking trails",
      "Overlooks"
    ],
    "hours": "Park 7am-10pm; office 8am-5pm",
    "cost": "ParkPass $10/vehicle",
    "website": "https://gastateparks.org/Fortmountain",
    "phone": "(706) 422-1932",
    "best_time": "Fall color",
    "tips": [
      "Parking fee required"
    ],
    "drive_estimate": "3 h",
    "drive_minutes": 289,
    "drive_miles": 213.0,
    "drive_source": "osrm",
    "source_urls": [
      "https://gastateparks.org/Fortmountain",
      "https://exploregeorgia.org/chatsworth/outdoors-nature/hiking/fort-mountain-state-park"
    ],
    "visited": false,
    "photo": "photos/fort-mountain-state-park.jpg",
    "photo_credit": {
      "author": "Thomson200",
      "license": "CC0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Fort_mountain,_Georgia_wall_2016.JPG"
    }
  },
  {
    "id": "anna-ruby-falls",
    "name": "Anna Ruby Falls",
    "town": "Helen, GA",
    "state": "GA",
    "address": "Anna Ruby Falls Rd, Helen, GA 30545 (via Unicoi State Park)",
    "lat": 34.75,
    "lon": -83.714,
    "category": "Hike/Nature",
    "description": "Twin waterfalls reached by a short paved trail in Chattahoochee National Forest, operated by FIND Outdoors.",
    "highlights": [
      "Twin falls",
      "Short paved trail"
    ],
    "hours": "Typically 9am-6pm in main season, last ticket 5pm; hours vary",
    "cost": "$6 admission (per helenga.org)",
    "website": "https://gofindoutdoors.org/anna-ruby-admissions/",
    "phone": null,
    "best_time": "Spring after rain",
    "tips": [
      "Pay on arrival"
    ],
    "drive_estimate": "2 h 35 min",
    "drive_minutes": 226,
    "drive_miles": 169.5,
    "drive_source": "osrm",
    "source_urls": [
      "https://gofindoutdoors.org/anna-ruby-admissions/",
      "https://helenga.org/anna-ruby-falls-visitor-center/"
    ],
    "visited": false,
    "photo": "photos/anna-ruby-falls.jpg",
    "photo_credit": {
      "author": "Jsnimtz",
      "license": "CC BY-SA 4.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Lower_Falss.jpg"
    }
  },
  {
    "id": "brasstown-bald",
    "name": "Brasstown Bald",
    "town": "Hiawassee, GA",
    "state": "GA",
    "address": "Brasstown Bald Recreation Area, GA-180 Spur, Hiawassee, GA 30546",
    "lat": 34.8745,
    "lon": -83.8105,
    "category": "Scenic Overlook",
    "description": "Georgia's highest point at 4,784 ft, in Chattahoochee National Forest. A summit observation deck and visitor center give views into four states on clear days.",
    "highlights": [
      "Summit observation deck",
      "Steep paved half-mile Summit Trail or shuttle",
      "Visitor center museum",
      "Track Rock/Arkaquah trail"
    ],
    "hours": "Visitor center ~10/11 am–4/5 pm daily, mid-March through December, weather permitting; deck and trails reachable 24/7 (source hours conflict)",
    "cost": "~$10/person age 16+ (includes shuttle and visitor center); under 16 free",
    "website": null,
    "phone": null,
    "best_time": "Clear weekdays; fall color mid-Oct; early morning for clearest air",
    "tips": [
      "Summit parking lot is a half mile below the top; shuttle runs for a fee. Check for fog/ice closures before going."
    ],
    "drive_estimate": "3 h 20 min",
    "drive_minutes": 248,
    "drive_miles": 184.4,
    "drive_source": "osrm",
    "source_urls": [
      "http://www.cfaia.org/visitor-centers-gift-shops/georgia-visitor-centers-gift-shops/brasstown-bald-recreation-area-visitor-centers-in-georgia",
      "https://stayblackember.com/blog/brasstown-bald-from-blue-ridge"
    ],
    "visited": false,
    "photo": "photos/brasstown-bald.jpg",
    "photo_credit": {
      "author": "Thomson200",
      "license": "CC0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Brasstown_Bald_from_Hogpen_Gap_view,_Oct_2018.jpg"
    }
  },
  {
    "id": "bell-mountain",
    "name": "Bell Mountain",
    "town": "Hiawassee, GA",
    "state": "GA",
    "address": "220 Shake Rag Rd, Hiawassee, GA 30546",
    "lat": 34.9596,
    "lon": -83.7295,
    "category": "Scenic Overlook",
    "description": "A drive-up overlook park above Lake Chatuge with a historic site on Bell Mountain. You get lake and Blue Ridge views without hiking.",
    "highlights": [
      "Overlook over Lake Chatuge",
      "Picnic spots",
      "Short walks on site"
    ],
    "hours": "Daily, roughly 8 am to dusk; road is gated at night and closed in bad weather (sources vary 6–8 pm)",
    "cost": "Free",
    "website": "https://www.facebook.com/BellMtn",
    "phone": "706-896-2276",
    "best_time": "Sunset and fall color",
    "tips": [
      "Dogs allowed on leash per one guide. Narrow mountain road. Raw address 'Bell Mountain Rd' corrected to Shake Rag Rd."
    ],
    "drive_estimate": "3 h 30 min",
    "drive_minutes": 250,
    "drive_miles": 186.2,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.yelp.com/biz/bell-mountain-hiawassee",
      "https://katiegadventures.com/bell-mountain-in-hiawassee-georgia-a-scenic-day-trip-from-atlanta",
      "https://deandrandmiketravel.com/bell-mountain-park-hiawassee-guide"
    ],
    "visited": false,
    "photo": "photos/bell-mountain.jpg",
    "photo_credit": {
      "author": "Thomson200",
      "license": "CC0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Bell_Mountain_viewed_from_Brasstown_Bald,_September_2015.jpg",
      "license_url": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "modifications": "Resized by Wikimedia; re-encoded as JPEG"
    }
  },
  {
    "id": "amicalola-falls-state-park",
    "name": "Amicalola Falls State Park",
    "town": "Dawsonville, GA",
    "state": "GA",
    "address": "418 Amicalola Falls State Park Rd, Dawsonville, GA 30534",
    "lat": 34.5603,
    "lon": -84.2486,
    "category": "State Park",
    "description": "Home to a 729-ft cascade, among the tallest in the Southeast, and the approach trail to the Appalachian Trail. The visitor center sits near the trail to the falls.",
    "highlights": [
      "Falls overlook and boardwalk",
      "Staircase to the top of the falls",
      "Reflection pond",
      "AT Approach Trail"
    ],
    "hours": "Park 7 am–10 pm; visitor center 8 am–5 pm daily",
    "cost": "Georgia state park ParkPass: sources say $5–$10/vehicle (verify current; one cites $10, $70 annual)",
    "website": "https://gastateparks.org/AmicalolaFalls",
    "phone": "706-265-4703",
    "best_time": "Spring after rain; fall color; weekday mornings",
    "tips": [
      "Staircase is strenuous (600+ steps); a lower-level view platform is easier. Street number 418 is from memory, not confirmed in sources."
    ],
    "drive_estimate": "2 h 50 min",
    "drive_minutes": 232,
    "drive_miles": 177.8,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.n-georgia.com/amicalola-falls-state-park.html",
      "https://itsgeorgia.com/destinations/north-georgia/amicalola-falls-state-park-guide"
    ],
    "visited": false,
    "photo": "photos/amicalola-falls-state-park.jpg",
    "photo_credit": {
      "author": "BakedintheHole",
      "license": "CC0",
      "source_url": "https://commons.wikimedia.org/wiki/File:GA_Falls.jpg"
    }
  },
  {
    "id": "phinizy-swamp-nature-park",
    "name": "Phinizy Swamp Nature Park",
    "town": "Augusta, GA",
    "state": "GA",
    "address": "1858 Lock and Dam Rd, Augusta, GA 30906",
    "lat": 33.3847,
    "lon": -81.9686,
    "category": "Hike/Nature",
    "description": "A 1,100-acre wetland park with boardwalks, trails and constructed wetlands on the Augusta side of the Savannah region. It is good for birds, turtles and alligators.",
    "highlights": [
      "Boardwalk through swamp",
      "Birdwatching",
      "Walking and biking trails",
      "Nature center"
    ],
    "hours": "Daily; ~7 am–7 pm Oct–Mar, 7 am–8 pm Apr–Sep (Explore Georgia lists 6:30 am–8 pm)",
    "cost": "Free",
    "website": "https://phinizycenter.org",
    "phone": "706-828-2109",
    "best_time": "Early morning; spring and fall migration",
    "tips": [
      "Bring bug spray in summer; watch for alligators. Website URL is likely, not verified."
    ],
    "drive_estimate": "20 min",
    "drive_minutes": 19,
    "drive_miles": 9.8,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.visitaugusta.com/listing/phinizy-swamp-nature-park/23",
      "https://exploregeorgia.org/augusta/outdoors-nature/trails-tours/phinizy-swamp-nature-park"
    ],
    "visited": false,
    "photo": "photos/phinizy-swamp-nature-park.jpg",
    "photo_credit": {
      "author": "Ospr3yy",
      "license": "CC BY-SA 3.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Constructed_Wetland_Trail,_Phinizy_Swamp_Nature_Park.jpg",
      "license_url": "https://creativecommons.org/licenses/by-sa/3.0",
      "modifications": "Resized by Wikimedia; re-encoded as JPEG"
    }
  },
  {
    "id": "blood-mountain",
    "name": "Blood Mountain",
    "town": "Blairsville, GA",
    "state": "GA",
    "address": "Byron Herbert Reece Trailhead, US-19/129 at Neel Gap, Blairsville, GA 30512",
    "lat": 34.7366,
    "lon": -83.919,
    "category": "Hike/Nature",
    "description": "The highest summit on the Georgia Appalachian Trail at about 4,458 ft, with rock outcrop views. The trail is the most heavily used AT section in Georgia.",
    "highlights": [
      "Summit hike (~4.3 mi round trip from Neel Gap)",
      "Stone shelter at the summit",
      "Walasi-Yi center at Neel Gap"
    ],
    "hours": "Trail open daily; daylight recommended",
    "cost": "Free (Forest Service notes limited parking)",
    "website": "https://www.fs.usda.gov/r08/chattahoochee-oconee/recreation/trails/byron-herbert-reece-trail",
    "phone": null,
    "best_time": "Fall and winter for clear views; weekday mornings",
    "tips": [
      "Parking is limited and fills on weekends. Moderate to strenuous, rocky. Distance is from general knowledge."
    ],
    "drive_estimate": "3 h",
    "drive_minutes": 226,
    "drive_miles": 176.8,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.fs.usda.gov/r08/chattahoochee-oconee/recreation/trails/byron-herbert-reece-trail"
    ],
    "visited": false,
    "photo": "photos/blood-mountain.jpg",
    "photo_credit": {
      "author": "Username11236",
      "license": "CC BY-SA 4.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Blood_mountain_from_Brasstown_bald,_GA.jpg"
    }
  },
  {
    "id": "solo-vino-marchand-de-vin",
    "name": "Solo Vino / Marchand de Vin",
    "town": "Aiken, SC",
    "state": "SC",
    "address": "110 Horry St SE, Aiken, SC 29801",
    "lat": 33.5574,
    "lon": -81.7109,
    "category": "Food & Drink",
    "description": "A wine shop and wine parlor in downtown Aiken, next to The Backyard. It offers retail bottles and wine consulting.",
    "highlights": [
      "Wine shop",
      "Wine parlor",
      "Wine consulting"
    ],
    "hours": "Varies by day; check Facebook/Instagram",
    "cost": null,
    "website": "http://solovinoaiken.com",
    "phone": "843-367-2449",
    "best_time": "Evenings or after a meal at The Backyard",
    "tips": [
      "Yelp lists (803) 967-2006 for the same address; Facebook lists 843-367-2449. Hours not verified. Coordinates are Nominatim geocode for the street; exact door not separately confirmed."
    ],
    "drive_estimate": "35 min",
    "drive_minutes": 29,
    "drive_miles": 17.4,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.yelp.com/biz/solo-vino-marchand-aiken",
      "https://www.facebook.com/p/Solo-Vino-Marchand-de-Vin-100090303526778"
    ],
    "visited": false,
    "photo": "https://bloximages.newyork1.vip.townnews.com/postandcourier.com/content/tncms/assets/v3/editorial/5/33/53376bd2-d7de-11ed-8dbc-a35e35dc05cf/643471adabf1f.image.jpg?crop=1717%2C901%2C0%2C152&resize=438%2C230&order=crop%2Cresize",
    "photo_credit": {
      "source": "postandcourier.com",
      "source_url": "https://www.postandcourier.com/aikenstandard/news/cheers-new-boutique-wine-shop-welcoming-customers-in-aiken/article_0ca4edc2-d7dc-11ed-be5d-474446add77a.html"
    }
  },
  {
    "id": "the-backyard-aiken",
    "name": "The Backyard Aiken",
    "town": "Aiken, SC",
    "state": "SC",
    "address": "705 Richland Ave E, Aiken, SC 29801 (enter through the gate on Horry St SE)",
    "lat": 33.5576,
    "lon": -81.7108,
    "category": "Food & Drink",
    "description": "An outdoor food and drink spot at the corner of Richland Ave and Horry St in downtown Aiken. You enter through a gate off Horry Street into the yard.",
    "highlights": [
      "Outdoor yard seating",
      "Food and drinks",
      "Pairs with Solo Vino next door"
    ],
    "hours": "Wed–Sun, opens 11 am (per its site; close times not verified; Yelp shows Wed 11 am–10 pm)",
    "cost": null,
    "website": "https://thebackyardaiken.com",
    "phone": "803-335-1260",
    "best_time": "Warm evenings, weekends",
    "tips": [
      "The site's street address is 705 Richland Ave E; the Horry St gate is at 110 Horry St, the same corner as Solo Vino, so the shared address is real. Closed Mon/Tue."
    ],
    "drive_estimate": "35 min",
    "drive_minutes": 28,
    "drive_miles": 17.2,
    "drive_source": "osrm",
    "source_urls": [
      "https://thebackyardaiken.com/visit",
      "https://www.yelp.com/biz/the-backyard-aiken"
    ],
    "visited": false,
    "photo": "https://s6.localdatacdn.com/images/9863721/d_the_backyard_aiken_photo.jpg?q=6b04ba9b0dc6f",
    "photo_credit": {
      "source": "restaurantji.com",
      "source_url": "https://www.restaurantji.com/sc/aiken/the-backyard-aiken-/"
    }
  },
  {
    "id": "be-banh-mi",
    "name": "Be Banh Mi",
    "town": "Augusta, GA",
    "state": "GA",
    "address": "106 Pleasant Home Rd, Ste 2A, Augusta, GA 30907",
    "lat": 33.5157,
    "lon": -82.0703,
    "category": "Food & Drink",
    "description": "A Vietnamese banh mi takeout restaurant in Augusta. Confirmed as a real restaurant at the raw address; whether it is the one meant by 'banh mi mi' is not certain.",
    "highlights": [
      "Banh mi sandwiches",
      "Vietnamese takeout"
    ],
    "hours": "Mon–Sat 9 am–7 pm; Sun 9 am–6 pm (Apple Maps; other listings vary)",
    "cost": null,
    "website": null,
    "phone": "706-814-0653",
    "best_time": "Weekday lunch",
    "tips": [
      "Hours differ across listings; call ahead. No official site found."
    ],
    "drive_estimate": "25 min",
    "drive_minutes": 14,
    "drive_miles": 8.6,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.yelp.com/biz/be-banh-mi-augusta-2",
      "https://maps.apple.com/place?place-id=IFCFB8E074ABBDDAE"
    ],
    "visited": false,
    "photo": "https://be-banh-mi-augusta.restopro.net/media/1-be-banh-mi-augusta.jpg",
    "photo_credit": {
      "source": "be-banh-mi-augusta.restopro.net",
      "source_url": "https://be-banh-mi-augusta.restopro.net/menu/"
    }
  },
  {
    "id": "sassafras-mountain",
    "name": "Sassafras Mountain",
    "town": "Rocky Bottom, SC",
    "state": "SC",
    "address": "1391 F Van Clayton Memorial Hwy, Sunset, SC 29685",
    "lat": 35.065,
    "lon": -82.778,
    "category": "Scenic Overlook",
    "description": "South Carolina's highest point at 3,553 ft, with an ADA-accessible observation tower opened in 2019. The tower gives a wide panorama over SC, NC and GA.",
    "highlights": [
      "Summit observation tower",
      "Views into three states",
      "Short walk from parking"
    ],
    "hours": "Sunrise to just past sunset",
    "cost": "Free",
    "website": "https://www.co.pickens.sc.us/departments/parks,_recreation,___tourism/sassafras_mountain_overlook.php",
    "phone": null,
    "best_time": "Clear fall or winter days; sunrise",
    "tips": [
      "Road may close in snow or ice. Final approach is a winding mountain road."
    ],
    "drive_estimate": "2 h 50 min",
    "drive_minutes": 224,
    "drive_miles": 144.6,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.co.pickens.sc.us/departments/parks,_recreation,___tourism/sassafras_mountain_overlook.php",
      "http://discoversouthcarolina.com/articles/enjoy-spectacular-views-from-the-sassafras-mountain-observation-tower"
    ],
    "visited": false,
    "photo": "photos/sassafras-mountain.jpg",
    "photo_credit": {
      "author": "Fredlyfish4",
      "license": "CC BY-SA 4.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Sassafras_Mountain_South_Carolina_2020_6.jpg"
    }
  },
  {
    "id": "jumping-off-rock-overlook",
    "name": "Jumping Off Rock Overlook",
    "town": "Sunset, SC",
    "state": "SC",
    "address": "448 Horsepasture Rd, Sunset, SC 29685 (Jocassee Gorges, Jim Timmerman NRA)",
    "lat": 34.99,
    "lon": -82.94,
    "category": "Scenic Overlook",
    "description": "A rocky overlook above Lake Jocassee, reached by the Horsepasture Road in Jocassee Gorges. It offers wide views of the lake and mountains.",
    "highlights": [
      "Lake Jocassee view",
      "Scenic drive on Horsepasture Rd",
      "Short hike from the road"
    ],
    "hours": "Horsepasture Rd is seasonally open: Mar 20–May 10 and Sep 15–Jan 15 per SCDNR map",
    "cost": "Free",
    "website": null,
    "phone": null,
    "best_time": "Fall color; check road open dates",
    "tips": [
      "Road is gravel and may be gated outside open season. Some Jocassee trails are closed for hurricane damage. Coordinates not independently verified."
    ],
    "drive_estimate": "2 h 40 min",
    "drive_minutes": 285,
    "drive_miles": 154.2,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.dnr.sc.gov/assets/maps/LowResJocasseeMap.pdf",
      "https://www.lakehartwellcountry.com/scenic-overlooks"
    ],
    "visited": false,
    "photo": "photos/jumping-off-rock-overlook.jpg",
    "photo_credit": {
      "author": "MMLewis0001",
      "license": "CC BY-SA 4.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:A_picture_I_took_at_Jumping_Off_Rock,_SC.jpg",
      "license_url": "https://creativecommons.org/licenses/by-sa/4.0",
      "modifications": "Resized by Wikimedia; re-encoded as JPEG"
    }
  },
  {
    "id": "dreher-island-state-park",
    "name": "Dreher Island State Park",
    "town": "Prosperity, SC",
    "state": "SC",
    "address": "3677 State Park Rd, Prosperity, SC 29127",
    "lat": 34.09,
    "lon": -81.41,
    "category": "State Park",
    "description": "A lake-island state park on Lake Murray with trails, fishing and boating. It is a day-use or camping destination.",
    "highlights": [
      "Lake Murray shoreline",
      "Fishing and boat ramps",
      "Hiking trails",
      "Camping"
    ],
    "hours": "Daily dawn to dusk; office 8 am–5 pm",
    "cost": "$6 adults; $3.75 SC seniors; $3.50 ages 6–15; 5 and under free",
    "website": "https://southcarolinaparks.com/dreher-island",
    "phone": "803-364-4152",
    "best_time": "Spring and fall; weekdays",
    "tips": [
      "Swimming is banned in many areas (marina, ramps, docks). Raw coordinates (34.151) looked too far north; replaced with an approximate position, not verified."
    ],
    "drive_estimate": "1 h 40 min",
    "drive_minutes": 117,
    "drive_miles": 74.6,
    "drive_source": "osrm",
    "source_urls": [
      "https://southcarolinaparks.com/dreher-island"
    ],
    "visited": false,
    "photo": "https://www.scpictureproject.org/wp-content/uploads/dreher-island.jpg",
    "photo_credit": {
      "source": "scpictureproject.org",
      "source_url": "https://www.scpictureproject.org/newberry-county/dreher-island-state-park.html"
    }
  },
  {
    "id": "high-falls-state-park",
    "name": "High Falls State Park",
    "town": "Jackson, GA",
    "state": "GA",
    "address": "76 High Falls Park Dr, Jackson, GA 30233",
    "lat": 33.1775,
    "lon": -84.0187,
    "category": "State Park",
    "description": "A Georgia state park around a series of cascades on the Towaliga River and a lake. It has trails to the falls and the ruins of an old mill town.",
    "highlights": [
      "Falls overlook trail",
      "Lake fishing and paddling",
      "Mill ruins",
      "Camping"
    ],
    "hours": "Park 7 am–10 pm; office 8 am–5 pm",
    "cost": "Georgia ParkPass required; fee not confirmed (~$5)",
    "website": "https://gastateparks.org/HighFalls",
    "phone": "478-993-3053",
    "best_time": "Spring or after rain; fall",
    "tips": [
      "Phone shown truncated on source; 478-993-3053 from memory, verify. Just off I-75 Exit 198."
    ],
    "drive_estimate": "2 h 40 min",
    "drive_minutes": 178,
    "drive_miles": 141.5,
    "drive_source": "osrm",
    "source_urls": [
      "https://gastateparks.org/HighFalls",
      "https://www.jamarexploresgeorgia.com/blog/high-falls-state-park-guide"
    ],
    "visited": false,
    "photo": "photos/high-falls-state-park.jpg",
    "photo_credit": {
      "author": "Ysabella Escalona",
      "license": "CC BY-SA 4.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:High_Falls_State_Park_in_Georgia._Summer_2019.jpg"
    }
  },
  {
    "id": "okefenokee-swamp",
    "name": "Okefenokee Swamp",
    "town": "Folkston, GA",
    "state": "GA",
    "address": "Suwannee Canal Recreation Area, 2700 Suwannee Canal Rd, Folkston, GA 31537",
    "lat": 30.738,
    "lon": -82.142,
    "category": "Hike/Nature",
    "description": "A national wildlife refuge covering a huge blackwater swamp. The main entrance has a visitor center, boardwalk, tower and boat tours.",
    "highlights": [
      "Boat tours",
      "Boardwalk and observation tower",
      "Alligators and birds"
    ],
    "hours": "Main entrance hours reduced at times (one notice: Tue–Sun 8–4); confirm with refuge",
    "cost": "Refuge entry fee and tour fees apply; amounts not confirmed",
    "website": "https://www.fws.gov/refuge/okefenokee",
    "phone": null,
    "best_time": "Cool months (Oct–Apr) for wildlife",
    "tips": [
      "Check current hours before the long drive. Street number from memory. Overnight canoe trips need a recreation.gov permit."
    ],
    "drive_estimate": "3 h 50 min",
    "drive_minutes": 302,
    "drive_miles": 223.2,
    "drive_source": "osrm",
    "source_urls": [
      "https://charltoncountyga.us/240/Okefenokee-National-Wildlife-Refuge",
      "https://www.facebook.com/okefenokeewildliferefuge/posts/planning-a-trip-to-the-okefenokee-this-summer-please-be-aware-that-due-to-budget/1935161259837110"
    ],
    "visited": false,
    "photo": "photos/okefenokee-swamp.jpg",
    "photo_credit": {
      "author": "Ryan Hagerty",
      "license": "Public domain",
      "source_url": "https://commons.wikimedia.org/wiki/File:Aerial_view_of_wetlands_in_Okefenokee.jpg"
    }
  },
  {
    "id": "angel-oak-tree",
    "name": "Angel Oak Tree",
    "town": "Johns Island, SC",
    "state": "SC",
    "address": "3688 Angel Oak Rd, Johns Island, SC 29455",
    "lat": 32.7176,
    "lon": -80.0819,
    "category": "Historic",
    "description": "A live oak estimated at 300–400 years old, about 65 ft tall, in a City of Charleston park. The branches spread across a wide lawn.",
    "highlights": [
      "Giant live oak",
      "Gift shop with sweetgrass baskets",
      "Picnic area"
    ],
    "hours": "Mon–Sat 9 am–5 pm; Sun 1–5 pm",
    "cost": "Free",
    "website": "https://www.charleston-sc.gov/Facilities/Facility/Details/Angel-Oak-Park-7",
    "phone": "843-559-3496",
    "best_time": "Morning for fewer crowds",
    "tips": [
      "Short visit; pair with Folly Beach or Charleston."
    ],
    "drive_estimate": "2 h 15 min",
    "drive_minutes": 213,
    "drive_miles": 164.1,
    "drive_source": "osrm",
    "source_urls": [
      "https://charleston-sc.gov/Facilities/Facility/Details/Angel-Oak-Park-7",
      "https://maps.roadtrippers.com/us/johns-island-sc/nature/angel-oak-park"
    ],
    "visited": false,
    "photo": "photos/angel-oak-tree.jpg",
    "photo_credit": {
      "author": "MadeYourReadThis",
      "license": "CC BY-SA 4.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Angel_Oak,_Johns_Island,_South_Carolina.jpg"
    }
  },
  {
    "id": "beaufort-waterfront",
    "name": "Beaufort waterfront",
    "town": "Beaufort, SC",
    "state": "SC",
    "address": "Henry C. Chambers Waterfront Park, 103 Charles St, Beaufort, SC 29902",
    "lat": 32.4325,
    "lon": -80.6725,
    "category": "Historic",
    "description": "A city park on the Beaufort River in the historic downtown, flanked by shops and restaurants. It is the departure point for several tours.",
    "highlights": [
      "Waterfront swings and walk",
      "Historic downtown",
      "Shops and restaurants"
    ],
    "hours": "Open daily (park hours not confirmed)",
    "cost": "Free",
    "website": "https://www.cityofbeaufort.org",
    "phone": null,
    "best_time": "Spring and fall; evenings",
    "tips": [
      "Downtown parking mostly free or metered; walkable. Website is the city's home page."
    ],
    "drive_estimate": "2 h 10 min",
    "drive_minutes": 173,
    "drive_miles": 116.6,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.nps.gov/places/henry-c-chambers-waterfront-park.htm",
      "https://www.beaufort.com/henry-c-chambers-waterfront-park/"
    ],
    "visited": false,
    "photo": "photos/beaufort-waterfront.jpg",
    "photo_credit": {
      "author": "Cdamgen",
      "license": "Public domain",
      "source_url": "https://commons.wikimedia.org/wiki/File:Downtown_Beaufort.JPG",
      "modifications": "Resized by Wikimedia; re-encoded as JPEG"
    }
  },
  {
    "id": "congaree-national-park",
    "name": "Congaree National Park",
    "town": "Hopkins, SC",
    "state": "SC",
    "address": "100 National Park Rd, Hopkins, SC 29061 (Harry Hampton Visitor Center)",
    "lat": 33.7918,
    "lon": -80.7819,
    "category": "Hike/Nature",
    "description": "The largest old-growth bottomland hardwood forest in the US, with an elevated boardwalk through the floodplain. The 2.6-mile boardwalk loop is the main hike.",
    "highlights": [
      "2.6 mi Boardwalk Loop",
      "Champion trees",
      "Kayaking Cedar Creek"
    ],
    "hours": "Park open daily; visitor center hours not confirmed",
    "cost": "Free; no entrance pass needed",
    "website": "https://www.nps.gov/cong",
    "phone": "803-776-4396",
    "best_time": "Spring/fall; mosquitoes are heavy in summer",
    "tips": [
      "Check water-level conditions; the boardwalk can flood. Raw coords were about 4 mi off; corrected to the visitor center."
    ],
    "drive_estimate": "1 h 25 min",
    "drive_minutes": 132,
    "drive_miles": 91.5,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.nps.gov/cong/planyourvisit/fees.htm",
      "https://www.nps.gov/cong/index.htm"
    ],
    "visited": false,
    "photo": "photos/congaree-national-park.jpg",
    "photo_credit": {
      "author": "Fredlyfish4",
      "license": "CC BY-SA 3.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Congaree_boardwalk.JPG",
      "license_url": "https://creativecommons.org/licenses/by-sa/3.0",
      "modifications": "Resized by Wikimedia; re-encoded as JPEG"
    }
  },
  {
    "id": "falls-park-on-the-reedy",
    "name": "Falls Park on the Reedy",
    "town": "Greenville, SC",
    "state": "SC",
    "address": "601 S Main St, Greenville, SC 29601",
    "lat": 34.8448,
    "lon": -82.4016,
    "category": "Hike/Nature",
    "description": "A downtown Greenville park around the Reedy River Falls and the curved Liberty Bridge. It has gardens and walking paths close to Main Street.",
    "highlights": [
      "Reedy River Falls",
      "Liberty Bridge",
      "Gardens and Main St dining"
    ],
    "hours": "6 am–midnight daily (one source says 6 am–10 pm)",
    "cost": "Free entry; parking garage fees apply",
    "website": "https://www.greenvillesc.gov/",
    "phone": "864-467-4355",
    "best_time": "Spring flowers; evenings",
    "tips": [
      "Phone is from memory, verify. Free street parking is limited on weekends."
    ],
    "drive_estimate": "2 h 5 min",
    "drive_minutes": 160,
    "drive_miles": 112.0,
    "drive_source": "osrm",
    "source_urls": [
      "https://greenvillelocaltoday.com/falls-park-on-the-reedy/",
      "https://exa.ai/library/place/h6jgkps3q1b"
    ],
    "visited": false,
    "photo": "photos/falls-park-on-the-reedy.jpg",
    "photo_credit": {
      "author": "CantoV",
      "license": "CC BY-SA 4.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:2024-4-12-Falls_Park_Waterfall_Greenville_South_Carolina_by_Yousef_AbdulHusain.jpg"
    }
  },
  {
    "id": "folly-beach",
    "name": "Folly Beach",
    "town": "Folly Beach, SC",
    "state": "SC",
    "address": "Folly Beach Pier, 101 E Arctic Ave, Folly Beach, SC 29439",
    "lat": 32.6555,
    "lon": -79.9393,
    "category": "Beach/Coast",
    "description": "A barrier-island beach near Charleston with a 1,000+ ft fishing pier operated by Charleston County Parks. It has restaurants and shops nearby.",
    "highlights": [
      "Beach walking",
      "Folly Beach Pier",
      "Surf shops and dining",
      "Edge of America views"
    ],
    "hours": "Pier open daily; hours vary by season",
    "cost": "Pier walk-on free; entrance-lot parking and fishing pass extra",
    "website": "https://www.ccprc.com/1455/Folly-Beach-Pier",
    "phone": "843-762-9516",
    "best_time": "Late spring and early fall; early morning",
    "tips": [
      "Summer weekends fill up; arrive early. Website URL is likely, not verified."
    ],
    "drive_estimate": "2 h 25 min",
    "drive_minutes": 214,
    "drive_miles": 165.2,
    "drive_source": "osrm",
    "source_urls": [
      "https://visitfolly.com/directory/edwin-s-taylor-folly-beach-fishing-pier/",
      "https://www.charlestoncvb.com/plan-your-trip/tours-attractions~204/aquariums-parks~1145/folly-beach-pier~5751.html"
    ],
    "visited": false,
    "photo": "photos/folly-beach.jpg",
    "photo_credit": {
      "author": "Brian Stansberry",
      "license": "CC BY 4.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Folly-Beach-from-pier-sc.jpg"
    }
  },
  {
    "id": "rock-city-gardens",
    "name": "Rock City Gardens",
    "town": "Lookout Mountain, GA",
    "state": "GA",
    "address": "1400 Patten Rd, Lookout Mountain, GA 30750",
    "lat": 34.9731,
    "lon": -85.3497,
    "category": "Scenic Overlook",
    "description": "Hilltop garden attraction on Lookout Mountain with a 4,100-ft Enchanted Trail through giant rock formations, swinging and stone bridges, and Lover's Leap overlook where you can supposedly see seven states. Ends in Fairyland Caverns, a blacklit cave of gnome and fairy-tale dioramas (Mother Goose Village). Timed tickets, sells out on busy days.",
    "highlights": [
      "Needle's Eye squeeze (bypass path available)",
      "Swing-A-Long Bridge or stone bridge for heights-averse",
      "Lover's Leap / Seven States overlook",
      "Fairyland Caverns + Mother Goose Village",
      "Enchanted Garden of Lights Nov 13–Dec 31"
    ],
    "hours": "Daily from 10:00am; closing varies by season (6:30pm Jan–Mar, 9:30–10:30pm summer). Last entry 45 min before close. Check seerockcity.com/hours-calendar",
    "cost": "Online adult from $23 (dynamic pricing); window $43–45 adult, child 3–12 $10 less. Advance online is always cheaper",
    "website": "https://www.seerockcity.com/",
    "phone": "(706) 820-2531",
    "best_time": "Weekday mornings; cool months (Feb–Mar) are comfortable since the ~0.25 mi trail warms you up",
    "tips": [
      "Buy timed tickets online — capacity-limited days sell out",
      "Pairs with Cloudland Canyon and Lula Lake, which are already on this map (same mountain)"
    ],
    "drive_estimate": null,
    "drive_minutes": 304,
    "drive_miles": 268.0,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZPNu28gbT/",
      "https://www.seerockcity.com/tickets-and-passes/",
      "https://www.seerockcity.com/hours-calendar/"
    ],
    "visited": false,
    "added_on": "2026-11-29",
    "photo": "photos/rock-city-gardens.jpg",
    "photo_credit": {
      "author": "Asdaiang14453",
      "license": "CC BY 4.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:View_of_Lover%27s_Leap_at_Rock_City_from_the_Observation_Deck.png"
    }
  },
  {
    "id": "whiteside-mountain",
    "name": "Whiteside Mountain",
    "town": "Highlands, NC",
    "state": "NC",
    "address": "Whiteside Mountain Rd (off US-64 between Highlands and Cashiers), Highlands, NC 28741",
    "lat": 35.0809,
    "lon": -83.1382,
    "category": "Hike/Nature",
    "description": "4,930-ft landmark on the Eastern Continental Divide in Nantahala National Forest with 750-ft sheer cliffs — the tallest bare rock face east of the Rockies. The 2-mile loop climbs a wide old road to the summit ridge, then follows a cable-railed cliff edge with view after view east, south and west. Famous sunrise spot; the TikTok hike was a dawn start.",
    "highlights": [
      "Go counterclockwise (right at the fork) to reach the first overlook sooner",
      "Several cliff-edge overlooks along the top — keep going past the first",
      "Sunrise over the Blue Ridge; peregrine falcons nest on the cliffs",
      "'Standing on a Pluton' geology signs along the ridge"
    ],
    "hours": "Dawn to dusk; day-use trailhead. Lot fills early near holidays and fall weekends",
    "cost": "$3 per vehicle day pass (pay on site by license plate or buy ahead on recreation.gov)",
    "website": "https://www.fs.usda.gov/r08/northcarolina/recreation/whiteside-mountain",
    "phone": "(828) 524-6441",
    "best_time": "Early morning (sunrise) weekdays; October for fall color. Cliff edges are slick with rain/ice",
    "tips": [
      "Whiteside Mountain Rd is tight and narrow — drive slow",
      "Pairs with Highlands/Cashiers waterfalls (Dry Falls, Bridal Veil) and is ~1 h from Caesars Head already on the map",
      "Cold and windy on top even in summer; headlamp for a sunrise start"
    ],
    "drive_estimate": null,
    "drive_minutes": 246,
    "drive_miles": 183.9,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZPNHB7765",
      "https://www.recreation.gov/activitypass/1c8a73a2-5429-11eb-b7f8-9297c1168129",
      "https://ashevilletrails.com/cashiers-highlands-nc/whiteside-mountain-trail/"
    ],
    "visited": false,
    "added_on": "2026-11-29",
    "photo": "photos/whiteside-mountain.jpg",
    "photo_credit": {
      "author": "U.S. Department of Agriculture",
      "license": "Public domain",
      "source_url": "https://commons.wikimedia.org/wiki/File:Whiteside_Mountain_North_Carolina_USDA.jpg"
    }
  },
  {
    "id": "senn-sational-christmas-lights",
    "name": "Senn-Sational Christmas Lights",
    "town": "Aiken, SC",
    "state": "SC",
    "address": "2482 Wire Rd, Aiken, SC 29805",
    "lat": 33.6981,
    "lon": -81.5792,
    "category": "Event",
    "description": "Family-run drive-through Christmas light display on a private property on Wire Road — tunnels of light arches, synchronized trees, inflatables and a radio station to tune into, all seen from your warm car. Free; hot cocoa and cookies sold on select nights.",
    "highlights": [
      "Drive-through, stay in the car",
      "Light arches/tunnels and radio-synced show",
      "Hot cocoa ($2) and cookies on select nights",
      "Free to visit"
    ],
    "hours": "Season roughly Thanksgiving – Dec 30. Sun–Thu 5–9 pm, Fri–Sat 5–10 pm (check their Facebook for nightly open/closed posts)",
    "cost": "Free (donations/cocoa optional)",
    "website": "https://www.facebook.com/p/Senn-Sational-Christmas-Lights-61551994862770",
    "phone": null,
    "best_time": "Weeknights right after dark to avoid the weekend car line; December",
    "tips": [
      "Residential road — queue can back up on weekends, be patient",
      "Pairs with Aiken's downtown lights and Solo Vino / The Backyard already on the map"
    ],
    "drive_estimate": null,
    "drive_minutes": 40,
    "drive_miles": 30.9,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZTP3pjqHd",
      "https://www.wrdw.com/2022/12/09/sennsational-christmas-lights-display-aiken-county",
      "https://www.tackylighttour.com/christmas-lights/sensational-christmas-lights"
    ],
    "visited": false,
    "added_on": "2026-11-29",
    "photo": "https://bloximages.newyork1.vip.townnews.com/postandcourier.com/content/tncms/assets/v3/editorial/4/4d/44db5d8e-772e-11ed-ac1e-83666681b0a9/63923a7c8de98.image.jpg?crop=1763%2C926%2C0%2C124&resize=438%2C230&order=crop%2Cresize",
    "photo_credit": {
      "source": "postandcourier.com",
      "source_url": "https://www.postandcourier.com/aikenstandard/news/local/sennsational-lights-drive-thru-light-display-in-aiken-brings-something-for-all-ages/article_df68a08a-772b-11ed-83fe-c3ea5858e7d3.html"
    }
  },
  {
    "id": "magnolia-cemetery",
    "name": "Magnolia Cemetery",
    "town": "Augusta, GA",
    "state": "GA",
    "address": "702 3rd St, Augusta, GA 30901",
    "lat": 33.4621,
    "lon": -81.957,
    "category": "Historic",
    "description": "Augusta's 60-acre historic cemetery, founded 1818 (oldest marked grave 1800), with brick walls, Victorian monuments, mausoleums and old magnolias. Resting place of seven Confederate generals, 337 Confederate soldiers, poets Paul Hamilton Hayne and James Ryder Randall, and generations of Augusta families. Local legend: the 'Blue Lady', a full-body apparition in a Victorian light-blue dress, seen by paranormal investigators walking between the headstones on Halloween night.",
    "highlights": [
      "Blue Lady ghost legend (Sozo Bear Films 'Unknown Georgia')",
      "Confederate section near the east wall, seven generals",
      "1800s monuments, mausoleums and ironwork",
      "Quiet walking loops under old magnolias"
    ],
    "hours": "Grounds open daylight hours (gates reportedly close ~8 pm); office Mon–Fri 7:30–12 and 1–4",
    "cost": "Free",
    "website": "https://www.augustaga.gov/352/Magnolia",
    "phone": "(706) 821-1746",
    "best_time": "Late afternoon golden light; October for the ghost-story mood (occasional guided history/ghost walks)",
    "tips": [
      "Mausoleum break-ins happened in the past — stay respectful, no night entry without permission",
      "10 min from home; combine with downtown Augusta or Phinizy Swamp"
    ],
    "drive_estimate": null,
    "drive_minutes": 8,
    "drive_miles": 3.6,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZPNHmQXUp",
      "https://en.wikipedia.org/wiki/Magnolia_Cemetery_(Augusta,_Georgia)",
      "https://www.augustaga.gov/352/Magnolia",
      "https://www.augustamuseum.org/Magnolia-Cemetery"
    ],
    "visited": false,
    "added_on": "2026-11-29",
    "photo": "https://www.augustamuseum.org/Resources/887.jpg",
    "photo_credit": {
      "source": "augustamuseum.org",
      "source_url": "https://www.augustamuseum.org/Magnolia-Cemetery"
    }
  },
  {
    "id": "samaria-farm-and-dairy",
    "name": "Samaria Farm & Dairy",
    "town": "Aiken, SC",
    "state": "SC",
    "address": "714 Wrights Mill Rd, Aiken, SC 29801",
    "lat": 33.5673,
    "lon": -81.6519,
    "category": "Food & Drink",
    "description": "Small family-run Grade A raw-milk dairy with an on-farm store: raw Jersey cow and goat milk, eggs, pasture-raised pork and poultry, beef, local honey, goat-milk soap and fudge, bread and SC Certified seasonal produce. Kids can see the cows, goats and other farm animals near the store.",
    "highlights": [
      "Raw Jersey milk and goat milk (bring a cooler)",
      "Farm animals visible from the store yard",
      "Pastured pork, poultry, eggs, honey, fudge",
      "Seasonal peaches, corn, tomatoes, sweet potatoes"
    ],
    "hours": "Farm store Tue–Sat 8 am–1 pm, year-round (closed Sun–Mon)",
    "cost": "Free to visit; pay for goods",
    "website": "https://agriculture.sc.gov/roadside-market/samaria-farm-dairy-llc",
    "phone": "(803) 645-5111",
    "best_time": "Saturday morning early for best selection; summer for produce",
    "tips": [
      "Morning-only hours — plan it as a breakfast run",
      "Pairs with Aiken (Solo Vino / The Backyard) or Senn-Sational lights in December"
    ],
    "drive_estimate": null,
    "drive_minutes": 35,
    "drive_miles": 22.0,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZPNHuG6QV",
      "https://agriculture.sc.gov/roadside-market/samaria-farm-dairy-llc",
      "https://www.farmallegiance.com/farms/samaria-farm-and-dairy-llc",
      "https://www.realmilk.com/farm-directory/samaria-farm-dairy-llc"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "https://bloximages.newyork1.vip.townnews.com/postandcourier.com/content/tncms/assets/v3/editorial/6/a2/6a258e59-ca16-5eb7-9918-67acdadc6565/5f3f2e097b237.image.jpg?crop=1759%2C923%2C0%2C126&resize=1200%2C630&order=crop%2Cresize",
    "photo_credit": {
      "source": "postandcourier.com",
      "source_url": "https://www.postandcourier.com/aikenstandard/news/goats-offer-healthier-dairy-products/article_49e347ae-631e-5e40-83a3-e0968b4a10a2.html"
    }
  },
  {
    "id": "lights-on-the-loop",
    "name": "Lights on the Loop",
    "town": "Alpharetta, GA",
    "state": "GA",
    "address": "2500 Northwinds Pkwy, Alpharetta, GA 30009",
    "lat": 34.0603,
    "lon": -84.2857,
    "category": "Event",
    "description": "Free walk-through holiday light trail along a one-mile stretch of the Alpha Loop greenway between Northwinds Pkwy and Old Milton Pkwy, presented by the Alpha Loop Foundation. Lit nightly Dec 4, 2026 – Jan 4, 2027, 5:30–11 pm. Themed weekends add a Christmas village with booths in the 2500 Northwinds lot: Holiday Music Showcase (Dec 4–5, Alpharetta Symphony/City Band members and local musicians) and Pet-Friendly Weekend with 'Llamas on the Loop' (Dec 18–19).",
    "highlights": [
      "Free, one-mile lit stroll, every night of the season",
      "Dec 4–5 Holiday Music Showcase (opening weekend)",
      "Dec 18–19 Llamas on the Loop, pet-friendly",
      "Christmas village booths on themed weekends"
    ],
    "hours": "Nightly 5:30–11 pm, Dec 4, 2026 – Jan 4, 2027",
    "cost": "Free; free parking at 2500 and 2520 Northwinds Pkwy",
    "website": "https://www.awesomealpharetta.com/lights-on-the-loop-2026",
    "phone": null,
    "best_time": "A themed weekend (Dec 4–5 music, Dec 18–19 llamas); weeknights for a quieter walk",
    "tips": [
      "Make a night of it: ice skating at Avalon, Elf'd UP at UP on the Roof, Miracle on Main Street pop-ups downtown",
      "~2.5 h from home — pair with the Atlanta Christkindl Market already on the map"
    ],
    "drive_estimate": null,
    "drive_minutes": 193,
    "drive_miles": 169.5,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZTP3v3BGK",
      "https://www.awesomealpharetta.com/lights-on-the-loop-2026",
      "https://alpharettalist.com/blog/christmas-lights-near-alpharetta-ga-2026"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "https://bloximages.newyork1.vip.townnews.com/appenmedia.com/content/tncms/assets/v3/editorial/f/ee/fee32ef4-76e4-48e3-9fc3-97b7a264261d/6942bd0e5d0ea.image.jpg?crop=1763%2C926%2C0%2C124&resize=438%2C230&order=crop%2Cresize",
    "photo_credit": {
      "source": "appenmedia.com",
      "source_url": "https://www.appenmedia.com/alpharetta_roswell/lighted-holiday-trail-returning-to-alpharetta-dec-4/article_002cc6ab-3e32-4bf3-9cb8-b524eaaab5cf.html"
    }
  },
  {
    "id": "preachers-rock-woody-gap",
    "name": "Preachers Rock (Woody Gap)",
    "town": "Suches, GA",
    "state": "GA",
    "address": "Woody Gap trailhead, GA-60, Suches, GA 30572 (Chattahoochee NF)",
    "lat": 34.6776,
    "lon": -84.0,
    "category": "Hike/Nature",
    "description": "Short, rewarding Appalachian Trail hike: ~1 mile northbound from the Woody Gap parking area (white AT blazes) to Preachers Rock, a wide rock outcrop with a sweeping view over the Blue Ridge and Big Cedar Mountain. First half-mile is gentle, then switchbacks and stone steps. In winter the ridge gets rime ice and snow while the valleys stay bare — the TikTok was a surprise 'winter paradise' in late November.",
    "highlights": [
      "~2 mi out-and-back, moderate, ~400 ft climb",
      "Big open view east/south over the Blue Ridge",
      "Winter rime ice and snow on the ridge",
      "Dog-friendly; pit toilets and picnic tables at Woody Gap"
    ],
    "hours": "Open year-round, dawn to dusk; GA-60 can ice over in winter",
    "cost": "Free (no parking fee at Woody Gap)",
    "website": "https://gahikes.com/pages/preachers-rock",
    "phone": null,
    "best_time": "Clear cold mornings for ice; October for color. Small lot fills on weekends",
    "tips": [
      "Microspikes in winter — the rock steps ice up",
      "20 min from Blood Mountain / Neel Gap already on the map; do both in a day, or add Vogel/Amicalola"
    ],
    "drive_estimate": null,
    "drive_minutes": 228,
    "drive_miles": 174.7,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZPNxp5G8v",
      "https://gahikes.com/pages/preachers-rock",
      "https://blueridgemountainstravelguide.com/hiking-the-preachers-rock-trail-near-dahlonega-ga",
      "https://www.theoutbound.com/georgia/hiking/hike-the-appalachian-trail-to-preachers-rock"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "photos/preachers-rock-woody-gap.jpg",
    "photo_credit": {
      "author": "Chanilim714",
      "license": "CC BY-SA 3.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Mountain_Chattahoochee_Forest_Georgia_-_panoramio.jpg"
    }
  },
  {
    "id": "ruby-falls",
    "name": "Ruby Falls",
    "town": "Chattanooga, TN",
    "state": "TN",
    "address": "1720 Scenic Hwy, Chattanooga, TN 37409",
    "lat": 35.019,
    "lon": -85.3395,
    "category": "Hike/Nature",
    "description": "145-ft underground waterfall 1,120 ft inside Lookout Mountain, discovered in 1928. Guided Cave Walk: 260-ft elevator down, then just under a mile round trip through the cavern past formations to the lit falls (light show at the end). Castle-style entrance building with the Lookout Mountain Tower overlook and Castle Cafe. Holiday decor and cozy cafe moments in the TikTok.",
    "highlights": [
      "145-ft waterfall deep inside the mountain",
      "Guided Cave Walk ~60–90 min, easy",
      "Lookout Mountain Tower overlook of Chattanooga",
      "Castle Cafe; seasonal Lantern Tours and holiday decor"
    ],
    "hours": "Daily 8 am–8 pm (seasonal variations; last tour ~1 h before close)",
    "cost": "Cave Walk adult $29.95, child 3–12 $19.95, senior $28.95; Lantern/Extreme tours up to $42.95. Timed tickets — buy ahead at rubyfalls.com",
    "website": "https://www.rubyfalls.com/",
    "phone": "(423) 821-2544",
    "best_time": "First tours of the morning or evening slots to avoid lines; cave is 60°F year-round",
    "tips": [
      "Same mountain as Rock City Gardens (already on the map) — combo tickets exist; do both plus Incline Railway in one day",
      "Cave is wet and 60°F; closed-toe shoes"
    ],
    "drive_estimate": null,
    "drive_minutes": 302,
    "drive_miles": 267.0,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZPNxGHJrc",
      "https://www.rubyfalls.com/tickets/",
      "https://www.rubyfalls.com/plan-your-visit/"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "photos/ruby-falls.jpg",
    "photo_credit": {
      "author": "Oydman (talk)",
      "license": "CC BY-SA 3.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:RubyExt2.JPG"
    }
  },
  {
    "id": "garden-lights-holiday-nights-atlanta-botanical-garden",
    "name": "Garden Lights, Holiday Nights (Atlanta Botanical Garden)",
    "town": "Atlanta, GA",
    "state": "GA",
    "address": "1345 Piedmont Ave NE, Atlanta, GA 30309",
    "lat": 33.79,
    "lon": -84.3729,
    "category": "Event",
    "description": "Atlanta's signature holiday light show: millions of lights across the Botanical Garden with synchronized musical shows (Nature's Wonders), the Tunnel of Light, oversized glowing sculptures, outdoor Garden Bars with cocktails and hot chocolate, and s'mores stations. Runs nightly Nov 14, 2026 – Jan 10, 2027; new this year it stays open until midnight (last entry 11 pm).",
    "highlights": [
      "Tunnel of Light and Nature's Wonders light show",
      "Garden Bars, hot chocolate, s'mores stations",
      "Open until midnight — Night Light tickets after 9:30 pm from ~$19",
      "Great date night or family tradition"
    ],
    "hours": "Nightly 5 pm–midnight, Nov 14, 2026 – Jan 10, 2027; last entry 11 pm. Timed tickets",
    "cost": "Adult GA from ~$30 (value/regular/peak nights vary); Night Light after 9:30 pm from $19; Premium VIP more. Members save $5. Parking extra (SAGE deck)",
    "website": "https://atlantabg.org/calendar/garden-lights-holiday-nights/",
    "phone": "(404) 876-5859",
    "best_time": "A weeknight 'value' date, or Night Light after 9:30 pm for cheaper + thinner crowds. Peak weekends sell out — book early",
    "tips": [
      "~2.5 h from home; pair with Atlanta Christkindl Market or Lights on the Loop (Alpharetta) already on the map",
      "Dress warm, it's all outdoors; cocktails are the move"
    ],
    "drive_estimate": null,
    "drive_minutes": 173,
    "drive_miles": 152.1,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZTPwvW3Xn",
      "https://atlantabg.org/calendar/garden-lights-holiday-nights/",
      "https://www.atlantanewsfirst.com/2026/11/12/atlanta-botanical-gardens-garden-lights-holiday-nights-begins-this-weekend"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "photos/garden-lights-holiday-nights-atlanta-botanical-garden.jpg",
    "photo_credit": {
      "author": "TimothyJ",
      "license": "CC BY 2.0",
      "license_url": "https://creativecommons.org/licenses/by/2.0/",
      "source_url": "https://www.flickr.com/photos/15572047@N00/16040315110"
    }
  },
  {
    "id": "fireflies-holiday-lights-segra-park",
    "name": "Fireflies Holiday Lights (Segra Park)",
    "town": "Columbia, SC",
    "state": "SC",
    "address": "1640 Freed St, Columbia, SC 29201",
    "lat": 34.01,
    "lon": -81.029,
    "category": "Event",
    "description": "The Columbia Fireflies' ballpark in the BullStreet District turned into a walk-through winter wonderland — 5th year, over 2 million lights across the concourse and field, with light tunnels, photo spots, concessions and holiday treats. Runs nightly Nov 20, 2026 – Jan 3, 2027.",
    "highlights": [
      "2+ million lights, walk-through on the field and concourse",
      "Light tunnels and photo ops",
      "Ballpark concessions, cocoa and treats",
      "Cheap: $10 (Nov) / $12 (Dec–Jan) per person"
    ],
    "hours": "Nightly 6–9 pm, Nov 20, 2026 – Jan 3, 2027 (closed Thanksgiving, Christmas Day, New Year's Day; NYE 5–8 pm)",
    "cost": "$10 per person November, $12 December–January; +$2 if bought day-of. Under 2 free; military/first responder/senior discounts",
    "website": "https://www.milb.com/columbia/news/261009-fireflies-holiday-lights-tickets-on-sale-now",
    "phone": "(803) 726-4487",
    "best_time": "Weeknight after dinner; buy online ahead to skip the $2 day-of bump",
    "tips": [
      "~1 h 15 from home — easy evening trip; pair with Columbia's Main Street or Riverbanks Zoo Lights Before Christmas",
      "Dress warm — it's all outdoors"
    ],
    "drive_estimate": null,
    "drive_minutes": 84,
    "drive_miles": 68.0,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZTPwvgNv3",
      "https://www.mlb.com/milb/columbia/news/261009-fireflies-holiday-lights-tickets-on-sale-now",
      "https://www.southcarolinaexplorer.com/fireflies-holiday-lights-at-segra-park"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "https://www.southcarolinaexplorer.com/wp-content/uploads/2025/10/fireflies-holiday-lights-segra-park-33-840x560.jpg",
    "photo_credit": {
      "source": "southcarolinaexplorer.com",
      "source_url": "https://www.southcarolinaexplorer.com/fireflies-holiday-lights-at-segra-park"
    }
  },
  {
    "id": "gibbs-gardens",
    "name": "Gibbs Gardens",
    "town": "Ball Ground, GA",
    "state": "GA",
    "address": "1987 Gibbs Dr, Ball Ground, GA 30107",
    "lat": 34.36,
    "lon": -84.415,
    "category": "Hike/Nature",
    "description": "336-acre private estate garden in the north Georgia foothills — one of the largest residential gardens in the US. Japanese Gardens, Manor House gardens, a 40-acre Daffodil hill (Feb–Mar), waterlily ponds, and the seasonal Wildflower Meadow planted each year with zinnias/cosmos to draw monarch butterflies during the fall migration (the TikTok). Fall color peaks late Oct–Nov.",
    "highlights": [
      "Wildflower Meadow + monarchs (Sep–Oct)",
      "Japanese Gardens fall color (Nov)",
      "Daffodils by the millions (late Feb–Mar)",
      "Easy paved paths, cafe, golf-cart tours"
    ],
    "hours": "Seasonal (roughly March – mid-December), closed Monday (site lists Wed–Sun; some seasons Tue–Sun), ~9 am–4 pm. Closed in winter — check gibbsgardens.com before driving",
    "cost": "Adult $20–25, senior $18, child 3–17 $10, under 3 free. No reservations needed",
    "website": "https://gibbsgardens.com/",
    "phone": "(770) 893-1880",
    "best_time": "Late Sept–Oct for wildflowers/monarchs, early Nov for fall color, March for daffodils",
    "tips": [
      "~3 h from home; pair with Amicalola Falls (already on the map, ~45 min away)",
      "Wear walking shoes — miles of paths across hills"
    ],
    "drive_estimate": null,
    "drive_minutes": 245,
    "drive_miles": 206.7,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZTPwvxtgW",
      "https://gibbsgardens.com/",
      "https://www.fox5atlanta.com/news/wild-fall-colors-bloom-at-ball-grounds-gibbs-gardens"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "photos/gibbs-gardens.jpg",
    "photo_credit": {
      "author": "Thomson200",
      "license": "CC0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Gibbs_Gardens_pond,_Feb_2017.jpg"
    }
  },
  {
    "id": "nc-chinese-lantern-festival-koka-booth-amphitheatre",
    "name": "NC Chinese Lantern Festival (Koka Booth Amphitheatre)",
    "town": "Cary, NC",
    "state": "NC",
    "address": "8003 Regency Pkwy, Cary, NC 27518",
    "lat": 35.7292,
    "lon": -78.7954,
    "category": "Event",
    "description": "Walk-through festival of 1,000+ handcrafted Chinese silk lanterns and larger-than-life lit displays around the lake at Koka Booth Amphitheatre, with nightly cultural performances (acrobats, dancers) and food/drink stands. Nov 21, 2026 – Jan 10, 2027.",
    "highlights": [
      "1,000+ silk lanterns and giant lit displays",
      "Nightly cultural performances",
      "Twilight sessions (4:30 pm entry) on select nights",
      "Sensory-Friendly Night Dec 1; free parking"
    ],
    "hours": "Nightly 6–10 pm (arrive by 9), Nov 21, 2026 – Jan 10, 2027; closed Dec 25. Twilight gates 4:30 pm on select nights",
    "cost": "Mobile tickets via Etix (resale from ~$40; official price on boothamphitheatre.com); ages 2 and under free; free general parking",
    "website": "https://www.boothamphitheatre.com/",
    "phone": "(800) 514-3849",
    "best_time": "Weeknight; twilight session to see displays in both daylight and dark",
    "tips": [
      "~4.5 h from home (⚡ 2 charges round trip) — makes sense as an overnight in Raleigh/Durham, not a day trip",
      "Wheelchair accessible; food and drinks sold inside"
    ],
    "drive_estimate": null,
    "drive_minutes": 331,
    "drive_miles": 259.3,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZPNxGSKdU",
      "https://carydaily.com/chinese-lantern-festival",
      "https://bullcitynow.com/nc-chinese-lantern-festival",
      "https://www.tiktok.com/t/ZTPKt3NY4"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "photos/nc-chinese-lantern-festival-koka-booth-amphitheatre.jpg",
    "photo_credit": {
      "author": "bobistraveling",
      "license": "CC BY 2.0",
      "license_url": "https://creativecommons.org/licenses/by/2.0/",
      "source_url": "https://www.flickr.com/photos/91008793@N00/40310900740"
    }
  },
  {
    "id": "wild-lights-at-riverbanks-zoo-and-garden",
    "name": "Wild Lights at Riverbanks Zoo & Garden",
    "town": "Columbia, SC",
    "state": "SC",
    "address": "500 Wildlife Pkwy, Columbia, SC 29210",
    "lat": 34.008742,
    "lon": -81.0731292,
    "category": "Event",
    "description": "Evening walk-through of 60+ handcrafted wildlife lanterns at Riverbanks Zoo, with nightly snowfall, activities, photo ops and Santa visits. Brew Lights (Fri Dec 4, 7–9:30pm) is a 21+ night with craft/local beer and the same lanterns.",
    "highlights": [
      "60+ larger-than-life lantern displays",
      "Nightly snowfall",
      "Santa visits through Dec 23",
      "Private heated igloo rentals",
      "Brew Lights 21+ night Dec 4"
    ],
    "hours": "Select nights Nov 20, 2026 – Jan 10, 2027, 5–9pm (check calendar for open nights); Brew Lights Dec 4, 7–9:30pm",
    "cost": "Wild Lights ticket price unconfirmed (buy online and save; under 2 free; Twinkle Rides Pass add-on $8). Brew Lights $80 (0 members), 21+ only",
    "website": "https://www.riverbanks.org/events/wild-lights",
    "phone": null,
    "best_time": "Evenings on select nights, Nov 20 – Jan 10",
    "tips": [
      "Capacity is limited; buy tickets online in advance",
      "Most animals are off-exhibit at night",
      "Brew Lights gates open 7pm on Dec 4, 21+ with ID",
      "TikTok list said Wild Lights Nov 20 – Jan 10 — matches the official site"
    ],
    "drive_estimate": null,
    "drive_minutes": 83,
    "drive_miles": 67.3,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZPNxGXcNp/",
      "https://www.riverbanks.org/events/wild-lights",
      "https://www.riverbanks.org/events/brew-lights"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "https://www.riverbanks.org/events/assets/graphics/wild-lights/highlight_lanterns1.jpg?v=2026",
    "photo_credit": {
      "source": "riverbanks.org",
      "source_url": "https://www.riverbanks.org/events/wild-lights"
    }
  },
  {
    "id": "junior-league-of-columbia-holiday-market",
    "name": "Junior League of Columbia Holiday Market",
    "town": "Columbia, SC",
    "state": "SC",
    "address": "SC State Fairgrounds, 1200 Rosewood Dr, Columbia, SC 29201",
    "lat": 33.9794797,
    "lon": -81.0216474,
    "category": "Event",
    "description": "40th annual four-day holiday shopping market in the Goodman and Cantey buildings at the SC State Fairgrounds: 140+ merchants with gifts, handcrafted goods and specialty foods, plus Ladies Night Out, the Holiday Ball and Sundaes with Santa. Dates differ from the TikTok (Dec 5–8); the organizer/listing says Dec 3–6, 2026.",
    "highlights": [
      "140+ merchants",
      "Sundaes with Santa",
      "Ladies Night Out",
      "Proceeds fund Junior League of Columbia"
    ],
    "hours": "Dec 3–6, 2026. Thu Dec 3 and Fri Dec 4: 9:30am–5pm; Sun Dec 6: 12–4pm; Saturday hours unconfirmed",
    "cost": "$10 general admission; 20-ticket package $160; kids 12 and under free during regular shopping hours",
    "website": "https://www.jlcolumbia.org/",
    "phone": "(803) 252-4552",
    "best_time": "Thursday/Friday for smaller crowds",
    "tips": [
      "TikTok said Dec 5–8; listings say Dec 3–6 — verify at jlcolumbia.org",
      "Separate pop-up: Azalea Coffee Bar's annual holiday market is reported for Dec 15, but a 2026 date/time could not be confirmed (earlier-year coverage listed it as a 10am–1pm Sunday); check Azalea's social pages"
    ],
    "drive_estimate": null,
    "drive_minutes": 87,
    "drive_miles": 69.3,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZPNxGXcNp/",
      "https://www.lakemurraycountry.com/event/junior-league-of-columbia-holiday-market/2026-12-03",
      "https://events.southcarolina.deals/e/110840/junior-league-of-columbia-holiday-market-2026"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "https://bloximages.newyork1.vip.townnews.com/coladaily.com/content/tncms/assets/v3/editorial/3/e3/3e34aa72-8f6c-4f8d-bdf5-295ce1914738/6933162d9c621.image.jpg?crop=1662%2C873%2C0%2C187&resize=438%2C230&order=crop%2Cresize",
    "photo_credit": {
      "source": "coladaily.com",
      "source_url": "https://www.coladaily.com/communities/there-s-something-for-everybody-39th-annual-holiday-market-kicks-off-in-columbia/article_451a1743-4a24-4cda-8be8-86e2371aa8fc.html"
    }
  },
  {
    "id": "naughty-grinch-pop-up-at-publico-bullstreet",
    "name": "Naughty Grinch Pop-Up at Publico BullStreet",
    "town": "Columbia, SC",
    "state": "SC",
    "address": "2180 Boyce St, Columbia, SC 29201",
    "lat": 34.0174561,
    "lon": -81.0320107,
    "category": "Event",
    "description": "Grinch-themed holiday pop-up bar ('Naughty', 2nd year) inside Publico Kitchen & Tap in the BullStreet District: handcrafted cocktails in themed holiday mugs, all-green lights and figurines, classic holiday movies, and a patio.",
    "highlights": [
      "Grinch-themed cocktails in movie-character mugs",
      "Head-to-toe green decor",
      "Classic holiday movies playing",
      "Patio seating"
    ],
    "hours": "Pop-up runs through Jan 13, 2027; restaurant Mon–Thu 11am–11pm, Fri–Sat 11am–12am, Sun 10am–10pm (event page lists 10am–10pm)",
    "cost": "unconfirmed (menu items à la carte)",
    "website": "https://publicoatbullstreet.com/columbia-bullstreet-publico-kitchen-and-tap-bull-street-events",
    "phone": "803-726-6525",
    "best_time": "Evenings; pair with a BullStreet District walk",
    "tips": [
      "Start date: official page says 'stay tuned', TikTok says Nov 12; a local post says Nov 14 – Jan 2, so confirm the end date (official page says Jan 13, 2027)",
      "Publico 5 Points also runs 'Santa's Pub'"
    ],
    "drive_estimate": null,
    "drive_minutes": 84,
    "drive_miles": 69.3,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZPNxGXcNp/",
      "https://publicoatbullstreet.com/columbia-bullstreet-publico-kitchen-and-tap-bull-street-events",
      "https://publicokitchenandtap.com/columbia-five-points-publico-kitchen-and-tap-5-points-locations"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "https://static.spotapps.co/spots/a3/ca74ed6f4e47da9202879636ba258a/w926",
    "photo_credit": {
      "source": "publicoatbullstreet.com",
      "source_url": "https://publicoatbullstreet.com/columbia-bullstreet-publico-kitchen-and-tap-bull-street-events"
    }
  },
  {
    "id": "holiday-lights-on-the-river-at-saluda-shoals-park",
    "name": "Holiday Lights on the River at Saluda Shoals Park",
    "town": "Columbia, SC",
    "state": "SC",
    "address": "6071 St Andrews Rd, Columbia, SC 29212 (east entrance)",
    "lat": 34.0505544,
    "lon": -81.102616,
    "category": "Event",
    "description": "Drive-through display of millions of lights over about 3 miles along the Saluda River, with a hayride and train ride, tube slides, a laser show on the Wetland Trail, a letter-to-Santa station, Santa photos on select dates, and a gift shop. Official dates are Nov 25 – Dec 31, 2026 (TikTok said Nov 15).",
    "highlights": [
      "3-mile drive-through light route",
      "Winter Wonder tube slides",
      "Hayride and train ride",
      "Laser light show",
      "Santa on select dates"
    ],
    "hours": "Nightly Nov 25 – Dec 31, 2026, 6–10pm; activities closed Thanksgiving, Christmas Eve and Christmas night",
    "cost": "Per car: $25 green nights, $30 yellow, $35 red (Dec 12, Dec 18–23); $50 for 12+ passenger van/trailer/limo; $75 bus. Card fee applies",
    "website": "https://icrc.net",
    "phone": null,
    "best_time": "Green nights (e.g. Sun–Thu) for lighter traffic",
    "tips": [
      "Advance tickets are valid only for the chosen night; no refunds or transfers",
      "Santa dates: Nov 27–29, Dec 4–7, Dec 11–13, Dec 17–23",
      "Coordinates approximate (road-level geocode)"
    ],
    "drive_estimate": null,
    "drive_minutes": 78,
    "drive_miles": 65.8,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZPNxGXcNp/",
      "https://www.lakemurraycountry.com/event/holiday-lights-on-the-river-2/2026-11-25",
      "https://kiddingaroundcolumbia.com/holiday-lights-on-the-river-columbia"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "https://icrc.net/sites/default/files/styles/page_feature_image/public/uploads/feature-images/holiday-lights-26-web-banner.png?itok=l70gy54d",
    "photo_credit": {
      "source": "icrc.net",
      "source_url": "https://icrc.net/event/holiday-lights-river-1"
    }
  },
  {
    "id": "riverdance-at-river-gorge-ranch",
    "name": "Riverdance at River Gorge Ranch",
    "town": "Guild (Jasper), TN",
    "state": "TN",
    "address": "300 The Gorge Dr, Guild, TN 37340 (entrance ~10213 SR-156)",
    "lat": 35.035,
    "lon": -85.53,
    "category": "Food & Drink",
    "description": "Mountaintop restaurant on Aetna Mountain ~25 min west of Chattanooga, built on the rim of the Tennessee River Gorge — the lawn of Adirondack chairs facing the river bend at sunset is the 'dinner with a view' from the TikTok. Southern scratch kitchen: artisan pizzas, steaks, Dover sole, chicken piccata; seats 700 with bar, patio and fire pits. Opened 2025.",
    "highlights": [
      "Sunset over the Tennessee River Gorge from the lawn",
      "Fire pits + Adirondack chairs, patio dining",
      "Big menu (pizza to steaks), full bar",
      "Central Time Zone — plan dinner an hour 'earlier'"
    ],
    "hours": "Mon–Thu 10 am–10 pm, Fri 10 am–11 pm, Sat 9:30 am–11 pm, Sun 10 am–10 pm (Central Time)",
    "cost": "Entrées roughly $18–45; no cover to sit on the lawn",
    "website": "https://www.riverdancetn.com/",
    "phone": "(423) 602-7503",
    "best_time": "Arrive 45 min before sunset; reserve ahead on weekends",
    "tips": [
      "⚠ Pin is approximate (ranch entrance off SR-156; follow signs up the mountain) — use the address in Maps",
      "Pairs with Rock City / Ruby Falls (already on the map) — Lookout Mountain by day, Riverdance for sunset dinner"
    ],
    "drive_estimate": null,
    "drive_minutes": 321,
    "drive_miles": 284.5,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZTPwvqe7n",
      "https://www.riverdancetn.com/contact",
      "https://www.rivergorge.com/riverdance",
      "https://www.visitchattanooga.com/blog/post/outdoor-eating-options"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "https://www.eventbrite.com/_next/image?url=https%3A%2F%2Fimg.evbuc.com%2Fhttps%253A%252F%252Fcdn.evbuc.com%252Fimages%252F1185052355%252F237284142900%252F1%252Foriginal.20260520-162108%3Fcrop%3Dfocalpoint%26fit%3Dcrop%26w%3D940%26auto%3Dformat%252Ccompress%26q%3D75%26sharp%3D10%26fp-x%3D0.495%26fp-y%3D0.507%26s%3Dfa79435ed911e59493da0f31fad7cea3&w=940&q=75",
    "photo_credit": {
      "source": "eventbrite.com",
      "source_url": "https://www.eventbrite.com/e/ibn-evening-social-riverdance-at-river-gorge-ranch-guild-tn-tickets-1987966613656?aff=ebdssbdestsearch"
    }
  },
  {
    "id": "nights-of-a-thousand-candles-brookgreen-gardens",
    "name": "Nights of a Thousand Candles (Brookgreen Gardens)",
    "town": "Murrells Inlet, SC",
    "state": "SC",
    "address": "1931 Brookgreen Garden Dr, Murrells Inlet, SC 29576",
    "lat": 33.5211,
    "lon": -79.0922,
    "category": "Event",
    "description": "Brookgreen Gardens' signature holiday event: 2,700+ hand-lit candles plus thousands of lights through the historic sculpture gardens and live oaks, with carolers, live music, hot cider and wine. Select nights Nov 27, 2026 – Jan 3, 2027, 4–9 pm. Timed-entry tickets sell out.",
    "highlights": [
      "Candlelit sculpture gardens under live oaks",
      "Live music, carolers, cider/wine stands",
      "Select nights only (Thu–Sun) — see dates",
      "Pair with a Murrells Inlet MarshWalk dinner"
    ],
    "hours": "4–9 pm on: Nov 27–29; Dec 3–6, 10–13, 17–20, 29–31; Jan 1–3",
    "cost": "Adult $40, child 4–12 $20 (members $35/$15); tickets only via brookgreen.org, often sell out",
    "website": "https://www.brookgreen.org/events/nights-thousand-candles",
    "phone": "(843) 235-6000",
    "best_time": "Arrive at 4 pm opening to see daylight-to-dusk; weeknights thinner",
    "tips": [
      "~3.5 h from home — overnight in Murrells Inlet / Pawleys Island; Huntington Beach State Park is across the road",
      "Wear comfortable shoes, paths are long; bring a jacket"
    ],
    "drive_estimate": null,
    "drive_minutes": 271,
    "drive_miles": 213.1,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZTPwcdymd",
      "https://www.brookgreen.org/events/nights-thousand-candles",
      "https://www.wmbfnews.com/2026/07/31/nights-thousand-candles-returning-brookgreen-gardens-this-holiday-season"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "https://www.charlestonmag.com/sites/default/files/hammock-coast-1.png",
    "photo_credit": {
      "source": "charlestonmag.com",
      "source_url": "https://charlestonmag.com/features/a_hammock_coast_holiday_brookgreen_gardens_nights_of_a_thousand_candles_plus_more_magical"
    }
  },
  {
    "id": "greenville-christmas-market-grand-bohemian-lodge",
    "name": "Greenville Christmas Market (Grand Bohemian Lodge)",
    "town": "Greenville, SC",
    "state": "SC",
    "address": "44 E Camperdown Way, Greenville, SC 29601",
    "lat": 34.8443,
    "lon": -82.4012,
    "category": "Event",
    "description": "European-style Christmas village on the grounds of the Grand Bohemian Lodge, on the Reedy River overlooking Falls Park. Local artisan vendors (leather, ornaments, jewelry, ceramics, local perfumes), baked goods, Dubai-chocolate cups, Dip It cookies, hot chocolate/cider/coffee, Santa photos on select dates, mistletoe kissing booth, carolers and live music. Free admission. Dinner at Between the Trees or drinks by the lobby fireplace / Spirit & Bower 'Winter Wonderland'.",
    "highlights": [
      "European-inspired Christmas village by Falls Park",
      "Local artisan gifts, sweets, hot drinks",
      "Santa photos, carolers, live music on select days",
      "Free admission; Between the Trees dinner next door"
    ],
    "hours": "Remaining 2026 dates: Dec 3–5 10–8; Dec 6 10–4; Dec 10–12 10–8; Dec 13 10–4; Dec 15–16 10–6; Dec 17–19 10–8; Dec 20 10–4; Dec 21–23 10–6; Dec 24 12–4; Dec 25 closed; Dec 26 10–8; Dec 27 from 10. Check site — subject to change",
    "cost": "Free admission; paid parking (Camperdown / Falls Park garages)",
    "website": "https://greenvillechristmasmarket.com/",
    "phone": "(864) 672-1200",
    "best_time": "Weekday evenings or right at 10 am opening on weekends; late afternoon for Falls Park lights + market",
    "tips": [
      "~2 h from home; same trip as Falls Park / Swamp Rabbit Trail",
      "Make a reservation for Between the Trees if you want the full evening"
    ],
    "drive_estimate": null,
    "drive_minutes": 160,
    "drive_miles": 112.0,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZTPwc8Yet",
      "https://greenvillechristmasmarket.com/"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "https://marriott.scene7.com/is/image/marriotts7prod/ak-gspak-christmas-market-41341",
    "photo_credit": {
      "source": "marriott.com",
      "source_url": "https://www.marriott.com/en-us/hotels/gspak-grand-bohemian-lodge-greenville-autograph-collection/experiences/holidays-in-greenville/"
    }
  },
  {
    "id": "cowabunga-fluffy-cow-ranch-crawford-double-o-farm",
    "name": "Cowabunga Fluffy Cow Ranch (Crawford Double O Farm)",
    "town": "Thomson, GA",
    "state": "GA",
    "address": "4579 Wrightsboro Rd, Thomson, GA 30824",
    "lat": 33.4844,
    "lon": -82.5058,
    "category": "Hike/Nature",
    "description": "Working Scottish Highland cattle farm 40 min from home with free-roaming fluffy cows, llamas, alpacas, goats, sheep and lambs you can pet, brush and feed. Stay overnight in a decorated glamping yurt (heat/AC, sleeps up to 5) or book a day visit / 'Cowabunga Café' hangout on Eventbrite. Add-ons: bottle-feeding baby animals, Moo-rning milk & honey buns, Games with Goats, outdoor movie night, s'mores, hot-chocolate bar. Birthday parties and seasonal events too.",
    "highlights": [
      "Pet and feed Highland cows, llamas, goats, lambs",
      "Glamping yurt (Dolly's Disco Yurt) via Airbnb",
      "Day visits / Cowabunga Café hangouts on Eventbrite",
      "Add-ons: bottle feeding, movie night, s'mores"
    ],
    "hours": "By reservation only — day visits via Eventbrite, stays via Airbnb; yurt nights listed on their Facebook",
    "cost": "Day experiences from ~$25–80 per add-on; yurt roughly $100–200+/night (Airbnb, varies)",
    "website": "https://crawford.thehavenfieldexperience.com/",
    "phone": null,
    "best_time": "Spring for lambs/calves; cool evenings for fire pit + movie night",
    "tips": [
      "Closest 'getaway' on the map — 40 min, no charge needed",
      "Book ahead; weekend yurt nights sell out. Check their Facebook for open dates"
    ],
    "drive_estimate": null,
    "drive_minutes": 44,
    "drive_miles": 36.2,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZPNxGE18T",
      "https://crawford.thehavenfieldexperience.com/",
      "https://www.eventbrite.com/e/cowabunga-cafe-crawfords-double-o-farm-georgia-tickets-1983543237218",
      "https://www.airbnb.com/rooms/1390751555091649585"
    ],
    "visited": false,
    "added_on": "2026-11-30",
    "photo": "https://augustatoday.com/uploads/2025/08/GettyImages-477257959-1025x683-bc08469.jpeg?auto=webp",
    "photo_credit": {
      "source": "augustatoday.com",
      "source_url": "https://augustatoday.com/2025/08/12/go-for-a-glamping-getaway-with-highland-cows-in-thomson/"
    }
  },
  {
    "id": "sara-s-farm-adventure",
    "name": "Sara's Farm Adventure",
    "town": "Trenton, SC",
    "state": "SC",
    "address": "130 Greenhouse Road, Trenton, SC 29847",
    "lat": 33.720654,
    "lon": -81.844467,
    "category": "Event",
    "description": "Edgefield County farm ~30 min from Augusta with a fall Pumpkin Fest (PumpkinTown, corn maze, pumpkin patch, petting zoo, hayrides, 20+ attractions) and, in winter, the Santa's Southern Lights Christmas lights trail. The closest stop on the list to home.",
    "highlights": [
      "PumpkinTown, corn maze, pick-your-own pumpkins",
      "Petting zoo, pig races, jumping pillow, wagon rides",
      "Jack O'Lantern Lane night trail (fall, combo ticket)",
      "Santa's Southern Lights Christmas trail with Santa, s'mores, hot cocoa"
    ],
    "hours": "2026 Pumpkin Fest ran Sep 17–Nov 8 (over). Now: Santa's Southern Lights Nov 27–Jan 3, Fri–Sun 1–9pm; closed Thanksgiving, Christmas, New Year's Day. 2027 dates TBD.",
    "cost": "General admission 1.99 online / 4.99 gate (ages 3+; 2 and under free). Combo (incl. light trail, required for Santa's Southern Lights) 6.99 online / 9.99 gate. Season pass 9.99. Fees extra; apple cannons, paintball, gem mining, goat food cost extra.",
    "website": "https://www.sarasfarmadventure.com",
    "phone": "(803) 710-2033",
    "best_time": "Fall: late Sep–early Nov (Pumpkin Fest). Winter: Fri–Sun evenings through Jan 3.",
    "tips": [
      "Tickets are final sale, non-refundable, and tied to the season/event they're bought for",
      "Outdoor and weather-dependent; check their social media before you go",
      "Buy online — cheaper than the gate"
    ],
    "drive_estimate": null,
    "drive_minutes": 28,
    "drive_miles": 17.5,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZTPKNCvAx",
      "https://www.sarasfarmadventure.com/pricing",
      "https://www.sarasfarmadventure.com/pumpkin-fest",
      "https://www.sarasfarmadventure.com/santas-southern-lights",
      "https://www.sarasfarmadventure.com/faqs"
    ],
    "visited": false,
    "added_on": "2026-12-01",
    "photo": "https://static.wixstatic.com/media/9ecc58_1320e6b62103443fb11c8389104e1623%7Emv2.jpg/v1/fit/w_2500,h_1330,al_c/9ecc58_1320e6b62103443fb11c8389104e1623%7Emv2.jpg",
    "photo_credit": {
      "source": "sarasfarmadventure.com",
      "source_url": "https://www.sarasfarmadventure.com/faqs"
    }
  },
  {
    "id": "sky-top-orchard",
    "name": "Sky Top Orchard",
    "town": "Flat Rock, NC",
    "state": "NC",
    "address": "1193 Pinnacle Mountain Rd, Flat Rock, NC 28731",
    "lat": 35.2366219,
    "lon": -82.4380496,
    "category": "Food & Drink",
    "description": "Family-run Blue Ridge apple orchard (since 1967) near Flat Rock, famous for hot apple cider donuts. U-pick, hayrides, bee train, apple cannon, gem mine, animal barn, playground and mountain views; free entry and parking. CLOSED for 2026 (final day Nov 29) — reopens summer 2027.",
    "highlights": [
      "Fresh apple cider donuts",
      "U-pick apples (timed tickets new in 2026)",
      "Hayride, bee train, apple cannon, gem mine",
      "Pie in the Sky pizza, pies, cider, kettle corn",
      "Observation tower, animal barn, playground"
    ],
    "hours": "Closed for the 2026 season (last day Nov 29). Typical season late Jul–late Nov, daily; 9–5 (9–6 Sep–Oct); closed Thanksgiving. 2027 opening date unconfirmed.",
    "cost": "Entry and parking free. U-pick 0/bag (up to 5 pickers; extra pickers ); hayride ; bee train ; apple cannon  for 8 apples (per 2026 third-party guide). Cards add 2.15% fee.",
    "website": "https://www.skytoporchard.com",
    "phone": "(828) 692-7930",
    "best_time": "Sep–Oct for peak apples; weekday afternoons are least crowded. Check 2027 opening date.",
    "tips": [
      "Reserve timed u-pick tickets online (released Wednesdays at noon); walk-up picking isn't guaranteed",
      "No strollers or bags in picking fields",
      "Cider donuts freeze well",
      "Dogs on leash welcome (third-party guide)"
    ],
    "drive_estimate": null,
    "drive_minutes": 214,
    "drive_miles": 145.9,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZTPKNCvAx",
      "https://www.skytoporchard.com",
      "https://www.skytoporchard.com/u-pick",
      "https://www.skytoporchard.com/faqs",
      "https://thecrewof3.com/ourblog/sky-top-orchard-with-kids-apple-picking-near-greenville-sc-2026-guide"
    ],
    "visited": false,
    "added_on": "2026-12-01",
    "photo": "https://static.wixstatic.com/media/2a68b7_fab50c485b3c4f5f991205e57a619a02%7Emv2.jpg/v1/fit/w_2500,h_1330,al_c/2a68b7_fab50c485b3c4f5f991205e57a619a02%7Emv2.jpg",
    "photo_credit": {
      "source": "skytoporchard.com",
      "source_url": "https://www.skytoporchard.com/area-information"
    }
  },
  {
    "id": "blue-ridge-scenic-railway-and-downtown-blue-ridge",
    "name": "Blue Ridge Scenic Railway & Downtown Blue Ridge",
    "town": "Blue Ridge, GA",
    "state": "GA",
    "address": "241 Depot St, Blue Ridge, GA 30513",
    "lat": 34.8655584,
    "lon": -84.3247342,
    "category": "Historic",
    "description": "Historic excursion railway based at the downtown Blue Ridge depot, beside a walkable mountain-town square with shops, restaurants and a park. Seasonal trains include the 1-hour Holiday Express with Santa (Nov 27–Dec 24, 2026).",
    "highlights": [
      "Scenic train rides from the downtown depot",
      "Holiday Express: carols, The Night Before Christmas, Santa, jingle bell & candy cane for kids",
      "Walkable downtown shops, cafes and park",
      "Kid-friendly mountain town"
    ],
    "hours": "Ticket office 9am–4pm ET daily. Holiday Express dates Nov 27–29, Dec 5–6, 12–13, 19–24, 2026 at 10am, noon, 2pm (some 4pm). Through end of 2026 only 2-hour excursions and 1-hour Holiday Express run (flood recovery in McCaysville/Copperhill).",
    "cost": "Holiday Express: 6.99 ages 13+, 6.99 ages 2–12, infants free (before fees/taxes). Regular excursion prices unconfirmed. Downtown is free to walk.",
    "website": "https://brscenic.com",
    "phone": "(877) 413-8724",
    "best_time": "Dec for the Holiday Express (book early — sells out); fall foliage Oct for regular trains.",
    "tips": [
      "Holiday trains sell out fast; book ahead",
      "Board 30 min before departure; arrive ~45 min early",
      "Refunds up to 48h before, minus 0/adult, /child"
    ],
    "drive_estimate": null,
    "drive_minutes": 270,
    "drive_miles": 212.5,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZTPKNCvAx",
      "https://brscenic.com/holiday-special-rides/",
      "https://www.blueridgemountains.com/events/annual-events/holiday-express-train/",
      "https://christmasinblueridge.com/holiday-express-train/"
    ],
    "visited": false,
    "added_on": "2026-12-01",
    "photo": "photos/blue-ridge-scenic-railway-and-downtown-blue-ridge.jpg",
    "photo_credit": {
      "author": "Thomson M",
      "license": "CC BY 3.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Downtown_Blue_Ridge_-_panoramio.jpg"
    }
  },
  {
    "id": "barnwell-state-park",
    "name": "Barnwell State Park",
    "town": "Blackville, SC",
    "state": "SC",
    "address": "223 State Park Rd, Blackville, SC 29817",
    "lat": 33.3314,
    "lon": -81.3034,
    "category": "State Park",
    "description": "Quiet 1930s CCC-built state park near Blackville with three small fishing lakes (bass, bream, crappie, catfish), a historic stone spillway, the 1.5-mile Dogwood Nature Trail past two ponds, the picnic area and a fishing pier, five lakeside cabins and a campground. Free admission — one of the few SC parks with no entry fee.",
    "highlights": [
      "Free admission",
      "Three fishing lakes + pier (SC license required)",
      "Dogwood Nature Trail, 1.5 mi easy loop",
      "Five cabins and campsites a short walk from the water",
      "Historic CCC spillway when it's flowing"
    ],
    "hours": "Daily 9 am–dark, year-round; office 11 am–noon and 4–5 pm",
    "cost": "Free. Cabins/campsites extra (book on southcarolinaparks.com)",
    "website": "https://southcarolinaparks.com/barnwell",
    "phone": "(803) 284-2212",
    "best_time": "Spring (dogwoods) or after heavy rain for the spillway; fall for fishing",
    "tips": [
      "~1 h from home — easy half-day; pair with Blackville's Healing Springs (free artesian spring water, 2 mi away)",
      "Bring a cooler and rods; pedal boats/kayaks sometimes rentable at the office"
    ],
    "drive_estimate": null,
    "drive_minutes": 74,
    "drive_miles": 48.4,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZTPKwLXhG",
      "https://southcarolinaparks.com/barnwell"
    ],
    "visited": false,
    "added_on": "2026-12-01",
    "photo": "photos/barnwell-state-park.jpg",
    "photo_credit": {
      "author": "Evanoco",
      "license": "CC BY-SA 4.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Barnwell_State_Park_SC.jpg"
    }
  },
  {
    "id": "whitewater-falls-upper-whitewater-falls",
    "name": "Whitewater Falls (Upper Whitewater Falls)",
    "town": "Sapphire, NC",
    "state": "NC",
    "address": "NC-281, Nantahala National Forest, Sapphire, NC 28774",
    "lat": 35.02826627,
    "lon": -83.0108056,
    "category": "Hike/Nature",
    "description": "At 411 ft, Upper Whitewater Falls is the tallest waterfall east of the Rockies. A paved, wheelchair-accessible 1/4-mile path from the parking lot leads to the upper overlook.",
    "highlights": [
      "411-ft plunge, highest east of the Rockies",
      "Paved accessible path to upper overlook",
      "Lower overlook via 154 wooden steps"
    ],
    "hours": "Dawn to dusk, year-round",
    "cost": "$3 per vehicle per day; $15 annual pass (also good at Dry Falls and Whiteside Mountain)",
    "website": "https://www.fs.usda.gov/r08/northcarolina/recreation/whitewater-falls",
    "phone": "(828) 524-6441 (Nantahala Ranger District)",
    "best_time": "unconfirmed",
    "tips": [
      "Only ~15 min from Whiteside Mountain, already on the map; Dry Falls is also nearby",
      "Pay at the self-service fee station or buy a pass in advance on recreation.gov",
      "Half-mile spur trail drops ~600 ft to the river and Foothills Trail for more energetic hikers"
    ],
    "drive_estimate": null,
    "drive_minutes": 222,
    "drive_miles": 168.0,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.fs.usda.gov/r08/northcarolina/recreation/whitewater-falls",
      "https://www.tiktok.com/t/ZPNCWDRAh"
    ],
    "visited": false,
    "added_on": "2026-12-02",
    "photo": "photos/whitewater-falls-upper-whitewater-falls.jpg",
    "photo_credit": {
      "author": "NoobThreePointOh",
      "license": "CC BY 4.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Whitewaterfalls.jpg"
    }
  },
  {
    "id": "dry-falls",
    "name": "Dry Falls",
    "town": "Highlands, NC",
    "state": "NC",
    "address": "US-64 (Cullasaja Gorge), ~2 mi west of Highlands, NC 28741",
    "lat": 35.06883451,
    "lon": -83.23896368,
    "category": "Hike/Nature",
    "description": "A 75-ft waterfall in the Cullasaja Gorge on the Mountain Scenic Byway (US-64). An accessible walkway gives an overlook view, and a trail leads you behind the falls.",
    "highlights": [
      "Walk behind the 75-ft falls",
      "Accessible overlook walkway"
    ],
    "hours": "unconfirmed (a third-party listing shows 6:30 AM-9 PM)",
    "cost": "$3 per vehicle per day; $15 annual pass (also good at Whitewater Falls and Whiteside Mountain)",
    "website": "https://www.fs.usda.gov/r08/northcarolina/recreation/dry-falls",
    "phone": "(828) 524-6441 (Nantahala Ranger District)",
    "best_time": "unconfirmed",
    "tips": [
      "~10 min from Highlands",
      "No restrooms on site",
      "Cell service is spotty, so buy the pass on recreation.gov beforehand or use the fee box",
      "Also on US-64: Bridal Veil Falls (drive under it, ~2 mi east) and Cullasaja Falls"
    ],
    "drive_estimate": null,
    "drive_minutes": 246,
    "drive_miles": 190.2,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.fs.usda.gov/r08/northcarolina/recreation/dry-falls",
      "https://www.tiktok.com/t/ZPNCWDRAh"
    ],
    "visited": false,
    "added_on": "2026-12-02",
    "photo": "photos/dry-falls.jpg",
    "photo_credit": {
      "author": "Zhans33",
      "license": "CC BY-SA 3.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Dry_Falls2.JPG"
    }
  },
  {
    "id": "looking-glass-falls",
    "name": "Looking Glass Falls",
    "town": "Brevard, NC",
    "state": "NC",
    "address": "US-276, Pisgah National Forest, near Brevard, NC 28768",
    "lat": 35.29595238,
    "lon": -82.76789115,
    "category": "Hike/Nature",
    "description": "A 60-ft waterfall visible from US-276 in Pisgah National Forest, one of the most photographed in the East. A viewing deck at the top has stairs down to the creek.",
    "highlights": [
      "60-ft single drop, visible from the road",
      "Top viewing deck plus stairs to the creek"
    ],
    "hours": "Year-round; unconfirmed daily hours",
    "cost": "Free",
    "website": "https://www.fs.usda.gov/r08/northcarolina/recreation/looking-glass-falls-scenic-area",
    "phone": "(828) 866-3437 (Pisgah Ranger District)",
    "best_time": "unconfirmed",
    "tips": [
      "Parking is limited; don't park in the road",
      "No restrooms, no lifeguard",
      "Same road: Sliding Rock (summer, ~$5) and Moore Cove Falls (1.5-mi hike, free). Fees for these are from Sol's notes and unconfirmed by me"
    ],
    "drive_estimate": null,
    "drive_minutes": 246,
    "drive_miles": 190.7,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.fs.usda.gov/r08/northcarolina/recreation/looking-glass-falls-scenic-area",
      "https://www.tiktok.com/t/ZPNCWDRAh"
    ],
    "visited": false,
    "added_on": "2026-12-02",
    "photo": "photos/looking-glass-falls.jpg",
    "photo_credit": {
      "author": "Ze Blitzkrieg",
      "license": "CC BY-SA 3.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Looking_Glass_Falls_2012.jpg"
    }
  },
  {
    "id": "chimney-rock-state-park",
    "name": "Chimney Rock State Park",
    "town": "Chimney Rock, NC",
    "state": "NC",
    "address": "431 Main St, Chimney Rock, NC 28720",
    "lat": 35.4389,
    "lon": -82.2511,
    "category": "State Park",
    "description": "315-ft granite monolith with a 26-story elevator inside the mountain and 75-mile views over Lake Lure and Hickory Nut Gorge. Reopened June 2025 after Hurricane Helene; all four main trails (Outcroppings, Exclamation Point, Skyline, Hickory Nut Falls 404-ft waterfall) are open again.",
    "highlights": [
      "Chimney Rock summit + elevator",
      "Hickory Nut Falls (404 ft)",
      "Exclamation Point view of Lake Lure",
      "Peak fall color late Oct-early Nov"
    ],
    "hours": "Daily. Gate 8:30 AM; Nov 2-spring: last entry 4:30 PM, closes 6 PM (summer: last entry 5:30, closes 7). Reservations required online.",
    "cost": "$17 adult, $8 youth 5-15, under 4 free (1-day ticket). AAA/senior/military $2 off.",
    "website": "https://www.chimneyrockpark.com/",
    "phone": null,
    "best_time": "Late Oct-early Nov for foliage; weekday mornings to beat the shuttle/parking crowd",
    "tips": [
      "Buy timed tickets online before driving up; walk-ups can sell out",
      "Free Eagle Rock/Weed Patch trails of the larger state park are still closed post-Helene; the paid attraction is what is open",
      "Lake Lure Flowering Bridge gardens 5 min away are free"
    ],
    "drive_estimate": null,
    "drive_minutes": 220,
    "drive_miles": 164.4,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZT5ea5v1k",
      "https://lakelureinsider.com/whats-open-now",
      "https://www.chimneyrockpark.com/info-and-tickets/"
    ],
    "visited": false,
    "added_on": "2026-12-03",
    "photo": "photos/chimney-rock-state-park.jpg",
    "photo_credit": {
      "author": "Jmturner",
      "license": "Public domain",
      "source_url": "https://commons.wikimedia.org/wiki/File:Chimney_Rock_State_Park-20080811.jpeg"
    }
  },
  {
    "id": "brick-pond-park",
    "name": "Brick Pond Park",
    "town": "North Augusta, SC",
    "state": "SC",
    "address": "88 Georgia Ave, North Augusta, SC 29841",
    "lat": 33.4876,
    "lon": -81.9758,
    "category": "Hike/Nature",
    "description": "A 40-acre restored wetland in downtown North Augusta, built on the old brickworks site next to the Savannah River. Boardwalks, a covered bridge and gravel paths loop past the ponds, small waterfalls and a wildlife viewing pavilion; turtles, herons and the occasional alligator are regulars. Connects to the Greeneway and Hammond's Ferry.",
    "highlights": [
      "Boardwalk and covered bridge over the ponds",
      "Wildlife viewing pavilion on East Pond",
      "Lookout dock on West Pond",
      "Waterfalls in the constructed wetland",
      "Links to the Greeneway trail"
    ],
    "hours": "Dawn to dusk, daily",
    "cost": "Free",
    "website": "https://www.northaugustasc.gov/government/city-departments/engineering-public-works/stormwater-management/brick-pond-park",
    "phone": null,
    "best_time": "Early morning or golden hour for wildlife and light",
    "note": "A little kiss made this place worth remembering",
    "tips": [
      "Fishing allowed only in West Pond (dawn to dusk)",
      "Restrooms are in the city parking deck, not in the park"
    ],
    "drive_estimate": null,
    "drive_minutes": 5,
    "drive_miles": 1.5,
    "drive_source": "osrm",
    "source_urls": [
      "https://maps.app.goo.gl/d4CzkWJbP4kQuFkf9"
    ],
    "visited": false,
    "added_on": "2026-12-22",
    "photo": "https://www.scpictureproject.org/wp-content/uploads/brick-pond-park-augusta-sc.jpg",
    "photo_credit": {
      "source": "scpictureproject.org",
      "source_url": "https://www.scpictureproject.org/aiken-county/brick-pond-park.html"
    }
  },
  {
    "id": "savannah-pirates-and-treasure-museum",
    "name": "Savannah Pirates & Treasure Museum",
    "town": "Savannah, GA",
    "state": "GA",
    "address": "209 W. St. Julian Street, Savannah, GA 31401",
    "lat": 32.0802,
    "lon": -81.0912,
    "category": "Historic",
    "description": "Self-guided pirate museum with authentic 17th- and 18th-century artifacts and interactive exhibits. Features a pirate-themed tavern (Pirate's Tavern) with nautically themed drinks.",
    "highlights": [
      "Authentic pirate artifacts from the Golden Age",
      "Interactive exhibits",
      "Pirate's Tavern with themed drinks",
      "Family-friendly self-guided tour"
    ],
    "hours": "Daily 10am-6pm, last entry 5:15pm",
    "cost": "$12.99 museum entry; $20.99 museum + drink ticket (grand opening deals)",
    "website": "https://www.savannahpiratesmuseum.com",
    "phone": "(912) 200-5033",
    "best_time": null,
    "tips": [
      "Allow 1-2 hours for a thorough visit",
      "Photography encouraged"
    ],
    "drive_estimate": null,
    "drive_minutes": 168,
    "drive_miles": 125.4,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZT5TTkGhx"
    ],
    "visited": false,
    "added_on": "2026-12-24",
    "photo": "photos/savannah-pirates-and-treasure-museum.jpg",
    "photo_credit": {
      "author": "Slowking4",
      "license": "CC BY-SA 3.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:Us_customs_house_savannah7296.JPG"
    }
  },
  {
    "id": "the-lost-sea-adventure",
    "name": "The Lost Sea Adventure",
    "town": "Sweetwater, TN",
    "state": "TN",
    "address": "140 Lost Sea Road, Sweetwater, TN 37874",
    "lat": 35.5356445,
    "lon": -84.4309581,
    "category": "Hike/Nature",
    "description": "America's largest underground lake, a Registered National Natural Landmark inside Craighead Caverns, halfway between Chattanooga and Knoxville. The guided tour is a 3/4-mile round-trip walk down through the cave (steep in places, 58°F year-round) ending with a glass-bottom boat ride on the 4-acre lake, where stocked rainbow trout swim up to be fed. Cherokee artifacts, Civil War saltpeter mining and prehistoric jaguar tracks along the way.",
    "highlights": [
      "Boat ride on a 4+ acre underground lake",
      "Guinness-listed largest underground lake in the US",
      "Cave stays 58°F year-round",
      "Gem mine, glassblower, shop and nature trail on site"
    ],
    "hours": "Open every day except Thanksgiving and Christmas. Nov–Feb 9–5; Mar–Apr & Sep–Oct 9–6; May–Aug 9–7. Tours run continuously, ~1 h 15 min.",
    "cost": "Adults $29.95; children 4–12 $18.95; seniors/military $28.95; under 3 free. Wild Cave overnight/day tours $39–49 (groups).",
    "website": "https://thelostsea.com/",
    "phone": "(423) 337-6616",
    "best_time": "Any season (constant 58°F); weekday mornings avoid the summer queues. Bring a light jacket and good shoes — the path is steep.",
    "tips": [
      "7 miles off I-75 Exit 60",
      "No swimming or fishing in the lake",
      "Book online on the website; prices vary by age/military",
      "Pairs with Chattanooga or Knoxville stops the same day"
    ],
    "drive_estimate": null,
    "drive_minutes": 347,
    "drive_miles": 261.9,
    "drive_source": "osrm",
    "source_urls": [
      "https://www.tiktok.com/t/ZPFpSKjoq",
      "https://thelostsea.com/tours/"
    ],
    "visited": false,
    "added_on": "2026-12-27",
    "photo": "photos/the-lost-sea-adventure.jpg",
    "photo_credit": {
      "author": "Harrison Keely",
      "license": "CC BY 4.0",
      "source_url": "https://commons.wikimedia.org/wiki/File:The_Lost_Sea_and_Craighead_Caverns_visitor_center_in_Sweetwater,_Tennessee_05.jpg"
    }
  }
];
