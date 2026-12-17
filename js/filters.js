/**
 * Retro & Purikura Canvas Filters
 * Works on both live camera preview frames and final photo strip renders.
 */

export const FILTERS = [
  { id: 'normal', name: 'Original', badge: 'RAW' },
  { id: 'purikura', name: 'Purikura Glow', badge: 'PURI' },
  { id: 'strawberry', name: 'Berry Milk', badge: 'PINK' },
  { id: 'peach-soda', name: 'Peach Fizz', badge: 'WARM' },
  { id: 'cotton-candy', name: 'Cotton Candy', badge: 'PASTEL' },
  { id: 'lavender-dream', name: 'Kuromi Dusk', badge: 'PLUM' },
  { id: 'cyber-holo', name: 'Cyber Holo', badge: 'HOLO' },
  { id: 'y2k-digicam', name: 'Y2K Digicam', badge: '2002' },
  { id: 'gb-pink', name: 'Pocket Pink', badge: '4BIT' },
  { id: 'gb-blue', name: 'Pocket Cyan', badge: '4BIT' },
  { id: 'gb-mint', name: 'Game Boy', badge: 'DMG' },
  { id: 'noir-pixel', name: 'Manga B&W', badge: 'INK' },
  { id: 'pixel16', name: '16-Bit Pixel', badge: '8PX' },
  { id: 'vhs-glitch', name: "VHS '99", badge: 'VHS' },
  { id: 'sepia98', name: "Disposable '98", badge: "'98" },
];

// 4x4 Bayer dithering matrix normalized to [-0.5, 0.5]
const BAYER_4X4 = [
  [-0.46875, 0.03125, -0.34375, 0.15625],
  [0.28125, -0.21875, 0.40625, -0.09375],
  [-0.28125, 0.21875, -0.40625, 0.09375],
  [0.46875, -0.03125, 0.34375, -0.15625],
];

const GB_MINT_PALETTE = [
  [15, 56, 15],
  [48, 98, 48],
  [139, 172, 15],
  [186, 219, 88],
];

const GB_PINK_PALETTE = [
  [54, 21, 56],
  [145, 58, 122],
  [244, 143, 193],
  [255, 236, 245],
];

const GB_BLUE_PALETTE = [
  [24, 42, 74],
  [65, 134, 204],
  [149, 214, 255],
  [242, 251, 255],
];

const MANGA_BW_PALETTE = [
  [28, 18, 32],
  [108, 96, 118],
  [198, 190, 206],
  [255, 252, 255],
];

function clamp(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

/**
 * Draw source (video/image/canvas) cropped to cover target canvas dimensions,
 * optionally mirrored, then apply the selected pixel filter.
 */
export function drawFilteredFrame(source, targetCanvas, filterId, { mirror = false } = {}) {
  const w = targetCanvas.width;
  const h = targetCanvas.height;
  const ctx = targetCanvas.getContext('2d', { willReadFrequently: true });

  const srcW = source.videoWidth || source.naturalWidth || source.width;
  const srcH = source.videoHeight || source.naturalHeight || source.height;
  if (!srcW || !srcH) return;

  // Object-fit: cover math
  const srcRatio = srcW / srcH;
  const dstRatio = w / h;
  let sx = 0, sy = 0, sw = srcW, sh = srcH;
  if (srcRatio > dstRatio) {
    sw = srcH * dstRatio;
    sx = (srcW - sw) / 2;
  } else {
    sh = srcW / dstRatio;
    sy = (srcH - sh) / 2;
  }

  ctx.save();
  ctx.imageSmoothingEnabled = filterId !== 'pixel16';
  if (mirror) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }

  if (filterId === 'pixel16') {
    // Downscale then nearest-neighbor upscale for crisp 16-bit mosaic
    const blockSize = Math.max(4, Math.round(Math.min(w, h) / 48));
    const smallW = Math.max(16, Math.round(w / blockSize));
    const smallH = Math.max(16, Math.round(h / blockSize));
    if (!drawFilteredFrame._scratch) {
      drawFilteredFrame._scratch = document.createElement('canvas');
    }
    const scratch = drawFilteredFrame._scratch;
    scratch.width = smallW;
    scratch.height = smallH;
    const sctx = scratch.getContext('2d');
    sctx.imageSmoothingEnabled = false;
    sctx.drawImage(source, sx, sy, sw, sh, 0, 0, smallW, smallH);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(scratch, 0, 0, w, h);
    ctx.restore();
    return;
  }

  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, w, h);
  ctx.restore();

  if (filterId === 'normal') return;

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  if (filterId === 'purikura') {
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      // Brighten, soften contrast slightly, add warm rosy highlights
      data[i] = clamp(r * 1.06 + 24);
      data[i + 1] = clamp(g * 1.03 + 14);
      data[i + 2] = clamp(b * 1.06 + 22);
    }
  } else if (filterId === 'strawberry') {
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      data[i] = clamp(r * 1.12 + 26);
      data[i + 1] = clamp(g * 0.92 + 12);
      data[i + 2] = clamp(b * 1.04 + 24);
    }
  } else if (filterId === 'peach-soda') {
    for (let i = 0; i < data.length; i += 4) {
      data[i] = clamp(data[i] * 1.12 + 28);
      data[i + 1] = clamp(data[i + 1] * 1.02 + 16);
      data[i + 2] = clamp(data[i + 2] * 0.9 + 6);
    }
  } else if (filterId === 'cotton-candy') {
    for (let y = 0; y < h; y++) {
      const t = y / h;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const rShift = (1 - t) * 32 + t * 8;
        const gShift = 16;
        const bShift = (1 - t) * 18 + t * 42;
        data[idx] = clamp(data[idx] * 0.96 + rShift);
        data[idx + 1] = clamp(data[idx + 1] * 0.96 + gShift);
        data[idx + 2] = clamp(data[idx + 2] * 0.96 + bShift);
      }
    }
  } else if (filterId === 'lavender-dream') {
    for (let i = 0; i < data.length; i += 4) {
      data[i] = clamp(data[i] * 0.96 + 22);
      data[i + 1] = clamp(data[i + 1] * 0.86 + 10);
      data[i + 2] = clamp(data[i + 2] * 1.1 + 32);
    }
  } else if (filterId === 'cyber-holo') {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const phase = (x + y) * 0.025;
        const rTint = 22 * Math.sin(phase);
        const gTint = 20 * Math.sin(phase + 2.09);
        const bTint = 26 * Math.sin(phase + 4.18);
        data[idx] = clamp(data[idx] * 1.04 + 14 + rTint);
        data[idx + 1] = clamp(data[idx + 1] * 1.02 + 12 + gTint);
        data[idx + 2] = clamp(data[idx + 2] * 1.06 + 18 + bTint);
      }
    }
  } else if (filterId === 'y2k-digicam') {
    for (let i = 0; i < data.length; i += 4) {
      // Punchy 2000s flash contrast + cool shadow tint
      const r = (data[i] - 128) * 1.18 + 132;
      const g = (data[i + 1] - 128) * 1.16 + 130;
      const b = (data[i + 2] - 128) * 1.2 + 136;
      data[i] = clamp(r);
      data[i + 1] = clamp(g);
      data[i + 2] = clamp(b);
    }
  } else if (filterId === 'gb-mint' || filterId === 'gb-pink' || filterId === 'gb-blue' || filterId === 'noir-pixel') {
    const pal =
      filterId === 'gb-mint'
        ? GB_MINT_PALETTE
        : filterId === 'gb-pink'
        ? GB_PINK_PALETTE
        : filterId === 'gb-blue'
        ? GB_BLUE_PALETTE
        : MANGA_BW_PALETTE;
    const pixelStep = Math.max(2, Math.round(Math.min(w, h) / 110));
    for (let y = 0; y < h; y += pixelStep) {
      for (let x = 0; x < w; x += pixelStep) {
        const idx = (y * w + x) * 4;
        const lum = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
        const bayer = BAYER_4X4[(Math.floor(y / pixelStep)) & 3][(Math.floor(x / pixelStep)) & 3];
        const stepped = Math.min(3, Math.max(0, Math.floor((lum + bayer * 0.35) * 4)));
        const [pr, pg, pb] = pal[stepped];
        for (let dy = 0; dy < pixelStep && y + dy < h; dy++) {
          for (let dx = 0; dx < pixelStep && x + dx < w; dx++) {
            const pIdx = ((y + dy) * w + (x + dx)) * 4;
            data[pIdx] = pr;
            data[pIdx + 1] = pg;
            data[pIdx + 2] = pb;
          }
        }
      }
    }
  } else if (filterId === 'vhs-glitch') {
    for (let y = 0; y < h; y++) {
      const bandNoise = (y % 29 < 2) ? 14 : 0;
      const scan = (y % 3 === 0) ? 0.84 : 1.03;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const rIdx = (y * w + Math.max(0, x - 4)) * 4;
        const bIdx = (y * w + Math.min(w - 1, x + 4)) * 4;
        data[idx] = clamp(data[rIdx] * scan + bandNoise);
        data[idx + 1] = clamp(data[idx + 1] * scan + bandNoise * 0.5);
        data[idx + 2] = clamp(data[bIdx] * scan + 12 + bandNoise);
      }
    }
  } else if (filterId === 'sepia98') {
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const grain = (Math.random() - 0.5) * 14;
      data[i] = clamp(r * 0.393 + g * 0.769 + b * 0.189 + 12 + grain);
      data[i + 1] = clamp(r * 0.349 + g * 0.686 + b * 0.168 + 6 + grain);
      data[i + 2] = clamp(r * 0.272 + g * 0.534 + b * 0.131 + 10 + grain);
    }
  }

  ctx.putImageData(imgData, 0, 0);
}
