# Pocket Leben

A cute, mobile-first 3D life-sim: learn German in Hà Nội, Đà Nẵng or Hồ Chí Minh City, hunt a visa, and build a life in Germany.
Notes for coding sessions: [CLAUDE.md](CLAUDE.md) · Design and milestones: [docs/POCKET_LEBEN_PLAN.md](docs/POCKET_LEBEN_PLAN.md) · Progress: [docs/CHANGELOG.md](docs/CHANGELOG.md) ·
Deploy: [docs/DEPLOY.md](docs/DEPLOY.md) (Azure) · [docs/NAS.md](docs/NAS.md) (home NAS, Docker Compose + Cloudflare Tunnel)

## Run

```bash
npm install
npm run dev        # http://localhost:5173 (also prints a Network URL for your phone)
```

**Online (accounts, cloud save, multiplayer):** in a second terminal run `npm run server` (port 8787; data in
`server/data/`). The dev server forwards `/api` and `/ws` to it. Without it the game simply plays offline.
`npm run build && npm start` serves the built game and the API from one Node process. Google sign-in appears when
the server has `GOOGLE_CLIENT_ID` (e.g. `GOOGLE_CLIENT_ID=… npm run server`; setup in docs/DEPLOY.md).

Other scripts: `npm run typecheck`, `npm run build` (outputs `dist/`, incl. the service worker), `npm run preview`
(test the production build: title screen, PWA install, offline).

**Test mode** (also on a phone / production build): open the game with `?test=1`, or tap the version line in
Settings 5 times. Then ⏭ next to the objective skips a story step and ↶ goes back to the state before the last skip /
jump; the test-tube button on the rail (also in Settings) jumps to any milestone — forward or back —, any chapter or the
ending, travels to any scene, switches the path (Studium / Ausbildung) and gives money / next day. `?test=0` turns it
off. In test mode the city map teleports you (tap the map or a place). "Chơi thử" on the title screen is the same as
an offline sandbox with its own save and endless money.

Controls: WASD / arrows to walk, **hold Shift to run** (phones: 🏃 next to the joystick), E to interact, 🗺️ for the map.

In dev builds the browser console has helpers (`window.__vh`):

| Helper | What |
|---|---|
| `__vh.teleport(5.7, -6.7)` | move the player (here: in front of the bubble-tea counter) |
| `__vh.travel('germany')` | change scene: `vietnam`, `home`, `classroom`, `examHall`, `embassy`, `airport`, `germany`, `buergeramt`, `wg`, `careHome` |
| `__vh.action('german.lesson')` | run any game action by id (see `registerActions` calls) |
| `__vh.talk('thayMinh')`, `__vh.choose(0)` | open a conversation, pick a choice |
| `__vh.time.getState().setTime(1, 19 * 60)` | jump to day 1, 19:00 |
| `__vh.stats.getState().setMoney(5_000_000, 'VND')` | set money |
| `__vh.setFlag('de.wg', 1)`, `__vh.flags.getState()` | story flags |
| `__vh.guide.getState()` | current guide (step, target, blocker); `__vh.route('home', 'embassy')` = first door on the way |
| `__vh.setFlag('tut.done', true)` | skip the first-time tour |
| `__vh.look([x,y,z], [x,y,z])` | fixed inspection camera (`__vh.look()` to return); `__vh.snapshot()` = multiplayer-ready player state |
| `__vh.skip('tr.zwischen')`, `__vh.jump(5)`, `__vh.objective()` | test mode: skip a step, jump to a chapter, current step id |
| `__vh.renderInfo()` | draw calls / triangles |
| `import('/src/net/client.ts')` → `remotes` | other players' latest snapshots (multiplayer) |

## Load test

```bash
AUTH_RATE_LIMIT=20 npm run server          # terminal 1 (game server, port 8787)
node tools/loadtest.mjs --bots 50 --seconds 60   # terminal 2
node tools/loadtest.mjs --bots 49 --stay         # keep bots online, then open the game and look
```

## Where things live

| Folder | What |
|---|---|
| `src/main.tsx`, `src/boot.tsx` | Entry (title screen only) → the game, loaded after "▶ Chơi" |
| `src/sandbox.ts` | 1.43 "Chơi thử": an offline sandbox game started from the title screen (own save, endless money, milestones in `game/systems/testMode.ts`) |
| `src/game/scenes/` | One folder per scene (`HangKhay` = the district south of the lake with the functional buildings of `data/cityPlaces.ts`, mounted inside the Hàng Gai scene since 1.36), `ShopRoom` (1.41: the inside of every shop, one scene `shop.<id>` each, data in `src/data/shopRooms.ts`), `HomeYard` (1.42: the back yard with the hens, logic `src/game/systems/homeYard.ts`), `GermanyStreet` (1.44: the whole of München round Lindenstraße — layout `mucLayout.ts`, houses `munichHouses.ts`, sights `landmarks.ts`, people/traffic `MunichLife.tsx`), `Plane` + `Transit` (1.43: the first flight — jet bridge and cabin, transit in Frankfurt since 1.44; logic `src/game/systems/flight.ts`, data `src/data/flight.ts`), `UBahn` (1.48: a U-Bahn / S-Bahn platform, since 1.52 for München, Berlin and Hamburg — two platforms, trains both ways; buses + U-Bahn in `src/data/transit.ts` / `src/game/systems/transit.ts`, bus stops `shared/BusStops.tsx`) + `registry.ts` (spawns, plaques, lazy loading) and `interiors.ts` (seats/positions used by game logic). `shared/` has merged low-poly shapes, props, materials, `Room` (interiors), `Decor` (wall clock, fan, tear-off calendar), `treeFit` (1.42: tree crowns fitted to the building colliders) |
| `src/assets/models/` + `tools/glb2*.mjs`, `tools/kaykit2props.mjs` | Library models converted to compact packs: `nature` (trees, plants), `city` (buildings, street furniture), `cars` (Quaternius CC0), `food` (1.40: pots, bowls, stools, tables, crates, jars — KayKit Restaurant Bits CC0), `town` + `facade` (1.45: Kenney Fantasy Town Kit + Modular Buildings, CC0, `tools/kenney2props.mjs`), `street` / `towers` / `citybits` (1.46: Kenney City Kits, KayKit City Builder Bits), `urban` (1.46: Poly Haven CC0 photo-textured props baked to flat colours, `tools/polyhaven2props.mjs`); loaded by `scenes/shared/models.ts` / `carModels.ts` |
| `src/game/fx/` | 1.32 "đồ họa đẹp" (setting "Hiệu ứng ánh sáng", Việt Nam scenes only for now): sky dome, post effects (AO, bloom, grade, tilt-shift), night amount + shared uniforms |
| `src/game/components/` | Player, ChibiModel, CameraRig, Lighting (day/night/rain), Weather (particles), GuideSystem (guide arrow/ring + edge arrow), ActionSpot, Interactable, WorkStation… |
| `src/game/components/npc/` | NPC (walk/sit/talk), Traffic (motorbikes, cars, bikes), ChatterDirector, SpeechBubble, NpcMarker |
| `src/game/minigames/` | Vocabulary, der/die/das, sentence builder, exam (B1 in four modules), listening (browser voice), Termin hunt, Q&A interview, paperwork (German letters, Auslandsportal form, contract clauses), side jobs (bubble tea, Circle K, tutoring — Grab is played in the city since 1.40, `systems/grab.ts`), `pickleball/` (1.39: 1v1 engine, computer opponent, 3D match view on the Hàng Khay court) |
| `src/game/systems/` | Input, camera/player state, travel, guide (step-by-step guide, routing, first-time tour), time, calendar (dates, waiting), seats, places (doors of home/school), daylight, weather, dialogue, actions + conditions, quests/achievements watchers, german / visa / germany / pfand / wardrobe rules, family + debts (house levels), Vietnamese side jobs, Grab in the open city (1.40: `grab.ts` + `grabStops.ts`), eateries (`eateries.ts`), story 2.1 Vietnam (Mai Anh office, Cầu nối, Linh, scam texts), audio, save/load, dev helpers |
| `src/ui/` | DOM overlay: HUD, TitleScreen (3D desk), LoadingScreen (+ LoaderArt rooftop SVG), Guide ("?" card, edge arrow, button glow, onboarding), ClockPanel, TimeOverlays (wait, new-day card, place plaque), Joystick, ActionButtons, DialogueBox, panels (shop, bag, clothes, quests, visa, care, work), Toasts, Settings; `kit/` = shared UI parts (Tabs, Segmented, Toggle, Hint tooltips, rolling Money — Radix UI + NumberFlow) |
| `src/store/` | Zustand stores (player, time, world, guide, inventory, flags, dialogue, minigame, care, pfand, settings, ui, interaction, work, toasts) |
| `src/data/config.ts` | Every tunable number (prices, fees, pay, energy, timings, weather, graphics) |
| `src/data/` | Content: `guides` (targets, hints, blockers per step + door map between scenes), `schedule` (opening hours), `npcs`, `dialogues/` (street, story, germany), `chatter`, `quests`, `achievements`, `events`, `vocab`, `interviews`, `visa`, `care`, `clothes`, `items`, `shops`, `tasks` |
| `src/net/` | Account + cloud save (`auth.ts`, tiny, used by the title screen), the multiplayer client (`client.ts`) and friends / messages / world chat (`social.ts`, shown in `ui/PhonePanel.tsx`) |
| `server/` | `index.mjs`: accounts, cloud saves, WebSocket rooms (Node + `ws`); `social.mjs`: friends, private messages, world chat; `pickleball.mjs` (1.39): pickleball lobby + match relay; `pfand.mjs` + `pfandSpots.mjs` (1.44): Pfand bottles shared by everyone in a München room; `snap.mjs` (1.52): short position messages + the room tick, `cache.mjs`: memory cache in front of the database, `files.mjs`: the built game over HTTP; `store.mjs`: MongoDB / JSON files |
| `src/i18n/` | `vi.json` (default), `en.json`, `de.json` |
| `pwa/` | App icon source and the service-worker template (filled in by `vite.config.ts` at build time) |
| `public/` | Manifest, icons, `staticwebapp.config.json` (Azure) |
