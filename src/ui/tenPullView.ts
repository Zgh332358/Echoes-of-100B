import { CardRecord, Lang, Rarity } from '../types';
import { REGION_BY_ID } from '../data/demography';
import { TALENT_BY_ID } from '../data/content';
import { t } from '../data/i18n';
import { formatNo, RARITIES, rarityIndex } from '../engine/generator';
import { drawPixelScene } from '../engine/pixelArt';
import { sound } from '../engine/sound';
import { escapeHtml } from './cardView';

export interface TenPullCallbacks {
  onInspectCard: (card: CardRecord) => void;
  onPullAgain?: () => void;
  onFinish: () => void;
  canPullAgain: boolean;
  titleOverride?: string;
}

/**
 * Renders the 2 rows x 5 columns (10 cards) Gacha Ten-Pull Showcase.
 * - Top row: 5 cards, Bottom row: 5 cards
 * - Cards cascade in face-down with rarity edge glow hints
 * - Tap individual cards to flip, or click "Reveal All" for a silky wave flip
 * - Clicking any revealed card opens its full interactive 3D detail view
 */
export function buildTenPullStage(
  cards: CardRecord[],
  lang: Lang,
  callbacks: TenPullCallbacks,
): HTMLElement {
  const dict = t(lang);
  const root = document.createElement('div');
  root.className = 'tenpull-stage';

  const flipped = new Set<number>();

  // Header + live rarity summary pills
  const topBar = document.createElement('div');
  topBar.className = 'tenpull-header';
  topBar.innerHTML = `
    <div class="tenpull-title-group">
      <h2 class="tenpull-title">${escapeHtml(callbacks.titleOverride || dict.tenPullTitle)}</h2>
      <span class="tenpull-sub">${dict.tapCardDetail}</span>
    </div>
    <div class="tenpull-summary" id="tenSummary"></div>
  `;
  root.appendChild(topBar);

  // 2x5 Grid (5 cards per row, 2 rows)
  const grid = document.createElement('div');
  grid.className = 'tenpull-grid';

  const slotEls: HTMLElement[] = [];

  const updateSummaryAndButtons = () => {
    const summaryEl = topBar.querySelector('#tenSummary');
    if (summaryEl) {
      const counts: Record<Rarity, number> = { N: 0, R: 0, SR: 0, SSR: 0, UR: 0 };
      cards.forEach((c, idx) => {
        if (flipped.has(idx)) counts[c.rarity] += 1;
      });
      summaryEl.innerHTML = [...RARITIES]
        .reverse()
        .filter((r) => counts[r] > 0)
        .map(
          (r) =>
            `<span class="rarity-pill mini badge-${r.toLowerCase()}">${r} ×${counts[r]}</span>`,
        )
        .join('');
    }
    const flipAllBtn = root.querySelector<HTMLButtonElement>('#flipAllBtn');
    if (flipAllBtn) {
      flipAllBtn.style.display = flipped.size >= cards.length ? 'none' : '';
    }
  };

  const flipSlot = (idx: number, silent = false) => {
    if (flipped.has(idx)) return;
    flipped.add(idx);
    const slot = slotEls[idx];
    const card = cards[idx];
    slot.classList.add('is-flipped');

    if (!silent) {
      if (rarityIndex(card.rarity) >= 2) {
        sound.playCardReveal(card.rarity);
      } else {
        sound.playFlipTick(idx % 5);
      }
    }

    // Burst flare on SR / SSR / UR individual slot reveal!
    if (rarityIndex(card.rarity) >= 2) {
      const flare = document.createElement('div');
      flare.className = `slot-burst-flare burst-${card.rarity.toLowerCase()}`;
      slot.appendChild(flare);
      setTimeout(() => flare.remove(), 750);
    }

    updateSummaryAndButtons();
  };

  cards.forEach((card, idx) => {
    const rLow = card.rarity.toLowerCase();
    const isHigh = rarityIndex(card.rarity) >= 2;

    const slot = document.createElement('div');
    slot.className = `ten-slot slot-r-${rLow} ${isHigh ? 'is-high-rarity' : ''}`;
    slot.style.animationDelay = `${idx * 48}ms`;

    const inner = document.createElement('div');
    inner.className = 'ten-slot-inner';

    // Back face (shows subtle glowing border tease for SR/SSR/UR!)
    const back = document.createElement('div');
    back.className = `ten-slot-back back-tease-${rLow}`;
    back.innerHTML = `
      <div class="ten-back-frame">
        <span class="ten-back-logo">100B</span>
        ${isHigh ? `<span class="ten-back-sparkle">✦</span>` : ''}
      </div>
    `;

    // Front face (mini collectible card)
    const front = document.createElement('div');
    front.className = `ten-slot-front front-${rLow}`;

    const artWrap = document.createElement('div');
    artWrap.className = 'ten-art-wrap';
    const cv = document.createElement('canvas');
    cv.className = 'ten-art-canvas';
    drawPixelScene(cv, card);
    artWrap.appendChild(cv);

    if (!card.unranked) {
      const pill = document.createElement('span');
      pill.className = `rarity-pill mini ten-r-badge badge-${rLow}`;
      pill.textContent = card.rarity;
      artWrap.appendChild(pill);
    }

    const scoreTag = document.createElement('span');
    scoreTag.className = `ten-score score-${rLow}`;
    scoreTag.textContent = String(card.score);
    artWrap.appendChild(scoreTag);

    const body = document.createElement('div');
    body.className = 'ten-card-body';
    const name = lang === 'zh' ? card.nameZh : card.nameEn;
    const regName = REGION_BY_ID[card.region].name[lang];
    const jobName = lang === 'zh' ? card.jobZh : card.jobEn;
    const yearStr = card.birthYear < 0 ? dict.bc(card.birthYear) : dict.ad(card.birthYear);
    const topTalent = card.talents[0] ? TALENT_BY_ID[card.talents[0].id] : null;
    body.innerHTML = `
      <div class="ten-body-top">
        <div class="ten-name" title="${escapeHtml(name)}">${escapeHtml(name)}</div>
        <div class="ten-meta">${escapeHtml(yearStr)} · ${escapeHtml(regName)}</div>
        <div class="ten-job">${escapeHtml(jobName)} · ${dict.ageFmt(card.lifespanMonths)}</div>
      </div>
      <div class="ten-body-foot">
        ${
          topTalent
            ? `<span class="ten-talent-tag chip-${topTalent.rarity.toLowerCase()}">${topTalent.rarity} ${escapeHtml(topTalent.name[lang])}</span>`
            : `<span class="ten-no">NO.${formatNo(card.no).slice(-6)}</span>`
        }
      </div>
    `;

    front.appendChild(artWrap);
    front.appendChild(body);

    inner.appendChild(back);
    inner.appendChild(front);
    slot.appendChild(inner);

    slot.addEventListener('click', () => {
      if (!flipped.has(idx)) {
        flipSlot(idx);
      } else {
        sound.playClick();
        callbacks.onInspectCard(card);
      }
    });

    slotEls.push(slot);
    grid.appendChild(slot);
  });

  root.appendChild(grid);

  // Action Controls Bar
  const actions = document.createElement('div');
  actions.className = 'tenpull-actions';
  actions.innerHTML = `
    <button type="button" class="btn-primary" id="flipAllBtn">✨ ${dict.flipAll}</button>
    ${callbacks.canPullAgain ? `<button type="button" class="btn-secondary" id="pullAgainBtn">🎴 ${dict.pullTenAgain}</button>` : ''}
    <button type="button" class="btn-primary dark-collect" id="finishTenBtn">${dict.collectAll}</button>
  `;

  actions.querySelector('#flipAllBtn')?.addEventListener('click', () => {
    const unflipped = cards.map((_, i) => i).filter((i) => !flipped.has(i));
    unflipped.forEach((cardIdx, step) => {
      setTimeout(() => {
        const isHigh = rarityIndex(cards[cardIdx].rarity) >= 2;
        flipSlot(cardIdx, !isHigh && step % 2 === 1);
      }, step * 72);
    });
  });

  actions.querySelector('#pullAgainBtn')?.addEventListener('click', () => {
    sound.playClick();
    callbacks.onPullAgain?.();
  });

  actions.querySelector('#finishTenBtn')?.addEventListener('click', () => {
    sound.playClick();
    callbacks.onFinish();
  });

  root.appendChild(actions);

  // Auto cascade-flip cards shortly after dealing in (adaptive cadence for any batch size)
  const stepMs = Math.max(32, Math.min(85, Math.floor(1050 / Math.max(1, cards.length))));
  setTimeout(() => {
    if (!root.isConnected) return;
    cards.forEach((c, idx) => {
      setTimeout(() => {
        if (!root.isConnected || flipped.has(idx)) return;
        const isHigh = rarityIndex(c.rarity) >= 2;
        flipSlot(idx, !isHigh && idx % 2 === 1);
      }, idx * stepMs);
    });
  }, 480);

  updateSummaryAndButtons();
  return root;
}
