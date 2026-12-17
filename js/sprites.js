/**
 * Crisp pixel-art sprite generator for Sanrio-inspired 90s Purikura stickers & mascots.
 * Each sprite is defined on a pixel grid with a palette map and rendered onto an
 * offscreen canvas (with nearest-neighbor scaling) so edges stay razor-sharp.
 */

const PALETTE_COMMON = {
  '.': null,
  'K': '#2b1d2e', // dark plum-black outline
  'W': '#fffdfd', // bright white
  'S': '#f3e6ef', // soft cool white shadow
  'P': '#ff7eb6', // bubblegum pink
  'L': '#ffb8d9', // light pastel pink
  'R': '#ff3b6b', // strawberry red
  'D': '#c81d4e', // deep cherry red
  'Y': '#ffe066', // butter yellow
  'G': '#ffae34', // gold / orange-yellow
  'B': '#89d4ff', // sky blue
  'C': '#c7ecff', // pale cloud blue
  'V': '#b794f4', // lavender purple
  'M': '#523a63', // charcoal plum
  'T': '#8b5e3c', // caramel brown
  'E': '#63d471', // mint green
  'H': '#ff99c8', // cheek blush
  'A': '#d8e0eb', // chrome silver
  'J': '#8fa4c4', // chrome steel shadow
  'N': '#47e5ff', // cyber neon cyan
  'Z': '#9ef01a', // y2k alien lime
};

export const SPRITE_DEFINITIONS = [
  {
    id: 'ribbon-kitty',
    name: 'Ribbon Kitty',
    category: 'characters',
    palette: PALETTE_COMMON,
    grid: [
      '....KK....KK....',
      '...KWWK..KRRK...',
      '..KWWWWKKRDRRK..',
      '..KWWWWWWKDRRK..',
      '..KWWWWWWKRYYR..',
      '..KWWWWWWKDRRK..',
      '.KWWWWWWWWKKKK..',
      '.KWWWWWWWWWWWWK.',
      'KKWWKWWWWWWKWWKK',
      '.KWWKWWYYWWKWWK.',
      'KKWHWWWWWWWWWHKK',
      '.KWWWWWWWWWWWWK.',
      '..KWWWWWWWWWWK..',
      '...KKKKKKKKKK...',
    ],
  },
  {
    id: 'berry-bunny',
    name: 'Berry Bunny',
    category: 'characters',
    palette: PALETTE_COMMON,
    grid: [
      '...KKK....KKK...',
      '..KPPPK..KPPPK..',
      '..KPLPK..KPLPK..',
      '..KPPPKKKKPPPK..',
      '..KPPPPWWPPPPK..',
      '.KPPPPWWWWPPPPK.',
      '.KPPPWWKKWWPPPK.',
      '.KPPWWKWWKWWPPK.',
      '.KPPWHWYYWHWPPK.',
      '.KPPPWWWWWWPPPK.',
      '..KPPPWWWWPPPK..',
      '..KPPPPPPPPPPK..',
      '...KKKKKKKKKK...',
    ],
  },
  {
    id: 'cloud-pup',
    name: 'Cloud Pup',
    category: 'characters',
    palette: PALETTE_COMMON,
    grid: [
      '.....KKKKKKKK.....',
      '....KWWWWWWWWK....',
      '...KWWWWWWWWWWK...',
      '..KWWWWWWWWWWWWK..',
      '.KCCWWBWWWWBWWCCK.',
      'KCCCWWHWWWWWHWCCCK',
      'KCCCWWWWKKWWWWCCCK',
      'KCCKWWWWWWWWWWKCCK',
      '.KK..KWWWWWWK..KK.',
      '......KKKKKK......',
    ],
  },
  {
    id: 'jester-bunny',
    name: 'Night Jester',
    category: 'characters',
    palette: PALETTE_COMMON,
    grid: [
      '..KYK........KYK..',
      '..KMK........KMK..',
      '..KMMK......KMMK..',
      '..KMMMK.KK.KMMMK..',
      '.KMMMMMKPPKMMMMMK.',
      '.KMMMMKPPPPKMMMMK.',
      '.KMMMWWWWWWWWMMMK.',
      '.KMMWWKWWWWKWWMMK.',
      '.KMMWHWWPPWWHWMMK.',
      '..KMMWWWWWWWWMMK..',
      '...KMMMWWWWMMMK...',
      '....KKKKKKKKKK....',
    ],
  },
  {
    id: 'pudding-pup',
    name: 'Pudding Pup',
    category: 'characters',
    palette: PALETTE_COMMON,
    grid: [
      '......KKKK......',
      '.....KTTTTK.....',
      '....KTTTTTTK....',
      '...KKYYYYYYKK...',
      '..KYYYYYYYYYYK..',
      '.KYYYKYYYYKYYYK.',
      'KYYYYHYYYYHYYYYK',
      'KYYKYYYYYYYYKYYK',
      '.KK.KYYYYYYK.KK.',
      '.....KKKKKK.....',
    ],
  },
  {
    id: 'star-angel',
    name: 'Starry Twin',
    category: 'characters',
    palette: PALETTE_COMMON,
    grid: [
      '......KYYK......',
      '....KKKYYKKK....',
      '...KBBBBBBBBK...',
      '..KBBCCCCCCBBK..',
      '.KBBWWWWWWWWBBK.',
      '.KBWWKWWWWKWWBK.',
      '.KBWWHWPPWHWWBK.',
      '..KWWWWWWWWWWK..',
      '...KBBBBBBBBK...',
      '....KKKKKKKK....',
    ],
  },
  {
    id: 'pixel-bow',
    name: 'Kitty Bow',
    category: 'motifs',
    palette: PALETTE_COMMON,
    grid: [
      '.KKK........KKK.',
      'KRRRK..KK..KRRRK',
      'KRLRRKKYYKKRRLRK',
      'KRRRRKYYYYKRRRRK',
      'KRRDRKKYYKKRDRRK',
      '.KKK...KK...KKK.',
    ],
  },
  {
    id: 'strawberry-cake',
    name: 'Shortcake',
    category: 'motifs',
    palette: PALETTE_COMMON,
    grid: [
      '......KEE.......',
      '.....KRRRK......',
      '....KRRRRRK.....',
      '...KKWWWWWWKK...',
      '..KWWWWWWWWWWK..',
      '..KYYYYYYYYYYK..',
      '..KRRRRRRRRRRK..',
      '..KYYYYYYYYYYK..',
      '..KKKKKKKKKKKK..',
    ],
  },
  {
    id: 'twin-hearts',
    name: 'Pixel Hearts',
    category: 'motifs',
    palette: PALETTE_COMMON,
    grid: [
      '.KK..KK.........',
      'KRRKKRRK........',
      'KRWRRRRK...KK.KK',
      'KRRRRRRK..KPPLPP',
      '.KRRRRK...KPPPPK',
      '..KRRK.....KPPK.',
      '...KK.......KK..',
    ],
  },
  {
    id: 'sparkle-star',
    name: 'Magic Star',
    category: 'motifs',
    palette: PALETTE_COMMON,
    grid: [
      '......KK......',
      '.....KYYK.....',
      '....KYYYYK....',
      '.KKKKYYYYKKKK.',
      'KYYYYYYYYYYYYK',
      '.KYYYYYYYYYYK.',
      '..KYYYYYYYYK..',
      '..KYYKKKKYYK..',
      '.KYYK....KYYK.',
      '.KKK......KKK.',
    ],
  },
  {
    id: 'boba-tea',
    name: 'Berry Boba',
    category: 'motifs',
    palette: PALETTE_COMMON,
    grid: [
      '......KPK...',
      '.....KPK....',
      '..KKKKKKKK..',
      '..KLLLLLLK..',
      '..KPPPPPPK..',
      '..KPPWWPPK..',
      '..KPKPPKPK..',
      '..KKPKKPKK..',
      '...KKKKKK...',
    ],
  },
  {
    id: 'pixel-cloud',
    name: 'Happy Cloud',
    category: 'motifs',
    palette: PALETTE_COMMON,
    grid: [
      '....KKKKKK....',
      '..KKWWWWWWKK..',
      '.KWWWWWWWWWWK.',
      'KWWKWWWWWWKWWK',
      'KWHWWWWWWWWHWK',
      'KCCCCCCCCCCCCK',
      '.KKKKKKKKKKKK.',
    ],
  },
  {
    id: 'cherries',
    name: 'Sweet Cherry',
    category: 'motifs',
    palette: PALETTE_COMMON,
    grid: [
      '.....KKKEEK...',
      '....KEK..KK...',
      '...K..K.......',
      '.KKK...KKK....',
      'KRWRK.KRWRK...',
      'KRRRK.KRRRK...',
      '.KKK...KKK....',
    ],
  },
  {
    id: 'pixel-crown',
    name: 'Princess Crown',
    category: 'motifs',
    palette: PALETTE_COMMON,
    grid: [
      '.K....KK....K.',
      'KYK..KYYK..KYK',
      'KYYKKYYYYKKYYK',
      'KYYYYRYYRYYYYK',
      'KGGGGGGGGGGGGK',
      '.KKKKKKKKKKKK.',
    ],
  },
  {
    id: 'heart-shades',
    name: 'Retro Shades',
    category: 'motifs',
    palette: PALETTE_COMMON,
    grid: [
      '.KK..KK..KK..KK.',
      'KPPKKPPKKPPKKPPK',
      'KPWPPPPKKPPWPPPK',
      '.KPPPPK..KPPPPK.',
      '..KPPK....KPPK..',
      '...KK......KK...',
    ],
  },
  {
    id: 'sparkle-glint',
    name: 'Twinkle',
    category: 'motifs',
    palette: PALETTE_COMMON,
    grid: [
      '....KK....',
      '....YY....',
      '..KYYYYK..',
      'KKYYWWYYKK',
      '..KYYYYK..',
      '....YY....',
      '....KK....',
    ],
  },
  {
    id: 'flip-phone',
    name: 'Flip Phone',
    category: 'y2k',
    palette: PALETTE_COMMON,
    grid: [
      '........KK..',
      '........KA..',
      '..KKKKKKKA..',
      '.KPPPPPPPK..',
      '.KPNNNNNPK..',
      '.KPNPPPNPK..',
      '.KPNNNNNPK..',
      '..KPPPPPK...',
      '..KAAAAAK...',
      '.KAAKAAKAK..',
      '.KAKAAKAAK..',
      '.KAAAAAAAK..',
      '..KKKKKKK...',
    ],
  },
  {
    id: 'cyber-butterfly',
    name: 'Cyber Fly',
    category: 'y2k',
    palette: PALETTE_COMMON,
    grid: [
      '..KK......KK..',
      '.KBBK....KBBK.',
      'KBNNBK..KBNNBK',
      'KBNWVK..KVWNBK',
      'KBVVVK..KVVVBK',
      '.KVVKKKKKKVVK.',
      '..KKKPKKPKKK..',
      '.KPPPKKKKPPPK.',
      '.KPLPK..KPLPK.',
      '..KKK....KKK..',
    ],
  },
  {
    id: 'holo-cd',
    name: 'Holo CD',
    category: 'y2k',
    palette: PALETTE_COMMON,
    grid: [
      '....KKKKKK....',
      '..KKAAAAWWKK..',
      '.KAAANNWWWWAK.',
      '.KAANAAWWAAVK.',
      'KAAWAWKKWAAAVK',
      'KAAWWK..KWWAAK',
      'KAAWWK..KWWAAK',
      'KAVAAWKKWAAWAK',
      '.KVAAAAWWAAAK.',
      '.KAVVWWNNAAAK.',
      '..KKAAAAAAKK..',
      '....KKKKKK....',
    ],
  },
  {
    id: 'tama-pet',
    name: 'Cyber Pet',
    category: 'y2k',
    palette: PALETTE_COMMON,
    grid: [
      '....KKKK....',
      '..KKPPPPKK..',
      '.KPPPLPPPKK.',
      '.KPCCCCCCPK.',
      'KPPCCKKCCPPK',
      'KPPCCYYCCPPK',
      'KPPCCCCCCPPK',
      'KPPKPKKPKPPK',
      '.KPPPPPPPPK.',
      '..KKKKKKKK..',
    ],
  },
  {
    id: 'y2k-flame',
    name: 'Pixel Flame',
    category: 'y2k',
    palette: PALETTE_COMMON,
    grid: [
      '.....KK.....',
      '....KRRK....',
      '....KRRRK...',
      '..KKRGGK....',
      '.KRRKGGK.KK.',
      '.KRRGGYYKRRK',
      'KRRGGYYYYGRK',
      'KRRGYYYYYGRK',
      '.KRGYYYYYRK.',
      '..KGGGGGGK..',
      '...KKKKKK...',
    ],
  },
  {
    id: 'chrome-star',
    name: 'Y2K Star',
    category: 'y2k',
    palette: PALETTE_COMMON,
    grid: [
      '.....KK.....',
      '....KWWK....',
      '....KAAK....',
      '...KAJJAK...',
      'KKKKAWWAKKKK',
      'KWWAAWWAAJJK',
      '.KAAWWWWAAK.',
      '..KAAWWAAK..',
      '.KAJK..KJAK.',
      '.KKK....KKK.',
    ],
  },
  {
    id: 'y2k-alien',
    name: 'Cyber Alien',
    category: 'y2k',
    palette: PALETTE_COMMON,
    grid: [
      '...KKKKKK...',
      '..KZZZZZZK..',
      '.KZZZZZZZZK.',
      'KZZKKZZKKZZK',
      'KZKWKZZKWKZK',
      'KZZKKZZKKZZK',
      '.KZZZZZZZZK.',
      '..KZZKKZZK..',
      '...KKKKKK...',
    ],
  },
  {
    id: 'gloss-lips',
    name: 'Gloss Lips',
    category: 'y2k',
    palette: PALETTE_COMMON,
    grid: [
      '..KKK..KKK..',
      '.KRRRKKRRRK.',
      'KRRWWRRRRRRK',
      'KRRRRRRRRRRK',
      '.KRRKRRKRRK.',
      '..KRRRRRRK..',
      '...KKKKKK...',
    ],
  },
  {
    id: 'acid-smiley',
    name: 'Y2K Smile',
    category: 'y2k',
    palette: PALETTE_COMMON,
    grid: [
      '...KKKKKK...',
      '..KYYYYYYK..',
      '.KYYYYYYYYK.',
      'KYYKYYYYKYYK',
      'KYYKYYYYKYYK',
      'KYYYYYYYYYYK',
      'KYKYYYYYYKYK',
      '.KYKKKKKKYK.',
      '..KYYYYYYK..',
      '...KKKKKK...',
    ],
  },
  {
    id: 'peace-hand',
    name: 'Peace Sign',
    category: 'y2k',
    palette: PALETTE_COMMON,
    grid: [
      '..KK..KK..',
      '.KWWKKWWK.',
      '.KWWKKWWK.',
      '.KWWKKWWK.',
      '.KWWWWWWK.',
      'KKWWKKWWK.',
      'KWWWWWWWK.',
      '.KWWWWWWK.',
      '..KKKKKK..',
    ],
  },
];

const WORD_BADGE_DEFINITIONS = [
  { id: 'badge-xoxo', name: 'XOXO ♥', text: 'XOXO ♥', bg: '#ff3b6b', border: '#2b1d2e', fg: '#ffffff' },
  { id: 'badge-y2k', name: 'Y2K ★', text: 'Y2K ★', bg: '#47e5ff', border: '#2b1d2e', fg: '#2b1d2e' },
  { id: 'badge-angel', name: 'ANGEL', text: '★ANGEL★', bg: '#ffd1e3', border: '#ff3b6b', fg: '#2b1d2e' },
  { id: 'badge-besties', name: 'BESTIES', text: 'BESTIES', bg: '#ffe066', border: '#2b1d2e', fg: '#ff3b6b' },
  { id: 'badge-2000', name: '2000s', text: '2000★', bg: '#d8e0eb', border: '#2b1d2e', fg: '#3b4cca' },
];

function renderWordBadgeToCanvas(def) {
  const padX = 14;
  const height = 40;
  const charW = 14;
  const width = Math.max(88, def.text.length * charW + padX * 2);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Drop shadow
  ctx.fillStyle = '#2b1d2e';
  ctx.fillRect(4, 4, width - 4, height - 4);
  // Main pill body
  ctx.fillStyle = def.bg;
  ctx.fillRect(0, 0, width - 4, height - 4);
  ctx.strokeStyle = def.border;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, width - 8, height - 8);
  // Top highlight line for Y2K glossy plastic look
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(6, 5, width - 16, 4);

  ctx.fillStyle = def.fg;
  ctx.font = 'bold 14px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(def.text, (width - 4) / 2, (height - 4) / 2 + 1);
  return canvas;
}

/**
 * Render an ASCII pixel grid to an HTMLCanvasElement at an integer scale factor.
 */
export function renderPixelGridToCanvas(grid, palette, scale = 6) {
  const height = grid.length;
  const width = grid[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < height; y++) {
    const row = grid[y];
    for (let x = 0; x < width; x++) {
      const ch = row[x];
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return canvas;
}

/**
 * Build ready-to-use sticker objects with cached high-res crisp canvas + dataUrl.
 */
export function buildBuiltInStickers() {
  const pixelStickers = SPRITE_DEFINITIONS.map((def) => {
    const canvas = renderPixelGridToCanvas(def.grid, def.palette, 8);
    const dataUrl = canvas.toDataURL('image/png');
    return {
      id: def.id,
      name: def.name,
      category: def.category,
      width: canvas.width,
      height: canvas.height,
      image: canvas,
      dataUrl,
    };
  });

  const badgeStickers = WORD_BADGE_DEFINITIONS.map((def) => {
    const canvas = renderWordBadgeToCanvas(def);
    const dataUrl = canvas.toDataURL('image/png');
    return {
      id: def.id,
      name: def.name,
      category: 'y2k',
      width: canvas.width,
      height: canvas.height,
      image: canvas,
      dataUrl,
    };
  });

  return [...pixelStickers, ...badgeStickers];
}
