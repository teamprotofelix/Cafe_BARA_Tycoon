<p align="center"><img src="assets/ui/icon-192.png" width="100" alt="Cafe BARA game icon"></p>

<h1 align="center">Cafe BARA Tycoon</h1>
<p align="center"><strong>A Little Café. A Happy Capybara. A Thousand Warm Moments.</strong></p>
<p align="center">Cozy Management · Cute Animal Customers · Illustrated Recipes · 2D Animation</p>
<p align="center"><a href="https://game-cafebara.moip.ai.kr/">Play Cafe BARA</a> · <a href="#how-to-play">How to Play</a> · <a href="#the-illustrated-menu">Explore the Menu</a></p>

<p align="center"><img src="preview_sprite_1450.webp" width="900" alt="Desktop game preview showing Bara's café, customer orders and management controls"></p>

## Welcome to Bara's little café

**Cafe BARA Tycoon** is a cozy, single-player browser game in which you run a small wooden café alongside Bara, an adorable capybara mascot.

Welcome animal customers, prepare their favorite drinks and desserts, manage supplies, earn virtual coins and gradually turn your little café into a thriving business. Discover new recipes, upgrade your equipment and enjoy Bara's illustrated everyday adventures.

The game combines the warmth of the original [Cafe BARA Site](https://github.com/teamprotofelix/Cafe_BARA_Site) with accessible time-management gameplay and animated 2D characters. It is a separate, standalone game, not the source code or a replacement for the original Café BARA work portal.

**Play:** [game-cafebara.moip.ai.kr](https://game-cafebara.moip.ai.kr/)  
**Current release:** V3 — Transparent Sprite Edition  
**Game language:** Korean. This English README introduces the game and explains its controls for international players; the game interface itself has not been translated.

## What makes Cafe BARA special?

| Feature | Experience |
| --- | --- |
| Cute animal customers | Six species: rabbit, fox, cat, raccoon, hedgehog and penguin |
| Illustrated menu | Twelve unlockable drinks, snacks and desserts |
| Café management | Timed orders, ingredient stock, revenue, tips, reputation and daily goals |
| Business growth | Four upgrade categories with progressive levels |
| Living characters | Animated capybara and customer sprites with transparent WebP backgrounds |
| Changing café scenery | Morning, evening, rainy-day and nighttime artwork |
| Bara's storybook | Twenty-four illustrations of the mascot and café life |
| Accessible controls | Mouse, keyboard and touch input; responsive interface and pause controls |
| Local progress | Automatic browser-local saves without an account |
| Offline play | Service-worker caching and installable PWA metadata, subject to browser support |

## How to play

1. Open the [game](https://game-cafebara.moip.ai.kr/) and choose **Start today's business** (오늘의 영업 시작하기).
2. Select a customer ticket from the order queue.
3. Choose the required ingredients in the displayed recipe order.
4. Press **Make** (만들기) and wait for preparation to finish.
5. Press **Serve** (서빙하기) to complete the order and earn virtual coins and tips.
6. Replenish ingredients as needed and invest earned coins in café upgrades.
7. Complete the day's shift, review the results and continue growing your café.

Each simulated business day lasts **150 seconds**. Customers have limited patience, so late or missed orders can reduce reputation and incur penalties. Successful service increases your cumulative serving count and unlocks additional menu items. Use the pause control when you need a break.

### Keyboard controls

| Key | Action |
| --- | --- |
| 1–9, 0, -, = | Select one of the twelve ingredients |
| Enter | Prepare the selected recipe or serve the completed order |
| Backspace | Clear ingredient selection |
| Space | Pause or resume the shift |

Mouse and mobile touch controls are also available. The first-visit tutorial introduces the game loop.

## Meet Bara and the customers

<p align="center">
  <img src="assets/gallery/original_01.webp" width="30%" alt="Bara the capybara">
  <img src="assets/gallery/studio_10.webp" width="30%" alt="Bara's warm coffee illustration">
  <img src="assets/gallery/studio_11.webp" width="30%" alt="Bara as a barista">
</p>

Bara is the heart of the café. The mascot changes poses as you prepare ingredients, brew drinks, serve customers and react to events. The six animal customer types arrive, wait and depart using their own illustrated frames.

Open **Bara's daily life** (바라의 일상) to browse the storybook: twelve original mascot illustrations and twelve additional café-themed illustrations.

## The illustrated menu

There are twelve recipes. The first three are available immediately; the others unlock as the total number of successfully served orders increases.

| Recipe | Unlock after total servings |
| --- | ---: |
| Americano | 0 |
| Café Latte | 0 |
| Honey Latte | 0 |
| Matcha Latte | 4 |
| Chocolate Mocha | 9 |
| Iced Latte | 14 |
| Strawberry Ade | 19 |
| Butter Croissant | 25 |
| Strawberry Cake | 32 |
| Chocolate Chip Cookie | 38 |
| Bara Sandwich | 46 |
| Strawberry Waffle | 55 |

<p align="center">
  <img src="assets/products/latte.webp" width="23%" alt="Café latte">
  <img src="assets/products/matcha.webp" width="23%" alt="Matcha latte">
  <img src="assets/products/cake.webp" width="23%" alt="Strawberry cake">
  <img src="assets/products/waffle.webp" width="23%" alt="Strawberry waffle">
</p>

The kitchen contains twelve selectable ingredient or preparation items, including coffee beans, milk, foam, honey, matcha, cocoa, strawberries, ice, dough, butter, water and the oven. Recipes and prices are simplified game rules, not real culinary instructions or business costs.

## Grow your café

| Upgrade | Maximum level | Effect |
| --- | ---: | --- |
| Coffee machine | 5 | Shorter preparation time |
| Cozy interior | 5 | More customer patience |
| Friendly service | 5 | Higher sales and tips |
| Expanded counter | 2 | Additional order queue capacity |

Buy supplies with virtual coins to keep the kitchen stocked. The game tracks daily earnings, tips, service goals, reputation and recent shift history. Random shift events add variety to the management experience.

All money, transactions and business outcomes are simulated. There are no real payments, purchases, financial accounts or cash rewards.

## V3 — Transparent Sprite Edition

<p align="center"><img src="assets/sprites/bara_atlas.webp" width="65%" alt="Bara's twelve-pose transparent sprite atlas"></p>

Version 3 replaces opaque character cards with transparent WebP sprite atlases and separates the characters from the café backgrounds.

- Two RGBA WebP atlases, each arranged in four columns and three rows.
- Twelve Bara pose frames and twelve guest frames, with 24 separately extracted transparent WebP images for editing and reuse within the project.
- Six customer species, each represented by a pair of frames.
- Frame selection driven by game state, combined with CSS movement and transitions.
- Four café backgrounds without baked-in characters, so the animated actors can be composited independently.
- Animation updates avoid repeatedly loading individual image files; the atlas position is changed instead.

This is illustrated **2D frame animation**, not skeletal animation, a 3D character engine, pathfinding or a physics simulation. Several motions use short frame sequences and CSS transitions rather than continuous full-body movement. CSS includes reduced-motion handling.

## Mobile play and offline support

<p align="center"><img src="preview_sprite_390.webp" width="300" alt="Mobile-width Cafe BARA Tycoon preview"></p>

The responsive layout supports desktop and mobile-width screens. The application includes a web app manifest and a service worker that precaches the main game interface and gameplay artwork.

After the initial successful online load and cache installation, the core game is designed to remain playable offline. Installation availability, storage persistence and cache behavior depend on the browser and operating system.

The V3 cache identifier is `cafe-bara-sprites-v3`. The service worker removes older matching Café BARA caches when activated. If a browser continues displaying an old version, try refreshing after the update has completed.

The existing [QA report](QA.md) does not establish production-domain offline behavior or physical-device compatibility.

## Local saves and privacy

Game progress is stored in the browser under `cafe-bara-tycoon-v1`. The key remains unchanged from V2 to V3 to preserve existing progress when upgrading on the same origin and browser profile.

Persistent progress includes the game day, virtual coins, reputation, stocks, upgrades, cumulative service statistics, recent history and sound preference. It is not synchronized to a cloud account, and an active shift should not be assumed to resume after a reload.

The game has no account requirement, backend, external API calls, or runtime analytics dependency. Sound effects are generated locally using the Web Audio API. Clearing browser data or changing domains or browser profiles can result in loss of saved progress.

## Technical architecture

Cafe BARA is a self-contained static HTML, CSS and JavaScript game with bundled illustrations, native browser animation and PWA caching. No runtime frameworks, CDN, build process or API keys are required.

```text
Cafe_BARA_Tycoon/
├── index.html                  # Game interface
├── style.css                   # Responsive layout and sprite animation
├── game.js                     # Gameplay, economy, input and saves
├── sw.js                       # Offline cache
├── manifest.webmanifest        # PWA metadata
├── assets_manifest.json        # Asset inventory
├── assets/
│   ├── backgrounds/            # Four café scenes
│   ├── sprites/                # Two atlases and 24 individual frames
│   ├── products/               # Twelve illustrated recipes
│   ├── ingredients/            # Twelve illustrated kitchen items
│   ├── gallery/                # Twenty-four storybook illustrations
│   ├── ui/                     # Interface artwork and installation icons
│   └── source/                 # Editable/source artwork
├── tools/
│   ├── build_sprite_frames.py   # Extract frames with Pillow
│   ├── patch_game.py            # Existing development utility
│   └── test_browser.py          # Browser QA
├── preview_sprite_1450.webp
├── preview_sprite_390.webp
├── QA.md
└── CNAME                       # game-cafebara.moip.ai.kr
```

### Run locally

With Git and Python 3 installed:

```sh
git clone https://github.com/teamprotofelix/Cafe_BARA_Tycoon.git
cd Cafe_BARA_Tycoon
python -m http.server 8000
```

Open [http://localhost:8000/](http://localhost:8000/). Python is only needed for this optional local server or development tools. Use localhost or HTTPS for service-worker support.

### GitHub Pages deployment

Publish the game from its own repository using **Settings → Pages → Deploy from a branch → main → /(root)**. Preserve the existing `CNAME` and relative asset paths. The configured custom domain is `game-cafebara.moip.ai.kr`.

Do not overwrite the original Cafe BARA work portal with this game. Deployment, DNS, HTTPS and service-worker installation must be checked in the actual hosting environment.

## Testing and known limitations

Run the JavaScript syntax checks with Node.js:

```sh
node --check game.js
node --check sw.js
```

The repository includes [tools/test_browser.py](tools/test_browser.py) for local Chromium/Playwright QA and [tools/build_sprite_frames.py](tools/build_sprite_frames.py) for sprite editing with Pillow. These are development tools, not gameplay dependencies.

The [November 16, 2026 QA report](QA.md) records passing desktop (1450 × 980) and mobile-width (390 × 844) Chromium checks for opening a shift, selecting an order, preparing and serving a recipe, earning revenue, pausing, browsing recipes and restoring local progress. It also records transparent RGBA WebP validation, no horizontal overflow and no observed script or resource errors in those test routes.

These are historical documented results. The tests used a simulated HTTPS route serving local static files. Actual GitHub Pages service-worker installation, production offline reopening and physical-device performance were not established by that report.

## Contributing and artwork

Suggestions for new recipes, visual storytelling, game balance, localization, accessibility, animation and offline improvements are welcome through [GitHub Issues](https://github.com/teamprotofelix/Cafe_BARA_Tycoon/issues) or reviewed pull requests.

Preserve the original café atmosphere, transparent sprite compositing and existing save compatibility. Keep game changes separate from the original Cafe BARA work portal. All assets in this public repository are publicly accessible; do not add private materials or credentials.

The game incorporates mascot references and artwork associated with the original Cafe BARA project, as well as game-specific illustrations. No repository-wide license file was identified in the root. Public availability does not grant blanket rights to redistribute the characters, images or code. Respect applicable artwork and source-material rights.

---

<p align="center"><strong>Every cup is a little moment of happiness.</strong></p>
<p align="center">Cafe BARA Tycoon · TeamProtoFelix</p>
<p align="center"><a href="https://game-cafebara.moip.ai.kr/">Open the Café</a></p>
