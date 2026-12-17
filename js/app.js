import { buildBuiltInStickers } from './sprites.js';
import { FILTERS, drawFilteredFrame } from './filters.js';
import { encodeAnimatedGif } from './gif.js';
import { sound } from './sound.js';

const THEMES = {
  kitty: { mascot: 'ribbon-kitty', frameColor: '#ffb8d9', caption: "KITTY CLUB ★ '98" },
  bunny: { mascot: 'berry-bunny', frameColor: '#ffcce6', caption: "BERRY BUNNY ♥ '98" },
  pup: { mascot: 'cloud-pup', frameColor: '#bde6ff', caption: "CLOUD PUP ★ '98" },
  jester: { mascot: 'jester-bunny', frameColor: '#d8c2ff', caption: "MIDNIGHT ★ '98" },
  pudding: { mascot: 'pudding-pup', frameColor: '#ffe885', caption: "PUDDING POP ★ '98" },
};

const FRAME_PATTERNS = [
  { id: 'gingham', name: 'Gingham' },
  { id: 'polka', name: 'Polka Dot' },
  { id: 'hearts', name: 'Hearts' },
  { id: 'starry', name: 'Starry' },
  { id: 'checker', name: 'Y2K Checker' },
  { id: 'kitty-bows', name: 'Ribbon Bows' },
  { id: 'pixel-lace', name: 'Pixel Lace' },
  { id: 'stripes', name: 'Candy Stripe' },
  { id: 'rainbow', name: 'Pastel Wave' },
  { id: 'cyber-grid', name: 'Cyber Grid' },
  { id: 'leopard', name: 'Y2K Cheetah' },
  { id: 'solid', name: 'Pastel' },
];

const FRAME_COLORS = [
  '#ffb8d9',
  '#ff6b9d',
  '#ffe6f0',
  '#bde6ff',
  '#8ceeff',
  '#d8c2ff',
  '#ffe885',
  '#c7f5d9',
  '#fff7e6',
  '#ffffff',
  '#352342',
  '#1f1629',
];

function isDarkFrameColor(hex) {
  return ['#352342', '#1f1629'].includes((hex || '').toLowerCase());
}

const DOODLE_COLORS = [
  '#ff3b6b',
  '#ff7eb6',
  '#ffffff',
  '#ffe066',
  '#6ec4ff',
  '#b794f4',
  '#63d471',
  '#2b1d2e',
];

const LAYOUTS = {
  strip4: { width: 340, height: 860, slots: 4 },
  grid2x2: { width: 520, height: 560, slots: 4 },
  polaroid: { width: 420, height: 500, slots: 1 },
};

// State
const state = {
  theme: 'kitty',
  layout: 'strip4',
  filter: 'purikura',
  applyExistingFilter: true,
  mirror: true,
  timerSeconds: 3,
  stream: null,
  isCapturing: false,
  slots: [null, null, null, null], // { rawCanvas, filterId }
  stickers: [], // { id, image, x, y, size, rotation, flipX }
  selectedStickerUid: null,
  framePattern: 'gingham',
  frameColor: '#ffb8d9',
  caption: "KITTY CLUB ★ '98",
  showDateStamp: true,
  activeTab: 'stickers',
  stickerCategory: 'all',
  brushType: 'pixel',
  brushColor: '#ff3b6b',
  brushSize: 4,
  doodleStrokes: [], // { type: 'pixel'|'sparkle', color, size, points: [{x,y}] }
  currentStroke: null,
  draggingSticker: null,
};

const builtInStickers = buildBuiltInStickers();
const stickerLibrary = [...builtInStickers];
const stickerMap = new Map(stickerLibrary.map((s) => [s.id, s]));

// DOM refs
const el = {
  hudMascot: document.getElementById('hud-mascot'),
  placeholderMascot: document.getElementById('placeholder-mascot'),
  muteBtn: document.getElementById('mute-btn'),
  slotCounter: document.getElementById('slot-counter'),
  camStatus: document.getElementById('cam-status-text'),
  video: document.getElementById('webcam-video'),
  previewCanvas: document.getElementById('preview-canvas'),
  camPlaceholder: document.getElementById('camera-placeholder'),
  startCamBtn: document.getElementById('start-cam-btn'),
  demoFillBtn: document.getElementById('demo-fill-btn'),
  demoQuickBtn: document.getElementById('demo-quick-btn'),
  autoStripBtn: document.getElementById('auto-strip-btn'),
  snapOneBtn: document.getElementById('snap-one-btn'),
  photoUploadInput: document.getElementById('photo-upload-input'),
  mirrorBtn: document.getElementById('mirror-btn'),
  countdownOverlay: document.getElementById('countdown-overlay'),
  flashOverlay: document.getElementById('flash-overlay'),
  filterGrid: document.getElementById('filter-grid'),
  applyExistingFilter: document.getElementById('apply-existing-filter'),
  stripCanvas: document.getElementById('strip-canvas'),
  slotActionsBar: document.getElementById('slot-actions-bar'),
  modeBadge: document.getElementById('mode-badge'),
  canvasHint: document.getElementById('canvas-hint'),
  stickerTray: document.getElementById('sticker-tray'),
  customStickerInput: document.getElementById('custom-sticker-input'),
  inspectorEmpty: document.getElementById('inspector-empty'),
  inspectorControls: document.getElementById('inspector-controls'),
  stickerSize: document.getElementById('sticker-size'),
  stickerSizeVal: document.getElementById('sticker-size-val'),
  stickerRot: document.getElementById('sticker-rot'),
  stickerRotVal: document.getElementById('sticker-rot-val'),
  stickerFlipBtn: document.getElementById('sticker-flip-btn'),
  stickerFrontBtn: document.getElementById('sticker-front-btn'),
  stickerDelBtn: document.getElementById('sticker-del-btn'),
  framePatternGrid: document.getElementById('frame-pattern-grid'),
  frameColorGrid: document.getElementById('frame-color-grid'),
  captionInput: document.getElementById('caption-input'),
  dateStampToggle: document.getElementById('date-stamp-toggle'),
  doodleColorGrid: document.getElementById('doodle-color-grid'),
  doodleSize: document.getElementById('doodle-size'),
  doodleSizeVal: document.getElementById('doodle-size-val'),
  doodleUndoBtn: document.getElementById('doodle-undo-btn'),
  doodleClearBtn: document.getElementById('doodle-clear-btn'),
  exportPngBtn: document.getElementById('export-png-btn'),
  exportGifBtn: document.getElementById('export-gif-btn'),
  resetAllBtn: document.getElementById('reset-all-btn'),
  exportStatus: document.getElementById('export-status'),
};

const CUSTOM_STICKERS_STORAGE_KEY = 'puri_pixel_custom_stickers_v1';

// --- INIT ---
function init() {
  loadSavedCustomStickers();
  renderFilterButtons();
  renderStickerTray();
  renderFrameControls();
  renderDoodleColors();
  applyTheme('kitty', false);
  setupEventListeners();
  updateLayoutDimensions();
  startPreviewLoop();
  renderStrip();
}

function applyTheme(themeId, withSound = true) {
  state.theme = themeId;
  document.documentElement.setAttribute('data-theme', themeId);
  const cfg = THEMES[themeId];
  const mascot = stickerMap.get(cfg.mascot);
  if (mascot) {
    el.hudMascot.src = mascot.dataUrl;
    el.placeholderMascot.src = mascot.dataUrl;
  }
  document.querySelectorAll('.theme-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.themeId === themeId);
  });
  state.frameColor = cfg.frameColor;
  state.caption = cfg.caption;
  el.captionInput.value = cfg.caption;
  updateSwatchActive(el.frameColorGrid, state.frameColor);
  if (withSound) sound.select();
  renderStrip();
}

function updateSwatchActive(container, activeColor) {
  container.querySelectorAll('.swatch-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.color.toLowerCase() === activeColor.toLowerCase());
  });
}

// --- RENDER UI CONTROLS ---
function renderFilterButtons() {
  el.filterGrid.innerHTML = '';
  for (const f of FILTERS) {
    const btn = document.createElement('button');
    btn.className = `pixel-btn sm-btn filter-pill ${state.filter === f.id ? 'active' : ''}`;
    btn.dataset.filterId = f.id;
    btn.innerHTML = `<span class="f-badge">${f.badge}</span><span>${f.name}</span>`;
    btn.addEventListener('click', () => {
      sound.blip();
      state.filter = f.id;
      document.querySelectorAll('.filter-pill').forEach((p) => {
        p.classList.toggle('active', p.dataset.filterId === f.id);
      });
      if (state.applyExistingFilter) {
        state.slots.forEach((s) => {
          if (s) s.filterId = f.id;
        });
        renderStrip();
      }
    });
    el.filterGrid.appendChild(btn);
  }
}

function renderStickerTray() {
  el.stickerTray.innerHTML = '';
  const visible =
    state.stickerCategory === 'all'
      ? stickerLibrary
      : stickerLibrary.filter((st) => st.category === state.stickerCategory);

  if (!visible.length) {
    el.stickerTray.innerHTML =
      '<div style="grid-column:1/-1;text-align:center;padding:14px;color:var(--muted-ink);font-size:16px;">No stickers here yet — click + CUSTOM PNG!</div>';
    return;
  }

  for (const st of visible) {
    const btn = document.createElement('button');
    btn.className = 'sticker-item';
    btn.title = st.name;
    btn.innerHTML = `<img src="${st.dataUrl}" alt="${st.name}" /><span>${st.name}</span>`;
    btn.addEventListener('click', () => addStickerToStrip(st.id));
    el.stickerTray.appendChild(btn);
  }
}

function renderFrameControls() {
  el.framePatternGrid.innerHTML = '';
  for (const fp of FRAME_PATTERNS) {
    const btn = document.createElement('button');
    btn.className = `pixel-btn sm-btn ${state.framePattern === fp.id ? 'active' : ''}`;
    btn.textContent = fp.name;
    btn.addEventListener('click', () => {
      sound.blip();
      state.framePattern = fp.id;
      el.framePatternGrid.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderStrip();
    });
    el.framePatternGrid.appendChild(btn);
  }

  el.frameColorGrid.innerHTML = '';
  for (const color of FRAME_COLORS) {
    const btn = document.createElement('button');
    btn.className = `swatch-btn ${state.frameColor === color ? 'active' : ''}`;
    btn.style.backgroundColor = color;
    btn.dataset.color = color;
    btn.title = color;
    btn.addEventListener('click', () => {
      sound.blip();
      state.frameColor = color;
      updateSwatchActive(el.frameColorGrid, color);
      renderStrip();
    });
    el.frameColorGrid.appendChild(btn);
  }
}

function renderDoodleColors() {
  el.doodleColorGrid.innerHTML = '';
  for (const color of DOODLE_COLORS) {
    const btn = document.createElement('button');
    btn.className = `swatch-btn ${state.brushColor === color ? 'active' : ''}`;
    btn.style.backgroundColor = color;
    btn.dataset.color = color;
    btn.addEventListener('click', () => {
      sound.blip();
      state.brushColor = color;
      updateSwatchActive(el.doodleColorGrid, color);
    });
    el.doodleColorGrid.appendChild(btn);
  }
}

// --- WEBCAM & DEMO CAPTURE ---
async function startCamera() {
  try {
    sound.select();
    el.camStatus.textContent = 'CONNECTING...';
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } },
      audio: false,
    });
    state.stream = stream;
    el.video.srcObject = stream;
    await el.video.play();
    el.camPlaceholder.classList.add('hidden');
    el.camStatus.textContent = 'LIVE CAM';
  } catch (err) {
    el.camStatus.textContent = 'NO CAM';
    alert('Could not access webcam (' + err.message + '). You can still use "DEMO SHOTS" or "UPLOAD PHOTO"!');
  }
}

function startPreviewLoop() {
  const tick = () => {
    if (state.stream && el.video.readyState >= 2) {
      drawFilteredFrame(el.video, el.previewCanvas, state.filter, { mirror: state.mirror });
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function getSlotCount() {
  return LAYOUTS[state.layout].slots;
}

function nextEmptySlotIndex() {
  const count = getSlotCount();
  for (let i = 0; i < count; i++) {
    if (!state.slots[i]) return i;
  }
  return 0;
}

function triggerFlash() {
  el.flashOverlay.classList.add('flash');
  requestAnimationFrame(() => {
    setTimeout(() => el.flashOverlay.classList.remove('flash'), 60);
  });
}

async function runCountdown(seconds) {
  if (seconds <= 0) return;
  el.countdownOverlay.classList.remove('hidden');
  for (let s = seconds; s >= 1; s--) {
    el.countdownOverlay.textContent = String(s);
    sound.tick();
    await new Promise((r) => setTimeout(r, 850));
  }
  el.countdownOverlay.classList.add('hidden');
}

function captureCurrentSourceToCanvas() {
  const raw = document.createElement('canvas');
  raw.width = 480;
  raw.height = 360;
  const ctx = raw.getContext('2d');

  if (state.stream && el.video.readyState >= 2) {
    drawFilteredFrame(el.video, raw, 'normal', { mirror: state.mirror });
  } else {
    // Fallback: draw a cute generated pose frame if camera isn't active
    drawDemoPortraitCanvas(raw, Math.floor(Math.random() * 4));
  }
  return raw;
}

async function captureSingleSlot(targetIdx = null) {
  if (state.isCapturing) return;
  state.isCapturing = true;
  el.autoStripBtn.disabled = true;
  el.snapOneBtn.disabled = true;

  try {
    const idx = targetIdx !== null ? targetIdx : nextEmptySlotIndex();
    el.camStatus.textContent = `POSING #${idx + 1}...`;
    await runCountdown(state.timerSeconds);
    sound.shutter();
    triggerFlash();
    const rawCanvas = captureCurrentSourceToCanvas();
    state.slots[idx] = { rawCanvas, filterId: state.filter };
    renderStrip();
    updateSlotUI();
    el.camStatus.textContent = state.stream ? 'LIVE CAM' : 'READY';
  } finally {
    state.isCapturing = false;
    el.autoStripBtn.disabled = false;
    el.snapOneBtn.disabled = false;
  }
}

async function captureAutoStrip() {
  if (state.isCapturing) return;
  if (!state.stream) {
    // Try starting camera, or fall back to demo if denied/unavailable
    try {
      await startCamera();
    } catch {
      // handled in startCamera
    }
  }
  state.isCapturing = true;
  el.autoStripBtn.disabled = true;
  el.snapOneBtn.disabled = true;

  try {
    const total = getSlotCount();
    for (let i = 0; i < total; i++) {
      el.camStatus.textContent = `SHOT ${i + 1}/${total}`;
      await runCountdown(state.timerSeconds);
      sound.shutter();
      triggerFlash();
      const rawCanvas = captureCurrentSourceToCanvas();
      state.slots[i] = { rawCanvas, filterId: state.filter };
      renderStrip();
      updateSlotUI();
      if (i < total - 1) {
        await new Promise((r) => setTimeout(r, 450));
      }
    }
    sound.fanfare();
    el.camStatus.textContent = state.stream ? 'LIVE CAM' : 'COMPLETE!';
  } finally {
    state.isCapturing = false;
    el.autoStripBtn.disabled = false;
    el.snapOneBtn.disabled = false;
  }
}

function drawDemoPortraitCanvas(canvas, variant = 0) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const palettes = [
    { bgA: '#ffe0ef', bgB: '#ffc2df', mascot: 'ribbon-kitty', badge: 'HELLO ★' },
    { bgA: '#e0f4ff', bgB: '#bfe5ff', mascot: 'cloud-pup', badge: 'CHEESE ♪' },
    { bgA: '#efe3ff', bgB: '#d8bfff', mascot: 'jester-bunny', badge: 'KAWAII ♥' },
    { bgA: '#fff4c7', bgB: '#ffe28a', mascot: 'pudding-pup', badge: 'PEACE ✌' },
  ];
  const p = palettes[variant % palettes.length];

  // Pixel gradient + checkerboard sky
  ctx.fillStyle = p.bgA;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = p.bgB;
  for (let y = 0; y < h; y += 24) {
    for (let x = ((y / 24) % 2) * 24; x < w; x += 48) {
      ctx.fillRect(x, y, 24, 24);
    }
  }

  // Cute decorative pixel stars
  const starSprite = stickerMap.get('sparkle-glint');
  if (starSprite) {
    ctx.drawImage(starSprite.image, 44, 42, 48, 36);
    ctx.drawImage(starSprite.image, w - 96, 56, 48, 36);
  }

  // Center mascot sprite scaled crisp
  const mascot = stickerMap.get(p.mascot);
  if (mascot) {
    const scaleSize = 188;
    ctx.drawImage(
      mascot.image,
      Math.round((w - scaleSize) / 2),
      Math.round((h - scaleSize) / 2) - 10,
      scaleSize,
      scaleSize * (mascot.height / mascot.width)
    );
  }

  // Retro speech bubble tag
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(w / 2 - 90, h - 72, 180, 42);
  ctx.strokeStyle = '#2b1d2e';
  ctx.lineWidth = 4;
  ctx.strokeRect(w / 2 - 90, h - 72, 180, 42);
  ctx.fillStyle = '#2b1d2e';
  ctx.font = 'bold 18px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(p.badge, w / 2, h - 50);
}

function fillDemoShots() {
  sound.fanfare();
  const count = getSlotCount();
  for (let i = 0; i < count; i++) {
    const c = document.createElement('canvas');
    c.width = 480;
    c.height = 360;
    drawDemoPortraitCanvas(c, i);
    state.slots[i] = { rawCanvas: c, filterId: state.filter };
  }
  // Also show first demo frame in viewfinder if no cam
  if (!state.stream && state.slots[0]) {
    drawFilteredFrame(state.slots[0].rawCanvas, el.previewCanvas, state.filter);
    el.camPlaceholder.classList.add('hidden');
  }
  renderStrip();
  updateSlotUI();
}

function handlePhotoUpload(files) {
  if (!files || !files.length) return;
  sound.select();
  const total = getSlotCount();
  Array.from(files).slice(0, total).forEach((file, offset) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = 480;
        c.height = 360;
        drawFilteredFrame(img, c, 'normal');
        const idx = files.length === 1 ? nextEmptySlotIndex() : offset;
        state.slots[idx] = { rawCanvas: c, filterId: state.filter };
        if (!state.stream) {
          drawFilteredFrame(c, el.previewCanvas, state.filter);
          el.camPlaceholder.classList.add('hidden');
        }
        renderStrip();
        updateSlotUI();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// --- STRIP GEOMETRY & RENDERING ---
function updateLayoutDimensions() {
  const cfg = LAYOUTS[state.layout];
  el.stripCanvas.width = cfg.width;
  el.stripCanvas.height = cfg.height;
  updateSlotUI();
  renderStrip();
}

function getSlotRects(w, h) {
  if (state.layout === 'strip4') {
    const pad = 22;
    const gap = 14;
    const footerH = 78;
    const slotW = w - pad * 2;
    const slotH = Math.floor((h - pad * 2 - footerH - gap * 3) / 4);
    return Array.from({ length: 4 }, (_, i) => ({
      x: pad,
      y: pad + i * (slotH + gap),
      w: slotW,
      h: slotH,
    }));
  }
  if (state.layout === 'grid2x2') {
    const pad = 22;
    const gap = 14;
    const footerH = 74;
    const slotW = Math.floor((w - pad * 2 - gap) / 2);
    const slotH = Math.floor((h - pad * 2 - footerH - gap) / 2);
    return [
      { x: pad, y: pad, w: slotW, h: slotH },
      { x: pad + slotW + gap, y: pad, w: slotW, h: slotH },
      { x: pad, y: pad + slotH + gap, w: slotW, h: slotH },
      { x: pad + slotW + gap, y: pad + slotH + gap, w: slotW, h: slotH },
    ];
  }
  // polaroid
  const pad = 26;
  const footerH = 104;
  return [{ x: pad, y: pad, w: w - pad * 2, h: h - pad - footerH }];
}

function drawFrameBackground(ctx, w, h) {
  ctx.fillStyle = state.frameColor;
  ctx.fillRect(0, 0, w, h);

  const isDark = isDarkFrameColor(state.frameColor);
  const overlayAlpha = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.48)';

  if (state.framePattern === 'gingham') {
    ctx.fillStyle = overlayAlpha;
    const step = 20;
    for (let x = 0; x < w; x += step * 2) {
      ctx.fillRect(x, 0, step, h);
    }
    for (let y = 0; y < h; y += step * 2) {
      ctx.fillRect(0, y, w, step);
    }
  } else if (state.framePattern === 'polka') {
    ctx.fillStyle = isDark ? 'rgba(255,184,217,0.45)' : 'rgba(255,255,255,0.7)';
    for (let y = 12; y < h; y += 26) {
      const offset = ((y / 26) % 2) * 13;
      for (let x = 12 + offset; x < w; x += 26) {
        ctx.fillRect(x - 3, y - 3, 6, 6);
      }
    }
  } else if (state.framePattern === 'hearts') {
    ctx.fillStyle = isDark ? '#ff7eb6' : 'rgba(255, 75, 130, 0.28)';
    for (let y = 16; y < h; y += 34) {
      const offset = ((y / 34) % 2) * 17;
      for (let x = 14 + offset; x < w; x += 34) {
        ctx.fillRect(x - 4, y - 2, 3, 3);
        ctx.fillRect(x + 1, y - 2, 3, 3);
        ctx.fillRect(x - 4, y + 1, 8, 2);
        ctx.fillRect(x - 2, y + 3, 4, 2);
      }
    }
  } else if (state.framePattern === 'starry') {
    ctx.fillStyle = isDark ? '#ffe066' : 'rgba(255, 255, 255, 0.85)';
    for (let y = 14; y < h; y += 30) {
      const offset = ((y / 30) % 2) * 15;
      for (let x = 14 + offset; x < w; x += 30) {
        ctx.fillRect(x - 1, y - 4, 2, 8);
        ctx.fillRect(x - 4, y - 1, 8, 2);
      }
    }
  } else if (state.framePattern === 'checker') {
    ctx.fillStyle = isDark ? 'rgba(255, 126, 182, 0.35)' : 'rgba(43, 29, 46, 0.14)';
    const cell = 18;
    for (let y = 0; y < h; y += cell) {
      for (let x = ((Math.floor(y / cell) % 2) * cell); x < w; x += cell * 2) {
        ctx.fillRect(x, y, cell, cell);
      }
    }
  } else if (state.framePattern === 'kitty-bows') {
    const bowSprite = stickerMap.get('pixel-bow');
    if (bowSprite) {
      ctx.save();
      ctx.globalAlpha = isDark ? 0.8 : 0.45;
      for (let y = 10; y < h; y += 44) {
        const offset = ((Math.floor(y / 44)) % 2) * 24;
        for (let x = 10 + offset; x < w; x += 48) {
          ctx.drawImage(bowSprite.image, x, y, 28, 12);
        }
      }
      ctx.restore();
    }
  } else if (state.framePattern === 'pixel-lace') {
    ctx.fillStyle = isDark ? 'rgba(255, 184, 217, 0.45)' : 'rgba(255, 255, 255, 0.88)';
    const scallop = 16;
    for (let x = 8; x < w; x += scallop) {
      ctx.fillRect(x, 6, 10, 8);
      ctx.fillRect(x + 2, 14, 6, 4);
      ctx.fillRect(x, h - 14, 10, 8);
      ctx.fillRect(x + 2, h - 18, 6, 4);
    }
    for (let y = 20; y < h - 16; y += scallop) {
      ctx.fillRect(6, y, 8, 10);
      ctx.fillRect(14, y + 2, 4, 6);
      ctx.fillRect(w - 14, y, 8, 10);
      ctx.fillRect(w - 18, y + 2, 4, 6);
    }
  } else if (state.framePattern === 'stripes') {
    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.55)';
    for (let i = -h; i < w + h; i += 24) {
      for (let y = 0; y < h; y += 4) {
        ctx.fillRect(i + y, y, 10, 4);
      }
    }
  } else if (state.framePattern === 'rainbow') {
    const bands = ['#ffb8d9', '#ffd6a5', '#fff3b0', '#caffbf', '#bde6ff', '#d8c2ff'];
    const bandH = Math.ceil(h / bands.length);
    bands.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, i * bandH, w, bandH);
    });
  } else if (state.framePattern === 'cyber-grid') {
    ctx.fillStyle = isDark ? 'rgba(71, 229, 255, 0.25)' : 'rgba(61, 165, 245, 0.22)';
    for (let x = 0; x < w; x += 22) ctx.fillRect(x, 0, 2, h);
    for (let y = 0; y < h; y += 22) ctx.fillRect(0, y, w, 2);
    // Corner pixel brackets
    ctx.fillStyle = isDark ? '#47e5ff' : '#ff3b6b';
    ctx.fillRect(10, 10, 22, 4);
    ctx.fillRect(10, 10, 4, 22);
    ctx.fillRect(w - 32, 10, 22, 4);
    ctx.fillRect(w - 14, 10, 4, 22);
    ctx.fillRect(10, h - 14, 22, 4);
    ctx.fillRect(10, h - 32, 4, 22);
    ctx.fillRect(w - 32, h - 14, 22, 4);
    ctx.fillRect(w - 14, h - 32, 4, 22);
  } else if (state.framePattern === 'leopard') {
    for (let y = 12; y < h; y += 28) {
      const offset = ((Math.floor(y / 28)) % 2) * 14;
      for (let x = 10 + offset; x < w; x += 28) {
        ctx.fillStyle = isDark ? '#ff7eb6' : '#8b5e3c';
        ctx.fillRect(x - 5, y - 4, 10, 3);
        ctx.fillRect(x - 6, y - 1, 3, 5);
        ctx.fillRect(x + 3, y - 1, 3, 5);
        ctx.fillRect(x - 4, y + 4, 8, 2);
        ctx.fillStyle = isDark ? '#ffe066' : '#ff7eb6';
        ctx.fillRect(x - 3, y - 1, 6, 4);
      }
    }
  }

  // Outer pixel border
  ctx.strokeStyle = '#2b1d2e';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);
}

function drawDoodleStrokes(ctx) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (const stroke of state.doodleStrokes) {
    if (!stroke.points.length) continue;
    ctx.fillStyle = stroke.color;
    for (let i = 0; i < stroke.points.length; i++) {
      const pt = stroke.points[i];
      if (stroke.type === 'sparkle') {
        if (i % 3 !== 0) continue;
        const s = stroke.size * 1.4;
        ctx.fillRect(Math.round(pt.x - s / 2), Math.round(pt.y - s * 1.4), Math.round(s), Math.round(s * 2.8));
        ctx.fillRect(Math.round(pt.x - s * 1.4), Math.round(pt.y - s / 2), Math.round(s * 2.8), Math.round(s));
      } else {
        // Interpolate chunky pixel squares
        const prev = i > 0 ? stroke.points[i - 1] : pt;
        const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
        const steps = Math.max(1, Math.ceil(dist / 2));
        for (let t = 0; t <= steps; t++) {
          const ix = prev.x + ((pt.x - prev.x) * t) / steps;
          const iy = prev.y + ((pt.y - prev.y) * t) / steps;
          ctx.fillRect(
            Math.round(ix - stroke.size / 2),
            Math.round(iy - stroke.size / 2),
            stroke.size,
            stroke.size
          );
        }
      }
    }
  }
  ctx.restore();
}

function renderStrip({ includeSelection = true, overrideSlotRaw = null } = {}) {
  const canvas = el.stripCanvas;
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  drawFrameBackground(ctx, w, h);

  const rects = getSlotRects(w, h);
  rects.forEach((r, idx) => {
    // Photo border
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
    ctx.strokeStyle = '#2b1d2e';
    ctx.lineWidth = 3;
    ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);

    const slot = overrideSlotRaw ? overrideSlotRaw(idx) : state.slots[idx];
    if (slot) {
      const slotCanvas = document.createElement('canvas');
      slotCanvas.width = r.w;
      slotCanvas.height = r.h;
      drawFilteredFrame(slot.rawCanvas, slotCanvas, slot.filterId);
      ctx.drawImage(slotCanvas, r.x, r.y);

      if (state.showDateStamp) {
        const now = new Date();
        const yy = '98';
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        ctx.font = 'bold 11px "Courier New", monospace';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillText(`'${yy} ${mm} ${dd}`, r.x + r.w - 7, r.y + r.h - 5);
        ctx.fillStyle = '#ff9233';
        ctx.fillText(`'${yy} ${mm} ${dd}`, r.x + r.w - 8, r.y + r.h - 6);
      }
    } else {
      // Empty slot placeholder
      ctx.fillStyle = '#fff3f8';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = '#b98ba3';
      ctx.font = '12px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`POSE #${idx + 1}`, r.x + r.w / 2, r.y + r.h / 2);
    }
  });

  // Footer caption
  const isDark = isDarkFrameColor(state.frameColor) && state.framePattern !== 'rainbow';
  const footerY = h - 38;
  ctx.fillStyle = isDark ? '#ffb8d9' : '#2b1d2e';
  ctx.font = '13px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.caption || "PURI-PIXEL ★ '98", w / 2, footerY);

  // Doodles
  drawDoodleStrokes(ctx);

  // Stickers
  for (const st of state.stickers) {
    const imgW = st.size;
    const imgH = st.size * (st.image.height / st.image.width);
    ctx.save();
    ctx.translate(st.x, st.y);
    ctx.rotate((st.rotation * Math.PI) / 180);
    if (st.flipX) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(st.image, -imgW / 2, -imgH / 2, imgW, imgH);
    ctx.restore();

    if (includeSelection && st.uid === state.selectedStickerUid) {
      ctx.save();
      ctx.translate(st.x, st.y);
      ctx.rotate((st.rotation * Math.PI) / 180);
      ctx.strokeStyle = '#ff3b6b';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      ctx.strokeRect(-imgW / 2 - 4, -imgH / 2 - 4, imgW + 8, imgH + 8);
      ctx.restore();
    }
  }
}

function updateSlotUI() {
  const total = getSlotCount();
  const filled = state.slots.slice(0, total).filter(Boolean).length;
  el.slotCounter.textContent = `SHOTS: ${filled}/${total}`;

  el.slotActionsBar.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const btn = document.createElement('button');
    btn.className = 'pixel-btn sm-btn';
    btn.textContent = state.slots[i] ? `RETAKE #${i + 1}` : `SNAP #${i + 1}`;
    btn.addEventListener('click', () => captureSingleSlot(i));
    el.slotActionsBar.appendChild(btn);
  }
}

// --- STICKERS ---
function addStickerToStrip(stickerId) {
  const def = stickerMap.get(stickerId);
  if (!def) return;
  sound.pop();
  const uid = 'st_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  const w = el.stripCanvas.width;
  const h = el.stripCanvas.height;
  const count = state.stickers.length;
  const anchorPositions = [
    { x: w * 0.25, y: h * 0.18 },
    { x: w * 0.76, y: h * 0.36 },
    { x: w * 0.24, y: h * 0.56 },
    { x: w * 0.75, y: h * 0.74 },
  ];
  const anchor = anchorPositions[count % anchorPositions.length];
  const jitterX = (Math.random() - 0.5) * 18;
  const jitterY = (Math.random() - 0.5) * 18;
  const item = {
    uid,
    id: stickerId,
    image: def.image,
    x: Math.round(anchor.x + jitterX),
    y: Math.round(anchor.y + jitterY),
    size: 64,
    rotation: 0,
    flipX: false,
  };
  state.stickers.push(item);
  selectSticker(uid);
  renderStrip();
}

function selectSticker(uid) {
  state.selectedStickerUid = uid;
  const st = state.stickers.find((s) => s.uid === uid);
  if (!st) {
    el.inspectorEmpty.classList.remove('hidden');
    el.inspectorControls.classList.add('hidden');
    return;
  }
  el.inspectorEmpty.classList.add('hidden');
  el.inspectorControls.classList.remove('hidden');
  el.stickerSize.value = st.size;
  el.stickerSizeVal.textContent = `${st.size}px`;
  el.stickerRot.value = st.rotation;
  el.stickerRotVal.textContent = `${st.rotation}°`;
}

function persistCustomStickers() {
  try {
    const customs = stickerLibrary
      .filter((s) => s.category === 'custom')
      .map((s) => ({ id: s.id, name: s.name, dataUrl: s.dataUrl }));
    localStorage.setItem(CUSTOM_STICKERS_STORAGE_KEY, JSON.stringify(customs));
  } catch {
    // Ignore localStorage quota errors gracefully
  }
}

function loadSavedCustomStickers() {
  try {
    const raw = localStorage.getItem(CUSTOM_STICKERS_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved)) return;
    saved.forEach((entry) => {
      if (!entry || !entry.id || !entry.dataUrl) return;
      const img = new Image();
      img.onload = () => {
        const sticker = {
          id: entry.id,
          name: entry.name || 'Custom',
          category: 'custom',
          width: img.naturalWidth,
          height: img.naturalHeight,
          image: img,
          dataUrl: entry.dataUrl,
        };
        if (!stickerMap.has(sticker.id)) {
          stickerLibrary.unshift(sticker);
          stickerMap.set(sticker.id, sticker);
          renderStickerTray();
        }
      };
      img.src = entry.dataUrl;
    });
  } catch {
    // Ignore malformed saved state
  }
}

function handleCustomStickerUpload(files) {
  if (!files || !files.length) return;
  sound.fanfare();
  Array.from(files).forEach((file) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const id = 'custom_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5);
        const sticker = {
          id,
          name: file.name.replace(/\.[^.]+$/, '').slice(0, 10),
          category: 'custom',
          width: img.naturalWidth,
          height: img.naturalHeight,
          image: img,
          dataUrl: ev.target.result,
        };
        stickerLibrary.unshift(sticker);
        stickerMap.set(id, sticker);
        persistCustomStickers();
        renderStickerTray();
        addStickerToStrip(id);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// --- CANVAS POINTER INTERACTIONS (STICKER DRAG + DOODLE) ---
function getCanvasCoords(e) {
  const rect = el.stripCanvas.getBoundingClientRect();
  const scaleX = el.stripCanvas.width / rect.width;
  const scaleY = el.stripCanvas.height / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
  };
}

function hitTestSticker(x, y) {
  for (let i = state.stickers.length - 1; i >= 0; i--) {
    const st = state.stickers[i];
    const hw = st.size / 2 + 6;
    const hh = (st.size * (st.image.height / st.image.width)) / 2 + 6;
    if (Math.abs(x - st.x) <= hw && Math.abs(y - st.y) <= hh) {
      return st;
    }
  }
  return null;
}

// --- EXPORTS ---
function exportPng() {
  sound.fanfare();
  renderStrip({ includeSelection: false });
  const link = document.createElement('a');
  link.download = `puri-pixel-98-${Date.now()}.png`;
  link.href = el.stripCanvas.toDataURL('image/png');
  link.click();
  renderStrip({ includeSelection: true });
  el.exportStatus.textContent = 'Saved PNG strip!';
}

function exportGif() {
  const total = getSlotCount();
  const populated = state.slots.slice(0, total).filter(Boolean);
  if (!populated.length) {
    el.exportStatus.textContent = 'Take or load a photo first!';
    return;
  }

  sound.select();
  el.exportStatus.textContent = 'Encoding animated GIF...';
  el.exportGifBtn.disabled = true;

  setTimeout(() => {
    try {
      const w = el.stripCanvas.width;
      const h = el.stripCanvas.height;
      const gifFrames = [];

      // Create an animated flipbook cycling the captured shots across all slots + twinkling caption
      const frameCount = Math.max(2, populated.length);
      for (let f = 0; f < frameCount; f++) {
        renderStrip({
          includeSelection: false,
          overrideSlotRaw: (slotIdx) => {
            if (total === 1) return populated[f % populated.length];
            const shifted = state.slots[(slotIdx + f) % total];
            return shifted || populated[0];
          },
        });
        const copy = document.createElement('canvas');
        copy.width = w;
        copy.height = h;
        copy.getContext('2d').drawImage(el.stripCanvas, 0, 0);
        gifFrames.push(copy);
      }

      const blob = encodeAnimatedGif(gifFrames, { width: w, height: h, delayMs: 420 });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `puri-pixel-98-${Date.now()}.gif`;
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      sound.fanfare();
      el.exportStatus.textContent = 'Saved animated GIF!';
    } catch (err) {
      el.exportStatus.textContent = 'GIF error: ' + err.message;
    } finally {
      el.exportGifBtn.disabled = false;
      renderStrip({ includeSelection: true });
    }
  }, 40);
}

// --- EVENT LISTENERS ---
function setupEventListeners() {
  document.querySelectorAll('.theme-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeId));
  });

  el.muteBtn.addEventListener('click', () => {
    sound.muted = !sound.muted;
    el.muteBtn.textContent = sound.muted ? 'SFX: OFF' : 'SFX: ON';
    if (!sound.muted) sound.blip();
  });

  el.startCamBtn.addEventListener('click', startCamera);
  el.demoFillBtn.addEventListener('click', fillDemoShots);
  el.demoQuickBtn.addEventListener('click', fillDemoShots);
  el.autoStripBtn.addEventListener('click', captureAutoStrip);
  el.snapOneBtn.addEventListener('click', () => captureSingleSlot(null));

  el.photoUploadInput.addEventListener('change', (e) => {
    handlePhotoUpload(e.target.files);
    e.target.value = '';
  });

  el.mirrorBtn.addEventListener('click', () => {
    sound.blip();
    state.mirror = !state.mirror;
    el.mirrorBtn.textContent = state.mirror ? 'MIRROR: ON' : 'MIRROR: OFF';
    el.mirrorBtn.classList.toggle('active', state.mirror);
  });

  document.querySelectorAll('.layout-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.select();
      state.layout = btn.dataset.layout;
      document.querySelectorAll('.layout-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      updateLayoutDimensions();
    });
  });

  document.querySelectorAll('.timer-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.blip();
      state.timerSeconds = Number(btn.dataset.seconds);
      document.querySelectorAll('.timer-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  el.applyExistingFilter.addEventListener('change', (e) => {
    state.applyExistingFilter = e.target.checked;
  });

  // Tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.blip();
      state.activeTab = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.tab-pane').forEach((p) => p.classList.remove('active'));
      document.getElementById(`tab-${state.activeTab}`).classList.add('active');

      const isDoodle = state.activeTab === 'doodle';
      el.stripCanvas.classList.toggle('doodle-cursor', isDoodle);
      el.modeBadge.textContent = `MODE: ${state.activeTab.toUpperCase()}`;
      el.canvasHint.textContent = isDoodle
        ? 'Draw directly on the photo strip!'
        : 'Tip: Click a sticker to place it, then drag to move!';
    });
  });

  el.customStickerInput.addEventListener('change', (e) => {
    handleCustomStickerUpload(e.target.files);
    e.target.value = '';
  });

  document.querySelectorAll('.sticker-cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.blip();
      state.stickerCategory = btn.dataset.cat;
      document.querySelectorAll('.sticker-cat-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderStickerTray();
    });
  });

  // Inspector controls
  el.stickerSize.addEventListener('input', (e) => {
    const st = state.stickers.find((s) => s.uid === state.selectedStickerUid);
    if (!st) return;
    st.size = Number(e.target.value);
    el.stickerSizeVal.textContent = `${st.size}px`;
    renderStrip();
  });

  el.stickerRot.addEventListener('input', (e) => {
    const st = state.stickers.find((s) => s.uid === state.selectedStickerUid);
    if (!st) return;
    st.rotation = Number(e.target.value);
    el.stickerRotVal.textContent = `${st.rotation}°`;
    renderStrip();
  });

  el.stickerFlipBtn.addEventListener('click', () => {
    const st = state.stickers.find((s) => s.uid === state.selectedStickerUid);
    if (!st) return;
    sound.blip();
    st.flipX = !st.flipX;
    renderStrip();
  });

  el.stickerFrontBtn.addEventListener('click', () => {
    const idx = state.stickers.findIndex((s) => s.uid === state.selectedStickerUid);
    if (idx === -1) return;
    sound.blip();
    const [item] = state.stickers.splice(idx, 1);
    state.stickers.push(item);
    renderStrip();
  });

  el.stickerDelBtn.addEventListener('click', () => {
    const idx = state.stickers.findIndex((s) => s.uid === state.selectedStickerUid);
    if (idx === -1) return;
    sound.blip();
    state.stickers.splice(idx, 1);
    selectSticker(null);
    renderStrip();
  });

  // Caption & date
  el.captionInput.addEventListener('input', (e) => {
    state.caption = e.target.value.toUpperCase();
    renderStrip();
  });

  el.dateStampToggle.addEventListener('change', (e) => {
    state.showDateStamp = e.target.checked;
    renderStrip();
  });

  // Doodle controls
  document.querySelectorAll('.brush-type-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.blip();
      state.brushType = btn.dataset.brush;
      document.querySelectorAll('.brush-type-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  el.doodleSize.addEventListener('input', (e) => {
    state.brushSize = Number(e.target.value);
    el.doodleSizeVal.textContent = `${state.brushSize}px`;
  });

  el.doodleUndoBtn.addEventListener('click', () => {
    sound.blip();
    state.doodleStrokes.pop();
    renderStrip();
  });

  el.doodleClearBtn.addEventListener('click', () => {
    sound.blip();
    state.doodleStrokes = [];
    renderStrip();
  });

  // Canvas pointer events
  el.stripCanvas.addEventListener('pointerdown', (e) => {
    const pt = getCanvasCoords(e);
    el.stripCanvas.setPointerCapture(e.pointerId);

    if (state.activeTab === 'doodle') {
      const stroke = {
        type: state.brushType,
        color: state.brushColor,
        size: state.brushSize,
        points: [pt],
      };
      state.doodleStrokes.push(stroke);
      state.currentStroke = stroke;
      renderStrip();
      return;
    }

    const hit = hitTestSticker(pt.x, pt.y);
    if (hit) {
      selectSticker(hit.uid);
      state.draggingSticker = {
        uid: hit.uid,
        offsetX: pt.x - hit.x,
        offsetY: pt.y - hit.y,
      };
      renderStrip();
    } else {
      selectSticker(null);
      renderStrip();
    }
  });

  el.stripCanvas.addEventListener('pointermove', (e) => {
    const pt = getCanvasCoords(e);
    if (state.currentStroke) {
      state.currentStroke.points.push(pt);
      renderStrip();
      return;
    }
    if (state.draggingSticker) {
      const st = state.stickers.find((s) => s.uid === state.draggingSticker.uid);
      if (st) {
        st.x = Math.round(pt.x - state.draggingSticker.offsetX);
        st.y = Math.round(pt.y - state.draggingSticker.offsetY);
        renderStrip();
      }
    }
  });

  const endPointer = () => {
    state.currentStroke = null;
    state.draggingSticker = null;
  };
  el.stripCanvas.addEventListener('pointerup', endPointer);
  el.stripCanvas.addEventListener('pointercancel', endPointer);

  // Scroll wheel resizes the selected sticker directly on canvas
  el.stripCanvas.addEventListener(
    'wheel',
    (e) => {
      if (!state.selectedStickerUid || state.activeTab === 'doodle') return;
      const st = state.stickers.find((s) => s.uid === state.selectedStickerUid);
      if (!st) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 6 : -6;
      st.size = Math.max(24, Math.min(180, st.size + delta));
      el.stickerSize.value = st.size;
      el.stickerSizeVal.textContent = `${st.size}px`;
      renderStrip();
    },
    { passive: false }
  );

  // Keyboard shortcuts for selected sticker (Delete/Backspace, Arrow nudge)
  window.addEventListener('keydown', (e) => {
    if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      return;
    }
    if (!state.selectedStickerUid) return;
    const idx = state.stickers.findIndex((s) => s.uid === state.selectedStickerUid);
    if (idx === -1) return;

    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      sound.blip();
      state.stickers.splice(idx, 1);
      selectSticker(null);
      renderStrip();
    } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      const step = e.shiftKey ? 10 : 2;
      const st = state.stickers[idx];
      if (e.key === 'ArrowUp') st.y -= step;
      if (e.key === 'ArrowDown') st.y += step;
      if (e.key === 'ArrowLeft') st.x -= step;
      if (e.key === 'ArrowRight') st.x += step;
      renderStrip();
    }
  });

  // Exports & Reset
  el.exportPngBtn.addEventListener('click', exportPng);
  el.exportGifBtn.addEventListener('click', exportGif);
  el.resetAllBtn.addEventListener('click', () => {
    sound.blip();
    state.slots = [null, null, null, null];
    state.stickers = [];
    state.doodleStrokes = [];
    selectSticker(null);
    updateSlotUI();
    renderStrip();
    el.exportStatus.textContent = 'Strip reset!';
  });
}

init();
