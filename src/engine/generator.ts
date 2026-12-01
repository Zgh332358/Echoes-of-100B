import {
  CardRecord,
  EraId,
  LegendDef,
  Rarity,
  RegionId,
  StatKey,
  TalentInstance,
} from '../types';
import { ERA_BY_ID, ERAS, pickPolityForYear, REGION_BY_ID, REGIONS } from '../data/demography';
import { ensureUniqueName, generatePersonName } from '../data/names';
import { JOBS, LEGENDS, TALENT_BY_ID, TALENTS, WISHES } from '../data/content';
import {
  ACADEMIC_AI_PEOPLE,
  AiLegendDef,
  ALL_AI_PEOPLE,
  CHINA_AI_PEOPLE,
  UNRANKED_SPECIAL_PEOPLE,
  US_AI_PEOPLE,
} from '../data/aiPeople';
import { PACK_BY_ID } from '../data/packs';
import { PackDef } from '../types';
import { hashString32, PRNG, randomSeed32 } from './prng';

/** Unified registry of all curated historical legends + 535 real AI Practitioners + unranked cameos (fits inside 10-bit share code <= 1023) */
export const ALL_CURATED_CHARACTERS: LegendDef[] = [
  ...LEGENDS,
  ...ALL_AI_PEOPLE,
  ...UNRANKED_SPECIAL_PEOPLE,
];

/**
 * Returns all unowned AI practitioners eligible for a given pack & target rarity
 * strictly respecting the pack's region, era, and continent rules.
 */
function getEligibleAiForPack(
  pack: PackDef,
  rarity: Rarity,
  ownedLegendIds: Set<string>,
  ownedNames: Set<string>,
): AiLegendDef[] {
  // AI practitioners only exist in top 3 tiers (SR / SSR / UR); Academic only UR / SSR
  if (rarity === 'N' || rarity === 'R') return [];
  if (pack.specialPrompt) return [];

  return ALL_AI_PEOPLE.filter((p) => {
    if (p.rarity !== rarity) return false;
    if (ownedLegendIds.has(p.id) || ownedNames.has(p.name.zh)) return false;
    if (pack.regionFilter && p.region !== pack.regionFilter) return false;
    if (pack.eraFilter && p.era !== pack.eraFilter) return false;
    if (pack.legendContinent && p.continent !== pack.legendContinent) return false;
    return true;
  });
}

/**
 * Boosted integration mix ratio for blending the 800 AI practitioners deeply into 100B packs
 * whenever a high-rarity slot (SR / SSR / UR) is rolled and the pack's rules allow them.
 */
function getAiMixChance(pack: PackDef, rarity: Rarity): number {
  if (rarity === 'N' || rarity === 'R') return 0;
  if (pack.eraFilter === 'modern') {
    return rarity === 'UR' ? 0.9 : rarity === 'SSR' ? 0.86 : 0.8;
  }
  if (pack.statBias === 'mind') {
    return rarity === 'UR' ? 0.85 : rarity === 'SSR' ? 0.8 : 0.74;
  }
  if (pack.regionFilter) {
    return rarity === 'UR' ? 0.8 : rarity === 'SSR' ? 0.76 : 0.7;
  }
  if (pack.category === 'rarity') {
    return rarity === 'UR' ? 0.72 : rarity === 'SSR' ? 0.68 : 0.62;
  }
  return rarity === 'UR' ? 0.7 : rarity === 'SSR' ? 0.65 : 0.58;
}

/**
 * AI Pioneer Resonance Breakthrough probability on N/R rolls inside AI-compliant packs.
 * Strictly 0% on packs whose era/region/special rules exclude modern AI practitioners.
 */
function getAiBreakthroughChance(pack: PackDef): number {
  if (pack.specialPrompt || pack.legendsOnly) return 0;
  if (pack.eraFilter && pack.eraFilter !== 'modern') return 0;
  if (pack.regionFilter && !['china', 'americas', 'france', 'japan'].includes(pack.regionFilter)) {
    return 0;
  }
  if (pack.eraFilter === 'modern') return 0.18;
  if (pack.statBias === 'mind') return 0.14;
  if (pack.regionFilter === 'china' || pack.regionFilter === 'americas') return 0.12;
  if (pack.regionFilter === 'france') return 0.09;
  if (pack.regionFilter === 'japan') return 0.04;
  return 0.075;
}

export const TOTAL_HUMANS = 100_000_000_000;
export const RARITIES: Rarity[] = ['N', 'R', 'SR', 'SSR', 'UR'];
export const STAT_KEYS: StatKey[] = ['body', 'mind', 'joy', 'fame', 'luck', 'looks'];

export const RARITY_EXP: Record<Rarity, number> = {
  N: 1,
  R: 2,
  SR: 4,
  SSR: 7,
  UR: 12,
};

export function rarityIndex(r: Rarity): number {
  return RARITIES.indexOf(r);
}

/**
 * Early-friendly high-rarity ramp calibrated for 3-minute core sessions + boosted AI presence:
 * Lv 1: N ~73.4%, R ~20.5%, SR ~4.84%, SSR ~1.03%, UR ~0.21%
 * Lv 15: N ~55.7%, R ~21.0%, SR ~7.8%, SSR ~2.09%, UR ~0.50% (wait: normalized cleanly below)
 */
export function getDropRates(level: number): Record<Rarity, number> {
  const d = Math.max(0, level - 1);
  const wN = 1.0;
  const wR = 0.28 * (1 + 0.025 * d);
  const wSR = 0.066 * (1 + 0.08 * d);
  const wSSR = 0.014 * (1 + 0.12 * d);
  const wUR = 0.0028 * (1 + 0.16 * d);
  const sum = wN + wR + wSR + wSSR + wUR;
  return {
    N: wN / sum,
    R: wR / sum,
    SR: wSR / sum,
    SSR: wSSR / sum,
    UR: wUR / sum,
  };
}

export function getStatRarity(value: number): Rarity {
  if (value >= 156) return 'UR';
  if (value >= 136) return 'SSR';
  if (value >= 116) return 'SR';
  if (value > 100) return 'R';
  return 'N';
}

export function getStatGlobalRank(value: number): { rank: number; percentile: string; extraordinary: boolean } {
  if (value <= 100) {
    const pct = Math.min(99.99, Math.max(0.05, value + 0.25));
    const rank = Math.max(1, Math.floor(TOTAL_HUMANS * (1 - pct / 100)));
    return { rank, percentile: pct.toFixed(2), extraordinary: false };
  }
  const over = value - 100;
  const rank = Math.max(1, Math.floor(TOTAL_HUMANS * 0.005 * Math.exp(-0.175 * over)));
  const pct = Math.min(99.999999, (1 - rank / TOTAL_HUMANS) * 100);
  return { rank, percentile: pct.toFixed(4), extraordinary: true };
}

export function getLifespanGlobalRank(months: number): { rank: number; percentile: string } {
  const years = months / 12;
  // Historical cumulative lifespan CDF across all 100B humans (~30% under 5, median ~28y, top 1% ~86y, top 0.01% ~100y)
  let cdf: number;
  if (years < 5) {
    cdf = 0.30 * (years / 5);
  } else if (years < 30) {
    cdf = 0.30 + 0.24 * ((years - 5) / 25);
  } else if (years < 65) {
    cdf = 0.54 + 0.32 * ((years - 30) / 35);
  } else if (years < 85) {
    cdf = 0.86 + 0.125 * ((years - 65) / 20);
  } else {
    cdf = 0.985 + 0.01499 * (1 - Math.exp(-(years - 85) / 8.5));
  }
  cdf = Math.min(0.99999995, Math.max(0.0005, cdf));
  const rank = Math.max(1, Math.floor(TOTAL_HUMANS * (1 - cdf)));
  return { rank, percentile: (cdf * 100).toFixed(2) };
}

export function formatNo(no: number): string {
  return String(Math.max(1, Math.min(TOTAL_HUMANS, Math.floor(no)))).padStart(11, '0');
}

function rollRarity(rng: PRNG, level: number, minRarity?: Rarity): Rarity {
  const rates = getDropRates(level);
  const minIdx = minRarity ? rarityIndex(minRarity) : 0;
  const entries = RARITIES.filter((_, idx) => idx >= minIdx).map((r) => ({
    item: r,
    weight: rates[r],
  }));
  return rng.pickWeighted(entries);
}

function sampleEra(rng: PRNG, eraFilter?: EraId): EraId {
  if (eraFilter) return eraFilter;
  const entries = ERAS.map((e) => ({
    item: e.id,
    weight: e.noEnd - e.noStart + 1,
  }));
  return rng.pickWeighted(entries);
}

function sampleRegionForEra(rng: PRNG, eraId: EraId, regionFilter?: RegionId): RegionId {
  if (regionFilter) return regionFilter;
  const era = ERA_BY_ID[eraId];
  const entries = Object.entries(era.regionWeights).map(([id, weight]) => ({
    item: id as RegionId,
    weight: weight ?? 1,
  }));
  return rng.pickWeighted(entries);
}

function buildLegendCard(legend: LegendDef, seed: number, packId: string): CardRecord {
  const rng = new PRNG(seed);
  const talents: TalentInstance[] = legend.talents.map((id) => {
    const def = TALENT_BY_ID[id];
    const maxRank = Math.max(5, Math.floor(TOTAL_HUMANS / (def ? def.oneIn : 1000)));
    const rank = rng.int(1, Math.min(maxRank, 500));
    return { id, rank };
  });

  const statVals = Object.values(legend.stats);
  const avgStat = statVals.reduce((a, b) => a + b, 0) / 6;
  const rarityBonus: Record<Rarity, number> = { N: 0, R: 8, SR: 18, SSR: 28, UR: 42 };
  const score = Math.round(avgStat + rarityBonus[legend.rarity]);

  return {
    id: `L_${legend.id}_${seed.toString(36)}`,
    no: legend.no,
    seed,
    rarity: legend.rarity,
    score,
    isLegend: true,
    legendId: legend.id,
    unranked: legend.unranked,
    nameZh: legend.name.zh,
    nameEn: legend.name.en,
    birthYear: legend.birthYear,
    birthDateZh: legend.birthDateLabel?.zh,
    birthDateEn: legend.birthDateLabel?.en,
    drawnYear: legend.birthYear + Math.floor(legend.drawnAgeMonths / 12),
    region: legend.region,
    era: legend.era,
    polityZh: legend.polity.zh,
    polityEn: legend.polity.en,
    gender: legend.gender,
    jobId: legend.id,
    jobZh: legend.job.zh,
    jobEn: legend.job.en,
    drawnAgeMonths: legend.drawnAgeMonths,
    lifespanMonths: legend.lifespanMonths,
    wishZh: legend.wish.zh,
    wishEn: legend.wish.en,
    stats: { ...legend.stats },
    talents,
    prop: legend.prop,
    obtainedAt: Date.now(),
    packId,
  };
}

export interface DeterministicCardParams {
  no: number;
  rarity: Rarity;
  region: RegionId;
  era: EraId;
  seed: number;
  statBias?: StatKey;
  packId?: string;
  specialMode?: 'namesake' | 'past_life';
  specialOwnerName?: string;
}

export function reconstructProceduralCard(p: DeterministicCardParams): CardRecord {
  const rng = new PRNG(p.seed);
  const eraDef = ERA_BY_ID[p.era];
  const regDef = REGION_BY_ID[p.region];

  // Birth year derived smoothly from NO within era range
  const progress = Math.min(
    1,
    Math.max(0, (p.no - eraDef.noStart) / Math.max(1, eraDef.noEnd - eraDef.noStart)),
  );
  const birthYear = Math.round(eraDef.yearStart + progress * (eraDef.yearEnd - eraDef.yearStart));

  const gender: 'M' | 'F' = rng.next() < 0.505 ? 'M' : 'F';
  const polity = pickPolityForYear(regDef, p.era, birthYear, (arr) => rng.pick(arr));

  // Lifespan sampling with realistic historical infant mortality + adult bell curve
  let lifespanMonths: number;
  if (rng.next() < eraDef.infantMortality) {
    lifespanMonths = rng.int(1, 58);
  } else {
    const rawYears = Math.round(rng.gauss(eraDef.medianAdultAge + 14, 17));
    const clampedYears = Math.max(6, Math.min(eraDef.maxAge, rawYears));
    lifespanMonths = clampedYears * 12 + rng.int(0, 11);
  }
  // Drawn age within lifespan (slightly biased toward active life when older)
  const drawnAgeMonths =
    lifespanMonths <= 12
      ? rng.int(0, lifespanMonths)
      : Math.min(lifespanMonths, Math.max(1, Math.floor(rng.next() * lifespanMonths)));

  const drawnYear = Math.min(2026, birthYear + Math.floor(drawnAgeMonths / 12));

  // Name
  const generatedName = generatePersonName(rng, p.region, p.era, gender);
  const nameZh = p.specialMode === 'namesake' && p.specialOwnerName ? p.specialOwnerName : generatedName.zh;
  const nameEn = p.specialMode === 'namesake' && p.specialOwnerName ? p.specialOwnerName : generatedName.en;

  // Job / life stage
  const ageYears = drawnAgeMonths / 12;
  let jobId: string;
  let jobZh: string;
  let jobEn: string;
  let prop = 'none';
  if (ageYears < 1) {
    jobId = 'infant';
    jobZh = '婴儿';
    jobEn = 'Infant';
  } else if (ageYears < 4) {
    jobId = 'toddler';
    jobZh = '幼童';
    jobEn = 'Toddler';
  } else if (ageYears < 12) {
    jobId = 'child';
    jobZh = '孩童';
    jobEn = 'Child';
  } else if (ageYears < 17 && rng.next() < 0.55) {
    jobId = 'teenager';
    jobZh = '少年';
    jobEn = 'Teenager';
  } else {
    const validJobs = JOBS.filter((j) => j.eras.includes(p.era));
    const pickedJob = rng.pick(validJobs.length ? validJobs : JOBS);
    jobId = pickedJob.id;
    jobZh = pickedJob.name.zh;
    jobEn = pickedJob.name.en;
    prop = pickedJob.prop;
  }

  // Six attributes (0-100 baseline + rarity breakthroughs >100)
  const stats: Record<StatKey, number> = {
    body: rng.int(8, 96),
    mind: rng.int(8, 96),
    joy: rng.int(8, 96),
    fame: rng.int(4, 92),
    luck: rng.int(8, 96),
    looks: rng.int(8, 96),
  };

  if (p.statBias) {
    stats[p.statBias] = Math.min(132, Math.max(stats[p.statBias] + rng.int(22, 42), 78));
  }

  const boostCountByRarity: Record<Rarity, number> = { N: 0, R: 1, SR: 2, SSR: 3, UR: 4 };
  const boostRangeByRarity: Record<Rarity, [number, number]> = {
    N: [0, 0],
    R: [102, 118],
    SR: [114, 136],
    SSR: [130, 155],
    UR: [148, 174],
  };

  const boostCount = boostCountByRarity[p.rarity];
  if (boostCount > 0) {
    const keys = [...STAT_KEYS];
    if (p.statBias) {
      // prioritize biased stat first
      const idx = keys.indexOf(p.statBias);
      if (idx > 0) [keys[0], keys[idx]] = [keys[idx], keys[0]];
    }
    for (let i = 0; i < boostCount; i++) {
      const pickIdx = i === 0 && p.statBias ? 0 : rng.int(i, keys.length - 1);
      [keys[i], keys[pickIdx]] = [keys[pickIdx], keys[i]];
      const [lo, hi] = boostRangeByRarity[p.rarity];
      const decay = i * 7;
      stats[keys[i]] = Math.max(101, rng.int(Math.max(101, lo - decay), Math.max(106, hi - decay)));
    }
    // Slight floor uplift on other stats for high rarities
    const floor = p.rarity === 'UR' ? 52 : p.rarity === 'SSR' ? 40 : p.rarity === 'SR' ? 28 : 16;
    for (const k of STAT_KEYS) {
      if (stats[k] < floor) stats[k] = rng.int(floor, floor + 26);
    }
  }

  // Talents
  const talentCountByRarity: Record<Rarity, [number, number]> = {
    N: [0, 2],
    R: [1, 3],
    SR: [2, 5],
    SSR: [4, 7],
    UR: [5, 9],
  };
  const [tMin, tMax] = talentCountByRarity[p.rarity];
  const tCount = rng.int(tMin, tMax);
  const pickedTalentIds = new Set<string>();
  const talents: TalentInstance[] = [];

  const maxTalentRarityIdx = rarityIndex(p.rarity);
  for (let i = 0; i < tCount; i++) {
    const targetMax = i === 0 ? maxTalentRarityIdx : Math.max(0, maxTalentRarityIdx - rng.int(0, 2));
    const candidates = TALENTS.filter(
      (t) =>
        !pickedTalentIds.has(t.id) &&
        (i === 0 ? rarityIndex(t.rarity) === targetMax : rarityIndex(t.rarity) <= targetMax),
    );
    const pool = candidates.length ? candidates : TALENTS.filter((t) => !pickedTalentIds.has(t.id));
    if (!pool.length) break;
    const chosen = rng.pick(pool);
    pickedTalentIds.add(chosen.id);
    const maxRank = Math.max(5, Math.floor(TOTAL_HUMANS / chosen.oneIn));
    const rank = rng.int(1, maxRank);
    talents.push({ id: chosen.id, rank });
  }
  talents.sort((a, b) => rarityIndex(TALENT_BY_ID[b.id].rarity) - rarityIndex(TALENT_BY_ID[a.id].rarity));

  // Wish by age stage
  let wishZh = '';
  let wishEn = '';
  if (drawnAgeMonths >= 10) {
    const bucket =
      ageYears < 4
        ? WISHES.toddler
        : ageYears < 13
          ? WISHES.child
          : ageYears < 20
            ? WISHES.teen
            : ageYears < 55
              ? WISHES.adult
              : WISHES.elder;
    const w = rng.pick(bucket);
    wishZh = w.zh;
    wishEn = w.en;
  }

  // Overall score calculation
  const avgStat = Object.values(stats).reduce((a, b) => a + b, 0) / 6;
  const overBonus = Object.values(stats).reduce((acc, v) => acc + Math.max(0, v - 100) * 0.45, 0);
  const talentBonus = talents.reduce((acc, t) => acc + (rarityIndex(TALENT_BY_ID[t.id].rarity) + 1) * 3.5, 0);
  const rarityFloor: Record<Rarity, number> = { N: 8, R: 72, SR: 112, SSR: 138, UR: 168 };
  const score = Math.max(rarityFloor[p.rarity], Math.round(avgStat + overBonus + talentBonus));

  return {
    id: `${formatNo(p.no)}_${p.seed.toString(36)}`,
    no: p.no,
    seed: p.seed,
    rarity: p.rarity,
    score,
    isLegend: false,
    nameZh,
    nameEn,
    birthYear,
    drawnYear,
    region: p.region,
    era: p.era,
    polityZh: polity.name.zh,
    polityEn: polity.name.en,
    gender,
    jobId,
    jobZh,
    jobEn,
    drawnAgeMonths,
    lifespanMonths,
    wishZh,
    wishEn,
    stats,
    talents,
    prop,
    specialMode: p.specialMode,
    specialOwnerName: p.specialOwnerName,
    obtainedAt: Date.now(),
    packId: p.packId ?? 'basic_1',
  };
}

export function reconstructLegendByIndex(legendIdx: number, seed: number, packId = 'gift'): CardRecord | null {
  const legend = ALL_CURATED_CHARACTERS[legendIdx];
  if (!legend) return null;
  return buildLegendCard(legend, seed, packId);
}

export function getLegendIndex(legendId: string): number {
  return ALL_CURATED_CHARACTERS.findIndex((l) => l.id === legendId);
}

export interface DrawDedupeContext {
  ownedLegendIds?: Set<string>;
  ownedNos?: Set<number>;
  ownedNames?: Set<string>;
}

export function openPackCards(
  packId: string,
  level: number,
  customName?: string,
  dedupe?: DrawDedupeContext,
  minRarityOverride?: Rarity,
): CardRecord[] {
  const pack = PACK_BY_ID[packId] ?? PACK_BY_ID.basic_1;
  const results: CardRecord[] = [];
  const masterRng = new PRNG(randomSeed32());

  const ownedLegendIds = dedupe?.ownedLegendIds ?? new Set<string>();
  const ownedNos = dedupe?.ownedNos ?? new Set<number>();
  const ownedNames = dedupe?.ownedNames ?? new Set<string>();

  for (let i = 0; i < pack.count; i++) {
    // Private guaranteed single-character pack (e.g., Yin Qi / Ailing / Tang Feihu Exclusive Pack)
    if (pack.guaranteedLegendId) {
      const target = ALL_CURATED_CHARACTERS.find((c) => c.id === pack.guaranteedLegendId);
      if (target) {
        const card = buildLegendCard(target, randomSeed32(), pack.id);
        ownedLegendIds.add(target.id);
        ownedNos.add(card.no);
        ownedNames.add(card.nameZh);
        results.push(card);
        continue;
      }
    }

    // Dedicated AI Practitioners / AI Academic Pack (100% real-human database, ZERO duplicate names!)
    if (pack.aiPool) {
      const fullPool =
        pack.aiPool === 'cn'
          ? CHINA_AI_PEOPLE
          : pack.aiPool === 'us'
            ? US_AI_PEOPLE
            : pack.aiPool === 'academic'
              ? ACADEMIC_AI_PEOPLE
              : pack.aiPool === 'cn_academic'
                ? ACADEMIC_AI_PEOPLE.filter((p) => p.aiCountry === 'cn')
                : ALL_AI_PEOPLE;

      const isUnowned = (p: AiLegendDef) => !ownedLegendIds.has(p.id) && !ownedNames.has(p.name.zh);
      let pool = fullPool.filter(isUnowned);

      // If this sub-pool is 100% collected, cascade cleanly to other unowned real AI practitioners (never duplicate!)
      if (pool.length === 0) {
        pool = ALL_AI_PEOPLE.filter(isUnowned);
      }

      if (pool.length > 0) {
        const isAcademicOnly = pack.aiPool === 'academic' || pack.aiPool === 'cn_academic';
        const isGuarantee = i === pack.count - 1;
        const roll = masterRng.next();
        const targetRarity: Rarity = isAcademicOnly
          ? roll < (isGuarantee ? 0.35 : 0.22)
            ? 'UR'
            : 'SSR'
          : isGuarantee
            ? roll < 0.22
              ? 'UR'
              : roll < 0.62
                ? 'SSR'
                : 'SR'
            : roll < 0.12
              ? 'UR'
              : roll < 0.44
                ? 'SSR'
                : 'SR';

        const tierPool = pool.filter((p) => p.rarity === targetRarity);
        const picked = masterRng.pick(tierPool.length ? tierPool : pool);
        const card = buildLegendCard(picked, randomSeed32(), pack.id);
        ownedLegendIds.add(picked.id);
        ownedNos.add(card.no);
        ownedNames.add(card.nameZh);
        results.push(card);
        continue;
      }
      // If ALL 535 real AI practitioners are 100% owned, fall through to unique high-tier 100B human (never duplicate!)
    }

    // Legends-only pack — blends Historical Legends + SSR/UR AI Pioneers, strictly ZERO duplicate names!
    if (pack.legendsOnly) {
      const histBase = pack.legendContinent
        ? LEGENDS.filter((l) => l.continent === pack.legendContinent)
        : LEGENDS;
      const aiBase = ALL_AI_PEOPLE.filter(
        (p) =>
          (p.rarity === 'SSR' || p.rarity === 'UR') &&
          (!pack.legendContinent || p.continent === pack.legendContinent),
      );

      const isUnowned = (l: LegendDef) => !ownedLegendIds.has(l.id) && !ownedNames.has(l.name.zh);
      const unownedHist = histBase.filter(isUnowned);
      const unownedAi = aiBase.filter(isUnowned);

      const wantAi =
        unownedAi.length > 0 &&
        (unownedHist.length === 0 || masterRng.next() < 0.62);

      let pool: LegendDef[] = wantAi
        ? unownedAi
        : unownedHist.length > 0
          ? unownedHist
          : [...LEGENDS, ...ALL_AI_PEOPLE].filter(isUnowned);

      if (pool.length > 0) {
        if (pack.id === 'golden_legends_1') {
          const urPool = pool.filter((l) => l.rarity === 'UR');
          if (urPool.length && masterRng.next() < 0.55) {
            pool = urPool;
          }
        }
        const legend = masterRng.pick(pool);
        const card = buildLegendCard(legend, randomSeed32(), pack.id);
        ownedLegendIds.add(legend.id);
        ownedNos.add(card.no);
        ownedNames.add(card.nameZh);
        results.push(card);
        continue;
      }
      // If ALL curated characters are 100% owned, fall through to unique SSR/UR procedural human (never duplicate!)
    }

    // Standard / Regional / Era / Stat / Identity procedural draw — deeply integrates eligible SR/SSR/UR AI practitioners!
    const isGuaranteedSlot = i === pack.count - 1 && pack.guaranteedRarity;
    const fallbackMinRarity: Rarity | undefined = pack.legendsOnly
      ? 'SSR'
      : pack.aiPool
        ? 'SR'
        : undefined;
    const minRarity = minRarityOverride ?? (isGuaranteedSlot ? pack.guaranteedRarity : pack.minRarity) ?? fallbackMinRarity;

    let finalCard: CardRecord | null = null;
    for (let attempt = 0; attempt < 40; attempt++) {
      let seed = randomSeed32();
      if (pack.specialPrompt === 'past_life' && customName && attempt === 0) {
        seed = hashString32(`past_life::${customName.trim().toLowerCase()}`);
      }

      const cardRng = new PRNG(seed);
      const rarity = rollRarity(cardRng, level, minRarity);

      // 1a-0. Unranked cameo check on N rolls inside matching modern/regional/basic packs
      if (rarity === 'N' && !pack.specialPrompt && cardRng.next() < 0.03) {
        const unrankedPool = UNRANKED_SPECIAL_PEOPLE.filter(
          (u) =>
            !ownedLegendIds.has(u.id) &&
            !ownedNames.has(u.name.zh) &&
            (!pack.regionFilter || u.region === pack.regionFilter) &&
            (!pack.eraFilter || u.era === pack.eraFilter),
        );
        if (unrankedPool.length > 0) {
          const pickedUnranked = cardRng.pick(unrankedPool);
          finalCard = buildLegendCard(pickedUnranked, seed, pack.id);
          ownedLegendIds.add(pickedUnranked.id);
          break;
        }
      }

      // 1a. AI Pioneer Resonance Breakthrough: on N/R rolls in AI-compliant packs, chance to elevate into an unowned AI Practitioner (SR/SSR/UR)
      if (rarity === 'N' || rarity === 'R') {
        const btChance = getAiBreakthroughChance(pack);
        if (btChance > 0 && cardRng.next() < btChance) {
          const btRoll = cardRng.next();
          const preferredTiers: Rarity[] =
            btRoll < 0.14
              ? ['UR', 'SSR', 'SR']
              : btRoll < 0.48
                ? ['SSR', 'SR', 'UR']
                : ['SR', 'SSR', 'UR'];
          let btPool: AiLegendDef[] = [];
          for (const t of preferredTiers) {
            const cands = getEligibleAiForPack(pack, t, ownedLegendIds, ownedNames);
            if (cands.length > 0) {
              btPool = cands;
              break;
            }
          }
          if (btPool.length > 0) {
            const weighted = btPool.map((p) => ({
              item: p,
              weight:
                (p.isPublicFigure ? 2.4 : 1.0) *
                (pack.statBias === 'mind' && p.aiTrack === 'academic' ? 2.0 : 1.0),
            }));
            const pickedAi = cardRng.pickWeighted(weighted);
            finalCard = buildLegendCard(pickedAi, seed, pack.id);
            ownedLegendIds.add(pickedAi.id);
            break;
          }
        }
      }

      // 1b. Deep 100B integration: mix eligible unowned AI practitioners into ANY matching pack on SR / SSR / UR!
      if (rarity === 'SR' || rarity === 'SSR' || rarity === 'UR') {
        const aiCandidates = getEligibleAiForPack(pack, rarity, ownedLegendIds, ownedNames);
        const mixChance = getAiMixChance(pack, rarity);
        if (aiCandidates.length > 0 && cardRng.next() < mixChance) {
          // Prefer named public/academic pioneers slightly so memorable figures surface organically
          const weighted = aiCandidates.map((p) => ({
            item: p,
            weight:
              (p.isPublicFigure ? 2.4 : 1.0) *
              (pack.statBias === 'mind' && p.aiTrack === 'academic' ? 2.0 : 1.0),
          }));
          const pickedAi = cardRng.pickWeighted(weighted);
          finalCard = buildLegendCard(pickedAi, seed, pack.id);
          ownedLegendIds.add(pickedAi.id);
          break;
        }
      }

      // 2. Historical Legends on natural SSR/UR pull (matching region/era if any)
      if (
        !pack.specialPrompt &&
        (rarity === 'SSR' || rarity === 'UR') &&
        cardRng.next() < (rarity === 'UR' ? 0.65 : 0.35)
      ) {
        const lPool = LEGENDS.filter(
          (l) =>
            l.rarity === rarity &&
            !ownedLegendIds.has(l.id) &&
            !ownedNames.has(l.name.zh) &&
            (!pack.regionFilter || l.region === pack.regionFilter) &&
            (!pack.eraFilter || l.era === pack.eraFilter),
        );
        if (lPool.length) {
          const pickedLegend = cardRng.pick(lPool);
          finalCard = buildLegendCard(pickedLegend, seed, pack.id);
          ownedLegendIds.add(pickedLegend.id);
          break;
        }
      }

      const era = sampleEra(cardRng, pack.eraFilter ?? (pack.aiPool ? 'modern' : undefined));
      const region = sampleRegionForEra(cardRng, era, pack.regionFilter);
      const eraDef = ERA_BY_ID[era];
      const span = eraDef.noEnd - eraDef.noStart;
      const no = Math.floor(eraDef.noStart + cardRng.next() * span);

      const candidate = reconstructProceduralCard({
        no,
        rarity,
        region,
        era,
        seed,
        statBias: pack.statBias,
        packId: pack.id,
        specialMode: pack.specialPrompt,
        specialOwnerName: customName?.trim() || undefined,
      });

      finalCard = candidate;
      // Past-life / namesake packs intentionally keep deterministic or user-provided name
      const allowSameName = Boolean(pack.specialPrompt);
      const dupNo = ownedNos.has(candidate.no);
      const dupName = !allowSameName && ownedNames.has(candidate.nameZh);
      if (!dupNo && !dupName) {
        break;
      }
      // On final attempt, guarantee uniqueness mathematically so a duplicate name can NEVER slip through
      if (attempt === 39 && dupName) {
        const uniq = ensureUniqueName({ zh: candidate.nameZh, en: candidate.nameEn }, region, cardRng, ownedNames);
        candidate.nameZh = uniq.zh;
        candidate.nameEn = uniq.en;
      }
    }

    if (finalCard) {
      ownedNos.add(finalCard.no);
      ownedNames.add(finalCard.nameZh);
      results.push(finalCard);
    }
  }

  return results;
}
