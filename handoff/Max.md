
## Outbox: tripmap week cards
- Week card = fixed grid: head (num, title 2-line clamp, link) / venue·town / meta grid 64|84|1fr (time, category, drive; "—" when empty) / chips (1 line). Performer ("Organization") line removed. Time pill now quiet glass; category dot only (label short: first word before "/", " event" stripped).
- verify.mjs asserts slot left x within 1px across visible cards at half+full, <=4 rows.
- Commits 6cb16c9, 0a288a4 + shots commit. Live: MAPKIT LIVE OK. Shots: shots/live_week_fixed_{half,full}.png.
- Card shows start time only (full range in title attr/detail).
