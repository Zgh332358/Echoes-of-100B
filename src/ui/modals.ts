import { CardRecord, Lang, StatKey } from '../types';
import { TALENT_BY_ID } from '../data/content';
import { PACK_BY_ID } from '../data/packs';
import { t } from '../data/i18n';
import {
  getDropRates,
  getLifespanGlobalRank,
  getStatGlobalRank,
  getStatRarity,
  RARITIES,
} from '../engine/generator';
import {
  decodeCardFromImageFile,
  decodeCodeToCard,
  encodeCardToCode,
  renderShareCardPng,
} from '../engine/shareCode';
import { drawPackCanvas } from '../engine/packArt';
import { getExpForLevel, MAX_DAILY_GIFTS, store } from '../state/store';
import { sound } from '../engine/sound';
import { escapeHtml } from './cardView';

export function showModal(contentBuilder: (close: () => void) => HTMLElement) {
  closeAllModals();
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  const close = () => {
    overlay.remove();
  };
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      close();
      window.removeEventListener('keydown', onKey);
    }
  };
  window.addEventListener('keydown', onKey);

  const box = document.createElement('div');
  box.className = 'modal-box';
  box.appendChild(contentBuilder(close));
  overlay.appendChild(box);
  document.body.appendChild(overlay);
}

export function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach((el) => el.remove());
}

export function openDropRatesModal(lang: Lang, level: number) {
  const dict = t(lang);
  const rates = getDropRates(level);
  showModal((close) => {
    const el = document.createElement('div');
    el.className = 'modal-content';
    el.innerHTML = `
      <h3 class="modal-title">${dict.dropRates} · ${dict.level} ${level}</h3>
      <p class="modal-sub">${dict.dropRatesSub}</p>
      <div class="rates-table">
        ${RARITIES.map(
          (r) => `
          <div class="rate-row">
            <span class="rarity-pill badge-${r.toLowerCase()}">${r}</span>
            <div class="rate-bar-wrap">
              <div class="rate-bar-fill badge-${r.toLowerCase()}" style="width:${Math.min(100, Math.max(2, rates[r] * 100)).toFixed(2)}%"></div>
            </div>
            <strong class="rate-pct">${(rates[r] * 100).toFixed(4)}%</strong>
          </div>
        `,
        ).join('')}
      </div>
      <p class="modal-hint">${dict.expRules}</p>
      <p class="modal-warn">${dict.dropRatesNote}</p>
      <button type="button" class="btn-primary full-w" id="mClose">${dict.close}</button>
    `;
    el.querySelector('#mClose')?.addEventListener('click', close);
    return el;
  });
}

export function openLifespanRankModal(card: CardRecord, lang: Lang) {
  const dict = t(lang);
  const { rank, percentile } = getLifespanGlobalRank(card.lifespanMonths);
  showModal((close) => {
    const el = document.createElement('div');
    el.className = 'modal-content center-modal';
    el.innerHTML = `
      <h3 class="modal-title">${dict.lifespan} · ${dict.ageFmt(card.lifespanMonths)}</h3>
      <div class="rank-big-num">#${rank.toLocaleString()}</div>
      <p class="modal-sub">${dict.rankOf100B(rank.toLocaleString())}</p>
      <div class="rank-pill">${dict.topPercentile(percentile)}</div>
      <button type="button" class="btn-primary full-w" id="mClose">${dict.close}</button>
    `;
    el.querySelector('#mClose')?.addEventListener('click', close);
    return el;
  });
}

export function openStatRankModal(card: CardRecord, key: StatKey, lang: Lang) {
  const dict = t(lang);
  const val = card.stats[key];
  const r = getStatRarity(val);
  const { rank, percentile, extraordinary } = getStatGlobalRank(val);
  showModal((close) => {
    const el = document.createElement('div');
    el.className = 'modal-content center-modal';
    el.innerHTML = `
      <div class="stat-modal-head">
        <h3 class="modal-title">${dict.stats[key]} · ${val}</h3>
        ${val > 100 ? `<span class="rarity-pill badge-${r.toLowerCase()}">${r}</span>` : ''}
      </div>
      <div class="rank-big-num">#${rank.toLocaleString()}</div>
      <p class="modal-sub">${dict.rankOf100B(rank.toLocaleString())}</p>
      <div class="rank-pill">${extraordinary ? dict.aboveAll : dict.topPercentile(percentile)}</div>
      <button type="button" class="btn-primary full-w" id="mClose">${dict.close}</button>
    `;
    el.querySelector('#mClose')?.addEventListener('click', close);
    return el;
  });
}

export function openTalentModal(talentId: string, rank: number, lang: Lang) {
  const dict = t(lang);
  const def = TALENT_BY_ID[talentId];
  if (!def) return;
  showModal((close) => {
    const el = document.createElement('div');
    el.className = 'modal-content center-modal';
    el.innerHTML = `
      <div class="stat-modal-head">
        <span class="rarity-pill badge-${def.rarity.toLowerCase()}">${def.rarity}</span>
        <h3 class="modal-title">${escapeHtml(def.name[lang])}</h3>
      </div>
      <p class="talent-modal-desc">${escapeHtml(def.desc[lang])}</p>
      <div class="rank-pill">${dict.oneInHumanity(def.oneIn.toLocaleString())}</div>
      <p class="modal-sub">${dict.rankOf100B(rank.toLocaleString())}</p>
      <button type="button" class="btn-primary full-w" id="mClose">${dict.close}</button>
    `;
    el.querySelector('#mClose')?.addEventListener('click', close);
    return el;
  });
}

/**
 * Interactive Level Chest Modal:
 * - Always opens cleanly (shows progress hint if 0 chests)
 * - Requires clicking the chest (or Open All) -> animated shake + lid burst -> explicit "Claim Packs" confirmation!
 */
export function openInteractiveChestModal(lang: Lang) {
  const dict = t(lang);

  showModal((close) => {
    const el = document.createElement('div');
    el.className = 'modal-content center-modal chest-modal';

    const renderClosedStage = () => {
      const pending = store.state.pendingChests;
      if (pending <= 0) {
        const need = Math.max(1, getExpForLevel(store.state.level) - store.state.exp);
        el.innerHTML = `
          <div class="chest-stage-box is-empty">
            <div class="chest-visual">🎁</div>
          </div>
          <h3 class="modal-title">${dict.chestTitle}</h3>
          <p class="modal-sub">${dict.chestEmpty}</p>
          <div class="rank-pill">${dict.chestEmptyHint(need)}</div>
          <button type="button" class="btn-primary full-w" id="mClose">${dict.close}</button>
        `;
        el.querySelector('#mClose')?.addEventListener('click', close);
        return;
      }

      el.innerHTML = `
        <h3 class="modal-title">${dict.chestTitle}</h3>
        <div class="chest-pending-pill">${dict.chestPending(pending)}</div>
        <button type="button" class="chest-stage-box is-ready" id="chestVisualBtn" aria-label="${dict.openChest}">
          <div class="chest-glow-ring"></div>
          <div class="chest-visual">🎁</div>
          <div class="chest-sparkle-1">✦</div>
          <div class="chest-sparkle-2">✦</div>
        </button>
        <p class="modal-sub">${dict.chestTapToOpen}</p>
        <div class="modal-btn-row">
          <button type="button" class="btn-primary" id="openOneBtn">${dict.openChest}</button>
          ${pending > 1 ? `<button type="button" class="btn-secondary" id="openAllBtn">${dict.openAllChests(pending)}</button>` : ''}
        </div>
        <button type="button" class="btn-ghost full-w" id="mClose">${dict.close}</button>
      `;

      const startOpening = (count: number) => {
        const rolled = store.rollChestRewards(count);
        if (!rolled) return;

        const stage = el.querySelector<HTMLElement>('#chestVisualBtn');
        el.querySelectorAll<HTMLButtonElement>('button').forEach((b) => (b.disabled = true));
        stage?.classList.remove('is-ready');
        stage?.classList.add('is-shaking');
        sound.playChestShake();

        setTimeout(() => {
          stage?.classList.remove('is-shaking');
          stage?.classList.add('is-bursting');
          sound.playChest();
        }, 420);

        setTimeout(() => {
          renderClaimStage(rolled.actualCount, rolled.rewards);
        }, 780);
      };

      el.querySelector('#chestVisualBtn')?.addEventListener('click', () => startOpening(1));
      el.querySelector('#openOneBtn')?.addEventListener('click', () => startOpening(1));
      el.querySelector('#openAllBtn')?.addEventListener('click', () => startOpening(pending));
      el.querySelector('#mClose')?.addEventListener('click', close);
    };

    const renderClaimStage = (
      actualCount: number,
      rewards: { packId: string; qty: number }[],
    ) => {
      el.innerHTML = `
        <div class="chest-burst-icon">✨🎁✨</div>
        <h3 class="modal-title">${dict.chestTitle} ${actualCount > 1 ? `×${actualCount}` : ''}</h3>
        <p class="modal-sub">${dict.chestDesc}</p>
        <div class="chest-rewards-grid"></div>
        <button type="button" class="btn-primary full-w" id="claimChestBtn">✓ ${dict.claimRewards}</button>
      `;

      const grid = el.querySelector('.chest-rewards-grid')!;
      rewards.forEach((r, idx) => {
        const pack = PACK_BY_ID[r.packId];
        if (!pack) return;
        const item = document.createElement('div');
        item.className = 'chest-reward-item stagger-item';
        item.style.animationDelay = `${idx * 65}ms`;
        const cv = document.createElement('canvas');
        drawPackCanvas(cv, pack, lang, 74, 104);
        item.appendChild(cv);
        const lbl = document.createElement('div');
        lbl.className = 'chest-reward-lbl';
        lbl.innerHTML = `<strong>${escapeHtml(pack.name[lang])}</strong><span>×${r.qty}</span>`;
        item.appendChild(lbl);
        grid.appendChild(item);
      });

      el.querySelector('#claimChestBtn')?.addEventListener('click', () => {
        sound.playClick();
        store.commitChestClaim(actualCount, rewards);
        if (store.state.pendingChests > 0) {
          renderClosedStage();
        } else {
          close();
        }
      });
    };

    renderClosedStage();
    return el;
  });
}

export function openShareModal(card: CardRecord, lang: Lang) {
  const dict = t(lang);
  const code = encodeCardToCode(card);
  store.recordShare();
  const pngCanvas = renderShareCardPng(card, lang);

  showModal((close) => {
    const el = document.createElement('div');
    el.className = 'modal-content center-modal';
    el.innerHTML = `
      <h3 class="modal-title">${dict.shareTitle}</h3>
      <p class="modal-sub">${dict.shareDesc}</p>
      <div class="share-preview-wrap"></div>
      <div class="share-code-box">${code}</div>
      <div class="modal-btn-row">
        <button type="button" class="btn-secondary" id="copyBtn">${dict.copyCode}</button>
        <button type="button" class="btn-primary" id="dlBtn">${dict.downloadPng}</button>
      </div>
      <button type="button" class="btn-ghost full-w" id="mClose">${dict.close}</button>
    `;
    const preview = el.querySelector('.share-preview-wrap')!;
    pngCanvas.className = 'share-png-preview';
    preview.appendChild(pngCanvas);

    const copyBtn = el.querySelector<HTMLButtonElement>('#copyBtn')!;
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code);
        copyBtn.textContent = dict.copied;
        setTimeout(() => (copyBtn.textContent = dict.copyCode), 1600);
      } catch {
        // fallback selection
        const ta = document.createElement('textarea');
        ta.value = code;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        copyBtn.textContent = dict.copied;
      }
    });

    el.querySelector('#dlBtn')?.addEventListener('click', () => {
      const a = document.createElement('a');
      a.download = `100bcards_${card.no}.png`;
      a.href = pngCanvas.toDataURL('image/png');
      a.click();
    });
    el.querySelector('#mClose')?.addEventListener('click', close);
    return el;
  });
}

export function openGiftsModal(lang: Lang, onCardClaimed: (card: CardRecord) => void) {
  const dict = t(lang);
  store.tickTimers();
  showModal((close) => {
    const el = document.createElement('div');
    el.className = 'modal-content';
    el.innerHTML = `
      <h3 class="modal-title">🎁 ${dict.giftsTitle}</h3>
      <p class="modal-sub">${dict.giftsDesc}</p>
      <div class="gift-counter">${dict.giftsDaily(store.state.gifts.claimedToday, MAX_DAILY_GIFTS)}</div>
      <textarea id="giftCodeInput" class="gift-textarea" rows="2" placeholder="${dict.pastePlaceholder}"></textarea>
      <div id="giftFeedback" class="gift-feedback"></div>
      <div class="modal-btn-row">
        <label class="btn-secondary file-btn">
          📷 ${dict.fromPhoto}
          <input type="file" id="giftFileInput" accept="image/*" hidden />
        </label>
        <button type="button" class="btn-primary" id="claimGiftBtn">${dict.claimGift}</button>
      </div>
      <button type="button" class="btn-ghost full-w" id="mClose">${dict.close}</button>
    `;

    const input = el.querySelector<HTMLTextAreaElement>('#giftCodeInput')!;
    const feedback = el.querySelector<HTMLDivElement>('#giftFeedback')!;
    const fileInput = el.querySelector<HTMLInputElement>('#giftFileInput')!;

    const tryClaimCard = (card: CardRecord | null) => {
      if (!card) {
        feedback.className = 'gift-feedback err';
        feedback.textContent = dict.giftInvalid;
        return;
      }
      const res = store.claimGiftCard(card);
      if (res === 'limit') {
        feedback.className = 'gift-feedback err';
        feedback.textContent = dict.giftLimitReached;
      } else if (res === 'duplicate') {
        feedback.className = 'gift-feedback err';
        feedback.textContent = dict.giftDuplicate;
      } else {
        sound.playCardReveal(card.rarity);
        close();
        onCardClaimed(card);
      }
    };

    el.querySelector('#claimGiftBtn')?.addEventListener('click', () => {
      const raw = input.value.trim();
      const secretPackId = store.redeemSecretPackCode(raw);
      if (secretPackId) {
        const pdef = PACK_BY_ID[secretPackId];
        sound.playChest();
        feedback.className = 'gift-feedback ok';
        feedback.textContent =
          lang === 'zh'
            ? `专属包「${pdef?.name.zh || secretPackId}」已发放至我的卡包！`
            : `Exclusive pack "${pdef?.name.en || secretPackId}" added to My Packs!`;
        input.value = '';
        return;
      }
      const card = decodeCodeToCard(raw);
      tryClaimCard(card);
    });

    fileInput.addEventListener('change', async () => {
      const f = fileInput.files?.[0];
      if (!f) return;
      const card = await decodeCardFromImageFile(f);
      tryClaimCard(card);
    });

    el.querySelector('#mClose')?.addEventListener('click', close);
    return el;
  });
}

export function openIdentityPackModal(
  mode: 'namesake' | 'past_life',
  lang: Lang,
  onConfirm: (name: string) => void,
) {
  const dict = t(lang);
  showModal((close) => {
    const el = document.createElement('div');
    el.className = 'modal-content';
    el.innerHTML = `
      <h3 class="modal-title">${mode === 'namesake' ? dict.namesakeTitle : dict.pastLifeTitle}</h3>
      <p class="modal-sub">${mode === 'namesake' ? dict.namesakeDesc : dict.pastLifeDesc}</p>
      <input type="text" id="identityInput" class="text-input" maxlength="24" placeholder="${dict.namePlaceholder}" />
      <div class="modal-btn-row">
        <button type="button" class="btn-secondary" id="mCancel">${dict.cancel}</button>
        <button type="button" class="btn-primary" id="mConfirm">${dict.confirmOpen}</button>
      </div>
    `;
    const inp = el.querySelector<HTMLInputElement>('#identityInput')!;
    setTimeout(() => inp.focus(), 50);
    const submit = () => {
      const val = inp.value.trim();
      if (!val) {
        inp.focus();
        return;
      }
      close();
      onConfirm(val);
    };
    el.querySelector('#mConfirm')?.addEventListener('click', submit);
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submit();
    });
    el.querySelector('#mCancel')?.addEventListener('click', close);
    return el;
  });
}

export function openAboutModal(lang: Lang, onReset: () => void) {
  const dict = t(lang);
  showModal((close) => {
    const el = document.createElement('div');
    el.className = 'modal-content';
    el.innerHTML = `
      <h3 class="modal-title">${dict.about} · ${dict.appTitle}</h3>
      <p class="modal-sub">${dict.aboutDesc}</p>
      <div class="modal-btn-row">
        <button type="button" class="btn-secondary" id="soundToggleBtn">
          ${store.state.soundEnabled ? '🔊 ' + dict.soundOn : '🔇 ' + dict.soundOff}
        </button>
        <button type="button" class="btn-danger" id="resetBtn">${dict.resetSave}</button>
      </div>
      <button type="button" class="btn-primary full-w" id="mClose">${dict.close}</button>
    `;
    const soundBtn = el.querySelector<HTMLButtonElement>('#soundToggleBtn')!;
    soundBtn.addEventListener('click', () => {
      store.toggleSound();
      soundBtn.textContent = store.state.soundEnabled
        ? '🔊 ' + dict.soundOn
        : '🔇 ' + dict.soundOff;
    });
    el.querySelector('#resetBtn')?.addEventListener('click', () => {
      if (confirm(dict.resetConfirm)) {
        store.resetAll();
        close();
        onReset();
      }
    });
    el.querySelector('#mClose')?.addEventListener('click', close);
    return el;
  });
}
