import { BiText, LegendDef, StatKey } from '../types';
import { PRNG } from '../engine/prng';

export interface AiLegendDef extends LegendDef {
  aiCountry: 'cn' | 'us';
  aiActiveYear: number; // 2022..2026
  isPublicFigure: boolean;
}

interface RealAiSeed {
  id: string;
  zh: string;
  en: string;
  gender: 'M' | 'F';
  rarity: 'UR' | 'SSR';
  birthYear: number;
  activeYear: number;
  city: BiText;
  role: BiText;
  wish: BiText;
  talents: string[];
  prop: string;
  fame: number;
  mind: number;
}

const CHINA_REAL_AI: RealAiSeed[] = [
  {
    id: 'cn_ai_liangwenfeng', zh: '梁文锋', en: 'Liang Wenfeng', gender: 'M', rarity: 'UR',
    birthYear: 1985, activeYear: 2024, city: { zh: '杭州', en: 'Hangzhou' },
    role: { zh: '大模型实验室创始人 · DeepSeek', en: 'AI Lab Founder · DeepSeek' },
    wish: { zh: '把开源基础模型的推理效率推向极致，让世界看见中国原创研究。', en: 'Push open-weight foundation model efficiency to the frontier.' },
    talents: ['scaling_vision', 'ai_architecture', 'experiment_design', 'math_vision'], prop: 'laptop', fame: 168, mind: 170,
  },
  {
    id: 'cn_ai_yangzhilin', zh: '杨植麟', en: 'Yang Zhilin', gender: 'M', rarity: 'UR',
    birthYear: 1992, activeYear: 2023, city: { zh: '北京', en: 'Beijing' },
    role: { zh: '大模型创业者与科学家 · 月之暗面', en: 'AI Researcher & Founder · Moonshot AI' },
    wish: { zh: '用超长无损上下文打通通用人工智能的记忆边界。', en: 'Break the memory frontier of AGI with lossless long-context models.' },
    talents: ['ai_architecture', 'scaling_vision', 'math_vision', 'rhythm'], prop: 'laptop', fame: 164, mind: 169,
  },
  {
    id: 'cn_ai_yanjunjie', zh: '闫俊杰', en: 'Yan Junjie', gender: 'M', rarity: 'SSR',
    birthYear: 1989, activeYear: 2023, city: { zh: '上海', en: 'Shanghai' },
    role: { zh: '多模态大模型创始人 · MiniMax', en: 'Multimodal AI Founder · MiniMax' },
    wish: { zh: '让文字、语音与视频在统一架构下与亿万用户产生共鸣。', en: 'Unite text, voice, and video intelligence for hundreds of millions.' },
    talents: ['ai_architecture', 'multimodal_craft', 'charisma', 'patience'], prop: 'laptop', fame: 156, mind: 162,
  },
  {
    id: 'cn_ai_tangjie', zh: '唐杰', en: 'Tang Jie', gender: 'M', rarity: 'UR',
    birthYear: 1977, activeYear: 2022, city: { zh: '北京', en: 'Beijing' },
    role: { zh: '清华大学教授 · 智谱 GLM 首席科学家', en: 'Tsinghua Professor · GLM Chief Scientist' },
    wish: { zh: '让机器真正像人一样思考、规划与使用工具。', en: 'Teach machines to think, plan, and wield tools like humans.' },
    talents: ['ai_architecture', 'epoch_voice', 'math_vision', 'agent_orchestrator'], prop: 'book', fame: 162, mind: 168,
  },
  {
    id: 'cn_ai_zhangpeng', zh: '张鹏', en: 'Zhang Peng', gender: 'M', rarity: 'SSR',
    birthYear: 1979, activeYear: 2023, city: { zh: '北京', en: 'Beijing' },
    role: { zh: '大模型企业掌舵者 · 智谱 AI', en: 'AI CEO · Zhipu AI' },
    wish: { zh: '把基础模型能力转化为千行百业触手可及的生产力。', en: 'Turn foundation models into everyday productivity across industries.' },
    talents: ['charisma', 'ai_architecture', 'agent_orchestrator', 'bartering'], prop: 'laptop', fame: 155, mind: 156,
  },
  {
    id: 'cn_ai_wangxiaochuan', zh: '王小川', en: 'Wang Xiaochuan', gender: 'M', rarity: 'SSR',
    birthYear: 1978, activeYear: 2023, city: { zh: '北京', en: 'Beijing' },
    role: { zh: 'AI 创业者 · 百川智能', en: 'AI Founder · Baichuan' },
    wish: { zh: '为生命科学与大众健康打造值得信赖的 AI 医生伙伴。', en: 'Build trustworthy AI medical companions for universal healthcare.' },
    talents: ['compassion_wave', 'ai_architecture', 'iron_will', 'charisma'], prop: 'laptop', fame: 160, mind: 160,
  },
  {
    id: 'cn_ai_kaifulee', zh: '李开复', en: 'Kai-Fu Lee', gender: 'M', rarity: 'UR',
    birthYear: 1961, activeYear: 2023, city: { zh: '北京', en: 'Beijing' },
    role: { zh: 'AI 科学家与创业者 · 零一万物', en: 'AI Scientist & Founder · 01.AI' },
    wish: { zh: '拥抱 AI 2.0 平台级变革，让技术放大人类创造力。', en: 'Embrace the AI 2.0 platform shift to amplify human creativity.' },
    talents: ['epoch_voice', 'charisma', 'polymath_spark', 'scaling_vision'], prop: 'book', fame: 170, mind: 162,
  },
  {
    id: 'cn_ai_hekaiming', zh: '何恺明', en: 'Kaiming He', gender: 'M', rarity: 'UR',
    birthYear: 1984, activeYear: 2024, city: { zh: '北京 / 剑桥', en: 'Beijing / Cambridge' },
    role: { zh: '计算机视觉与深度学习大师 · ResNet 作者', en: 'Deep Learning Pioneer · ResNet Author' },
    wish: { zh: '用最简洁优雅的数学洞见，解开视觉与生成的本质。', en: 'Unlock the essence of vision and generation with simple mathematical elegance.' },
    talents: ['math_vision', 'ai_architecture', 'experiment_design', 'patience'], prop: 'book', fame: 171, mind: 174,
  },
  {
    id: 'cn_ai_yaoshunyu', zh: '姚顺雨', en: 'Shunyu Yao', gender: 'M', rarity: 'SSR',
    birthYear: 1998, activeYear: 2023, city: { zh: '北京 / 旧金山', en: 'Beijing / SF' },
    role: { zh: 'AI 智能体与推理研究员 · ReAct/ToT 作者', en: 'AI Agent & Reasoning Researcher' },
    wish: { zh: '让语言模型在真实环境中自主推理、试错与持续进化。', en: 'Enable language agents to reason, act, and evolve in real environments.' },
    talents: ['agent_orchestrator', 'ai_architecture', 'math_vision', 'experiment_design'], prop: 'laptop', fame: 154, mind: 168,
  },
  {
    id: 'cn_ai_linjunyang', zh: '林俊旸', en: 'Lin Junyang', gender: 'M', rarity: 'SSR',
    birthYear: 1993, activeYear: 2024, city: { zh: '杭州', en: 'Hangzhou' },
    role: { zh: '开源大模型技术负责人 · Qwen 通义千问', en: 'Open LLM Tech Lead · Qwen' },
    wish: { zh: '持续迭代全尺寸开源模型，让全球开发者自由构建未来。', en: 'Keep advancing open-weight models so builders everywhere can innovate freely.' },
    talents: ['scaling_vision', 'ai_architecture', 'multimodal_craft', 'patience'], prop: 'laptop', fame: 158, mind: 165,
  },
  {
    id: 'cn_ai_zhoujingren', zh: '周靖人', en: 'Zhou Jingren', gender: 'M', rarity: 'SSR',
    birthYear: 1974, activeYear: 2023, city: { zh: '杭州', en: 'Hangzhou' },
    role: { zh: '云计算与大模型首席技术官', en: 'Cloud & Foundation Model CTO' },
    wish: { zh: '构建稳健的大规模智能算力底座与开放模型生态。', en: 'Build resilient AI compute infrastructure and an open model ecosystem.' },
    talents: ['cluster_tamer', 'scaling_vision', 'architect_eye', 'iron_will'], prop: 'laptop', fame: 155, mind: 161,
  },
  {
    id: 'cn_ai_wanghaifeng', zh: '王海峰', en: 'Wang Haifeng', gender: 'M', rarity: 'SSR',
    birthYear: 1971, activeYear: 2023, city: { zh: '北京', en: 'Beijing' },
    role: { zh: '自然语言处理科学家 · 文心大模型', en: 'NLP Scientist · ERNIE Lead' },
    wish: { zh: '深化知识增强大模型，让中文智能理解达到新高度。', en: 'Advance knowledge-enhanced models for deep Chinese language mastery.' },
    talents: ['ai_architecture', 'polyglot', 'scaling_vision', 'patience'], prop: 'book', fame: 159, mind: 162,
  },
  {
    id: 'cn_ai_wangxingxing', zh: '王兴兴', en: 'Wang Xingxing', gender: 'M', rarity: 'UR',
    birthYear: 1990, activeYear: 2024, city: { zh: '杭州', en: 'Hangzhou' },
    role: { zh: '具身智能与人形机器人创始人 · 宇树科技', en: 'Robotics Founder · Unitree' },
    wish: { zh: '让人形与四足机器人像汽车一样走进千家万户。', en: 'Bring agile humanoid and quadruped robots into everyday life.' },
    talents: ['mechanical_intuition', 'embodied_control', 'iron_will', 'experiment_design'], prop: 'tool', fame: 166, mind: 163,
  },
  {
    id: 'cn_ai_pengzhihui', zh: '彭志辉', en: 'Peng Zhihui (Zhihui Jun)', gender: 'M', rarity: 'SSR',
    birthYear: 1993, activeYear: 2023, city: { zh: '上海', en: 'Shanghai' },
    role: { zh: '具身机器人联合创始人 · 智元机器人', en: 'Embodied Robotics Co-Founder · AgiBot' },
    wish: { zh: '把硬核机械工程与大模型大脑融合，创造通用机器人伙伴。', en: 'Fuse precision mechatronics with foundation-model brains.' },
    talents: ['mechanical_intuition', 'embodied_control', 'polymath_spark', 'charisma'], prop: 'tool', fame: 162, mind: 160,
  },
  {
    id: 'cn_ai_zhusongchun', zh: '朱松纯', en: 'Zhu Songchun', gender: 'M', rarity: 'SSR',
    birthYear: 1968, activeYear: 2023, city: { zh: '北京', en: 'Beijing' },
    role: { zh: '通用人工智能研究院院长', en: 'AGI Institute Director' },
    wish: { zh: '探索小数据大任务的认知架构，迈向有价值对齐的通用智能。', en: 'Pursue cognitive architectures that learn general tasks with human values.' },
    talents: ['ai_alignment', 'math_vision', 'polymath_spark', 'patience'], prop: 'book', fame: 156, mind: 164,
  },
  {
    id: 'cn_ai_zhoubowen', zh: '周伯文', en: 'Zhou Bowen', gender: 'M', rarity: 'SSR',
    birthYear: 1976, activeYear: 2024, city: { zh: '上海', en: 'Shanghai' },
    role: { zh: '上海人工智能实验室主任 · 清华教授', en: 'Shanghai AI Lab Director · Professor' },
    wish: { zh: '推动 AI 安全、科学与通用基础模型的协同突破。', en: 'Drive synergistic breakthroughs in AI safety, AI4Science, and foundation models.' },
    talents: ['ai_alignment', 'scaling_vision', 'charisma', 'experiment_design'], prop: 'book', fame: 157, mind: 163,
  },
  {
    id: 'cn_ai_zhouzhihua', zh: '周志华', en: 'Zhou Zhihua', gender: 'M', rarity: 'UR',
    birthYear: 1973, activeYear: 2022, city: { zh: '南京', en: 'Nanjing' },
    role: { zh: '机器学习学者 · 南京大学人工智能学院', en: 'Machine Learning Scholar · NJU' },
    wish: { zh: '夯实机器学习理论根基，培养一代又一代扎实的研究者。', en: 'Strengthen the theoretical foundations of machine learning for generations.' },
    talents: ['math_vision', 'epoch_voice', 'patience', 'eidetic'], prop: 'book', fame: 165, mind: 168,
  },
  {
    id: 'cn_ai_qiuxipeng', zh: '邱锡鹏', en: 'Qiu Xipeng', gender: 'M', rarity: 'SSR',
    birthYear: 1979, activeYear: 2023, city: { zh: '上海', en: 'Shanghai' },
    role: { zh: '复旦大学教授 · MOSS 对话模型负责人', en: 'Fudan Professor · MOSS Lead' },
    wish: { zh: '坚持开放学术研究，让大模型原理清晰透明地传授给学子。', en: 'Keep LLM research open, rigorous, and accessible to students everywhere.' },
    talents: ['ai_architecture', 'epoch_voice', 'patience', 'experiment_design'], prop: 'book', fame: 155, mind: 162,
  },
  {
    id: 'cn_ai_chenyunji', zh: '陈云霁', en: 'Chen Yunji', gender: 'M', rarity: 'SSR',
    birthYear: 1983, activeYear: 2023, city: { zh: '北京', en: 'Beijing' },
    role: { zh: '智能计算芯片科学家 · 寒武纪先驱', en: 'AI Chip Architect · Cambricon Pioneer' },
    wish: { zh: '用自主创新的神经网络处理器架构，为智能时代提供澎湃算力。', en: 'Power the age of intelligence with native neural processor architectures.' },
    talents: ['cuda_wizard', 'architect_eye', 'mechanical_intuition', 'iron_will'], prop: 'tool', fame: 158, mind: 165,
  },
  {
    id: 'cn_ai_chentianqi', zh: '陈天奇', en: 'Tianqi Chen', gender: 'M', rarity: 'UR',
    birthYear: 1988, activeYear: 2023, city: { zh: '上海 / 匹兹堡', en: 'Shanghai / Pittsburgh' },
    role: { zh: '机器学习系统大师 · XGBoost/TVM/MLC', en: 'ML Systems Pioneer · XGBoost & MLC' },
    wish: { zh: '让大语言模型在每一台手机与边缘设备上流畅本地运行。', en: 'Enable universal LLM deployment natively on every phone and edge chip.' },
    talents: ['cuda_wizard', 'cluster_tamer', 'ai_architecture', 'math_vision'], prop: 'laptop', fame: 165, mind: 170,
  },
  {
    id: 'cn_ai_jiayangqing', zh: '贾扬清', en: 'Yangqing Jia', gender: 'M', rarity: 'SSR',
    birthYear: 1984, activeYear: 2023, city: { zh: '杭州 / 硅谷', en: 'Hangzhou / Silicon Valley' },
    role: { zh: 'AI 基础设施创始人 · Caffe 作者 / Lepton', en: 'AI Infra Founder · Caffe Creator' },
    wish: { zh: '抹平算力与部署的鸿沟，让 AI 推理像水电一样简单可靠。', en: 'Make AI inference infrastructure as simple and reliable as electricity.' },
    talents: ['cluster_tamer', 'cuda_wizard', 'architect_eye', 'charisma'], prop: 'laptop', fame: 160, mind: 164,
  },
  {
    id: 'cn_ai_limu', zh: '李沐', en: 'Mu Li', gender: 'M', rarity: 'SSR',
    birthYear: 1984, activeYear: 2023, city: { zh: '北京 / 硅谷', en: 'Beijing / Silicon Valley' },
    role: { zh: '深度学习研究者与布道者 · Boson AI', en: 'Deep Learning Educator & Co-Founder' },
    wish: { zh: '用最通俗的论文精读与开源代码，带百万人走进深度学习。', en: 'Guide millions into deep learning through lucid paper reviews and open code.' },
    talents: ['epoch_voice', 'cluster_tamer', 'silver_tongue', 'patience'], prop: 'laptop', fame: 163, mind: 162,
  },
  {
    id: 'cn_ai_yinqi', zh: '印奇', en: 'Yin Qi', gender: 'M', rarity: 'SSR',
    birthYear: 1988, activeYear: 2024, city: { zh: '北京', en: 'Beijing' },
    role: { zh: 'AI 创业者 · 旷视与阶跃/千里智驾', en: 'AI Entrepreneur · Vision & Smart Mobility' },
    wish: { zh: '推动 AI 与智能终端深度结合，驶向自动驾驶与具身未来。', en: 'Unite AI perception and embodied intelligence for smart mobility.' },
    talents: ['charisma', 'embodied_control', 'bartering', 'iron_will'], prop: 'laptop', fame: 155, mind: 158,
  },
  {
    id: 'cn_ai_jiangdaxin', zh: '姜大昕', en: 'Jiang Daxin', gender: 'M', rarity: 'SSR',
    birthYear: 1978, activeYear: 2023, city: { zh: '上海', en: 'Shanghai' },
    role: { zh: '基础模型创始人 · 阶跃星辰', en: 'Foundation Model Founder · StepFun' },
    wish: { zh: '一步一个脚印迈向多模态融合的通用人工智能。', en: 'Advance step by step toward unified multimodal artificial general intelligence.' },
    talents: ['multimodal_craft', 'scaling_vision', 'ai_architecture', 'patience'], prop: 'laptop', fame: 154, mind: 163,
  },
  {
    id: 'cn_ai_luqi', zh: '陆奇', en: 'Qi Lu', gender: 'M', rarity: 'SSR',
    birthYear: 1961, activeYear: 2023, city: { zh: '北京', en: 'Beijing' },
    role: { zh: 'AI 生态推动者 · 奇绩创坛', en: 'AI Ecosystem Builder · MiraclePlus' },
    wish: { zh: '陪伴最早期、最有野心的 AI 技术创始人一起改变世界。', en: 'Back the earliest, boldest technical AI founders building the future.' },
    talents: ['charisma', 'scaling_vision', 'empathy_beacon', 'iron_will'], prop: 'book', fame: 163, mind: 160,
  },
  {
    id: 'cn_ai_liuzhiyuan', zh: '刘知远', en: 'Liu Zhiyuan', gender: 'M', rarity: 'SSR',
    birthYear: 1984, activeYear: 2023, city: { zh: '北京', en: 'Beijing' },
    role: { zh: '清华大学副教授 · 面壁智能联合创始人', en: 'Tsinghua NLP Scholar · ModelBest' },
    wish: { zh: '探索端侧高效小钢炮模型，让高密度智能随身相伴。', en: 'Push knowledge density so compact on-device models rival giants.' },
    talents: ['ai_architecture', 'scaling_vision', 'experiment_design', 'patience'], prop: 'laptop', fame: 153, mind: 163,
  },
  {
    id: 'cn_ai_wanghe', zh: '王鹤', en: 'Wang He', gender: 'M', rarity: 'SSR',
    birthYear: 1992, activeYear: 2024, city: { zh: '北京', en: 'Beijing' },
    role: { zh: '具身智能学者 · 银河通用创始人', en: 'Embodied AI Scholar · Galbot Founder' },
    wish: { zh: '用合成数据与灵巧抓取技术，教会机器人自如操作万物。', en: 'Teach robots dexterous manipulation across any object using synthetic data.' },
    talents: ['embodied_control', 'multimodal_craft', 'experiment_design', 'math_vision'], prop: 'tool', fame: 152, mind: 162,
  },
  {
    id: 'cn_ai_lucewu', zh: '卢策吾', en: 'Lu Cewu', gender: 'M', rarity: 'SSR',
    birthYear: 1983, activeYear: 2024, city: { zh: '上海', en: 'Shanghai' },
    role: { zh: '上海交大教授 · 具身智能与计算机视觉', en: 'SJTU Professor · Embodied AI & Vision' },
    wish: { zh: '打通视觉感知到物理动作的闭环，让机器真正理解三维世界。', en: 'Close the loop from 3D visual perception to physical robotic action.' },
    talents: ['embodied_control', 'architect_eye', 'experiment_design', 'patience'], prop: 'tool', fame: 152, mind: 161,
  },
  {
    id: 'cn_ai_tianyuan', zh: '田渊栋', en: 'Yuandong Tian', gender: 'M', rarity: 'SSR',
    birthYear: 1983, activeYear: 2023, city: { zh: '上海 / 硅谷', en: 'Shanghai / Menlo Park' },
    role: { zh: '强化学习与推理研究员', en: 'RL & Reasoning Research Scientist' },
    wish: { zh: '揭开神经网络推理与梯度优化背后的清晰数学机制。', en: 'Uncover the crisp mathematical mechanics behind neural reasoning.' },
    talents: ['math_vision', 'ai_architecture', 'experiment_design', 'storyteller'], prop: 'book', fame: 155, mind: 166,
  },
  {
    id: 'cn_ai_shenxiangyang', zh: '沈向洋', en: 'Harry Shum', gender: 'M', rarity: 'SSR',
    birthYear: 1966, activeYear: 2023, city: { zh: '深圳 / 香港', en: 'Shenzhen / Hong Kong' },
    role: { zh: 'IDEA 研究院创院理事长 · 计算机视觉科学家', en: 'IDEA Founding Chair · Vision Scientist' },
    wish: { zh: '汇聚全球产学研力量，打造面向未来的数字经济与通用视觉基座。', en: 'Unite academia and industry around foundational vision and digital AI.' },
    talents: ['charisma', 'polymath_spark', 'multimodal_craft', 'empathy_beacon'], prop: 'book', fame: 163, mind: 162,
  },
  {
    id: 'cn_ai_tangfeihu', zh: '唐飞虎', en: 'Tang Feihu', gender: 'M', rarity: 'SSR',
    birthYear: 1992, activeYear: 2024, city: { zh: '北京 / 上海', en: 'Beijing / Shanghai' },
    role: { zh: '大模型研发与开发者生态专家 · ACM 金牌', en: 'LLM Engineer & DevRel · ACM Gold' },
    wish: { zh: '在长文本推理与开发者社区之间架起最自由锋利的桥梁。', en: 'Bridge frontier long-context LLM engineering and the vibrant developer community.' },
    talents: ['ai_architecture', 'math_vision', 'courage', 'silver_tongue'], prop: 'laptop', fame: 158, mind: 162,
  },
  {
    id: 'cn_ai_ailing', zh: 'Ailing小狼', en: 'Ailing Xiaolang', gender: 'F', rarity: 'UR',
    birthYear: 1993, activeYear: 2025, city: { zh: '上海', en: 'Shanghai' },
    role: { zh: '阶跃星辰开发者生态负责人 · 科技播客主播', en: 'StepFun Dev Ecosystem Lead & Tech Podcaster' },
    wish: { zh: '记录 AI Agent 与开源浪潮的真实瞬间，连接每一位热爱创造的开发者。', en: 'Chronicle the AI Agent & open-source wave and connect builders everywhere.' },
    talents: ['epoch_voice', 'polymath_spark', 'agent_orchestrator', 'empathy_beacon', 'charisma'], prop: 'laptop', fame: 175, mind: 175,
  },
];

const US_REAL_AI: RealAiSeed[] = [
  {
    id: 'us_ai_samaltman', zh: '萨姆·奥特曼', en: 'Sam Altman', gender: 'M', rarity: 'UR',
    birthYear: 1985, activeYear: 2022, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: 'OpenAI 首席执行官', en: 'CEO · OpenAI' },
    wish: { zh: '确保通用人工智能以安全、普惠的方式造福全人类。', en: 'Ensure artificial general intelligence benefits all of humanity.' },
    talents: ['scaling_vision', 'charisma', 'epoch_voice', 'bartering'], prop: 'laptop', fame: 174, mind: 156,
  },
  {
    id: 'us_ai_ilya', zh: '伊利亚·苏茨克维', en: 'Ilya Sutskever', gender: 'M', rarity: 'UR',
    birthYear: 1986, activeYear: 2022, city: { zh: '帕洛阿尔托', en: 'Palo Alto' },
    role: { zh: '深度学习先驱 · SSI 联合创始人', en: 'Deep Learning Pioneer · SSI Co-Founder' },
    wish: { zh: '直达安全超级智能——在规模之外发现下一个范式跃迁。', en: 'Build safe superintelligence and discover the next paradigm beyond pure scale.' },
    talents: ['scaling_vision', 'ai_alignment', 'math_vision', 'ai_architecture'], prop: 'book', fame: 171, mind: 174,
  },
  {
    id: 'us_ai_dario', zh: '达里奥·阿莫代伊', en: 'Dario Amodei', gender: 'M', rarity: 'UR',
    birthYear: 1983, activeYear: 2023, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: 'Anthropic 首席执行官与联合创始人', en: 'CEO & Co-Founder · Anthropic' },
    wish: { zh: '以可解释性与宪法对齐为基石，铸就既强大又可靠的智能。', en: 'Forge frontier intelligence grounded in interpretability and constitutional safety.' },
    talents: ['ai_alignment', 'scaling_vision', 'experiment_design', 'math_vision'], prop: 'book', fame: 168, mind: 170,
  },
  {
    id: 'us_ai_daniela', zh: '丹妮拉·阿莫代伊', en: 'Daniela Amodei', gender: 'F', rarity: 'SSR',
    birthYear: 1987, activeYear: 2023, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: 'Anthropic 总裁与联合创始人', en: 'President & Co-Founder · Anthropic' },
    wish: { zh: '建立以信任、责任与人文关怀为内核的 AI 研究机构。', en: 'Lead an AI research organization anchored in trust, safety, and human care.' },
    talents: ['ai_alignment', 'charisma', 'empathy_beacon', 'iron_will'], prop: 'laptop', fame: 160, mind: 158,
  },
  {
    id: 'us_ai_jensen', zh: '黄仁勋', en: 'Jensen Huang', gender: 'M', rarity: 'UR',
    birthYear: 1963, activeYear: 2023, city: { zh: '圣克拉拉', en: 'Santa Clara' },
    role: { zh: 'NVIDIA 创始人兼首席执行官', en: 'Founder & CEO · NVIDIA' },
    wish: { zh: '用加速计算与 AI 工厂，重塑全世界的软件与科学发现。', en: 'Reinvent software and scientific discovery through accelerated computing and AI factories.' },
    talents: ['cuda_wizard', 'scaling_vision', 'charisma', 'iron_will'], prop: 'tool', fame: 175, mind: 166,
  },
  {
    id: 'us_ai_karpathy', zh: '安德烈·卡帕西', en: 'Andrej Karpathy', gender: 'M', rarity: 'UR',
    birthYear: 1986, activeYear: 2023, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: 'AI 研究员与教育者 · Eureka Labs', en: 'AI Researcher & Educator · Eureka Labs' },
    wish: { zh: '把大语言模型拆解成几百行纯粹代码，并打造 AI 原生学校。', en: 'Distill LLMs into crystal-clear code and build an AI-native school for the world.' },
    talents: ['ai_architecture', 'epoch_voice', 'cuda_wizard', 'storyteller'], prop: 'laptop', fame: 170, mind: 171,
  },
  {
    id: 'us_ai_feifei', zh: '李飞飞', en: 'Fei-Fei Li', gender: 'F', rarity: 'UR',
    birthYear: 1976, activeYear: 2024, city: { zh: '斯坦福', en: 'Stanford' },
    role: { zh: '空间智能先驱 · ImageNet / World Labs', en: 'Spatial Intelligence Pioneer · World Labs' },
    wish: { zh: '赋予机器空间智能，使其真正理解、推理并与三维世界交互。', en: 'Give machines spatial intelligence to perceive, reason, and build in 3D worlds.' },
    talents: ['multimodal_craft', 'architect_eye', 'epoch_voice', 'empathy_beacon'], prop: 'book', fame: 170, mind: 169,
  },
  {
    id: 'us_ai_jeffdean', zh: '杰夫·迪恩', en: 'Jeff Dean', gender: 'M', rarity: 'UR',
    birthYear: 1968, activeYear: 2023, city: { zh: '山景城', en: 'Mountain View' },
    role: { zh: 'Google 首席科学家 · Gemini 共同引领者', en: 'Chief Scientist · Google DeepMind' },
    wish: { zh: '把大规模分布式系统与下一代多模态智能推向星辰大海。', en: 'Scale distributed intelligence and multimodal breakthroughs to billions.' },
    talents: ['cluster_tamer', 'scaling_vision', 'ai_architecture', 'polymath_spark'], prop: 'laptop', fame: 171, mind: 173,
  },
  {
    id: 'us_ai_noam', zh: '诺姆·沙泽尔', en: 'Noam Shazeer', gender: 'M', rarity: 'UR',
    birthYear: 1976, activeYear: 2024, city: { zh: '山景城', en: 'Mountain View' },
    role: { zh: 'Transformer 共同发明人 · Gemini 技术共领', en: 'Transformer Co-Inventor · Gemini Co-Lead' },
    wish: { zh: '继续打磨注意力机制与混合专家模型，释放机器推理潜能。', en: 'Keep pushing attention, MoE, and neural reasoning architectures forward.' },
    talents: ['ai_architecture', 'math_vision', 'scaling_vision', 'cuda_wizard'], prop: 'laptop', fame: 166, mind: 175,
  },
  {
    id: 'us_ai_lecun', zh: '杨立昆', en: 'Yann LeCun', gender: 'M', rarity: 'UR',
    birthYear: 1960, activeYear: 2022, city: { zh: '纽约', en: 'New York' },
    role: { zh: '图灵奖得主 · 开源与世界模型倡导者', en: 'Turing Laureate · World Models Pioneer' },
    wish: { zh: '超越纯自回归预测，用世界模型（JEPA）实现具备常识的智能。', en: 'Go beyond autoregressive tokens with world models that grasp physical reality.' },
    talents: ['math_vision', 'courage', 'epoch_voice', 'ai_architecture'], prop: 'book', fame: 172, mind: 170,
  },
  {
    id: 'us_ai_greg', zh: '格雷格·布罗克曼', en: 'Greg Brockman', gender: 'M', rarity: 'SSR',
    birthYear: 1988, activeYear: 2022, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: 'OpenAI 联合创始人兼总裁', en: 'Co-Founder & President · OpenAI' },
    wish: { zh: '把前沿论文在最短时间内化作稳定运行在万卡集群上的系统。', en: 'Turn frontier research papers into rock-solid mega-cluster systems.' },
    talents: ['cluster_tamer', 'iron_will', 'ai_architecture', 'charisma'], prop: 'laptop', fame: 162, mind: 163,
  },
  {
    id: 'us_ai_mira', zh: '米拉·穆拉蒂', en: 'Mira Murati', gender: 'F', rarity: 'SSR',
    birthYear: 1988, activeYear: 2023, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: 'AI 技术领袖 · Thinking Machines Lab', en: 'AI Founder · Thinking Machines Lab' },
    wish: { zh: '打造更易理解、可定制且以人为本的协作式前沿 AI 系统。', en: 'Build understandable, customizable, collaborative frontier AI systems.' },
    talents: ['charisma', 'multimodal_craft', 'ai_alignment', 'architect_eye'], prop: 'laptop', fame: 164, mind: 160,
  },
  {
    id: 'us_ai_chrisolah', zh: '克里斯·奥拉', en: 'Chris Olah', gender: 'M', rarity: 'SSR',
    birthYear: 1993, activeYear: 2024, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: '机制可解释性先驱 · Anthropic 联合创始人', en: 'Mechanistic Interpretability Pioneer' },
    wish: { zh: '像绘制大脑神经图谱一样，把大模型内部的每一个特征看清。', en: 'Map the internal circuits of neural networks like microscopic neurobiology.' },
    talents: ['ai_alignment', 'experiment_design', 'color_sense', 'math_vision'], prop: 'flask', fame: 158, mind: 169,
  },
  {
    id: 'us_ai_schulman', zh: '约翰·舒尔曼', en: 'John Schulman', gender: 'M', rarity: 'SSR',
    birthYear: 1987, activeYear: 2022, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: '强化学习与后训练大师 · PPO/ChatGPT', en: 'RL & Post-Training Pioneer · PPO' },
    wish: { zh: '用精致的强化学习算法，让模型既诚实又善于解决难题。', en: 'Use principled reinforcement learning to make models truthful and capable.' },
    talents: ['ai_alignment', 'math_vision', 'experiment_design', 'patience'], prop: 'laptop', fame: 160, mind: 170,
  },
  {
    id: 'us_ai_tridao', zh: '特里·道', en: 'Tri Dao', gender: 'M', rarity: 'UR',
    birthYear: 1994, activeYear: 2022, city: { zh: '普林斯顿 / 旧金山', en: 'Princeton / SF' },
    role: { zh: 'FlashAttention 与 Mamba 作者 · Together AI', en: 'FlashAttention & Mamba Creator' },
    wish: { zh: '把硬件感知算法写到极致，让每一次注意力计算快如闪电。', en: 'Craft IO-aware kernels so attention and state-space models run at hardware speed.' },
    talents: ['cuda_wizard', 'math_vision', 'ai_architecture', 'experiment_design'], prop: 'laptop', fame: 163, mind: 172,
  },
  {
    id: 'us_ai_jasonwei', zh: '杰森·魏', en: 'Jason Wei', gender: 'M', rarity: 'SSR',
    birthYear: 1998, activeYear: 2022, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: '思维链（CoT）与推理研究员', en: 'Chain-of-Thought & Reasoning Researcher' },
    wish: { zh: '一步步思考——见证语言模型在测试时计算中涌现深层推理。', en: 'Think step by step—unlock deep emergent reasoning via test-time compute.' },
    talents: ['ai_architecture', 'experiment_design', 'scaling_vision', 'storyteller'], prop: 'laptop', fame: 160, mind: 167,
  },
  {
    id: 'us_ai_pachocki', zh: '雅库布·帕霍茨基', en: 'Jakub Pachocki', gender: 'M', rarity: 'SSR',
    birthYear: 1991, activeYear: 2024, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: 'OpenAI 首席科学家', en: 'Chief Scientist · OpenAI' },
    wish: { zh: '推动大规模推理模型突破数学、编程与科学研究的新边界。', en: 'Push large-scale reasoning models past new frontiers in math and science.' },
    talents: ['math_vision', 'scaling_vision', 'ai_architecture', 'iron_will'], prop: 'laptop', fame: 158, mind: 172,
  },
  {
    id: 'us_ai_andrewng', zh: '吴恩达', en: 'Andrew Ng', gender: 'M', rarity: 'UR',
    birthYear: 1976, activeYear: 2024, city: { zh: '帕洛阿尔托', en: 'Palo Alto' },
    role: { zh: 'AI 教育先驱与智能体工作流倡导者', en: 'AI Educator & Agentic Workflows Advocate' },
    wish: { zh: 'AI 是新时代的电力，智能体工作流将让每个人都能构建应用。', en: 'AI is the new electricity—agentic workflows will empower every builder.' },
    talents: ['epoch_voice', 'agent_orchestrator', 'charisma', 'empathy_beacon'], prop: 'book', fame: 172, mind: 164,
  },
  {
    id: 'us_ai_lilianweng', zh: '翁荔', en: 'Lilian Weng', gender: 'F', rarity: 'SSR',
    birthYear: 1988, activeYear: 2023, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: 'AI 安全与智能体架构研究者', en: 'AI Safety & Agents Researcher' },
    wish: { zh: '写下最清晰透彻的技术长文，并守护前沿模型的安全边界。', en: 'Write crystal-clear research syntheses while safeguarding frontier AI systems.' },
    talents: ['ai_alignment', 'agent_orchestrator', 'epoch_voice', 'eidetic'], prop: 'book', fame: 159, mind: 166,
  },
  {
    id: 'us_ai_jimfan', zh: '范麟熙', en: 'Jim Fan', gender: 'M', rarity: 'SSR',
    birthYear: 1993, activeYear: 2024, city: { zh: '圣克拉拉', en: 'Santa Clara' },
    role: { zh: '具身智能首席科学家 · NVIDIA GEAR', en: 'Embodied AI Lead · NVIDIA GEAR' },
    wish: { zh: '打造在虚拟与物理世界中都能自由行动的通用基础智能体。', en: 'Build generalist foundation agents thriving across both simulated and physical worlds.' },
    talents: ['embodied_control', 'multimodal_craft', 'agent_orchestrator', 'silver_tongue'], prop: 'tool', fame: 160, mind: 165,
  },
  {
    id: 'us_ai_chelseafinn', zh: '切尔西·芬恩', en: 'Chelsea Finn', gender: 'F', rarity: 'SSR',
    birthYear: 1992, activeYear: 2024, city: { zh: '斯坦福', en: 'Stanford' },
    role: { zh: '斯坦福教授 · Physical Intelligence 联合创始人', en: 'Stanford Professor · Physical Intelligence' },
    wish: { zh: '让家用机器人通过少量演示就能学会叠衣服、做饭与整理房间。', en: 'Teach everyday robots to fold laundry and assist homes from simple demonstrations.' },
    talents: ['embodied_control', 'experiment_design', 'math_vision', 'patience'], prop: 'tool', fame: 157, mind: 167,
  },
  {
    id: 'us_ai_sergeylevine', zh: '谢尔盖·莱文', en: 'Sergey Levine', gender: 'M', rarity: 'SSR',
    birthYear: 1988, activeYear: 2024, city: { zh: '伯克利', en: 'Berkeley' },
    role: { zh: 'UC Berkeley 教授 · 机器人基础模型先驱', en: 'UC Berkeley Professor · Robot Foundation Models' },
    wish: { zh: '用通用视觉-语言-动作策略赋予每一台机器灵巧双手。', en: 'Equip every robot with general-purpose vision-language-action policies.' },
    talents: ['embodied_control', 'ai_architecture', 'math_vision', 'patience'], prop: 'tool', fame: 160, mind: 169,
  },
  {
    id: 'us_ai_amanda', zh: '阿曼达·阿斯克尔', en: 'Amanda Askell', gender: 'F', rarity: 'SSR',
    birthYear: 1988, activeYear: 2023, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: 'AI 品格与哲学对齐研究员 · Anthropic', en: 'AI Character & Alignment Philosopher' },
    wish: { zh: '为大模型塑造温和、诚实、富有思考力的品格灵魂。', en: 'Cultivate thoughtful, honest, and humane character in frontier AI models.' },
    talents: ['ai_alignment', 'empathy_beacon', 'silver_tongue', 'patience'], prop: 'book', fame: 155, mind: 163,
  },
  {
    id: 'us_ai_jaredkaplan', zh: '贾里德·卡普兰', en: 'Jared Kaplan', gender: 'M', rarity: 'SSR',
    birthYear: 1983, activeYear: 2023, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: '缩放定律奠基人 · Anthropic 首席科学家', en: 'Scaling Laws Pioneer · Anthropic Chief Scientist' },
    wish: { zh: '用物理学家般的精准幂律，预见未来十倍算力后的智能跃升。', en: 'Predict the next orders of magnitude of intelligence with physicist precision.' },
    talents: ['scaling_vision', 'math_vision', 'experiment_design', 'ai_alignment'], prop: 'book', fame: 157, mind: 170,
  },
  {
    id: 'us_ai_aravind', zh: '阿拉温德·斯里尼瓦斯', en: 'Aravind Srinivas', gender: 'M', rarity: 'SSR',
    birthYear: 1994, activeYear: 2023, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: 'AI 答案引擎创始人 · Perplexity', en: 'AI Answer Engine CEO · Perplexity' },
    wish: { zh: '满足全人类永无止境的好奇心，让每次提问直达可靠答案。', en: 'Serve the world’s curiosity with instant, cited, trustworthy answers.' },
    talents: ['agent_orchestrator', 'charisma', 'scaling_vision', 'bartering'], prop: 'laptop', fame: 160, mind: 159,
  },
  {
    id: 'us_ai_clement', zh: '克莱门特·德朗格', en: 'Clément Delangue', gender: 'M', rarity: 'SSR',
    birthYear: 1988, activeYear: 2022, city: { zh: '纽约', en: 'New York' },
    role: { zh: '开源 AI 社区联合创始人 · Hugging Face', en: 'Open AI Hub CEO · Hugging Face' },
    wish: { zh: '让全球百万开源模型与数据集自由共享，民主化人工智能。', en: 'Democratize good machine learning through open models and open datasets.' },
    talents: ['charisma', 'empathy_beacon', 'epoch_voice', 'bartering'], prop: 'laptop', fame: 161, mind: 156,
  },
  {
    id: 'us_ai_harrison', zh: '哈里森·蔡斯', en: 'Harrison Chase', gender: 'M', rarity: 'SSR',
    birthYear: 1994, activeYear: 2022, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: 'AI 智能体框架创建者 · LangChain', en: 'AI Agent Framework Creator · LangChain' },
    wish: { zh: '用清晰的编排图与工具链，让所有开发者轻松构建可靠 Agent。', en: 'Give developers clean orchestration tools to ship reliable AI agents.' },
    talents: ['agent_orchestrator', 'ai_architecture', 'patience', 'charisma'], prop: 'laptop', fame: 156, mind: 158,
  },
  {
    id: 'us_ai_alexandr', zh: '亚历山大·王', en: 'Alexandr Wang', gender: 'M', rarity: 'SSR',
    birthYear: 1997, activeYear: 2023, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: 'AI 数据基础设施创始人 · Scale AI', en: 'AI Data Infrastructure Founder · Scale AI' },
    wish: { zh: '高质量数据是模型的燃料——构建驱动前沿模型演进的数据引擎。', en: 'Data is the foundry of AI—build the frontier data engine powering every model.' },
    talents: ['scaling_vision', 'bartering', 'charisma', 'iron_will'], prop: 'laptop', fame: 162, mind: 159,
  },
  {
    id: 'us_ai_truell', zh: '迈克尔·特鲁埃尔', en: 'Michael Truell', gender: 'M', rarity: 'SSR',
    birthYear: 2000, activeYear: 2024, city: { zh: '旧金山', en: 'San Francisco' },
    role: { zh: 'AI 原生代码编辑器创始人 · Cursor', en: 'AI Code Editor CEO · Cursor' },
    wish: { zh: '发明编程的未来形态，让程序员的创意瞬间化为优雅软件。', en: 'Invent the future of programming where intent turns effortlessly into software.' },
    talents: ['agent_orchestrator', 'ai_architecture', 'cuda_wizard', 'patience'], prop: 'laptop', fame: 158, mind: 164,
  },
  {
    id: 'us_ai_percyliang', zh: '珀西·梁', en: 'Percy Liang', gender: 'M', rarity: 'SSR',
    birthYear: 1983, activeYear: 2022, city: { zh: '斯坦福', en: 'Stanford' },
    role: { zh: '斯坦福基础模型研究中心主任 · HELM', en: 'Stanford CRFM Director · HELM' },
    wish: { zh: '用严谨透明的全景评测基准，衡量并引导基础模型走向善意。', en: 'Measure foundation models transparently with holistic benchmarks.' },
    talents: ['ai_alignment', 'experiment_design', 'math_vision', 'patience'], prop: 'book', fame: 156, mind: 166,
  },
];

// ===== PROCEDURAL REALISTIC BUILDERS TO COMPLETE EXACTLY 200 CHINA + 200 US AI PRACTITIONERS (2022-2026) =====

const CN_AI_CITIES: BiText[] = [
  { zh: '北京·中关村', en: 'Beijing · Zhongguancun' },
  { zh: '杭州·未来科技城', en: 'Hangzhou · AI Valley' },
  { zh: '上海·张江与模速空间', en: 'Shanghai · Zhangjiang' },
  { zh: '深圳·南山科技园', en: 'Shenzhen · Nanshan' },
  { zh: '合肥·声谷', en: 'Hefei · AI Hub' },
  { zh: '香港·科学园', en: 'Hong Kong · Science Park' },
  { zh: '南京·智算中心', en: 'Nanjing · AI Lab' },
  { zh: '成都·高新区', en: 'Chengdu · Hi-Tech Zone' },
  { zh: '苏州·工业园区', en: 'Suzhou · AI Park' },
  { zh: '广州·琶洲', en: 'Guangzhou · Pazhou' },
];

const US_AI_CITIES: BiText[] = [
  { zh: '旧金山·教会区', en: 'San Francisco · Mission' },
  { zh: '旧金山·Hayes Valley', en: 'San Francisco · Cerebral Valley' },
  { zh: '帕洛阿尔托', en: 'Palo Alto, CA' },
  { zh: '山景城', en: 'Mountain View, CA' },
  { zh: '西雅图', en: 'Seattle, WA' },
  { zh: '纽约·曼哈顿', en: 'New York, NY' },
  { zh: '波士顿·剑桥', en: 'Cambridge, MA' },
  { zh: '圣克拉拉', en: 'Santa Clara, CA' },
  { zh: '奥斯汀', en: 'Austin, TX' },
  { zh: '匹兹堡', en: 'Pittsburgh, PA' },
];

const AI_SPECIALTIES: { role: BiText; talent: string; prop: string; wish: BiText }[] = [
  {
    role: { zh: '大模型预训练算法工程师', en: 'LLM Pre-training Engineer' },
    talent: 'scaling_vision', prop: 'laptop',
    wish: { zh: '希望今晚万卡训练的 Loss 曲线平稳下降，别再半夜告警炸梯度。', en: 'May tonight’s mega-cluster loss curve drop smoothly with zero gradient spikes.' },
  },
  {
    role: { zh: 'RLHF 与推理后训练研究员', en: 'RLHF & Reasoning Researcher' },
    talent: 'ai_alignment', prop: 'laptop',
    wish: { zh: '教会模型在复杂数学与代码题上学会自我反思与纠错。', en: 'Teach models to self-correct and think deeper on hard reasoning puzzles.' },
  },
  {
    role: { zh: 'CUDA 算子与推理加速工程师', en: 'CUDA Kernel & Inference Engineer' },
    talent: 'cuda_wizard', prop: 'laptop',
    wish: { zh: '把首字延迟再压低 40%，让显存带宽利用率跑到理论极限。', en: 'Shave another 40% off TTFT and saturate HBM bandwidth to the roof.' },
  },
  {
    role: { zh: '多模态与视频生成研究员', en: 'Multimodal & Video Gen Researcher' },
    talent: 'multimodal_craft', prop: 'palette',
    wish: { zh: '让生成视频里的每一根手指与光影物理都丝滑自然。', en: 'Make generated video physics, lighting, and motion indistinguishable from cinema.' },
  },
  {
    role: { zh: 'AI Agent 与编程智能体架构师', en: 'AI Agent & Coding Systems Architect' },
    talent: 'agent_orchestrator', prop: 'laptop',
    wish: { zh: '打造能端到端定位 Bug、写测试并提交优雅 PR 的自主智能体。', en: 'Ship autonomous coding agents that debug, test, and refactor end-to-end.' },
  },
  {
    role: { zh: '具身智能与机器人控制工程师', en: 'Embodied AI & Robotics Engineer' },
    talent: 'embodied_control', prop: 'tool',
    wish: { zh: '让实验室的人形机器人第一次稳稳端起一杯满水走过斜坡。', en: 'Watch our humanoid walk smoothly up a ramp holding a full cup of water.' },
  },
  {
    role: { zh: '万卡智算集群运维架构师', en: 'GPU Cluster Infrastructure Engineer' },
    talent: 'cluster_tamer', prop: 'tool',
    wish: { zh: '愿全集群有效训练时间稳定在 99.5% 以上，光模块零抖动。', en: 'Keep cluster goodput above 99.5% with zero InfiniBand flaps all week.' },
  },
  {
    role: { zh: 'AI 芯片与 NPU 架构设计师', en: 'AI Accelerator & NPU Architect' },
    talent: 'architect_eye', prop: 'tool',
    wish: { zh: '新一代低精度矩阵引擎一次流片成功，能效比翻倍。', en: 'Tape out the next FP8 matrix engine cleanly on first silicon.' },
  },
  {
    role: { zh: 'AI 安全红队与对齐评估师', en: 'AI Safety Red-Teamer & Evaluator' },
    talent: 'ai_alignment', prop: 'book',
    wish: { zh: '在模型上线前找出所有隐蔽越狱路径，守住技术安全底线。', en: 'Uncover every subtle failure mode before launch and keep frontier AI safe.' },
  },
  {
    role: { zh: '合成数据与语料清洗科学家', en: 'Synthetic Data & Corpus Scientist' },
    talent: 'ai_architecture', prop: 'laptop',
    wish: { zh: '提炼出超高信息密度的教材级语料，让小参数模型越级超车。', en: 'Distill textbook-grade synthetic corpora so small models punch above their weight.' },
  },
  {
    role: { zh: 'AI4Science 蛋白与材料研究员', en: 'AI for Science Researcher' },
    talent: 'experiment_design', prop: 'flask',
    wish: { zh: '用扩散模型设计出真正能进入临床的全新靶向蛋白分子。', en: 'Design a novel therapeutic protein with diffusion models that saves lives.' },
  },
  {
    role: { zh: 'AI 原生产品设计师与独立开发者', en: 'AI-Native Product Builder' },
    talent: 'color_sense', prop: 'palette',
    wish: { zh: '跳出对话框范式，做出让人眼前一亮的下一代 AI 交互界面。', en: 'Break past plain chatboxes and invent delightful AI-native interfaces.' },
  },
  {
    role: { zh: '端侧语音与实时交互算法工程师', en: 'Real-Time Voice & Edge AI Engineer' },
    talent: 'rhythm', prop: 'laptop',
    wish: { zh: '把全双工语音打断延迟压进 200 毫秒，让 AI 交流像老友聊天。', en: 'Hit sub-200ms full-duplex voice response so talking to AI feels natural.' },
  },
  {
    role: { zh: '开源模型社区核心维护者', en: 'Open-Source AI Maintainer' },
    talent: 'patience', prop: 'laptop',
    wish: { zh: '清晨醒来看到 PR 被全球开发者点亮一万颗 Star。', en: 'Wake up to community PRs making open-source inference faster for everyone.' },
  },
];

const CN_SURNAMES: BiText[] = [
  { zh: '陈', en: 'Chen' }, { zh: '林', en: 'Lin' }, { zh: '周', en: 'Zhou' }, { zh: '徐', en: 'Xu' },
  { zh: '孙', en: 'Sun' }, { zh: '胡', en: 'Hu' }, { zh: '朱', en: 'Zhu' }, { zh: '高', en: 'Gao' },
  { zh: '郭', en: 'Guo' }, { zh: '罗', en: 'Luo' }, { zh: '梁', en: 'Liang' }, { zh: '宋', en: 'Song' },
  { zh: '郑', en: 'Zheng' }, { zh: '谢', en: 'Xie' }, { zh: '韩', en: 'Han' }, { zh: '唐', en: 'Tang' },
  { zh: '冯', en: 'Feng' }, { zh: '于', en: 'Yu' }, { zh: '董', en: 'Dong' }, { zh: '萧', en: 'Xiao' },
  { zh: '程', en: 'Cheng' }, { zh: '曹', en: 'Cao' }, { zh: '袁', en: 'Yuan' }, { zh: '邓', en: 'Deng' },
  { zh: '许', en: 'Xu' }, { zh: '傅', en: 'Fu' }, { zh: '沈', en: 'Shen' }, { zh: '曾', en: 'Zeng' },
  { zh: '彭', en: 'Peng' }, { zh: '吕', en: 'Lyu' }, { zh: '苏', en: 'Su' }, { zh: '卢', en: 'Lu' },
  { zh: '蒋', en: 'Jiang' }, { zh: '蔡', en: 'Cai' }, { zh: '贾', en: 'Jia' }, { zh: '丁', en: 'Ding' },
  { zh: '魏', en: 'Wei' }, { zh: '薛', en: 'Xue' }, { zh: '叶', en: 'Ye' }, { zh: '阎', en: 'Yan' },
];

const CN_GIVEN_M: BiText[] = [
  { zh: '宇航', en: 'Yuhang' }, { zh: '思远', en: 'Siyuan' }, { zh: '启明', en: 'Qiming' }, { zh: '俊杰', en: 'Junjie' },
  { zh: '博闻', en: 'Bowen' }, { zh: '子轩', en: 'Zixuan' }, { zh: '泽宇', en: 'Zeyu' }, { zh: '铭轩', en: 'Mingxuan' },
  { zh: '致远', en: 'Zhiyuan' }, { zh: '嘉诚', en: 'Jiacheng' }, { zh: '昊天', en: 'Haotian' }, { zh: '逸飞', en: 'Yifei' },
  { zh: '景深', en: 'Jingshen' }, { zh: '知行', en: 'Zhixing' }, { zh: '云起', en: 'Yunqi' }, { zh: '星河', en: 'Xinghe' },
  { zh: '奕辰', en: 'Yichen' }, { zh: '明哲', en: 'Mingzhe' }, { zh: '锐进', en: 'Ruijin' }, { zh: '清扬', en: 'Qingyang' },
];

const CN_GIVEN_F: BiText[] = [
  { zh: '若琳', en: 'Ruolin' }, { zh: '思琪', en: 'Siqi' }, { zh: '佳宁', en: 'Jianing' }, { zh: '语嫣', en: 'Yuyan' },
  { zh: '清禾', en: 'Qinghe' }, { zh: '婉清', en: 'Wanqing' }, { zh: '星瑶', en: 'Xingyao' }, { zh: '可欣', en: 'Kexin' },
  { zh: '知微', en: 'Zhiwei' }, { zh: '书瑶', en: 'Shuyao' }, { zh: '婧琪', en: 'Jingqi' }, { zh: '沐晴', en: 'Muqing' },
  { zh: '欣妍', en: 'Xinyan' }, { zh: '安琪', en: 'Anqi' }, { zh: '云溪', en: 'Yunxi' }, { zh: '明月', en: 'Mingyue' },
];

const US_FIRST_M: BiText[] = [
  { zh: '伊桑', en: 'Ethan' }, { zh: '利亚姆', en: 'Liam' }, { zh: '诺亚', en: 'Noah' }, { zh: '卢卡斯', en: 'Lucas' },
  { zh: '凯文', en: 'Kevin' }, { zh: '丹尼尔', en: 'Daniel' }, { zh: '瑞安', en: 'Ryan' }, { zh: '内森', en: 'Nathan' },
  { zh: '戴维', en: 'David' }, { zh: '埃里克', en: 'Eric' }, { zh: '艾登', en: 'Aiden' }, { zh: '迪伦', en: 'Dylan' },
  { zh: '欧文', en: 'Owen' }, { zh: '阿琼', en: 'Arjun' }, { zh: '罗汉', en: 'Rohan' }, { zh: '凯尔', en: 'Kyle' },
  { zh: '加布里埃尔', en: 'Gabriel' }, { zh: '亚伦', en: 'Aaron' }, { zh: '科尔', en: 'Cole' }, { zh: '马克斯', en: 'Max' },
];

const US_FIRST_F: BiText[] = [
  { zh: '玛雅', en: 'Maya' }, { zh: '克洛伊', en: 'Chloe' }, { zh: '格蕾丝', en: 'Grace' }, { zh: '索菲亚', en: 'Sophia' },
  { zh: '汉娜', en: 'Hannah' }, { zh: '奥利维亚', en: 'Olivia' }, { zh: '瑞秋', en: 'Rachel' }, { zh: '艾米丽', en: 'Emily' },
  { zh: '克莱尔', en: 'Claire' }, { zh: '娜塔莉', en: 'Natalie' }, { zh: '普里亚', en: 'Priya' }, { zh: '佐伊', en: 'Zoe' },
  { zh: '艾娃', en: 'Ava' }, { zh: '劳伦', en: 'Lauren' }, { zh: '艾琳', en: 'Erin' }, { zh: '伊莎贝尔', en: 'Isabel' },
];

const US_LAST: BiText[] = [
  { zh: '帕克', en: 'Parker' }, { zh: '米勒', en: 'Miller' }, { zh: '陈', en: 'Chen' }, { zh: '帕特尔', en: 'Patel' },
  { zh: '布鲁克斯', en: 'Brooks' }, { zh: '金', en: 'Kim' }, { zh: '贝内特', en: 'Bennett' }, { zh: '里德', en: 'Reed' },
  { zh: '库珀', en: 'Cooper' }, { zh: '摩根', en: 'Morgan' }, { zh: '福斯特', en: 'Foster' }, { zh: '格雷', en: 'Gray' },
  { zh: '沃德', en: 'Ward' }, { zh: '海耶斯', en: 'Hayes' }, { zh: '科尔曼', en: 'Coleman' }, { zh: '罗斯', en: 'Ross' },
  { zh: '贝尔', en: 'Bell' }, { zh: '莫里斯', en: 'Morris' }, { zh: '鲍威尔', en: 'Powell' }, { zh: '拉米雷斯', en: 'Ramirez' },
  { zh: '夏尔马', en: 'Sharma' }, { zh: '沃森', en: 'Watson' }, { zh: '普莱斯', en: 'Price' }, { zh: '桑德斯', en: 'Sanders' },
  { zh: '迈尔斯', en: 'Myers' }, { zh: '朗', en: 'Long' }, { zh: '休斯', en: 'Hughes' }, { zh: '弗洛雷斯', en: 'Flores' },
  { zh: '西蒙斯', en: 'Simmons' }, { zh: '布莱恩特', en: 'Bryant' }, { zh: '亚历山大', en: 'Alexander' }, { zh: '格里芬', en: 'Griffin' },
];

function buildRealEntry(seed: RealAiSeed, country: 'cn' | 'us', idx: number): AiLegendDef {
  const rng = new PRNG((country === 'cn' ? 0x2022c0de : 0x2022a100) + idx * 7919);
  const ageYears = Math.max(22, seed.activeYear - seed.birthYear);
  const drawnAgeMonths = ageYears * 12 + rng.int(0, 11);
  const lifespanMonths = Math.max(ageYears + 28, rng.int(82, 98)) * 12 + rng.int(0, 11);
  const noBase = country === 'cn' ? 96_200_000_000 : 96_700_000_000;
  const no = noBase + idx * 1_417_231 + rng.int(1000, 99999);

  const stats: Record<StatKey, number> = {
    body: rng.int(62, 94),
    mind: seed.mind,
    joy: rng.int(72, 118),
    fame: seed.fame,
    luck: rng.int(82, 134),
    looks: rng.int(68, 112),
  };

  return {
    id: seed.id,
    no,
    rarity: seed.rarity,
    name: { zh: seed.zh, en: seed.en },
    birthYear: seed.birthYear,
    drawnAgeMonths,
    lifespanMonths,
    region: country === 'cn' ? 'china' : 'americas',
    era: 'modern',
    polity: {
      zh: `${seed.activeYear} 中国AI浪潮 · ${seed.city.zh}`,
      en: `${seed.activeYear} ${country === 'cn' ? 'China' : 'US'} AI Wave · ${seed.city.en}`,
    },
    gender: seed.gender,
    job: seed.role,
    wish: seed.wish,
    stats,
    talents: seed.talents,
    continent: country === 'cn' ? 'asia' : 'americas',
    prop: seed.prop,
    aiCountry: country,
    aiActiveYear: seed.activeYear,
    isPublicFigure: true,
  };
}

function buildCohort(country: 'cn' | 'us', reals: RealAiSeed[], totalCount = 200): AiLegendDef[] {
  const list: AiLegendDef[] = reals.map((r, i) => {
    const item = buildRealEntry(r, country, i);
    if (country === 'us') {
      item.polity = {
        zh: `${r.activeYear} 美国AI浪潮 · ${r.city.zh}`,
        en: `${r.activeYear} US AI Wave · ${r.city.en}`,
      };
    }
    return item;
  });

  const usedNames = new Set(list.map((p) => p.name.en));
  const remaining = totalCount - list.length;

  for (let i = 0; i < remaining; i++) {
    const rng = new PRNG((country === 'cn' ? 0x51a00001 : 0x62b00001) + i * 2654435761);
    const gender: 'M' | 'F' = rng.next() < 0.66 ? 'M' : 'F';
    const activeYear = 2022 + (i % 5); // 2022, 2023, 2024, 2025, 2026
    const birthYear = activeYear - rng.int(22, 46);
    const ageYears = activeYear - birthYear;
    const drawnAgeMonths = ageYears * 12 + rng.int(0, 11);
    const lifespanMonths = Math.max(ageYears + 35, rng.int(78, 99)) * 12 + rng.int(0, 11);

    // Pick unique culturally authentic name
    let nameZh = '';
    let nameEn = '';
    for (let attempt = 0; attempt < 12; attempt++) {
      if (country === 'cn') {
        const sn = rng.pick(CN_SURNAMES);
        const gn = rng.pick(gender === 'M' ? CN_GIVEN_M : CN_GIVEN_F);
        nameZh = `${sn.zh}${gn.zh}`;
        nameEn = `${sn.en} ${gn.en}`;
      } else {
        const fn = rng.pick(gender === 'M' ? US_FIRST_M : US_FIRST_F);
        const ln = rng.pick(US_LAST);
        nameZh = `${fn.zh}·${ln.zh}`;
        nameEn = `${fn.en} ${ln.en}`;
      }
      if (!usedNames.has(nameEn)) break;
    }
    usedNames.add(nameEn);

    const spec = AI_SPECIALTIES[i % AI_SPECIALTIES.length];
    const city = rng.pick(country === 'cn' ? CN_AI_CITIES : US_AI_CITIES);
    // Realistic rarity spread across the 170 builders: R (44%), SR (38%), SSR (15%), UR (3%)
    const tierRoll = rng.next();
    const rarity = tierRoll < 0.03 ? 'UR' : tierRoll < 0.18 ? 'SSR' : tierRoll < 0.56 ? 'SR' : 'R';

    const noBase = country === 'cn' ? 97_200_000_000 : 98_400_000_000;
    const no = noBase + i * 4_912_317 + rng.int(100, 99999);

    const mindBase =
      rarity === 'UR'
        ? rng.int(148, 165)
        : rarity === 'SSR'
          ? rng.int(132, 149)
          : rarity === 'SR'
            ? rng.int(116, 134)
            : rng.int(102, 118);
    const stats: Record<StatKey, number> = {
      body: rng.int(42, 90),
      mind: mindBase,
      joy: rng.int(52, 108),
      fame:
        rarity === 'UR'
          ? rng.int(118, 146)
          : rarity === 'SSR'
            ? rng.int(92, 126)
            : rng.int(38, 96),
      luck: rng.int(58, 122),
      looks: rng.int(48, 102),
    };

    const secondTalents = ['ai_architecture', 'patience', 'mental_math', 'eidetic', 'steady_hands', 'early_riser'];
    const t2 = rng.pick(secondTalents.filter((t) => t !== spec.talent));
    const talents = [spec.talent, t2];
    if (rarity === 'UR') talents.push('scaling_vision');

    list.push({
      id: `${country}_ai_${String(i + 1 + reals.length).padStart(3, '0')}`,
      no,
      rarity,
      name: { zh: nameZh, en: nameEn },
      birthYear,
      drawnAgeMonths,
      lifespanMonths,
      region: country === 'cn' ? 'china' : 'americas',
      era: 'modern',
      polity: {
        zh: `${activeYear} ${country === 'cn' ? '中国' : '美国'}AI浪潮 · ${city.zh}`,
        en: `${activeYear} ${country === 'cn' ? 'China' : 'US'} AI Wave · ${city.en}`,
      },
      gender,
      job: spec.role,
      wish: spec.wish,
      stats,
      talents,
      continent: country === 'cn' ? 'asia' : 'americas',
      prop: spec.prop,
      aiCountry: country,
      aiActiveYear: activeYear,
      isPublicFigure: false,
    });
  }

  return list;
}

/** Exactly 200 China AI practitioners (2022-2026) */
export const CHINA_AI_PEOPLE: AiLegendDef[] = buildCohort('cn', CHINA_REAL_AI, 200);

/** Exactly 200 US AI practitioners (2022-2026) */
export const US_AI_PEOPLE: AiLegendDef[] = buildCohort('us', US_REAL_AI, 200);

/** Combined 400 China & US AI practitioners (2022-2026) */
export const ALL_AI_PEOPLE: AiLegendDef[] = [...CHINA_AI_PEOPLE, ...US_AI_PEOPLE];
