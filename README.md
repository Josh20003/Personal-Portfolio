# Personal Portfolio 3.0

John Joshua L. Meñez’s web and Android portfolio doubles as a playable village. Meet his dogs Georgy and Alex, talk to five villagers and follow the paths over the rivers to the windmill and woodland camp. Visit the houses or switch to Professional view for a conventional introduction, skill list and project journal. Both modes share the same profile, contact links, projects and technical examples.

![The five village destinations and their forest paths](./public/village.jpg)

## The Adventurer’s Chronicles

Choose **Trails → Dungeon** or select the torchlit stone arch at Pine Ridge. Walk up to it and press **E** to enter on foot. Preview a Mage, Swordsman or Archer and confirm the choice. The character you choose appears in combat. New Game replaces the single local adventure only after confirmation.

| Action | Controls |
| --- | --- |
| Walk and run | WASD or arrows, hold Shift to run. Drag the touch stick or tap a walkable tile. |
| Aim and attack | Face a foe and press or hold J. Tap a monster to aim and fire. The Swordsman guards frontal hits between swings. |
| Cast | 1–3 use assigned class skills. K also activates the first slot. 4 is the ultimate. Use T to learn, upgrade or swap skills. |
| Dodge and interact | Space or L rolls along the aim direction. E opens nearby chests, secret passages, gates and stairs. |
| Use supplies | Press I to eat food from the pack. H restores health, R restores mana or stamina, and B activates a damage tonic. Food and potions share a five-second cooldown. |
| Inspect and pause | C opens character stats, I inventory, M map, Q quests and Esc pause. Use the speaker in the site header for effects and dungeon ambience. |

Clear the monsters on each floor and use the northern stairs. Check the map for remaining foes. Look for gold cracks in the walls. Find the brass key in the northeast catacombs before opening the iron gate. Watch the red circles and dodge the Guardian’s charges in the sanctuary. Claim the final chest after the battle.

A level grants two skill points. The Skills Academy room guide offers **Adventurer skills** independently of the technical Skill Tree. At the Bar, ask the bartender for rest or potions. In the pack, sell spare gear, craft potions from monster essence or forge better gear with gold, crystals and fragments.

The adventure autosaves to this browser. Continue starts at the current floor entrance with your class, health, resources, defeated enemies, opened passages, gear, hotbar and quest progress. Enemy health and temporary combat effects reset at checkpoints. Defeat costs 6% of carried gold rounded down. Retry restores health and mana or stamina. A previous valid save backs up the current record. When browser storage is blocked, progress lasts only for the current session.

## Nico’s food stall

Tap the striped stall beside the Projects House or choose **Trails → Food stall** to walk to the counter. Press **E** nearby to talk and **E** again to browse. Anyone can browse during opening hours. To buy, choose a class at Pine Ridge and earn gold in the dungeon or help Pip harvest wheat.

Select an item, adjust the quantity, then choose **Buy → Confirm**. Purchases go straight into the dungeon inventory. Stock lasts until the next village morning. Nico closes at night. If daylight is paused, use **World settings → Daylight** to move from Night to Morning.

## Run locally

Use a compatible Node release such as Node 22.12 or newer in the 22.x line. Development and verification used Node 22.20.0 and npm 11.6.1. From this working tree, run

```sh
npm install
npm run dev -- --host 127.0.0.1
```

Open the URL printed by Vite. No API keys, account or server database are needed. On a clean checkout with the lockfile, `npm ci` gives a reproducible install.

## Explore

| Action | Controls |
| --- | --- |
| Walk | Click or tap a road. Use WASD, or focus the map and hold the arrow keys. Choose a new destination to change course. Escape cancels a trip. Hold Shift to run or turn on Always run in World settings. |
| Sit on a bench | Tap a free village bench or pick one in Trails. The player walks there and sits. Move, press Escape or tap the same bench to stand. You can chat while seated. Trails marks seats occupied by villagers. |
| Meet the dogs | Select Georgy or Alex, press E nearby or use Trails → Find Georgy / Find Alex. Pet Georgy and he will follow for a short walk. Alex can be left sleeping or woken for a cuddle. |
| Point | The compass shows a roof for buildings, a speech bubble for people and a heart for pets. Text, touch and Professional view keep their usual controls. |
| Visit a building | Select the library, academy, red-roofed Projects House, Bar or purple Contact Guild. One tap starts the walk. The door opens automatically on arrival. Reduced motion skips the travel animation. Trails lists the five buildings even when the camera is zoomed in. |
| Enter the Skill House | Select Skills to enter. Use the arrow keys, WASD or touch controls to move. Choose Room guide to open a station directly. |
| Study and train | Click the central crystal or its sign to go directly to Skills. Tree controls below the chart offer search, branch filters, list view and zoom. Return to Skill House brings you back to the same spot. The book lists skills by subject. The training dummies offer three rounds of questions with feedback and scores independent of the tree. Visit the mentor for directions, the trophy case for project milestones and the small blue orb for reading material. |
| Meet a villager | Click or tap a character for immediate dialogue. The player stays put. E works nearby. Select a character from Trails or Room guide for the same conversation. Close or Escape returns to play. |
| Adjust the world | Use Trails for the ridge, camp, windmill or fishing pier. World settings provides a four-minute daylight cycle, four fixed times, sunny and cloudy skies, two rain levels and mist. The compass returns to the crossroads. |
| Choose detail | World settings offers Full life, Balanced and Still world. Still world stops scenery effects while travelers remain active. Clear Let the dogs roam to pause both dogs independently. Pause village activity stops all ambient movement. |
| Skip travel | Use the header, the skip link, a direct hash such as `#projects`, or Professional view. Reduced motion starts with villagers paused and makes chosen trips immediate. |
| Browse skills | Find the Skill Tree between Quest Journal and Get in Touch, or use the Skills link. Drag empty space, scroll or swipe the chart. Choose a node to read examples, open a related journal entry, visit a source repository or follow the connected technology links. Professional view provides a searchable skills list with branch filters and a reset button. |
| Practice | Answer Trace a route to open Test a detour. These optional exercises belong to the visitor. They reset on reload and never change the professional skills. |
| Explore the Projects House | Select the central hologram or press E nearby to open the Quest Journal. Select a Room guide entry for immediate access, or press E near a display. The side displays in Projects and Skills are scenery. The four side displays in Projects House have no signs. |
| Browse the journal | Choose Projects, Certificate or Badges. Search by project name, technology or category. The Certificate tab lists four credentials and a separate IBM learning plan. Select a badge to read its training details. Switching sections clears the search. |
| Turn pages | Use Previous page and Next page, or press Left and Right with a page control focused. Wide screens show two entries at a time. Phones show one. Search and section changes reset the journal to page one. |
| Inspect projects | Click or tap a cover, or use Enter or Space on “Flip for details”. Scroll inside the card and open its links or screenshots. Click the card again or press Escape inside it to return. The book remembers the side of each card until you change the search or section. |
| Use the terminal | Enter `help`, `about`, `education`, `skills`, `projects`, `contact`, `github`, `date` or `clear`. Up and Down recall history. Escape closes the dialog. This is a fixed command interpreter. |
| Visit the tavern | Select Bar, then tap the bartender or the counter. Stew, bread and cider are on the house. Under Adventurer Supplies, each bottle or rest costs 8 gold from your dungeon character. Confirm to add bottles to your pack or restore health and energy by the hearth. Escape cancels the order or closes the menu. |
| Play at the tavern | Use the fireside seat, high score board or Games table. Select the table and choose a game. The Arcade shortcut still opens Snake directly. |
| Play Fetch Run | Jump with Space, the up arrow or a tap. Catch balls and treats, and jump over rocks as the meadow speeds up. |
| Play Snack Hunt | After Alex wakes up, collect ten snacks in 45 seconds. Steer with the direction buttons, arrows or WASD. Shift runs. |
| Play Rune Memory | Choose four, six or eight pairs, then turn over two tiles at a time. Fewer turns and faster matches earn a bonus. |
| Play Snake | Start or press Space while the board is visible. Use the arrow keys, WASD or the touch pad. Wrap across edges and avoid your tail. Each pickup adds 100 points and shortens the tick by 3 ms, down to 60 ms. Space pauses and resumes. |
| Control audio | Village music starts at 50% when permitted, or on the first tap, click or key press. The speaker menu saves the music switch and separate Master, Music, Ambient and Effects levels. Music pauses when the tab is hidden and resumes on return. Nature sounds remain optional. |

Local storage remembers view, scenery, daylight, weather, movement and sound preferences and game scores. The original `snake_hiscore` remains readable. Village position and exercise progress last for the current visit. Starting a game pauses the room. Closing it restores the room and camera.

## Architecture

The site uses React 19, Vite 7, plain JavaScript, JSX, CSS, SVG, Canvas and browser audio APIs. The terminal, Snake and the other cabinet games load on demand. There is no external game engine.

| Module | Responsibility |
| --- | --- |
| `src/App.jsx` | Header, hash navigation, focus, shared sections, view choice and terminal launch |
| `src/index.css`, `src/App.css` | Palette, typography, shared controls, responsive layout, focus and reduced motion |
| `src/components/VillageMap.jsx`, `src/components/village/` | Terrain, house and actor buttons, world controls, sprite layers, weather, conversations and dog portraits |
| `src/world/controller.js` | One world frame loop, DOM updates, input, lifecycle, speech and travel completion |
| `src/world/simulation.js` | Agent state, patrol schedules, bench reservations, movement, gait, clamped camera and smoothing |
| `src/world/skillHouse.js`, `src/world/interior.js` | Indoor footprints, station ranges, walkable aisles, input and camera framing |
| `src/components/skill-house/`, `src/data/academy.js` | Scenery, indoor controls, the link to Skills, dialogue, training and research links |
| `src/world/companions.js` | Dog schedules, player following, interactions and the shared chase event |
| `src/components/Compass.jsx`, `src/utils/pointers.js` | Native SVG cursor faces and a short click ring |
| `src/utils/route.js` | Traced paths, junctions, projection, steering, interpolation and shortest paths |
| `src/components/skill-tree/`, `src/components/projects/`, `src/components/sections/` | Skill chart and details, profile, journal, contact and arcade |
| `src/components/Frame.css` | The village layer sizes the original gold frame. A single clipped game viewport contains all rooms, conversations, controls and game overlays. Only an inner scene receives camera transforms. |
| `src/world/floor.js` | Shared visibility graph and collision checks for all five walkable interiors |
| `src/world/indoorLife.js`, `src/components/village/IndoorActors.jsx` | Shared resident routines, interactions, seating and dog behavior for the tavern, library, guild and Projects House |
| `src/world/projectsHouse.js`, `src/components/projects-house/` | Workshop floor, stations, developer tour, hologram, link to the Quest Journal and project exhibits |
| `src/world/arcade.js`, `arcadeLife.js` | Tavern furniture, walking routes, seats, resident routines and playful chases in a 1672 × 941 room |
| `src/components/arcade/`, `src/world/cabinet.js` | Tavern, game menu, active game controls, animation scheduling and deterministic movement and scoring rules |
| `src/dungeon/tavern.js`, `src/components/arcade/TavernMenu.jsx` | Bartender menu, prices and services using the dungeon save. Regenerate the seven pixel illustrations with `node tools/draw-tavern.mjs`. |
| `src/utils/` | Snake rules, storage, URL policy and sound synthesis |
| `src/data/` | Shared content and world configuration |
| `tests/` | Node rule tests and Playwright browser flows |

## Update the world

The original gold border and its four corner ornaments stay mounted while you explore. The village retains its camera and character state beneath each room. The map, controls, interior layers and cabinet games share a clipped viewport. On small screens, the camera follows the player and long menus scroll inside the frame. Character profile, Project Gallery, Skill Tree and Write a letter take you to the full portfolio sections at `#about`, `#projects`, `#skills` and `#contact`. The signs, artwork and Room guide entries all use the same destinations. Use browser Back to resume keyboard control in the same room.

The Projects House uses the 1672 × 941 room in `public/projects-room.webp`. The fire, banners, desk, hologram, boards, player and visitors are separate layers. Match the collision footprints, station approaches and foreground cutouts to this image when changing the layout. The journal and exhibits use `src/data/projects.js`. Add verified milestones as a `milestones` array with `stage` (Design, Develop, Test or Deploy), `description`, and optional `date` and `status`. Without milestones the board shows the process and the project's technical decision. Opening an exhibit pauses the existing room. Closing it restores the same camera, player and visitors. Run `node tools/draw-sprites.mjs` to regenerate the walking, seated and typing frames.

The tavern uses `public/tavern.webp`. Its counter, bartender, games table, villagers and dogs share the existing room controller. The internal `arcade` key preserves links and scores. The library and guild share the floor, visitor routines and stations in `src/world/civic.js`. Character profile and contact details come from `src/data/profile.js`. The contact desk validates the form and opens a draft in the visitor’s email app. It has no delivery service.

The academy uses the 1672 × 941 `public/skill-house.webp` room artwork. Fit station signs and approach points in `src/world/skillHouse.js` to the artwork, and keep the foreground cutouts in `AcademyScene.jsx` aligned with the furniture. Run `node tools/draw-academy.mjs` to regenerate the separate mentor, fire and crystal sprite sheets. The learned skills and project displays read the same data as the rest of the portfolio.

The 1672 × 941 village in `public/hamlet.webp` uses top-left pixel coordinates. The buildings, paths and windmill tower are part of the landscape. Align door positions in `src/utils/route.js`, signs in `VillageMap.css` and environmental effects in `src/components/village/Environment.jsx` with that artwork.

Each of the five village benches has one seat. Its entry in `benches` in `src/utils/route.js` connects it to the closest path. Villagers choose rest stops from `src/data/npcs.js`. A seat is reserved as soon as the player chooses it. Canceling a walk releases the reservation. The seated poses in `public/bench.png` follow the outfit order in `tools/draw-sprites.mjs`.

In `src/utils/route.js`, a trail consists of points like `[x, y, 'name']`, unnamed bends like `[x, y]` and references like `'start'`. Reuse a named point to connect two trails. Every traversable segment must follow a road, bridge or designated open grass path. A decorative road does not automatically become walkable. Place the foot of each house at the corresponding destination ID, check adjacent segments against roofs and water, then rerun the tests. A new building without a destination stays part of the scenery.

The sprite source is `tools/draw-sprites.mjs`. Run `node tools/draw-sprites.mjs` from the root with Node 22.12+ to regenerate the six PNGs. Each 264 × 144 transparent human sheet has four rows of eleven 24 × 36 cells. Rows face down, up, left and right. The first two frames are idle and blink, the next four are walking, the next four are running and the final pose is for interaction. The foot pivot is near pixel (12, 34). A full walk stride covers 64 world pixels and a run covers 84. Set a matching outfit and accessories in the generator before adding a villager.

Edit `src/data/npcs.js` to change each unique ID, name, role, pace in pixels per second, ordered stops and dialogue lines. Set at least two distinct valid stops and at least one line. The first stop is the spawn. Different routes reduce congestion. To add a new actor, generate `public/<id>.png` and update any count assertions. Keep a fresh screenshot of the map in `public/village.jpg` for previews.

### Georgy and Alex

Edit `src/data/dogs.js` for coat-specific sprite IDs, greetings, spawn points, walking and running speeds, stride lengths, open areas, nap spots, rest durations, meal locations and the two sets of behavior rules. Use IDs from the route graph for each stop. Bowls are drawn relative to the food points. A state timer cues a visit to a bowl. There is no hunger meter.

- Georgy alternates running and exploring. He can greet nearby villagers, approach the player, or follow for 12 seconds after petting. The follow rules set a 43 px gap and a 24 second cooldown.
- Alex starts with an eight-second nap. Later naps last 25–42 seconds. The chase check runs every 2.5 seconds. An awake, available Alex has a 32% chance per eligible check within 172 px. The code also requires a short route and an escape road pointing away from him. A villager turns for 0.75 seconds. Flight lasts at most 4.2 seconds or 415 px, whichever comes first. The villager recovers and resumes the interrupted route. Alex returns to a quiet spot and cannot trigger another chase for 42 seconds.
- Use `node tools/draw-dogs.mjs` to regenerate both transparent 384 × 1920 sheets. The 12 named clips each have four direction rows and eight 48 × 40 cells per row. If changing the format, update the controller, portrait and sprite CSS together. The hand-drawn pixel patterns reference the supplied photos. The photos are not shipped. `tools/sprite-sheet.mjs` writes all generated PNGs using Node’s built-in zlib.

### Environment and sound

`Environment.jsx` places separate SVG strokes, pools, waterfall columns, foam, vegetation and butterflies in terrain coordinates. Leave gaps for bridges and solid objects when changing the flow paths. The baked sails are covered by a fixed pixel-art patch generated with `node tools/draw-mill.mjs`. Only `public/mill-sails.svg` rotates, around (1450, 230). Set timing and Balanced exclusions in `Environment.css`. The nearby grass, leaves, ripples and lights use the coordinate arrays in `VillageMap.jsx`. Reduced motion starts the world paused, uses instant travel and suppresses CSS animation.

“Lanterns by the Mill” is an original 72-second instrumental. The score and synthesizers in `tools/generate_music.py` render `public/village-theme.mp3` offline using NumPy, SciPy and SoundFile. No external samples are used. `src/utils/villageMusic.js` loops a single decoded buffer and fades its gain, with native MP3 playback on browsers without Web Audio. Adjust effect tones and gain in `src/utils/SoundManager.js`. The Nature sounds switch generates the stream, breeze and bird calls in `src/utils/ambience.js` only on demand. Playback never needs a network audio service.

## Configure portfolio content

- **Profile and contact** — In `src/data/profile.js`, `profile.heroName` supplies the main heading. `profile.name` retains the full name for the professional introduction, metadata and contact details. The character card and library use `about` to preserve the original short name and bio. Both use the same institution and professional title.
- **Projects** — The ordered list in `src/data/projects.js` limits the journal, workshop, terminal and skill links to Expensify, EchoAI, JeepNi and Bitwise. Keep historical entries in `src/data/archivedProjects.js`. Screenshots use local `[path, alt]` pairs. Include repository or live URLs only when verified.
- **Certificates and badges** — Keep certificate titles, issuers and dates in `src/data/projects.js`. The searchable `learningPlan` appears separately from the certificates. The Badges tab reads `src/data/badges.js` in collection order, nine per page. Each AWS Academy `viewBox` frames one badge in the original upload. Only add a date or `credentialUrl` when the credential record supplies it.
- **Skills** — In `src/data/skills.js`, a skill’s name matches the technologies on each project. Those matches generate the project links. Node.js and Dart are labeled as project technologies. The 19 established skills appear in the learned skills book and terminal. The chart and SVG share the same 960 × 678 coordinates. Visitor exercises are separate.
- **Navigation** — In `src/data/navigation.js`, keep IDs in sync with the section registry, doors and section hashes. Icons use the path library in `src/components/Icon.jsx`.

## Verify and build

```sh
npm run lint
npm test
npm run build
npm audit
npx playwright install chromium
npm run test:e2e
```

The browser suite runs the production build and starts its own preview on port 4173. Leave that port free. To use installed Chrome on Windows, set `$env:PW_CHANNEL='chrome'` in PowerShell and omit the browser download. Failed checks retain screenshots and traces under the ignored `output/playwright/results/` directory. For manual production inspection after the tests, run `npm run preview -- --host 127.0.0.1`.

## Deploy

Run `npm ci` followed by `npm run build` and serve the contents of `dist/` at the root of an HTTPS static host. Set `profile.site` to the real origin with a trailing slash before building. Vite escapes the profile text and uses that origin for social preview URLs. Otherwise the image remains root-relative. A subdirectory deployment needs changes to public asset paths. Test hash navigation, music, clipboard permissions and the social card on the actual host. Keep secrets out of public files and build-time browser variables.

## Troubleshooting

- If the page shows Professional view, use Explore village to restore the map. If villagers are stationary, check the pause control and device motion settings. For a stationary dog, check Let the dogs roam, move the pointer away and close any conversation. Trails can locate either dog beyond the current camera.
- When movement stops, choose a visible road or return to the crossroads. Tap the map before using arrow keys so ordinary page scrolling remains available elsewhere.
- If the first interaction does not unlock audio, use Village music in the speaker menu to retry. Check Mute all, Master and Music levels, browser permissions and the local MP3.
- If scores disappear between visits, check browser storage restrictions. Private browsing and restricted contexts may limit persistence.
- If a production preview looks stale, rebuild before testing. If the terminal or game chunk fails to load after a deploy, refresh and check that the complete matching asset directory was served.

See [the engineering report](./ENGINEERING.md) for release evidence, omissions and owner configuration.
