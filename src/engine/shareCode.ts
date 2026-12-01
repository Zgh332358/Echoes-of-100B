import { CardRecord, Lang } from '../types';
import { ERA_BY_ID, ERAS, REGION_BY_ID, REGIONS } from '../data/demography';
import {
  formatNo,
  getLegendIndex,
  RARITIES,
  rarityIndex,
  reconstructLegendByIndex,
  reconstructProceduralCard,
  STAT_KEYS,
} from './generator';
import { drawPixelScene } from './pixelArt';

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // 32 chars (Crockford Base32)
const VERSION = 1n;

function crc8(bytes: number[]): number {
  let crc = 0x00;
  for (const b of bytes) {
    crc ^= b & 0xff;
    for (let i = 0; i < 8; i++) {
      crc = crc & 0x80 ? ((crc << 1) ^ 0x07) & 0xff : (crc << 1) & 0xff;
    }
  }
  return crc;
}

function packPayloadBits(card: CardRecord): bigint {
  // 117 payload bits + 8 CRC bits = 125 bits (25 Base32 chars)
  let bits = 0n;
  if (card.isLegend && card.legendId) {
    // 10-bit curated index supports up to 1,024 legends & CN/US AI characters
    const lIdx = BigInt(Math.max(0, getLegendIndex(card.legendId)) & 0x3ff);
    const seed = BigInt(card.seed >>> 0);
    const no = BigInt(Math.floor(card.no)) & ((1n << 37n) - 1n);
    bits =
      (VERSION << 114n) |
      (1n << 113n) |
      (lIdx << 103n) |
      (seed << 71n) |
      (no << 34n);
  } else {
    const no = BigInt(Math.floor(card.no)) & ((1n << 37n) - 1n);
    const rIdx = BigInt(rarityIndex(card.rarity) & 0x7);
    const regIdx = BigInt(REGION_BY_ID[card.region].index & 0xf);
    const eraIdx = BigInt(ERA_BY_ID[card.era].index & 0x7);
    const seed = BigInt(card.seed >>> 0);
    bits =
      (VERSION << 114n) |
      (0n << 113n) |
      (no << 76n) |
      (rIdx << 73n) |
      (regIdx << 69n) |
      (eraIdx << 66n) |
      (seed << 34n);
  }

  // Compute CRC-8 over 15 bytes of payload
  const bytes: number[] = [];
  for (let i = 14; i >= 0; i--) {
    bytes.push(Number((bits >> BigInt(i * 8)) & 0xffn));
  }
  const c = BigInt(crc8(bytes));
  return (bits << 8n) | c;
}

export function encodeCardToCode(card: CardRecord): string {
  const full = packPayloadBits(card);
  let raw = '';
  for (let i = 24; i >= 0; i--) {
    const idx = Number((full >> BigInt(i * 5)) & 31n);
    raw += ALPHABET[idx];
  }
  return `${raw.slice(0, 5)}-${raw.slice(5, 10)}-${raw.slice(10, 15)}-${raw.slice(15, 20)}-${raw.slice(20, 25)}`;
}

export function decodeCodeToCard(input: string): CardRecord | null {
  const cleaned = input
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
  if (cleaned.length !== 25) return null;

  let full = 0n;
  for (let i = 0; i < 25; i++) {
    const v = ALPHABET.indexOf(cleaned[i]);
    if (v < 0) return null;
    full = (full << 5n) | BigInt(v);
  }

  const receivedCrc = Number(full & 0xffn);
  const payload = full >> 8n;

  const bytes: number[] = [];
  for (let i = 14; i >= 0; i--) {
    bytes.push(Number((payload >> BigInt(i * 8)) & 0xffn));
  }
  if (crc8(bytes) !== receivedCrc) return null;

  const version = (payload >> 114n) & 0x7n;
  if (version !== VERSION) return null;

  const isLegend = ((payload >> 113n) & 1n) === 1n;
  if (isLegend) {
    const lIdx = Number((payload >> 103n) & 0x3ffn);
    const seed = Number((payload >> 71n) & 0xffffffffn);
    return reconstructLegendByIndex(lIdx, seed, 'gift');
  }

  const no = Number((payload >> 76n) & ((1n << 37n) - 1n));
  const rIdx = Number((payload >> 73n) & 0x7n);
  const regIdx = Number((payload >> 69n) & 0xfn);
  const eraIdx = Number((payload >> 66n) & 0x7n);
  const seed = Number((payload >> 34n) & 0xffffffffn);

  const rarity = RARITIES[rIdx];
  const region = REGIONS[regIdx]?.id;
  const era = ERAS[eraIdx]?.id;
  if (!rarity || !region || !era) return null;

  return reconstructProceduralCard({
    no,
    rarity,
    region,
    era,
    seed,
    packId: 'gift',
  });
}

/**
 * Custom 17x17 2D Matrix Barcode:
 * - Three 5x5 finder patterns at top-left, top-right, bottom-left (for robust auto-alignment)
 * - Remaining 17*17 - 3*36 = 181 cells store the 125-bit payload (+ parity check)
 */
const MATRIX_SIZE = 17;

function isReservedCell(r: number, c: number): boolean {
  // 6x6 reserved zone around each 5x5 corner finder (top-left, top-right, bottom-left)
  if (r < 6 && c < 6) return true;
  if (r < 6 && c >= MATRIX_SIZE - 6) return true;
  if (r >= MATRIX_SIZE - 6 && c < 6) return true;
  return false;
}

function drawFinder(grid: number[][], r0: number, c0: number) {
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const border = r === 0 || r === 4 || c === 0 || c === 4;
      const center = r === 2 && c === 2;
      grid[r0 + r][c0 + c] = border || center ? 1 : 0;
    }
  }
}

export function buildBarcodeMatrix(card: CardRecord): number[][] {
  const full = packPayloadBits(card);
  const grid: number[][] = Array.from({ length: MATRIX_SIZE }, () =>
    Array(MATRIX_SIZE).fill(0),
  );
  drawFinder(grid, 0, 0);
  drawFinder(grid, 0, MATRIX_SIZE - 5);
  drawFinder(grid, MATRIX_SIZE - 5, 0);

  let bitIdx = 124;
  for (let r = 0; r < MATRIX_SIZE; r++) {
    for (let c = 0; c < MATRIX_SIZE; c++) {
      if (isReservedCell(r, c)) continue;
      if (bitIdx >= 0) {
        const bit = Number((full >> BigInt(bitIdx)) & 1n);
        // Light checkerboard mask to ensure crisp contrast across all modules
        const mask = (r + c) % 2 === 0 ? 1 : 0;
        grid[r][c] = bit ^ mask;
        bitIdx--;
      } else {
        grid[r][c] = (r + c) % 2;
      }
    }
  }
  return grid;
}

export function renderShareCardPng(card: CardRecord, lang: Lang): HTMLCanvasElement {
  const W = 540;
  const H = 760;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const borderColors: Record<string, string> = {
    N: '#b6afa3',
    R: '#3b82f6',
    SR: '#8b5cf6',
    SSR: '#d99b1e',
    UR: '#ec4899',
  };

  // Outer warm paper backdrop
  ctx.fillStyle = '#f6f2ea';
  ctx.fillRect(0, 0, W, H);

  // Card frame
  const pad = 28;
  ctx.fillStyle = '#fdfaf3';
  ctx.strokeStyle = borderColors[card.rarity] || '#888';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, 22);
  ctx.fill();
  ctx.stroke();

  // Top pixel art
  const artCanvas = document.createElement('canvas');
  artCanvas.width = 84;
  artCanvas.height = 44;
  drawPixelScene(artCanvas, card);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(artCanvas, 48, 48, W - 96, 232);
  ctx.imageSmoothingEnabled = true;

  // NO. overlay
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(54, 252, 165, 22);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px monospace';
  ctx.fillText(`NO. ${formatNo(card.no)}`, 62, 267);

  // Rarity & Name & Score
  const name = lang === 'zh' ? card.nameZh : card.nameEn;
  const reg = REGION_BY_ID[card.region].name[lang];
  const pol = lang === 'zh' ? card.polityZh : card.polityEn;
  const job = lang === 'zh' ? card.jobZh : card.jobEn;

  ctx.fillStyle = borderColors[card.rarity];
  ctx.beginPath();
  ctx.roundRect(48, 300, 56, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(card.rarity, 76, 321);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#1f1c2e';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(name.slice(0, 20), 116, 324);

  ctx.textAlign = 'right';
  ctx.fillStyle = borderColors[card.rarity];
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(String(card.score), W - 48, 324);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#625d73';
  ctx.font = '15px sans-serif';
  const yearStr = card.birthYear < 0 ? `${Math.abs(card.birthYear)} BC` : `${card.birthYear}`;
  ctx.fillText(`${yearStr} · ${reg} · ${pol}`, 48, 354);
  ctx.fillText(`${job} · ${STAT_KEYS.map((k) => `${k[0].toUpperCase()}:${card.stats[k]}`).join(' ')}`, 48, 378);

  // White quiet zone + 2D Matrix Barcode
  const matrix = buildBarcodeMatrix(card);
  const cell = 10;
  const qz = 20;
  const boxSize = MATRIX_SIZE * cell + qz * 2;
  const bx = Math.floor((W - boxSize) / 2);
  const by = 414;

  // Solid white quiet zone (critical for clean scanning)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bx, by, boxSize, boxSize);
  ctx.strokeStyle = '#e5dfd3';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, boxSize, boxSize);

  ctx.fillStyle = '#111111';
  for (let r = 0; r < MATRIX_SIZE; r++) {
    for (let c = 0; c < MATRIX_SIZE; c++) {
      if (matrix[r][c] === 1) {
        ctx.fillRect(bx + qz + c * cell, by + qz + r * cell, cell, cell);
      }
    }
  }

  // 25-char human-readable share code below barcode
  const code = encodeCardToCode(card);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2a243d';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(code, W / 2, by + boxSize + 36);

  ctx.fillStyle = '#8b8399';
  ctx.font = '13px sans-serif';
  ctx.fillText(
    lang === 'zh' ? '1000亿分之一 · 在「首页 → 礼物」导入此图或代码' : '1 in 100 Billion · Import via Home → Gifts',
    W / 2,
    by + boxSize + 64,
  );

  return canvas;
}

/**
 * Offline decoder: locates the 2D barcode inside an uploaded share PNG
 * (supports exact card.png or cropped barcode images).
 */
export async function decodeCardFromImageFile(file: File): Promise<CardRecord | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, img.width, img.height).data;

    const isDark = (x: number, y: number): boolean => {
      if (x < 0 || y < 0 || x >= img.width || y >= img.height) return false;
      const idx = (y * img.width + x) * 4;
      const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      return lum < 128;
    };

    // Fast path: check canonical share-card coordinates (scaled if image resized)
    const sx = img.width / 540;
    const sy = img.height / 760;
    const canonicalBox = {
      x0: 185 * sx,
      y0: 434 * sy,
      cellW: 10 * sx,
      cellH: 10 * sy,
    };

    const trySample = (x0: number, y0: number, cw: number, ch: number): CardRecord | null => {
      // Verify 3 finder corners: (0,0)=dark, (1,1)=light, (2,2)=dark
      const sample = (r: number, c: number) =>
        isDark(Math.round(x0 + (c + 0.5) * cw), Math.round(y0 + (r + 0.5) * ch));

      const checkFinder = (r0: number, c0: number) =>
        sample(r0, c0) && !sample(r0 + 1, c0 + 1) && sample(r0 + 2, c0 + 2) && sample(r0 + 4, c0 + 4);

      if (
        !checkFinder(0, 0) ||
        !checkFinder(0, MATRIX_SIZE - 5) ||
        !checkFinder(MATRIX_SIZE - 5, 0)
      ) {
        return null;
      }

      let full = 0n;
      let count = 0;
      for (let r = 0; r < MATRIX_SIZE; r++) {
        for (let c = 0; c < MATRIX_SIZE; c++) {
          if (isReservedCell(r, c)) continue;
          if (count < 125) {
            const raw = sample(r, c) ? 1 : 0;
            const mask = (r + c) % 2 === 0 ? 1 : 0;
            full = (full << 1n) | BigInt(raw ^ mask);
            count++;
          }
        }
      }

      // Convert 125-bit bigint directly into 25-char Base32 code and decode with CRC-8
      let code = '';
      for (let i = 24; i >= 0; i--) {
        code += ALPHABET[Number((full >> BigInt(i * 5)) & 31n)];
      }
      return decodeCodeToCard(code);
    };

    const fastResult = trySample(
      canonicalBox.x0,
      canonicalBox.y0,
      canonicalBox.cellW,
      canonicalBox.cellH,
    );
    if (fastResult) return fastResult;

    // General path: find bounding box of dark pixels in lower half or full cropped image
    const regions = [
      { yStart: Math.floor(img.height * 0.45), yEnd: Math.floor(img.height * 0.9) },
      { yStart: 0, yEnd: img.height },
    ];
    for (const reg of regions) {
      let minX = img.width, maxX = 0, minY = img.height, maxY = 0;
      for (let y = reg.yStart; y < reg.yEnd; y++) {
        for (let x = 0; x < img.width; x++) {
          if (isDark(x, y)) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX > minX + 16 && maxY > minY + 16) {
        const cw = (maxX - minX + 1) / MATRIX_SIZE;
        const ch = (maxY - minY + 1) / MATRIX_SIZE;
        const res = trySample(minX, minY, cw, ch);
        if (res) return res;
      }
    }
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
