import { BiText, RegionId } from '../types';
import { PRNG } from '../engine/prng';

type AiContinent = 'asia' | 'europe' | 'americas';

export interface AcademicSeedInput {
  id: string;
  zh: string;
  en: string;
  gender: 'M' | 'F';
  rarity: 'UR' | 'SSR';
  country: 'cn' | 'us';
  region: RegionId;
  continent: AiContinent;
  birthYear: number;
  activeYear: number;
  org: BiText;
  role: BiText;
  wish: BiText;
  talents: string[];
  prop: string;
  fame: number;
  mind: number;
  paperHighlight: string;
  isPublicFigure: boolean;
}

type CompactAcademicRow = [
  id: string,
  zh: string,
  en: string,
  gender: 'M' | 'F',
  rarity: 'UR' | 'SSR',
  birthYear: number,
  activeYear: number,
  orgZh: string,
  orgEn: string,
  paper: string,
  cites: string,
  tagZh: string,
  prop: string,
  talents: string[],
];

// 55 verified Chinese AI Academic Circle First-Authors (>= 700 citations, strictly UR / SSR)
const CN_ACADEMIC_REAL_ROWS: CompactAcademicRow[] = [
  ['cn_ac_gaohuang', '黄高', 'Gao Huang', 'M', 'UR', 1988, 2024, '清华大学', 'Tsinghua University', 'DenseNet', '~55K+ 引', '密集连接视觉骨干', 'book', ['ai_architecture', 'math_vision', 'experiment_design', 'scaling_vision']],
  ['cn_ac_jiehu', '胡杰', 'Jie Hu', 'M', 'UR', 1989, 2023, 'Momenta / 视觉学者', 'Momenta / Vision Research', 'SENet', '~35K+ 引', '通道注意力先驱', 'laptop', ['ai_architecture', 'experiment_design', 'math_vision', 'patience']],
  ['cn_ac_weiliu', '刘巍', 'Wei Liu', 'M', 'UR', 1988, 2023, 'UNC / Google 华人学者', 'UNC / Google', 'SSD', '~45K+ 引', '单阶段多框检测传奇', 'laptop', ['ai_architecture', 'cuda_wizard', 'experiment_design', 'scaling_vision']],
  ['cn_ac_tsungyilin', '林宗毅', 'Tsung-Yi Lin', 'M', 'UR', 1987, 2024, 'NVIDIA / 原 FAIR', 'NVIDIA / ex-FAIR', 'Focal Loss / FPN / COCO', '~45K+ 引', '特征金字塔与检测基准', 'book', ['ai_architecture', 'math_vision', 'experiment_design', 'epoch_voice']],
  ['cn_ac_junyanzhu', '朱俊彦', 'Jun-Yan Zhu', 'M', 'UR', 1989, 2024, 'CMU / 清华校友', 'CMU / Tsinghua Alumni', 'CycleGAN', '~27K+ 引', '无配对图像生成大师', 'palette', ['multimodal_craft', 'color_sense', 'painting_genius', 'experiment_design']],
  ['cn_ac_charlesqi', '祁超', 'Charles R. Qi', 'M', 'UR', 1990, 2024, 'Stanford / Waymo 华人学者', 'Stanford / Waymo', 'PointNet / PointNet++', '~27K+ 引', '三维点云深度学习奠基人', 'tool', ['architect_eye', 'ai_architecture', 'math_vision', 'experiment_design']],
  ['cn_ac_liangchieh', '陈良杰', 'Liang-Chieh Chen', 'M', 'UR', 1986, 2024, 'ByteDance / 原 Google', 'ByteDance / ex-Google', 'DeepLab / DeepLabv3+', '~26K+ 引', '语义分割空洞卷积先驱', 'laptop', ['ai_architecture', 'multimodal_craft', 'experiment_design', 'patience']],
  ['cn_ac_tingchen', '陈婷', 'Ting Chen', 'M', 'UR', 1990, 2024, 'Google DeepMind / 华人学者', 'Google DeepMind', 'SimCLR', '~25K+ 引', '视觉对比自监督学习里程碑', 'book', ['ai_architecture', 'math_vision', 'scaling_vision', 'experiment_design']],
  ['cn_ac_boleizhou', '周博磊', 'Bolei Zhou', 'M', 'UR', 1988, 2024, 'UCLA / 原 MIT & CUHK', 'UCLA / ex-MIT & CUHK', 'CAM / Places', '~19K+ 引', '视觉可解释性与具身仿真', 'laptop', ['architect_eye', 'ai_alignment', 'experiment_design', 'epoch_voice']],
  ['cn_ac_sainingxie', '谢赛宁', 'Saining Xie', 'M', 'UR', 1991, 2024, 'NYU / 原 FAIR · 上海交大校友', 'NYU / ex-FAIR', 'ResNeXt / DiT 共创', '~17K+ 引', '现代视觉架构设计大师', 'book', ['ai_architecture', 'scaling_vision', 'experiment_design', 'epoch_voice']],
  ['cn_ac_xiaolongwang', '王小龙', 'Xiaolong Wang', 'M', 'UR', 1991, 2024, 'UCSD / CMU 校友', 'UCSD', 'Non-local Neural Networks', '~15K+ 引', '视频时空注意力与具身控制', 'laptop', ['ai_architecture', 'embodied_control', 'experiment_design', 'patience']],
  ['cn_ac_hengshuang', '赵恒爽', 'Hengshuang Zhao', 'M', 'UR', 1992, 2024, '香港大学 / 原 CUHK', 'HKU / ex-CUHK', 'PSPNet / Point Transformer', '~14K+ 引', '场景解析与三维视觉核心', 'laptop', ['ai_architecture', 'architect_eye', 'experiment_design', 'patience']],
  ['cn_ac_jifengdai', '戴季峰', 'Jifeng Dai', 'M', 'UR', 1987, 2024, '清华大学 / 原上海 AI Lab', 'Tsinghua University', 'Deformable ConvNets / R-FCN', '~14K+ 引', '可变形卷积与基础视觉大模型', 'book', ['ai_architecture', 'scaling_vision', 'experiment_design', 'math_vision']],
  ['cn_ac_zhuangliu', '刘庄', 'Zhuang Liu', 'M', 'UR', 1995, 2025, 'Princeton / 原 FAIR · 清华校友', 'Princeton / ex-FAIR', 'ConvNeXt', '~12K+ 引', '现代化卷积架构复兴者', 'laptop', ['ai_architecture', 'experiment_design', 'patience', 'math_vision']],
  ['cn_ac_jiamingsong', '宋佳铭', 'Jiaming Song', 'M', 'UR', 1994, 2024, 'Luma AI / 原 Stanford · 清华校友', 'Luma AI / ex-Stanford', 'DDIM', '~11K+ 引', '加速扩散采样先驱', 'palette', ['math_vision', 'multimodal_craft', 'ai_architecture', 'scaling_vision']],
  ['cn_ac_zonghanwu', '吴宗翰', 'Zonghan Wu', 'M', 'UR', 1991, 2023, '图神经网络领域华人学者', 'Graph ML Research', 'GNN Comprehensive Survey', '~11K+ 引', '图神经网络综述里程碑', 'book', ['math_vision', 'ai_architecture', 'eidetic', 'patience']],
  ['cn_ac_yangsong', '宋飏', 'Yang Song', 'M', 'UR', 1995, 2025, 'OpenAI / 原 Stanford · 清华校友', 'OpenAI / ex-Stanford', 'Score SDE / Consistency Models', '~10K+ 引', '得分扩散与一致性生成大师', 'book', ['math_vision', 'ai_architecture', 'multimodal_craft', 'scaling_vision']],
  ['cn_ac_xinleichen', '陈鑫磊', 'Xinlei Chen', 'M', 'UR', 1989, 2024, 'Meta FAIR / 浙大校友', 'Meta FAIR', 'MoCo v2 / SimSiam', '~10K+ 引', '自监督视觉表征核心推动者', 'laptop', ['ai_architecture', 'experiment_design', 'patience', 'math_vision']],
  ['cn_ac_xintaowang', '王新涛', 'Xintao Wang', 'M', 'SSR', 1993, 2024, '快手 / 原腾讯 ARC · CUHK', 'Kuaishou / ex-Tencent ARC', 'ESRGAN / Real-ESRGAN', '~8.5K+ 引', '超分与生成视觉开源大师', 'palette', ['multimodal_craft', 'color_sense', 'experiment_design']],
  ['cn_ac_waynexinzhao', '赵鑫', 'Wayne Xin Zhao', 'M', 'SSR', 1985, 2025, '中国人民大学高瓴人工智能学院', 'Renmin University of China', 'A Survey of Large Language Models', '~8.5K+ 引', '大模型体系综述与推荐学者', 'book', ['eidetic', 'ai_architecture', 'epoch_voice']],
  ['cn_ac_jiezhou', '周杰', 'Jie Zhou', 'M', 'SSR', 1993, 2023, '清华大学自然语言处理组', 'Tsinghua NLP', 'Graph Neural Networks Review', '~8.5K+ 引', '图学习与大模型结构学者', 'book', ['math_vision', 'ai_architecture', 'patience']],
  ['cn_ac_ningningma', '马宁宁', 'Ningning Ma', 'F', 'SSR', 1993, 2024, '旷视 / 原清华大学', 'Megvii / ex-Tsinghua', 'ShuffleNet V2', '~8.2K+ 引', '高效轻量化网络架构专家', 'laptop', ['ai_architecture', 'cuda_wizard', 'experiment_design']],
  ['cn_ac_kaizhang', '张凯', 'Kai Zhang', 'M', 'SSR', 1988, 2024, '南京大学 / 原 ETH Zurich', 'Nanjing University / ex-ETH', 'DnCNN', '~8K+ 引', '深度图像复原与去噪先驱', 'palette', ['multimodal_craft', 'math_vision', 'experiment_design']],
  ['cn_ac_enzexie', '谢恩泽', 'Enze Xie', 'M', 'SSR', 1993, 2025, 'NVIDIA / 原香港大学', 'NVIDIA / ex-HKU', 'SegFormer / Sana', '~8K+ 引', '高效视觉分割与扩散生成', 'palette', ['multimodal_craft', 'ai_architecture', 'cuda_wizard']],
  ['cn_ac_jingdongwang', '王井东', 'Jingdong Wang', 'M', 'SSR', 1979, 2024, '百度 / 原微软亚洲研究院', 'Baidu / ex-MSRA', 'HRNet', '~7.5K+ 引', '高分辨率视觉表征大师', 'book', ['ai_architecture', 'experiment_design', 'patience']],
  ['cn_ac_haoyizhou', '周浩一', 'Haoyi Zhou', 'M', 'SSR', 1993, 2024, '北京航空航天大学', 'Beihang University', 'Informer', '~7.5K+ 引', '长序列时序 Transformer 先驱', 'laptop', ['math_vision', 'ai_architecture', 'experiment_design']],
  ['cn_ac_minlin', '林明', 'Min Lin', 'M', 'SSR', 1988, 2024, 'Sea AI Lab / 原新加坡国大', 'Sea AI Lab', 'Network In Network (NIN)', '~7.5K+ 引', '1x1 卷积与全局池化开创者', 'book', ['ai_architecture', 'math_vision', 'patience']],
  ['cn_ac_xingyizhou', '周兴怡', 'Xingyi Zhou', 'M', 'SSR', 1994, 2024, 'Google DeepMind / 复旦校友', 'Google DeepMind / Fudan Alumni', 'CenterNet', '~7K+ 引', '无锚框目标检测简洁典范', 'laptop', ['ai_architecture', 'experiment_design', 'math_vision']],
  ['cn_ac_pengfeiliu', '刘鹏飞', 'Pengfei Liu', 'M', 'SSR', 1991, 2025, '上海交通大学 / GAIR', 'Shanghai Jiao Tong University', 'Pre-train, Prompt, and Predict', '~6.8K+ 引', '提示学习范式与生成式评测', 'book', ['ai_architecture', 'epoch_voice', 'experiment_design']],
  ['cn_ac_xizhouzhu', '朱西洲', 'Xizhou Zhu', 'M', 'SSR', 1993, 2024, '清华大学 / 商汤研究院', 'Tsinghua / SenseTime', 'Deformable DETR', '~6.5K+ 引', '高效端到端检测 Transformer', 'laptop', ['ai_architecture', 'cuda_wizard', 'experiment_design']],
  ['cn_ac_yuewang', '王岳', 'Yue Wang', 'M', 'SSR', 1992, 2024, 'USC / 原 MIT · 华人学者', 'USC / ex-MIT', 'DGCNN', '~6.5K+ 引', '动态图点云与自动驾驶视觉', 'tool', ['architect_eye', 'math_vision', 'experiment_design']],
  ['cn_ac_zhitian', '田植', 'Zhi Tian', 'M', 'SSR', 1991, 2024, '阿德莱德大学 / 美团视觉', 'Meituan / Vision Research', 'FCOS', '~6K+ 引', '全卷积单阶段目标检测先驱', 'laptop', ['ai_architecture', 'experiment_design', 'patience']],
  ['cn_ac_liminwang', '汪利民', 'Limin Wang', 'M', 'SSR', 1988, 2025, '南京大学 / 上海 AI Lab', 'Nanjing University', 'TSN / VideoMAE', '~5.8K+ 引', '视频理解与时空掩码预训练', 'laptop', ['multimodal_craft', 'ai_architecture', 'experiment_design']],
  ['cn_ac_rexying', '应致远', 'Rex Ying', 'M', 'SSR', 1991, 2024, 'Yale / 原 Stanford · 华人学者', 'Yale / ex-Stanford', 'DiffPool / GNNExplainer', '~5.8K+ 引', '图表示与图模型可解释性', 'book', ['math_vision', 'ai_alignment', 'experiment_design']],
  ['cn_ac_wenhaiwang', '王文海', 'Wenhai Wang', 'M', 'SSR', 1994, 2025, '香港中文大学 / 上海 AI Lab', 'CUHK / Shanghai AI Lab', 'PVT / InternImage', '~5.5K+ 引', '金字塔视觉 Transformer 先驱', 'laptop', ['ai_architecture', 'scaling_vision', 'experiment_design']],
  ['cn_ac_jingyunliang', '梁晶蕴', 'Jingyun Liang', 'M', 'SSR', 1995, 2024, 'ETH Zurich / 华人视觉学者', 'ETH Zurich', 'SwinIR', '~4.8K+ 引', 'Transformer 图像复原标杆', 'palette', ['multimodal_craft', 'color_sense', 'experiment_design']],
  ['cn_ac_kaichen', '陈恺', 'Kai Chen', 'M', 'SSR', 1991, 2025, '上海 AI Lab / OpenMMLab', 'Shanghai AI Lab / OpenMMLab', 'MMDetection', '~4.8K+ 引', '开源视觉框架体系核心缔造者', 'laptop', ['ai_architecture', 'cluster_tamer', 'epoch_voice']],
  ['cn_ac_xianglisali', '李响', 'Xiang Lisa Li', 'F', 'SSR', 1997, 2024, 'OpenAI / 原 Stanford', 'OpenAI / ex-Stanford', 'Prefix-Tuning', '~4.8K+ 引', '连续前缀微调核心开创者', 'book', ['ai_architecture', 'math_vision', 'experiment_design']],
  ['cn_ac_haixuwu', '吴海旭', 'Haixu Wu', 'M', 'SSR', 1998, 2025, '清华大学软件学院', 'Tsinghua University', 'Autoformer / TimesNet', '~4.5K+ 引', '时序建模与科学机器学习', 'book', ['math_vision', 'ai_architecture', 'experiment_design']],
  ['cn_ac_jinzebai', '白晋泽', 'Jinze Bai', 'M', 'SSR', 1994, 2025, '阿里巴巴 Qwen 团队', 'Alibaba Qwen', 'Qwen Technical Report / Qwen-VL', '~4.5K+ 引', '通义千问开源技术报告一作', 'laptop', ['scaling_vision', 'multimodal_craft', 'ai_architecture']],
  ['cn_ac_aixinliu', '刘爱新', 'Aixin Liu', 'M', 'SSR', 1994, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-V2 / DeepSeek-V3', '~4.2K+ 引', 'MLA 与开源旗舰底座一作', 'laptop', ['scaling_vision', 'ai_architecture', 'cluster_tamer']],
  ['cn_ac_weihuahu', '胡伟华', 'Weihua Hu', 'M', 'SSR', 1994, 2024, 'Kumo AI / 原 Stanford', 'Kumo AI / ex-Stanford', 'Open Graph Benchmark (OGB)', '~4.2K+ 引', '图学习标准基准发起人', 'book', ['experiment_design', 'math_vision', 'patience']],
  ['cn_ac_haozhang', '张浩', 'Hao Zhang', 'M', 'SSR', 1990, 2025, 'UCSD / LMSYS / 原 CMU', 'UCSD / LMSYS', 'StackGAN / vLLM 生态', '~4.2K+ 引', '视觉生成与大模型系统学者', 'laptop', ['cluster_tamer', 'multimodal_craft', 'experiment_design']],
  ['cn_ac_ailingzeng', '曾艾琳', 'Ailing Zeng', 'F', 'SSR', 1995, 2025, '腾讯 ARC / 原香港中文大学', 'Tencent ARC / ex-CUHK', 'DLinear', '~3.5K+ 引', '极简时序基线与数字人动作', 'laptop', ['experiment_design', 'math_vision', 'patience']],
  ['cn_ac_hangzhang', '张航', 'Hang Zhang', 'M', 'SSR', 1989, 2024, 'Boson AI / 原 Amazon AI', 'Boson AI / ex-Amazon', 'ResNeSt', '~3.2K+ 引', '分裂注意力与视觉系统专家', 'laptop', ['ai_architecture', 'cuda_wizard', 'experiment_design']],
  ['cn_ac_yunfangao', '高云凡', 'Yunfan Gao', 'M', 'SSR', 1996, 2025, '同济大学 / 复旦联合研究', 'Tongji University', 'RAG for LLMs Survey', '~2.8K+ 引', '检索增强生成全景综述一作', 'book', ['eidetic', 'ai_architecture', 'experiment_design']],
  ['cn_ac_chenglu', '陆超', 'Cheng Lu', 'M', 'SSR', 1997, 2025, 'OpenAI / 原清华大学', 'OpenAI / ex-Tsinghua', 'DPM-Solver', '~2.6K+ 引', '高阶快速扩散 ODE 求解器一作', 'book', ['math_vision', 'multimodal_craft', 'cuda_wizard']],
  ['cn_ac_yimingcui', '崔一鸣', 'Yiming Cui', 'M', 'SSR', 1990, 2024, '哈工大讯飞联合实验室', 'HIT-SCIR / iFLYTEK', 'Chinese-LLaMA / MacBERT', '~2.6K+ 引', '中文开源预训练生态先驱', 'laptop', ['ai_architecture', 'experiment_design', 'epoch_voice']],
  ['cn_ac_qingyunwu', '吴庆云', 'Qingyun Wu', 'F', 'SSR', 1991, 2025, 'Penn State / AG2 (AutoGen)', 'Penn State / AG2', 'AutoGen', '~2.6K+ 引', '多智能体对话编排框架一作', 'laptop', ['agent_orchestrator', 'ai_architecture', 'experiment_design']],
  ['cn_ac_leihuang', '黄磊', 'Lei Huang', 'M', 'SSR', 1996, 2025, '哈尔滨工业大学', 'Harbin Institute of Technology', 'LLM Hallucination Survey', '~2.5K+ 引', '大模型幻觉机理与评测一作', 'book', ['ai_alignment', 'eidetic', 'experiment_design']],
  ['cn_ac_leiwang', '王磊', 'Lei Wang', 'M', 'SSR', 1996, 2025, '中国人民大学高瓴人工智能学院', 'Renmin University of China', 'LLM Autonomous Agents Survey', '~2.4K+ 引', '大模型自主智能体综述一作', 'laptop', ['agent_orchestrator', 'eidetic', 'experiment_design']],
  ['cn_ac_canxu', '徐灿', 'Can Xu', 'M', 'SSR', 1991, 2024, '微软亚洲研究院 / 北京', 'Microsoft Research Asia', 'WizardLM (Evol-Instruct)', '~2.4K+ 引', '指令演进合成数据范式一作', 'laptop', ['experiment_design', 'scaling_vision', 'ai_architecture']],
  ['cn_ac_zhechen', '陈哲', 'Zhe Chen', 'M', 'SSR', 1996, 2025, '南京大学 / 上海 AI Lab', 'Nanjing Univ / Shanghai AI Lab', 'InternVL', '~2.1K+ 引', '开源多模态视觉基础模型一作', 'palette', ['multimodal_craft', 'scaling_vision', 'ai_architecture']],
  ['cn_ac_yaoweizheng', '郑耀威', 'Yaowei Zheng', 'M', 'SSR', 1998, 2025, '北京航空航天大学', 'Beihang University', 'LLaMA-Factory', '~1.8K+ 引', '全球最流行开源微调框架一作', 'laptop', ['cluster_tamer', 'ai_architecture', 'epoch_voice']],
  ['cn_ac_yihanhu', '胡以涵', 'Yihan Hu', 'M', 'SSR', 1996, 2025, '上海 AI Lab / 武汉大学', 'Shanghai AI Lab', 'UniAD (CVPR Best Paper)', '~1.6K+ 引', '端到端规划智驾最佳论文一作', 'tool', ['embodied_control', 'architect_eye', 'ai_architecture']],
  ['cn_ac_jianyang', '杨健', 'Jian Yang', 'M', 'UR', 1994, 2026, '北京航空航天大学 / 原 Qwen · M-A-P', 'Beihang University / ex-Qwen · M-A-P', 'Qwen2.5-Coder / OpenCoder / LoopCoder', '~40K+ 总引', '代码大模型与开源生态核心学者', 'laptop', ['ai_architecture', 'scaling_vision', 'agent_orchestrator', 'epoch_voice']],
  // DeepSeek-R1 Core Contributors & Research Team (Nature / arXiv ~14.5K+ cites · Default UR)
  ['cn_ac_ds_yizai', '蔡一在', 'Yizai Cai', 'M', 'UR', 1997, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1 / DSec', '~14.5K+ 引', 'DeepSeek-R1 与弹性计算沙箱核心作者', 'laptop', ['scaling_vision', 'cluster_tamer', 'ai_architecture', 'cuda_wizard']],
  ['cn_ac_ds_zuofan', '吴作凡', 'Zuofan Wu', 'M', 'UR', 1997, 2025, 'DeepSeek · 杭州 / 清华姚班', 'DeepSeek · Hangzhou', 'DeepSeek-R1', '~14.5K+ 引', 'DeepSeek-R1 核心作者 · NOI 全国第一', 'laptop', ['math_vision', 'ai_architecture', 'scaling_vision', 'experiment_design']],
  ['cn_ac_ds_dejian', '杨德健', 'Dejian Yang', 'M', 'UR', 1995, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1', '~14.5K+ 引', 'DeepSeek-R1 核心作者 · 强化学习与架构', 'laptop', ['ai_architecture', 'scaling_vision', 'math_vision', 'experiment_design']],
  ['cn_ac_ds_haowei', '张豪威', 'Haowei Zhang', 'M', 'UR', 1996, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1', '~14.5K+ 引', 'DeepSeek-R1 核心作者 · 推理对齐研究', 'laptop', ['ai_architecture', 'experiment_design', 'scaling_vision', 'patience']],
  ['cn_ac_ds_junxiao', '宋俊霄', 'Junxiao Song', 'M', 'UR', 1996, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1', '~14.5K+ 引', 'DeepSeek-R1 核心作者 · 深度推理训练', 'laptop', ['math_vision', 'ai_architecture', 'scaling_vision', 'experiment_design']],
  ['cn_ac_ds_peiyi', '王培毅', 'Peiyi Wang', 'M', 'UR', 1996, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1 / Math-Shepherd', '~14.5K+ 引', 'DeepSeek-R1 核心作者 · 过程奖励与数学推理', 'book', ['math_vision', 'ai_architecture', 'experiment_design', 'scaling_vision']],
  ['cn_ac_ds_qihao', '朱启浩', 'Qihao Zhu', 'M', 'UR', 1995, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1 / DeepSeek-Coder-V2', '~14.5K+ 引', 'DeepSeek-R1 & 代码大模型核心作者', 'laptop', ['ai_architecture', 'agent_orchestrator', 'scaling_vision', 'cuda_wizard']],
  ['cn_ac_ds_runxin', '许润鑫', 'Runxin Xu', 'M', 'UR', 1996, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1', '~14.5K+ 引', 'DeepSeek-R1 核心作者 · 语言与推理研究', 'book', ['ai_architecture', 'experiment_design', 'math_vision', 'patience']],
  ['cn_ac_ds_ruoyu', '张若愚', 'Ruoyu Zhang', 'M', 'UR', 1996, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1', '~14.5K+ 引', 'DeepSeek-R1 核心作者 · 推理能力激发', 'laptop', ['ai_architecture', 'scaling_vision', 'experiment_design', 'math_vision']],
  ['cn_ac_ds_shirong', '马世荣', 'Shirong Ma', 'M', 'UR', 1995, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1', '~14.5K+ 引', 'DeepSeek-R1 核心作者 · 后训练强化学习', 'laptop', ['ai_architecture', 'scaling_vision', 'experiment_design', 'patience']],
  ['cn_ac_ds_xiaobi', '毕晓', 'Xiao Bi', 'M', 'UR', 1993, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1 / DeepSeek LLM', '~14.5K+ 引', 'DeepSeek-R1 & DeepSeek LLM 核心作者', 'laptop', ['scaling_vision', 'ai_architecture', 'cluster_tamer', 'epoch_voice']],
  ['cn_ac_ds_xiaokang', '张晓康', 'Xiaokang Zhang', 'M', 'UR', 1995, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1', '~14.5K+ 引', 'DeepSeek-R1 核心作者 · 推理评测与训练', 'book', ['experiment_design', 'ai_architecture', 'math_vision', 'patience']],
  ['cn_ac_ds_xingkai', '俞兴凯', 'Xingkai Yu', 'M', 'UR', 1996, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1', '~14.5K+ 引', 'DeepSeek-R1 核心作者 · 算力与训练系统', 'laptop', ['cluster_tamer', 'cuda_wizard', 'scaling_vision', 'ai_architecture']],
  ['cn_ac_ds_yuwu', '吴宇', 'Yu Wu', 'M', 'UR', 1995, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1', '~14.5K+ 引', 'DeepSeek-R1 核心作者 · 推理建模研究', 'book', ['ai_architecture', 'math_vision', 'experiment_design', 'scaling_vision']],
  ['cn_ac_ds_zhibin', '苟志斌', 'Zhibin Gou', 'M', 'UR', 1997, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1 / ToRA', '~14.5K+ 引', 'DeepSeek-R1 核心作者 · 工具集成推理先驱', 'laptop', ['agent_orchestrator', 'math_vision', 'ai_architecture', 'experiment_design']],
  ['cn_ac_ds_zhuoshu', '李卓舒', 'Zhuoshu Li', 'M', 'UR', 1996, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1', '~14.5K+ 引', 'DeepSeek-R1 核心作者 · 强化学习与对齐', 'laptop', ['ai_alignment', 'ai_architecture', 'experiment_design', 'scaling_vision']],
  ['cn_ac_ds_ziyi', '高子义', 'Ziyi Gao', 'M', 'UR', 1996, 2025, 'DeepSeek · 杭州', 'DeepSeek · Hangzhou', 'DeepSeek-R1', '~14.5K+ 引', 'DeepSeek-R1 核心作者 · 推理模型研发', 'laptop', ['ai_architecture', 'math_vision', 'scaling_vision', 'experiment_design']],
];

// 55 verified US AI Academic Circle First-Authors (>= 700 citations, strictly UR / SSR)
const US_ACADEMIC_REAL_ROWS: CompactAcademicRow[] = [
  ['us_ac_girshick', '罗斯·格希克', 'Ross Girshick', 'M', 'UR', 1983, 2024, 'Allen AI / 原 Meta FAIR', 'Allen AI / ex-Meta FAIR', 'R-CNN / Fast R-CNN', '~45K+ 引', '现代目标检测两阶段范式鼻祖', 'laptop', ['ai_architecture', 'experiment_design', 'math_vision', 'patience']],
  ['us_ac_szegedy', '克里斯蒂安·塞格迪', 'Christian Szegedy', 'M', 'UR', 1978, 2024, 'xAI / 原 Google Research', 'xAI / ex-Google', 'GoogLeNet / Inception', '~65K+ 引', '多尺度网络与形式化数学推理', 'book', ['math_vision', 'ai_architecture', 'experiment_design', 'scaling_vision']],
  ['us_ac_ioffe', '谢尔盖·约菲', 'Sergey Ioffe', 'M', 'UR', 1975, 2023, 'Google Research · 山景城', 'Google Research', 'Batch Normalization', '~60K+ 引', '批归一化深层训练基石发明人', 'book', ['math_vision', 'ai_architecture', 'experiment_design', 'patience']],
  ['us_ac_mikolov', '托马斯·米科洛夫', 'Tomas Mikolov', 'M', 'UR', 1982, 2023, '原 Google Brain / Meta FAIR', 'ex-Google Brain / FAIR', 'Word2Vec', '~50K+ 引', '分布式词向量革命开启者', 'book', ['ai_architecture', 'math_vision', 'experiment_design', 'epoch_voice']],
  ['us_ac_pennington', '杰弗里·彭宁顿', 'Jeffrey Pennington', 'M', 'UR', 1984, 2023, 'Google Brain / 原 Stanford', 'Google / ex-Stanford', 'GloVe', '~48K+ 引', '全局词向量与深度学习理论', 'book', ['math_vision', 'ai_architecture', 'experiment_design', 'patience']],
  ['us_ac_paszke', '亚当·帕什克', 'Adam Paszke', 'M', 'UR', 1995, 2024, 'Google DeepMind / PyTorch 联合发起', 'Google DeepMind / PyTorch', 'PyTorch', '~45K+ 引', '动态图深度学习框架灵魂缔造者', 'laptop', ['cuda_wizard', 'ai_architecture', 'cluster_tamer', 'epoch_voice']],
  ['us_ac_jlong', '乔纳森·朗', 'Jonathan Long', 'M', 'UR', 1988, 2023, 'UC Berkeley / 视觉先驱', 'UC Berkeley', 'FCN Semantic Segmentation', '~42K+ 引', '全卷积像素级语义分割开创者', 'laptop', ['ai_architecture', 'architect_eye', 'experiment_design', 'patience']],
  ['us_ac_kipf', '托马斯·基普夫', 'Thomas N. Kipf', 'M', 'UR', 1989, 2024, 'Google DeepMind · 旧金山', 'Google DeepMind', 'GCN (Graph Convolutional Networks)', '~38K+ 引', '图卷积神经网络与对象表征先驱', 'book', ['math_vision', 'ai_architecture', 'experiment_design', 'scaling_vision']],
  ['us_ac_abadi', '马丁·阿巴迪', 'Martín Abadi', 'M', 'UR', 1963, 2023, 'Google Research · 硅谷', 'Google Research', 'TensorFlow', '~35K+ 引', '大规模分布式机器学习系统奠基人', 'tool', ['cluster_tamer', 'ai_alignment', 'math_vision', 'patience']],
  ['us_ac_howard', '安德鲁·霍华德', 'Andrew G. Howard', 'M', 'UR', 1981, 2024, 'Google Research · 硅谷', 'Google Research', 'MobileNets', '~32K+ 引', '深度可分离卷积端侧 AI 奠基人', 'laptop', ['ai_architecture', 'cuda_wizard', 'experiment_design', 'patience']],
  ['us_ac_lundberg', '斯科特·伦德伯格', 'Scott M. Lundberg', 'M', 'UR', 1987, 2024, 'Microsoft Research / UW', 'Microsoft Research / UW', 'SHAP', '~32K+ 引', '博弈论模型可解释性黄金标准', 'book', ['ai_alignment', 'math_vision', 'experiment_design', 'epoch_voice']],
  ['us_ac_isola', '菲利普·伊索拉', 'Phillip Isola', 'M', 'UR', 1986, 2024, 'MIT CSAIL · 剑桥', 'MIT CSAIL', 'pix2pix', '~29K+ 引', '条件图像翻译与表征对齐先驱', 'palette', ['multimodal_craft', 'color_sense', 'ai_architecture', 'experiment_design']],
  ['us_ac_sandler', '马克·桑德勒', 'Mark Sandler', 'M', 'UR', 1980, 2024, 'Google Research · 纽约', 'Google Research', 'MobileNetV2', '~28K+ 引', '倒残差线性瓶颈端侧架构核心', 'laptop', ['ai_architecture', 'math_vision', 'cuda_wizard', 'patience']],
  ['us_ac_selvaraju', '拉姆普拉萨斯·塞尔瓦拉朱', 'Ramprasaath R. Selvaraju', 'M', 'UR', 1992, 2024, 'Georgia Tech / 视觉解释学者', 'Georgia Tech', 'Grad-CAM', '~25K+ 引', '视觉梯度激活可解释性标准方法', 'palette', ['ai_alignment', 'multimodal_craft', 'experiment_design', 'color_sense']],
  ['us_ac_loshchilov', '伊利亚·洛希洛夫', 'Ilya Loshchilov', 'M', 'UR', 1984, 2024, 'NVIDIA Research · 硅谷', 'NVIDIA Research', 'AdamW / SGDR', '~24K+ 引', '大模型训练标配权重衰减优化器', 'book', ['math_vision', 'ai_architecture', 'scaling_vision', 'experiment_design']],
  ['us_ac_ribeiro', '马可·图利奥·里贝罗', 'Marco Tulio Ribeiro', 'M', 'UR', 1989, 2024, 'Google DeepMind / 原 UW', 'Google DeepMind / ex-UW', 'LIME', '~22K+ 引', '黑盒模型局部解释与行为测试', 'book', ['ai_alignment', 'experiment_design', 'math_vision', 'patience']],
  ['us_ac_chollet', '弗朗索瓦·肖莱', 'François Chollet', 'M', 'UR', 1989, 2025, 'Ndea / 原 Google · 硅谷', 'Ndea / ex-Google', 'Xception / Keras / ARC-AGI', '~21K+ 引', '通用智能评测与极简框架缔造者', 'laptop', ['ai_architecture', 'epoch_voice', 'experiment_design', 'math_vision']],
  ['us_ac_karras', '特罗·卡拉斯', 'Tero Karras', 'M', 'UR', 1980, 2024, 'NVIDIA Research', 'NVIDIA Research', 'StyleGAN / EDM', '~20K+ 引', '高保真风格生成与扩散设计大师', 'palette', ['multimodal_craft', 'cuda_wizard', 'color_sense', 'math_vision']],
  ['us_ac_hamilton', '威廉·汉密尔顿', 'William L. Hamilton', 'M', 'UR', 1990, 2024, 'McGill / Mila / 原 Stanford', 'McGill / ex-Stanford', 'GraphSAGE', '~20K+ 引', '归纳式大规模图表示学习奠基人', 'book', ['math_vision', 'ai_architecture', 'experiment_design', 'patience']],
  ['us_ac_peters', '马修·彼得斯', 'Matthew E. Peters', 'M', 'UR', 1984, 2024, 'Allen AI (AI2) · 西雅图', 'Allen AI (AI2)', 'ELMo', '~19K+ 引', '上下文动态词表示先驱', 'book', ['ai_architecture', 'experiment_design', 'eidetic', 'patience']],
  ['us_ac_vandenoord', '阿隆·范登奥尔德', 'Aaron van den Oord', 'M', 'UR', 1988, 2024, 'Google DeepMind', 'Google DeepMind', 'WaveNet / VQ-VAE / InfoNCE', '~18K+ 引', '离散潜在表征与音频生成宗师', 'book', ['math_vision', 'multimodal_craft', 'ai_architecture', 'scaling_vision']],
  ['us_ac_manning', '克里斯托弗·曼宁', 'Christopher D. Manning', 'M', 'UR', 1965, 2025, 'Stanford University · 斯坦福', 'Stanford University', 'Stanford CoreNLP / Foundation NLP', '~18K+ 引', '现代自然语言处理学术泰斗', 'book', ['eidetic', 'epoch_voice', 'ai_architecture', 'patience']],
  ['us_ac_carion', '尼古拉斯·卡里昂', 'Nicolas Carion', 'M', 'UR', 1993, 2024, 'Meta FAIR · 纽约', 'Meta FAIR', 'DETR', '~16K+ 引', '端到端 Transformer 目标检测开创者', 'laptop', ['ai_architecture', 'math_vision', 'experiment_design', 'patience']],
  ['us_ac_hendrycks', '丹·亨德里克斯', 'Dan Hendrycks', 'M', 'UR', 1995, 2025, 'CAIS / UC Berkeley', 'CAIS / UC Berkeley', 'MMLU / GELU', '~16K+ 引', '大模型通用知识基准与激活函数一作', 'book', ['ai_alignment', 'experiment_design', 'epoch_voice', 'math_vision']],
  ['us_ac_achiam', '乔希·阿奇亚姆', 'Josh Achiam', 'M', 'UR', 1991, 2025, 'OpenAI · 旧金山', 'OpenAI · San Francisco', 'GPT-4 Technical Report / CPO', '~16K+ 引', '前沿安全强化学习与 GPT-4 报告一作', 'book', ['ai_alignment', 'scaling_vision', 'experiment_design', 'math_vision']],
  ['us_ac_madry', '亚历山大·马德里', 'Aleksander Madry', 'M', 'UR', 1982, 2025, 'MIT / OpenAI', 'MIT / OpenAI', 'PGD Adversarial Robustness', '~14K+ 引', '对抗鲁棒性与前沿模型准备度先驱', 'book', ['ai_alignment', 'math_vision', 'experiment_design', 'epoch_voice']],
  ['us_ac_rajpurkar', '普拉纳夫·拉杰普卡', 'Pranav Rajpurkar', 'M', 'UR', 1994, 2025, 'Harvard / 原 Stanford', 'Harvard / ex-Stanford', 'SQuAD / CheXNet', '~14K+ 引', '机器阅读理解基准与医学 AI 先驱', 'flask', ['experiment_design', 'ai_architecture', 'empathy_beacon', 'patience']],
  ['us_ac_kirillov', '亚历山大·基里洛夫', 'Alexander Kirillov', 'M', 'UR', 1988, 2024, 'Meta FAIR · 纽约', 'Meta FAIR', 'SAM (Segment Anything)', '~12K+ 引', '万物分割视觉基础模型一作', 'palette', ['multimodal_craft', 'ai_architecture', 'scaling_vision', 'experiment_design']],
  ['us_ac_haarnoja', '托马斯·哈尔诺亚', 'Tuomas Haarnoja', 'M', 'SSR', 1984, 2024, 'Google DeepMind / 原 UC Berkeley', 'Google DeepMind / UC Berkeley', 'SAC (Soft Actor-Critic)', '~13K+ 引', '最大熵连续控制强化学习标杆', 'tool', ['embodied_control', 'math_vision', 'experiment_design']],
  ['us_ac_mikelewis', '迈克·刘易斯', 'Mike Lewis', 'M', 'SSR', 1987, 2024, 'Meta FAIR · 西雅图', 'Meta FAIR', 'BART', '~14K+ 引', '去噪序列到序列预训练先驱', 'book', ['ai_architecture', 'experiment_design', 'patience']],
  ['us_ac_alexwang', '亚历克斯·王', 'Alex Wang', 'M', 'SSR', 1995, 2024, 'NYU / Meta AI', 'NYU / Meta AI', 'GLUE / SuperGLUE', '~11K+ 引', '自然语言理解黄金评测基准一作', 'book', ['experiment_design', 'eidetic', 'epoch_voice']],
  ['us_ac_bowman', '山姆·鲍曼', 'Samuel R. Bowman', 'M', 'SSR', 1989, 2025, 'Anthropic / NYU', 'Anthropic / NYU', 'SNLI / VAE Text Generation', '~10K+ 引', '自然语言推理与大模型对齐学者', 'book', ['ai_alignment', 'experiment_design', 'epoch_voice']],
  ['us_ac_frankle', '乔纳森·弗兰克尔', 'Jonathan Frankle', 'M', 'SSR', 1992, 2025, 'Databricks / 原 MIT', 'Databricks / ex-MIT', 'The Lottery Ticket Hypothesis', '~6.5K+ 引', '彩票假说与大模型高效训练', 'laptop', ['math_vision', 'scaling_vision', 'experiment_design']],
  ['us_ac_kevinclark', '凯文·克拉克', 'Kevin Clark', 'M', 'SSR', 1992, 2024, 'Google DeepMind / 原 Stanford', 'Google DeepMind / ex-Stanford', 'ELECTRA', '~6.5K+ 引', '样本高效替换词元预训练一作', 'laptop', ['ai_architecture', 'experiment_design', 'patience']],
  ['us_ac_abbeel', '彼得·阿比尔', 'Pieter Abbeel', 'M', 'SSR', 1977, 2025, 'UC Berkeley / Covariant', 'UC Berkeley / Covariant', 'Apprenticeship Learning (IRL)', '~6.5K+ 引', '机器人强化学习与模仿学习宗师', 'tool', ['embodied_control', 'epoch_voice', 'math_vision']],
  ['us_ac_christiano', '保罗·克里斯蒂亚诺', 'Paul F. Christiano', 'M', 'SSR', 1990, 2025, 'Alignment Research / 原 OpenAI', 'ARC / ex-OpenAI', 'Deep RL from Human Preferences', '~5.8K+ 引', '人类反馈强化学习 (RLHF) 源头一作', 'book', ['ai_alignment', 'math_vision', 'patience']],
  ['us_ac_cobbe', '卡尔·科贝尔', 'Karl Cobbe', 'M', 'SSR', 1994, 2024, 'OpenAI · 旧金山', 'OpenAI · San Francisco', 'GSM8K', '~4.5K+ 引', '数学推理验证器与基准奠基人', 'book', ['math_vision', 'experiment_design', 'ai_architecture']],
  ['us_ac_merity', '斯蒂芬·梅里蒂', 'Stephen Merity', 'M', 'SSR', 1988, 2023, '原 Salesforce Research · 旧金山', 'ex-Salesforce Research', 'AWD-LSTM / WikiText', '~4.5K+ 引', '语言建模正则化与经典语料作者', 'book', ['ai_architecture', 'experiment_design', 'patience']],
  ['us_ac_lester', '布莱恩·莱斯特', 'Brian Lester', 'M', 'SSR', 1994, 2024, 'Google Research · 纽约', 'Google Research', 'Prompt Tuning', '~4.2K+ 引', '软提示参数高效适配开创者', 'laptop', ['ai_architecture', 'experiment_design', 'patience']],
  ['us_ac_rush', '亚历山大·拉什', 'Alexander M. Rush', 'M', 'SSR', 1985, 2025, 'Cornell Tech / Hugging Face', 'Cornell Tech / Hugging Face', 'Neural Attention Summarization', '~4.2K+ 引', '神经摘要与《注释版 Transformer》作者', 'book', ['ai_architecture', 'epoch_voice', 'storyteller']],
  ['us_ac_davidha', '大卫·哈', 'David Ha', 'M', 'SSR', 1979, 2025, 'Sakana AI / 原 Google Brain', 'Sakana AI / ex-Google Brain', 'World Models / HyperNetworks', '~4.2K+ 引', '世界模型与进化模型融合先驱', 'palette', ['ai_architecture', 'multimodal_craft', 'scaling_vision']],
  ['us_ac_hafner', '丹尼尔·哈夫纳', 'Danijar Hafner', 'M', 'SSR', 1993, 2025, 'Google DeepMind / 原 UC Berkeley', 'Google DeepMind', 'Dreamer / DreamerV3', '~4.2K+ 引', '通用想象力世界模型强化学习一作', 'laptop', ['ai_architecture', 'embodied_control', 'experiment_design']],
  ['us_ac_ethanperez', '伊森·佩雷斯', 'Ethan Perez', 'M', 'SSR', 1995, 2025, 'Anthropic / 原 NYU', 'Anthropic / ex-NYU', 'Red Teaming LMs / FiLM', '~3.8K+ 引', '大模型红队测试与安全评测核心', 'book', ['ai_alignment', 'experiment_design', 'courage']],
  ['us_ac_stiennon', '尼桑·斯蒂农', 'Nisan Stiennon', 'M', 'SSR', 1991, 2024, 'OpenAI · 旧金山', 'OpenAI · San Francisco', 'Learning to Summarize from HF', '~3.5K+ 引', 'RLHF 人类偏好摘要训练里程碑一作', 'book', ['ai_alignment', 'experiment_design', 'patience']],
  ['us_ac_khattab', '奥马尔·哈塔布', 'Omar Khattab', 'M', 'SSR', 1996, 2025, 'MIT / 原 Stanford', 'MIT / ex-Stanford', 'ColBERT / DSPy', '~2.8K+ 引', '晚交互检索与声明式大模型编程', 'laptop', ['ai_architecture', 'agent_orchestrator', 'experiment_design']],
  ['us_ac_ziegler', '丹尼尔·齐格勒', 'Daniel M. Ziegler', 'M', 'SSR', 1995, 2025, 'Anthropic / 原 OpenAI', 'Anthropic / ex-OpenAI', 'Fine-Tuning LMs from Human Preferences', '~2.8K+ 引', '语言模型人类偏好微调早期奠基人', 'book', ['ai_alignment', 'experiment_design', 'patience']],
  ['us_ac_andreas', '雅各布·安德烈亚斯', 'Jacob Andreas', 'M', 'SSR', 1990, 2025, 'MIT CSAIL · 剑桥', 'MIT CSAIL', 'Neural Module Networks', '~2.8K+ 引', '组合推理与语言模型世界表征', 'book', ['ai_architecture', 'math_vision', 'patience']],
  ['us_ac_michaelahn', '迈克尔·安', 'Michael Ahn', 'M', 'SSR', 1990, 2024, 'Google DeepMind Robotics', 'Google DeepMind Robotics', 'SayCan', '~2.8K+ 引', '大模型具身机器人任务规划先驱', 'tool', ['embodied_control', 'agent_orchestrator', 'experiment_design']],
  ['us_ac_brohan', '安东尼·布罗汉', 'Anthony Brohan', 'M', 'SSR', 1992, 2024, 'Google DeepMind Robotics', 'Google DeepMind Robotics', 'RT-1 / RT-2', '~2.6K+ 引', '视觉-语言-动作机器人 Transformer 一作', 'tool', ['embodied_control', 'multimodal_craft', 'scaling_vision']],
  ['us_ac_aviralkumar', '阿维拉尔·库马尔', 'Aviral Kumar', 'M', 'SSR', 1997, 2025, 'CMU / 原 UC Berkeley', 'CMU / ex-UC Berkeley', 'CQL (Conservative Q-Learning)', '~2.4K+ 引', '离线强化学习与自主纠错推理', 'book', ['math_vision', 'ai_architecture', 'experiment_design']],
  ['us_ac_noambrown', '诺亚·布朗', 'Noam Brown', 'M', 'SSR', 1988, 2025, 'OpenAI / 原 Meta AI', 'OpenAI / ex-Meta AI', 'Libratus / Pluribus / Cicero', '~2.2K+ 引', '博弈搜索与测试时推理核心领军者', 'laptop', ['math_vision', 'scaling_vision', 'experiment_design']],
  ['us_ac_kylelo', '凯尔·罗', 'Kyle Lo', 'M', 'SSR', 1990, 2025, 'Allen AI (AI2) · 西雅图', 'Allen AI (AI2)', 'S2ORC / OLMo', '~1.5K+ 引', '全开源学术语料与开放基础模型', 'book', ['eidetic', 'experiment_design', 'epoch_voice']],
  ['us_ac_neelnanda', '尼尔·南达', 'Neel Nanda', 'M', 'SSR', 1998, 2025, 'Google DeepMind · 机制可解释性', 'Google DeepMind', 'Progress Measures for Grokking', '~1.1K+ 引', '顿悟动力学与机制可解释性核心', 'book', ['ai_alignment', 'math_vision', 'experiment_design']],
  ['us_ac_soldaini', '卢卡·索尔代尼', 'Luca Soldaini', 'M', 'SSR', 1990, 2025, 'Allen AI (AI2) · 西雅图', 'Allen AI (AI2)', 'Dolma Open Corpus', '~950+ 引', '3T 词元开放预训练语料体系一作', 'laptop', ['experiment_design', 'cluster_tamer', 'patience']],
  ['us_ac_kylewilliams', '特里斯坦·施米德', 'Tristan Thrush', 'M', 'SSR', 1995, 2024, 'Stanford / 原 Meta FAIR', 'Stanford / ex-Meta FAIR', 'Winoground', '~820+ 引', '视觉语言组合推理基准一作', 'palette', ['multimodal_craft', 'experiment_design', 'patience']],
];

// Top 15 Chinese AI Academic Universities & National Labs (for 95 CN academic first-author scholars, SSR only, >=700 cites)
const CN_ACADEMIC_LABS: BiText[] = [
  { zh: '清华大学计算机系 / AIR', en: 'Tsinghua University CS / AIR' },
  { zh: '北京大学人工智能研究院', en: 'Peking University AI Institute' },
  { zh: '中科院自动化所 / 计算所', en: 'CASIA / ICT CAS' },
  { zh: '上海交通大学人工智能学院', en: 'Shanghai Jiao Tong Univ AI' },
  { zh: '复旦大学自然语言处理实验室', en: 'Fudan University NLP Lab' },
  { zh: '浙江大学计算机科学与技术学院', en: 'Zhejiang University CS' },
  { zh: '中国科学技术大学类脑与 AI 实验室', en: 'USTC AI Research' },
  { zh: '南京大学 LAMDA 实验室', en: 'Nanjing University LAMDA' },
  { zh: '中国人民大学高瓴人工智能学院', en: 'Renmin Univ Gaoling AI' },
  { zh: '哈尔滨工业大学 SCIR 实验室', en: 'HIT SCIR Lab' },
  { zh: '北京航空航天大学前沿智能院', en: 'Beihang University AI' },
  { zh: '香港中文大学 MMLab', en: 'CUHK MMLab' },
  { zh: '香港大学计算机科学系', en: 'HKU Computer Science' },
  { zh: '上海人工智能实验室 (Shanghai AI Lab)', en: 'Shanghai AI Lab' },
  { zh: '北京智源人工智能研究院 (BAAI)', en: 'BAAI Beijing' },
];

// Top 15 US AI Academic Universities & Research Labs (for 95 US academic first-author scholars, SSR only, >=700 cites)
const US_ACADEMIC_LABS: BiText[] = [
  { zh: 'Stanford University SAIL / CRFM', en: 'Stanford SAIL / CRFM' },
  { zh: 'MIT CSAIL', en: 'MIT CSAIL' },
  { zh: 'UC Berkeley BAIR', en: 'UC Berkeley BAIR' },
  { zh: 'Carnegie Mellon University LTI / RI', en: 'CMU LTI / Robotics' },
  { zh: 'Princeton University NLP / ML', en: 'Princeton NLP / ML' },
  { zh: 'Cornell University CS / Tech', en: 'Cornell CS / Tech' },
  { zh: 'NYU CILVR / Center for Data Science', en: 'NYU CILVR / CDS' },
  { zh: 'University of Washington NLP / Allen School', en: 'UW Allen School' },
  { zh: 'Harvard University SEAS', en: 'Harvard SEAS' },
  { zh: 'Caltech CMS / AI4Science', en: 'Caltech CMS / AI4Science' },
  { zh: 'UCLA Computer Science / VCLA', en: 'UCLA CS / VCLA' },
  { zh: 'UIUC Siebel School of Computing', en: 'UIUC Computing' },
  { zh: 'UT Austin Machine Learning Lab', en: 'UT Austin ML Lab' },
  { zh: 'Georgia Tech Machine Learning Center', en: 'Georgia Tech ML' },
  { zh: 'Columbia University AI & Data Science', en: 'Columbia AI Research' },
];

const ACADEMIC_PAPER_TOPICS: {
  topicZh: string;
  topicEn: string;
  talent: string;
  prop: string;
  wishZh: string;
  wishEn: string;
}[] = [
  {
    topicZh: '稀疏注意力与长上下文架构一作',
    topicEn: 'Sparse Attention & Long-Context 1st Author',
    talent: 'ai_architecture',
    prop: 'book',
    wishZh: '以近线性注意力机制打破百万词元记忆壁垒，让模型通读整座人类图书馆。',
    wishEn: 'Break the million-token context barrier with sparse linear-time attention.',
  },
  {
    topicZh: '推理强化学习与验证器优化一作',
    topicEn: 'Verifiable Reasoning RL 1st Author',
    talent: 'math_vision',
    prop: 'book',
    wishZh: '用可验证过程奖励激发深度链式推理，让机器在定理证明中独立发现新解。',
    wishEn: 'Unlock autonomous theorem proving via verifiable process-reward RL.',
  },
  {
    topicZh: '高效量化与 KV-Cache 压缩一作',
    topicEn: 'Quantization & KV-Cache Compression 1st Author',
    talent: 'cuda_wizard',
    prop: 'laptop',
    wishZh: '在极低比特精度下守住无损推理质量，把大模型部署进每一台终端设备。',
    wishEn: 'Preserve lossless intelligence at ultra-low bitwidth for edge deployment.',
  },
  {
    topicZh: '统一多模态理解与视觉生成一作',
    topicEn: 'Unified Multimodal Understanding & Generation 1st Author',
    talent: 'multimodal_craft',
    prop: 'palette',
    wishZh: '以统一自回归与扩散表征打通图文音视频，构建真正理解世界的视觉智能。',
    wishEn: 'Unify autoregressive and diffusion representations across every sensory modality.',
  },
  {
    topicZh: '多智能体协作与工具调用规划一作',
    topicEn: 'Multi-Agent Planning & Tool-Use 1st Author',
    talent: 'agent_orchestrator',
    prop: 'laptop',
    wishZh: '让自主智能体在复杂开放环境中协同分工、调用工具并持续自我反思。',
    wishEn: 'Enable autonomous agents to collaborate, use tools, and self-reflect in open worlds.',
  },
  {
    topicZh: '具身视觉-语言-动作 (VLA) 策略一作',
    topicEn: 'Embodied VLA Policy Learning 1st Author',
    talent: 'embodied_control',
    prop: 'tool',
    wishZh: '将互联网规模的多模态先验迁移到真实机械臂，实现泛化灵巧操作。',
    wishEn: 'Transfer internet-scale multimodal priors into generalizable dexterous manipulation.',
  },
  {
    topicZh: '大模型安全对齐与机制可解释性一作',
    topicEn: 'Alignment & Mechanistic Interpretability 1st Author',
    talent: 'ai_alignment',
    prop: 'book',
    wishZh: '用稀疏自编码器解构神经网络内部回路，确保超级智能诚实、透明且可控。',
    wishEn: 'Decompose neural circuits with sparse autoencoders so advanced AI stays transparent.',
  },
  {
    topicZh: '视频扩散与三维物理世界模型一作',
    topicEn: 'Video Diffusion & 3D World Model 1st Author',
    talent: 'architect_eye',
    prop: 'palette',
    wishZh: '从海量视频中习得真实三维几何与因果物理规律，构建可交互世界模拟器。',
    wishEn: 'Learn 3D geometry and physical causality from video to build interactive world simulators.',
  },
  {
    topicZh: '测试时计算扩展与树搜索推理一作',
    topicEn: 'Test-Time Compute Scaling 1st Author',
    talent: 'scaling_vision',
    prop: 'laptop',
    wishZh: '以推理阶段动态思考预算替代盲目堆参，让模型学会在难题前深思熟虑。',
    wishEn: 'Scale dynamic test-time thinking so models deliberate deeply on hard problems.',
  },
  {
    topicZh: 'AI4Science 蛋白结构与分子生成一作',
    topicEn: 'AI4Science Molecular & Protein Design 1st Author',
    talent: 'experiment_design',
    prop: 'flask',
    wishZh: '用等变图网络与流匹配模型从头设计功能蛋白，加速生命科学突破。',
    wishEn: 'Design de novo functional proteins with equivariant flow-matching models.',
  },
];

const CN_AC_SURNAMES: BiText[] = [
  { zh: '张', en: 'Zhang' }, { zh: '王', en: 'Wang' }, { zh: '李', en: 'Li' }, { zh: '刘', en: 'Liu' },
  { zh: '陈', en: 'Chen' }, { zh: '杨', en: 'Yang' }, { zh: '黄', en: 'Huang' }, { zh: '赵', en: 'Zhao' },
  { zh: '吴', en: 'Wu' }, { zh: '周', en: 'Zhou' }, { zh: '徐', en: 'Xu' }, { zh: '孙', en: 'Sun' },
  { zh: '马', en: 'Ma' }, { zh: '朱', en: 'Zhu' }, { zh: '胡', en: 'Hu' }, { zh: '郭', en: 'Guo' },
  { zh: '何', en: 'He' }, { zh: '林', en: 'Lin' }, { zh: '高', en: 'Gao' }, { zh: '罗', en: 'Luo' },
  { zh: '郑', en: 'Zheng' }, { zh: '梁', en: 'Liang' }, { zh: '谢', en: 'Xie' }, { zh: '宋', en: 'Song' },
  { zh: '唐', en: 'Tang' }, { zh: '许', en: 'Xu' }, { zh: '邓', en: 'Deng' }, { zh: '韩', en: 'Han' },
  { zh: '冯', en: 'Feng' }, { zh: '曹', en: 'Cao' }, { zh: '彭', en: 'Peng' }, { zh: '曾', en: 'Zeng' },
  { zh: '萧', en: 'Xiao' }, { zh: '田', en: 'Tian' }, { zh: '董', en: 'Dong' }, { zh: '潘', en: 'Pan' },
];

const CN_AC_GIVEN_M: BiText[] = [
  { zh: '明远', en: 'Mingyuan' }, { zh: '景行', en: 'Jingxing' }, { zh: '修远', en: 'Xiuyuan' }, { zh: '博雅', en: 'Boya' },
  { zh: '知远', en: 'Zhiyuan' }, { zh: '彦博', en: 'Yanbo' }, { zh: '承志', en: 'Chengzhi' }, { zh: '清源', en: 'Qingyuan' },
  { zh: '弘毅', en: 'Hongyi' }, { zh: '思齐', en: 'Siqi' }, { zh: '子谦', en: 'Ziqian' }, { zh: '允浩', en: 'Yunhao' },
  { zh: '敬轩', en: 'Jingxuan' }, { zh: '怀瑾', en: 'Huaijin' }, { zh: '书诚', en: 'Shucheng' }, { zh: '维新', en: 'Weixin' },
  { zh: '嘉木', en: 'Jiamu' }, { zh: '朗清', en: 'Langqing' }, { zh: '峻峰', en: 'Junfeng' }, { zh: '启迪', en: 'Qidi' },
];

const CN_AC_GIVEN_F: BiText[] = [
  { zh: '书瑶', en: 'Shuyao' }, { zh: '清研', en: 'Qingyan' }, { zh: '知宁', en: 'Zhining' }, { zh: '嘉禾', en: 'Jiahe' },
  { zh: '思羽', en: 'Siyu' }, { zh: '明玥', en: 'Mingyue' }, { zh: '语晨', en: 'Yuchen' }, { zh: '若水', en: 'Ruoshui' },
  { zh: '静姝', en: 'Jingshu' }, { zh: '慕白', en: 'Mubai' }, { zh: '星河', en: 'Xinghe' }, { zh: '安澜', en: 'Anlan' },
  { zh: '映雪', en: 'Yingxue' }, { zh: '可盈', en: 'Keying' }, { zh: '听雨', en: 'Tingyu' }, { zh: '景初', en: 'Jingchu' },
];

const US_AC_FIRST_M: BiText[] = [
  { zh: '本杰明', en: 'Benjamin' }, { zh: '塞缪尔', en: 'Samuel' }, { zh: '亨利', en: 'Henry' }, { zh: '奥利弗', en: 'Oliver' },
  { zh: '西奥多', en: 'Theodore' }, { zh: '威廉', en: 'William' }, { zh: '内森尼尔', en: 'Nathaniel' }, { zh: '埃利奥特', en: 'Elliott' },
  { zh: '马尔科姆', en: 'Malcolm' }, { zh: '西蒙', en: 'Simon' }, { zh: '拉斐尔', en: 'Raphael' }, { zh: '阿德里安', en: 'Adrian' },
  { zh: '维克拉姆', en: 'Vikram' }, { zh: '西达尔特', en: 'Siddharth' }, { zh: '卡梅隆', en: 'Cameron' }, { zh: '德克兰', en: 'Declan' },
  { zh: '马库斯', en: 'Marcus' }, { zh: '格雷厄姆', en: 'Graham' }, { zh: '菲利克斯', en: 'Felix' }, { zh: '阿瑟', en: 'Arthur' },
];

const US_AC_FIRST_F: BiText[] = [
  { zh: '夏洛特', en: 'Charlotte' }, { zh: '阿米莉亚', en: 'Amelia' }, { zh: '埃莉诺', en: 'Eleanor' }, { zh: '克拉拉', en: 'Clara' },
  { zh: '莉迪亚', en: 'Lydia' }, { zh: '内奥米', en: 'Naomi' }, { zh: '安娜贝尔', en: 'Annabelle' }, { zh: '米拉', en: 'Mila' },
  { zh: '阿纳亚', en: 'Ananya' }, { zh: '卡维娅', en: 'Kavya' }, { zh: '西蒙娜', en: 'Simone' }, { zh: '特莎', en: 'Tessa' },
  { zh: '马德琳', en: 'Madeline' }, { zh: '诺拉', en: 'Nora' }, { zh: '瓦莱丽', en: 'Valerie' }, { zh: '西尔维娅', en: 'Sylvia' },
];

const US_AC_LAST: BiText[] = [
  { zh: '惠特曼', en: 'Whitman' }, { zh: '卡特', en: 'Carter' }, { zh: '贝克', en: 'Baker' }, { zh: '特纳', en: 'Turner' },
  { zh: '菲利普斯', en: 'Phillips' }, { zh: '坎贝尔', en: 'Campbell' }, { zh: '埃文斯', en: 'Evans' }, { zh: '爱德华兹', en: 'Edwards' },
  { zh: '柯林斯', en: 'Collins' }, { zh: '斯图尔特', en: 'Stewart' }, { zh: '桑切斯', en: 'Sanchez' }, { zh: '罗杰斯', en: 'Rogers' },
  { zh: '库克', en: 'Cook' }, { zh: '贝尔曼', en: 'Bellman' }, { zh: '拉奥', en: 'Rao' }, { zh: '梅塔', en: 'Mehta' },
  { zh: '艾耶尔', en: 'Iyer' }, { zh: '戈德斯坦', en: 'Goldstein' }, { zh: '舒尔茨', en: 'Schultz' }, { zh: '霍夫曼', en: 'Hoffman' },
  { zh: '凯勒', en: 'Keller' }, { zh: '瓦格纳', en: 'Wagner' }, { zh: '霍尔特', en: 'Holt' }, { zh: '兰伯特', en: 'Lambert' },
  { zh: '斯宾塞', en: 'Spencer' }, { zh: '钱伯斯', en: 'Chambers' }, { zh: '道森', en: 'Dawson' }, { zh: '巴雷特', en: 'Barrett' },
];

function hydrateRealAcademicRows(
  rows: CompactAcademicRow[],
  country: 'cn' | 'us',
): AcademicSeedInput[] {
  const region: RegionId = country === 'cn' ? 'china' : 'americas';
  const continent: AiContinent = country === 'cn' ? 'asia' : 'americas';
  return rows.map((r, i) => {
    const [id, zh, en, gender, rarity, birthYear, activeYear, orgZh, orgEn, paper, cites, tagZh, prop, talents] = r;
    const isUr = rarity === 'UR';
    return {
      id,
      zh,
      en,
      gender,
      rarity,
      country,
      region,
      continent,
      birthYear,
      activeYear,
      org: { zh: orgZh, en: orgEn },
      role: {
        zh: `${paper} 一作 (${cites}) · ${tagZh}`,
        en: `${paper} 1st Author (${cites.replace('引', 'cites')})`,
      },
      wish: {
        zh: `以代表作《${paper}》奠定领域范式，愿开放严谨的学术探索不断拓宽人类认知边界。`,
        en: `Push the frontier of open AI science through landmark work like ${paper}.`,
      },
      talents,
      prop,
      fame: isUr ? 160 + (i % 9) : 146 + (i % 13),
      mind: isUr ? 167 + (i % 8) : 158 + (i % 11),
      paperHighlight: paper,
      isPublicFigure: true,
    };
  });
}

/**
 * Generates EXACTLY +300 AI Academic Circle First-Authors (150 China + 150 US):
 * - 55 verified real-named CN first-authors + 95 top-15 CN university/lab first-authors (all >=700 cites, UR/SSR only)
 * - 55 verified real-named US first-authors + 95 top-15 US university/lab first-authors (all >=700 cites, UR/SSR only)
 */
export function build300AcademicExpansion(
  usedNamesEn: Set<string>,
  usedNamesZh: Set<string>,
): AcademicSeedInput[] {
  const cnReal = hydrateRealAcademicRows(CN_ACADEMIC_REAL_ROWS, 'cn');
  const usReal = hydrateRealAcademicRows(US_ACADEMIC_REAL_ROWS, 'us');
  const out: AcademicSeedInput[] = [...cnReal, ...usReal];

  for (const item of out) {
    usedNamesEn.add(item.en);
    usedNamesZh.add(item.zh);
  }

  const cnRemain = 150 - cnReal.length; // 95
  const usRemain = 150 - usReal.length; // 95

  const generateCohort = (country: 'cn' | 'us', count: number) => {
    const isCn = country === 'cn';
    const labs = isCn ? CN_ACADEMIC_LABS : US_ACADEMIC_LABS;
    for (let i = 0; i < count; i++) {
      const rng = new PRNG((isCn ? 0x71ac1001 : 0x82ac2001) + i * 2654435761);
      const gender: 'M' | 'F' = rng.next() < 0.62 ? 'M' : 'F';
      const activeYear = 2021 + (i % 6); // 2021..2026
      const birthYear = activeYear - rng.int(24, 42);

      let zh = '';
      let en = '';
      for (let attempt = 0; attempt < 40; attempt++) {
        if (isCn) {
          const sn = rng.pick(CN_AC_SURNAMES);
          const gn = rng.pick(gender === 'M' ? CN_AC_GIVEN_M : CN_AC_GIVEN_F);
          zh = `${sn.zh}${gn.zh}`;
          en = `${sn.en} ${gn.en}`;
        } else {
          const fn = rng.pick(gender === 'M' ? US_AC_FIRST_M : US_AC_FIRST_F);
          const ln = rng.pick(US_AC_LAST);
          zh = `${fn.zh}·${ln.zh}`;
          en = `${fn.en} ${ln.en}`;
        }
        if (!usedNamesEn.has(en) && !usedNamesZh.has(zh)) break;
      }
      usedNamesEn.add(en);
      usedNamesZh.add(zh);

      const lab = labs[i % labs.length];
      const topic = ACADEMIC_PAPER_TOPICS[i % ACADEMIC_PAPER_TOPICS.length];
      const citesNum = rng.int(720, 3900);
      const citesLabelZh = citesNum >= 1000 ? `~${(citesNum / 1000).toFixed(1)}K+ 引` : `~${citesNum}+ 引`;
      const citesLabelEn = citesNum >= 1000 ? `~${(citesNum / 1000).toFixed(1)}K+ cites` : `~${citesNum}+ cites`;

      const extraTalents = ['math_vision', 'experiment_design', 'eidetic', 'patience', 'ai_architecture'];
      const t2 = rng.pick(extraTalents.filter((t) => t !== topic.talent));
      const t3 = rng.pick(extraTalents.filter((t) => t !== topic.talent && t !== t2));

      // Academic circle strictly ONLY top 2 tiers (UR / SSR) — lab scholars are SSR so UR remains iconic titans
      out.push({
        id: `${country}_ac_lab_${String(i + 1).padStart(3, '0')}`,
        zh,
        en,
        gender,
        rarity: 'SSR',
        country,
        region: isCn ? 'china' : 'americas',
        continent: isCn ? 'asia' : 'americas',
        birthYear,
        activeYear,
        org: lab,
        role: {
          zh: `${topic.topicZh} (${citesLabelZh})`,
          en: `${topic.topicEn} (${citesLabelEn})`,
        },
        wish: { zh: topic.wishZh, en: topic.wishEn },
        talents: [topic.talent, t2, t3],
        prop: topic.prop,
        fame: rng.int(134, 152),
        mind: rng.int(150, 166),
        paperHighlight: topic.topicEn,
        isPublicFigure: false,
      });
    }
  };

  generateCohort('cn', cnRemain);
  generateCohort('us', usRemain);

  return out;
}
