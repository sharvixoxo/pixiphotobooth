/**
 * Lightweight pure-JS GIF89a animated GIF encoder (6x7x6 uniform RGB palette + LZW).
 * Produces crisp, looping animated GIFs directly in the browser with zero external libs.
 */

function buildPalette() {
  // 6 * 7 * 6 = 252 colors + 4 extra pastel/white entries = 256
  const palette = new Uint8Array(256 * 3);
  let idx = 0;
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 7; g++) {
      for (let b = 0; b < 6; b++) {
        palette[idx++] = Math.round((r * 255) / 5);
        palette[idx++] = Math.round((g * 255) / 6);
        palette[idx++] = Math.round((b * 255) / 5);
      }
    }
  }
  const extras = [
    [255, 255, 255],
    [255, 232, 244],
    [255, 182, 217],
    [43, 29, 46],
  ];
  for (const [er, eg, eb] of extras) {
    palette[idx++] = er;
    palette[idx++] = eg;
    palette[idx++] = eb;
  }
  return palette;
}

function quantizeRGBA(rgba, width, height) {
  const indices = new Uint8Array(width * height);
  for (let i = 0, p = 0; i < rgba.length; i += 4, p++) {
    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];
    if (r > 248 && g > 248 && b > 248) {
      indices[p] = 252;
      continue;
    }
    const ri = Math.min(5, Math.round((r * 5) / 255));
    const gi = Math.min(6, Math.round((g * 6) / 255));
    const bi = Math.min(5, Math.round((b * 5) / 255));
    indices[p] = ri * 42 + gi * 6 + bi;
  }
  return indices;
}

function lzwEncode(indices, minCodeSize = 8) {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const out = [];
  let bitBuf = 0;
  let bitCount = 0;

  function writeBits(code, size) {
    bitBuf |= code << bitCount;
    bitCount += size;
    while (bitCount >= 8) {
      out.push(bitBuf & 0xff);
      bitBuf >>= 8;
      bitCount -= 8;
    }
  }

  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  let table = new Map();

  function resetTable() {
    table = new Map();
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  }

  writeBits(clearCode, codeSize);
  let prefix = indices[0];

  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    const found = table.get(key);
    if (found !== undefined) {
      prefix = found;
    } else {
      writeBits(prefix, codeSize);
      if (nextCode < 4096) {
        table.set(key, nextCode++);
        if (nextCode > (1 << codeSize) && codeSize < 12) {
          codeSize++;
        }
      } else {
        writeBits(clearCode, codeSize);
        resetTable();
      }
      prefix = k;
    }
  }

  writeBits(prefix, codeSize);
  writeBits(eoiCode, codeSize);
  if (bitCount > 0) out.push(bitBuf & 0xff);
  return out;
}

export function encodeAnimatedGif(frames, { width, height, delayMs = 450 }) {
  const bytes = [];
  const pushStr = (s) => {
    for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i));
  };
  const push16 = (v) => {
    bytes.push(v & 0xff, (v >> 8) & 0xff);
  };

  const palette = buildPalette();

  // Header
  pushStr('GIF89a');
  // Logical Screen Descriptor
  push16(width);
  push16(height);
  bytes.push(0xf7, 0x00, 0x00); // Global Color Table flag=1, 8-bit color (256)
  // Global Color Table
  for (let i = 0; i < palette.length; i++) bytes.push(palette[i]);

  // Netscape 2.0 Looping Application Extension (infinite loop)
  bytes.push(0x21, 0xff, 0x0b);
  pushStr('NETSCAPE2.0');
  bytes.push(0x03, 0x01, 0x00, 0x00, 0x00);

  const delayCs = Math.max(2, Math.round(delayMs / 10));

  for (const frameCanvas of frames) {
    const ctx = frameCanvas.getContext('2d');
    const rgba = ctx.getImageData(0, 0, width, height).data;
    const indices = quantizeRGBA(rgba, width, height);

    // Graphic Control Extension
    bytes.push(0x21, 0xf9, 0x04, 0x04);
    push16(delayCs);
    bytes.push(0x00, 0x00);

    // Image Descriptor
    bytes.push(0x2c);
    push16(0);
    push16(0);
    push16(width);
    push16(height);
    bytes.push(0x00);

    // Image Data
    const minCodeSize = 8;
    bytes.push(minCodeSize);
    const lzw = lzwEncode(indices, minCodeSize);
    for (let i = 0; i < lzw.length; i += 255) {
      const chunkLen = Math.min(255, lzw.length - i);
      bytes.push(chunkLen);
      for (let j = 0; j < chunkLen; j++) bytes.push(lzw[i + j]);
    }
    bytes.push(0x00); // Block terminator
  }

  bytes.push(0x3b); // GIF Trailer
  return new Blob([new Uint8Array(bytes)], { type: 'image/gif' });
}
