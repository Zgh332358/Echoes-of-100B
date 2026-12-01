import { CardRecord, EraId, Lang, Rarity, RegionId, StatKey } from '../types';
import { ERAS, REGIONS } from '../data/demography';
import { TALENTS } from '../data/content';
import { t } from '../data/i18n';
import { RARITIES, STAT_KEYS, TOTAL_HUMANS } from '../engine/generator';
import { randomSeed32 } from '../engine/prng';
import { store } from '../state/store';
import { sound } from '../engine/sound';
import { buildFullCardElement } from './cardView';
import { showModal } from './modals';
import { playRarityCinematic } from './rarityCinematic';

const PROP_OPTIONS: { id: string; zh: string; en: string }[] = [
  { id: 'laptop', zh: '笔记本电脑 (AI/科技)', en: 'Laptop (AI / Tech)' },
  { id: 'book', zh: '典籍书卷 (学术/文学)', en: 'Book (Scholar)' },
  { id: 'crown', zh: '王冠 (领袖/传奇)', en: 'Crown (Leader)' },
  { id: 'palette', zh: '画板 (艺术/视觉)', en: 'Palette (Artist)' },
  { id: 'flask', zh: '实验瓶 (科学/探索)', en: 'Flask (Science)' },
  { id: 'tool', zh: '工程器具 (制造/机器人)', en: 'Tool (Engineering)' },
  { id: 'scroll', zh: '古卷 (哲学/史家)', en: 'Scroll (History)' },
  { id: 'sword', zh: '长剑 (侠客/将领)', en: 'Sword (Warrior)' },
  { id: 'harp', zh: '竖琴 (音乐)', en: 'Harp (Music)' },
  { id: 'coin', zh: '金币 (商贾/创业)', en: 'Coin (Merchant)' },
  { id: 'staff', zh: '权杖 (智者)', en: 'Staff (Sage)' },
  { id: 'none', zh: '无道具', en: 'None' },
];

const RECOMMENDED_STATS: Record<Rarity, Record<StatKey, number>> = {
  N: { body: 58, mind: 62, joy: 66, fame: 42, luck: 55, looks: 60 },
  R: { body: 74, mind: 108, joy: 78, fame: 76, luck: 82, looks: 75 },
  SR: { body: 82, mind: 128, joy: 88, fame: 122, luck: 96, looks: 84 },
  SSR: { body: 88, mind: 152, joy: 104, fame: 148, luck: 120, looks: 96 },
  UR: { body: 96, mind: 175, joy: 126, fame: 172, luck: 145, looks: 112 },
};

function computeRecommendedScore(rarity: Rarity, stats: Record<StatKey, number>): number {
  const avg = Object.values(stats).reduce((a, b) => a + b, 0) / 6;
  const bonus: Record<Rarity, number> = { N: 0, R: 8, SR: 18, SSR: 28, UR: 42 };
  return Math.max(1, Math.round(avg + bonus[rarity]));
}

export function openCustomCardForgeModal(
  lang: Lang,
  onForged: (card: CardRecord) => void,
) {
  const dict = t(lang);
  const isZh = lang === 'zh';

  // Editable draft state
  const draft = {
    rarity: 'UR' as Rarity,
    nameZh: isZh ? '星辰旅者' : 'Star Voyager',
    nameEn: 'Star Voyager',
    gender: 'M' as 'M' | 'F',
    no: 99_888_888_888,
    seed: randomSeed32(),
    birthYear: 1998,
    drawnAgeYears: 27,
    lifespanYears: 92,
    era: 'modern' as EraId,
    region: 'china' as RegionId,
    polityZh: '自定义纪元 · 星海研究院',
    polityEn: 'Custom Era · Starlight Lab',
    jobZh: '未来架构师 · 造梦人',
    jobEn: 'Future Architect & Dreamer',
    wishZh: '在千亿人类星河中，刻下属于自己的璀璨坐标。',
    wishEn: 'Carve my own radiant coordinate across the galaxy of 100 billion souls.',
    prop: 'laptop',
    stats: { ...RECOMMENDED_STATS.UR } as Record<StatKey, number>,
    customScoreEnabled: false,
    score: computeRecommendedScore('UR', RECOMMENDED_STATS.UR),
    talentIds: ['ai_architecture', 'scaling_vision', 'epoch_voice'] as string[],
  };

  const buildPreviewCard = (): CardRecord => {
    const clampedNo = Math.max(1, Math.min(TOTAL_HUMANS, Math.floor(Number(draft.no) || 1)));
    const drawnMonths = Math.max(0, Math.min(1500, Math.round((Number(draft.drawnAgeYears) || 0) * 12)));
    const lifeMonths = Math.max(drawnMonths, Math.min(1800, Math.round((Number(draft.lifespanYears) || 80) * 12)));
    const birthYear = Math.max(-300000, Math.min(2026, Math.round(Number(draft.birthYear) || 1998)));
    const drawnYear = Math.min(2026, birthYear + Math.floor(drawnMonths / 12));
    const score = draft.customScoreEnabled
      ? Math.max(1, Math.min(999, Math.round(Number(draft.score) || 100)))
      : computeRecommendedScore(draft.rarity, draft.stats);

    return {
      id: `CUSTOM_${draft.seed.toString(36)}_${Date.now().toString(36)}`,
      no: clampedNo,
      seed: draft.seed,
      rarity: draft.rarity,
      score,
      isLegend: true,
      isCustom: true,
      nameZh: draft.nameZh.trim() || '无名旅者',
      nameEn: draft.nameEn.trim() || draft.nameZh.trim() || 'Unnamed Voyager',
      birthYear,
      drawnYear,
      region: draft.region,
      era: draft.era,
      polityZh: draft.polityZh.trim() || '自定义纪元',
      polityEn: draft.polityEn.trim() || draft.polityZh.trim() || 'Custom Era',
      gender: draft.gender,
      jobId: 'custom',
      jobZh: draft.jobZh.trim() || '自定义身份',
      jobEn: draft.jobEn.trim() || draft.jobZh.trim() || 'Custom Role',
      drawnAgeMonths: drawnMonths,
      lifespanMonths: lifeMonths,
      wishZh: draft.wishZh.trim(),
      wishEn: draft.wishEn.trim() || draft.wishZh.trim(),
      stats: { ...draft.stats },
      talents: draft.talentIds.map((id, idx) => ({ id, rank: idx + 1 })),
      prop: draft.prop,
      obtainedAt: Date.now(),
      packId: 'custom_forge',
    };
  };

  showModal((close) => {
    const remaining = store.getCustomForgeRemaining();
    const nextLv = store.getNextCustomForgeLevel();

    const el = document.createElement('div');
    el.className = 'modal-content custom-forge-modal';

    el.innerHTML = `
      <div class="cf-head">
        <div>
          <h3 class="modal-title">✨ ${dict.customForgeTitle}</h3>
          <p class="modal-sub cf-sub">${dict.customForgeSub}</p>
        </div>
        <button type="button" class="cf-close-x" id="cfCloseX" aria-label="${dict.close}">✕</button>
      </div>
      <div class="cf-chance-bar ${remaining > 0 ? 'has-chance' : 'no-chance'}">
        <span>${dict.customForgeChances(remaining, nextLv)}</span>
      </div>

      <div class="cf-rarity-row" id="cfRarityRow">
        ${RARITIES.map(
          (r) => `
          <button type="button" class="cf-rarity-btn r-${r.toLowerCase()} ${r === draft.rarity ? 'active' : ''}" data-r="${r}">
            ${r}
          </button>
        `,
        ).join('')}
      </div>

      <div class="cf-workspace">
        <div class="cf-preview-col">
          <div class="cf-preview-label">${isZh ? '实时 3D 卡面预览' : 'Live 3D Preview'}</div>
          <div class="cf-preview-mount" id="cfPreviewMount"></div>
        </div>

        <div class="cf-form-col">
          <div class="cf-grid-2">
            <label class="cf-field">
              <span>${isZh ? '中文姓名' : 'Name (ZH)'}</span>
              <input type="text" class="text-input cf-inp" id="cfNameZh" maxlength="24" value="${draft.nameZh}" />
            </label>
            <label class="cf-field">
              <span>${isZh ? '英文姓名' : 'Name (EN)'}</span>
              <input type="text" class="text-input cf-inp" id="cfNameEn" maxlength="32" value="${draft.nameEn}" />
            </label>
          </div>

          <div class="cf-grid-3">
            <label class="cf-field">
              <span>${isZh ? '性别' : 'Gender'}</span>
              <select class="text-input cf-inp" id="cfGender">
                <option value="M" ${draft.gender === 'M' ? 'selected' : ''}>${dict.male}</option>
                <option value="F" ${draft.gender === 'F' ? 'selected' : ''}>${dict.female}</option>
              </select>
            </label>
            <label class="cf-field">
              <span>${isZh ? '时代' : 'Era'}</span>
              <select class="text-input cf-inp" id="cfEra">
                ${ERAS.map((e) => `<option value="${e.id}" ${e.id === draft.era ? 'selected' : ''}>${e.name[lang]}</option>`).join('')}
              </select>
            </label>
            <label class="cf-field">
              <span>${isZh ? '地域' : 'Region'}</span>
              <select class="text-input cf-inp" id="cfRegion">
                ${REGIONS.map((rg) => `<option value="${rg.id}" ${rg.id === draft.region ? 'selected' : ''}>${rg.name[lang]}</option>`).join('')}
              </select>
            </label>
          </div>

          <div class="cf-grid-3">
            <label class="cf-field">
              <span>${isZh ? '出生年份 (负=公元前)' : 'Birth Year'}</span>
              <input type="number" class="text-input cf-inp" id="cfBirth" min="-300000" max="2026" value="${draft.birthYear}" />
            </label>
            <label class="cf-field">
              <span>${isZh ? '抽取年龄 (岁)' : 'Age Drawn'}</span>
              <input type="number" class="text-input cf-inp" id="cfAge" min="0" max="125" value="${draft.drawnAgeYears}" />
            </label>
            <label class="cf-field">
              <span>${isZh ? '总寿命 (岁)' : 'Lifespan'}</span>
              <input type="number" class="text-input cf-inp" id="cfLife" min="1" max="150" value="${draft.lifespanYears}" />
            </label>
          </div>

          <div class="cf-grid-2">
            <label class="cf-field">
              <span>${isZh ? '归属机构 / 政权' : 'Organization / Polity'}</span>
              <input type="text" class="text-input cf-inp" id="cfPolity" maxlength="44" value="${draft.polityZh}" />
            </label>
            <label class="cf-field">
              <span>${isZh ? '职业 / 称号' : 'Role / Title'}</span>
              <input type="text" class="text-input cf-inp" id="cfJob" maxlength="44" value="${draft.jobZh}" />
            </label>
          </div>

          <div class="cf-grid-2">
            <label class="cf-field">
              <span>${isZh ? '人类编号 NO. (1~1000亿)' : 'Human NO. (1~100B)'}</span>
              <div class="cf-inline-row">
                <input type="number" class="text-input cf-inp" id="cfNo" min="1" max="100000000000" value="${draft.no}" />
                <button type="button" class="btn-secondary cf-mini-btn" id="cfRandSeed" title="${isZh ? '随机外观与编号' : 'Randomize'}">🎲</button>
              </div>
            </label>
            <label class="cf-field">
              <span>${isZh ? '立绘道具' : 'Portrait Prop'}</span>
              <select class="text-input cf-inp" id="cfProp">
                ${PROP_OPTIONS.map((p) => `<option value="${p.id}" ${p.id === draft.prop ? 'selected' : ''}>${isZh ? p.zh : p.en}</option>`).join('')}
              </select>
            </label>
          </div>

          <label class="cf-field">
            <span>${isZh ? '此刻心愿' : 'Wish / Quote'}</span>
            <input type="text" class="text-input cf-inp" id="cfWish" maxlength="80" value="${draft.wishZh}" />
          </label>

          <div class="cf-section-head">
            <span>${isZh ? '六维属性 (0 ~ 199)' : 'Six Attributes (0 ~ 199)'}</span>
            <button type="button" class="cf-link-btn" id="cfAutoFill">${dict.customForgeAutoFill}</button>
          </div>
          <div class="cf-stats-grid">
            ${STAT_KEYS.map(
              (k) => `
              <label class="cf-stat-item">
                <span>${dict.stats[k]}</span>
                <input type="number" class="text-input cf-stat-inp" data-stat="${k}" min="0" max="199" value="${draft.stats[k]}" />
              </label>
            `,
            ).join('')}
          </div>

          <div class="cf-score-row">
            <label class="cf-check-label">
              <input type="checkbox" id="cfCustomScoreChk" />
              <span>${isZh ? '手动指定综合评分' : 'Override Total Score'}</span>
            </label>
            <input type="number" class="text-input cf-score-inp" id="cfScoreInp" min="1" max="999" value="${draft.score}" disabled />
          </div>

          <div class="cf-section-head">
            <span>${isZh ? '选择天赋标签' : 'Select Talents'} (<strong id="cfTalentCnt">${draft.talentIds.length}</strong>/9)</span>
          </div>
          <div class="cf-talent-picker" id="cfTalentPicker">
            ${TALENTS.map((tl) => {
              const sel = draft.talentIds.includes(tl.id);
              return `
                <button type="button" class="cf-tl-chip badge-${tl.rarity.toLowerCase()} ${sel ? 'selected' : ''}" data-tid="${tl.id}">
                  <span class="cf-tl-r">${tl.rarity}</span>
                  <span>${tl.name[lang]}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="cf-footer">
        <button type="button" class="btn-secondary" id="cfCancel">${dict.cancel}</button>
        <button type="button" class="btn-primary cf-mint-btn" id="cfMintBtn" ${remaining > 0 ? '' : 'disabled'}>
          ${remaining > 0 ? dict.customForgeBtn : dict.customForgeNoChance}
        </button>
      </div>
    `;

    // Enlarge modal box for comfortable two-column editor
    requestAnimationFrame(() => {
      el.closest('.modal-box')?.classList.add('modal-box-wide');
    });

    const previewMount = el.querySelector('#cfPreviewMount') as HTMLElement;
    const scoreInp = el.querySelector('#cfScoreInp') as HTMLInputElement;
    const customScoreChk = el.querySelector('#cfCustomScoreChk') as HTMLInputElement;

    const refreshPreview = () => {
      if (!draft.customScoreEnabled) {
        draft.score = computeRecommendedScore(draft.rarity, draft.stats);
        scoreInp.value = String(draft.score);
      }
      const card = buildPreviewCard();
      previewMount.innerHTML = '';
      const cardEl = buildFullCardElement(
        card,
        lang,
        false,
        {
          onToggleFavorite: () => {},
          onLifespanClick: () => {},
          onStatClick: () => {},
          onTalentClick: () => {},
        },
        { showShare: false, animateEnter: false },
      );
      previewMount.appendChild(cardEl);
    };

    // Rarity switcher (instant live preview!)
    el.querySelectorAll<HTMLButtonElement>('.cf-rarity-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextR = btn.dataset.r as Rarity;
        draft.rarity = nextR;
        sound.playClick();
        el.querySelectorAll('.cf-rarity-btn').forEach((b) => b.classList.toggle('active', b === btn));
        refreshPreview();
      });
    });

    // Auto-fill recommended stats for currently selected rarity
    el.querySelector('#cfAutoFill')?.addEventListener('click', () => {
      sound.playClick();
      draft.stats = { ...RECOMMENDED_STATS[draft.rarity] };
      el.querySelectorAll<HTMLInputElement>('.cf-stat-inp').forEach((inp) => {
        const k = inp.dataset.stat as StatKey;
        inp.value = String(draft.stats[k]);
      });
      refreshPreview();
    });

    // Bind text/select/number inputs
    const bindInput = (sel: string, cb: (val: string) => void) => {
      const node = el.querySelector(sel) as HTMLInputElement | HTMLSelectElement | null;
      if (!node) return;
      node.addEventListener('input', () => {
        cb(node.value);
        refreshPreview();
      });
      node.addEventListener('change', () => {
        cb(node.value);
        refreshPreview();
      });
    };

    bindInput('#cfNameZh', (v) => { draft.nameZh = v; });
    bindInput('#cfNameEn', (v) => { draft.nameEn = v; });
    bindInput('#cfGender', (v) => { draft.gender = v === 'F' ? 'F' : 'M'; });
    bindInput('#cfEra', (v) => { draft.era = v as EraId; });
    bindInput('#cfRegion', (v) => { draft.region = v as RegionId; });
    bindInput('#cfBirth', (v) => { draft.birthYear = Number(v); });
    bindInput('#cfAge', (v) => { draft.drawnAgeYears = Number(v); });
    bindInput('#cfLife', (v) => { draft.lifespanYears = Number(v); });
    bindInput('#cfPolity', (v) => { draft.polityZh = v; draft.polityEn = v; });
    bindInput('#cfJob', (v) => { draft.jobZh = v; draft.jobEn = v; });
    bindInput('#cfNo', (v) => { draft.no = Number(v); });
    bindInput('#cfProp', (v) => { draft.prop = v; });
    bindInput('#cfWish', (v) => { draft.wishZh = v; draft.wishEn = v; });

    el.querySelector('#cfRandSeed')?.addEventListener('click', () => {
      sound.playClick();
      draft.seed = randomSeed32();
      draft.no = Math.floor(90_000_000_000 + Math.random() * 9_999_999_999);
      const noInp = el.querySelector('#cfNo') as HTMLInputElement;
      if (noInp) noInp.value = String(draft.no);
      refreshPreview();
    });

    el.querySelectorAll<HTMLInputElement>('.cf-stat-inp').forEach((inp) => {
      inp.addEventListener('input', () => {
        const k = inp.dataset.stat as StatKey;
        const val = Math.max(0, Math.min(199, Math.round(Number(inp.value) || 0)));
        draft.stats[k] = val;
        refreshPreview();
      });
    });

    customScoreChk.addEventListener('change', () => {
      draft.customScoreEnabled = customScoreChk.checked;
      scoreInp.disabled = !draft.customScoreEnabled;
      refreshPreview();
    });
    scoreInp.addEventListener('input', () => {
      draft.score = Number(scoreInp.value) || 100;
      refreshPreview();
    });

    // Talent toggle picker (up to 9 talents)
    const talentCntEl = el.querySelector('#cfTalentCnt') as HTMLElement;
    el.querySelectorAll<HTMLButtonElement>('.cf-tl-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const tid = chip.dataset.tid!;
        const idx = draft.talentIds.indexOf(tid);
        if (idx >= 0) {
          draft.talentIds.splice(idx, 1);
          chip.classList.remove('selected');
        } else if (draft.talentIds.length < 9) {
          draft.talentIds.push(tid);
          chip.classList.add('selected');
        }
        sound.playClick();
        talentCntEl.textContent = String(draft.talentIds.length);
        refreshPreview();
      });
    });

    el.querySelector('#cfCloseX')?.addEventListener('click', close);
    el.querySelector('#cfCancel')?.addEventListener('click', close);

    el.querySelector('#cfMintBtn')?.addEventListener('click', async () => {
      if (store.getCustomForgeRemaining() <= 0) return;
      const finalCard = buildPreviewCard();
      if (!store.forgeCustomCard(finalCard)) return;
      close();
      if (finalCard.rarity === 'SR' || finalCard.rarity === 'SSR' || finalCard.rarity === 'UR') {
        await playRarityCinematic(finalCard.rarity, lang);
      } else {
        sound.playCardReveal(finalCard.rarity);
      }
      onForged(finalCard);
    });

    refreshPreview();
    return el;
  });
}
