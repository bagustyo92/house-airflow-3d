# Design Direction: Sirkulasi Udara Rumah 3D

Reading this as: Interactive 3D architectural airflow and thermal diagnostic viewer for a homeowner and contractor, in a Warm Architectural Maquette Studio style, dial ENERGY 2 / RHYTHM 2 / MOTION 2.

Dial: ENERGY 2 / RHYTHM 2 / MOTION 2

## Visual Identity & Palette (WCAG AA Verified)

Active palette stays strictly restrained: warm architectural neutral base + terracotta heat accent (matching clay roof tiles and thermal hotspots) + cool sky-blue strictly reserved for cool-air simulation legend and markers.

### Light Mode (Default: Warm Architectural Paper)
- Canvas background (`--bg-canvas`): `#EFECE4` (studio paper backdrop behind 3D model)
- Surface (`--bg-surface`): `#FAF8F4` (solid matte panel, no page-wide glassmorphism)
- Muted surface (`--bg-muted`): `#EFECE4` (inset legend/control track)
- Primary text (`--text-primary`): `#1B1917` (16.53:1 on surface)
- Secondary text (`--text-secondary`): `#4F4940` (8.39:1 on surface, 7.54:1 on muted)
- Control border (`--border-strong`): `#7C7366` (4.40:1 non-text contrast on surface)
- Subtle divider (`--border-subtle`): `#D8D1C4` (structural separation only)
- Deliberate accent (`--accent`): `#B43809` (5.64:1 on surface; white `#FFFFFF` on `#B43809` is 5.98:1)
- Accent hover (`--accent-hover`): `#962D07`
- Cool air legend signal (`--signal-cool`): `#036094` (6.38:1 on surface)
- Warm air legend signal (`--signal-warm`): `#9A4D00` (5.76:1 on surface)
- Hot air legend signal (`--signal-hot`): `#B42318` (6.11:1 on surface)

### Dark Mode (Working Toggle: Night Thermal Studio)
- Canvas background (`--bg-canvas`): `#141312`
- Surface (`--bg-surface`): `#1E1C1A`
- Muted surface (`--bg-muted`): `#2A2724`
- Primary text (`--text-primary`): `#F5F2EB` (15.19:1 on surface)
- Secondary text (`--text-secondary`): `#C5BDB1` (9.13:1 on surface, 7.98:1 on muted)
- Control border (`--border-strong`): `#8A8175` (4.43:1 non-text contrast on surface)
- Subtle divider (`--border-subtle`): `#3A3530`
- Deliberate accent (`--accent`): `#F2723C` (5.86:1 on surface; dark ink `#161412` on `#F2723C` is 6.34:1)
- Accent hover (`--accent-hover`): `#FA8A5A`
- Cool air legend signal (`--signal-cool`): `#5CB8E6` (7.65:1 on surface)
- Warm air legend signal (`--signal-warm`): `#F2B650` (10.3:1 on surface)
- Hot air legend signal (`--signal-hot`): `#F87171` (6.9:1 on surface)

## Typography
- Primary UI typeface: `Plus Jakarta Sans`, fallback `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`. Chosen for clear Indonesian legibility and warm architectural geometry instead of AI default Inter/Geist.
- Technical datum typeface: `IBM Plex Mono`, fallback `ui-monospace, SFMono-Regular, monospace`. Used strictly for compact elevation/dimension markers (`5.5m x 11.2m`, `+3.50m`, `U / S / T / B`), never for large headings.
- Fluid sizing with `clamp()` so text scales smoothly across phone, tablet, and desktop without clipping at 200% zoom.

## Identity Motif & Radius Scale
- Identity motif: Architectural elevation callouts (`+0.00m`, `+3.50m`, `U/S/T/B` compass ticks) derived from Indonesian working drawings.
- Radius variation: `4px` on technical toggles and checkboxes, `8px` on primary control groups and scenario buttons, `14px` on the mobile bottom sheet top corners. Never pill-everywhere.
- Elevation: Flat hairline borders by default; shadow reserved strictly for floating mobile sheet and floating canvas HUD controls (max 2 elevated layers).
- Glassmorphism dose cap: Zero backdrop blur on cards/sidebars; at most 1 compact floating HUD strip over the 3D canvas if needed, with opaque fallback for guaranteed contrast.

## Responsive Layout Architecture (Three States)
1. **Phone (`< 640px`)**: Full-bleed `100dvh` 3D canvas. Compact single-row top header (`52px`, safe-area aware) with title + `Tampilan` drawer button + `Tema` toggle. Compact bottom dock (`env(safe-area-inset-bottom)`) holding the 5 scenario buttons (`Masalah`, `Lv 1`, `Lv 2`, `Lv 3`, `Lv 4` at `0.75rem`, `5px` gap, `min-height: 44px`, `min-width: 0`) with a crisp top accent indicator on the recommended option (`Lv 4`) and a clearly labeled `Penjelasan` button (showing the `Saran Baru: 0 Lubang Atap` tag when `Lv 4` is selected) that expands a bottom sheet drawer (`Escape` or close button to dismiss). Controls (`Kamera`, `Lapisan`, `Matahari`, `Mode X-Ray`) live in a clean modal sheet with the 5th camera preset spanning full width (`grid-column: 1 / -1`), while a 1-tap `Putar/Jeda` button stays directly on the stage. Every tap target is >= `44px` tall.
2. **Tablet (`640px - 1023px`)**: Adaptive layout: in portrait/narrower tablet, 3D canvas occupies upper `54dvh` with a structured two-column inspector deck below (scenario selector + controls left, diagnosis/solution + cost estimate right) so nothing stretches into an awkward narrow stack. In wider landscape (`>= 860px` and wide aspect), transitions cleanly to side-by-side (`1fr` canvas + `320px` panel). Scenario navigation places `01 Masalah` as a full-width baseline row (`grid-column: 1 / -1`) above a clean 2x2 grid for `Lv 1` to `Lv 4`, with an inline `Saran` label next to `05` on `Lv 4: Aman Bocor`.
3. **Desktop (`>= 1024px`)**: Full-viewport (`100dvh`) split workspace: dominant `1fr` 3D canvas on left with a compact wrapping floating playback, sun-time, and 5-camera HUD bar at bottom-left (`max-width: calc(100% - 28px)`), paired with a `380px` structured right inspector panel containing the 5-scenario selector (`01 Masalah` full-width + 2x2 solution grid), Diagnostic & Solution breakdown with `Estimasi Biaya` section, Layer toggles (default `xrayEnabled: true`), Sun exposure note, Thermal Legend, and Keyboard shortcuts.

## Copywriting & Interaction Rules
- Language: Natural Indonesian. Zero em dashes (U+2014), zero decorative emojis, zero fabricated temperature numbers or percentages (describe real thermal behavior qualitatively, e.g., "Sejuk luar", "Hangat", "Panas terjebak", "Radiasi atap metal"). Budget figures in `Estimasi Biaya` are explicitly labeled as Jabodetabek market range estimates, not fixed vendor quotes.
- Real states: Explicit Loading overlay while Three.js loads, WebGL/network Error fallback showing full text breakdown and cost estimates of all 5 scenarios with a retry button, and Empty-layers notice with one-click reset when user hides all floors/roof.
- Keyboard & reduced motion: Full Tab order, visible `:focus-visible` ring (3:1+ contrast), `Escape` closes drawers, `1`-`5` switches scenarios, `P` or `Space` (when not focused on a button) toggles play/pause, `X` toggles X-Ray mode. `prefers-reduced-motion: reduce` starts particle simulation paused with a clear `Putar animasi` button.

## 3D Coordinate System & Architectural Contract (1 unit = 1 meter)

Right-handed Three.js coordinate system (`+Y` up).
- `+Z` = Depan / Utara (street side)
- `-Z` = Belakang / Selatan (open rear neighbor yard, exposed to sun)
- `-X` = Kanan saat menghadap Utara / Timur (bedroom side, attached to 1-story neighbor house; upper Lt 2 wall rises above neighbor roof)
- `+X` = Kiri saat menghadap Utara / Barat (carport, balcony, R. Keluarga side, facing empty lot, blasted directly by midday-afternoon West sun)

### Key Dimensions (from PDF Rencana Layout LT 01 & LT 02 + Actual Updates)
- Footprint X: `x = -2.75` (East outer wall) to `x = +2.75` (West outer wall), total `5.50m`.
  - Bedroom/R. Kerja divider wall: `x = -0.25` (width `2.50m` East strip, `3.00m` West strip).
  - Rear Toilet/R. Cuci divider wall: `x = +0.75` (width `2.00m` West rear strip, `3.50m` East rear strip).
- Footprint Z: `z = -5.50` (South rear wall) to `z = +5.05` (front carport fence; angled front boundary from `z = +4.72` at East to `z = +5.75` at West).

### Floor 1 (`y = 0.00` to `y = 3.50`)
- Dapur & Tangga L: `x: -2.75 .. +0.75`, `z: -5.50 .. -3.00` (L-shaped stairs ascend along `-Z` wall from `x = +0.5` toward `x = -2.5` then turn to Lt 2 landing).
- Toilet Lt 1: `x: +0.75 .. +2.75`, `z: -5.50 .. -3.50`.
- R. Tidur Lt 1: `x: -2.75 .. -0.25`, `z: -3.00 .. +1.00`. Wall at `z = +1.00` is CLOSED SOLID separating it from R. Kerja.
- R. Kerja Lt 1 (separated): `x: -2.75 .. -0.25`, `z: +1.00 .. +2.70` (front bay window facing `+Z`, own entrance door on `x = -0.25` wall opening directly to Carport).
- R. Makan & R. Tamu: `x: -0.25 .. +2.75`, `z: -3.50 .. +0.05`.
  - Front wall behind Carport (`z = +0.05`, `x: -0.25 .. +2.75`):
    - Wooden main door (`x: -0.25 .. +0.85`, `y: 0 .. 2.10`) CLOSED.
    - Fixed glass window + curtain (`x: +0.85 .. +1.85`, `y: 0 .. 2.10`) CLOSED.
    - Two tilted awning transoms (boven jungkit) above door & glass (`x: -0.15 .. +1.85`, `y: 2.15 .. 2.65`) OPEN at 35 deg.
- Carport: `x: -0.25 .. +2.75`, `z: +0.05 .. +5.05`, canopy at `y = 3.00`, stylized parked white MPV facing front/back.

### Floor 2 (`y = 3.50` to `y = 6.75` gypsum ceiling, slab/eaves at `y = 7.10`)
- Stairwell opening (TR): `x: -2.75 .. +0.75`, `z: -5.50 .. -4.50` (open shaft connecting Lt 1 Dapur directly to Lt 2 R. Keluarga hallway).
- Toilet Lt 2: `x: +0.75 .. +2.75`, `z: -5.50 .. -3.85`.
- R. Cuci Lt 2: `x: +0.75 .. +2.75`, `z: -3.85 .. -3.00`.
- Kamar Tidur Belakang Lt 2: `x: -2.75 .. -0.25`, `z: -4.50 .. -0.72`, interior door at `x = -0.25`, NO exterior window.
- Kamar Tidur Depan Lt 2 (PRIMARY HOTSPOT): `x: -2.75 .. -0.25`, `z: -0.72 .. +3.05`, interior door at `x = -0.25` (around `z = -0.1`), front window at `z = +3.05` (facing North).
- R. Keluarga Lt 2: `x: -0.25 .. +2.75`, `z: -3.00 .. +1.20`.
  - Drop ceiling gypsum at `y = 6.75` (tray recess to `6.88`), while sliding glass door header is at `y = 5.95`, leaving a `0.80m` trapped heat pocket above the opening.
  - Sliding glass door (`z = +1.20`, `x: -0.25 .. +2.75`, `y: 3.50 .. 5.95`): 3 black aluminum panels, center-west leaf slid open (`x: +0.70 .. +1.75`), grey curtains tied on left/right.
- Balkon Lt 2: `x: -0.25 .. +2.75`, `z: +1.20 .. +3.05`, parapet wall `y: 3.50 .. 4.50`, vertical dark iron louvers (`kisi-kisi besi`) along the West edge (`x = +2.75`, `z: +1.20 .. +3.05`), clothes drying rack with hanging clothes at `z = +2.35` obstructing lower airflow.

### Roof & Attic (`y = 6.75` to `y = 9.05`)
- Uninsulated empty attic cavity between gypsum ceiling (`y = 6.75`) and roof slope (`y = 7.10` eaves to `y = 9.00` ridge along `x = 0.0`).
- Front roof section (`z = -0.50 .. +3.05`, directly over Kamar Depan Lt 2 and front R. Keluarga): **Thin metal sheet roof** (metallic terracotta-rust sheen with white waterproof sealant stripes matching photo, NO foil underneath).
- Rear roof section (`z = -3.85 .. -0.50`, over Kamar Belakang and rear R. Keluarga): **Clay roof tiles** (matte terracotta clay tiles with horizontal tile ribs).
- Rear concrete deck (`Dak Beton`, `z = -5.50 .. -3.85`, `y = 7.10`) holding **orange water tank (toren)** at `(x: +1.85, y: 7.10, z: -4.65)`.
- Iconic triangular front gable parapet at `z = +3.05`.

### Surrounding Context
- East (`x < -2.75`): Attached 1-story neighbor house (wall up to `y = 3.6`, pitched roof ridge around `y = 4.9`, so our Lt 2 East wall stands exposed above neighbor roof).
- West (`x > +2.75`): Empty open lot (flat ground/grass, no shade, direct afternoon West sun).
- South (`z < -5.50`): Open rear neighbor front yard (low ground/patio, direct sun on rear wall).

## Multi-House Architecture & Switcher
The app hosts two independent 2-story Indonesian house diagnostics inside one zero-build static ES-module shell, selectable via a segmented header switcher (`Klender` | `Bekasi`) or deep-link query (`?rumah=klender` / `?rumah=bekasi`):
1. **Rumah Klender (`src/houses/klender/`)**: Existing occupied 2-story house (`5.5m x 11.2m`, `+3.50m`, facing North), 6 scenarios (`Masalah` + `Lv 1` to `Lv 5`), preserved unchanged.
2. **Rumah Bekasi Kaliabang (`src/houses/bekasi/`)**: Under-construction 2-story house (`6.0m x 21.85m` tapering to `5.0m` rear, `+3.60m`, facing East, currently casting slab for Lt 2), 5 scenarios (`As-Is RAB` + `Lv 1` to `Lv 4`, with `Lv 3: Tropis Anti-Tampias` marked `Saran`) plus a live exterior paint comparison toggle (`Cat 3D Gelap` vs `Saran Adem`).

### House Switcher Visual Hierarchy (R-29, R-31)
- Active house segment uses solid ink (`--text-primary` background with `--bg-surface` ink, 15:1+ contrast) instead of `--accent`, keeping terracotta `--accent` reserved strictly for the active thermal scenario and recommended solution marker.
- Phone (`< 640px`): compact 2-row header (title + actions row, then 44px segmented house switcher). When Rumah Bekasi is active, a 44px `Cat: 3D Gelap / Saran Adem` toggle sits at bottom-left of the 3D stage opposite `Jeda` at bottom-right.
- Tablet Portrait (`640px - 1023px`): single-row header via `display: contents` on `.header-top-row` placing Brand left, Switcher center, Theme right.
- Landscape Tablet & Desktop (`>= 1024px`): stacked inside the side inspector header directly above the scenario tabs.

## Rumah Bekasi Coordinate & Architectural Contract (1 unit = 1 meter)
- `+Z` = Depan / Timur (Carport Alderon + tree cutout, Foyer, Kamar Utama glass facade, morning sun)
- `-Z` = Belakang / Barat (Dapur, 4.2m open backyard, Lt 2 rear corridor window, 14 m2 Dak Beton Toren + 3 Outdoor AC, bordering empty lot + irrigation canal & rice fields / kali irigasi sawah, harsh afternoon sun + cool evening breeze)
- `+X` = Kiri saat di dalam hadap depan (= sisi kanan denah 2D) / Utara (Teras depan, stepping-stone corridor, Void Tengah, North 70cm Void, Kamar Anak 01 & 02; borders 1-story neighbor full depth so Lt 2 North wall stands exposed)
- `-X` = Kanan saat di dalam hadap depan (= sisi kiri denah 2D) / Selatan (Gudang, 20-step staircase, Toilet Utama; borders 2-story neighbor full depth so South wall is fully shaded)
- Lt 1 (`y = 0.00..3.60`, ceiling `3.15`): non-AC Living + Dining + Kitchen cooled by 2 large ceiling fans (`(-0.05, 3.05, -0.35)` and `(-1.10, 3.05, -4.65)`).
- Lt 2 (`y = 3.60..6.75`, monopitch UPVC roof `7.35..8.45`, Dak Toren `6.90`): 3 AC-equipped bedrooms (Kamar Utama primary activity, Kamar Anak 01 & 02), Toilet Utama, Toilet Lt 2, stairwell corridor with West `1200x1500` window.

## Module Interface Contract

Each house lives in `src/houses/<id>/` and exposes the same three modules, loaded on demand by `src/houses/registry.js`. The Klender contract below is the baseline. Bekasi follows it with 5 scenarios (`0..4`) and adds `setPaintPalette('original3d' | 'recommended')` on both the house model and the simulation, plus `update(deltaSeconds)` on the house model to spin the 2 Lt 1 ceiling fans. `main.js` feature-detects both, so Klender needs neither.

1. `src/houses/klender/scenarios.js` exports:
   - `SCENARIOS`: Array of 6 scenario objects (`0..5`) with `{ id, index, shortLabel, mobileLabel, title, statusTag, isRecommended, summary, costEstimate: { range, basisNote, items, runningCost }, pointsTitle, points, tradeoff, cameraPreset }`.
     - `0` (`current`): `Masalah` / Kondisi Sekarang: Panas Terjebak (`overview`)
     - `1` (`level1`): `Lv 1: Kipas` / Tanpa Bobok: Kipas Push-Pull (`floor2Pocket`)
     - `2` (`level2`): `Lv 2: Exhaust` / Exhaust Plafon, Ducting, Foil Atap & Turbin (`bedroomHotspot`)
     - `3` (`level3`): `Lv 3: Renovasi` / Ganti Atap Depan & Cerobong Stack Vent (`sideXray`)
     - `4` (`level4`): `Lv 4: Aman Bocor` / Ducting Tembok Belakang & Foil Atas Plafon (`isRecommended: true`, `rearExhaust`)
     - `5` (`level5`): `Lv 5: Foil Plafon` / Insulasi Foil Atas Plafon Saja (`bedroomHotspot`)
   - `CAMERA_PRESETS`: `{ overview, bedroomHotspot, floor2Pocket, rearExhaust, sideXray }` each with `{ id, label, position: [x,y,z], target: [x,y,z] }`.
   - `SUN_TIMES`: `{ morning, midday, afternoon }` each with `{ id, label, timeLabel, direction: [x,y,z], color, intensity, heatNote }`.

2. `src/houses/klender/houseModel.js` exports:
   - `createHouseModel(THREE)` returning `{ group, layers: { roof, ceiling, floor2, floor1, context, labels }, setLayerVisibility(name, visible), setXRayMode(enabled), applyScenarioStructure(scenarioIndex), setTheme(isDark), getRoomAnchors() }`.
   - `applyScenarioStructure(scenarioIndex)` (`0..4`):
     - `0`: Raw metal front roof (uninsulated, highlighted hot tint), normal West/South walls, Lt 1 main door closed, attic sealed.
     - `1`: Same structure, highlights open front bedroom window + transom intake; shows subtle guide markers for fan placement.
     - `2`: Original Lv 2 unchanged: silver foil insulation underside of front metal roof + subtle cool-reflective finish on West & South exterior walls + attic ducting & ridge turbine setup.
     - `3`: Original Lv 3 unchanged: transforms front roof section from thin metal sheet into matching insulated clay/UPVC tiles + opens structural jack-roof / vented skylight stack chimney over rear stairwell (`x: -1.0 .. +0.5, z: -5.3 .. -3.9`).
     - `4`: New leak-safe Lv 4 (`Aman Bocor`): leaves front metal roof and side gutters completely untouched (0 roof penetrations), places foil insulation flat on top of gypsum ceiling (installed via manhole), and routes exhaust outlets through the vertical rear wall / sopi-sopi gable above the rear dak toren.

3. `src/houses/klender/simulation.js` exports:
   - `createAirflowSimulation(THREE, scene)` returning `{ group, setScenario(scenarioIndex), setSunTime(sunKey), setPaused(paused), setTheme(isDark), setVisible(visible), update(deltaSeconds) }`.
   - Handles:
     - 420+ smoothly moving airflow particles (color-coded cool blue -> warm amber -> hot red) with realistic 3D streamlines across scenarios `0..4`.
     - Animated radiant heat planes/waves descending from front metal roof into Kamar Depan Lt 2 (strong in Scenario 0 & 1, reduced by foil in Scenario 2 & 4, minimal in Scenario 3) + solar heat arrows on West empty-lot wall & South rear wall.
     - 3D physical solution hardware per scenario:
       - Scenario 1: Spinning pedestal/box push fan at Kamar Depan doorway + elevated exhaust fan aimed out upper sliding balcony door.
       - Scenario 2: Ceiling exhaust grilles in Kamar Depan & stairwell + insulated silver duct pipes running through attic to rear dak exhaust hood + spinning roof turbine ventilator on ridge.
       - Scenario 3: Buoyancy stack chimney vents + smooth rising convective air ribbons exiting the raised rear skylight/jack-roof.
       - Scenario 4: Ceiling sirocco exhausts + straight flexible ducts exiting through the vertical rear wall with rain-proof weather hoods + vertical rear gable (sopi-sopi) attic exhaust vent/louver (zero roof turbine / zero roof holes).
     - Visual Sun sphere + directional sunbeam indicator tracking `morning` / `midday` / `afternoon`.
