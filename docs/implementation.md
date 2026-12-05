# Implementation and acceptance scope

- 7 booths, 37 recipe definitions (see data.js for exact inventory), 10 scenery templates, 6 repeating event themes; procedural endless shift progression with bounded customer difficulty.
- 50+ ingredient definitions, procedural 32px sprite art and 192x64 booth panoramas, 24 customer avatar combinations, pixel UI, launcher icon and Web Audio synthesized feedback. Original assets are generated at runtime from drawing routines, not separate PNG files.
- Ingredient groups and required quantities, sequential preparation actions, touch/tap alternatives, timed frying/boiling/grilling/steaming, drink shaking, sauce selection, quality/tips, order switching and independent timers. One customer per order; no freeform recipe sandbox.
- Local storage with version field, autosave, background pause, no Internet permission. Cozy mode default; rush mode optional. Quests, shift gifts, upgrades and aid. Event progression is based on in-game levels, not real calendar dates.
- No server, multiplayer, cloud sync, ads or purchases. Original synthesized looping chiptune music and sound effects; no physical-device QA yet.
- Android debug APK sideload test; no production signing key. CI should execute node engine tests, browser smoke/layout tests, Gradle build and signature verification. 

## v0.2 interactive counter and owned inventory
Customers stand as full-body pixel characters at the counter, request a dish via dialogue, require explicit order acceptance, then receive a picked-up dish only from the matching tray. Six interactive cupboards are available independent of orders. Ingredients are owned quantities, consumed during preparation and restocked separately using market purchases of 1, 5, or 10 portions. Old saves receive initial stock and preserve existing accepted orders. Graphics remain original programmatic pixel art, and interactions are tap-based with cooking swipe support.
