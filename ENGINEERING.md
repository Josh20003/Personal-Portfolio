# Personal Portfolio 3.0 engineering report

**17 December 2026 · Local release candidate · React 19.2.4 · Vite 7.3.8**

## Current village implementation

The 1672 × 941 village has five walkable destinations. One tap starts a trip to a building and opens its door on arrival. Reduced motion skips the animation. Selecting a villager starts dialogue immediately. The same gold frame surrounds the village, rooms and four tavern games. Project Gallery, Skill Tree, Character profile and Write a letter open the corresponding portfolio sections outside the frame in the same tab. Browser Back restores focus to the room. The project displays remain visible without side signs. Their content is still available from the room guide.

### The Adventurer’s Chronicles

The arch uses the original Pine Ridge road endpoint. The village controller pauses while the lazy-loaded dungeon occupies the same clipped viewport. The dungeon session owns input, animation timing, focus, visibility and listener cleanup. Camera framing, steering, walking frames and route finding reuse the existing simulation and floor utilities. The renderer caches static masonry, regenerating it when a passage opens or the floor changes. Actors, spells and warnings draw in world coordinates.

Combat resolves in steps of at most 1/60 second. The simulation checks facing, reach, line of sight, projectile travel, invulnerability and attack state. Enemies use windup, recovery and movement states. Guardian phase transitions interrupt attacks and briefly prevent damage. The encounter gives an unambiguous warning before a charge or ground attack.

Class definitions and skill trees are independent from the professional portfolio data. The save loader rebuilds derived stats and equipment from bounded item records, validates skill prerequisites and recomputes the earned point budget. Hotbar activation repeats class and slot validation. The browser stores one adventure as `village.chronicles.v2` with a previous-record backup. There are no network saves. Version 1 records with the same core character fields can load with defaults for missing fields.

The simulation tests play through the floors using the normal combat and navigation functions for every class. Browser tests check the entrance, portraits, class confirmation, playing and pausing, save and reload, touch controls, training and purchases. These tests run with the existing Node and Playwright commands.

### Changes by area

| Area | Source and assets |
| --- | --- |
| World and camera | `public/hamlet.webp`, `src/utils/route.js`, `src/world/controller.js`, `src/world/simulation.js`, `src/components/VillageMap.jsx` and its stylesheet handle a network of 82 points and 87 paths, the camera, input and arrival. |
| Benches and residents | `src/data/npcs.js` lists rest stops. The simulation reserves a bench for a player walking to it and coordinates the villagers' breaks. `src/world/companions.js` keeps seated villagers out of chases. `tools/draw-sprites.mjs` generates the six seated poses in `public/bench.png`. |
| Interiors | `src/world/interior.js`, `floor.js` and `indoorLife.js` share movement and collision logic. `civic.js` and `CivicScene.jsx` add the library and contact guild. `RoomSigns.jsx` omits all four project plaques. `public/library.webp`, `guild.webp` and `tavern.webp` provide the new backgrounds. |
| Atmosphere and audio | `src/components/village/Environment.jsx` and its stylesheet animate water, wildlife and plants. World settings control the daylight cycle and weather. `src/components/AudioControls.jsx`, `src/utils/SoundManager.js` and `ambience.js` handle sound. |
| Verification | `tests/benches.test.js`, `civic.test.js`, `interactions.spec.js` and `life.spec.js` cover seat access, resident routines, dialogue and interior travel. `tests/frame.spec.js` exercises all five buildings and all four games at eleven viewport sizes. |

### Local verification on 17 December 2026

ESLint, the Vite production build and `git diff --check` passed. Node passed 36 of 36 tests. The final Playwright run passed 71 of 71 tests in installed Chrome in 4.1 minutes. The frame checks covered 11 emulated screen sizes from 320 × 568 to 1920 × 1080. They checked the same frame element, its four corners and its bounds across all five interiors and the four tavern games. A separate browser capture showed the player, Rin and Nico seated at the same time on three different benches.

The [maintenance guide](./README.md) describes the controls, configuration and test commands. The contact desk opens a draft in the visitor’s email application. Optional profile fields stay hidden when empty. Publication and physical-device testing remain outside this local run.

---

## Earlier implementation record

The rest of this report documents previous development stages. Map dimensions, assets and test counts below refer to those builds.

### Earlier executive summary

The portfolio now has two ways to explore the same work. The RPG view has a 1536 × 1024 world, 5 original portfolio houses, 4 scenic walks, 5 autonomous villagers and two companions drawn from Josh’s photographs. All eight travelers use directional sprite sheets. Professional view opens with an introduction and presents the technical skills as a conventional searchable list. Both views use the same four project records and verified contact destinations.

The work is local. No push, publication, email or remote database change took place. The production build is suitable for owner review. Confirm the personal details and deployment origin before publication. Test results below describe specific checks and environments.

## Starting point and audit

The starting point was the existing **2.0 working tree** on `main`, based on Git commit `576cc12`. It included earlier uncommitted changes. A separate archive of source, tests, public assets, original art, documentation and configuration was created before the 3.0 changes at `%LOCALAPPDATA%/PortfolioBackups/portfolio-2-20261217-110519.zip`. The audit covered source, styles, data, assets, scripts, package manifest and lockfile, HTML, ESLint, Vite, Playwright and the browser behavior of the running portfolio.

| Pre-change check | Result |
| --- | --- |
| ESLint | Passed |
| Node tests | 7 passed |
| Production build | Passed, 59 modules. Main JS 216.83 kB, 69.81 kB gzip. CSS 15.84 kB, 4.97 kB gzip. |
| Dependency audit | No reported vulnerabilities |

There were no pre-existing failures in those checks. The main problems were functional limitations. The original character PNG contained a single pose. Moving it along a route made its feet slide. The square map had fixed destinations, no camera and no independent villagers. Trips could not be redirected reliably mid-edge. Skills were flat disclosures without relationships. The three-project journal lacked Bitwise and did not expose the available MyKitchen screenshots. Optional external URLs lacked a shared validation rule. There was no reason to replace the working audio, terminal or Snake subsystems wholesale.

The next audit started from the working 3.0 village. The existing checks passed with 13 unit tests, 26 Chrome tests and a 67-module build. The main JavaScript was 245.85 kB and CSS was 26.83 kB. There was no sprint cycle, companion behavior, custom cursor, or separate windmill rotor. Small moving highlights left most of the water static. Some graph connections, such as the one between JavaScript and Kotlin, conveyed little technical information. The existing simulation could support the changes without Phaser or a React render on every animation frame. A second working snapshot is in `%LOCALAPPDATA%/PortfolioBackups/portfolio-before-companions-20261217-115547.zip`.

## What changed and how it was checked

### Completed and verified

| Area | Implementation and evidence |
| --- | --- |
| World and atmosphere | New artwork follows the written description of forest, cliffs, rivers, bridges, gardens, a windmill and a forest camp. The map spans 2.4 times the width and 1.6 times the height of the 640 px square asset. The five original WebP houses remain color coded. Localized leaf clusters, ivy, flowers, grass, butterflies and lights move over the terrain. Full life shows all layers. Balanced reduces particle counts and foliage effects. Still world disables scenery motion independently of the actors. The pause control and reduced motion also stop ambient travel. Desktop and phone screenshots were reviewed. |
| Rivers and waterfalls | Five traced sections use parallel dashed SVG paths with different phases, speeds and highlights. The gaps leave bridge decks in front. Separate animated ripples cover pools. Three stepped drops use falling columns, foam and spray. Browser checks sampled changing computed styles and animation clocks. |
| Windmill | A generated terrain and roof patch covers the original baked rotor. A separate 136 × 136 sail SVG rotates once every 18 seconds around its own center. The base has no rotation. Inspection included the default angle and a second angle that exposes the area behind the sails. |
| Camera and navigation | A viewport observer calculates the scale. The camera follows beyond a central margin, eases toward the target and stops at the world edges. The magnifier switches between overview and 1.7× detail. The compass returns to the crossroads. Trails connects Pine ridge, Woodland camp, the Windmill and West pond. Named destinations, zoom, return and edge containment were exercised in Chrome and in geometry tests. |
| Road graph and collision | The 140 waypoints and 143 undirected edges are a positive list of traversable centerlines. Terrain away from the routes is solid. Two wooden crossings and a stone bridge connect the banks. The shortest path uses distance-weighted Dijkstra with temporary endpoints on edges. A second tap replaces the old goal. A near-junction turn follows the remaining road before changing direction. Unit tests check every waypoint against every primary door, same-edge rerouting, sampled water, buildings, edges and valid bridges. |
| Player animation | A code-authored brown-haired traveler keeps the green tunic, cross-body strap, belt, dark trousers and boots. The original portrait remains in About. Each transparent 264 × 144 human sheet contains four directional rows and eleven columns of 24 × 36 cells. Front, back and side poses are distinct. The opposite side is a reflected profile. Each direction has open and blinking idle poses plus four walking, four running and one interaction pose. Arms and legs change within the art. Walking advances every 16 world pixels and running every 21. Shift and Always run switch from 164 to 260 px/s. The pixel tests compare every walk and run strip. Unit tests compare 60 and 120 Hz, and Chrome checks the actual background positions, direction and return to idle. |
| NPC movement | Pip the farmer, Bryn the guard, Nico the merchant, Rin the adventurer and Ada the resident have distinct outfits, accessories, speeds, wait intervals and patrols. A shared frame loop updates separate actor records. Brief yielding at shared junctions and route separation reduce overlap. A three-minute simulation sampled all five patrols every 50 ms, checked road membership and observed both idle and all four walking poses. Chrome recorded independent positions and frames, pause and resume. |
| Conversations | Hover or keyboard focus holds a villager for selection. Click, tap or Enter to approach. E interacts nearby. A named native dialog reads centrally stored lines, stops the world during conversation and returns focus after closing. Keyboard and touch checks cover approach, Next, Escape and Say goodbye. |
| Georgy | His Malinois sprite uses sable shading, a black mask, upright ears, a small white chest marking and a long-legged gait. He runs to open lawns, explores routes, greets villagers, visits the west bowl and rests. Petting starts a happy reaction and a timed follow with a stopping gap. Automated checks covered schedules, road membership, movement and following a moving player. |
| Alex | His smaller sprite has a white blaze, brown eye patches, floppy ears with dark tips, short legs and a plumed tail. He starts asleep under the oak, wakes, stretches, wanders and visits the east bowl. Later naps last 25–42 seconds. The schedule test checks that he rests more than twice as long as Georgy in the sampled scenario. Touch and keyboard checks exercise leaving him asleep, waking him and petting him. |
| Playful chase | Eligible encounters require an awake Alex, a nearby villager, a clear approach, a valid escape and a random roll. A short surprise pose precedes an escape along connected roads. Travel ends within 4.2 seconds or 415 world pixels. The villager recovers and rejoins the patrol. Alex returns to a nap spot with a 42-second cooldown. Tests cover failed rolls, time, distance, mid-chase interaction and recovery. Chrome observed Pip’s surprise, run and return to patrol speed. |
| Companion art | Two 384 × 1920 sheets provide 12 clips, each with eight cells for each of four directions. Tests inflate the generated PNGs and compare the actual pixels. Larger versions appear in the conversation portraits. The references were used for visual design and remain outside the public assets. |
| Compass | Native 32 px SVG cursors share a centered hotspot. Fine pointers get distinct targeting, link, conversation, house, drag and disabled states. A short non-intercepting ring marks mouse presses. Text, touch, reduced motion and Professional view retain their expected behavior. |
| Profile and modes | Name, headline, biography, specialization and interests come from a shared record. Other fields render only when provided. Standard hash links and skip navigation bypass gameplay. Mode choice survives reload where storage is available. The shared sections remain mounted across switches. Returning to exploration creates a fresh world at the crossroads. |
| Skill tree | Nineteen demonstrated skills and two optional visitor challenges share 21 positions and 20 SVG connections. Gold rings identify demonstrated work, blue identifies available exercises and gray identifies a locked exercise. The dark forest background, gold paths and cyan highlights echo the village. The RPG view opens directly on the tree, without the toolbar or legend. The Android branch now connects Kotlin through Retrofit to REST, and the database branch connects TypeScript through Prisma to PostgreSQL. A bounded hover or focus tip describes a node. The detail panel links to its neighbors and source. Chrome checks endpoint alignment during resizing and panning, challenge progression and the separate Professional view’s searchable, filterable list. No scores or proficiency ratings are inferred. |
| Project journal | The bound journal shows two projects per spread or a single page below 768px. The last spread uses a clickable index when a project has no facing entry. The four reversible cards cover the problem, objective, contribution, implementation choice, features, stack, status and source. MyKitchen includes three repository screenshots. The village uses a captured local screenshot. Bitwise and EchoAI keep illustrated covers and link to their original screenshots on the reverse. Search, filters, record text, image decoding and GitHub targets were tested. All four repositories and the profile returned HTTP 200 during a separate link check. |
| Snake | Preserved the single scheduled update, 20 × 20 wrapping board, growth, collision, high score and capped difficulty. Added visible pace, first-turn buffering and pause on window blur. Regression tests cover starts, scoring, self-collision, a full board, safe food placement, restart, keyboard input, touch controls, persistence and pause conditions. |
| Terminal | The command set reads shared project and skill data. It is a fixed switch with escaped output, bounded history, draft recall and accessible modal behavior. Scoped dialog styles prevent leakage into conversations. Browser tests exercise all eight commands, invalid markup, clear, Escape, Tab containment and focus return. |
| Music and effects | The original village score loops on a dedicated Web Audio clock with a native MP3 fallback. The default music level is 50%. A blocked start waits for one trusted gesture. The speaker menu saves independent channel levels, master volume, music, effects and mute preferences. A quiet synthesized step occurs at half-stride boundaries and yields to other effects. A short pitch sweep responds to petting. The separate Nature sounds control generates a 22-second loop of filtered wind and water noise with occasional bird calls only on request. Browser checks cover play state, volume, toggle persistence, a rejected playback request and unavailable audio APIs. |
| Contact | Email and GitHub come from the profile. Copy handles success and denied access. Email is a mailto action. Extra destinations require valid configuration. No message delivery is simulated. Tests compare the displayed address, target, clipboard result and external link protections. |
| Responsive layout | The nine requested widths were checked for overflow, house target size, sign overlap, starting positions of the dogs and villagers, clipping, audio panel placement, terminal bounds and menu access. Narrow screens move world controls below the map. The skill chart scrolls at a readable size and provides a compact list. |
| Security | Shared validation rejects insecure protocols, protocol-relative links and embedded credentials. Terminal input renders as text. New-tab destinations use noopener and noreferrer. Storage exceptions have safe defaults. Dependency checks and URL test cases are recorded below. |
| Metadata | The built HTML contains the escaped name, professional title, description, viewport, theme color, sword favicon, Open Graph fields and large social card. The local screenshot is served at `/village.jpg`. A separate build check confirmed 13 referenced page and project assets, resolved metadata and a connected, acyclic skill graph. |

### Implemented but not fully verified

- **Accessibility.** Native dialogs, labels, focus indicators, skip navigation, reduced motion, descriptive images and a conventional view are in place. Automated results are listed below. VoiceOver, NVDA, switch access and a complete manual WCAG 2.2 AA audit remain outside the verified scope.
- **Performance.** The scene uses one visible-world animation loop. Movement updates CSS transforms and pose attributes directly. React handles discrete changes such as conversations and preferences. The simulation uses frame deltas capped at 50 ms, stops when hidden and cleans up listeners and observers on unmount. The memoized scenery layer pauses offscreen. Dog schedules and patrols use the same clock. The terrain WebP is 1,006,780 bytes. The eight generated character sheets total 141,474 bytes. Unchanged camera transforms and sprite positions are skipped. The mill patch is 4,764 bytes. The 1,411,244-byte WAV uses deferred loading. Snake and terminal remain separate chunks. These are file measurements. The desktop accessibility run recorded two main-thread tasks over 50 ms at startup, including a 322 ms task, on a Windows host running other browser checks. That sample does not establish typical load time. No Lighthouse or device frame-rate score is claimed.
- **Physical devices and browsers.** Verification used installed Google Chrome on Windows, including emulated touch and multiple viewports. Native mobile browsers, Firefox and Safari were not run. The guide uses the browser Popover API. Audio state was checked programmatically. Loudness and device-specific sound quality were not independently assessed.
- **Collision scope.** Road membership is enforced by construction. A sprite’s feet determine location. Decorative parts of characters can visually overlap a sign, foliage or another traveler. NPC avoidance is best effort. Painted details beyond the traced paths are scenery.

## Architecture and file inventory

The main page owns shared content, navigation and view selection. Triggering the terminal pauses Snake before its separate JavaScript chunk is requested. The village component mounts its input and camera controller once and tears it down when it leaves the page. Pure movement, patrol and route functions work without React or a browser. A reusable sprite renderer displays the generated art. The chart uses one set of coordinates for its SVG and HTML layers. Project links, terminal output and professional mode read the same data sources.

Changes below are relative to the pre-3.0 archive. The older Git base also shows the previous 2.0 work.

| Change | Files |
| --- | --- |
| New world and content modules | `src/world/controller.js`, `src/world/simulation.js`, `src/data/npcs.js`, `src/utils/links.js`, `src/components/village/CharacterSprite.jsx`, `src/components/village/Dialogue.jsx`, `src/components/skill-tree/SkillGraph.jsx`, `src/components/skill-tree/SkillDetails.jsx` |
| New companion and environment modules | `src/world/companions.js`, `src/data/dogs.js`, `src/components/village/{Dogs,Environment}.{jsx,css}`, `src/components/village/WorldSettings.jsx`, `src/components/Compass.{jsx,css}`, `src/utils/{pointers,ambience}.js` |
| New art | `src/art/valley.png`, `public/valley.webp`, `public/bitwise.svg`, `public/constellations.svg`, `public/kitchen-login.webp`, `public/kitchen-register.webp`, `public/kitchen-dashboard.webp` |
| New sprites and tools | `tools/{draw-sprites,draw-dogs,draw-mill,sprite-sheet}.mjs`, `public/{josh,farmer,guard,trader,scout,local,georgy,alex,mill-base}.png`, `public/mill-sails.svg` |
| New tests | `tests/{world.spec,life.spec,dogs.test}.js` |
| Modified application | `src/App.jsx`, `src/components/{Icon,AudioControls}.jsx`, the JSX and CSS pairs for VillageMap, TerminalModal, AboutSection, SkillsSection, ProjectsSection, ContactSection and SnakeGame |
| Modified data and utilities | `src/data/{profile,projects,skills,navigation}.js`, `src/utils/{route,SoundManager}.js` |
| Modified tests and configuration | `tests/{arcade.spec,portfolio.spec,logic.test}.js`, `index.html`, `vite.config.js`, `package.json`, `package-lock.json`, `public/village.jpg`, `README.md`, `ENGINEERING.md` |

Package version changed from 0.0.0 to 3.0.0. The stack and project dependency declarations were retained. Sharp, Prettier and axe-core were used from an external tooling directory for asset conversion, formatting and verification. None is a runtime requirement. The sprite generator uses built-in Node modules.

## Commands and measured results

| Command or check | Result |
| --- | --- |
| `npm install` | Up to date, 211 packages audited. |
| `node tools/draw-sprites.mjs` | Generated six human PNG sheets. The player atlas and in-game rendering were visually inspected. |
| `node tools/draw-dogs.mjs`, `node tools/draw-mill.mjs` | Regenerated the companion sheets and stationary mill patch. Both dogs were reviewed in multiple poses and in the game. |
| `npm run lint` | Passed without errors or warnings. |
| `npm test` | 20 of 20 Node tests passed. The suite includes 700 waypoint-to-door combinations, dog behavior and chase limits, generated pixel checks, three minutes of NPC patrols, frame-rate equivalence, early turn handling, URL cases, Snake rules and storage errors. |
| `npm run build` | Vite processed 78 modules in 5.49 s. Main JavaScript measured 266.93 kB (88.64 kB gzip) and CSS measured 34.93 kB (9.97 kB gzip). Lazy terminal JavaScript measured 2.93 kB and Snake measured 5.29 kB. |
| Additional simulation check | A Node script ran 12 seeded five-minute sessions with a moving player at 30 updates per second. Over 108,000 updates it observed 12 chases, with no chase in two sessions. The longest event including surprise lasted 4.07 s. Alex slept or rested for 47.9% of simulated time and Georgy rested for 16.0%. Both ate. Half-second position samples for all travelers passed the road membership check. This describes these runs only. |
| `npm audit` | Zero reported vulnerabilities at the time of the check. This does not establish complete security. |
| `$env:PW_CHANNEL='chrome'` then `npm run test:e2e -- --reporter=list` | The final production run passed all 32 Playwright checks in 2.9 minutes, with one worker and no retries. This included the cold-start scroll scenario, delayed terminal loading, both companions, chase reactions, the compass, scene controls, all five houses, every requested width and touch navigation. |
| Browser accessibility scans | axe-core reported zero violations across 11 states. Scenarios include the desktop page, world settings, sleeping Alex, petting, trail guide, villager dialog, arcade, hovered TypeScript node, terminal, mobile audio menu and Professional view. |
| `git diff --check` | No whitespace errors reported. |

Chrome ran at widths of 1920, 1440, 1366, 1024, 768, 430, 390, 375 and 320 CSS pixels. Additional page-width checks covered 900, 897, 650 and 640 px. None of the measured layouts exceeded the viewport width. Tests in the portfolio and world suites collect browser exceptions, warnings and errors. Some runs printed a host-side Node warning about conflicting terminal color settings. It did not originate in the page.

### Issues found during development

- Georgy’s original starting point was outside a 320 px view. The market spawn keeps him in view alongside Alex. Longer simulations also showed that the dogs rested for similar durations. The revised schedule gives Alex longer naps and Georgy shorter breaks.
- The first cursor test found that the general link rule overrode the house and conversation cursors. Lowering that rule’s specificity separates the pointer states. An early test also sampled the 285 ms click ring after it had disappeared on a busy run. The revised assertion reads the running animation during the pointer event.
- A 390 px follow-up screenshot showed the player marker crossing the nearby villager’s name. Nearby and selected actors now render above the marker. A second screenshot confirmed a clear “Talk to Pip” prompt.
- A scan found that the expanded tooltip text was being counted as part of the button label. The tooltip now sits beside the button and provides its accessible description. A focused node also accepts Escape to dismiss it.
- A browser run found that Snake could still be running after the terminal closed. The header now pauses play before the terminal module loads. A synchronous frame cancellation and guarded state update prevent a late tick from overwriting a pause. A regression test holds the terminal module back while it checks the board.
- An initial keyboard test occasionally measured zero page scroll immediately after loading the village. Waiting for terrain, fonts and document focus alone did not resolve it. An eight-load diagnostic showed an uncanceled first key event with zero scroll on one cold load. All four focused-link cases scrolled by 40 px in that diagnostic, but a later isolated single press also missed on one cold start. The revised test checks that the first body event is uncanceled, then sends ArrowDown from a focused navigation link until the page scrolls or the assertion times out. This verifies keyboard access without promising that Chrome scrolls on its first frame.
- The first patrol test found that short rest periods could end before a blink. The timing now includes a blink during the shortest scheduled stop.
- The 320 px test measured two controls a fraction below 44 px. Their underlying hit regions were enlarged. Narrow-screen world controls moved below the scene to avoid covering travelers.
- The first direction check attempted a left turn a few pixels before a junction. The simulation now finishes that short segment before turning. An additional test makes sure perpendicular input halfway down a lane still stops.
- The first camera assertion expected a fixed 400 px displacement on every viewport. The revised browser check measures the world’s actual right edge against the viewport.
- Closing a conversation initially attempted to focus the map while the modal was still active. The dialog now closes before focus returns.
- Automated accessibility scans identified mismatches between visible glyphs and accessible names, an unnamed tooltip, and a skipped heading level in the new guide. Labels and heading order were corrected and checked again.

## Evidence and owner configuration

John Joshua Meñez supplied the name, role, biography, education, specialization and interests in the shared profile. The village uses Josh as his nickname. His [GitHub profile](https://github.com/Josh20003) and project links retain their existing URLs.

| Record | Evidence and scope |
| --- | --- |
| [Bitwise V2](https://github.com/Josh20003/BitwiseV2) | The public code and author history support [calculation explanations](https://github.com/Josh20003/BitwiseV2/commit/bc5e4d6), [lesson progress](https://github.com/Josh20003/BitwiseV2/commit/5f5c42a), [recovery links](https://github.com/Josh20003/BitwiseV2/commit/02bc924), [quiz recovery](https://github.com/Josh20003/BitwiseV2/commit/e779e1f) and the [initial application](https://github.com/Josh20003/BitwiseV2/commit/3fc8c6e). The Prisma schema identifies PostgreSQL and lesson, practice and assessment records. |
| [EchoAI](https://github.com/Josh20003/EchoAI) | [Source history](https://github.com/Josh20003/EchoAI/commits?author=Josh20003) supports interface, account, search and conversion work. The card includes a screenshot of the EchoAI workspace. |
| [MyKitchen](https://github.com/Josh20003/Mykitchen_android) | [Source history](https://github.com/Josh20003/Mykitchen_android/commits?author=Josh20003) supports Android UI and API work. The repository’s three root screenshots were reviewed and converted to WebP for the journal. |
| [Portfolio Village](https://github.com/Josh20003/Personal-Portfolio) | The current local implementation and browser evidence support the village, terminal and Snake descriptions. The remote repository may show an earlier revision until changes are published. |

### Requires owner configuration

1. Confirm ownership of the displayed email address. The mailto and clipboard behavior were verified without sending an email.
2. Supply verified career goals, training, experience, achievements, location, résumé and any other professional URLs you want displayed. Optional fields remain empty until supplied.
3. Provide verified live project URLs when available. Confirm whether Bitwise Extended refers to Bitwise V2. JeepNi and Schedly need source links or approved descriptions before publication.
4. Set the final HTTPS origin in `profile.site` and rebuild for absolute social preview URLs. Validate the card and contact behavior on the chosen host.
5. Review the likeness of both dogs against the supplied photographs. The village and skill-tree screenshots mentioned in the brief were absent, so those designs use the written descriptions and existing portfolio art. A visual comparison with the missing references remains open.

### Not implemented

There is no message delivery backend, invented learning record, hosted deployment or joystick. The site provides email links, real skill evidence, optional visitor challenges, tap-to-walk navigation, music, optional synthesized ambience and synchronized footsteps. See [the maintenance guide](./README.md) for configuration and troubleshooting.
