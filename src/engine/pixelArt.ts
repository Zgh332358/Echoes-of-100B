import { ArchStyle, CardRecord } from '../types';
import { REGION_BY_ID } from '../data/demography';
import { PRNG } from './prng';

/**
 * Refined 84x44 pastel isometric pixel-art scene renderer.
 * Layered depth: gradient sky -> distant hills/horizon haze -> ground biome & texture
 * -> winding water/roads -> era x region landmarks -> soft trees/props -> crisp character sprite.
 */
export function drawPixelScene(canvas: HTMLCanvasElement, card: CardRecord) {
  const W = 84;
  const H = 44;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const rng = new PRNG(card.seed ^ 0x9e3779b9);
  const reg = REGION_BY_ID[card.region];
  const polities = reg.polities[card.era];
  const arch: ArchStyle = polities?.[0]?.arch ?? 'medieval_euro';

  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  };

  // 1. Multi-band pastel atmospheric sky
  const mood = rng.next();
  const isDusk = mood < 0.22;
  const isDawn = mood >= 0.22 && mood < 0.38;
  const isModern = arch === 'modern' || arch === 'victorian';

  const skyBands = isDusk
    ? ['#7f70ad', '#9f85bd', '#c89bc0', '#efb69f', '#f7cfa8']
    : isDawn
      ? ['#7aa8d6', '#98bedf', '#bdd6ea', '#e8dfd5', '#f7e1c1']
      : isModern
        ? ['#8ca8c7', '#a4bdd6', '#bed2e4', '#d4e1ec', '#e5ecf2']
        : reg.biome === 'desert'
          ? ['#74b4dc', '#94c7e5', '#b8dcf0', '#dfebd6', '#f4e6c2']
          : ['#73b3dc', '#8ec4e6', '#aed6ef', '#cce6f5', '#e3f1f7'];

  for (let y = 0; y < 15; y++) {
    const band = Math.min(skyBands.length - 1, Math.floor((y / 15) * skyBands.length));
    px(0, y, W, 1, skyBands[band]);
  }

  // Sun / Moon & soft sunlit halo
  const sunX = rng.int(10, 72);
  px(sunX - 1, 2, 6, 5, 'rgba(255, 248, 208, 0.35)');
  px(sunX, 3, 4, 3, isDusk ? '#ffd58a' : '#fff7cc');
  px(sunX + 1, 2, 2, 5, isDusk ? '#ffd58a' : '#fff7cc');

  // Soft layered clouds
  for (let i = 0; i < 3; i++) {
    const cx = rng.int(2, 68);
    const cy = rng.int(2, 8);
    const cw = rng.int(8, 15);
    px(cx, cy + 1, cw, 2, 'rgba(255,255,255,0.62)');
    px(cx + 2, cy, cw - 4, 2, 'rgba(255,255,255,0.85)');
  }

  // 2. Distant rolling hills / horizon silhouette
  const hillCol =
    reg.biome === 'desert'
      ? '#d9bd89'
      : isModern
        ? '#9aa8b8'
        : isDusk
          ? '#8b8ca8'
          : '#8fb88f';
  for (let x = 0; x < W; x++) {
    const hh = Math.round(2 + Math.sin(x * 0.09 + card.seed) * 1.6 + Math.cos(x * 0.21) * 0.8);
    px(x, 14 - hh, 1, hh + 2, hillCol);
  }

  // 3. Ground biome & organic pixel stippling
  const biomePalettes: Record<string, [string, string, string, string]> = {
    temperate: ['#96c274', '#85b063', '#a9d188', '#7ba35b'],
    desert: ['#e8c88c', '#d9b573', '#f2d9a5', '#caa464'],
    savanna: ['#ccb86a', '#b8a456', '#ded085', '#a89348'],
    tropical: ['#74b05e', '#629b4d', '#8bc474', '#558a42'],
    mediterranean: ['#acc072', '#99ad5f', '#c2d48a', '#899c52'],
    highland: ['#8eb574', '#7ba161', '#a4c98b', '#6d9155'],
    steppe: ['#b0bd76', '#9dab63', '#c4d18c', '#8b9954'],
    modern_city: ['#b0b8c0', '#9da6b0', '#c4ccd4', '#8c959e'],
  };
  const pal = arch === 'modern' ? biomePalettes.modern_city : biomePalettes[reg.biome] || biomePalettes.temperate;

  px(0, 14, W, H - 14, pal[0]);
  // Horizon light band
  px(0, 14, W, 2, pal[2]);
  // Foreground richer shade
  px(0, H - 6, W, 6, pal[1]);

  for (let i = 0; i < 140; i++) {
    const gx = rng.int(0, W - 2);
    const gy = rng.int(15, H - 2);
    px(gx, gy, rng.int(1, 3), 1, rng.pick([pal[1], pal[2], pal[3]]));
  }

  // 4. Water or Diagonal Path (isometric perspective widening toward viewer)
  const hasRiver = rng.next() < 0.45;
  if (hasRiver) {
    const startX = rng.int(48, 70);
    for (let y = 14; y < H; y++) {
      const tProg = (y - 14) / (H - 14);
      const rx = startX - tProg * 20 + Math.sin(y * 0.22) * 2.2;
      const rw = 4 + tProg * 6;
      px(rx - 1, y, rw + 2, 1, '#d9d4a7');
      px(rx, y, rw, 1, '#5ca8d6');
      px(rx + 1, y, Math.max(1, rw - 3), 1, '#78bfe6');
      if (y % 3 === 0) px(rx + 2, y, 2, 1, '#bfe6fa');
    }
  } else {
    const roadColor = arch === 'modern' ? '#636b78' : '#decb9f';
    const roadEdge = arch === 'modern' ? '#818a96' : '#c7b285';
    for (let y = 16; y < H; y++) {
      const tProg = (y - 16) / (H - 16);
      const rx = 22 + tProg * 24;
      const rw = 4 + tProg * 6;
      px(rx - 1, y, rw + 2, 1, roadEdge);
      px(rx, y, rw, 1, roadColor);
      if (arch === 'modern' && y % 4 < 2) px(rx + rw / 2, y, 1, 1, '#f5e08e');
    }
  }

  // 5. Era x Region Architectural Landmarks
  drawLandmark(ctx, arch, rng);

  // 6. Trees, blossoms, ambient animals/flowers
  const treeCount = arch === 'modern' ? 3 : reg.biome === 'desert' ? 4 : 8;
  for (let i = 0; i < treeCount; i++) {
    const tx = rng.next() < 0.5 ? rng.int(3, 27) : rng.int(55, 78);
    const ty = rng.int(16, 35);
    // Soft tree shadow
    px(tx, ty + 5, 5, 1, 'rgba(0,0,0,0.16)');
    if (arch === 'japan' && rng.next() < 0.58) {
      px(tx + 1, ty + 3, 2, 3, '#6e4c36');
      px(tx - 1, ty, 6, 3, '#f7adc7');
      px(tx, ty - 1, 4, 2, '#ffd4e4');
    } else if (reg.biome === 'desert' || reg.biome === 'tropical') {
      px(tx + 1, ty + 1, 1, 5, '#8c6642');
      px(tx - 1, ty, 5, 1, '#4f9446');
      px(tx - 2, ty + 1, 2, 1, '#3e7d37');
      px(tx + 3, ty + 1, 2, 1, '#3e7d37');
    } else {
      px(tx + 1, ty + 3, 2, 3, '#75533a');
      px(tx - 1, ty, 6, 3, '#4c8a47');
      px(tx, ty - 1, 4, 2, '#6cb061');
      px(tx + 1, ty - 1, 2, 1, '#88c97b');
    }
  }

  for (let i = 0; i < 16; i++) {
    const fx = rng.int(2, W - 3);
    const fy = rng.int(21, H - 3);
    if (Math.abs(fx - 42) < 9 && fy > 27) continue;
    px(fx, fy, 1, 1, rng.pick(['#fff5ad', '#f7a6be', '#ffffff', '#edd99f']));
  }

  // 7. Foreground Character Sprite
  drawCharacterSprite(ctx, card, rng);
}

function drawLandmark(ctx: CanvasRenderingContext2D, arch: ArchStyle, rng: PRNG) {
  const px = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  };

  switch (arch) {
    case 'pyramid': {
      for (let i = 0; i < 14; i++) {
        px(17 - i, 7 + i, i * 2 + 1, 1, '#edd08c');
        px(17, 7 + i, i + 1, 1, '#cfa861');
      }
      for (let i = 0; i < 9; i++) {
        px(33 - i, 12 + i, i * 2 + 1, 1, '#f2d99b');
        px(33, 12 + i, i + 1, 1, '#d4af68');
      }
      px(64, 9, 2, 13, '#e0c79b');
      px(64, 8, 2, 1, '#f7dc74');
      break;
    }
    case 'east_asia': {
      px(7, 13, 18, 9, '#ebe4d5');
      px(13, 17, 4, 5, '#6e4532');
      px(4, 12, 24, 2, '#a33c33');
      px(6, 10, 20, 2, '#bf4d42');
      px(8, 7, 16, 3, '#ebe4d5');
      px(6, 6, 20, 2, '#a33c33');
      px(10, 4, 12, 2, '#bf4d42');
      px(15, 2, 2, 2, '#edd068');
      // Courtyard dwelling right
      px(58, 15, 14, 8, '#f0e9da');
      px(56, 13, 18, 3, '#4e5b6e');
      px(63, 19, 3, 4, '#7d5034');
      break;
    }
    case 'japan': {
      px(10, 9, 2, 13, '#de4b3e');
      px(22, 9, 2, 13, '#de4b3e');
      px(7, 8, 20, 2, '#c7382c');
      px(9, 11, 16, 1, '#de4b3e');
      px(16, 9, 2, 2, '#2b2626');
      px(58, 12, 14, 10, '#f5f0e6');
      px(55, 11, 20, 2, '#3d4859');
      px(58, 9, 14, 2, '#4d5b70');
      px(64, 7, 2, 2, '#e8c45a');
      break;
    }
    case 'classical': {
      px(8, 10, 22, 2, '#ede7da');
      px(11, 8, 16, 2, '#f7f2e8');
      px(15, 7, 8, 1, '#ffffff');
      for (let c = 0; c < 5; c++) px(10 + c * 4, 12, 2, 9, '#e0d8c8');
      px(7, 21, 24, 2, '#c7bda9');
      px(60, 14, 12, 8, '#f2e4cf');
      px(59, 12, 14, 2, '#cc6e49');
      break;
    }
    case 'medieval_euro': {
      px(6, 9, 18, 14, '#cfccd4');
      px(6, 7, 4, 16, '#bab6c4');
      px(20, 7, 4, 16, '#bab6c4');
      px(12, 5, 6, 18, '#dcd9e2');
      px(6, 6, 2, 1, '#9e9ba8');
      px(12, 4, 2, 1, '#9e9ba8');
      px(16, 4, 2, 1, '#9e9ba8');
      px(13, 17, 4, 6, '#594132');
      // Timber cottage right
      px(58, 15, 14, 8, '#f0e6d2');
      px(56, 12, 18, 3, '#ba794d');
      px(59, 10, 12, 2, '#cf8d61');
      px(63, 19, 3, 4, '#6e4b34');
      break;
    }
    case 'islamic': {
      px(10, 13, 18, 9, '#f2e6cf');
      px(14, 9, 10, 4, '#56ada5');
      px(16, 7, 6, 2, '#70c9c1');
      px(18, 5, 2, 2, '#ebd063');
      px(6, 7, 3, 15, '#ebd9b9');
      px(6, 5, 3, 2, '#56ada5');
      px(17, 17, 4, 5, '#594230');
      break;
    }
    case 'stupa': {
      px(8, 19, 22, 3, '#ada498');
      px(11, 16, 16, 3, '#bdb4a8');
      px(14, 13, 10, 3, '#ccc4b8');
      px(16, 10, 6, 3, '#dbd4c8');
      px(18, 7, 2, 3, '#e8c45a');
      px(60, 16, 12, 6, '#deb98e');
      px(58, 14, 16, 3, '#946138');
      break;
    }
    case 'african_hut': {
      px(10, 15, 10, 7, '#cc9058');
      px(8, 13, 14, 3, '#bd994b');
      px(11, 11, 8, 2, '#d1ad60');
      px(14, 18, 3, 4, '#4d321c');
      px(58, 16, 10, 6, '#cc9058');
      px(56, 14, 14, 3, '#bd994b');
      px(59, 12, 8, 2, '#d1ad60');
      break;
    }
    case 'mesoamerica': {
      px(8, 19, 22, 3, '#bdb5a0');
      px(11, 16, 16, 3, '#cac2ad');
      px(14, 13, 10, 3, '#d6cfbc');
      px(16, 10, 6, 3, '#e3dcca');
      px(17, 13, 4, 9, '#9e9580');
      break;
    }
    case 'victorian': {
      px(6, 12, 20, 11, '#ab5b4c');
      px(8, 5, 3, 8, '#7d4036');
      px(14, 6, 3, 7, '#7d4036');
      px(9, 2, 4, 2, '#dde2e8');
      px(15, 3, 4, 2, '#d4dae0');
      for (let i = 0; i < 4; i++) px(9 + i * 4, 15, 2, 3, '#fae5a0');
      px(56, 11, 16, 12, '#ded4c5');
      px(55, 9, 18, 2, '#4a505c');
      px(59, 14, 3, 3, '#94bedb');
      px(66, 14, 3, 3, '#94bedb');
      break;
    }
    case 'modern': {
      px(6, 6, 10, 17, '#6f8ba8');
      px(18, 9, 11, 14, '#92a4b8');
      px(54, 7, 12, 16, '#7a92ab');
      px(68, 11, 10, 12, '#9eb0c2');
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 3; c++) {
          px(8 + c * 3, 8 + r * 3, 2, 2, rng.next() < 0.42 ? '#fff2ad' : '#c0ddf5');
          px(56 + c * 3, 9 + r * 3, 2, 2, rng.next() < 0.42 ? '#fff2ad' : '#c0ddf5');
        }
      }
      px(33, 14, 1, 9, '#444b54');
      px(33, 14, 3, 1, '#444b54');
      px(35, 15, 1, 1, '#ffe88a');
      break;
    }
    case 'cave':
    default: {
      px(5, 9, 22, 14, '#94826f');
      px(8, 7, 16, 3, '#a3907b');
      px(12, 15, 8, 8, '#362d26');
      px(60, 21, 5, 2, '#69472c');
      px(61, 18, 3, 3, '#f2782c');
      px(62, 17, 1, 2, '#ffdb5c');
      break;
    }
  }
}

function drawCharacterSprite(ctx: CanvasRenderingContext2D, card: CardRecord, rng: PRNG) {
  const px = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  };

  const reg = REGION_BY_ID[card.region];
  const skin = rng.pick(reg.skinTones);
  const ageYears = card.drawnAgeMonths / 12;
  const hair = ageYears >= 60 ? '#e6e2dc' : rng.pick(reg.hairColors);

  const outfitPalettes = [
    '#4d699e', '#9e4747', '#4d8a64', '#87639e', '#b5843f', '#5e6b7a', '#b86c7d',
  ];
  const outfit = card.isLegend
    ? '#cc942b'
    : card.era === 'prehistoric'
      ? '#946b45'
      : rng.pick(outfitPalettes);

  const cx = 42;
  const baseY = 38;

  // Soft oval ground shadow
  px(cx - 4, baseY + 1, 9, 2, 'rgba(24, 18, 34, 0.24)');

  if (ageYears < 1.5) {
    px(cx - 2, baseY - 4, 5, 5, '#f5efe4');
    px(cx - 1, baseY - 7, 3, 3, skin);
    px(cx - 1, baseY - 8, 3, 1, hair);
    px(cx - 1, baseY - 6, 1, 1, '#261e1c');
    px(cx + 1, baseY - 6, 1, 1, '#261e1c');
    return;
  }

  const isSmall = ageYears < 9;
  const bodyH = isSmall ? 4 : 6;
  const headY = baseY - bodyH - 6;

  // Outline halo for crisp readability
  px(cx - 2, baseY - 2, 2, 3, '#383230');
  px(cx + 1, baseY - 2, 2, 3, '#383230');

  // Tunic / Robe
  px(cx - 3, baseY - 2 - bodyH, 7, bodyH, outfit);
  px(cx - 3, baseY - 2 - bodyH, 7, 1, 'rgba(255,255,255,0.22)'); // shoulder highlight
  px(cx - 3, baseY - 3, 7, 1, card.isLegend ? '#ffea8a' : 'rgba(0,0,0,0.2)');

  // Arms
  px(cx - 4, baseY - 1 - bodyH, 1, bodyH - 1, skin);
  px(cx + 4, baseY - 1 - bodyH, 1, bodyH - 1, skin);

  // Head
  px(cx - 2, headY, 5, 5, skin);
  px(cx - 3, headY - 1, 7, 2, hair);
  if (card.gender === 'F') {
    px(cx - 3, headY + 1, 1, 4, hair);
    px(cx + 3, headY + 1, 1, 4, hair);
  } else {
    px(cx - 3, headY + 1, 1, 2, hair);
    px(cx + 3, headY + 1, 1, 2, hair);
  }
  px(cx - 1, headY + 2, 1, 1, '#1e1918');
  px(cx + 1, headY + 2, 1, 1, '#1e1918');
  if (ageYears >= 58 && card.gender === 'M') {
    px(cx - 1, headY + 4, 3, 2, hair);
  }

  // Job prop
  const pxR = cx + 5;
  const pyR = baseY - 1 - bodyH;
  switch (card.prop) {
    case 'palette':
      px(pxR, pyR, 3, 3, '#dbb382');
      px(pxR, pyR, 1, 1, '#e63946');
      px(pxR + 2, pyR, 1, 1, '#2a9d8f');
      px(pxR + 1, pyR + 2, 1, 1, '#f4d35e');
      break;
    case 'spear':
    case 'staff':
    case 'oar':
    case 'hoe':
      px(pxR, pyR - 4, 1, 9, '#7a5435');
      if (card.prop === 'spear') px(pxR, pyR - 6, 1, 2, '#dce4ed');
      if (card.prop === 'oar') px(pxR - 1, pyR - 6, 3, 2, '#a3754a');
      break;
    case 'book':
    case 'scroll':
    case 'laptop':
      px(pxR, pyR, 3, 3, card.prop === 'laptop' ? '#5e6b7a' : '#f5ebd1');
      px(pxR + 1, pyR + 1, 1, 1, card.prop === 'laptop' ? '#7fd8ff' : '#8c6d46');
      break;
    case 'flask':
      px(pxR, pyR, 2, 3, '#7ce0d6');
      px(pxR, pyR - 1, 2, 1, '#e8eef5');
      break;
    case 'lute':
      px(pxR, pyR + 1, 3, 3, '#c48341');
      px(pxR + 1, pyR - 2, 1, 3, '#7a4b20');
      break;
    default:
      break;
  }
}
