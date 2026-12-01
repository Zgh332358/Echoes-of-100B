import { BiText, EraId, RegionId } from '../types';
import { PRNG } from '../engine/prng';

interface NamePool {
  surnames: BiText[];
  male: BiText[];
  female: BiText[];
  surnameFirst?: boolean;
}

const PREHISTORIC_NAMES: BiText[] = [
  { zh: '阿鲁', en: 'Aru' },
  { zh: '卡纳', en: 'Kana' },
  { zh: '乌姆', en: 'Umu' },
  { zh: '塔克', en: 'Tak' },
  { zh: '奥拉', en: 'Ora' },
  { zh: '莫伊', en: 'Moi' },
  { zh: '索拉', en: 'Sola' },
  { zh: '巴图', en: 'Batu' },
  { zh: '纳亚', en: 'Naya' },
  { zh: '埃洛', en: 'Elo' },
  { zh: '库鲁', en: 'Kuru' },
  { zh: '米拉', en: 'Mira' },
  { zh: '拉卡', en: 'Raka' },
  { zh: '提亚', en: 'Tia' },
  { zh: '泽诺', en: 'Zeno' },
  { zh: '伊玛', en: 'Ima' },
];

const POOLS: Record<RegionId, NamePool> = {
  china: {
    surnameFirst: true,
    surnames: [
      { zh: '李', en: 'Li' }, { zh: '王', en: 'Wang' }, { zh: '张', en: 'Zhang' },
      { zh: '刘', en: 'Liu' }, { zh: '陈', en: 'Chen' }, { zh: '杨', en: 'Yang' },
      { zh: '赵', en: 'Zhao' }, { zh: '周', en: 'Zhou' }, { zh: '吴', en: 'Wu' },
      { zh: '徐', en: 'Xu' }, { zh: '孙', en: 'Sun' }, { zh: '沈', en: 'Shen' },
      { zh: '林', en: 'Lin' }, { zh: '宋', en: 'Song' }, { zh: '谢', en: 'Xie' },
    ],
    male: [
      { zh: '明远', en: 'Mingyuan' }, { zh: '子安', en: 'Zian' }, { zh: '文博', en: 'Wenbo' },
      { zh: '阿福', en: 'Afu' }, { zh: '长生', en: 'Changsheng' }, { zh: '敬之', en: 'Jingzhi' },
      { zh: '青山', en: 'Qingshan' }, { zh: '景行', en: 'Jingxing' }, { zh: '守义', en: 'Shouyi' },
      { zh: '建国', en: 'Jianguo' }, { zh: '浩然', en: 'Haoran' }, { zh: '云帆', en: 'Yunfan' },
    ],
    female: [
      { zh: '清照', en: 'Qingzhao' }, { zh: '婉儿', en: 'Waner' }, { zh: '秀英', en: 'Xiuying' },
      { zh: '春兰', en: 'Chunlan' }, { zh: '若水', en: 'Ruoshui' }, { zh: '梅香', en: 'Meixiang' },
      { zh: '素心', en: 'Suxin' }, { zh: '玉珍', en: 'Yuzhen' }, { zh: '知夏', en: 'Zhixia' },
      { zh: '静姝', en: 'Jingshu' }, { zh: '桂芬', en: 'Guifen' }, { zh: '云舒', en: 'Yunshu' },
    ],
  },
  india: {
    surnames: [
      { zh: '夏尔马', en: 'Sharma' }, { zh: '帕特尔', en: 'Patel' }, { zh: '瓦尔马', en: 'Varma' },
      { zh: '古普塔', en: 'Gupta' }, { zh: '拉奥', en: 'Rao' }, { zh: '辛格', en: 'Singh' },
      { zh: '奈尔', en: 'Nair' }, { zh: '达斯', en: 'Das' },
    ],
    male: [
      { zh: '阿琼', en: 'Arjun' }, { zh: '拉维', en: 'Ravi' }, { zh: '维克拉姆', en: 'Vikram' },
      { zh: '德夫', en: 'Dev' }, { zh: '卡比尔', en: 'Kabir' }, { zh: '罗汉', en: 'Rohan' },
      { zh: '阿育', en: 'Ashok' }, { zh: '苏里亚', en: 'Surya' },
    ],
    female: [
      { zh: '阿南雅', en: 'Ananya' }, { zh: '米拉', en: 'Meera' }, { zh: '普里亚', en: 'Priya' },
      { zh: '卡维亚', en: 'Kavya' }, { zh: '黛维', en: 'Devi' }, { zh: '莎拉', en: 'Tara' },
      { zh: '拉克希米', en: 'Lakshmi' }, { zh: '迪雅', en: 'Diya' },
    ],
  },
  egypt: {
    surnames: [
      { zh: '曼苏尔', en: 'Mansour' }, { zh: '哈桑', en: 'Hassan' }, { zh: '法里德', en: 'Farid' },
      { zh: '塞利姆', en: 'Selim' }, { zh: '萨拉赫', en: 'Salah' }, { zh: '伊德里斯', en: 'Idris' },
    ],
    male: [
      { zh: '拉姆西斯', en: 'Ramesses' }, { zh: '阿蒙', en: 'Amon' }, { zh: '塔里克', en: 'Tariq' },
      { zh: '奥马尔', en: 'Omar' }, { zh: '凯姆', en: 'Khem' }, { zh: '萨米', en: 'Sami' },
      { zh: '卡里姆', en: 'Karim' }, { zh: '霍鲁', en: 'Horu' },
    ],
    female: [
      { zh: '奈费尔', en: 'Nefer' }, { zh: '莱拉', en: 'Layla' }, { zh: '萨尔玛', en: 'Salma' },
      { zh: '梅里特', en: 'Merit' }, { zh: '阿米娜', en: 'Amina' }, { zh: '努尔', en: 'Nour' },
      { zh: '伊西斯', en: 'Isis' }, { zh: '亚斯敏', en: 'Yasmin' },
    ],
  },
  mesopotamia: {
    surnames: [
      { zh: '阿巴斯', en: 'Abbas' }, { zh: '拉希德', en: 'Rashid' }, { zh: '米尔扎', en: 'Mirza' },
      { zh: '法拉希', en: 'Farahi' }, { zh: '纳赛尔', en: 'Nasser' }, { zh: '哈达德', en: 'Haddad' },
    ],
    male: [
      { zh: '居鲁士', en: 'Cyrus' }, { zh: '大流士', en: 'Darius' }, { zh: '恩基', en: 'Enki' },
      { zh: '萨米尔', en: 'Samir' }, { zh: '巴赫拉姆', en: 'Bahram' }, { zh: '扎伊德', en: 'Zayd' },
      { zh: '纳比尔', en: 'Nabil' }, { zh: '法哈德', en: 'Farhad' },
    ],
    female: [
      { zh: '希琳', en: 'Shirin' }, { zh: '索拉娅', en: 'Soraya' }, { zh: '伊南娜', en: 'Inanna' },
      { zh: '玛丽亚姆', en: 'Maryam' }, { zh: '帕里', en: 'Pari' }, { zh: '纳迪娅', en: 'Nadia' },
      { zh: '拉娜', en: 'Rana' }, { zh: '阿扎德', en: 'Azadeh' },
    ],
  },
  greece: {
    surnames: [
      { zh: '帕帕斯', en: 'Pappas' }, { zh: '尼古拉乌', en: 'Nikolaou' }, { zh: '卡拉斯', en: 'Kallas' },
      { zh: '安杰洛斯', en: 'Angelos' }, { zh: '迪米特里乌', en: 'Dimitriou' }, { zh: '斯塔夫罗斯', en: 'Stavros' },
    ],
    male: [
      { zh: '尼科斯', en: 'Nikos' }, { zh: '阿莱克西斯', en: 'Alexis' }, { zh: '莱昂', en: 'Leon' },
      { zh: '提摩太', en: 'Timon' }, { zh: '索隆', en: 'Solon' }, { zh: '科斯塔斯', en: 'Kostas' },
      { zh: '菲利普', en: 'Philippos' }, { zh: '赫克托', en: 'Hektor' },
    ],
    female: [
      { zh: '埃琳娜', en: 'Elena' }, { zh: '索菲亚', en: 'Sophia' }, { zh: '克洛伊', en: 'Chloe' },
      { zh: '达芙妮', en: 'Daphne' }, { zh: '艾琳', en: 'Eirene' }, { zh: '西娅', en: 'Thea' },
      { zh: '雅典娜', en: 'Athena' }, { zh: '卡莉', en: 'Kalli' },
    ],
  },
  italy: {
    surnames: [
      { zh: '罗西', en: 'Rossi' }, { zh: '孔蒂', en: 'Conti' }, { zh: '莫雷蒂', en: 'Moretti' },
      { zh: '法拉利', en: 'Ferrari' }, { zh: '比安奇', en: 'Bianchi' }, { zh: '罗马诺', en: 'Romano' },
      { zh: '马里诺', en: 'Marino' }, { zh: '里奇', en: 'Ricci' },
    ],
    male: [
      { zh: '卢卡', en: 'Luca' }, { zh: '马可', en: 'Marco' }, { zh: '马泰奥', en: 'Matteo' },
      { zh: '洛伦佐', en: 'Lorenzo' }, { zh: '乔瓦尼', en: 'Giovanni' }, { zh: '奥勒留', en: 'Aurelio' },
      { zh: '弗朗切斯科', en: 'Francesco' }, { zh: '丹特', en: 'Dante' },
    ],
    female: [
      { zh: '朱莉娅', en: 'Giulia' }, { zh: '基娅拉', en: 'Chiara' }, { zh: '比阿特丽斯', en: 'Beatrice' },
      { zh: '露西娅', en: 'Lucia' }, { zh: '弗朗西斯卡', en: 'Francesca' }, { zh: '奥罗拉', en: 'Aurora' },
      { zh: '利维亚', en: 'Livia' }, { zh: '瓦伦蒂娜', en: 'Valentina' },
    ],
  },
  france: {
    surnames: [
      { zh: '莫罗', en: 'Moreau' }, { zh: '马丁', en: 'Martin' }, { zh: '贝尔纳', en: 'Bernard' },
      { zh: '杜邦', en: 'Dupont' }, { zh: '洛朗', en: 'Laurent' }, { zh: '勒费弗尔', en: 'Lefevre' },
      { zh: '鲁索', en: 'Rousseau' }, { zh: '方丹', en: 'Fontaine' },
    ],
    male: [
      { zh: '马修', en: 'Mathieu' }, { zh: '路易', en: 'Louis' }, { zh: '亨利', en: 'Henri' },
      { zh: '皮埃尔', en: 'Pierre' }, { zh: '朱利安', en: 'Julien' }, { zh: '安托万', en: 'Antoine' },
      { zh: '艾蒂安', en: 'Etienne' }, { zh: '吕克', en: 'Luc' },
    ],
    female: [
      { zh: '卡米尔', en: 'Camille' }, { zh: '克莱尔', en: 'Claire' }, { zh: '让娜', en: 'Jeanne' },
      { zh: '玛戈', en: 'Margot' }, { zh: '埃洛伊兹', en: 'Eloise' }, { zh: '科莱特', en: 'Colette' },
      { zh: '阿黛尔', en: 'Adele' }, { zh: '露易丝', en: 'Louise' },
    ],
  },
  uk: {
    surnames: [
      { zh: '史密斯', en: 'Smith' }, { zh: '特纳', en: 'Turner' }, { zh: '贝克', en: 'Baker' },
      { zh: '克拉克', en: 'Clarke' }, { zh: '赖特', en: 'Wright' }, { zh: '本内特', en: 'Bennett' },
      { zh: '肖', en: 'Shaw' }, { zh: '沃克', en: 'Walker' },
    ],
    male: [
      { zh: '亚瑟', en: 'Arthur' }, { zh: '威廉', en: 'William' }, { zh: '托马斯', en: 'Thomas' },
      { zh: '爱德华', en: 'Edward' }, { zh: '奥利弗', en: 'Oliver' }, { zh: '亨利', en: 'Henry' },
      { zh: '阿尔弗雷德', en: 'Alfred' }, { zh: '詹姆斯', en: 'James' },
    ],
    female: [
      { zh: '夏洛特', en: 'Charlotte' }, { zh: '艾丽丝', en: 'Alice' }, { zh: '埃莉诺', en: 'Eleanor' },
      { zh: '克拉拉', en: 'Clara' }, { zh: '玛格丽特', en: 'Margaret' }, { zh: '罗斯', en: 'Rose' },
      { zh: '艾玛', en: 'Emma' }, { zh: '艾薇', en: 'Ivy' },
    ],
  },
  germany: {
    surnames: [
      { zh: '穆勒', en: 'Müller' }, { zh: '施密特', en: 'Schmidt' }, { zh: '韦伯', en: 'Weber' },
      { zh: '瓦格纳', en: 'Wagner' }, { zh: '贝克尔', en: 'Becker' }, { zh: '霍夫曼', en: 'Hoffmann' },
      { zh: '里希特', en: 'Richter' }, { zh: '克莱因', en: 'Klein' },
    ],
    male: [
      { zh: '卢卡斯', en: 'Lukas' }, { zh: '弗里德里希', en: 'Friedrich' }, { zh: '汉斯', en: 'Hans' },
      { zh: '奥托', en: 'Otto' }, { zh: '卡尔', en: 'Karl' }, { zh: '费利克斯', en: 'Felix' },
      { zh: '约翰', en: 'Johann' }, { zh: '马克斯', en: 'Max' },
    ],
    female: [
      { zh: '汉娜', en: 'Hannah' }, { zh: '格蕾塔', en: 'Greta' }, { zh: '克拉拉', en: 'Klara' },
      { zh: '弗里达', en: 'Frieda' }, { zh: '安娜', en: 'Anna' }, { zh: '埃尔莎', en: 'Elsa' },
      { zh: '莉娜', en: 'Lena' }, { zh: '玛蒂尔达', en: 'Mathilda' },
    ],
  },
  japan: {
    surnameFirst: true,
    surnames: [
      { zh: '佐藤', en: 'Sato' }, { zh: '高桥', en: 'Takahashi' }, { zh: '田中', en: 'Tanaka' },
      { zh: '藤原', en: 'Fujiwara' }, { zh: '山本', en: 'Yamamoto' }, { zh: '中村', en: 'Nakamura' },
      { zh: '小林', en: 'Kobayashi' }, { zh: '松田', en: 'Matsuda' },
    ],
    male: [
      { zh: '健太', en: 'Kenta' }, { zh: '一郎', en: 'Ichiro' }, { zh: '清盛', en: 'Kiyomori' },
      { zh: '春树', en: 'Haruki' }, { zh: '莲', en: 'Ren' }, { zh: '义经', en: 'Yoshitsune' },
      { zh: '大辅', en: 'Daisuke' }, { zh: '悠真', en: 'Yuma' },
    ],
    female: [
      { zh: '樱', en: 'Sakura' }, { zh: '葵', en: 'Aoi' }, { zh: '美月', en: 'Mitsuki' },
      { zh: '千代', en: 'Chiyo' }, { zh: '花子', en: 'Hanako' }, { zh: '结衣', en: 'Yui' },
      { zh: '雪子', en: 'Yukiko' }, { zh: '凛', en: 'Rin' },
    ],
  },
  vietnam: {
    surnameFirst: true,
    surnames: [
      { zh: '阮', en: 'Nguyễn' }, { zh: '陈', en: 'Trần' }, { zh: '黎', en: 'Lê' },
      { zh: '范', en: 'Phạm' }, { zh: '黄', en: 'Hoàng' }, { zh: '武', en: 'Vũ' },
    ],
    male: [
      { zh: '明', en: 'Minh' }, { zh: '安', en: 'An' }, { zh: '海', en: 'Hải' },
      { zh: '光', en: 'Quang' }, { zh: '南', en: 'Nam' }, { zh: '德', en: 'Đức' },
    ],
    female: [
      { zh: '兰', en: 'Lan' }, { zh: '梅', en: 'Mai' }, { zh: '莲', en: 'Liên' },
      { zh: '灵', en: 'Linh' }, { zh: '玉', en: 'Ngọc' }, { zh: '秋', en: 'Thu' },
    ],
  },
  indonesia: {
    surnames: [
      { zh: '维查亚', en: 'Wijaya' }, { zh: '普拉塔马', en: 'Pratama' }, { zh: '桑托索', en: 'Santoso' },
      { zh: '库苏马', en: 'Kusuma' }, { zh: '苏哈托', en: 'Suharto' }, { zh: '普特拉', en: 'Putra' },
    ],
    male: [
      { zh: '布迪', en: 'Budi' }, { zh: '阿贡', en: 'Agung' }, { zh: '里兹基', en: 'Rizky' },
      { zh: '加查', en: 'Gajah' }, { zh: '巴尤', en: 'Bayu' }, { zh: '阿迪', en: 'Adi' },
    ],
    female: [
      { zh: '萨里', en: 'Sari' }, { zh: '黛维', en: 'Dewi' }, { zh: '普特里', en: 'Putri' },
      { zh: '西蒂', en: 'Siti' }, { zh: '英达', en: 'Indah' }, { zh: '拉特纳', en: 'Ratna' },
    ],
  },
  ethiopia: {
    surnames: [
      { zh: '特斯法耶', en: 'Tesfaye' }, { zh: '贝克莱', en: 'Bekele' }, { zh: '塔德塞', en: 'Tadesse' },
      { zh: '阿贝贝', en: 'Abebe' }, { zh: '吉尔马', en: 'Girma' }, { zh: '哈伊勒', en: 'Haile' },
    ],
    male: [
      { zh: '达维特', en: 'Dawit' }, { zh: '约纳斯', en: 'Yonas' }, { zh: '所罗门', en: 'Solomon' },
      { zh: '塞缪尔', en: 'Samuel' }, { zh: '卡莱布', en: 'Kaleb' }, { zh: '塔里库', en: 'Tariku' },
    ],
    female: [
      { zh: '塞拉姆', en: 'Selam' }, { zh: '汉娜', en: 'Hanna' }, { zh: '拉赫尔', en: 'Rahel' },
      { zh: '梅克德斯', en: 'Mekdes' }, { zh: '蒂吉斯特', en: 'Tigist' }, { zh: '阿贝巴', en: 'Abeba' },
    ],
  },
  west_africa: {
    surnames: [
      { zh: '奥卡福', en: 'Okafor' }, { zh: '迪亚洛', en: 'Diallo' }, { zh: '门萨', en: 'Mensah' },
      { zh: '特拉奥雷', en: 'Traoré' }, { zh: '凯塔', en: 'Keita' }, { zh: '巴洛贡', en: 'Balogun' },
    ],
    male: [
      { zh: '科菲', en: 'Kofi' }, { zh: '夸梅', en: 'Kwame' }, { zh: '奇迪', en: 'Chidi' },
      { zh: '穆萨', en: 'Musa' }, { zh: '塞库', en: 'Sekou' }, { zh: '阿马杜', en: 'Amadou' },
    ],
    female: [
      { zh: '阿米娜', en: 'Amina' }, { zh: '阿达', en: 'Ada' }, { zh: '法图', en: 'Fatou' },
      { zh: '阿玛', en: 'Ama' }, { zh: '玛丽亚姆', en: 'Mariam' }, { zh: '齐娜', en: 'Zina' },
    ],
  },
  americas: {
    surnames: [
      { zh: '加西亚', en: 'García' }, { zh: '洛佩斯', en: 'López' }, { zh: '莫拉莱斯', en: 'Morales' },
      { zh: '卡特', en: 'Carter' }, { zh: '米勒', en: 'Miller' }, { zh: '席尔瓦', en: 'Silva' },
      { zh: '基斯佩', en: 'Quispe' }, { zh: '门多萨', en: 'Mendoza' },
    ],
    male: [
      { zh: '马特奥', en: 'Mateo' }, { zh: '迭戈', en: 'Diego' }, { zh: '丹尼尔', en: 'Daniel' },
      { zh: '伊坦', en: 'Itzam' }, { zh: '图帕克', en: 'Tupac' }, { zh: '诺亚', en: 'Noah' },
      { zh: '卡洛斯', en: 'Carlos' }, { zh: '塞缪尔', en: 'Samuel' },
    ],
    female: [
      { zh: '索菲娅', en: 'Sofía' }, { zh: '卡米拉', en: 'Camila' }, { zh: '埃琳娜', en: 'Elena' },
      { zh: '西特拉利', en: 'Citlali' }, { zh: '克拉拉', en: 'Clara' }, { zh: '玛雅', en: 'Maya' },
      { zh: '露娜', en: 'Luna' }, { zh: '伊莎贝尔', en: 'Isabel' },
    ],
  },
  slavic: {
    surnames: [
      { zh: '伊万诺夫', en: 'Ivanov' }, { zh: '彼得罗夫', en: 'Petrov' }, { zh: '诺瓦克', en: 'Nowak' },
      { zh: '沃尔科夫', en: 'Volkov' }, { zh: '莫罗佐夫', en: 'Morozov' }, { zh: '科瓦尔斯基', en: 'Kowalski' },
    ],
    male: [
      { zh: '伊万', en: 'Ivan' }, { zh: '阿列克谢', en: 'Alexei' }, { zh: '德米特里', en: 'Dmitri' },
      { zh: '米哈伊尔', en: 'Mikhail' }, { zh: '扬', en: 'Jan' }, { zh: '谢尔盖', en: 'Sergei' },
    ],
    female: [
      { zh: '安娜', en: 'Anna' }, { zh: '娜塔莎', en: 'Natasha' }, { zh: '奥尔加', en: 'Olga' },
      { zh: '卡佳', en: 'Katya' }, { zh: '叶莲娜', en: 'Elena' }, { zh: '玛丽亚', en: 'Maria' },
    ],
  },
};

export function generatePersonName(
  rng: PRNG,
  region: RegionId,
  era: EraId,
  gender: 'M' | 'F',
): BiText {
  if (era === 'prehistoric') {
    return rng.pick(PREHISTORIC_NAMES);
  }
  const pool = POOLS[region];
  const given = rng.pick(gender === 'M' ? pool.male : pool.female);
  // Bronze age often single-name
  if (era === 'bronze' && rng.next() < 0.55) {
    return given;
  }
  const surname = rng.pick(pool.surnames);
  if (pool.surnameFirst) {
    return {
      zh: `${surname.zh}${given.zh}`,
      en: `${surname.en} ${given.en}`,
    };
  }
  return {
    zh: `${given.zh}·${surname.zh}`,
    en: `${given.en} ${surname.en}`,
  };
}
