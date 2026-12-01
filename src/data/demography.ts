import { ArchStyle, BiomeType, BiText, EraId, RegionId } from '../types';

export interface EraDef {
  id: EraId;
  index: number;
  name: BiText;
  yearStart: number; // negative = BC
  yearEnd: number;
  noStart: number; // cumulative human index start (out of 100B)
  noEnd: number;
  infantMortality: number; // probability of dying under age 5
  medianAdultAge: number;
  maxAge: number;
  regionWeights: Partial<Record<RegionId, number>>;
}

export interface PolityDef {
  name: BiText;
  arch: ArchStyle;
  yearFrom?: number;
  yearTo?: number;
}

export interface RegionDef {
  id: RegionId;
  index: number;
  name: BiText;
  continent: 'asia' | 'europe' | 'americas' | 'africa';
  biome: BiomeType;
  skinTones: string[];
  hairColors: string[];
  polities: Record<EraId, PolityDef[]>;
}

export function pickPolityForYear(
  region: RegionDef,
  era: EraId,
  birthYear: number,
  fallbackPick: <T>(arr: readonly T[]) => T,
): PolityDef {
  const list = region.polities[era];
  const matched = list.filter(
    (p) =>
      (p.yearFrom === undefined || birthYear >= p.yearFrom) &&
      (p.yearTo === undefined || birthYear <= p.yearTo),
  );
  if (matched.length > 0) return fallbackPick(matched);
  return fallbackPick(list);
}

/**
 * Historical cumulative birth curve modeled after Population Reference Bureau (PRB)
 * "How Many People Have Ever Lived on Earth?" (~100 billion humans mapped monotonically to NO. 1..100B).
 */
export const ERAS: EraDef[] = [
  {
    id: 'prehistoric',
    index: 0,
    name: { zh: '史前时代', en: 'Prehistoric' },
    yearStart: -95000,
    yearEnd: -10000,
    noStart: 1,
    noEnd: 8_500_000_000,
    infantMortality: 0.38,
    medianAdultAge: 28,
    maxAge: 68,
    regionWeights: {
      ethiopia: 28,
      west_africa: 22,
      mesopotamia: 11,
      india: 12,
      china: 11,
      indonesia: 6,
      egypt: 4,
      france: 3,
      americas: 3,
    },
  },
  {
    id: 'bronze',
    index: 1,
    name: { zh: '新石器与青铜时代', en: 'Bronze Age' },
    yearStart: -9999,
    yearEnd: -1200,
    noStart: 8_500_000_001,
    noEnd: 28_500_000_000,
    infantMortality: 0.34,
    medianAdultAge: 33,
    maxAge: 76,
    regionWeights: {
      china: 22,
      india: 20,
      mesopotamia: 13,
      egypt: 10,
      ethiopia: 7,
      west_africa: 6,
      greece: 5,
      italy: 4,
      france: 3,
      vietnam: 3,
      indonesia: 3,
      americas: 4,
    },
  },
  {
    id: 'classical',
    index: 2,
    name: { zh: '古典时代', en: 'Classical' },
    yearStart: -1199,
    yearEnd: 500,
    noStart: 28_500_000_001,
    noEnd: 55_500_000_000,
    infantMortality: 0.3,
    medianAdultAge: 37,
    maxAge: 84,
    regionWeights: {
      china: 26,
      india: 24,
      italy: 9,
      greece: 6,
      egypt: 6,
      mesopotamia: 7,
      france: 4,
      germany: 3,
      uk: 2,
      japan: 2,
      vietnam: 2,
      indonesia: 2,
      ethiopia: 3,
      west_africa: 2,
      americas: 2,
    },
  },
  {
    id: 'medieval',
    index: 3,
    name: { zh: '中世纪', en: 'Medieval' },
    yearStart: 501,
    yearEnd: 1500,
    noStart: 55_500_000_001,
    noEnd: 76_000_000_000,
    infantMortality: 0.27,
    medianAdultAge: 41,
    maxAge: 88,
    regionWeights: {
      china: 24,
      india: 22,
      mesopotamia: 7,
      france: 6,
      italy: 5,
      germany: 5,
      uk: 3,
      greece: 3,
      egypt: 4,
      japan: 4,
      vietnam: 3,
      indonesia: 3,
      ethiopia: 3,
      west_africa: 3,
      americas: 3,
      slavic: 2,
    },
  },
  {
    id: 'early_modern',
    index: 4,
    name: { zh: '近代早期', en: 'Early Modern' },
    yearStart: 1501,
    yearEnd: 1800,
    noStart: 76_000_000_001,
    noEnd: 83_500_000_000,
    infantMortality: 0.22,
    medianAdultAge: 46,
    maxAge: 94,
    regionWeights: {
      china: 26,
      india: 21,
      france: 6,
      germany: 5,
      italy: 4,
      uk: 4,
      japan: 5,
      vietnam: 3,
      indonesia: 4,
      mesopotamia: 4,
      egypt: 3,
      ethiopia: 3,
      west_africa: 4,
      americas: 4,
      slavic: 4,
    },
  },
  {
    id: 'industrial',
    index: 5,
    name: { zh: '工业时代', en: 'Industrial' },
    yearStart: 1801,
    yearEnd: 1950,
    noStart: 83_500_000_001,
    noEnd: 91_500_000_000,
    infantMortality: 0.14,
    medianAdultAge: 58,
    maxAge: 103,
    regionWeights: {
      china: 22,
      india: 18,
      uk: 6,
      france: 5,
      germany: 6,
      italy: 4,
      japan: 5,
      americas: 9,
      slavic: 7,
      indonesia: 4,
      vietnam: 3,
      egypt: 3,
      ethiopia: 3,
      west_africa: 3,
      greece: 2,
    },
  },
  {
    id: 'modern',
    index: 6,
    name: { zh: '现当代', en: 'Modern' },
    yearStart: 1951,
    yearEnd: 2026,
    noStart: 91_500_000_001,
    noEnd: 100_000_000_000,
    infantMortality: 0.03,
    medianAdultAge: 74,
    maxAge: 112,
    regionWeights: {
      china: 19,
      india: 19,
      americas: 13,
      indonesia: 5,
      vietnam: 3,
      japan: 3,
      west_africa: 7,
      ethiopia: 5,
      egypt: 4,
      mesopotamia: 4,
      uk: 3,
      france: 3,
      germany: 3,
      italy: 3,
      slavic: 4,
      greece: 2,
    },
  },
];

export const REGIONS: RegionDef[] = [
  {
    id: 'china',
    index: 0,
    name: { zh: '中国', en: 'China' },
    continent: 'asia',
    biome: 'temperate',
    skinTones: ['#f3d2b3', '#e8be96', '#dfb086'],
    hairColors: ['#1b1817', '#26211f', '#38302c'],
    polities: {
      prehistoric: [{ name: { zh: '黄河流域旧石器', en: 'Yellow River Paleolithic' }, arch: 'cave' }],
      bronze: [
        { name: { zh: '仰韶文化', en: 'Yangshao' }, arch: 'east_asia', yearFrom: -9999, yearTo: -2100 },
        { name: { zh: '夏商时期', en: 'Xia & Shang' }, arch: 'east_asia', yearFrom: -2099, yearTo: -1200 },
      ],
      classical: [
        { name: { zh: '西周与春秋', en: 'Zhou & Spring-Autumn' }, arch: 'east_asia', yearFrom: -1199, yearTo: -476 },
        { name: { zh: '战国', en: 'Warring States' }, arch: 'east_asia', yearFrom: -475, yearTo: -221 },
        { name: { zh: '秦汉', en: 'Qin & Han' }, arch: 'east_asia', yearFrom: -220, yearTo: 220 },
        { name: { zh: '魏晋南北朝', en: 'Wei & Jin' }, arch: 'east_asia', yearFrom: 221, yearTo: 500 },
      ],
      medieval: [
        { name: { zh: '隋唐', en: 'Sui & Tang' }, arch: 'east_asia', yearFrom: 501, yearTo: 907 },
        { name: { zh: '宋朝', en: 'Song Dynasty' }, arch: 'east_asia', yearFrom: 908, yearTo: 1279 },
        { name: { zh: '元朝', en: 'Yuan Dynasty' }, arch: 'east_asia', yearFrom: 1280, yearTo: 1367 },
        { name: { zh: '明朝', en: 'Ming Dynasty' }, arch: 'east_asia', yearFrom: 1368, yearTo: 1500 },
      ],
      early_modern: [
        { name: { zh: '明末', en: 'Late Ming' }, arch: 'east_asia', yearFrom: 1501, yearTo: 1644 },
        { name: { zh: '清朝', en: 'Qing Dynasty' }, arch: 'east_asia', yearFrom: 1645, yearTo: 1800 },
      ],
      industrial: [
        { name: { zh: '晚清', en: 'Late Qing' }, arch: 'east_asia', yearFrom: 1801, yearTo: 1911 },
        { name: { zh: '民国', en: 'Republic Era' }, arch: 'victorian', yearFrom: 1912, yearTo: 1950 },
      ],
      modern: [{ name: { zh: '现代中国', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'india',
    index: 1,
    name: { zh: '印度', en: 'India' },
    continent: 'asia',
    biome: 'tropical',
    skinTones: ['#c78d60', '#a96e46', '#8d5533'],
    hairColors: ['#171413', '#231c18'],
    polities: {
      prehistoric: [{ name: { zh: '德干旧石器', en: 'Deccan Paleolithic' }, arch: 'cave' }],
      bronze: [{ name: { zh: '印度河文明', en: 'Indus Valley' }, arch: 'stupa' }],
      classical: [
        { name: { zh: '十六大国', en: 'Mahajanapadas' }, arch: 'stupa' },
        { name: { zh: '孔雀王朝', en: 'Maurya Empire' }, arch: 'stupa' },
        { name: { zh: '笈多王朝', en: 'Gupta Empire' }, arch: 'stupa' },
      ],
      medieval: [
        { name: { zh: '朱罗王朝', en: 'Chola Dynasty' }, arch: 'stupa' },
        { name: { zh: '德里苏丹国', en: 'Delhi Sultanate' }, arch: 'islamic' },
      ],
      early_modern: [{ name: { zh: '莫卧儿帝国', en: 'Mughal Empire' }, arch: 'islamic' }],
      industrial: [{ name: { zh: '英属印度', en: 'British Raj' }, arch: 'victorian' }],
      modern: [{ name: { zh: '现代印度', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'egypt',
    index: 2,
    name: { zh: '埃及', en: 'Egypt' },
    continent: 'africa',
    biome: 'desert',
    skinTones: ['#d7a274', '#be8455', '#9e6840'],
    hairColors: ['#1a1614', '#2b221c'],
    polities: {
      prehistoric: [{ name: { zh: '尼罗河谷', en: 'Nile Valley' }, arch: 'cave' }],
      bronze: [
        { name: { zh: '古王国', en: 'Old Kingdom' }, arch: 'pyramid' },
        { name: { zh: '新王国', en: 'New Kingdom' }, arch: 'pyramid' },
      ],
      classical: [
        { name: { zh: '托勒密王朝', en: 'Ptolemaic' }, arch: 'pyramid' },
        { name: { zh: '罗马埃及', en: 'Roman Egypt' }, arch: 'classical' },
      ],
      medieval: [
        { name: { zh: '法蒂玛王朝', en: 'Fatimid' }, arch: 'islamic' },
        { name: { zh: '马穆鲁克', en: 'Mamluk' }, arch: 'islamic' },
      ],
      early_modern: [{ name: { zh: '奥斯曼埃及', en: 'Ottoman Egypt' }, arch: 'islamic' }],
      industrial: [{ name: { zh: '赫迪夫埃及', en: 'Khedivate' }, arch: 'islamic' }],
      modern: [{ name: { zh: '现代埃及', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'mesopotamia',
    index: 3,
    name: { zh: '两河与波斯', en: 'Mesopotamia & Persia' },
    continent: 'asia',
    biome: 'desert',
    skinTones: ['#dfb084', '#c58f63', '#ab744b'],
    hairColors: ['#1a1614', '#2c231e'],
    polities: {
      prehistoric: [{ name: { zh: '肥沃新月', en: 'Fertile Crescent' }, arch: 'cave' }],
      bronze: [
        { name: { zh: '苏美尔', en: 'Sumer' }, arch: 'pyramid' },
        { name: { zh: '古巴比伦', en: 'Babylon' }, arch: 'pyramid' },
      ],
      classical: [
        { name: { zh: '波斯帝国', en: 'Achaemenid' }, arch: 'classical' },
        { name: { zh: '萨珊王朝', en: 'Sasanian' }, arch: 'islamic' },
      ],
      medieval: [{ name: { zh: '阿拔斯王朝', en: 'Abbasid' }, arch: 'islamic' }],
      early_modern: [{ name: { zh: '萨法维王朝', en: 'Safavid' }, arch: 'islamic' }],
      industrial: [{ name: { zh: '卡扎尔王朝', en: 'Qajar Era' }, arch: 'islamic' }],
      modern: [{ name: { zh: '现代中东', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'greece',
    index: 4,
    name: { zh: '希腊', en: 'Greece' },
    continent: 'europe',
    biome: 'mediterranean',
    skinTones: ['#ecc4a0', '#dbb08a', '#cfa078'],
    hairColors: ['#211a16', '#3a2b22'],
    polities: {
      prehistoric: [{ name: { zh: '爱琴海旧石器', en: 'Aegean Paleolithic' }, arch: 'cave' }],
      bronze: [{ name: { zh: '迈锡尼文明', en: 'Mycenaean' }, arch: 'classical' }],
      classical: [
        { name: { zh: '古典城邦', en: 'Classical Polis' }, arch: 'classical' },
        { name: { zh: '希腊化时期', en: 'Hellenistic' }, arch: 'classical' },
      ],
      medieval: [{ name: { zh: '拜占庭帝国', en: 'Byzantine' }, arch: 'medieval_euro' }],
      early_modern: [{ name: { zh: '爱琴海奥斯曼期', en: 'Ottoman Greece' }, arch: 'classical' }],
      industrial: [{ name: { zh: '希腊王国', en: 'Kingdom of Greece' }, arch: 'victorian' }],
      modern: [{ name: { zh: '现代希腊', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'italy',
    index: 5,
    name: { zh: '意大利', en: 'Italy' },
    continent: 'europe',
    biome: 'mediterranean',
    skinTones: ['#f0c9a8', '#e2b591', '#d2a17b'],
    hairColors: ['#231a15', '#443023', '#614530'],
    polities: {
      prehistoric: [{ name: { zh: '亚平宁旧石器', en: 'Apennine Paleolithic' }, arch: 'cave' }],
      bronze: [{ name: { zh: '伊特鲁里亚先民', en: 'Terramare' }, arch: 'classical' }],
      classical: [
        { name: { zh: '罗马共和国', en: 'Roman Republic' }, arch: 'classical' },
        { name: { zh: '罗马帝国', en: 'Roman Empire' }, arch: 'classical' },
      ],
      medieval: [
        { name: { zh: '威尼斯共和国', en: 'Venice' }, arch: 'medieval_euro' },
        { name: { zh: '文艺复兴城邦', en: 'Renaissance' }, arch: 'medieval_euro' },
      ],
      early_modern: [{ name: { zh: '托斯卡纳公国', en: 'Medici Era' }, arch: 'medieval_euro' }],
      industrial: [{ name: { zh: '意大利王国', en: 'Kingdom of Italy' }, arch: 'victorian' }],
      modern: [{ name: { zh: '现代意大利', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'france',
    index: 6,
    name: { zh: '法国', en: 'France' },
    continent: 'europe',
    biome: 'temperate',
    skinTones: ['#f5d7bd', '#e9c4a4', '#dcaf8c'],
    hairColors: ['#2b2019', '#593e29', '#9c7848'],
    polities: {
      prehistoric: [{ name: { zh: '拉斯科洞窟期', en: 'Magdalenian' }, arch: 'cave' }],
      bronze: [{ name: { zh: '凯尔特先民', en: 'Urnfield' }, arch: 'medieval_euro' }],
      classical: [{ name: { zh: '高卢', en: 'Gaul' }, arch: 'classical' }],
      medieval: [
        { name: { zh: '卡佩王朝', en: 'Capetian' }, arch: 'medieval_euro' },
        { name: { zh: '瓦卢瓦王朝', en: 'Valois' }, arch: 'medieval_euro' },
      ],
      early_modern: [{ name: { zh: '波旁王朝', en: 'Bourbon' }, arch: 'medieval_euro' }],
      industrial: [{ name: { zh: '美好年代', en: 'Belle Époque' }, arch: 'victorian' }],
      modern: [{ name: { zh: '现代法国', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'uk',
    index: 7,
    name: { zh: '英国', en: 'Britain' },
    continent: 'europe',
    biome: 'temperate',
    skinTones: ['#f7dcc4', '#eed0b4', '#e0b896'],
    hairColors: ['#3b281c', '#7a4b2a', '#b68c4c'],
    polities: {
      prehistoric: [{ name: { zh: '不列颠冰后期', en: 'Doggerland' }, arch: 'cave' }],
      bronze: [{ name: { zh: '巨石阵文明', en: 'Beaker Culture' }, arch: 'cave' }],
      classical: [{ name: { zh: '罗马不列颠', en: 'Roman Britain' }, arch: 'classical' }],
      medieval: [
        { name: { zh: '盎格鲁-撒克逊', en: 'Anglo-Saxon' }, arch: 'medieval_euro' },
        { name: { zh: '金雀花王朝', en: 'Plantagenet' }, arch: 'medieval_euro' },
      ],
      early_modern: [
        { name: { zh: '都铎王朝', en: 'Tudor' }, arch: 'medieval_euro' },
        { name: { zh: '乔治时代', en: 'Georgian' }, arch: 'victorian' },
      ],
      industrial: [{ name: { zh: '维多利亚时代', en: 'Victorian' }, arch: 'victorian' }],
      modern: [{ name: { zh: '现代英国', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'germany',
    index: 8,
    name: { zh: '德意志', en: 'Germany' },
    continent: 'europe',
    biome: 'temperate',
    skinTones: ['#f6dac2', '#eccbb0', '#dfba9a'],
    hairColors: ['#4a3522', '#8f6c3e', '#c9a966'],
    polities: {
      prehistoric: [{ name: { zh: '莱茵河谷', en: 'Rhine Paleolithic' }, arch: 'cave' }],
      bronze: [{ name: { zh: '哈尔施塔特前夕', en: 'Tumulus Culture' }, arch: 'cave' }],
      classical: [{ name: { zh: '日耳曼尼亚', en: 'Germania' }, arch: 'medieval_euro' }],
      medieval: [{ name: { zh: '神圣罗马帝国', en: 'Holy Roman Empire' }, arch: 'medieval_euro' }],
      early_modern: [{ name: { zh: '普鲁士与邦国', en: 'Prussia' }, arch: 'medieval_euro' }],
      industrial: [{ name: { zh: '德意志帝国', en: 'German Empire' }, arch: 'victorian' }],
      modern: [{ name: { zh: '现代德国', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'japan',
    index: 9,
    name: { zh: '日本', en: 'Japan' },
    continent: 'asia',
    biome: 'temperate',
    skinTones: ['#f4d5b8', '#eac3a0', '#dfb28c'],
    hairColors: ['#181617', '#272221'],
    polities: {
      prehistoric: [{ name: { zh: '绳文早期', en: 'Early Jomon' }, arch: 'cave' }],
      bronze: [{ name: { zh: '绳文时代', en: 'Jomon' }, arch: 'japan' }],
      classical: [{ name: { zh: '弥生与古坟', en: 'Yayoi & Kofun' }, arch: 'japan' }],
      medieval: [
        { name: { zh: '奈良时代', en: 'Nara' }, arch: 'japan' },
        { name: { zh: '平安时代', en: 'Heian' }, arch: 'japan' },
        { name: { zh: '镰仓幕府', en: 'Kamakura' }, arch: 'japan' },
      ],
      early_modern: [{ name: { zh: '江户时代', en: 'Edo' }, arch: 'japan' }],
      industrial: [{ name: { zh: '明治与大正', en: 'Meiji Era' }, arch: 'victorian' }],
      modern: [{ name: { zh: '现代日本', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'vietnam',
    index: 10,
    name: { zh: '越南', en: 'Vietnam' },
    continent: 'asia',
    biome: 'tropical',
    skinTones: ['#e4b991', '#d6a479', '#c49166'],
    hairColors: ['#171514', '#26211e'],
    polities: {
      prehistoric: [{ name: { zh: '和平文化', en: 'Hoabinhian' }, arch: 'cave' }],
      bronze: [{ name: { zh: '东山文化', en: 'Dong Son' }, arch: 'stupa' }],
      classical: [{ name: { zh: '交趾时期', en: 'Jiaozhi' }, arch: 'east_asia' }],
      medieval: [
        { name: { zh: '安南都护期', en: 'Annam Period' }, arch: 'east_asia', yearFrom: 501, yearTo: 938 },
        { name: { zh: '吴丁前黎', en: 'Ngô & Đinh' }, arch: 'east_asia', yearFrom: 939, yearTo: 1009 },
        { name: { zh: '李朝', en: 'Lý Dynasty' }, arch: 'east_asia', yearFrom: 1010, yearTo: 1225 },
        { name: { zh: '陈朝', en: 'Trần Dynasty' }, arch: 'east_asia', yearFrom: 1226, yearTo: 1400 },
        { name: { zh: '后黎初期', en: 'Early Lê' }, arch: 'east_asia', yearFrom: 1401, yearTo: 1500 },
      ],
      early_modern: [{ name: { zh: '后黎朝', en: 'Lê Dynasty' }, arch: 'east_asia' }],
      industrial: [{ name: { zh: '阮朝', en: 'Nguyễn Dynasty' }, arch: 'east_asia' }],
      modern: [{ name: { zh: '现代越南', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'indonesia',
    index: 11,
    name: { zh: '印尼', en: 'Indonesia' },
    continent: 'asia',
    biome: 'tropical',
    skinTones: ['#cf976b', '#b87f54', '#9e6840'],
    hairColors: ['#181412', '#26201c'],
    polities: {
      prehistoric: [{ name: { zh: '巽他古陆', en: 'Sundaland' }, arch: 'cave' }],
      bronze: [{ name: { zh: '南岛航海期', en: 'Austronesian' }, arch: 'stupa' }],
      classical: [{ name: { zh: '古爪哇王国', en: 'Tarumanagara' }, arch: 'stupa' }],
      medieval: [
        { name: { zh: '三佛齐', en: 'Srivijaya' }, arch: 'stupa' },
        { name: { zh: '满者伯夷', en: 'Majapahit' }, arch: 'stupa' },
      ],
      early_modern: [{ name: { zh: '马打蓝苏丹国', en: 'Mataram' }, arch: 'stupa' }],
      industrial: [{ name: { zh: '荷属东印度', en: 'East Indies' }, arch: 'victorian' }],
      modern: [{ name: { zh: '现代印尼', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'ethiopia',
    index: 12,
    name: { zh: '埃塞俄比亚与东非', en: 'Ethiopia & East Africa' },
    continent: 'africa',
    biome: 'savanna',
    skinTones: ['#7b4b2f', '#643a22', '#4f2c19'],
    hairColors: ['#141110', '#1f1a18'],
    polities: {
      prehistoric: [{ name: { zh: '东非大裂谷', en: 'East African Rift' }, arch: 'cave' }],
      bronze: [{ name: { zh: '东非高地', en: 'East African Highlands' }, arch: 'african_hut' }],
      classical: [{ name: { zh: '阿克苏姆王国', en: 'Aksum' }, arch: 'african_hut' }],
      medieval: [{ name: { zh: '所罗门王朝', en: 'Solomonic' }, arch: 'african_hut' }],
      early_modern: [{ name: { zh: '贡德尔时期', en: 'Gondarine' }, arch: 'african_hut' }],
      industrial: [{ name: { zh: '埃塞俄比亚帝国', en: 'Ethiopian Empire' }, arch: 'african_hut' }],
      modern: [{ name: { zh: '现代东非', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'west_africa',
    index: 13,
    name: { zh: '西非', en: 'West Africa' },
    continent: 'africa',
    biome: 'savanna',
    skinTones: ['#6d4026', '#56311c', '#432414'],
    hairColors: ['#141110', '#1e1917'],
    polities: {
      prehistoric: [{ name: { zh: '绿色撒哈拉', en: 'Green Sahara' }, arch: 'cave' }],
      bronze: [{ name: { zh: '诺克先民', en: 'Nok Precursor' }, arch: 'african_hut' }],
      classical: [{ name: { zh: '诺克文化', en: 'Nok Culture' }, arch: 'african_hut' }],
      medieval: [
        { name: { zh: '马里帝国', en: 'Mali Empire' }, arch: 'islamic' },
        { name: { zh: '桑海帝国', en: 'Songhai' }, arch: 'islamic' },
      ],
      early_modern: [{ name: { zh: '贝宁王国', en: 'Kingdom of Benin' }, arch: 'african_hut' }],
      industrial: [{ name: { zh: '西非近代', en: 'Colonial West Africa' }, arch: 'african_hut' }],
      modern: [{ name: { zh: '现代西非', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'americas',
    index: 14,
    name: { zh: '美洲', en: 'Americas' },
    continent: 'americas',
    biome: 'highland',
    skinTones: ['#cfa076', '#ba855c', '#e6bd98'],
    hairColors: ['#181412', '#2f231b', '#5b412a'],
    polities: {
      prehistoric: [{ name: { zh: '克洛维斯文化', en: 'Clovis' }, arch: 'cave' }],
      bronze: [{ name: { zh: '奥尔梅克与卡拉尔', en: 'Olmec & Caral' }, arch: 'mesoamerica' }],
      classical: [
        { name: { zh: '玛雅古典期', en: 'Classic Maya' }, arch: 'mesoamerica' },
        { name: { zh: '特奥蒂瓦坎', en: 'Teotihuacan' }, arch: 'mesoamerica' },
      ],
      medieval: [
        { name: { zh: '阿兹特克', en: 'Aztec' }, arch: 'mesoamerica' },
        { name: { zh: '印加帝国', en: 'Inca Empire' }, arch: 'mesoamerica' },
      ],
      early_modern: [{ name: { zh: '新大陆殖民期', en: 'Colonial Americas' }, arch: 'medieval_euro' }],
      industrial: [{ name: { zh: '镀金时代', en: 'Gilded Age' }, arch: 'victorian' }],
      modern: [{ name: { zh: '现代美洲', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
  {
    id: 'slavic',
    index: 15,
    name: { zh: '东欧与罗斯', en: 'Eastern Europe' },
    continent: 'europe',
    biome: 'steppe',
    skinTones: ['#f6dcc6', '#ecc9ae', '#deb696'],
    hairColors: ['#3f2c1f', '#7d5b36', '#c29f61'],
    polities: {
      prehistoric: [{ name: { zh: '欧亚草原', en: 'Pontic Steppe' }, arch: 'cave' }],
      bronze: [{ name: { zh: '颜那亚文化', en: 'Yamnaya' }, arch: 'cave' }],
      classical: [{ name: { zh: '斯基泰草原', en: 'Scythia' }, arch: 'cave' }],
      medieval: [{ name: { zh: '基辅罗斯', en: 'Kievan Rus' }, arch: 'medieval_euro' }],
      early_modern: [{ name: { zh: '沙皇俄国', en: 'Tsardom of Russia' }, arch: 'medieval_euro' }],
      industrial: [{ name: { zh: '帝国时代', en: 'Imperial Era' }, arch: 'victorian' }],
      modern: [{ name: { zh: '现代东欧', en: 'Modern Era' }, arch: 'modern' }],
    },
  },
];

export const ERA_BY_ID: Record<EraId, EraDef> = Object.fromEntries(
  ERAS.map((e) => [e.id, e]),
) as Record<EraId, EraDef>;

export const REGION_BY_ID: Record<RegionId, RegionDef> = Object.fromEntries(
  REGIONS.map((r) => [r.id, r]),
) as Record<RegionId, RegionDef>;
