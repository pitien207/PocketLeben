# Pocket Leben — notes for Claude

Mobile-first cute 3D web game: Hà Nội Old Quarter / Đà Nẵng / TP.HCM (hometown picked at the start; side jobs, family, debts) → learn German A1–B1 → visa → Germany = **München** (1.44), **Berlin** or **Hamburg** (1.51) (WG, Bürgeramt, care-home
Ausbildung **or** Studium at the university → contract → Tết trip home → own flat → permanent residence = ending;
citizenship post-game). Plan: `docs/POCKET_LEBEN_PLAN.md` (the user calls it "docs/PLAN.md"). Progress + phone test lists: `docs/CHANGELOG.md`. **Full story for the user to read/edit: `docs/STORY.md`** (Vietnamese; every chapter, branch, dialogue, number, ending line) — keep it in sync when story content changes; when the user edits it, diff it and implement.
**Keep this file up to date** when architecture, conventions or workflow change (it saves re-reading the code).
**Name (1.31): Pocket Leben** (formerly Visa Hunter, briefly Cozy Leben; repo + folder `PocketLeben`; `GAME_NAME` in
`ui/PocketLogo.tsx`). Start screen: big "Pocket **Leben**" h1 (`title-name`) above the visa form; loading screen + splash
show the name as TEXT in the loader style (`LoaderLogo`, user: no logo there). Logo = round red rubber stamp
(`PocketStamp` in `ui/PocketLogo.tsx` — on the visa form; copies in `public/favicon.svg` (rings + plane), `pwa/icon.svg`
→ PNGs in `public/icons` rendered with puppeteer + web fonts, scratchpad `icons.mjs <repo>`; fonts Barlow Condensed 800
+ Fraunces 800 (`text=2027` subset link in index.html)). **Internal ids keep the old name on purpose** — localStorage
keys `visa-hunter-*` (saves, logins), SW cache prefix `visa-hunter-`: never rename them without a migration. (Azure moved to new `pocketleben-*` names in 1.31, see below.) This machine's Windows is German:
`netstat` says `ABHÖREN`, not `LISTENING` (match both when stopping test servers).

## User & workflow
- Reply in the user's language (usually Vietnamese, often typed without accents).
- **Usage limit rule (user)**: if the 5-hour usage reaches ~95 %, stop early at a clean point (code builds, nothing half-wired), and write what is done / what is left / the next concrete step in `docs/NEXT.md` so the next session continues from there. Claude cannot read the usage meter itself → work in small finished chunks, update `docs/NEXT.md` after every finished item, and stop as soon as the user or the harness says the limit is near. Start every "làm tiếp" session by reading `docs/NEXT.md`.
- **Test only ONCE, at the end** (user, to save tokens): build the whole feature, typecheck/build as you go, then run ONE headless test script that covers everything changed (screenshots + PASS/FAIL), fix what it shows, and push if asked. No intermediate browser test runs.
- The user runs their own `npm run dev` on **port 5173 — never kill it**. Run test servers on **5199** (`npx vite --port 5199 --strictPort`), preview on 5197; stop them when done.
- **Home NAS option (docs/NAS.md, not live yet)**: UGREEN DXP2800 (Intel N100, x86 + AVX2) on Vodafone Glasfaser (DS-Lite → **Cloudflare Tunnel**, no router ports): `deploy/nas/docker-compose.yml` = game (ghcr image) + mongo:8 + cloudflared + watchtower; secrets in `deploy/nas/.env` (git-ignored, `.env.example` committed). Server takes the client IP from `CF-Connecting-IP` first. The ghcr image is private (anonymous pull 404) — the user decides public vs token. The user does the NAS / Cloudflare / Azure steps themselves.
- Game server for tests: `PORT=8798 DATA_DIR=<scratchpad>/mpdata node server/index.mjs` + vite with `VH_SERVER=http://localhost:8798` (the user's own server would be 8787).
- **Commit / push only when asked.** Repo: github.com/pitien207/PocketLeben (public, branch `main`; renamed from visa-hunter in 1.31). **A push to main deploys** (`.github/workflows/deploy.yml`: Docker → ghcr.io/pitien207/pocket-leben → Azure Container App `pocket-leben` in `pocketleben-rg` (env `pocketleben-env`), OIDC app `github-pocketleben-deploy` (subject `repo:pitien207@208530485/PocketLeben@1449784608:ref:refs/heads/main`), domain pocketleben.nghiapham.org). **1.31: the user deletes the old `visahunter-*` stack and rebuilds it as `pocketleben-*` THEMSELVES from docs/DEPLOY.md (no players yet) — don't run those Azure commands for them.** Data: own Cosmos DB for MongoDB account `pocketleben-cosmos` (free tier, API 7.0) in `pocketleben-rg`, database `pocketleben` (env MONGO_DB, shared 1000 RU/s = the free amount), via secret `mongo-uri` → env `MONGO_URI`. Pocket Leben is a separate project from the user's lofitalk (`lofitalk-rg`): never touch or read lofitalk resources/secrets. Other Azure / DNS changes only with explicit OK (`docs/DEPLOY.md`).
- Every feature: update `docs/CHANGELOG.md` (with a manual phone test checklist), README if structure changes, and this file.
- Shell heredocs break on apostrophes (`'` in vi/en text) → write such files with Write/Edit or a `.cjs` script in the scratchpad.

## Stack
Vite 8 + React 19 + TS 7 + React Three Fiber 9 + drei 10 + @react-three/rapier 2 + three r187 + Zustand 5 + Tailwind 4.
Server: plain Node ESM `server/index.mjs` + `server/store.mjs` (MongoDB API — Cosmos DB in prod — when `MONGO_URI` is set, else JSON files in `DATA_DIR`) + `ws`; own `server/package.json` (ws, mongodb) installed alone in the Docker image (`Dockerfile`). Rooms are in memory → exactly one replica. `/api/health`.
`npm run build` = typecheck (app + `tsconfig.node.json` for vite.config) + build. No ESLint. No unit-test runner.

## Architecture (where to look)
- **Vietnam map since 1.17** = Hàng Gai (main road) + Hàng Bông + two lanes + the walking street Hàng Đào with square and cathedral, see "1.17" below.
- Title screen (`ui/TitleScreen.tsx`, from the user's "Đi Đức" start-menu design, daytime): visa-form logo + text menu (1.16: only **Đăng nhập / Đăng ký**; with a remembered account **Đăng nhập** (= play) / **Đăng xuất** / **Đăng ký**; success in `LoginPanel` (`initialMode`, `onSuccess`, `onOffline`) starts the game, its "Chơi offline" link still plays without an account) over a lazy 3D desk scene `src/title/deskScene.ts` (`mountDeskScene(host)`, plain three.js, one renderer kept across the title → loading-title remount, disposed 1 s after unmount; skipped when dev + webdriver) + synthesised ambience `src/title/titleAudio.ts` (birds, street, bikes synced via `onBikePass`, fan; follows setting `musicOn`). Fonts Be Vietnam Pro / Patrick Hand / Barlow Condensed (index.html). Test: scratchpad `title2.mjs <out>` (needs only vite 5199).
- Loading screen (`ui/LoadingScreen.tsx` + `ui/LoaderArt.tsx`, user's design: dusk rooftop SVG with seeded skyline, `LoaderLogo`, rotating tips, simulated progress to 92 % until `sceneReady`); the static splash in `index.html` uses the same colours/logo. The old `HanoiScenery` was removed — don't bring it back.
- HUD (`ui/HUD.tsx`, 1.18 — user wants it small and professional): row 1 = `Clock` pill (date hidden < 400 px) + `Wallets` = three separate `Wallet` chips **đồng / euro / diamonds** (`DongIcon`, `EuroIcon`, `GemIcon`; testids `wallet-vnd|eur|gem`; `usePlayer.gems` + `addGems`; earn / spend only through `systems/gems.ts` `earnGems(n, why)` / `spendGems(n)` (1.53)); row 2 = `QuestTracker` + ONE grouped tool rail (`nav.hud-slim` with `rail-btn` children: bag, phone, map, visa, `OnlineChip`, `EmoteButton`, settings; popovers open to the left). **1.30 (user's layout)**: money is the right-most item of row 1; the rail sits under it on row 2 — `<Rail row={land}>` (a row in landscape, popovers open downward via `land:`; a column in portrait), `header[data-layout]` = land | portrait. `QuestTracker` is compact (hud-slim plate, max 17.5rem, ring 28) with **no light-bulb / guide button** (user) — don't add buttons beside it. **No zoom buttons** (user removed them; pinch / wheel only). Styles `hud-slim` (thin translucent plate) and `rail-btn` in index.css. Keep new HUD items in the rail, not as new rows.
- **Energy and mood are removed (1.18, user's wish)**: `usePlayer.spendEnergy / restoreEnergy / changeMood` are no-ops and energy is always max, so every old call and "too tired" check is harmless; nothing shows them (HUD, shop chips). Don't add new energy/mood mechanics or UI. Old texts that mention them may be cleaned up when touched.
- **Time & weather (1.20)**: no time-speed setting (TimeSystem always uses `minutesPerSecond`; the old `timeSpeed` setting is ignored) and **no calendar dates in the UI** — HUD shows only the time; use `dateLabel(day)` / `weekdayName(day)` from `systems/say.ts` ("mai", "thứ Năm (3 ngày nữa)"), never `shortDate`/`longDate`. Weather = `systems/weather.ts` `weatherAt(day, minutes, country)` → clear | cloudy | breeze | drizzle | rain | fog per block of `CONFIG.weather.blockMinutes` (weights `CONFIG.weather.kinds`); `weatherState` (rain, rainOutside, petals, cloud, fog) eased in `Lighting.tsx`; rain sound is deliberately soft (`setRainAmbience`, gain × 0.032) — the user wants gentle rain.
- **No tutorial (1.18)**: `maybeStartTour` in `systems/guide.ts` only sets `tut.done`; `ControlsHint` is not mounted. Don't bring start-of-game tutorials back.
- Entry: `src/main.tsx` (title screen only, tiny; on Play pulls a newer cloud save first) → lazy `src/boot.tsx` (loads save, watchers, guide, audio, `startNet`, `startSecrets`, `startStory`) → `App.tsx`.
- **Performance rules (1.21, user saw a hitch every ~1 s on Azure):** never rebuild textures/materials on a timer — build variants once and toggle `visible` (see `HangBong.tsx` `LedSign`); nothing heavy may subscribe to every `useTime` tick (1 game minute = 1 real second): bucket it (watchers re-check quests every 5 game minutes, guide every 10, autosave only on a new day + the 10 s interval). `ChibiModel` skips animation when an ancestor is hidden and runs every 3rd frame beyond 35 m.
- Online: `src/net/auth.ts` (account in localStorage `visa-hunter-auth`, `api()`, `pullCloudSave`/`pushCloudSave`; title-screen safe) and `src/net/client.ts` (WebSocket `/ws`, sends `PlayerSnapshot` 10 Hz when changed + 2 s heartbeat, auth with `caps: ['batch']`; **1.21 server room tick**: every 100 ms one `{t:'snaps', l:[[id, snap]]}` per room serialised once, outfit only when changed (`c.outfitDirty`), own entry included (client skips `myId` from 'welcome'); clients without the cap still get per-snapshot `{t:'snap'}` (`broadcastLegacy`); `remotes` map (with `outfitKey` computed on receive) read per frame by `components/RemotePlayers.tsx` — only the 12 nearest within 60 m drawn, name plates < 20 m (`pickShown` 4×/s); `useNet` store; emotes `sendEmote`). Server rooms = public scenes only (`PUBLIC_SCENES` in server). UI: `ui/LoginPanel.tsx` (name+password, always remembered (token in localStorage, no checkbox — user asked), `GoogleButton`, pick-name step for a new Google account, browser password manager via PasswordCredential), `ui/OnlineUI.tsx` (online chip, emote picker), Settings → AccountSection (+ GoogleLinkRow, OfflineStatus). Google: `src/net/google.ts` loads GIS lazily; server `server/google.mjs` verifies ID tokens (JWKS, aud = `GOOGLE_CLIENT_ID`; `GOOGLE_JWKS_URL` override for tests); routes `/api/config`, `/api/google`, `/api/google/register` (ticket → name), `/api/google/link`; store `googleUser/googleOf/linkGoogle`. Tokens renew on use (valid 365 days after last use). Rate limits: 10 password / 30 Google per IP per minute (`AUTH_RATE_LIMIT` multiplies, tests use 10). Setting `online` (persisted). Social (1.10): `server/social.mjs` (`createSocial` → routes + `onMessage` for WS `chat`/`dm` + `presence`; friends/requests/blocked per account in store `getSocial/setSocial`, DMs `getDms/addDm` keyed by `pairKey(a,b)`, 100 kept; world chat ring buffer 60 in memory; `cleanText` = NFC, strip control/bidi/zero-width, 200 chars, bad-word stars; gaps world 2 s / DM 0.6 s) ↔ client `src/net/social.ts` (`useSocial` store, `startSocial()` from boot, listens via `onNetMessage`, sends via `sendNet`; unread counts; same gaps client-side) ↔ `ui/PhonePanel.tsx` (panel type `phone`, HUD button replaced the music button, tabs messages / world / friends, `PhoneBadge`). World lines from my room → `useNet.chats[id]` (mine: -1) → `ChatBubble` in `RemotePlayers.tsx`. Online list has "+ Kết bạn". Phase 2 (shared clock) not built — see `docs/MULTIPLAYER_PLAN.md`.
- Scenes: `game/scenes/registry.ts` (id, country, indoor, spawns, plaque (+ `alt` by condition), lazy `load`). One scene at a time; `systems/travel.ts` `travelTo(scene, spawn, opts)` fades. Scene ids: vietnam (= Hà Nội, incl. Hàng Khay since 1.36), danang, saigon (1.50), berlin, hamburg (1.51), home, homeYard (1.42), maiOffice, classroom, examHall, embassy, airport, plane + transit (1.43), germany, buergeramt, wg, careHome, university, ubahn (1.48), and (1.41) one `shop.<id>` per shop room (see 1.41 below).
- **Story 2.1, Vietnam part (1.15)** — the user's file is merged into `docs/STORY.md` §1–2d:
  - **1.17 — tea shop, north quarter, poor house** (all Vietnam):
    - The café is **Tiệm Trà Sữa Phố Cổ** (`VietnamStreet/Cafe.tsx`, still named Cafe/CAFE in code; job id stays `cafe`, flags `job.cafe.*`). `CafeJob.tsx` = NPC **chiVy** behind the counter (dialogue `chiVy` in vn21.ts, extra action "Làm ca") → action `job.tea` (`systems/jobs.ts`: `teaShift`, `teaWage`, `teaStrikes`, `teaBanLeft`; numbers `CONFIG.vnJobs.tea`) → mini-game `{ kind: 'bubbleTea', rank, strikes }` = `minigames/BubbleTea.tsx` (full screen, own summary; result in `MinigameResult.tea: TeaOutcome`; TEAS / TOPPINGS / CUSTOMERS lists with `rank` = unlock; hold-to-pour gauge GOOD 0.76–0.94, OVER 1.1 = spilled; `data-testid` tea-*). Walk-out = strike `job.cafe.quits`; `maxQuits` → `job.cafe.banUntil` (day you may work again); a full shift with meter ≥ 50 removes one strike. Tests `job.teaBanned` / `job.teaWarned`. The old WorkStation engine (`components/WorkStation|WorkCustomers|RecipeCup`, `systems/work.ts`, `store/workStore`, `ui/WorkPanel|WorkResults`, `data/tasks.ts`) is **unused** now (kept; `ActionIconName` still lives in tasks.ts).
    - **North quarter** `VietnamStreet/NorthQuarter.tsx` + `decorHouses.ts` (layout `NORTH`): `PLAY.minZ` −42. Row B (z −13…−21, fronts face north) back to back with the Hàng Gai row, row C (z −34…−42); between them **Phố đi bộ Hàng Đào** (x −42…34, no traffic). Ways through row B: Hàng Bông (x 7.6…16), lanes `NORTH.lanes` (Ngõ Cây Đa x −32.6…−29.1, Ngõ Tạp Hóa x −14.7…−12.2). Square `NORTH.plaza` (x 6…18) with fountain + post office (clock tower) behind; cathedral at the west end (`NORTH.church`, invisible wall at x −42). Decor houses: `planRow(x0, x1, seed)` → lots, `decorHouse(style, w, d, seed)` (styles colonial, modern, tapThe, oldLow, pastel, hotel; local space, front = +Z; all merged into ONE mesh; colliders = one block per row segment). New style = a builder + entries in `BUILDERS`, `WIDTHS`, `ORDER`. Signs only on `pastel` lots (hung on the balcony rail). No back wall / Hàng Bông barrier any more (`Boundaries.tsx`). Main road `ROAD` z 2.7…9.5. Functional buildings were NOT moved (user may want some moved north later).
    - **1.19 — bigger again** (same files): `SOUTH` = 5 in layout shifts the whole lake side (PLAY.maxZ 19, `NGOC_SON`, market, far-side props in StoryPlaces/EastBlock use `+ SOUTH`); `ROAD` z 2.7…12.7 (four lanes, `TRAFFIC_LANES`). `NORTH`: walk z −21…−38, rowC −38…−46, **rowC2** −46…−54 (faces north), **avenue** `NORTH.ave` z −59…−71 ("Phố Tràng Tiền", `AVENUE_LANES`, Traffic with cars), **rowD** −76…−84; `PLAY.minZ` −84. `NORTH.plaza` (z0/z1) is a passage to the avenue; `NORTH.cross` = lanes through C/C2; `NORTH.gas` = petrol station hole in row D (`gasShapes`, ActionSpot `vn-gas` → action `place.gas` = refuel, in systems/vehicles.ts since 1.35). Post office stands in row D (x 7…17). **Shops moved**: a `Lot` may carry `z` (front; `houseFront(h)`): notary (`OFFICES.houses[1]`, x −20) and pharmacy (`WEST.houses[1]`, x 28.2) in row C, APS (`OFFICES.houses[3]`, x −4) in row D; VisaOffices/WestBlock use per-house fronts (`fn`, `fa`, `fph`); `VACATED` plots on Hàng Gai get decor houses. Row segment lists `ROWS_B/C/C2/D` in NorthQuarter must leave holes for functional lots (a leftover < 3.4 m stays empty). Bookshop / juice / Circle K etc. were not moved. Test: `v119.mjs <out>`.
    - **Poor house**: `Home/index.tsx` `povertyShapes(level)` + `STYLES[level]` (dingier room). **1.21: level 1 = any debt at all** (`CONFIG.family.debtLevels` [1, 15 M, 30 M]; user: one loan must make the house clearly poor), so level 1 already has most of the poverty props (washing line, bills, noodle boxes, bare bulb, damp side walls, one orange on the altar — fruits are in `houseShapes`, not `furniture`); `raggedOutfit(outfit, level)` in `data/npcs.ts` → `Outfit.ragged` 1 from level 1, 2 at level 3 (`chibi/cloth.ts`: patches on the torso via `P('rag…')`, `Cover.patches` bands on sleeves/legs, frayed short hems) for Bố/Mẹ in the room and in `DialogueBox` portraits (`Portrait` draws two patches).
  - Places: `VietnamStreet/HangBong.tsx` on the side road (now "Phố Hàng Bông", `layout.ts` `HANG_BONG`): Văn phòng Mai Anh door (`mai-door` → scene `maiOffice` = `scenes/MaiOffice`: chiMai, tuan, coThoa), Hoàng Kim (LED sign cycling, anhKhai, Linh at the desk after `linh.told`), Circle K (chiQuanLy). Chị Mai is no longer at the café. Embassy has a VFS window (`vfsClerk`) left of the officer.
  - Systems: `systems/family.ts` (borrow 1/3/5 M once a day → `debt.total`; `houseLevel()` 0–3 at 5/15/30 M, `debt.mortgage` = sổ đỏ; repay Mẹ; xôi; góp tiền weekly; tutor Na → `job.tutor.unlocked`; Sperrkonto meeting A/B/C, cô Lan email + call), `systems/jobs.ts` (café/circleK/grab/tutor once a day `job.<id>.day`, ranks at 8/20 `job.<id>.count`, `CONFIG.vnJobs`), `systems/vnStory.ts` (mai.enter/leave + `mai.open` Mon–Sat 8–18, Cầu nối `cauNoi.*`, Linh, Hoàng Kim scam, phone messages `sms.pending` → NPC `tinNhan` dialogue `sms`, morning-event actions), `systems/say.ts` (`say(Localized)` toast for content text, `dateLabel(day)`).
  - Visa (`data/visa.ts` + `systems/visa.ts`): docs passport (2 steps), photos, diploma (= all translations), criminal + health (Ausbildung, `morningBefore`), german, cv (desk letter game), insurance, aps (round days every 14, `isApsRound`), admission (uni-assist), sperr (`sperr.done`), contract (auto with `cauNoi.signed`), ba (auto 2 days after the contract, set in `startVisa`), portal (desk form, wrong field → `portal.errors` → VFS sends the file back). `DocDef.office` = Tuấn's price → `doc.<id>.office` = ready day; `office.package`, `office.termin` (Tuấn books 2–4 days after docs complete). VFS `visa.submit` (`visa.submitted` = day) before `visa.interview`; approval 3 days; rejection → `visa.remonstrate` (letter game, 7 days). Flight: Mai 17 M / laptop `laptopFlightPrice(day)` / free with Cầu nối. Airport envelopes `family.envelopes` (+300 €/+100 €). `dep.exchange` = `wallet.euroGoal` (200 €).
  - Mini-games (`MinigameSpec`): `letter` (cv / lanEmail / remo in `data/paperwork.ts`), `form` (Auslandsportal, ✕ = cancel), `clauses` (cauNoi / hoangKim), `tutor` (`minigames/JobGames.tsx`, only tutoring left there),
    - **1.21 Circle K** = `minigames/CircleK.tsx` (full screen like BubbleTea, own summary, `onDone(ShiftOutcome {ok, all, served, deduct, fraction})` → host passes `value` = deduct, `MinigameResult.fraction`): customer phases scan → heat (microwave, stop on the second) → pay (cash drawer of `NoteArt` banknotes; due shown only at rank 0; rank ≥ 1 "có lẻ" + bank transfer `PhoneArt` that may be short), crates from chị Hạnh between customers (shelf / FIFO dates); night = dark `ShopBackdrop` + one `NIGHT_EVENTS` card. Pay = `circleKWage()` in jobs.ts (also used by the summary). **No interview** (user): `circleKShift` hires (`job.circleK.hired`) on the spot, `job.circleKHire` from the dialogue, `job.circleKInterview` kept as an alias; `jobUnlocked('circleK')` is always true. testids `ck-*`.
    - **1.28**: Money: `formatMoney(VND)` = "84.000đ" (never write ₫ in texts; the font shows it underlined).
    - **Jobs are unlimited per day while `CONFIG.vnJobs.oncePerDay` is false (temporary, user testing) — `jobDoneToday` checks it.**
    - **Grab is NOT a mini-game since 1.40** (see "1.40" below; `GrabRun.tsx` and the Kenney sprites were deleted).
    - Others: `listen` (TTS `speakGerman`), `exam` with B1 `modules` (bitmask in `value`, `b1.mask`, retake 1,2 M per module), `qa` with `add` (always-asked set, e.g. `embassyGhost` when `cv.ghost`).
  - Dialogues: `data/dialogues/vn21.ts` overrides bo / me / thayMinh / chiMai / officer from story.ts and adds na, house (cutscene lines by `house.scene`), tuan, coThoa, anhKhai, linh, circleK, vfs, sms. Borrow lines vary with `debt.count.<who>` (helper `borrowChoices`).
  - Home: `houseShapes(level, mortgaged, clock)` (TV / crack / bricks / bucket / Wave / sổ đỏ case / clock back only after full repay via `debt.peak`), Mẹ's kitchen corner, laptop desk actions; `Home/HouseScene.tsx` pans the camera (`cameraState.free` with `fov`) when `houseChanged()` then opens `giaDinh`.
  - Phone tab **"Việc"** = `ui/JobBoard.tsx` (works offline). Visa file = `ui/VisaPanel.tsx` (🧍 do it / 💼 office / directions).
  - Morning events can carry `action` (`event.morning` arg goethe | vfs | wedding | screen | powerCut | gio). Interior positions used by logic: `scenes/interiors.ts`.
- Geometry: `scenes/shared/Shapes.tsx` merges primitive lists (`{box|cyl|sphere|ico|torus, at, rot, scale, color}`) into ONE vertex-coloured mesh. Props: `shared/props.ts`; vehicles + rider anchors: `shared/vehicles.ts`; interiors: `shared/Room.tsx`; clocks/fans/calendar: `shared/Decor.tsx`.
- **Fabric prints (1.23)**: SVGs in `src/assets/patterns/` (file name = id, `currentColor` = patternColor, `data-size` = metres per tile; README there) → `components/chibi/patterns.ts` (`PATTERNS` via import.meta.glob raw, `patternDataUrl`, `patternTexture` canvas 128 px, `outfitPrints`, `swatchStyle`). Outfit `pattern` (top; 'stripes'/'flowers' stay geometry prints) and `patternBottom` + colours. `chibi/materials.ts` `makePrintMaterial`: triplanar sampling of the bind-pose position, applied where the vertex colour equals the shirt / shorts colour (so no geometry changes; keep garments painted exactly `o.shirt` / `o.shorts`), one material per printed outfit, shared program `vh-toon-print`. All character toon materials have a soft rim (`RIM`). Portrait draws the same SVG as a `<pattern>`. `wardrobe.wear` clears the old top's pattern/apron and bottom's patternBottom/socks (`WORN_WITH`).
- Chibi extras (1.39): `chibi/parts.ts` `Carry` `paddle` = the PADDLE on the fan bone (follows the forearm); MotionState `swing` 0…1; server `cleanSnap` passes `held: paddle` and `swing`; RemotePlayers gives such remotes the paddle.
- Characters (toon style from the user's chibi.js): `components/ChibiModel.tsx` = rig + animation (bones: root, torso, head, eyes(unused), thigh/shin ×2, arm/forearm ×2, glass, fan; two-bone IK for riding and sipping) with THREE skinned meshes on one skeleton: body (all clothes/hair merged + the four limb tubes, `toonBodyMaterial`), face (head sphere with a painted canvas texture, per-character material; blinking swaps the texture) and outline (inverted hull, coarser, visible within 26 m). Pieces in `components/chibi/`: `rig.ts` (skeleton constants), `parts.ts` (rigid shapes per bone: hands, hats/accessories, carried things; calls the two below), `hair.ts` (1.16.1, user: hair must not be stacked balls — a **hair shell** per style from `SHELLS` (cut line `len` by azimuth, pointed clump `tips`, strand ridges, `gather` = pulled back to a tie with strands running toward it, `hug` = short hair down to the nape, curtain beyond `FALL` for bob/long) + **swept locks** `sweep()` for ponytail, twin tails, braid (plaits), buns (one coiled lock), side wisps, ahoge, spikes, curls, each with a scrunchie `tie()`; the light "angel ring" only at detail ≥ 0.6), `cloth.ts` (1.16.1, clothes that fit: torso = garment lathe `topGeo` per cut in `CUTS` (hem with a lip) over a pelvis lathe; collars/plackets/pockets/lapels/aprons/straps/ties = `patch()` cut out of the oval body surface (`bodyR`, `around`, `SZ` = depth 0.9); skirts = pleated lathes with an inside; **arms and legs = one tube each skinned to BOTH bones** (`limbGeometries`, `limbTube`, soft blend at elbow/knee; sleeves, cuffs, trouser hems, socks are bands of the tube via `limbRings`); shoes with extruded soles `shoeShapes`; small details (prints, buttons, laces) only when k ≥ 0.4 so the coarse outline mesh skips them), `geom.ts` (`grid`, `sweep`, `keyed`, `clump`/`tip` profiles), `face.ts` (face texture, 512×256, cached by skin/eyes/expression/lashes), `materials.ts` (toon gradient, outline shader). Custom geometries are cached by style + detail + (for torso pieces) the cut — include every input in the cache key. Triangles (1.16.1, street): characters ≈ 244k incl. outline (was 192k). Bones must have world matrices before `bind()` (group.updateMatrixWorld). Mesh detail: `detail` prop (`DETAIL` factors scale sphere/cyl/torus segments at build time; player "high", everyone else "low") — characters dominate the triangle budget, keep new body parts modest. Driven by plain-data `MotionState` (speed, sit, seatY, ride, pedal, sip, fan, arms, kick, held). Outfit (`data/npcs.ts` `Outfit`) has colours + `hairStyle` (bob, short, bun, long, ponytail, twin, curly, spiky, buzz), `accessory` (nonLa, glasses, sunglasses, helmet, beanie, cap, beret, bow, flowerCrown, catEars, headphones), cuts `top: tee|long|sleeveless|hoodie|jacket|dress|aoDai` (dress forces a skirt, aoDai pants), `bottom: shorts|pants|skirt`, `neck: scarf|tie` + `neckColor`, `eye` colour; geometry cached by outfit value. `ui/Portrait.tsx` draws the same styles in 2D (`HairBack` / `HairFront` / `Braid`: bangs with points, tapered locks with ties) — update both. Clothes slot `neck`; shop `gift` = secret rewards (`giftClothing`). Server `cleanSnap` whitelists outfit keys — add new Outfit fields there too. Material: `characterMaterial` (rim light, never faded).
- Hồ Gươm + Đền Ngọc Sơn: `VietnamStreet/HoGuom.tsx` (lake, railing with a gap) + `NgocSon.tsx` (walkable Thê Húc bridge = tilted `CuboidCollider` deck segments following `deckY(t) = peak·sin(πt)`, railing walls, island ring wall, temple, incense `place.incense` in `systems/explore.ts`); numbers in `layout.ts` `NGOC_SON`; `Boundaries.tsx` south wall has the bridge gap; map rects in `maps.ts` (vietnam maxZ 38). NPCs cuTu, duKhach, duKhach2.
- **1.44 München** (scene id stays `germany`): Lindenstraße (`GermanyStreet/index.tsx`, unchanged positions) is one street of
  the city. Layout = `GermanyStreet/mucLayout.ts` (`MUC` bounds x −72…66, z −150…14.5; `LINDEN`, `HBF`, `SENDLINGER`,
  `ROW_N1/ROW_FN/ROW_MS` house rows, `FUZO`, `MARIENPLATZ`, `RATHAUS`, `FRAUENKIRCHE`, `VIKTUALIEN`, `HOFBRAEU`,
  `MAXSTR`/`PRINZ` roads + lanes, `ODEONSPLATZ`, `HOFGARTEN`, `LUDWIG`, `LMU`, `GARTEN`, `EISBACH` (+ bridges),
  `ISAR` x bands + `BRIDGES`, `ROAD_WRAP` 82). NOTE the file name: `Munich.tsx` and a `munich.ts` clash on Windows
  (case-insensitive) — keep the layout in `mucLayout.ts`. `munichHouses.ts` = 5 house styles (`mucRow`, `mucRowZ`,
  `planMucRow`, front = +Z at depth/2 like decorHouses), `landmarks.ts` = every sight as `Sight {s, glow, solid}`
  (solids [x, z, halfX, halfZ] → colliders), `Munich.tsx` = districts (ONE merged mesh each; trees beside houses go into
  `fitted` and only that mesh is rebuilt by the tree fit), one glow mesh, ONE `LabelSheet` for all signs, one fixed body
  with all colliders + invisible walls (map edge, Isar water between bridges, Eisbach between its bridges),
  `MunichGround.tsx` (paving plane, squares, roads, parks, Isar/Eisbach + scrolling streak texture), `MunichLife.tsx`
  (crowds per district via `ActiveArea`, Eisbach surfers, `Glockenspiel` 11/12/17 h, Maximilian-/Prinzregentenstraße
  traffic, ActionSpots `muc-<sight>`: "Ngắm cảnh" → `muc.sight`; Hbf = S-Bahn (`de.tram`) + Pfand return; LMU door
  `muc.walkUni`; shops hofbraeuhaus / biergarten / viktualienmarkt). Sights data `data/munich.ts` (`MUC_SIGHTS`, 19),
  logic `systems/munich.ts` (flags `muc.seen.<id>`, test `muc.allSeen`, side quest `muenchen`). Traffic got a
  `wrapX` prop. Map: `maps.ts` germany reads mucLayout. Test: scratchpad `v144.mjs <out>` (server 8798 + vite 5199
  with VH_SERVER) + `pfandsim.mjs <repo>` (server Pfand logic, no browser).
- **1.44 Pfand** (bottles all over München): spots `server/pfandSpots.mjs` (+ `.d.mts`; imported by the game too —
  only APPEND spots, indices are on the wire). Server `server/pfand.mjs` `createPfand({clients, rooms})`: per room of
  scene germany, `PFAND_RULES` (max 10, start 3, gap 20–45 s, life 5–9 min, gold 1/1000, not near players/other
  bottles, take radius 4 m), messages `pfand` / `pfand+` / `pfand-` / `pfand.got` / `pfand.no` ← `pfand.take`;
  only for clients with `caps: ['pfand']`; 'welcome' carries `feat: ['pfand']`. Client `systems/pfandWorld.ts`
  (`startPfand()` in boot listens to net messages; `tickPfand()` per frame from `GermanyStreet/PfandBottles.tsx`;
  `pfandShared()` = feature + München room + online, else LOCAL spawning with `CONFIG.pfand` — gold 1/5). Store
  `pfandStore` {mode, bottles, pending}. Flags `pfand.carried` / `pfand.gold` (bag weight, BagPanel slot
  `goldBottles`), `stats.goldBottles`, test `pfand.carrying`; return `de.pfandReturn` (supermarket + Hbf): 0,25 € /
  gold `CONFIG.pfand.goldValue` 10 €. Dev: `__vh.pfandSpawn(spot, gold)`, `__vh.pfandSpots`, `__vh.mucSights()`. Tests move `__vh.pfandClock.offset` (NEVER patch performance.now: Rapier panics), `__vh.look(from, at, fov)` (free camera FOV defaults to 22°), `window.__noFog = true` (dev) for whole-map shots.
- **1.45 library look for München** (user: replace hand-built shapes with open-library models): model packs **facade**
  (Kenney Modular Buildings, names `kf…`, Kenney origin, modules 1 × 0.625 × 1, front +z) and **town** (Kenney Fantasy
  Town Kit, names `kt…`, centred, base y 0) from `tools/kenney2props.mjs <town|facade> <unzipped kit>` (download Kenney
  zips through puppeteer Chrome: scratchpad `kdl.mjs <slug> <out.zip>`; curl fails TLS). Germany loads packs nature,
  city, food, town, facade + the car models. `GermanyStreet/kenneyHouses.ts` `moduleHouse(style, w, d, seed, opts)`
  (styles altbau / jugendstil / nachkrieg / palais / giebel; rows of modules per floor stretched to the house, plain
  body behind the SZ-deep facade layer, a full gable of kfRoofSlanted(Window) pieces front + back, `facadePaint` =
  wall / roof / awning / glass in TWO tones each — never shade per sampled tone: Kenney's gradient palette split quads
  diagonally) — used by `mucHouse` (munichHouses.ts; the old builders are the fallback) and `Altbau.tsx`.
  `GermanyStreet/townProps.ts`: kStall (+ KayKit crates), kBeerTable, kLantern (+ glow sphere at LANTERN_HEAD),
  kFountain + fountainWater(x, z, r) for FountainWater, kCart, kHedge, kFlagPole, STONE_PAINT. Houses in a row must
  meet edge to edge, never overlap coplanar parts (that was the 1.44 flicker). **NaN guard**: zero / NaN normals give
  NaN light and the fancy bloom turns the whole screen white — models.ts and Shapes.buildShapes fix them; the
  converter drops sliver triangles. Tests: scratchpad `v145.mjs <out>` (views, render stats, flicker = the same view
  twice must not change), `diag3.mjs` (follow camera turned 4 ways), `diag4.mjs` (hide mesh categories to find a
  white-out). Dev: `__vh.modelReady(pack)`, `__vh.threeScene()`.
- **1.46 Poly Haven + ambientCG (user: "kết hợp các thư viện, tìm thư viện mở khác chứ không quanh quẩn Kenney")**: pack
  **`urban`** (names `u…`, real-world metres, groups `c0…` by colour or `n…` per part) from `tools/polyhaven2props.mjs
  <folder>` (Poly Haven 1k glTF + diffuse maps as PNG; download with scratchpad `phdl.mjs <out> <asset…>` — api.polyhaven.com
  and dl.polyhaven.org work with fetch/curl): texture sampled per triangle → k-means colours → speckle filter →
  meshoptimizer; `only` / `skip` node regexes pick ONE variant (many files hold 2 variants side by side!), `perNode` for
  modular kits (power poles). Used: `PowerLines` poles (uPoleCross / uPoleFuse / uPoleTransformer + uUtilityBox), eateries
  (uCrate beer crates, uGasTank), Home kitchen (uGasTank; Home loads `urban`), hanoiHouses AC units (half uAircon), avenue
  lamps (uLampTall; LampPools spots follow), đình / Ngọc Sơn (uBrassPot urn, uChineseChair, uLantern), München hydrants
  (`hydrant()` in Munich.tsx). `tools/glb.mjs` `readPng` (8/16-bit) is shared. **Ground grain**: `withGroundDetail(material,
  'asphalt' | 'concrete', scale, strength)` in shared/materials.ts multiplies an ambientCG grey map
  (`src/assets/textures/*.webp`) in world space; `groundMaterial` has it, paving materials pass 'concrete'. **Vietnamese
  roofs**: `shared/vnRoof.ts` `vnRoofShapes(at, w, d, {tiers, rise, curl, color…})` (curved hip roof with upturned corners,
  ridge curls, pearl) — use it for any temple / đình / gate roof. Café (`Cafe.tsx`) has a library upper floor inside the
  cut-away roof group; post office + German centre = `hanoiHouse('colonial')`. Test: scratchpad `v146.mjs <out>` (vite 5199).
- **1.46 Hà Nội library look**: `VietnamStreet/hanoiHouses.ts` `hanoiHouse(style, w, d, rng, opts)` =
  Kenney facade modules laid out the Vietnamese way (styles tube / tubeTiled / colonial / oldLow / modern / tapThe / hotel;
  bays = module at `BAY` of the width + wall strips where louvred shutters fold; iron balconies, roller shutters, tập thể
  cages, pediments, gable walls; KayKit `cWatertower` repainted steel, Quaternius pots, `kfAcA`). Options `upperOnly`
  (callers with an open ground room: Eateries, HangBong, Showroom — place the group at y = groundH − fh), `ground: false`
  (TubeHouse keeps its hand-built shop floor), `noBalcony1` (sign on floor 1). Null without the pack → old builders.
  Dev `window.__noLibHouses = true` = old houses. Packs `street` (kr…), `towers` (kc…), `citybits` (c…). Shared props:
  `kStreetLamp` / `lampHead`, `kBin`, library stools / tables / cones / fences in props.ts. Map pins + sign pictures:
  `ui/placeIcons.ts` (`placeIconName`, `iconForText`, `iconImage`), `SignOptions.icon`. User wants it **Vietnamese**,
  never European-looking (no dormers on Old Quarter roofs).
- **1.44 story**: the German city is München ("Lindenberg" removed; university = LMU München); the first flight =
  Hà Nội → **Frankfurt** (scene `transit`, same scene, texts swapped) → München. Fancy look (`fx/fxState.ts`) now in
  every country.
- Streets: Hà Nội `VietnamStreet/layout.ts` (`PLAY` x −32…34; west block = `WestBlock.tsx`, east block `EAST` = `EastBlock.tsx`: đình, alley, juice shop, bookshop, night market), Lindenstraße `GermanyStreet/index.tsx` (old `PLAY` x −32…34 — the map edges are in Munich.tsx since 1.44; Altbau row ends at `ROW_END` 14.5, east = `Stadtpark.tsx`). `Backdrop` takes `clear={PLAY}` so distant blocks never stand in the play area. Map data for the 🗺️ view: `scenes/maps.ts` (update rects when buildings move).
- Cars (1.22): traffic cars are **Quaternius Cars Pack (CC0)** models — `tools/obj2cars.mjs <folder>` converts the OBJ/MTL into `src/assets/models/cars.bin` (Int16 mm vertices + Uint16 indices per material) + `cars.json`; `shared/carModels.ts` (`loadCarModels`, `carModelShapes(name, color)` → Shapes items, flat normals, body material repainted, `paint: 'dark'` = darker shade) used by `Traffic.tsx` (model per vehicle from `CAR_MODELS`). Hand-built fallback while loading: `shared/props.ts` `carShapes(color)` 1.5 × 3.1 m, hatchback or sedan by a hash of the colour, glass cabin = cached `ExtrudeGeometry` of the side profile (`cabinGeometry`), pillars tilt with the glass (A: `rot −wa`, C: `+ra`); `Traffic.tsx` car collider half [0.78, 0.75, 1.58].
- Riders: `npc/Traffic.tsx` uses `RIDES[kind]` (riderZ, seatY, grip, foot, lean, pedalRadius) — change a vehicle's shape ⇒ update its anchors in `vehicles.ts`.
- Materials (`shared/materials.ts`): scene meshes use `vertexColorMaterial`; occlusion (1.38) = scene materials are `transparent` (alpha 1 normally, depth written): a soft alpha fade near the lens (2.0–3.2 m) + a smooth see-through tube (alpha ~0.25) between the camera and the player — no dither (user found it odd, it sparkled on phones) (`occlusion.target` = look point, `occlusion.feet` = player feet; the lowest 0.45 m above the feet stays solid). **Outdoors the CameraRig no longer lifts / zooms in for buildings** (user) — only rooms (`baseZoom < 1`) keep that. The player is visible behind walls via a **silhouette** mesh (`ChibiModel` `silhouette` prop, `chibi/materials.ts` `silhouetteMaterial`: depthFunc GreaterDepth + stencil NotEqual 1; every character material writes stencil 1 via `marksStencil()` so the player's own hidden inner parts never tint). Canvas needs `gl={{ stencil: true }}`. Ground never fades; `overlayMaterial` for markers.
- Collision groups (`systems/collisionGroups.ts`): `BUILDING_GROUPS` block the camera ray; invisible walls / props must use `PROP_GROUPS` (else the camera gets pulled in).
- Data-driven game logic:
  - Conditions DSL `data/conditions.ts` (flag, noFlag, money, energy, germanLevel, scene, country, hourBetween, test, not/all/any) evaluated by `systems/conditions.ts`; named checks via `registerTests`.
  - Actions: `registerActions({ 'id': fn })` + `runAction(id, arg)`; feature modules imported by `systems/gameplay.ts` (german, visa, germany, pfand, wardrobe, places, career, testMode).
  - Story: chapters 1–5 in `data/quests.ts` (main quests chained by `after` (string or list = any); `when` = path branch, e.g. Studium vs Ausbildung; `side: true` = optional). Studium logic: `systems/uni.ts` (enroll, lecture, groupWork, klausur, thesis; `CONFIG.uni`); the degree also sets `care.examen`. Chapters 4–5 logic in `systems/career.ts` (care exams, contract, trip.*, de.rentFlat, pr.*, cz.apply, `showEnding()` → `ui/EndingPanel.tsx`); numbers in `CONFIG.career`; Q&A exams in `data/interviews.ts` (asker = NPC id for the portrait).
  - Key flags (2.1 Vietnam): debt.total, debt.mortgage, debt.peak, house.shown, cauNoi.signed/decided, linh.told/warned, scam.spotted, khai.overheard, lan.letter, lan.sponsor, sperr.done/lan/via, visa.submitted, portal.errors, cv.ghost, b1.mask, german.owe, job.circleK.hired, job.grab, job.tutor.unlocked, phone.cracked.
  - Key flags: care.zwischen, care.examen, job.fulltime, trip.away/reunion/done, de.ownFlat, pr.lid, pr.granted, story.done, cz.granted, gerda.friend, story.leipzig, story.chapterSeen, secret.<id>, secret.all.
  - Secrets are **on again since 1.53** (`SECRETS_ENABLED = true`; off 1.10–1.52): gates in boot (startSecrets), Game (SecretGlints), QuestLog tabs, achievements, quests (`when: SECRETS_ON`), explore dialogues. 34 secrets incl. 4 per new city; each gives diamonds (`reward.gems`, default 2 via `secretGems`). New secret = a spot the v153 scan says is walkable.
  - Secrets: `data/secrets.ts` (scene, at, radius, `when`, story, reward incl. gift clothes) → `systems/secrets.ts` (proximity check 350 ms, `discoverSecret`) → `ui/SecretCard.tsx` (card + `SecretList` tab in the Quest log) + `components/SecretGlints.tsx` (sparkle within 6 m). Add a secret = one data entry (make sure the spot is walkable; `east.mjs` teleports onto every one).
  - Activities of the new districts: `systems/explore.ts` (place.fortune/drawFortune, place.readBook, park.swing/ducks/words/eis), fortunes in `data/fortunes.ts`, dialogues `data/dialogues/explore.ts` (ongTu, chuSach, baChe, omaGerda).
  - Story narration: `data/story.ts` (`CHAPTER_INTROS`, `EPILOGUE` lines with conditions) → `systems/story.ts` (shows `ui/ChapterCard.tsx` once per chapter, non-blocking) and `ui/EndingPanel.tsx`.
  - Dialogue `data/dialogues/*` (effects incl. `{type:'action'}`), quests `data/quests.ts` (sticky steps `quest.<id>`), achievements, events, vocab, interviews, visa docs, care, clothes, items, shops, schedule.
  - Backpack UI = inventory grid in `ui/BagPanel.tsx` (slots: items, Pfand bottles, papers; detail card on top).
  - Map: `ui/MapView.tsx` — no minimap (user's wish); **only cities have a map (1.43, user)**: `hasCityMap(scene)` = an entry in `SCENE_MAPS` (vietnam incl. Hàng Khay, germany) — the HUD map button (`rail-map`) and M are hidden / ignored elsewhere, an open map closes when you leave. `MapPanel` = near-full-screen canvas; drag = pan, pinch/wheel/+− = zoom (1–6×), ◎ = centre on me; opens ~`START_SPAN` 70 m across around you (`View.span`). Draw order: soft areas (rim) → roads (`MAP_ROAD`, kerbs; `MAP_ROAD_LINE` dashed) → blocks (shadow) → place pins → friends → guide star → player → names → scale bar. **No NPCs, no strangers — friends only** (user). **Names never overlap**: `Placer` takes screen boxes by priority (goal tag, street, water, area, minZoom labels, place tags once scale ≥ 2.5 px/m, friends), skips what has no room, blocks the HTML buttons / legend, nothing cut by the frame; `MapLabel.vertical` = name along a north–south street. Test mode: tap = teleport, folded place list (scene travel is in the test tools).
  - Backpack: `systems/bag.ts` (`bagWeight`, `canCarry`, `dropItem`, capacity `CONFIG.bag` + worn bag bonus); every `ItemDef` has `weight`; important papers = `data/keyItems.ts` (derived from flags, never droppable).
  - Running: `input.ts` `isSprinting()` (Shift / 🏃 toggle) → `CONFIG.player.runMultiplier`.
  - Camera occlusion: when `CAMERA_RAY_GROUPS` block the view, the rig first adds pitch (`LIFT_STEPS` 10/20/30°, eased) to look over, then eases the distance in (damp 7, out 2.5) — never snaps (user complained about sudden zoom in narrow places). `__vh.cameraPos()` (dev) for tests.
  - Camera: `CameraRig` drag = orbit (yaw) + tilt (`cameraState.pitchDeg`), pinch / wheel = `zoomCamera()` (the +/− buttons were removed in 1.30, user) → `cameraState.userZoom` (persisted in localStorage `visa-hunter-camera`; limits in `CONFIG.camera`). Rooms cap the user zoom at 1.3.
  - Phone action button: `ui/ActionButtons.tsx` `TouchActions` (always-visible round interact button bottom-right; desktop keeps the pill + E).
  - Test mode (`systems/testMode.ts`, `ui/TestTools.tsx`, setting `testMode`): `?test=1` or tap the Settings version 5×; `skipStep` makes a step’s condition really true (generic `satisfy(cond)` + hand-written `SKIPS` for tests/travel) — **add a SKIPS entry when a new step’s condition is a `test` or needs travel**.
  - Step-by-step guide: `data/guides.ts` (per step: targets, hint, blockers; `SCENE_LINKS` door graph) → `systems/guide.ts` (`computeGuide`, `route`, first-time tour) → `components/GuideSystem.tsx` (3D arrow/ring + edge arrow) + `ui/Guide.tsx`.
- All balancing numbers in `data/config.ts`. **Vietnamese only since 1.16** (user removed English/German): UI strings in `src/i18n/vi.json` (typed keys), `Language = 'vi'`, no language picker. Content text is still `Localized {vi,en,de?}` in data files (only `vi` is shown; new content may skip en/de but the type still wants `en`).
- Stores (Zustand): player, time, world, flags, inventory, dialogue, minigame, care, pfand, ui (panel/transition/fastForward/newDay), guide, settings (persisted), toasts.
- **1.25 portraits = photos of the 3D chibi**: `components/chibi/portraitShot.ts` (one offscreen `WebGLRenderer` 224 px, `buildChibiRig(outfit)` exported from ChibiModel (idle arms, cached geometry), hemisphere + sun like the street, PNG data URL cached per outfit JSON, one shot per idle callback; `usePortraitShot`) → `ui/Portrait.tsx` renders `<img data-portrait="3d">` and keeps the SVG drawing as placeholder / no-WebGL fallback (style containers with `[&>*]`, not `[&>svg]`). **3D icons**: `ui/Icon3d.tsx` (`ICON3D` from `src/assets/icons3d/*.webp`, Fluent Emoji 3D MIT, 128 px; `<Icon3d name>` HTML, `<SvgIcon3d>` inside SVG); add one = download `assets/<Name>/3D/<name>_3d.png` from microsoft/fluentui-emoji (raw.githubusercontent works), shrink to 128 px WebP (scratchpad `tools/fluent.mjs`). `Reaction` (juice.tsx) takes an icon name. Circle K `ITEMS` carry `icon`.
- **1.32 "đồ họa đẹp" (fancy look), Việt Nam only for now** (user: show Hà Nội first, then Germany): setting `fancy`
  ("Hiệu ứng ánh sáng", default on) → `fx/fxState.ts` (`useFancy()` / `fancyOn()` = setting && scene country 'vn';
  `fxState.night` 0–1 from `nightAt(hour)`, written by `Lighting`; `fxUniforms.uNight`). `fx/FancyLook.tsx` (in Game)
  mounts `fx/SkyDome.tsx` (outdoors: gradient dome from the `daylight` keys, clouds by `weatherState`, sun/moon,
  stars; drawn first, no depth) and lazy `fx/PostFX.tsx` (`@react-three/postprocessing` EffectComposer with
  `stencilBuffer` (silhouette!), HalfFloat: N8AO (high only), Bloom whose threshold follows `fxState.night` (sunlit
  surfaces exceed 1 by day — no tone mapping), HueSaturation + BrightnessContrast, TiltShift2 (high) / SMAA (low)).
  Night: `Lighting` scales `glowMaterial.color` (bulbs/lanterns → bloom) and dims the hemisphere a little;
  `vertexColorMaterial` lights fragments whose vertex colour is one of `WINDOW_GLASS` (shared/materials.ts — paint
  window panes exactly those colours) per window cell; `VietnamStreet/LampPools.tsx` = additive ground decals under
  the lamps (POLES with `lamp`, `LAMP_XS` on Hàng Đào, avenue lamps — add new lamps there). Trees/plants in all
  VietnamStreet files use `fluffyTreeShapes` / `softPlantShapes` (props.ts; Backdrop uses detail 1); `Shape.grad`
  [bottom, top] = brightness gradient over the shape's local Y. With the composer `__vh.renderInfo()` reports only the
  last pass (calls 1). Before/after shots: scratchpad `shots.mjs <out>` (+ `EXTRA=extra.mjs`: low quality, fancy
  off, home, Germany). Next steps the user may ask for: Germany, characters/clothes.
- **1.33 library models (Quaternius CC0, GLBs from github.com/trebeljahr/quaternius-showcase `public/glb/<pack>`;
  kenney.nl still fails TLS):**
  - (1.33 had library **people** too — removed in 1.36, the user found them ugly: characters are the chibi again.)
  - **Static models**: `tools/glb2props.mjs <folder>` → packs `nature` (trees common/palm/willow/birch/pine/simple,
    bushes, flowers, plants, rocks, lilypad, pots 1–8) and `city` (15 buildings `b<Name>` scaled ×2.8, streetlight,
    traffic lights, AC units, stalls, benches, gazebo…) — `KEEP` = triangle share kept. Runtime
    `scenes/shared/models.ts`: `modelShapes(name, {paint, grad, height|scale})` → Shapes items (merged as usual),
    `modelSize`, `pickBy(list, seed)`. Packs load with the scene (`registry.ts` `withModels([...])`; every scene gets
    `nature`, vietnam + hangKhay also `city`); `modelShapes` returns null if missing → callers fall back.
  - `props.ts`: `libraryTree(variant, seed, detail)` (variants green, blossom (red/purple/pink/yellow by seed), linden,
    palm, willow, pine, birch); `fluffyTreeShapes/treeShapes(variant, …, seed)` and `softPlantShapes/plantShapes(…, seed)`
    use the library first — **pass a seed** at new call sites. Decor houses get AC units (`decorHouse`).
  - **Phố Hàng Khay** (`scenes/HangKhay/layout.ts` + `index.tsx`, mounted INSIDE the vietnam scene since 1.36 — no own
    scene id): every z is local + `OZ` (= `LAKE.south` + 1.2). Promenade, Hàng Khay road (Traffic), Bà Triệu, park,
    school yard. **Functional buildings** = `BUILDINGS` in layout (model, front x/z, facing, colours) +
    `data/cityPlaces.ts` (`CITY_PLACES`: name, sign, blurb, hours, optional `action`) → sign, door spot `city-<id>` →
    `systems/cityPlaces.ts` `city.visit` (note "sắp mở cửa" until `action` is set). Props there are placed through a
    `free(x, z, r)` occupancy check — keep using it so nothing overlaps.
- **1.35 own vehicles** (Showroom Xe Phố Cổ, row D next to the petrol station = hole `SHOWROOM` x −22…−10 in `VietnamStreet/Showroom.tsx`, NPC `chiThuyXe` + dialogue `data/dialogues/vehicles.ts`, door spot `vn-showroom` → action `veh.shop` → panel `vehicles` = `ui/VehicleShop.tsx` (turntable R3F Canvas preview, tabs, buy/sell = tap twice) + `RideButton` (touch: above the run button; desktop pill, F = ride, H = horn)). Data `data/vehicles.ts` (`VEHICLES`: kind bicycle|motorbike|car, price, speed × walkSpeed, turn rad/s, accel, tank litres, range m, bike `style` cub|scooter|vespa|big|bicycle or car `model`); shapes `scenes/shared/ownVehicles.ts` (`vehicleShapes`, `vehicleHalf`, rider anchors = `RIDES`); `components/PlayerVehicle.tsx` `VehicleMesh` / `useCarsReady`. Logic `systems/vehicles.ts`: flags `veh.own.<id>` (day, false = sold), `veh.fuel.<id>` 0–1, `veh.plate.<id>`, `veh.current`; `useRide` store (riding, fuelPct; not saved), `mount/dismount/toggleRide`, `burnFuel`, `place.gas` refuel, tests `veh.owned/veh.riding`; numbers `CONFIG.vehicles` (resale, fuelPrice, rideScenes, hours). `Player.tsx` riding: steer toward the stick at `turn`, speed along `heading`, the RigidBody is ROTATED (`setRotation`) so a `RoundCuboidCollider` turns with the vehicle (facing group = 0 then), auto-dismount outside `rideScenes` / scripted walks / sitting. Snapshot field `veh` (netState, client, server cleanSnap) → `RemotePlayers` draws the vehicle.
- **1.34 gold shop** (Tiệm Vàng Kim Thành, city place `goldShop` = HangKhay BUILDINGS x 43.9, `action: 'gold.open'`):
  `systems/gold.ts` (`goldQuote(day)` = deterministic per day: trend × mean-reverting walk, numbers `CONFIG.gold`;
  `buyGold/sellGold(chi)`, flags `gold.chi` / `gold.paid`, tests `gold.shopOpen` / `gold.has`, actions `gold.open`
  (→ dialogue `chuNang`, `data/dialogues/gold.ts`) and `gold.trade` buy|sell → panel `{type:'gold', mode}` =
  `ui/GoldPanel.tsx` (testids `gold-*`)); since 1.41 chú Năng, the gold cases and the daily price board are in the shop room `shop.goldShop` (ShopRoom/plans.ts `goldShop`; the city-place door runs `shop.enter`).
  1 cây = 10 chỉ. Test: scratchpad `gold.mjs <out> [port]` (session aacfe38d…/4229b6c7…).
- **1.35 own vehicles**: catalogue `data/vehicles.ts` (`VEHICLES`: kind bicycle|motorbike|car, price, speed ×walk,
  turn, accel, tank litres, range metres, bike `style` cub|scooter|vespa|big|bicycle or car `model`), numbers
  `CONFIG.vehicles` (resale, fuelPrice, rideScenes vietnam+hangKhay, hours). Shapes `scenes/shared/ownVehicles.ts`
  (two-wheelers keep the RIDES anchors), mesh `components/PlayerVehicle.tsx` (`VehicleMesh`, `useCarsReady`). Logic
  `systems/vehicles.ts`: flags `veh.own.<id>` (day, false when sold), `veh.fuel.<id>`, `veh.plate.<id>`,
  `veh.current`; `useRide` store (riding, fuelPct; not saved); actions `veh.shop`, `veh.ride`, **`place.gas` = refuel
  (moved out of explore.ts)**; tests `veh.owned` / `veh.riding`. `Player.tsx`: riding swaps the capsule for a
  `RoundCuboidCollider` and turns the RIGID BODY to the heading (`rb.setRotation`; `facing` stays 0), heading ref is
  the truth for yaw; gets off when `!rideAllowed()`, scripted walk or pose. Snapshot field `veh` (server cleanSnap
  whitelists it) → `RemotePlayers` draws the vehicle. Showroom = `VietnamStreet/Showroom.tsx` (`SHOWROOM` hole in
  ROWS_D, spot `vn-showroom`, NPC `chiThuyXe` dialogue `data/dialogues/vehicles.ts`). UI `ui/VehicleShop.tsx`
  (panel `vehicles`, `RideButton` with keys F / H; testids `veh-*`, `ride-btn`).
- **1.36 one map round the lake / chibi back / perf:** `VietnamStreet/layout.ts` `LAKE` {north, south 70, east 30.4
  (water edge of the east path), path 34.6, park 48, tower} — HoGuom.tsx water spans north…south west of `east`;
  `LakeEast.tsx` = east shore path + Vườn hoa Lý Thái Tổ (statue, hedges, colliders); Boundaries' south railing stops at
  `LAKE.east`; `NGOC_SON` +7 m (`BRIDGE_PLUS`). `components/ActiveArea.tsx` mounts Traffic / NPCs only near their side of
  the lake (Hàng Gai traffic z < LAKE.south−25, avenue z < 15, Hàng Khay z > LAKE.south−30). `Lighting`: the sun +
  target follow the player, snapped to whole shadow-map texels along the light's axes (1.38; 2 m steps made shadows jitter). `modelShapes(..., { maxWidth })` caps crowns.
  Chibi `DETAIL` high 1.0 / low 0.5; `chibi/patterns.ts` `outfitPrints` gives plain tops a knit and bottoms a twill
  weave texture (canvas, through the print shader); `cloth.ts` pockets / hem bands / fly / back pockets
  (`pelvisR`). UI: **no `backdrop-blur` / `backdrop-filter` over the game** (cost every frame on phones); Game.tsx
  `frameloop='never'` while a full-screen mini-game (bubbleTea, circleK) is open. Clothes shop
  `ui/ClothesPanel.tsx`: tabs by slot, try-on photos via `usePortraitShot(withItem(outfit, id), 'body' | 'face')`
  (`portraitShot.ts` frames, `wardrobe.withItem`).
- **1.37 UI**: `ui/CompassBar.tsx` (top-centre strip; GuideSystem writes `#compass-strip` translate + `#compass-mark` per frame;
  heading = −cameraState.yaw, bearing = atan2(dx, −dz); `COMPASS_PX` px/deg) replaced the edge arrow.
  `ui/QuestCelebration.tsx` (`celebrate()`; Toasts routes `toast.questDone` / `toast.achievement` there). Toast card
  restyled (`.toast-timer` bar), Toaster offset under the compass. Quest log = journal overlay (`QuestRow`,
  `QuestDetail`, tabs now/done) in ui/QuestLog.tsx. Game.tsx PerformanceMonitor lowers DPR once (no flip-flop → the
  bright flashes). HoGuom.tsx `waterBlocks()` = colliders filling the lake except the bridge lane and the island;
  StreetGround floor 200 m half-size. HangKhay signs sit on `modelFrontAt()` (models.ts) = the real facade.
- **1.39 lag + pickleball:**
  - Perf: `shared/materials.ts` has `vertexColorMaterial` (fading, transparent) and its twin `vertexColorOpaque`;
    `Shapes` meshes with the default material are tracked (`trackFade`) and `updateFadeSwap(cam, target)` (called by the
    CameraRig every frame, also in free mode) gives the transparent one only to meshes whose bounding sphere may touch
    the fade zones. Keep new scenery on `Shapes`' default material to profit. PostFX sets N8AO
    `autoDetectTransparency = false` (it re-rendered the scene twice per frame). `fx/fxState.ts` `useFxAuto.lite` = set
    by Game's PerformanceMonitor decline → PostFX like "low". Phones default to quality low (new settings only).
    Measure GPU work deterministically by counting draw calls (scratchpad `draws.mjs`), not swiftshader frame times.
  - **Pickleball** (Vườn hoa Hàng Khay, `HangKhay/layout.ts` `PICKLE` + `inPickleCourt` keeps props out,
    `HangKhay/PickleCourt.tsx` court + spots `pickleball` / `pickleball-net` → action `pickle.open`; registry spawn
    `pickleball`). Server `server/pickleball.mjs` (rooms in memory: create / ask / answer / invite (by connection id or
    account key) / reply / start / msg relay ≤ 60/s / over; `pb.*` WS messages) ↔ client `net/pickleball.ts`
    (`usePickle` store, `onMatchData`, `setMatchStarter`) ↔ `ui/PickleLobby.tsx` (panel `pickleball` + `PickleInvites`
    pop-ups) and `systems/pickleball.ts` (`playBot`, online start (travels to the court; not from Germany),
    `goToCourt`, flags `pb.played / pb.wins / pb.botWins`). Match = mini-game `{ kind: 'pickleball', mode, level }`, NOT
    full screen: `minigames/pickleball/engine.ts` (pure logic, canonical court coords, the receiver of the ball owns and
    judges it, `PickleBot`), `Pickleball.tsx` (DOM layer: steps the engine in real time, stick + shot buttons, result),
    `PickleMatchView.tsx` (in Game: two ChibiModels with `carry="paddle"` + motion `held: 'paddle', swing`, the ball,
    camera via `cameraState.free` with `fade`; hides the real body (`playerState.hidden`) and the opponent's remote
    (`matchHiddenRemotes`); `localSnapshot.override` lets others see the match figure). App's `OutsideMatch` hides the
    normal HUD meanwhile. Engine check without a browser: scratchpad `pbsim.ts`
    (`node --experimental-transform-types`, bot vs bot with network delay). Browser test: `v139.mjs <out>` (8798 + 5199).
- **1.40 eateries + Grab in the open city** (user: "quán ăn xen kẽ, thư viện đẹp"; "Grab không mở mini game nữa, chạy trực tiếp"):
  - **Eateries**: `VietnamStreet/layout.ts` `EATERIES` (id → front x, front z, w, d, `face` 1 = front faces +Z / −1 = −Z,
    `drawn` = house built elsewhere: the old Phở Gia Truyền of WestBlock) + `data/eateries.ts` (`EATERY_DEFS`: name, short (map),
    sign, owner NPC, shop, hours, Grab `orders`, greetings). `VietnamStreet/Eateries.tsx` builds each tube house in LOCAL space
    (front line z = 0, room toward −z, pavement +z; `toWorld`/`yawOf`) — open ground floor (ROOM 3.6 m), awning, sign, fairy
    lights; per-kind `fill()`; all in ONE Shapes mesh + one glow mesh; the owners work inside the shop rooms since 1.41. NorthQuarter `cut(rows, front)`
    punches the holes in ROWS_B/C2/D; `VACATED` lost −39.7 (bún chả). Owners share dialogue `quanAn` (`data/dialogues/eateries.ts`)
    → `systems/eateries.ts` (`eateryOfOwner` remembers the last owner because a closing choice runs its effect after the
    dialogue closed; action `food.menu` = shop panel, `food.restaurant` = Hàng Khay city place `restaurant` → chú Thành; test
    `food.open`). New items/icons in items.ts + ItemIcon.tsx, shops in shops.ts. Map: orange plots + labels with `MapLabel.minZoom` 2.6.
  - **Model pack `food`** = KayKit Restaurant Bits (CC0, github KayKit-Game-Assets/KayKit-Restaurant-Bits-1.0, `.gltf` + one
    gradient atlas): `tools/kaykit2props.mjs <folder>` (own PNG reader; triangles grouped by atlas swatch `s<col>_<row>` with the
    average colour; groups > 500 tris simplified). Models keep KayKit size (a table is 1 m) — size them with `modelShapes(name,
    { height })`; repaint plastic with `paint: () => colour`. `glb.mjs` has `readGltf`. Vietnam scene loads nature+city+food.
  - **Grab** `systems/grab.ts`: `useGrab` (online, offers, order {kind ride|food|parcel, stage pickup|drop, hold}, shift totals,
    last, hint), `grabClock.t` (seconds, paused while a panel/dialogue/mini-game is open), `grabTick(dt)` from
    `components/GrabWorld.tsx` (in Game; also draws the waiting customer). Stops = `systems/grabStops.ts` `GRAB_STOPS` (51, from
    the layouts; `food` = eatery, `post` = Bưu điện) + `roadDist` (×1.3, round the lake via the east path). Numbers
    `CONFIG.vnJobs.grab` (rates per kind, weights, offerGap/Ttl, radius, holdSec, stopSpeed, etaSpeed, giveUp, postHours).
    Pick-up needs riding + stopped within radius for holdSec; a passenger blocks getting off via `vehicles.ts rideHooks`
    (`blockGetOff`, `onGetOff` = forced dismount fails the fare). Guide: `guide.ts withGrab()` overrides the pointer
    (stepId/hint "Grab: …"; GuideSystem tints it green and shows it even with guide arrows off). HUD: `ui/GrabCard.tsx` replaces the
    QuestTracker while online (G = accept). Player draws `Cargo` (passenger `who:<i>` on the pillion / food or parcel box).
    Vehicle **`boWave`** (`borrowed: true`, not in `SHOP_VEHICLES`, not sellable) is synced from flags: owned while `job.grab` and
    `houseLevel() < 3`. `job.grabRegister` (Bố's dialogue, free) and `job.grab` (toggle app) live in grab.ts now, not jobs.ts;
    `jobUnlocked('grab')` = any vehicle. Flags `grab.done`, `grab.<kind>`, `grab.starSum/starCount`. Dev: `__vh.grab`,
    `__vh.grabClock`, `__vh.ride`. Test: scratchpad `v140.mjs <out>` (vite 5199; session 9d42c795…).
- **1.41 shop rooms** (user: "mỗi cửa tiệm có không gian bên trong… mở ra cảnh như căn nhà, người chơi thấy nhau"): 19 shops are
  scenes `shop.<id>` — ids in `data/shopRoomIds.ts` (no imports; `SceneId` includes `ShopSceneId`; `shopOfScene`), defs in
  `data/shopRooms.ts` (`SHOP_ROOMS`: name/subtitle (plaque), street `door` {x, z, yaw (0 = faces +z), halfW along the facade,
  halfD}, optional existing `spot` (Hàng Khay city places goldShop/restaurant: their `action` is now `shop.enter`), `hours`,
  room `w`×`d`, `enter` label kind; `shopExit(r)` = front-right mat; street spawns `shop-<id>` merged into the vietnam spawns).
  `registry.ts` generates the scenes (indoor, plaque, cameraZoom 0.9 (0.98 when w ≥ 11), spawn 1.6 m in from the mat, ONE chunk `scenes/ShopRoom` + packs nature/food/interior).
  `systems/shopRooms.ts`: actions `shop.enter <id>` (hours; dismount unless a Grab passenger blocks) / `shop.leave`, test
  `shop.inside`. Street doors: `VietnamStreet/ShopDoors.tsx` (ActionSpot `shopdoor-<id>`). Room = `scenes/ShopRoom/index.tsx`
  (picks `planFor(id)`; Room + one glow mesh + signs (static or `(day) => SignOptions`) + clocks / calendars / wall fans /
  `CeilingFan` (shared/Decor) + people + spots + exit spot `shop-exit`), `plans.ts` (one builder per shop; owners keep their
  street NPC ids and dialogues; side-wall items must sit in the full-height part of the wall: z < 0.05·d), `kit.ts` (Build
  {s, glow, block}: counter, glassCase, shelfUnit + goods kinds, fridge, altar, tube, pendant, lantern, fairyLights,
  plasticSet, diningSet, rug, plant, wainscot, backDoor, exitMat), `people.ts` (`guest(room, i)` / `helper` = NPCs without
  dialogue). `Room` got `floorKind` check | planks | small | bong (gạch bông). Model pack **interior** (Quaternius House
  Interior, names `i<File>`, scaled ×0.5): `node tools/glb2props.mjs <folder> interior` (pack names after the folder = build
  only those). Server: `SHOP_SCENE` regex → public rooms. Guide: `SCENE_LINKS` generated per shop; PHOTO / NOTARY / BANK / APS /
  anhKhai targets are in the shop scenes; Linh's dialogue checks `{ scene: 'shop.hoangKim' }`. Removed from the street:
  owners / clerks + pavement counters, `HangKhay/GoldCounter.tsx`. Not done yet: Germany shops, the Hàng Khay "opening soon"
  places, the café (already walk-in in the street); stalls (trà đá, chè, barber, clothes stall, nước mía) stay outside on
  purpose. Test: scratchpad `v141.mjs <out>` (session aacfe38d…/3d44a2f4…).
- **1.42 trees / home / yard / doors / icons / looks:**
  - **Trees vs houses**: `scenes/shared/treeFit.ts` — `<TreeClearance />` (mounted in VietnamStreet and GermanyStreet,
    inside Physics) reads the colliders with the camera-blocker group (top ≥ 2.4 m, + 0.75 m balcony margin) at frames
    2/20/60/120 after mounting and publishes their footprints; `fitTree(tree, at, rotY, scale)` replaces `place()` for
    street trees (shrinks the tree, then narrows it, min 0.4 of the crown); components add `useBlockerVersion()` to their
    memo deps. **New tree call sites next to buildings: use fitTree.** Dev: `window.__treeFit` (boxes, roomAround).
  - **No entrance badges** (built and removed again in 1.42, user) — do not add door markers.
  - **Home** (`scenes/Home/index.tsx`): `homeExtras` (static: wainscot, back door, photos, giấy khen, shelf, kitchen) +
    `comfortShapes(level)` (rug, fruit, fridge, fans, plants, books — removed / wilted by debt level) + `homeGlow`
    (pendant lamp) + `CeilingFan` below level 2; uses ShopRoom/kit helpers; floor `bong`; loads pack `interior`.
    `HOME_ROOM`: desk x 2.9, `backDoor` {0.95, −2.75}; spawn `backDoor`. Spot `home-backdoor` → `home.toYard`.
  - **Library animals** (`game/components/animals/Animal.tsx`): `<Animal kind="hen|chick|cat|dog" variant action speed size groupRef />`
    loads `src/assets/models/animals/*.glb` with GLTFLoader (cached), clones with SkeletonUtils, AnimationMixer per instance,
    cross-fades clips (short names: hen/chick idle peck run · cat idle idle2 walk eat sit sleep · dog idle idle2 walk eat).
    Quaternius atlas models are baked to vertex colours at load; variants (white, brown, black, rooster) repaint the colour
    with the largest surface. Materials → MeshLambert. `loadAnimals([...])` preloads (homeYard registry entry). GLBs are
    prepared by scratchpad `gt/animals.mjs` (gltf-transform: keep/rename clips, drop LOD0 + ORM, resample, 512 px texture).
    Used: yard hens (HomeYard/Chickens.tsx, one `Bird` component each, re-renders only when the clip changes), the cat on
    the coop roof and in the east alley (EastBlock), the dog by the back door.
  - **Cobwebs**: `scenes/shared/Cobwebs.tsx` (canvas web texture, quads across ceiling corners, one mesh per room);
    Home `homeWebs(level)`. Never build webs out of boxes/tori again.
  - Model pack **farm** (Quaternius Crops, names `f<Name>`, `tools/glb2props.mjs <folder> farm`) for the yard; the
    interior pack also has iBedKing/iBedSingle, kitchen units, iBathroomWashingMachine, doors. Home furniture uses them
    (ShopRoom/kit `M()`, fallback shapes when a pack is missing).
  - **Back yard** scene `homeYard` (outdoor, private): `scenes/HomeYard/` (`layout.ts` YARD, `index.tsx` shapes +
    spots `yard-door` / `yard-coop` / `yard-beds`, `Chickens.tsx` animated birds, one mesh each, `yardFx.fedAt`),
    logic `systems/homeYard.ts` (actions `home.toYard`, `yard.toHouse`, `yard.feed` / `eggs` / `water` / `harvest`;
    flags `yard.fedDay`, `yard.eggDay`, `yard.waterDay`, `yard.waterCount`, `yard.visited`; tests `yard.*`;
    `yardHens(level)`). Items `trungGa`, `rauMuong` (icons `trung`, `rau`). Guide links home ↔ homeYard.
  - **Icons**: `ActionIcon` = Fluent 3D picture per name (`THREE_D` map; `flat` = old SVG); HUD rail + clock use
    `Icon3d`; `ui/icons.tsx` line icons = Phosphor (`@phosphor-icons/react/dist/csr/<Name>` deep imports — keep them deep,
    the barrel import pulls in every icon in dev). New ActionIconNames: chicken, garden, water, enter. Compass restyled
    (`ui/CompassBar.tsx`, keep ids `compass-bar` / `compass-strip` / `compass-mark` and the mark's last child).
  - **Looks**: HairStyle + highPony, sideSwept, pixie, wavy, halfUp, mohawk, afro, shoulder (SHELLS + extras in hair.ts;
    Portrait maps them to the closest SVG style via `portraitHair`); Outfit `eyeShape` (round, sparkle, sleepy, cat, dot,
    smile) + `faceMark` (freckles, mole, bandaid, rosy, star) painted in face.ts (cache key includes them); Accessory +
    mask, earrings, hairClip, bucketHat, strawHat (both count as hats), headband, flowerPin; TopStyle + polo, cardigan
    (`patternColor` = the tee under it), sweater (`patternColor` = chest band); BottomStyle + overalls, longSkirt. Clothing
    slot `face` (wardrobe SLOT_FIELDS, ClothesPanel tab "Mắt & mặt", bag slot). Server cleanSnap whitelists eyeShape/faceMark.
  - Test: scratchpad `v142.mjs <out>` (vite 5199; session 877bf06e…). Note: in tests read app modules through window
    hooks (`__treeFit`), a dynamic `import('/src/…')` may get another module instance after HMR.
- **1.42 updates / multiplayer smoothness:**
  - `src/updates.ts`: `startUpdates()` (main.tsx; registers the SW, checks every 20 min + on foreground, listens to
    `vite:preloadError` / unhandled chunk errors), `useUpdate.ready` → `ui/UpdatePill.tsx`, `applyUpdate()` (runs
    `onBeforeReload` hooks = saveGame + cloud push from boot.tsx, reload, 60 s loop guard), `noteServerVersion(v)` (from
    'welcome'), **`chunk(import(...))` — wrap every dynamic import** (main boot, registry `withModels`, PostFX) so a
    chunk deleted by a deploy reloads into the new version. `setInGame(true)` in boot.
  - Server: `GAME_VERSION` from `dist/version.json` (written by the vite SW plugin) in 'welcome' (`v`); missing
    `/assets/*` → 404 (never index.html); snapshots may omit `outfit` (= keep the last); SIGTERM closes sockets with 1012.
  - SW (pwa/sw-template.js): keeps the current + the previous version cache; never caches HTML as a script; accepts the
    'skipWaiting' message.
  - Client net (src/net/client.ts): outfit only when changed / every 10 s / after welcome; hidden tab = heartbeat only;
    reconnect with ±40 % jitter, immediately on 'online' / foreground; emits `{t:'net.closed', code}` to listeners
    (pickleball ends the match). Remotes keep `buf` samples → RemotePlayers `sampleAt()` (INTERP_DELAY 130 ms,
    MAX_EXTRAPOLATE 250 ms, no extrapolation past a standing sample).
  - **Protocol changes must stay backward compatible for one release** (old tabs keep running until they reload).
  - Fountains: `scenes/shared/FountainWater.tsx` (instanced drops + ripple shader, specs per fountain in NorthQuarter /
    HangKhay / GermanyStreet). Benches: `benchShapes()` returns the library bench when pack city is loaded.
  - Icons: ItemIcon / PaperIcon map to Fluent 3D (`THREE_D` maps, SVG fallback); wallets euro-banknote / gem-stone.
  - Tests: scratchpad `v142e.mjs` (starts its own servers 8798 / 8799; needs vite 5199 with VH_SERVER; `deploy/` holds
    builds A and B + a server copy), `dbg4.mjs` (a failed chunk import reloads).
- **1.43 the first flight** (only the first trip; the Tết trip stays a fade): `data/flight.ts` (pure: `flightPlan(seed)`
  → seat, leg 2 (flight, gate), the 9-row departures board with a decoy Frankfurt flight and a swapped number;
  `rowStatus(row, now)`, `gateFlight`, `LEG1`, fictional airlines SH / RF) ↔ `systems/flight.ts` (`currentFlightPlan()`
  for UI — never writes; `ensureFlightPlan()` in actions sets flag `fly.seed`; actions `flight.depart` (moved out of
  visa.ts; Nội Bài gate 7 → scene `plane`, clock → 23:15, opens the pass), `plane.sit <seat>`, `flight.exitTrap`,
  `flight.passport` (QA set `einreise`), `flight.board`, `flight.gate <id>` → Germany ~12:00 `de.arrived`; actions
  check their scene; flags fly.boarded / seated / passport / boardRead / wrongSeat / wrongGate / exitTried / done).
  Scenes `scenes/Plane` (layout.ts: `CABIN`, `BRIDGE`, `rowZ`, `seatX`, `seatAt`, `seatZone`; nose = +Z, passengers
  face the camera; backrests are the only seat colliders so a row can be stepped into; `SeatPicker` = ONE
  interactable following the seat you stand at) and `scenes/Transit` (layout.ts `T`, `GATE_SPOTS`; exit trap, EU / Alle
  Pässe lanes — the lane collider disappears with `fly.passport`, board + gate screens repainted per 5 game minutes).
  Both are `journey: true` in the registry (TimeSystem does not pass you out there), private on the server.
  **`scenes/shared/LabelSheet.tsx`** = many flat signs in ONE mesh/texture (`Label {w,h,at,rotY,draw}`, `signDraw`,
  `version` repaints in place) — use it instead of many `SignBoard`s. UI `ui/BoardingPass.tsx` (panels `boardingPass`,
  `flightBoard`; rail ticket button while `fly.boarded && !de.arrived`). Quest steps dep.airport → dep.seat →
  dep.passport → dep.gate; guide vars {seat} {flight2} {gate2} (gate only after the board was read). Dev:
  `window.__flight()`. Test: scratchpad `v143.mjs <out>` (vite 5199; session 616f7f12…) + `v143b.mjs <out>` (undo,
  backward milestones in test mode + sandbox, solid queue belts (`QUEUE` in Transit/index.tsx), city-only map, seat
  hint / bag pass). The seat is never told by the guide or chị Ngân (user: "tự tìm chỗ"); the bag's boarding pass
  shows it (`PassLine` in BagPanel).
- **1.43 "Chơi thử" (sandbox)**: `src/sandbox.ts` (title-safe; sessionStorage `visa-hunter-sandbox`) — title menu entry → `main.tsx` starts the game without a cloud pull; `save.ts` uses
  `visa-hunter-sandbox-save`; `pushCloudSave`/`pullCloudSave` do nothing; boot skips net/social/pickleball and calls
  `startSandbox(hadSave)` (testMode.ts: endless money in both wallets, the real save's look via `seedSandboxLook`,
  for a new sandbox game). Test mode = setting OR sandbox: use **`useTestMode()` / `testModeOn()`**,
  never `useSettings(s => s.testMode)` alone. Milestones `MILESTONES` + `goToMilestone(id)` in testMode.ts (forward =
  skip until that step is the objective, then travel when the fade is over; backward = `newGameState()` (save.ts, same
  look) applied IN PLACE, then skip forward — also in the real game's test mode). **Undo (1.43, user)**: `remember()`
  before every `skipWithUndo` / `jumpToChapter` / `goToMilestone` pushes `collectState()` to sessionStorage
  (`visa-hunter-test-undo`, sandbox `SANDBOX_UNDO_KEY`, last 12; `useTestUndo` labels); `undoTest()` closes everything
  (`closeAll`), travels to the saved scene and applies the state in `onArrive` (applying first would pass you out on
  another street at night), all clock changes inside `withDayMuted` (watchers.ts: no closeDay / rent / morning event).
  UI: ↶ `UndoStepButton` beside ⏭ on the tracker, "Quay lại" + scene travel in the test tools. Rail test-tube button → panel `testTools` (`TestPanel`), also
  in Settings; DeleteCharacter is hidden in the sandbox. Skips that travel: only the last step of a sequence may travel.
- **1.53 backlog (docs/NEXT.md has the list):**
  - **Diamonds**: `systems/gems.ts` (daily login streak `gem.login`, main quests / achievements / gold Pfand / online pickleball wins / secrets /
    festivals pay `earnGems`; spend: gem clothes in clothes.ts, `GEM_PAINTS` in vehiclesMore.ts, home decor `data/homeDecor.ts` → Home
    `decorShapes`, fast domestic flight pass `flyFast` in city.ts) ↔ `ui/GemShop.tsx` (panel `gems`, HUD `gem-shop-btn`, testids `gem-*`).
  - **German side jobs**: Grab code has a German mode = **Lieferfix** (bike only, borrowed `lieferRad`; `job.lieferRegister` / `job.liefer`;
    stops `systems/deliveryStops.ts`); **Minijob** `systems/deJobs.ts` (`de.minijob baeckerei|spaeti`) → `minigames/Minijob.tsx` (testids `mj-*`).
  - **German shop rooms**: `shopRoomIds` de* (deBaeckerei, deMarkt, deDoener, deApotheke, deSpaeti), `ShopRoomDef.country 'de'` + street `spot`;
    exits lead to `deStreet()`. Hàng Khay "sắp mở cửa" places run `hk.do <place>` (`systems/hangKhay.ts` ACTIVITIES).
  - **Post / German paperwork**: `systems/dePost.ts` (`POST` letters with arrival rules, flags `post.<id>` / `.done` / `.late` / `.read`, fines,
    `post.open` / `post.read`) ↔ `ui/PostPanel.tsx` (panel `post`, WG spot `wg-post`). Content in `data/paperwork.ts` (letters gezWg,
    kuendigung, ausbBewerbung; clause docs amtBrief, gezBescheid, mietvertrag (+ `de` line, German big / gloss small); `DE_FORMS.steuer`)
    → mini-game kinds `clauses`, `letter`, `deForm` (`DeFormGame` in Paperwork.tsx). `de.rentFlat` reads the Mietvertrag first
    (flag `flat.contract` fair | trap; trap = deposit × 1.6).
  - **Ausbildungen** Koch / Elektro / Fachinformatiker: `data/trades.ts`, `minigames/Trades.tsx` (kind `trade`, testids `tr-*`),
    `systems/trades.ts` (`ausb.go <trade>`: Bewerbung → shifts → exam; flags `trade.<id>`, `.count`, `.day`, `.done`, `trade.geselle`),
    `CONFIG.trades`, side quest `ausbildungPlus`, cards in the job board.
  - **Festivals + snow**: `data/festivals.ts` (`festivalOn(date, country)`, Tết / Trung thu tables to 2032, Oktoberfest only in München, Advent;
    `FEST_BOOTHS` per scene) → `systems/festivals.ts` (`fest.shop`, `fest.do` once a day, 8 diamonds once a year) +
    `components/FestivalDecor.tsx` (in Game). Weather kind `snow` (German Dec–Feb; `weatherState.snow`, Weather.tsx `Snow`).
  - **Own-flat furniture**: `data/furniture.ts` (FURNITURE, FLAT bounds / fixed / keepFree) + `systems/flatDecor.ts` (flag `flat.items` JSON,
    `fits`, `findSpot`) ↔ `ui/FlatDecorPanel.tsx` (panel `flatDecor`, SVG drag & drop, testids `flat-*`); WgRoom `FlatFurniture`.
  - **Metro TP.HCM + VN buses**: route `sgM1` (kind 'M', `routeWords(r)` = Vietnamese words for M, German otherwise) in scene **`metro`**
    (country vn, same UBahn component — a separate scene so the wallet stays in đồng); `stationScene(id)`; `UPlace.drawn` = entrance built by
    the city itself (Bến Thành canopy). Bus lines dnR16 / sg03; `isVnBus`, `BUS_RANGE` (Đà Nẵng buses come out of the underpass).
  - Test: scratchpad `v153.mjs <out> [scan,flow]` (vite 5199; session 496333738302): scan = overlaps + flood-fill reachability of every secret,
    booth, station, stop; flow = every feature above through actions / DOM.
- **1.52 transit in Berlin + Hamburg**: `data/transit.ts` = ROUTES (`U_ROUTES`: kind U|S, hall tunnel|glass, stations in Gleis-1 order, ends, beyond,
  colours, train paint) + STATIONS (one platform hall, `U_STATIONS`; the four München ids are in old saves) + PLACES (`U_PLACES`: the street entrance, may
  serve several routes → `ubahn.change <station>` at the east foot of the stairs). `ubahn.enter <place>`, spawn `u-<place>`, flag `ubahn.at` = station.
  Scene `ubahn` follows the route; `UBahnEntrances scene=…`, `BusStops scene=…` (BusScene = vietnam | germany | berlin | hamburg), `TRANSIT_BRAND` (MVV /
  BVG / HVV), `nearBusStop()` keeps street trees / lamps off the shelters. Passes are valid in all three cities.
- **1.52 vehicles**: `data/vehiclesMore.ts` (103; `market` vn|de = where sold and ridden, price in that money) merged into `VEHICLES` (VehicleId = string). Pack
  **rides** (names vh…, `polypizza2props.mjs <folder> rides`) + `shared/rideModels.ts` `RIDE_MODELS` (which materials are the paintwork, scale, where the
  driver sits → added to `RIDES` under the model's name; open cars show the driver, `showsDriver`). Paint: flag `veh.color.<id>` = index into `PAINTS` + 1,
  `VehicleMesh color`; snapshot `veh` = `vehicleKey` "id" | "id#3" (`parseVehicleKey`). `marketHere()`, `ownedHere()`, `veh.current` / `veh.currentDe`. German
  shop = spot `de-auto` (lot `autohaus`, München ROW_N1) with `veh.shop` + `place.gas`. Photos in the list: `ui/vehicleShot.ts`. Traffic mixes in vh… cars 6 s
  after the street mounted (`useLateRides`). Check every model + rider: scratchpad `v152look.mjs <out> rides`.
- **1.52 clothes**: cuts in `chibi/clothMore.ts` (Kit = tools of cloth.ts; `MORE_CUTS`, `forcedBottom`, moreSleeve / Leg / Top / Bottom / Neck / Bag / Shoe), hats in
  `chibi/hatsMore.ts` (`MORE_HATS` = cover the hair), Outfit `bagType`. Items: `data/clothesMore.ts` — one line per garment with its colours → one item per
  colour (`id`, `id-2`…, `group`), `theme` daily|sport|trad|party (filter chips). Photos only for cards on screen; frames 'back' (bags) and 'hat'; a photo waits
  for its print (`printsReady`). New Outfit fields go into `OUTFIT_KEYS` in server/snap.mjs. Sheet of every item: `v152look.mjs <out> clothes [regex]`.
- **1.52 server load**: cap / feat `snap2`: client → `{t:'s'}`, server → `{t:'p'}` (near players at once, far ones 1×/s, 64 m cells) and `{t:'o'}` (outfit) —
  `server/snap.mjs`; older clients still get 'snaps' / 'snap'. Client send rate `sendGap()` (10 / 2 / 1 Hz), full 'snap' only for a new scene or clothes;
  `sendNet` of pfand.take flushes the position first. `server/cache.mjs` = read cache (tokens, users, social, save date); saves are gzipped blobs (`gz`, old
  `data` still read), `GET /api/save?after=`; upload every 2 min. `server/files.mjs` indexes dist once when NODE_ENV=production. /api/health has `sent` and
  `cache`. `tools/loadtest.mjs --old | --spread 70`. Measured 50 bots: 979 → 164 KB/s.
- **1.51 Berlin + Hamburg** (scenes `berlin`, `hamburg`; public): data `data/deCities.ts` (`DE_CITIES`, `DE_ROUTES`, `MUC` = "München" in NFD),
  logic `systems/deCity.ts`: flags `de.city` (asked by `askGermanCity()` after `visa.choosePath`, panel `deCity`; again at the gate in
  `flight.depart`; missing = munich) / `de.now`; `deCity()`, `deNow()`, `deStreet()` (exits of shared rooms — **never `travelTo('germany')`**),
  `deHomeScene()`, `deAway()`, `stationSpot()`. Scene 'germany' in story data / guide = the street of any German city; `muc-*` spots and the WG
  while away → guide to the station. `deText()` renames München names (called from `cityText`); text that really means München is written in NFD
  (u + U+0308): quest muenchen, guide muc.*, achievement. Trips: `tripTo` + panel `ice` + film kind 'train'. Hotel `de.hotel`.
  `flightPlan(seed, dest)`. Scenes: `cities/berlinLayout|Sights|Berlin`, `hamburg…`; kit `deRow` (Kenney German houses, `Lot.mod`), `deHouse`,
  `lantern`; CityParts `DeCore` (all doors + story NPCs, same ids as Lindenstraße), `Viaduct` (U1 / U3), `GlidingShip`. Pfand there = local only
  (`BE_PFAND` / `HH_PFAND`). Pack **bund** (names g…, `tools/polypizza2props.mjs <folder> bund`). Test: scratchpad `v151.mjs` (session dee566de…).
- **1.50 Đà Nẵng + TP.HCM** (scenes `danang`, `saigon`, outdoor, public on the server):
  - Cities: `data/cities.ts` (`CITIES`, `ROUTES`, `HN` = "Hà Nội" with a HARD space), `systems/city.ts`: flags `city.home` (hometown,
    picked in CharacterCreate step 2; missing = hanoi) / `city.now`; `currentCity()`, `homeCity()`, `streetScene()` (where shared
    rooms lead back to — **never `travelTo('vietnam')` from a shared room**), `homeScene()`. In story data `{ scene: 'vietnam' }` and
    guide targets with scene vietnam mean the street of ANY Vietnamese city (conditions.ts, guide.ts). `cityText()` (text filter in
    i18n/localized) renames Hà Nội places in every Localized / UI text while you are elsewhere; hard-space names are never renamed —
    use them for text that really means Hà Nội. Home lies in another city → guide points to anhTu / spot `airport-domestic`.
  - Domestic flight: xe ôm `xeOm.domestic` / spot `airport-shuttle` → airport (family only there when leaving) → `city.counter` →
    panel `domestic` (ui/DomesticPanel) → `flyTo` + film `ui/FlightFilm` (store cutsceneStore). Hotel `city.hotel`.
  - Scenes `scenes/cities/`: `rows.ts` (pure: Row / Lot → doors), `danangLayout.ts` / `saigonLayout.ts` (pure numbers; registry spawns,
    cityMaps.ts, Grab stops read them), `kit.ts` (District builder: put = library model + optional collider, houseRow, bigHouse,
    sign, lamp, tree, palm, road…), `danangSights.ts` / `saigonSights.ts` (one function per district), `CityParts.tsx` (CityBody,
    CityGround, Water, Surf, Gulls, Crowds, CityCore = doors + xe ôm + tea kiosk + sights). Bà Nà = far north of danang (z −230…−180,
    cable car `city.cableUp/Down`). Đà Nẵng avenue traffic ends in an underpass (`Lane.range`); `Lane.axis: 'z'` = roads along z.
    Sand / lawns use `solidMaterial` (the paving grain looks cracked there).
  - Sights `data/citySights.ts` + `systems/citySights.ts` (`sight.<city>.<id>`, quests baMien / daNang / saiGon; dragon fire 21:00).
    Eateries `data/cityEateries.ts` (shop rooms without a Hà Nội door: `ShopRoomDef.door` is optional now; room builder
    `cityEatery` in plans.ts). Grab `grabStopsOf(city)`. Pickleball only in Hà Nội. No buses / metro rides there yet.
  - Model pack **sights** (names s…, poly.pizza CC BY 3.0 + CC0): `SHARP_DIR=<dir with sharp> node tools/polypizza2props.mjs <folder>`;
    every author is in data/credits.ts. New-game pictures `src/assets/cities/<id>.webp` (screenshots). Test: scratchpad `v150.mjs <out>
    views|scan|flow` (session dee566de…; scan = overlaps + flood-fill reachability of spawns / sights / Grab stops).
- **1.49 vehicle sounds + tickets**: recorded horns in `src/assets/audio/sfx` (`sfx-honk` car, `sfx-hornmoto` scooter,
  `sfx-hornbus` air horn, `sfx-bikebell`, `sfx-trambell`, `sfx-enginerev`; Wikimedia Commons, credited; names must be
  lowercase letters — the loader regex is `sfx-([a-z]+)`). `audio.ts` `hornFor(kind)` picks the horn, `streetHorn(kind)` =
  traffic / bus / tram honking at the player (one per 1.8 s); own car revs when you start it or floor it from standing
  (Player.tsx). Cut with ffmpeg-static: scratchpad `audio/tools/make.mjs`. Showroom preview frames the bounding sphere
  (`vehicleSize` in ownVehicles.ts) and `FrameCamera` re-aims on every pick. Bus model aligned by min-width search
  (glb2props `alignZ`). MVV ticket machines (`shared/ticketMachine.ts`) on the U-Bahn platform and at the München bus stops →
  panel `tickets` (TicketPanel in ui/TransitPanel.tsx), actions `ticket.machine` / `ticket.buy day|week|month`
  (`CONFIG.transit.passes`), flags `pass.until` (last valid game day) / `pass.kind`, test `transit.hasPass`: rides in München
  are free while valid. Test: scratchpad `v149.mjs <out>` + `overlap.mjs <out>`.
- **1.48 transit + vehicles** (user: "nâng cấp hình ảnh trên map, thêm mẫu xe, U-Bahn 2 bên Gleis, bến xe buýt VN + Đức"):
  - Packs `vehicles` (Kenney Car Kit, kv…), `rail` (Kenney Train Kit, kl…), `bus` (poly.pizza **CC BY 3.0**: pBus Nick Ladd,
    pShelter Zsky — own pack, credited). Kenney `cells` = one colour per palette cell, `simplify` = meshopt on big groups;
    glb2props entry `[file, scale, { alignZ, flip, rotY }]`. **modelShapes `paint` as a Record keys by MATERIAL name** (Kenney
    mats are `c<hex>`) — to repaint by colour pass a function `(mat, color) => …`.
  - `shared/libraryCars.ts`: `libraryCarShapes(name, color|null, extra)` (fixed width 1.66 m, `bodyPaint` repaints saturated
    parts), `libraryCarSize`, `isLibraryCar`. `Traffic` prop `cars` = `CARS_VN` (default) / `CARS_DE`; vehicles register in
    `systems/laneTraffic.ts` (`setOccupant` / `gapAhead`) and queue. Showroom cars may use kv models (ownVehicles.ts).
  - Transit data `data/transit.ts` (BUS_STOPS, BUS_LINES, U_STATIONS, U_LINE north→south, U_GLEIS 1 = south / 2 = north,
    spawns `bus-<stop>` / `u-<station>` generated in registry.ts). Logic `systems/transit.ts`: `trainAt(g)` (pure clock,
    `transitClock.offset`; period / arrive / dwell / leave in `CONFIG.transit`), `busRuntime` (written per frame by
    `shared/BusStops.tsx`), `busArrivals` (force a bus to stand), actions `bus.board|go`, `ubahn.enter|exit|board|go`, flag
    `ubahn.at`, stats `stats.busRides` / `stats.ubahnRides`. Panels `bus` / `ubahn` = `ui/TransitPanel.tsx`.
  - Scene `ubahn` (`scenes/UBahn`, layout `U`, private on the server): one hall for every station (wall colour + names follow
    `ubahn.at`), trains = `Train` reading `trainAt` per frame, DFI = `Displays` (LabelSheet repainted only when the words
    change). Street: `GermanyStreet/UBahnEntrances.tsx`, `GermanyStreet/Tram.tsx` (Tram 19, Maximilianstraße).
  - München has its own floor collider (MunichGround) — Game's safety floor is only ±120 m.
  - Dev `__vh.transit` { busRuntime, busArrivals, transitClock, trainAt }. Test: scratchpad `v148.mjs <out>` (vite 5199; session 4297b45f…).
- **1.47 UI kit** (user: "nâng cấp toàn bộ UI với thư viện mở mới; chưa động vào character"): `src/ui/kit/` — `Tabs`
  (Radix Tabs, `items {id,label,testId,badge}`, sliding `tab-thumb`, `scroll`, `size`; keeps an onClick so a plain
  `element.click()` works — Radix selects on mouse-down; arrow focus moves one tick later), `Segmented` (same thumb, radio
  buttons, `tone`), `Toggle` (Radix Switch, `ui-switch`), `Hint` (Radix Tooltip, mouse only; `HintProvider` wraps App),
  `Amount` / `Money` (NumberFlow + an sr-only plain copy so textContent / tests still read the number). **Use these for
  new tabs / on-off rows / tooltips / money — don't hand-build another tab bar.** `Sheet` takes `icon` (Icon3d name in
  the ribbon), springs in (`sheet-in`), slides out when closed from inside (onClose runs after ~0.16 s), swipe-down
  grab zone round the ribbon on touch (`data-testid="sheet-handle"`). CSS utilities (index.css, end): `btn-paper`,
  `ui-scroll` (themed thin scrollbar — added to every `overflow-y-auto` in src/ui), `ui-fade-y`, `ui-group` (settings
  card), `tab-track`/`tab-thumb`, `ui-switch`, `.ui-tip`, `.choice-key` (dialogue 1–4, fine pointers only), focus-visible
  gold ring, prefers-reduced-motion. Settings = `Group` cards (sound / guide / display / data); the dead time-speed row is
  gone. Test: scratchpad `v147ui.mjs <out>` (vite 5199; session 4297b45f…).
- **1.29 quest UI**: `ui/QuestLog.tsx` — `QuestTracker` (HUD card: `Ring` progress + Icon3d, step slides with Motion) and `QuestLog` (chapter banner, `QuestCard` accordion, `StepTimeline`, `Fold` for finished quests / older chapters). Motion is used as `LazyMotion features={domAnimation}` + `m.*` (no `layout` prop — that needs domMax).
- **1.26 notifications**: `ui/Toasts.tsx` shows the toast store through **Sonner** (`<Toaster position="top-center" visibleToasts={3}>`, `toast.custom` → `GameToast` card with an `Icon3d` by key/tone via `look()`); the store API (`pushToast`, `say`) is unchanged. While `useMinigame.active`, new toasts are queued and shown after the game. Don't render toasts elsewhere.
- **1.24 recorded SFX**: `src/assets/audio/sfx/sfx-<name>.ogg` (Kenney CC0) are loaded by `audio.ts` (`SAMPLE_URLS` glob, decoded once after the AudioContext starts, `SAMPLE_GAIN`, ±4 % pitch); a name without a file keeps its synth. Add `sfx-<name>.ogg` to replace a synth sound. They are precached (vite.config filter skips only non-`sfx-` audio). Mini-game juice: `minigames/juice.tsx` (`burst(el, 'small'|'coins'|'big')` via canvas-confetti, `<Reaction>`); CSS animations `animate-plop / walk-in / bob` in index.css. Kenney downloads: `fetch('https://kenney.nl/download-link/' + data-download-id)` → signed zip URL.
- SFX (`systems/audio.ts` `playSfx`): click right wrong coin pickup success fail honk door stamp sip bell + (1.21) beep (scanner) ding (microwave) whistle (traffic police) till (cash drawer).
- Music: the user's tracks in `src/assets/audio/music/` (`di-duc-ngay-nang.ogg` day 6:00–18:30, `di-duc-dem-mua.ogg` night) via `systems/musicTracks.ts` (`MUSIC` urls, `trackForTime`, `canPlayMusicFiles`) → `systems/audio.ts` streams them with `<audio>` + MediaElementSource into the music bus, cross-fades on `useTime` changes; synth tune only as fallback (no Ogg / load error). Title plays the day track (`title/titleAudio.ts`). Not precached (vite.config filters .ogg/.mp3/.m4a); SW `audioFromCache` keeps one full copy; server serves byte ranges + `audio/ogg`. `__vh.music()` (dev) shows state. Test: scratchpad `music.mjs` (vite 5199).
- Visa papers in places (1.13): `data/visa.ts` steps with `at: photo|notary|bank|aps` are done by talking to the clerks of `VietnamStreet/VisaOffices.tsx` (west end, `layout.ts` `OFFICES`, PLAY.minX −52; dialogues `data/dialogues/offices.ts`; actions in `systems/visa.ts`: `visa.photo`, `visa.originals` (home cabinet spot `home-papers`), `visa.notary` (needs flag `visa.originals`), `visa.bankCheck` (money ≥ `financeProof`, nothing taken), `bank.exchange` / `bank.exchangeBack`, `aps.interview` (QA set `aps`, fail → `aps.failDay`)); office hours `CONFIG.visa.officeHours`. The visa panel shows "Chỉ đường" for `at` steps. Termin: `minigames/TerminHunt.tsx` = today's office-hour slots (or next weekday), value via `systems/termin.ts` (`encodeSlot`, −1 = closed with ✕); flags `visa.terminDay/terminTime`, `de.anmeldungTermin/anmeldungTime`. `MinigameFrame` `onClose` = ✕ + Esc.
- Two wallets: `usePlayer` `money`+`currency` (country of the scene, `watchers.syncCurrency`) and `otherMoney`; `switchCurrency`, `exchange(amount)`; HUD chip `other-money`; depart() no longer converts.
- Quest directions: `QuestStep.when` (path-only steps; use `questSteps(q)`/`stepApplies`), `useGuide.focus` = step tapped in the quest log / visa panel → `currentObjective()` returns it first (`focused: true`) until done; ✕ on the tracker clears it.
- Exit mats: `DOORMAT` in `shared/Room.tsx`, keep them above the floor tiles (top 0.04 m) or they z-fight.
- Save: `systems/save.ts` versioned JSON in localStorage `visa-hunter-save`. No save at boot → panel `create` (`ui/CharacterCreate.tsx`, male/female → `usePlayer.gender` + `PLAYER_OUTFITS[gender]` in `data/npcs.ts`; skipped in dev+webdriver tests unless `?create`). Settings → `DeleteCharacter` deletes local + cloud (`DELETE /api/save`, store `deleteSave`) then reloads. `CONFIG.version` = `__APP_VERSION__` (package.json).
- Multiplayer: plan in `docs/MULTIPLAYER_PLAN.md` (shared world clock, no time-skips in MP, instances). Groundwork (not built): a player = `PlayerSnapshot` (`systems/netState.ts`: scene, x, z, yaw, MotionState, Outfit) — all serialisable; a remote player would be a `ChibiModel` fed with snapshots.
- PWA: `pwa/sw-template.js` filled by a plugin in `vite.config.ts` (precache list; on update, `/assets/` files already cached are copied, not re-downloaded); vendor chunks react/three/physics. Plugin `precompress` writes `.br`/`.gz` next to every text file at build; `server/index.mjs` `serveStatic` picks by Accept-Encoding and answers ETag → 304.

## UI style
- Cartoon-game look: `--color-outline` (#4a3226) border on panels/chips/buttons + top highlight + solid bottom shadow (`index.css` utilities `panel`, `hud-chip`, `btn-lacquer`, `btn-jade`, `ribbon`). Use `border-outline`.
- No emoji characters in UI chrome: use `ui/icons.tsx` (Phosphor since 1.42), Fluent 3D pictures via `Icon3d` / `ActionIcon`, food `ui/ItemIcon.tsx`, papers `ui/PaperIcon.tsx`. Emoji are fine inside content text.
- Signs: `SignBoard` (alphaTest corners, auto-fit text, backing plate; `flat` for posters). Mount signs in front of trims/cornices (German street: `FRONT + 0.24`).

## Conventions
- **No overlapping visuals (1.49, user: "tạo hình ảnh phải lưu ý không bị đè lên nhau")**: anything you place in a scene
  (props, signs, entrances, shelters, machines, trees, benches) must not stand in / poke through another object — check the
  footprint against what is already there (houses, fountains, lamps, benches, trees, other props, spawns, the paths people
  walk) BEFORE choosing coordinates, keep ≥ 0.2 m air between them, and give new solid things a collider. Verify with the
  collider scan: scratchpad `overlap.mjs <out>` (dev hook `__vh.colliders()` = every collider as an axis-aligned box, from
  `PhysicsBridge` in systems/debug.tsx; it lists overlapping pairs per scene + a photo of each) and look at the photos —
  trees and other things without colliders only show up there. Seated NPCs (0.3 × 0.3 m, 1 m high) and parts of one
  landmark are expected pairs.
- **Landscape first (1.30, user: phones/tablets on their side are how people play).** Must work at 740 × 340 (phone
  in a browser) up to tablets; portrait 360 px wide must still work. CSS variants in `index.css`: `land:` = landscape
  ≥ 600 px wide (side-by-side layouts: full-screen mini-games use `land:grid` with `col-start/row-start` per block),
  `short:` = landscape ≤ 640 px high (1.37, was 540: also laptops with Windows scaling; phone sideways: compact sizes, 2-column answers, dialogue choices on the right), `tall:` = landscape ≥ 900 × 700 (laptop/desktop/tablet: bigger mini-game art + text; bubble tea becomes a centred card ≤ 50rem high). Bubble-tea toppings: `.tea-station` is a size container → `.tea-toppings` 2/3/4 columns by its aspect (index.css); tray SVGs are `absolute inset-0` + `xMidYMax` so they sit on their label (percent heights of flex children did not resolve).
  JS: `ui/useMedia.ts` (`useLandscape`, `useMedia(SHORT_QUERY)`; same queries). HUD: row 1 = clock left
  + money far right, row 2 = objective left + rail under the money; toasts on `short` = top-left under the objective; place plaque on
  `short` = bottom centre. Centred card overlays use the `modal-scroll` utility (scrolls instead of clipping), full-
  screen games `sx-safe` (side notch). `src/fullscreen.ts`: Play → full screen + `screen.orientation.lock('landscape')`
  on touch devices (pref `visa-hunter-fullscreen`), manifest orientation landscape; `ui/RotateHint.tsx` asks
  portrait phones to turn (once; `visa-hunter-rotate-hint`). New full-screen UI: check it at 740 × 340 too
  (scratchpad test `land.mjs <out>`).
- HUD top, joystick bottom-left, action buttons bottom-right.
- Asset licences (user, 1.46: "ghi công cũng được"): CC0 preferred; **CC-BY, CC-BY-SA and MIT are allowed with credit**.
  Every non-CC0 asset needs: author, title, source link, licence + link, "what we changed" — shown to PLAYERS in an in-game
  credits screen (`ui/CreditsPanel.tsx` ← `data/credits.ts` `CREDIT_GROUPS`: what / by / source / license / copyright /
  changes; opened from Settings and the title link "Ghi công"; title-safe, no imports in the data file) — add an entry
  there for every new non-own asset or bundled library, plus `src/assets/CREDITS.md`.
  CC-BY-SA assets go in their OWN pack / folder (never merged into a CC0 pack file) and our modified versions stay CC-BY-SA.
  MIT: keep the copyright line + licence text. Never CC-BY-NC / ND or "free for personal use". Libraries MIT/zlib/ISC are fine.
  Log everything in `src/assets/CREDITS.md`. Downloading assets: kenney.nl / opengameart / itch fail TLS on this machine (incomplete chain) — never bypass verification; GitHub and quaternius.com (Drive links) work. Prefer converting into the Shapes pipeline (vertex colours, one draw call) over loading GLTF scenes.
- Keep draw calls low: merge static shapes with `Shapes`; characters are 1 draw call each. Street ≈ 65 calls, interiors 10–25.
- Hooks: never call hooks conditionally (`a || useX()` is a bug).
- GLSL: `half` is reserved — don't use it as a variable name.

## Load test
- `tools/loadtest.mjs` (in the repo, Node 22+, no deps): N bots register/login, join a scene over WebSocket, walk/stand/emote/chat like players, report server→bots msg/s, KB/s, ping latency p50/p95. Server needs `AUTH_RATE_LIMIT=20`. `--stay` keeps them online to watch in the game. Never aim it at the live server without the user's OK (it creates accounts). Measured 1.14 on an i7-13650HX: 50 bots on one street ≈ 6.5k msg/s, 2 MB/s, 0.25 core; 100 bots ≈ 13k msg/s, 4 MB/s, ~0.25 core (Node batches well). 1.21 batched room tick, 50 bots one street: ≈ 540 msg/s, 1.05 MB/s, p50 3 ms (`--legacy` = old clients: 7.7k msg/s, 2.3 MB/s, p50 8 ms). Rooms cap at 25 → a crowd splits into scene#2.

## Testing (headless, scratchpad scripts)
Scratchpad: `C:\Users\nghia\AppData\Local\Temp\claude\627b47bef90453e3\bf9c0947-1757-4f86-8200-2916becb1661\scratchpad\` (puppeteer-core + system Chrome, swiftshader).
1.46 session scratchpad (v146.mjs, phdl.mjs, detail.mjs = ambientCG → grey webp via sharp, Poly Haven sources in `phsrc/`):
`C:\Users\nghia\AppData\Local\Temp\claude\aacfe38da20c250a\6b714af7-f3c4-4530-9910-6c8dc2e105f1\scratchpad\` (node_modules = junction).
- `land.mjs <out>` 1.30 (scratchpad `C:\Users\nghia\AppData\Local\Temp\claude\627b47bef90453e3\18ca7d65-28a2-4000-abd0-9a472de2137b\scratchpad\`, node_modules = junction): landscape 844×390, 740×340, tablet 1180×820 — HUD overlaps, dialogue + toast, bag, settings, quiz, tea, Circle K (scan → pay), Grab (offers, map size, camera area, pad steers), rotate hint in portrait (vite 5199 only).
- `brand.mjs <out>` 1.31 (same scratchpad): page title, splash without JS, title-screen name + stamp (landscape / portrait / desktop, fakes webdriver=false), loading-screen name text, run button not covered + toggles, Settings footer name.
- `v121.mjs <out> [phone] [ck|grab|home|cars]` 1.21: plays a Circle K day shift through the DOM (scan, microwave timing, change from the drawer, crates), a rank-1 night shift (transfers, event), drives Grab with a BFS bot via arrow keys (headless swiftshader runs the game ~3× slower than real time — measure by the in-game clock), house levels 0–3, car shots. `car.mjs <out> [germany]` stands in a lane so a car stops in front of you, then photographs it. Scratchpad of that session: `C:\Users\nghia\AppData\Local\Temp\claude\627b47bef90453e3\8b86376e-58bd-421c-adf3-8b64f41261ae\scratchpad\` (node_modules is a junction to the older scratchpad's).
- `v117.mjs <out> [phone] [map|tea|home]` 1.17: north quarter shots + walkability, bubble-tea shift (serves cups through the DOM, walk-outs → fired → allowed again), house levels 0–3 with the parents (vite 5199 only). · `v21.mjs <out> [phone]` story 2.1 places, house levels + cutscene, all new mini-games, visa file, job board · `m5story.mjs <out> [phone]` full story E2E (2.1 flow: B1 module retake, Mai office, DIY + office papers, VFS, envelopes) · `guide.mjs` guide/tour · `guide-de.mjs` Germany guide targets · `m4scenes.mjs <out> desk <scenes>` scene tour + draw calls · `look.mjs <out> <xeom,player,trada,traffic,class,germany,mai>` model close-ups · `chars.mjs` · `pwa.mjs` (production/offline) · `weather.mjs`.
- `audit.mjs <out> [phone] [streets|rooms|ui]` screenshots of facades (signs), rooms, panels.
- `ch45.mjs <out> [phone]` chapters 4–5 + test mode + ending (`?test=1`). `v15.mjs <out> [phone]` sprint, bag weight, Studium path, map, wider streets.
- `mp.mjs <out>` accounts + multiplayer with two browsers (needs the 8798 server). `hud114.mjs <out>` HUD sizes on 412/360/desktop + loading screen screenshots. `m113.mjs <out>` visa offices, wallets, Termin slots + ✕, APS, quest directions (vite 5199 only). Tests must wait for `__vh.ui.getState().sceneReady` (the title has no h1 any more). `m112.mjs <out>` character creation, M map, camera easing near walls, delete character (needs 8798). `social.mjs <out>` friends / DM / world chat / block / phone UI with two browsers (same servers; server started with `AUTH_RATE_LIMIT=50`). `memdb/social-store.mjs` social store on in-memory MongoDB. `ngocson.mjs <out>` bridge + island walkability. `memdb/google-test.mjs [files] [--serve]` fake Google + in-memory MongoDB (server 8798, JWKS 8795) API tests; with `--serve` keep running for `ui-google.mjs <out>` (needs vite 5199 with `VH_SERVER=http://localhost:8798`). `sw-update.mjs <out>` production PWA via a byte-counting proxy on 8794 (temporarily bumps package.json version — check it's restored). `east.mjs <out> [phone]` new districts, activities, every secret reachable. `fashion.mjs <out>` outfit close-ups. `title.mjs <out>` title + login (fakes `navigator.webdriver=false`).
- Dev hooks `window.__vh`: teleport, travel, action, talk, choose, advance, closeTalk, setFlag, skip, jump, objective, flags/stats/time/world/ui/guide/minigame/care stores, route, renderInfo, snapshot, `look([x,y,z],[x,y,z])` fixed inspection camera (`look()` to reset), `sceneStats()` triangles per kind, `heavyMeshes()`. In dev under webdriver the title screen is skipped; skip the first-time tour with `setFlag('tut.done', true)`. `window.__noEvents = true` (dev) switches random morning events off (they can open a phone-message dialogue).
- Lighthouse (production title screen): mobile perf 93.

## Ideas queued by the user
- Buying clothes is already in (Chị Hằng, Chú Thắng barber, Flohmarkt); more cuts/accessories can be added as data.
- Future: multiplayer phase 2–4 (shared clock, co-op, friends — `docs/MULTIPLAYER_PLAN.md`; the 4 open questions there are still the user's call), more professions / degrees, deploy (M10; the server needs a Node host, e.g. Azure App Service / Container Apps — ask first).
