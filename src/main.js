import { HOUSES, HOUSE_ORDER, resolveHouseIdFromUrl } from './houses/registry.js';

const BUILDING_LAYERS = ['roof', 'ceiling', 'floor2', 'floor1'];
const ALL_LAYERS = ['roof', 'ceiling', 'floor2', 'floor1', 'context', 'labels'];
const THEME_STORAGE_KEY = 'house-airflow-theme';

const MOBILE_MEDIA = window.matchMedia('(max-width: 639px)');
const REDUCED_MOTION_MEDIA = window.matchMedia('(prefers-reduced-motion: reduce)');

const dom = {
  root: document.documentElement,
  canvasMount: document.getElementById('canvas-mount'),
  stageMain: document.getElementById('stage-main'),
  stageCompass: document.getElementById('stage-compass'),
  appDatum: document.getElementById('app-datum'),
  datumDimensions: document.getElementById('datum-dimensions'),
  datumElevation: document.getElementById('datum-elevation'),
  houseSwitcher: document.getElementById('house-switcher'),
  btnThemeToggle: document.getElementById('btn-theme-toggle'),
  themeLabel: document.getElementById('theme-label'),
  iconThemeDark: document.getElementById('icon-theme-dark'),
  iconThemeLight: document.getElementById('icon-theme-light'),
  btnOpenControls: document.getElementById('btn-open-controls'),
  btnOpenExplanation: document.getElementById('btn-open-explanation'),
  mobileScenarioRec: document.getElementById('mobile-scenario-rec'),
  mobileScenarioPreview: document.getElementById('mobile-scenario-preview'),
  sheetScenarioDatum: document.getElementById('sheet-scenario-datum'),
  sheetBackdrop: document.getElementById('sheet-backdrop'),
  explanationPanel: document.getElementById('explanation-panel'),
  controlsSheet: document.getElementById('controls-sheet'),
  scenarioTablist: document.getElementById('scenario-tablist'),
  scenarioContent: document.getElementById('scenario-content'),
  solarTimeDatum: document.getElementById('solar-time-datum'),
  solarTimeMobileDatum: document.getElementById('solar-time-mobile-datum'),
  solarNoteText: document.getElementById('solar-note-text'),
  legendList: document.getElementById('legend-list'),
  cameraDesktop: document.getElementById('camera-presets-desktop'),
  cameraMobile: document.getElementById('camera-presets-mobile'),
  sunDesktop: document.getElementById('sun-times-desktop'),
  sunMobile: document.getElementById('sun-times-mobile'),
  paintControlBlock: document.getElementById('paint-control-block'),
  paintButtons: [...document.querySelectorAll('[data-paint-palette]')],
  paintHelperText: document.getElementById('paint-helper-text'),
  btnPaintMobile: document.getElementById('btn-paint-mobile'),
  mobilePaintSwatch: document.getElementById('mobile-paint-swatch'),
  mobilePaintLabel: document.getElementById('mobile-paint-label'),
  shortcutMaxKey: document.getElementById('shortcut-max-key'),
  playButtons: [
    document.getElementById('btn-play-desktop'),
    document.getElementById('btn-play-mobile'),
  ].filter(Boolean),
  toggleXray: document.getElementById('toggle-xray'),
  btnResetLayers: document.getElementById('btn-reset-layers'),
  btnShowAllLayers: document.getElementById('btn-show-all-layers'),
  layerCheckboxes: [...document.querySelectorAll('[data-layer]')],
  stateLoading: document.getElementById('state-loading'),
  loadingTitle: document.getElementById('loading-title'),
  loadingSub: document.getElementById('loading-sub'),
  stateEmptyLayers: document.getElementById('state-empty-layers'),
  stateError: document.getElementById('state-error'),
  errorReason: document.getElementById('error-reason'),
  btnRetry3d: document.getElementById('btn-retry-3d'),
  fallbackIntro: document.getElementById('fallback-intro'),
  errorFallbackScenarios: document.getElementById('error-fallback-scenarios'),
  srAnnouncer: document.getElementById('sr-announcer'),
};

const perHouseState = {
  klender: {
    scenarioIndex: 0,
    cameraPreset: 'overview',
    sunTime: 'afternoon',
    paintPalette: null,
  },
  bekasi: {
    scenarioIndex: 0,
    cameraPreset: 'overview',
    sunTime: 'afternoon',
    paintPalette: 'original3d',
  },
};

const state = {
  houseId: resolveHouseIdFromUrl(),
  scenarioIndex: 0,
  cameraPreset: 'overview',
  sunTime: 'afternoon',
  paintPalette: 'original3d',
  isPaused: REDUCED_MOTION_MEDIA.matches,
  isDark: readSavedTheme() === 'dark',
  xrayEnabled: true,
  xrayAutoEnabledBySideView: false,
  layers: {
    roof: true,
    ceiling: true,
    floor2: true,
    floor1: true,
    context: true,
    labels: true,
  },
  activeSheet: null,
  sheetTriggerEl: null,
  releaseFocusTrap: null,
};

let activeData = {
  SCENARIOS: [],
  CAMERA_PRESETS: {},
  SUN_TIMES: {},
};

let sceneCtx = null;
let loadToken = 0;
let scenarioTabKeydownBound = false;

function getHouseMeta(houseId = state.houseId) {
  return HOUSES[houseId] || HOUSES.klender;
}

function readSavedTheme() {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveTheme(mode) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage failures in restricted browser modes.
  }
}

function syncUrlWithHouse(houseId, { push = false } = {}) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.delete('house');
    if (houseId === 'klender' && !url.searchParams.has('rumah')) {
      return;
    }
    url.searchParams.set('rumah', houseId);
    const fn = push ? 'pushState' : 'replaceState';
    window.history[fn]({ houseId }, '', url.toString());
  } catch {
    // Ignore history errors on file:// or restricted origins.
  }
}

function announce(message) {
  if (!dom.srAnnouncer) return;
  dom.srAnnouncer.textContent = '';
  requestAnimationFrame(() => {
    dom.srAnnouncer.textContent = message;
  });
}

function formatIndex(idx) {
  return String(idx + 1).padStart(2, '0');
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function buildHouseSwitcher() {
  if (!dom.houseSwitcher) return;
  dom.houseSwitcher.textContent = '';

  HOUSE_ORDER.forEach((id) => {
    const house = HOUSES[id];
    const btn = createEl('button', 'house-switch-btn');
    btn.type = 'button';
    btn.dataset.houseId = house.id;
    btn.setAttribute('aria-pressed', String(house.id === state.houseId));

    const name = createEl('span', 'house-switch-name', house.shortName);
    const meta = createEl('span', 'house-switch-meta', house.statusBadge);
    btn.append(name, meta);

    btn.addEventListener('click', () => {
      if (state.houseId !== house.id) {
        switchHouse(house.id, { updateHistory: true });
      }
    });

    dom.houseSwitcher.appendChild(btn);
  });
}

function syncHouseSwitcherUI() {
  if (!dom.houseSwitcher) return;
  dom.houseSwitcher.querySelectorAll('[data-house-id]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.houseId === state.houseId));
  });
}

function syncHouseChromeUI() {
  const house = getHouseMeta();

  document.title = house.pageTitle;
  dom.datumDimensions.textContent = house.datumDimensions;
  dom.datumElevation.textContent = house.datumElevation;
  dom.appDatum.setAttribute('aria-label', house.datumAriaLabel);
  dom.canvasMount.setAttribute('aria-label', house.canvasAriaLabel);
  dom.loadingTitle.textContent = `Memuat model 3D ${house.fullName}...`;
  dom.loadingSub.textContent = house.loadingSub;
  if (dom.shortcutMaxKey) {
    dom.shortcutMaxKey.textContent = String(house.scenarioCount);
  }

  dom.stageCompass.textContent = '';
  house.compass.forEach((item) => {
    const cls = item.hideNarrow ? 'compass-datum compass-datum-secondary' : 'compass-datum';
    const span = createEl('span', cls);
    const strong = createEl('strong', '', item.dir);
    span.append(strong, document.createTextNode(` ${item.label}`));
    dom.stageCompass.appendChild(span);
  });

  dom.legendList.textContent = '';
  house.legend.forEach((entry) => {
    const li = createEl('li', 'legend-item');
    const swatch = createEl('span', `legend-swatch ${entry.swatch}`);
    swatch.setAttribute('aria-hidden', 'true');
    const copy = createEl('div', 'legend-copy');
    const name = createEl('span', 'legend-name', entry.name);
    const desc = createEl('span', 'legend-desc', entry.desc);
    copy.append(name, desc);
    li.append(swatch, copy);
    dom.legendList.appendChild(li);
  });

  const showPaint = Boolean(house.supportsPaintToggle);
  dom.paintControlBlock.hidden = !showPaint;
  dom.btnPaintMobile.hidden = !showPaint;

  syncHouseSwitcherUI();
  syncPaintUI();
}

function syncPaintUI() {
  const house = getHouseMeta();
  if (!house.supportsPaintToggle) return;

  const isRecommended = state.paintPalette === 'recommended';

  dom.paintButtons.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.paintPalette === state.paintPalette));
  });

  if (dom.paintHelperText) {
    dom.paintHelperText.textContent = isRecommended
      ? 'Cat terang reflektif (putih gading / abu muda) memantulkan radiasi sore Barat dan siang Utara sambil tetap mempertahankan aksen kayu WPC.'
      : 'Palet abu gelap sesuai foto 3D menyerap radiasi matahari sore Barat dan siang Utara lebih kuat dibanding cat terang reflektif.';
  }

  if (dom.btnPaintMobile) {
    dom.btnPaintMobile.setAttribute('aria-pressed', String(isRecommended));
    dom.btnPaintMobile.setAttribute(
      'aria-label',
      isRecommended
        ? 'Cat eksterior saat ini Saran Adem. Ketuk untuk bandingkan dengan Cat 3D Gelap'
        : 'Cat eksterior saat ini Cat 3D Gelap. Ketuk untuk bandingkan dengan Saran Adem'
    );
  }
  if (dom.mobilePaintSwatch) {
    dom.mobilePaintSwatch.classList.toggle('paint-swatch-light', isRecommended);
    dom.mobilePaintSwatch.classList.toggle('paint-swatch-dark', !isRecommended);
  }
  if (dom.mobilePaintLabel) {
    dom.mobilePaintLabel.textContent = isRecommended ? 'Cat: Saran Adem' : 'Cat: 3D Gelap';
  }
}

function setPaintPalette(mode, { announceChange = true } = {}) {
  const house = getHouseMeta();
  if (!house.supportsPaintToggle) return;

  const normalized = mode === 'recommended' ? 'recommended' : 'original3d';
  state.paintPalette = normalized;
  perHouseState[state.houseId].paintPalette = normalized;
  syncPaintUI();

  if (sceneCtx) {
    if (sceneCtx.houseModel && typeof sceneCtx.houseModel.setPaintPalette === 'function') {
      sceneCtx.houseModel.setPaintPalette(normalized);
    }
    if (sceneCtx.simulation && typeof sceneCtx.simulation.setPaintPalette === 'function') {
      sceneCtx.simulation.setPaintPalette(normalized);
    }
  }

  if (announceChange) {
    announce(
      normalized === 'recommended'
        ? 'Warna cat eksterior: Saran Adem (terang reflektif)'
        : 'Warna cat eksterior: Sesuai 3D (abu gelap)'
    );
  }
}

function buildScenarioTabs() {
  const house = getHouseMeta();
  const scenarios = activeData.SCENARIOS;
  dom.scenarioTablist.textContent = '';
  dom.scenarioTablist.dataset.count = String(scenarios.length);

  scenarios.forEach((scenario, idx) => {
    const classNames = ['scenario-tab'];
    if (scenario.isRecommended) classNames.push('scenario-tab-recommended');
    if (house.useBaselineSpan && idx === 0) classNames.push('scenario-tab-baseline');

    const btn = createEl('button', classNames.join(' '));
    btn.type = 'button';
    btn.id = `tab-scenario-${idx}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-controls', 'explanation-panel');
    btn.setAttribute('aria-selected', String(idx === state.scenarioIndex));
    btn.tabIndex = idx === state.scenarioIndex ? 0 : -1;
    btn.dataset.scenarioIndex = String(idx);

    const meta = createEl('span', 'scenario-tab-meta');
    const num = createEl('span', 'scenario-tab-index', formatIndex(idx));
    meta.appendChild(num);

    if (scenario.isRecommended) {
      meta.appendChild(document.createTextNode(' '));
      meta.appendChild(createEl('span', 'scenario-tab-rec', 'Saran'));
    }

    const labelMobile = createEl(
      'span',
      'scenario-tab-label-mobile',
      scenario.mobileLabel || scenario.shortLabel
    );
    const labelFull = createEl('span', 'scenario-tab-label-full', scenario.shortLabel);

    btn.append(meta, document.createTextNode(' '), labelMobile, labelFull);

    if (house.useBaselineSpan && idx === 0) {
      btn.appendChild(createEl('span', 'scenario-tab-baseline-note', 'Baseline Prediksi'));
    }

    btn.addEventListener('click', () => selectScenario(idx, { moveCamera: true }));
    dom.scenarioTablist.appendChild(btn);
  });

  if (!scenarioTabKeydownBound) {
    scenarioTabKeydownBound = true;
    dom.scenarioTablist.addEventListener('keydown', (event) => {
      const tabs = [...dom.scenarioTablist.querySelectorAll('[role="tab"]')];
      const current = tabs.indexOf(document.activeElement);
      if (current === -1) return;

      let next = current;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        next = (current + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        next = (current - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        next = 0;
      } else if (event.key === 'End') {
        next = tabs.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      tabs[next].focus();
      selectScenario(next, { moveCamera: true });
    });
  }
}

function buildCameraControls() {
  const presets = Object.values(activeData.CAMERA_PRESETS);
  dom.cameraDesktop.textContent = '';
  dom.cameraMobile.textContent = '';

  presets.forEach((preset) => {
    const desktopBtn = createEl('button', 'hud-btn', preset.label);
    desktopBtn.type = 'button';
    desktopBtn.dataset.cameraPreset = preset.id;
    desktopBtn.setAttribute('aria-pressed', String(preset.id === state.cameraPreset));
    desktopBtn.addEventListener('click', () => selectCameraPreset(preset.id));
    dom.cameraDesktop.appendChild(desktopBtn);

    const mobileBtn = createEl('button', 'preset-btn', preset.label);
    mobileBtn.type = 'button';
    mobileBtn.dataset.cameraPreset = preset.id;
    mobileBtn.setAttribute('aria-pressed', String(preset.id === state.cameraPreset));
    mobileBtn.addEventListener('click', () => {
      selectCameraPreset(preset.id);
      if (state.activeSheet === 'controls') closeSheet(false);
    });
    dom.cameraMobile.appendChild(mobileBtn);
  });
}

function buildSunControls() {
  const times = Object.values(activeData.SUN_TIMES);
  dom.sunDesktop.textContent = '';
  dom.sunMobile.textContent = '';

  times.forEach((sun) => {
    const desktopBtn = createEl('button', 'hud-btn', sun.label);
    desktopBtn.type = 'button';
    desktopBtn.dataset.sunTime = sun.id;
    desktopBtn.setAttribute('aria-pressed', String(sun.id === state.sunTime));
    desktopBtn.setAttribute('aria-label', `Matahari ${sun.label} (${sun.timeLabel})`);
    desktopBtn.addEventListener('click', () => selectSunTime(sun.id));
    dom.sunDesktop.appendChild(desktopBtn);

    const mobileBtn = createEl('button', 'preset-btn', sun.label);
    mobileBtn.type = 'button';
    mobileBtn.dataset.sunTime = sun.id;
    mobileBtn.setAttribute('aria-pressed', String(sun.id === state.sunTime));
    mobileBtn.setAttribute('aria-label', `Matahari ${sun.label} (${sun.timeLabel})`);
    mobileBtn.addEventListener('click', () => selectSunTime(sun.id));
    dom.sunMobile.appendChild(mobileBtn);
  });
}

function getStatusTagClass(scenario) {
  if (scenario.isRecommended) return 'status-tag status-tag-recommended';
  if (scenario.index === 0) return 'status-tag status-tag-critical';
  return 'status-tag';
}

function buildCostEstimateBlock(costEstimate, { headingTag = 'h3', isFallback = false } = {}) {
  if (!costEstimate) return null;

  const section = createEl(
    'section',
    isFallback ? 'cost-block cost-block-fallback' : 'cost-block'
  );
  section.setAttribute('aria-label', 'Estimasi biaya');

  const header = createEl('div', 'cost-header');
  const heading = createEl(headingTag, 'cost-heading', 'Estimasi Biaya');
  const range = createEl('span', 'cost-range', costEstimate.range || '');
  header.append(heading, range);
  section.appendChild(header);

  if (costEstimate.basisNote) {
    section.appendChild(createEl('p', 'cost-basis', costEstimate.basisNote));
  }

  if (Array.isArray(costEstimate.items) && costEstimate.items.length > 0) {
    const dl = createEl('dl', 'cost-breakdown');
    costEstimate.items.forEach((item) => {
      const row = createEl('div', 'cost-row');
      const dt = createEl('dt', 'cost-item-label', item.label);
      const dd = createEl('dd', 'cost-item-value', item.estimate);
      row.append(dt, dd);
      dl.appendChild(row);
    });
    section.appendChild(dl);
  }

  if (costEstimate.runningCost) {
    const running = createEl('p', 'cost-running');
    const runLabel = createEl('span', 'cost-running-label', 'Operasional: ');
    running.append(runLabel, document.createTextNode(costEstimate.runningCost));
    section.appendChild(running);
  }

  return section;
}

function renderScenarioExplanation(scenario) {
  if (!scenario) return;
  const totalCount = activeData.SCENARIOS.length;
  dom.scenarioContent.textContent = '';

  const metaRow = createEl('div', 'scenario-meta-row');
  const statusTag = createEl('span', getStatusTagClass(scenario), scenario.statusTag);
  const indexDatum = createEl(
    'span',
    'scenario-index-datum',
    `${formatIndex(scenario.index)} / ${formatIndex(totalCount - 1)}`
  );
  metaRow.append(statusTag, indexDatum);

  const title = createEl('h2', 'scenario-title', scenario.title);
  const summary = createEl('p', 'scenario-summary', scenario.summary);
  const costBlock = buildCostEstimateBlock(scenario.costEstimate, { headingTag: 'h3' });
  const pointsHeading = createEl('h3', 'points-heading', scenario.pointsTitle);

  const pointsList = createEl('ol', 'points-list');
  scenario.points.forEach((pt, idx) => {
    const li = createEl('li', 'point-row');
    const num = createEl('span', 'point-num', formatIndex(idx));
    const copy = createEl('div', 'point-copy');
    const heading = createEl('span', 'point-heading', pt.heading);
    const detail = createEl('p', 'point-detail', pt.detail);
    copy.append(heading, detail);
    li.append(num, copy);
    pointsList.appendChild(li);
  });

  const tradeoffBox = createEl('div', 'tradeoff-box');
  const tradeoffLabel = createEl('p', 'tradeoff-label', 'Catatan & Batasan');
  const tradeoffText = createEl('p', 'tradeoff-text', scenario.tradeoff);
  tradeoffBox.append(tradeoffLabel, tradeoffText);

  dom.scenarioContent.append(metaRow, title, summary);
  if (costBlock) dom.scenarioContent.appendChild(costBlock);
  dom.scenarioContent.append(pointsHeading, pointsList, tradeoffBox);

  dom.mobileScenarioPreview.textContent = scenario.title;
  if (dom.mobileScenarioRec) {
    dom.mobileScenarioRec.textContent = scenario.isRecommended ? scenario.statusTag : '';
    dom.mobileScenarioRec.hidden = !scenario.isRecommended;
  }
  dom.sheetScenarioDatum.textContent = `${formatIndex(scenario.index)} / ${formatIndex(totalCount - 1)}`;
  dom.explanationPanel.setAttribute('aria-labelledby', `tab-scenario-${scenario.index}`);
}

function renderErrorFallbackScenarios() {
  const house = getHouseMeta();
  if (dom.fallbackIntro) {
    dom.fallbackIntro.textContent = `Ringkasan diagnosis ${house.fullName}, seluruh tingkat solusi, dan estimasi biaya tetap tersedia lengkap di bawah ini:`;
  }
  dom.errorFallbackScenarios.textContent = '';

  activeData.SCENARIOS.forEach((scenario) => {
    const article = createEl('article', 'fallback-card');
    const head = createEl('div', 'fallback-card-head');
    const title = createEl('h3', 'fallback-card-title', scenario.title);
    const tag = createEl('span', getStatusTagClass(scenario), scenario.statusTag);
    head.append(title, tag);

    const summary = createEl('p', 'fallback-card-summary', scenario.summary);
    const costBlock = buildCostEstimateBlock(scenario.costEstimate, {
      headingTag: 'h4',
      isFallback: true,
    });
    const ul = createEl('ul', 'fallback-card-points');
    scenario.points.forEach((pt) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = `${pt.heading}: `;
      li.append(strong, document.createTextNode(pt.detail));
      ul.appendChild(li);
    });

    article.append(head, summary);
    if (costBlock) article.appendChild(costBlock);
    article.appendChild(ul);
    dom.errorFallbackScenarios.appendChild(article);
  });
}

function syncSunUI() {
  const sun = activeData.SUN_TIMES[state.sunTime] || activeData.SUN_TIMES.afternoon;
  if (!sun) return;
  document.querySelectorAll('[data-sun-time]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.sunTime === state.sunTime));
  });
  dom.solarTimeDatum.textContent = `${sun.label} (${sun.timeLabel})`;
  dom.solarTimeMobileDatum.textContent = sun.timeLabel;
  dom.solarNoteText.textContent = sun.heatNote;
}

function syncCameraUI() {
  document.querySelectorAll('[data-camera-preset]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.cameraPreset === state.cameraPreset));
  });
}

function syncPlayUI() {
  dom.playButtons.forEach((btn) => {
    const iconPause = btn.querySelector('.icon-pause');
    const iconPlay = btn.querySelector('.icon-play');
    const textEl = btn.querySelector('.play-text');

    btn.setAttribute('aria-pressed', String(state.isPaused));
    btn.setAttribute(
      'aria-label',
      state.isPaused ? 'Putar animasi aliran udara' : 'Jeda animasi aliran udara'
    );

    if (iconPause) iconPause.toggleAttribute('hidden', state.isPaused);
    if (iconPlay) iconPlay.toggleAttribute('hidden', !state.isPaused);
    if (textEl) textEl.textContent = state.isPaused ? 'Putar animasi' : 'Jeda';
  });
}

function syncThemeUI() {
  dom.root.dataset.theme = state.isDark ? 'dark' : 'light';
  dom.btnThemeToggle.setAttribute('aria-pressed', String(state.isDark));
  dom.btnThemeToggle.setAttribute(
    'aria-label',
    state.isDark ? 'Ubah ke tema terang' : 'Ubah ke tema gelap'
  );
  dom.themeLabel.textContent = state.isDark ? 'Terang' : 'Gelap';
  dom.iconThemeDark.toggleAttribute('hidden', state.isDark);
  dom.iconThemeLight.toggleAttribute('hidden', !state.isDark);
}

function syncLayersUI() {
  dom.layerCheckboxes.forEach((input) => {
    const name = input.dataset.layer;
    input.checked = Boolean(state.layers[name]);
  });

  const allBuildingHidden = BUILDING_LAYERS.every((name) => !state.layers[name]);
  dom.stateEmptyLayers.hidden = !allBuildingHidden;
}

function syncXrayUI() {
  dom.toggleXray.checked = state.xrayEnabled;
}

function setXRay(enabled, { automatic = false } = {}) {
  state.xrayEnabled = Boolean(enabled);
  state.xrayAutoEnabledBySideView = automatic && state.xrayEnabled;
  syncXrayUI();
  if (sceneCtx && sceneCtx.houseModel) {
    sceneCtx.houseModel.setXRayMode(state.xrayEnabled);
  }
}

function selectScenario(index, { moveCamera = true } = {}) {
  const scenarios = activeData.SCENARIOS;
  if (scenarios.length === 0) return;

  const clamped = Math.max(0, Math.min(scenarios.length - 1, Number(index) || 0));
  state.scenarioIndex = clamped;
  perHouseState[state.houseId].scenarioIndex = clamped;
  const scenario = scenarios[clamped];

  dom.scenarioTablist.querySelectorAll('[role="tab"]').forEach((tab, idx) => {
    const active = idx === clamped;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });

  renderScenarioExplanation(scenario);

  if (getHouseMeta().supportsPaintToggle && scenario.defaultPaint) {
    setPaintPalette(scenario.defaultPaint, { announceChange: false });
  }

  if (sceneCtx) {
    if (sceneCtx.houseModel) {
      sceneCtx.houseModel.applyScenarioStructure(clamped);
    }
    if (sceneCtx.simulation) {
      sceneCtx.simulation.setScenario(clamped);
    }
  }

  if (moveCamera && scenario.cameraPreset && activeData.CAMERA_PRESETS[scenario.cameraPreset]) {
    selectCameraPreset(scenario.cameraPreset, { silent: true, allowAutoXray: false });
  }

  announce(`Skenario aktif: ${scenario.title}`);
}

function selectCameraPreset(
  presetId,
  { silent = false, instant = false, allowAutoXray = true } = {}
) {
  const preset = activeData.CAMERA_PRESETS[presetId];
  if (!preset) return;

  state.cameraPreset = preset.id;
  perHouseState[state.houseId].cameraPreset = preset.id;
  syncCameraUI();

  if (preset.id === 'sideXray') {
    if (allowAutoXray && !state.xrayEnabled) {
      setXRay(true, { automatic: true });
    }
  } else if (state.xrayAutoEnabledBySideView) {
    setXRay(false, { automatic: false });
  }

  if (sceneCtx) {
    transitionCameraTo(preset, instant);
  }

  if (!silent) {
    announce(`Sudut kamera: ${preset.label}`);
  }
}

function selectSunTime(sunKey) {
  if (!activeData.SUN_TIMES[sunKey]) return;
  state.sunTime = sunKey;
  perHouseState[state.houseId].sunTime = sunKey;
  syncSunUI();

  if (sceneCtx) {
    applySceneSun(sunKey);
    if (sceneCtx.simulation) {
      sceneCtx.simulation.setSunTime(sunKey);
    }
  }

  const sun = activeData.SUN_TIMES[sunKey];
  announce(`Waktu matahari: ${sun.label}, ${sun.timeLabel}`);
}

function togglePause() {
  state.isPaused = !state.isPaused;
  syncPlayUI();
  if (sceneCtx && sceneCtx.simulation) {
    sceneCtx.simulation.setPaused(state.isPaused);
  }
  announce(state.isPaused ? 'Animasi aliran udara dijeda' : 'Animasi aliran udara diputar');
}

function toggleTheme() {
  state.isDark = !state.isDark;
  saveTheme(state.isDark ? 'dark' : 'light');
  syncThemeUI();

  if (sceneCtx) {
    applySceneTheme(state.isDark);
    if (sceneCtx.houseModel) sceneCtx.houseModel.setTheme(state.isDark);
    if (sceneCtx.simulation) sceneCtx.simulation.setTheme(state.isDark);
  }

  announce(state.isDark ? 'Tema gelap aktif' : 'Tema terang aktif');
}

function setLayer(name, visible) {
  if (!(name in state.layers)) return;
  state.layers[name] = Boolean(visible);
  syncLayersUI();

  if (sceneCtx && sceneCtx.houseModel) {
    sceneCtx.houseModel.setLayerVisibility(name, state.layers[name]);
  }
}

function restoreAllLayers() {
  ALL_LAYERS.forEach((name) => {
    state.layers[name] = true;
    if (sceneCtx && sceneCtx.houseModel) {
      sceneCtx.houseModel.setLayerVisibility(name, true);
    }
  });
  syncLayersUI();
  announce('Semua lapisan bangunan ditampilkan kembali');
}

function trapFocus(container, onClose) {
  const selector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const getFocusable = () =>
    [...container.querySelectorAll(selector)].filter((el) => el.offsetParent !== null);

  function onKeydown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;

    const items = getFocusable();
    if (items.length === 0) return;

    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  container.addEventListener('keydown', onKeydown);
  const initial = getFocusable();
  if (initial.length > 0) initial[0].focus();

  return () => container.removeEventListener('keydown', onKeydown);
}

function openSheet(name, triggerEl) {
  if (!MOBILE_MEDIA.matches) return;

  if (state.activeSheet === name) {
    closeSheet(true);
    return;
  }

  if (state.activeSheet) {
    closeSheet(false);
  }

  const targetEl = name === 'explanation' ? dom.explanationPanel : dom.controlsSheet;
  state.activeSheet = name;
  state.sheetTriggerEl = triggerEl;

  targetEl.inert = false;
  targetEl.classList.add('is-open');
  dom.sheetBackdrop.hidden = false;

  dom.btnOpenExplanation.setAttribute('aria-expanded', String(name === 'explanation'));
  dom.btnOpenControls.setAttribute('aria-expanded', String(name === 'controls'));

  state.releaseFocusTrap = trapFocus(targetEl, () => closeSheet(true));
}

function closeSheet(restoreFocus = true) {
  if (!state.activeSheet) return;

  const triggerEl = state.sheetTriggerEl;

  if (state.releaseFocusTrap) {
    state.releaseFocusTrap();
    state.releaseFocusTrap = null;
  }

  dom.explanationPanel.classList.remove('is-open');
  dom.controlsSheet.classList.remove('is-open');
  dom.sheetBackdrop.hidden = true;

  if (MOBILE_MEDIA.matches) {
    dom.explanationPanel.inert = true;
    dom.controlsSheet.inert = true;
  }

  dom.btnOpenExplanation.setAttribute('aria-expanded', 'false');
  dom.btnOpenControls.setAttribute('aria-expanded', 'false');

  state.activeSheet = null;
  state.sheetTriggerEl = null;

  if (restoreFocus && triggerEl) {
    triggerEl.focus();
  }
}

function syncSheetInertForViewport() {
  if (MOBILE_MEDIA.matches) {
    dom.explanationPanel.inert = state.activeSheet !== 'explanation';
    dom.controlsSheet.inert = state.activeSheet !== 'controls';
  } else {
    if (state.activeSheet) {
      closeSheet(false);
    }
    dom.explanationPanel.inert = false;
    dom.controlsSheet.inert = false;
  }
}

function cancelCameraTransition() {
  if (sceneCtx) {
    sceneCtx.cameraTransition = null;
  }
}

function transitionCameraTo(preset, instant = false) {
  if (!sceneCtx || !preset) return;
  const { THREE, camera, controls } = sceneCtx;
  const endPos = new THREE.Vector3(...preset.position);
  const endTarget = new THREE.Vector3(...preset.target);

  if (instant || REDUCED_MOTION_MEDIA.matches) {
    sceneCtx.cameraTransition = null;
    camera.position.copy(endPos);
    controls.target.copy(endTarget);
    controls.update();
    return;
  }

  sceneCtx.cameraTransition = {
    startPos: camera.position.clone(),
    endPos,
    startTarget: controls.target.clone(),
    endTarget,
    elapsed: 0,
    duration: 0.65,
  };
}

function applySceneTheme(isDark) {
  if (!sceneCtx) return;
  const { THREE, scene, lights } = sceneCtx;

  const bgHex = isDark ? 0x141312 : 0xefece4;
  scene.background = new THREE.Color(bgHex);
  if (scene.fog) {
    scene.fog.color.setHex(bgHex);
  }

  if (isDark) {
    lights.hemi.color.setHex(0x4b5c74);
    lights.hemi.groundColor.setHex(0x211d19);
    lights.hemi.intensity = 0.72;
    lights.fill.color.setHex(0x829ec0);
    lights.fill.intensity = 0.34;
  } else {
    lights.hemi.color.setHex(0xfffaf0);
    lights.hemi.groundColor.setHex(0xc8bca8);
    lights.hemi.intensity = 0.95;
    lights.fill.color.setHex(0xdce8f4);
    lights.fill.intensity = 0.38;
  }

  applySceneSun(state.sunTime);
}

function applySceneSun(sunKey) {
  if (!sceneCtx) return;
  const { THREE, lights } = sceneCtx;
  const sun = activeData.SUN_TIMES[sunKey] || activeData.SUN_TIMES.afternoon;
  if (!sun) return;

  const cfg = getHouseMeta().sceneConfig;
  const dir = new THREE.Vector3(...sun.direction).normalize().multiplyScalar(cfg.sunDistance);

  lights.sun.position.set(dir.x, Math.max(dir.y, 7.5), dir.z - 0.5);
  lights.sun.color.setHex(sun.color);
  lights.sun.intensity = state.isDark ? sun.intensity * 0.84 : sun.intensity;
}

function applyHouseSceneConfig() {
  if (!sceneCtx) return;
  const { scene, controls, lights } = sceneCtx;
  const cfg = getHouseMeta().sceneConfig;

  if (scene.fog) {
    scene.fog.near = cfg.fogNear;
    scene.fog.far = cfg.fogFar;
  }

  controls.minDistance = cfg.minDistance;
  controls.maxDistance = cfg.maxDistance;

  lights.sun.shadow.camera.left = -cfg.shadowExtent;
  lights.sun.shadow.camera.right = cfg.shadowExtent;
  lights.sun.shadow.camera.top = cfg.shadowExtent;
  lights.sun.shadow.camera.bottom = -cfg.shadowExtent;
  lights.sun.shadow.camera.far = cfg.shadowFar;
  lights.sun.shadow.camera.updateProjectionMatrix();
  lights.sun.target.position.set(...cfg.sunTarget);
  lights.sun.target.updateMatrixWorld();
}

function resizeRenderer() {
  if (!sceneCtx) return;
  const width = dom.canvasMount.clientWidth;
  const height = dom.canvasMount.clientHeight;
  if (width === 0 || height === 0) return;

  const aspect = width / height;
  // Widen vertical FOV on tall phone viewports so the full house width stays inside the frame.
  sceneCtx.camera.fov = aspect < 0.85 ? Math.min(58, 42 / Math.pow(aspect / 0.85, 0.36)) : 42;
  sceneCtx.camera.aspect = aspect;
  sceneCtx.camera.updateProjectionMatrix();
  sceneCtx.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  sceneCtx.renderer.setSize(width, height, false);
}

function disposeObjectTree(rootObj) {
  if (!rootObj) return;
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();

  rootObj.traverse((node) => {
    if (node.geometry) geometries.add(node.geometry);
    if (node.material) {
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      mats.forEach((mat) => {
        if (!mat) return;
        materials.add(mat);
        for (const value of Object.values(mat)) {
          if (value && value.isTexture) textures.add(value);
        }
      });
    }
  });

  geometries.forEach((g) => g.dispose());
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
}

function clearActiveHouseFromScene() {
  if (!sceneCtx) return;
  const { scene } = sceneCtx;

  if (sceneCtx.houseModel && sceneCtx.houseModel.group) {
    scene.remove(sceneCtx.houseModel.group);
    disposeObjectTree(sceneCtx.houseModel.group);
    sceneCtx.houseModel = null;
  }

  if (sceneCtx.simulation && sceneCtx.simulation.group) {
    scene.remove(sceneCtx.simulation.group);
    disposeObjectTree(sceneCtx.simulation.group);
    sceneCtx.simulation = null;
  }
}

function disposeScene() {
  if (!sceneCtx) return;
  clearActiveHouseFromScene();

  if (sceneCtx.rafId !== null) {
    cancelAnimationFrame(sceneCtx.rafId);
  }
  if (sceneCtx.resizeObserver) {
    sceneCtx.resizeObserver.disconnect();
  }
  if (sceneCtx.controls) {
    sceneCtx.controls.dispose();
  }
  if (sceneCtx.renderer) {
    sceneCtx.renderer.dispose();
    if (sceneCtx.renderer.domElement && sceneCtx.renderer.domElement.parentNode) {
      sceneCtx.renderer.domElement.parentNode.removeChild(sceneCtx.renderer.domElement);
    }
  }
  sceneCtx = null;
}

function showErrorState(reasonText) {
  dom.stateLoading.hidden = true;
  dom.stateEmptyLayers.hidden = true;
  dom.errorReason.textContent =
    reasonText ||
    'Browser atau perangkat ini tidak mendukung WebGL, atau modul 3D gagal dimuat.';
  dom.stateError.hidden = false;
  announce('Model 3D tidak dapat dimuat. Ringkasan teks diagnosis tetap ditampilkan.');
}

function supportsWebGL() {
  try {
    const testCanvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

async function ensureRendererReady() {
  if (sceneCtx) return sceneCtx;

  const [THREE, controlsMod] = await Promise.all([
    import('three'),
    import('three/addons/controls/OrbitControls.js'),
  ]);
  const { OrbitControls } = controlsMod;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  if ('SRGBColorSpace' in THREE) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  dom.canvasMount.textContent = '';
  dom.canvasMount.appendChild(renderer.domElement);

  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    showErrorState('Konteks WebGL terputus oleh sistem grafis perangkat.');
  });

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xefece4, 30, 74);

  const width = dom.canvasMount.clientWidth || window.innerWidth;
  const height = dom.canvasMount.clientHeight || window.innerHeight;
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 160);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 4.5;
  controls.maxDistance = 32;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_PAN,
  };
  controls.addEventListener('start', cancelCameraTransition);

  const hemiLight = new THREE.HemisphereLight(0xfffaf0, 0xc8bca8, 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffa657, 1.45);
  sunLight.castShadow = true;
  const shadowSize = MOBILE_MEDIA.matches ? 1024 : 2048;
  sunLight.shadow.mapSize.set(shadowSize, shadowSize);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 55;
  sunLight.shadow.camera.left = -13;
  sunLight.shadow.camera.right = 13;
  sunLight.shadow.camera.top = 13;
  sunLight.shadow.camera.bottom = -13;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.03;
  sunLight.target.position.set(0, 3.2, -0.5);
  scene.add(sunLight, sunLight.target);

  const fillLight = new THREE.DirectionalLight(0xdce8f4, 0.38);
  fillLight.position.set(-10, 8, -10);
  scene.add(fillLight);

  sceneCtx = {
    THREE,
    renderer,
    scene,
    camera,
    controls,
    houseModel: null,
    simulation: null,
    lights: { hemi: hemiLight, sun: sunLight, fill: fillLight },
    resizeObserver: null,
    rafId: null,
    cameraTransition: null,
    clock: new THREE.Clock(),
  };

  resizeRenderer();
  const resizeObserver = new ResizeObserver(() => resizeRenderer());
  resizeObserver.observe(dom.canvasMount);
  sceneCtx.resizeObserver = resizeObserver;

  const animate = () => {
    if (!sceneCtx) return;
    sceneCtx.rafId = requestAnimationFrame(animate);
    if (document.hidden) return;

    const dt = Math.min(sceneCtx.clock.getDelta(), 0.05);

    if (sceneCtx.cameraTransition) {
      const tr = sceneCtx.cameraTransition;
      tr.elapsed += dt;
      const progress = Math.min(tr.elapsed / tr.duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      camera.position.lerpVectors(tr.startPos, tr.endPos, eased);
      controls.target.lerpVectors(tr.startTarget, tr.endTarget, eased);

      if (progress >= 1) {
        sceneCtx.cameraTransition = null;
      }
    }

    controls.update();
    if (!state.isPaused && sceneCtx.houseModel && typeof sceneCtx.houseModel.update === 'function') {
      sceneCtx.houseModel.update(dt);
    }
    if (sceneCtx.simulation) {
      sceneCtx.simulation.update(dt);
    }
    renderer.render(scene, camera);
  };

  animate();
  return sceneCtx;
}

async function mountActiveHouse({ instantCamera = true } = {}) {
  const token = ++loadToken;
  const house = getHouseMeta();
  const saved = perHouseState[house.id];

  state.scenarioIndex = saved.scenarioIndex;
  state.cameraPreset = saved.cameraPreset;
  state.sunTime = saved.sunTime;
  state.paintPalette = saved.paintPalette || 'original3d';
  state.xrayAutoEnabledBySideView = false;

  syncHouseChromeUI();
  dom.stateError.hidden = true;
  dom.stateLoading.hidden = false;

  if (!supportsWebGL()) {
    try {
      const scenMod = await house.loadScenariosOnly();
      if (token !== loadToken) return;
      activeData = {
        SCENARIOS: scenMod.SCENARIOS,
        CAMERA_PRESETS: scenMod.CAMERA_PRESETS,
        SUN_TIMES: scenMod.SUN_TIMES,
      };
      buildScenarioTabs();
      buildCameraControls();
      buildSunControls();
      renderScenarioExplanation(activeData.SCENARIOS[state.scenarioIndex]);
      syncSunUI();
      syncCameraUI();
      renderErrorFallbackScenarios();
    } catch {
      // Keep fallback box visible even if scenario module fails.
    }
    showErrorState('WebGL tidak aktif atau tidak didukung pada browser dan perangkat ini.');
    return;
  }

  try {
    const [ctx, mod] = await Promise.all([ensureRendererReady(), house.loadModules()]);
    if (token !== loadToken) return;

    activeData = {
      SCENARIOS: mod.SCENARIOS,
      CAMERA_PRESETS: mod.CAMERA_PRESETS,
      SUN_TIMES: mod.SUN_TIMES,
    };

    state.scenarioIndex = Math.max(0, Math.min(activeData.SCENARIOS.length - 1, state.scenarioIndex));
    if (!activeData.CAMERA_PRESETS[state.cameraPreset]) {
      state.cameraPreset = Object.keys(activeData.CAMERA_PRESETS)[0];
    }
    if (!activeData.SUN_TIMES[state.sunTime]) {
      state.sunTime = 'afternoon';
    }

    buildScenarioTabs();
    buildCameraControls();
    buildSunControls();
    renderErrorFallbackScenarios();
    renderScenarioExplanation(activeData.SCENARIOS[state.scenarioIndex]);
    syncSunUI();
    syncCameraUI();
    syncPaintUI();

    clearActiveHouseFromScene();
    applyHouseSceneConfig();

    const houseModel = mod.createHouseModel(ctx.THREE);
    if (houseModel.group && !houseModel.group.parent) {
      ctx.scene.add(houseModel.group);
    }

    const simulation = mod.createAirflowSimulation(ctx.THREE, ctx.scene);
    if (simulation.group && !simulation.group.parent) {
      ctx.scene.add(simulation.group);
    }

    ctx.houseModel = houseModel;
    ctx.simulation = simulation;

    applySceneTheme(state.isDark);
    houseModel.setTheme(state.isDark);
    simulation.setTheme(state.isDark);

    houseModel.applyScenarioStructure(state.scenarioIndex);
    if (house.supportsPaintToggle) {
      if (typeof houseModel.setPaintPalette === 'function') {
        houseModel.setPaintPalette(state.paintPalette);
      }
      if (typeof simulation.setPaintPalette === 'function') {
        simulation.setPaintPalette(state.paintPalette);
      }
    }
    houseModel.setXRayMode(state.xrayEnabled);
    ALL_LAYERS.forEach((name) => {
      houseModel.setLayerVisibility(name, state.layers[name]);
    });

    simulation.setScenario(state.scenarioIndex);
    simulation.setSunTime(state.sunTime);
    simulation.setPaused(false);
    simulation.update(0.016);
    simulation.setPaused(state.isPaused);

    const initialPreset =
      activeData.CAMERA_PRESETS[state.cameraPreset] || activeData.CAMERA_PRESETS.overview;
    transitionCameraTo(initialPreset, instantCamera);

    dom.stateLoading.hidden = true;
    syncLayersUI();
  } catch (err) {
    if (token !== loadToken) return;
    console.error('Failed to initialize 3D scene:', err);
    try {
      const scenMod = await house.loadScenariosOnly();
      activeData = {
        SCENARIOS: scenMod.SCENARIOS,
        CAMERA_PRESETS: scenMod.CAMERA_PRESETS,
        SUN_TIMES: scenMod.SUN_TIMES,
      };
      renderErrorFallbackScenarios();
    } catch {
      // Ignore secondary fallback load failure.
    }
    showErrorState(
      'Browser atau perangkat ini tidak mendukung WebGL, atau modul 3D gagal dimuat dari jaringan.'
    );
  }
}

async function switchHouse(nextHouseId, { updateHistory = true } = {}) {
  if (!HOUSES[nextHouseId]) return;
  if (state.activeSheet) {
    closeSheet(false);
  }
  state.houseId = nextHouseId;
  if (updateHistory) {
    syncUrlWithHouse(nextHouseId, { push: false });
  }
  await mountActiveHouse({ instantCamera: true });
  announce(`Beralih ke ${getHouseMeta().fullName}`);
}

function bindEvents() {
  dom.btnThemeToggle.addEventListener('click', toggleTheme);

  dom.playButtons.forEach((btn) => {
    btn.addEventListener('click', togglePause);
  });

  dom.paintButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setPaintPalette(btn.dataset.paintPalette);
    });
  });

  if (dom.btnPaintMobile) {
    dom.btnPaintMobile.addEventListener('click', () => {
      const next = state.paintPalette === 'recommended' ? 'original3d' : 'recommended';
      setPaintPalette(next);
    });
  }

  dom.toggleXray.addEventListener('change', (event) => {
    setXRay(event.target.checked, { automatic: false });
    announce(event.target.checked ? 'Mode X-Ray aktif' : 'Mode X-Ray nonaktif');
  });

  dom.layerCheckboxes.forEach((input) => {
    input.addEventListener('change', (event) => {
      setLayer(event.target.dataset.layer, event.target.checked);
    });
  });

  dom.btnResetLayers.addEventListener('click', restoreAllLayers);
  dom.btnShowAllLayers.addEventListener('click', restoreAllLayers);
  dom.btnRetry3d.addEventListener('click', () => {
    disposeScene();
    mountActiveHouse({ instantCamera: true });
  });

  dom.btnOpenExplanation.addEventListener('click', () => {
    openSheet('explanation', dom.btnOpenExplanation);
  });

  dom.btnOpenControls.addEventListener('click', () => {
    openSheet('controls', dom.btnOpenControls);
  });

  document.querySelectorAll('[data-close-sheet]').forEach((btn) => {
    btn.addEventListener('click', () => closeSheet(true));
  });

  dom.sheetBackdrop.addEventListener('click', () => closeSheet(true));

  MOBILE_MEDIA.addEventListener('change', syncSheetInertForViewport);

  REDUCED_MOTION_MEDIA.addEventListener('change', (event) => {
    if (event.matches && !state.isPaused) {
      state.isPaused = true;
      syncPlayUI();
      if (sceneCtx && sceneCtx.simulation) {
        sceneCtx.simulation.setPaused(true);
      }
    }
  });

  window.addEventListener('popstate', () => {
    const resolved = resolveHouseIdFromUrl();
    if (resolved !== state.houseId) {
      switchHouse(resolved, { updateHistory: false });
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const tag = document.activeElement ? document.activeElement.tagName : '';
    const isEditable =
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      (document.activeElement && document.activeElement.isContentEditable);

    if (event.key === 'Escape' && state.activeSheet) {
      event.preventDefault();
      closeSheet(true);
      return;
    }

    if (isEditable) return;

    if (event.key >= '1' && event.key <= '9') {
      const idx = Number(event.key) - 1;
      if (idx < activeData.SCENARIOS.length) {
        event.preventDefault();
        selectScenario(idx, { moveCamera: true });
      }
      return;
    }

    if (event.key === 'p' || event.key === 'P') {
      event.preventDefault();
      togglePause();
      return;
    }

    if (event.key === 'x' || event.key === 'X') {
      event.preventDefault();
      setXRay(!state.xrayEnabled, { automatic: false });
      announce(state.xrayEnabled ? 'Mode X-Ray aktif' : 'Mode X-Ray nonaktif');
      return;
    }

    if (
      event.code === 'Space' &&
      (document.activeElement === document.body ||
        document.activeElement === dom.stageMain ||
        document.activeElement === dom.canvasMount)
    ) {
      event.preventDefault();
      togglePause();
    }
  });
}

function bootstrap() {
  buildHouseSwitcher();
  syncThemeUI();
  syncPlayUI();
  syncXrayUI();
  syncLayersUI();
  syncSheetInertForViewport();
  bindEvents();
  mountActiveHouse({ instantCamera: true });
}

bootstrap();
