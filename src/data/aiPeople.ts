import { BiText, LegendDef, RegionId, StatKey } from '../types';
import { PRNG } from '../engine/prng';
import { build300AcademicExpansion } from './aiAcademicExpansion';

export interface AiLegendDef extends LegendDef {
  aiCountry: 'cn' | 'us' | 'eu';
  aiTrack: 'academic' | 'industry';
  aiActiveYear: number;
  isPublicFigure: boolean;
  paperHighlight?: string;
}

interface RealAiSeed {
  id: string;
  zh: string;
  en: string;
  gender: 'M' | 'F';
  rarity: 'UR' | 'SSR' | 'SR';
  track: 'academic' | 'industry';
  country: 'cn' | 'us' | 'eu';
  region: RegionId;
  continent: 'asia' | 'europe' | 'americas';
  birthYear: number;
  activeYear: number;
  org: BiText;
  role: BiText;
  wish: BiText;
  talents: string[];
  prop: string;
  fame: number;
  mind: number;
  paperHighlight?: string;
}

/**
 * 124 Named Real Public Figures:
 * - 60 AI Academic Circle First-Authors (>= 700 citations, alphaXiv/arXiv, UR / SSR ONLY)
 * - 64 China & US AI Company Founders, Chief Scientists & Star OSS Maintainers (UR / SSR / SR ONLY)
 * Plus 376 real-company-aligned CN/US AI Core Engineers & Researchers (SR / SSR ONLY) => EXACTLY 500 AI Practitioners!
 */
const REAL_AI_SEEDS: RealAiSeed[] = [
  // ==================== 1. AI ACADEMIC CIRCLE (60 First-Authors, >= 700 Citations, UR / SSR ONLY) ====================
  {
    id: 'cn_ai_hekaiming', zh: '何恺明', en: 'Kaiming He', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1984, activeYear: 2024,
    org: { zh: 'MIT / 原 FAIR', en: 'MIT / ex-FAIR' },
    role: { zh: 'ResNet 一作 (~260K+ 引) · 深度学习大师', en: 'ResNet 1st Author (~260K+ cites) · MIT' },
    wish: { zh: '用最简洁优雅的数学洞见，解开视觉与生成的本质。', en: 'Unlock the essence of vision and generation with simple mathematical elegance.' },
    talents: ['math_vision', 'ai_architecture', 'experiment_design', 'patience'], prop: 'book', fame: 174, mind: 175,
    paperHighlight: 'Deep Residual Learning (ResNet)',
  },
  {
    id: 'us_ai_vaswani', zh: '阿希什·瓦斯瓦尼', en: 'Ashish Vaswani', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1986, activeYear: 2023,
    org: { zh: 'Essential AI / 原 Google', en: 'Essential AI / ex-Google' },
    role: { zh: 'Transformer 一作 (~150K+ 引) · 架构奠基人', en: 'Attention Is All You Need 1st Author (~150K+ cites)' },
    wish: { zh: '注意力机制开启了一个时代，期待下一代通用推理范式的诞生。', en: 'Attention ignited an era—may the next general reasoning paradigm rise.' },
    talents: ['ai_architecture', 'epoch_voice', 'math_vision', 'scaling_vision'], prop: 'book', fame: 173, mind: 174,
    paperHighlight: 'Attention Is All You Need',
  },
  {
    id: 'us_ai_kingma', zh: '迪德里克·金马', en: 'Diederik P. Kingma', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1983, activeYear: 2024,
    org: { zh: 'Anthropic / 原 Google DeepMind', en: 'Anthropic / ex-DeepMind' },
    role: { zh: 'Adam 优化器 & VAE 一作 (~210K+ 引)', en: 'Adam & VAE 1st Author (~210K+ cites)' },
    wish: { zh: '用简洁的变分推断与自适应梯度，驱动每一代神经网络平稳收敛。', en: 'Power every generation of neural nets with elegant variational inference and Adam.' },
    talents: ['math_vision', 'ai_architecture', 'experiment_design', 'epoch_voice'], prop: 'book', fame: 172, mind: 175,
    paperHighlight: 'Adam / Auto-Encoding Variational Bayes',
  },
  {
    id: 'us_ai_krizhevsky', zh: '亚历克斯·克里热夫斯基', en: 'Alex Krizhevsky', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1986, activeYear: 2022,
    org: { zh: '深度学习革命先驱 · 多伦多大学', en: 'Deep Learning Pioneer · UofT' },
    role: { zh: 'AlexNet 一作 (~170K+ 引) · GPU 深度训练开启者', en: 'AlexNet 1st Author (~170K+ cites)' },
    wish: { zh: '两张消费级显卡点亮了整个深度学习纪元。', en: 'Two consumer GPUs lit the spark of the modern deep learning revolution.' },
    talents: ['cuda_wizard', 'ai_architecture', 'experiment_design', 'epoch_voice'], prop: 'laptop', fame: 171, mind: 172,
    paperHighlight: 'ImageNet Classification with Deep CNNs (AlexNet)',
  },
  {
    id: 'us_ai_devlin', zh: '雅各布·德夫林', en: 'Jacob Devlin', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1984, activeYear: 2023,
    org: { zh: 'Google / OpenAI', en: 'Google / OpenAI' },
    role: { zh: 'BERT 一作 (~130K+ 引) · 预训练范式先驱', en: 'BERT 1st Author (~130K+ cites)' },
    wish: { zh: '双向掩码预训练让机器第一次真正读懂语境中的双关与逻辑。', en: 'Bidirectional pre-training taught machines true contextual language understanding.' },
    talents: ['ai_architecture', 'scaling_vision', 'experiment_design', 'polyglot'], prop: 'book', fame: 169, mind: 172,
    paperHighlight: 'BERT',
  },
  {
    id: 'eu_ai_ronneberger', zh: '奥拉夫·罗内伯格', en: 'Olaf Ronneberger', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'eu', region: 'germany', continent: 'europe', birthYear: 1971, activeYear: 2023,
    org: { zh: 'Google DeepMind / 弗莱堡大学', en: 'DeepMind / Univ of Freiburg' },
    role: { zh: 'U-Net 一作 (~105K+ 引) · 分割与扩散骨干', en: 'U-Net 1st Author (~105K+ cites)' },
    wish: { zh: '从医学显微切片到当代扩散模型，对称跳跃连接永不过时。', en: 'From biomedical segmentation to diffusion models, skip connections endure.' },
    talents: ['architect_eye', 'ai_architecture', 'multimodal_craft', 'patience'], prop: 'book', fame: 167, mind: 170,
    paperHighlight: 'U-Net',
  },
  {
    id: 'us_ai_goodfellow', zh: '伊恩·古德费洛', en: 'Ian Goodfellow', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1987, activeYear: 2023,
    org: { zh: 'Google DeepMind · 硅谷', en: 'Google DeepMind' },
    role: { zh: 'GAN 生成对抗网络一作 (~85K+ 引)', en: 'GANs 1st Author (~85K+ cites) · DeepMind' },
    wish: { zh: '让生成器与判别器在博弈中共舞，教会机器无中生有。', en: 'Let generator and discriminator duel until machines learn to imagine.' },
    talents: ['math_vision', 'multimodal_craft', 'epoch_voice', 'ai_alignment'], prop: 'book', fame: 172, mind: 172,
    paperHighlight: 'Generative Adversarial Nets (GAN)',
  },
  {
    id: 'us_ai_radford', zh: '亚历克·拉德福', en: 'Alec Radford', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1993, activeYear: 2023,
    org: { zh: '原 OpenAI', en: 'ex-OpenAI' },
    role: { zh: 'GPT / CLIP / Whisper 一作 (~60K+ 引)', en: 'GPT / CLIP / Whisper 1st Author (~60K+ cites)' },
    wish: { zh: '保持最纯粹的实验直觉，让无监督预训练持续创造奇迹。', en: 'Keep pure experimental intuition alive as unsupervised pre-training surprises the world.' },
    talents: ['scaling_vision', 'multimodal_craft', 'experiment_design', 'ai_architecture'], prop: 'laptop', fame: 170, mind: 174,
    paperHighlight: 'GPT / GPT-2 / CLIP',
  },
  {
    id: 'us_ai_dosovitskiy', zh: '阿列克谢·多索维茨基', en: 'Alexey Dosovitskiy', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1986, activeYear: 2023,
    org: { zh: 'Inceptive / 原 Google Brain', en: 'Inceptive / ex-Google Brain' },
    role: { zh: 'ViT 视觉 Transformer 一作 (~55K+ 引)', en: 'Vision Transformer (ViT) 1st Author (~55K+ cites)' },
    wish: { zh: '一张图值 16×16 个词元——让视觉与语言彻底统一在 Transformer 下。', en: 'An image is worth 16×16 words—unify vision and language under Transformers.' },
    talents: ['multimodal_craft', 'ai_architecture', 'scaling_vision', 'experiment_design'], prop: 'book', fame: 168, mind: 171,
    paperHighlight: 'An Image is Worth 16x16 Words (ViT)',
  },
  {
    id: 'cn_ai_shaoqingren', zh: '任少卿', en: 'Shaoqing Ren', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1988, activeYear: 2024,
    org: { zh: '蔚来智能驾驶 / 原 MSRA', en: 'NIO Autonomous Driving / ex-MSRA' },
    role: { zh: 'Faster R-CNN 一作 (~85K+ 引) · 智驾与视觉大师', en: 'Faster R-CNN 1st Author (~85K+ cites)' },
    wish: { zh: '把高精度视觉检测带到真实道路，守护每一次智能出行。', en: 'Bring real-time neural perception onto roads to make mobility safer.' },
    talents: ['embodied_control', 'ai_architecture', 'experiment_design', 'math_vision'], prop: 'tool', fame: 168, mind: 171,
    paperHighlight: 'Faster R-CNN',
  },
  {
    id: 'us_ai_redmon', zh: '约瑟夫·雷德蒙', en: 'Joseph Redmon', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1990, activeYear: 2022,
    org: { zh: '华盛顿大学 · YOLO 创始人', en: 'Univ of Washington · YOLO Creator' },
    role: { zh: 'YOLO 一作 (~60K+ 引) · 实时目标检测传奇', en: 'YOLO 1st Author (~60K+ cites)' },
    wish: { zh: '你只需看一眼（You Only Look Once）——兼顾速度、优雅与伦理。', en: 'You only look once—balancing real-time elegance with ethics.' },
    talents: ['cuda_wizard', 'courage', 'ai_architecture', 'epoch_voice'], prop: 'laptop', fame: 169, mind: 168,
    paperHighlight: 'You Only Look Once (YOLO)',
  },
  {
    id: 'cn_ai_chentianqi', zh: '陈天奇', en: 'Tianqi Chen', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1988, activeYear: 2024,
    org: { zh: 'CMU / MLC AI', en: 'CMU / MLC AI' },
    role: { zh: 'XGBoost / TVM 一作 (~50K+ 引) · ML 系统大师', en: 'XGBoost / TVM 1st Author (~50K+ cites)' },
    wish: { zh: '让大语言模型在每一台手机与边缘设备上流畅本地运行。', en: 'Enable universal LLM deployment natively on every phone and edge chip.' },
    talents: ['cuda_wizard', 'cluster_tamer', 'ai_architecture', 'math_vision'], prop: 'laptop', fame: 168, mind: 172,
    paperHighlight: 'XGBoost / TVM',
  },
  {
    id: 'us_ai_tombrown', zh: '汤姆·布朗', en: 'Tom B. Brown', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1986, activeYear: 2024,
    org: { zh: 'Anthropic 联合创始人 · 原 OpenAI', en: 'Anthropic Co-Founder · ex-OpenAI' },
    role: { zh: 'GPT-3 一作 (~48K+ 引) · 少样本学习先驱', en: 'GPT-3 1st Author (~48K+ cites) · Anthropic' },
    wish: { zh: '语言模型是天生的少样本学习者——用工程匠心筑牢安全底座。', en: 'Language models are few-shot learners—pair scale with principled engineering.' },
    talents: ['scaling_vision', 'cluster_tamer', 'ai_alignment', 'iron_will'], prop: 'laptop', fame: 169, mind: 171,
    paperHighlight: 'Language Models are Few-Shot Learners (GPT-3)',
  },
  {
    id: 'us_ai_bahdanau', zh: '德米特里·巴赫达瑙', en: 'Dzmitry Bahdanau', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1991, activeYear: 2023,
    org: { zh: 'ServiceNow / MILA', en: 'ServiceNow / MILA' },
    role: { zh: '神经注意力机制一作 (~45K+ 引)', en: 'Neural Attention 1st Author (~45K+ cites)' },
    wish: { zh: '教会神经网络学会聚焦与对齐，打开现代大模型的序幕。', en: 'Teach neural networks to attend and align, opening the curtain on modern LLMs.' },
    talents: ['ai_architecture', 'math_vision', 'epoch_voice', 'patience'], prop: 'book', fame: 166, mind: 172,
    paperHighlight: 'Neural Machine Translation by Jointly Learning to Align and Translate',
  },
  {
    id: 'us_ai_jumper', zh: '约翰·江珀', en: 'John Jumper', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'eu', region: 'uk', continent: 'europe', birthYear: 1985, activeYear: 2024,
    org: { zh: 'Google DeepMind · 诺贝尔化学奖得主', en: 'Google DeepMind · Nobel Laureate' },
    role: { zh: 'AlphaFold2 一作 (~36K+ 引) · AI4Science 巅峰', en: 'AlphaFold2 1st Author (~36K+ cites) · Nobel' },
    wish: { zh: '用深度学习破解困扰人类五十年的蛋白质折叠之谜。', en: 'Crack the 50-year protein-folding grand challenge with deep learning.' },
    talents: ['experiment_design', 'math_vision', 'compassion_wave', 'ai_architecture'], prop: 'flask', fame: 174, mind: 175,
    paperHighlight: 'AlphaFold2',
  },
  {
    id: 'us_ai_edwardhu', zh: '爱德华·胡', en: 'Edward J. Hu', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1995, activeYear: 2023,
    org: { zh: 'OpenAI / MILA', en: 'OpenAI / MILA' },
    role: { zh: 'LoRA 一作 (~35K+ 引) · 高效微调先驱', en: 'LoRA 1st Author (~35K+ cites)' },
    wish: { zh: '用低秩矩阵的简洁之美，让每个人都能微调属于自己的大模型。', en: 'With the simplicity of low-rank updates, let everyone adapt giant models.' },
    talents: ['math_vision', 'ai_architecture', 'experiment_design', 'patience'], prop: 'laptop', fame: 166, mind: 171,
    paperHighlight: 'LoRA: Low-Rank Adaptation of LLMs',
  },
  {
    id: 'us_ai_raffel', zh: '科林·拉斐尔', en: 'Colin Raffel', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1986, activeYear: 2023,
    org: { zh: '多伦多大学 / Vector · 原 Google', en: 'UofT / Vector · ex-Google' },
    role: { zh: 'T5 文本到文本统一范式一作 (~30K+ 引)', en: 'T5 1st Author (~30K+ cites)' },
    wish: { zh: '把所有自然语言任务化繁为简，统一为文本到文本的优雅变换。', en: 'Unify every NLP task into a clean text-to-text transfer paradigm.' },
    talents: ['ai_architecture', 'experiment_design', 'epoch_voice', 'patience'], prop: 'book', fame: 165, mind: 169,
    paperHighlight: 'Exploring the Limits of Transfer Learning (T5)',
  },
  {
    id: 'us_ai_mnih', zh: '弗拉基米尔·姆尼赫', en: 'Volodymyr Mnih', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'eu', region: 'uk', continent: 'europe', birthYear: 1983, activeYear: 2022,
    org: { zh: 'Google DeepMind', en: 'Google DeepMind' },
    role: { zh: 'DQN 深度强化学习一作 (~32K+ 引)', en: 'DQN Deep RL 1st Author (~32K+ cites)' },
    wish: { zh: '仅凭原始像素与奖励信号，让智能体自主习得超越人类的策略。', en: 'Learn superhuman control directly from raw pixels and reward signals.' },
    talents: ['math_vision', 'agent_orchestrator', 'experiment_design', 'patience'], prop: 'laptop', fame: 166, mind: 171,
    paperHighlight: 'Human-level Control through Deep RL (DQN)',
  },
  {
    id: 'eu_ai_davidsilver', zh: '大卫·西尔弗', en: 'David Silver', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'eu', region: 'uk', continent: 'europe', birthYear: 1976, activeYear: 2024,
    org: { zh: 'Google DeepMind · 伦敦', en: 'Google DeepMind · London' },
    role: { zh: 'AlphaGo / AlphaZero 一作 (~28K+ 引) · 强化学习宗师', en: 'AlphaGo / AlphaZero 1st Author (~28K+ cites)' },
    wish: { zh: '奖励已经足够——让智能体在自我博弈与经验时代不断超越极限。', en: 'Reward is enough—welcome the era of experience and self-play.' },
    talents: ['math_vision', 'agent_orchestrator', 'epoch_voice', 'scaling_vision'], prop: 'book', fame: 173, mind: 175,
    paperHighlight: 'AlphaGo / AlphaZero',
  },
  {
    id: 'us_ai_jonathanho', zh: '乔纳森·何', en: 'Jonathan Ho', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1990, activeYear: 2023,
    org: { zh: 'Google DeepMind', en: 'Google DeepMind' },
    role: { zh: 'DDPM 扩散模型一作 (~25K+ 引)', en: 'DDPM Diffusion 1st Author (~25K+ cites)' },
    wish: { zh: '从随机噪声中一步步去噪还原万千世界的光影与规律。', en: 'Denoise pure randomness step by step into vivid worlds of light and motion.' },
    talents: ['multimodal_craft', 'math_vision', 'experiment_design', 'ai_architecture'], prop: 'book', fame: 166, mind: 172,
    paperHighlight: 'Denoising Diffusion Probabilistic Models (DDPM)',
  },
  {
    id: 'cn_ai_zeliu', zh: '刘泽', en: 'Ze Liu', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1995, activeYear: 2023,
    org: { zh: '微软亚洲研究院 / 中国', en: 'MSRA / China' },
    role: { zh: 'Swin Transformer 一作 (~26K+ 引)', en: 'Swin Transformer 1st Author (~26K+ cites)' },
    wish: { zh: '用层次化滑动窗口注意力，打造通用高效的视觉骨干网络。', en: 'Build a universal hierarchical vision backbone using shifted windows.' },
    talents: ['ai_architecture', 'multimodal_craft', 'math_vision', 'experiment_design'], prop: 'laptop', fame: 165, mind: 170,
    paperHighlight: 'Swin Transformer',
  },
  {
    id: 'us_ai_mingxingtan', zh: '谭明兴', en: 'Mingxing Tan', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1986, activeYear: 2023,
    org: { zh: 'Google Brain / 硅谷', en: 'Google Brain / Silicon Valley' },
    role: { zh: 'EfficientNet 一作 (~24K+ 引) · 复合缩放先驱', en: 'EfficientNet 1st Author (~24K+ cites)' },
    wish: { zh: '协同缩放深度、宽度与分辨率，用更少算力换来更高精度。', en: 'Scale depth, width, and resolution in harmony for peak neural efficiency.' },
    talents: ['scaling_vision', 'ai_architecture', 'experiment_design', 'patience'], prop: 'laptop', fame: 164, mind: 169,
    paperHighlight: 'EfficientNet',
  },
  {
    id: 'eu_ai_rombach', zh: '罗宾·龙巴赫', en: 'Robin Rombach', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'eu', region: 'germany', continent: 'europe', birthYear: 1991, activeYear: 2024,
    org: { zh: 'Black Forest Labs (FLUX)', en: 'Black Forest Labs (FLUX)' },
    role: { zh: 'Latent Diffusion / SD 一作 (~22K+ 引)', en: 'Latent Diffusion 1st Author (~22K+ cites)' },
    wish: { zh: '把高质量开放视觉生成交给全球每一位艺术家与开发者。', en: 'Place open, studio-grade visual generation in the hands of every creator.' },
    talents: ['multimodal_craft', 'color_sense', 'ai_architecture', 'painting_genius'], prop: 'palette', fame: 167, mind: 170,
    paperHighlight: 'Latent Diffusion Models (Stable Diffusion)',
  },
  {
    id: 'eu_ai_touvron', zh: '雨果·图夫龙', en: 'Hugo Touvron', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'eu', region: 'france', continent: 'europe', birthYear: 1996, activeYear: 2023,
    org: { zh: '原 Meta AI / Mistral', en: 'ex-Meta AI / Mistral' },
    role: { zh: 'LLaMA 一作 (~18K+ 引) · 开源大模型先驱', en: 'LLaMA 1st Author (~18K+ cites)' },
    wish: { zh: '开源权重点燃了全球社区的创造力，愿开放科学永不熄灭。', en: 'Open weights sparked a global wave of innovation—may open science endure.' },
    talents: ['scaling_vision', 'ai_architecture', 'experiment_design', 'epoch_voice'], prop: 'laptop', fame: 166, mind: 169,
    paperHighlight: 'LLaMA',
  },
  {
    id: 'us_ai_albertgu', zh: '阿尔伯特·顾', en: 'Albert Gu', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1995, activeYear: 2024,
    org: { zh: 'CMU / Cartesia', en: 'CMU / Cartesia' },
    role: { zh: 'Mamba 状态空间模型一作 (~16.4K+ 引)', en: 'Mamba 1st Author (~16.4K+ cites) · CMU' },
    wish: { zh: '用线性复杂度的选择性状态空间，突破序列建模的速度天花板。', en: 'Break the quadratic barrier of sequence modeling with selective state spaces.' },
    talents: ['math_vision', 'ai_architecture', 'cuda_wizard', 'experiment_design'], prop: 'book', fame: 164, mind: 172,
    paperHighlight: 'Mamba',
  },
  {
    id: 'cn_ai_dayaguo', zh: '郭达雅', en: 'Daya Guo', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1996, activeYear: 2025,
    org: { zh: 'DeepSeek · 杭州', en: 'DeepSeek · Hangzhou' },
    role: { zh: 'DeepSeek-R1 一作 (~14.5K+ 引) · 推理 RL 核心', en: 'DeepSeek-R1 1st Author (~14.5K+ cites)' },
    wish: { zh: '用纯粹的强化学习激发大模型的顿悟时刻，见证自主推理涌现。', en: 'Spark “aha moments” of pure reasoning through large-scale RL.' },
    talents: ['scaling_vision', 'ai_architecture', 'math_vision', 'experiment_design'], prop: 'laptop', fame: 166, mind: 173,
    paperHighlight: 'DeepSeek-R1',
  },
  {
    id: 'us_ai_jasonwei', zh: '杰森·魏', en: 'Jason Wei', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1998, activeYear: 2023,
    org: { zh: 'OpenAI / 原 Google', en: 'OpenAI / ex-Google' },
    role: { zh: 'Chain-of-Thought 一作 (~14K+ 引) · 推理研究员', en: 'Chain-of-Thought 1st Author (~14K+ cites)' },
    wish: { zh: '一步步思考——见证语言模型在测试时计算中涌现深层推理。', en: 'Think step by step—unlock deep emergent reasoning via test-time compute.' },
    talents: ['ai_architecture', 'experiment_design', 'scaling_vision', 'storyteller'], prop: 'laptop', fame: 165, mind: 170,
    paperHighlight: 'Chain-of-Thought Prompting',
  },
  {
    id: 'us_ai_longouyang', zh: '欧阳龙', en: 'Long Ouyang', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1990, activeYear: 2022,
    org: { zh: 'OpenAI', en: 'OpenAI' },
    role: { zh: 'InstructGPT 一作 (~12K+ 引) · RLHF 奠基者', en: 'InstructGPT 1st Author (~12K+ cites)' },
    wish: { zh: '让语言模型真正听懂人类意图，诚实、有帮助且无害。', en: 'Align language models to follow human intent—helpful, honest, and harmless.' },
    talents: ['ai_alignment', 'experiment_design', 'empathy_beacon', 'patience'], prop: 'book', fame: 163, mind: 169,
    paperHighlight: 'InstructGPT (RLHF)',
  },
  {
    id: 'cn_ai_zhihongshao', zh: '邵智宏', en: 'Zhihong Shao', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1996, activeYear: 2024,
    org: { zh: 'DeepSeek · 杭州', en: 'DeepSeek · Hangzhou' },
    role: { zh: 'DeepSeekMath / GRPO 一作 (~11.9K+ 引)', en: 'DeepSeekMath / GRPO 1st Author (~11.9K+ cites)' },
    wish: { zh: '以 GRPO 群组相对优化算法，释放开源模型的极限数学推理力。', en: 'Unlock frontier mathematical reasoning in open models via GRPO.' },
    talents: ['math_vision', 'ai_architecture', 'experiment_design', 'scaling_vision'], prop: 'laptop', fame: 164, mind: 172,
    paperHighlight: 'DeepSeekMath (GRPO)',
  },
  {
    id: 'us_ai_dettmers', zh: '蒂姆·德特默斯', en: 'Tim Dettmers', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1990, activeYear: 2023,
    org: { zh: 'CMU / Ai2', en: 'CMU / Ai2' },
    role: { zh: 'QLoRA / bitsandbytes 一作 (~10.1K+ 引)', en: 'QLoRA 1st Author (~10.1K+ cites) · CMU' },
    wish: { zh: '用 4-bit 量化打破算力垄断，让单张消费级显卡也能训出强模型。', en: 'Break the compute monopoly with 4-bit quantization so anyone can train strong LLMs.' },
    talents: ['cuda_wizard', 'math_vision', 'courage', 'experiment_design'], prop: 'laptop', fame: 164, mind: 170,
    paperHighlight: 'QLoRA',
  },
  {
    id: 'us_ai_tridao', zh: '特里·道', en: 'Tri Dao', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1994, activeYear: 2023,
    org: { zh: 'Princeton / Together AI', en: 'Princeton / Together AI' },
    role: { zh: 'FlashAttention 一作 (~10K+ 引) · 算子大师', en: 'FlashAttention 1st Author (~10K+ cites)' },
    wish: { zh: '把硬件感知算法写到极致，让每一次注意力计算快如闪电。', en: 'Craft IO-aware kernels so attention runs at peak hardware speed.' },
    talents: ['cuda_wizard', 'math_vision', 'ai_architecture', 'experiment_design'], prop: 'laptop', fame: 166, mind: 173,
    paperHighlight: 'FlashAttention',
  },
  {
    id: 'us_ai_mildenhall', zh: '本·米尔登霍尔', en: 'Ben Mildenhall', gender: 'M', rarity: 'UR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1992, activeYear: 2023,
    org: { zh: 'World Labs / 原 Google Research', en: 'World Labs / ex-Google' },
    role: { zh: 'NeRF 神经辐射场一作 (~14K+ 引)', en: 'NeRF 1st Author (~14K+ cites) · World Labs' },
    wish: { zh: '把整个三维世界的光影场压缩进一个连续可微的神经网络。', en: 'Represent entire 3D worlds as continuous differentiable radiance fields.' },
    talents: ['architect_eye', 'multimodal_craft', 'math_vision', 'color_sense'], prop: 'palette', fame: 165, mind: 171,
    paperHighlight: 'NeRF: Neural Radiance Fields',
  },
  // Academic Circle SSR First-Authors (700 - 10,000+ citations)
  {
    id: 'cn_ai_jianlinsu', zh: '苏剑林', en: 'Jianlin Su', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1991, activeYear: 2024,
    org: { zh: '月之暗面 Moonshot AI', en: 'Moonshot AI (Kimi)' },
    role: { zh: 'RoFormer (RoPE) 一作 (~9K+ 引) · 科学空间作者', en: 'RoPE / RoFormer 1st Author (~9K+ cites)' },
    wish: { zh: '以优雅的旋转位置编码与数学随笔，照亮深度学习的底层原理。', en: 'Illuminate deep learning fundamentals through RoPE and lucid mathematical essays.' },
    talents: ['math_vision', 'ai_architecture', 'epoch_voice', 'patience'], prop: 'book', fame: 162, mind: 171,
    paperHighlight: 'RoFormer (RoPE)',
  },
  {
    id: 'us_ai_rafailov', zh: '拉斐尔·拉法伊洛夫', en: 'Rafael Rafailov', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1995, activeYear: 2023,
    org: { zh: 'Stanford University', en: 'Stanford University' },
    role: { zh: 'DPO 直接偏好优化一作 (~9K+ 引)', en: 'DPO 1st Author (~9K+ cites) · Stanford' },
    wish: { zh: '原来语言模型本身就是隐式奖励模型——把复杂对齐化繁为简。', en: 'Your language model is secretly a reward model—make alignment clean and stable.' },
    talents: ['ai_alignment', 'math_vision', 'experiment_design', 'patience'], prop: 'book', fame: 158, mind: 168,
    paperHighlight: 'Direct Preference Optimization (DPO)',
  },
  {
    id: 'cn_ai_lvminzhang', zh: '张吕敏', en: 'Lvmin Zhang', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1996, activeYear: 2023,
    org: { zh: 'Stanford / Illyasviel', en: 'Stanford / Illyasviel' },
    role: { zh: 'ControlNet 一作 (~8K+ 引) · 视觉生成开源大师', en: 'ControlNet 1st Author (~8K+ cites)' },
    wish: { zh: '让创作者能精准控制生成画面的每一条线条、姿态与光影。', en: 'Give artists pixel-accurate spatial control over every line and shadow.' },
    talents: ['multimodal_craft', 'color_sense', 'painting_genius', 'experiment_design'], prop: 'palette', fame: 161, mind: 168,
    paperHighlight: 'ControlNet',
  },
  {
    id: 'eu_ai_patricklewis', zh: '帕特里克·刘易斯', en: 'Patrick Lewis', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'eu', region: 'uk', continent: 'europe', birthYear: 1992, activeYear: 2023,
    org: { zh: 'Cohere / 原 Meta AI', en: 'Cohere / ex-Meta AI' },
    role: { zh: 'RAG 检索增强生成一作 (~8K+ 引)', en: 'RAG 1st Author (~8K+ cites) · Cohere' },
    wish: { zh: '把实时可靠的外挂知识库与大模型记忆无缝结合，消除幻觉。', en: 'Ground language models in live external knowledge to eliminate hallucinations.' },
    talents: ['ai_architecture', 'experiment_design', 'eidetic', 'patience'], prop: 'book', fame: 159, mind: 165,
    paperHighlight: 'Retrieval-Augmented Generation (RAG)',
  },
  {
    id: 'us_ai_haotianliu', zh: '刘浩天', en: 'Haotian Liu', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1997, activeYear: 2024,
    org: { zh: 'xAI / 原威斯康星大学', en: 'xAI / ex-UW-Madison' },
    role: { zh: 'LLaVA 视觉指令微调一作 (~9.5K+ 引)', en: 'LLaVA 1st Author (~9.5K+ cites)' },
    wish: { zh: '用简洁的投影层连接视觉编码器与大模型，点亮开源多模态浪潮。', en: 'Bridge vision encoders and LLMs cleanly to ignite open multimodal AI.' },
    talents: ['multimodal_craft', 'ai_architecture', 'experiment_design', 'patience'], prop: 'laptop', fame: 160, mind: 167,
    paperHighlight: 'Visual Instruction Tuning (LLaVA)',
  },
  {
    id: 'us_ai_junnanli', zh: '李俊南', en: 'Junnan Li', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1992, activeYear: 2024,
    org: { zh: 'Salesforce Research / 华人多模态学者', en: 'Salesforce Research' },
    role: { zh: 'BLIP / BLIP-2 一作 (~9K+ 引) · 视觉语言先驱', en: 'BLIP & BLIP-2 1st Author (~9K+ cites)' },
    wish: { zh: '用 Q-Former 在冻结视觉与语言大模型之间搭起轻量桥梁。', en: 'Bridge frozen vision and language giants gracefully with Q-Former.' },
    talents: ['multimodal_craft', 'ai_architecture', 'experiment_design', 'patience'], prop: 'book', fame: 159, mind: 167,
    paperHighlight: 'BLIP / BLIP-2',
  },
  {
    id: 'eu_ai_kerbl', zh: '伯恩哈德·克尔布尔', en: 'Bernhard Kerbl', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'eu', region: 'germany', continent: 'europe', birthYear: 1989, activeYear: 2024,
    org: { zh: 'Inria / 维也纳工业大学', en: 'Inria / TU Wien' },
    role: { zh: '3D Gaussian Splatting 一作 (~7.5K+ 引)', en: '3D Gaussian Splatting 1st Author (~7.5K+ cites)' },
    wish: { zh: '以百万可微三维高斯椭球，实现实时照片级神经渲染。', en: 'Achieve real-time photorealistic radiance-field rendering with 3D Gaussians.' },
    talents: ['cuda_wizard', 'architect_eye', 'color_sense', 'math_vision'], prop: 'palette', fame: 160, mind: 168,
    paperHighlight: '3D Gaussian Splatting',
  },
  {
    id: 'us_ai_peebles', zh: '威廉·皮布尔斯', en: 'William Peebles', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1996, activeYear: 2024,
    org: { zh: 'OpenAI (Sora 共领)', en: 'OpenAI (Sora Co-Lead)' },
    role: { zh: 'DiT 扩散 Transformer 一作 (~6.5K+ 引)', en: 'DiT 1st Author (~6.5K+ cites) · Sora Co-Lead' },
    wish: { zh: '用可扩展的扩散 Transformer 构建能模拟真实物理的视频世界模型。', en: 'Scale Diffusion Transformers into general-purpose simulators of the physical world.' },
    talents: ['multimodal_craft', 'scaling_vision', 'ai_architecture', 'color_sense'], prop: 'palette', fame: 161, mind: 167,
    paperHighlight: 'DiT',
  },
  {
    id: 'cn_ai_yaoshunyu', zh: '姚顺雨', en: 'Shunyu Yao', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1998, activeYear: 2024,
    org: { zh: 'OpenAI / 原 Princeton', en: 'OpenAI / ex-Princeton' },
    role: { zh: 'ReAct / ToT 一作 (~6K+ 引) · 智能体先驱', en: 'ReAct & ToT 1st Author (~6K+ cites)' },
    wish: { zh: '让语言模型在真实环境中自主推理、试错与持续进化。', en: 'Enable language agents to reason, act, and evolve in real environments.' },
    talents: ['agent_orchestrator', 'ai_architecture', 'math_vision', 'experiment_design'], prop: 'laptop', fame: 160, mind: 169,
    paperHighlight: 'ReAct / Tree of Thoughts',
  },
  {
    id: 'us_ai_jaredkaplan', zh: '贾里德·卡普兰', en: 'Jared Kaplan', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1983, activeYear: 2023,
    org: { zh: 'Anthropic 首席科学家', en: 'Anthropic Chief Scientist' },
    role: { zh: 'Scaling Laws 一作 (~5.5K+ 引) · 缩放定律奠基人', en: 'Scaling Laws 1st Author (~5.5K+ cites)' },
    wish: { zh: '用物理学家般的精准幂律，预见未来十倍算力后的智能跃升。', en: 'Predict the next orders of magnitude of intelligence with physicist precision.' },
    talents: ['scaling_vision', 'math_vision', 'experiment_design', 'ai_alignment'], prop: 'book', fame: 160, mind: 170,
    paperHighlight: 'Scaling Laws for Neural Language Models',
  },
  {
    id: 'us_ai_hoffmann', zh: '乔丹·霍夫曼', en: 'Jordan Hoffmann', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1992, activeYear: 2022,
    org: { zh: 'Google DeepMind', en: 'Google DeepMind' },
    role: { zh: 'Chinchilla 算力最优定律一作 (~5K+ 引)', en: 'Chinchilla 1st Author (~5K+ cites) · DeepMind' },
    wish: { zh: '在参数量与训练数据之间找到最完美的算力最优平衡点。', en: 'Find the exact compute-optimal harmony between model parameters and tokens.' },
    talents: ['scaling_vision', 'math_vision', 'experiment_design', 'patience'], prop: 'book', fame: 157, mind: 167,
    paperHighlight: 'Chinchilla',
  },
  {
    id: 'us_ai_hwchung', zh: '郑亨元', en: 'Hyung Won Chung', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1989, activeYear: 2024,
    org: { zh: 'OpenAI / 原 Google Brain', en: 'OpenAI / ex-Google Brain' },
    role: { zh: 'Flan-T5 指令微调一作 (~5.5K+ 引)', en: 'Flan-T5 1st Author (~5.5K+ cites) · OpenAI' },
    wish: { zh: '不要教模型死记硬背——让规模与指令泛化释放真正智能。', en: 'Don’t teach AI tricks—let scale and instruction generalization shine.' },
    talents: ['scaling_vision', 'ai_architecture', 'epoch_voice', 'experiment_design'], prop: 'book', fame: 159, mind: 167,
    paperHighlight: 'Scaling Instruction-Finetuned Language Models (Flan-T5)',
  },
  {
    id: 'us_ai_woosuk', zh: '权宇锡', en: 'Woosuk Kwon', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1995, activeYear: 2023,
    org: { zh: 'UC Berkeley / vLLM', en: 'UC Berkeley / vLLM' },
    role: { zh: 'vLLM (PagedAttention) 一作 (~4.5K+ 引)', en: 'vLLM / PagedAttention 1st Author (~4.5K+ cites)' },
    wish: { zh: '借鉴操作系统的分页虚拟内存，把大模型推理吞吐提升数倍。', en: 'Bring OS virtual-memory paging to KV caches for blazing LLM serving.' },
    talents: ['cuda_wizard', 'cluster_tamer', 'architect_eye', 'experiment_design'], prop: 'laptop', fame: 159, mind: 167,
    paperHighlight: 'vLLM / PagedAttention',
  },
  {
    id: 'us_ai_yuntaobai', zh: '白运涛', en: 'Yuntao Bai', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1991, activeYear: 2023,
    org: { zh: 'Anthropic · 旧金山', en: 'Anthropic · San Francisco' },
    role: { zh: 'Constitutional AI 宪法对齐一作 (~4K+ 引)', en: 'Constitutional AI 1st Author (~4K+ cites)' },
    wish: { zh: '以明确的人类原则取代繁琐人工标注，实现可扩展的 AI 自我对齐。', en: 'Scale AI alignment cleanly via transparent principles and RLAIF.' },
    talents: ['ai_alignment', 'math_vision', 'experiment_design', 'patience'], prop: 'book', fame: 158, mind: 167,
    paperHighlight: 'Constitutional AI: Harmlessness from AI Feedback',
  },
  {
    id: 'us_ai_xuezhiwang', zh: '王学智', en: 'Xuezhi Wang', gender: 'F', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1989, activeYear: 2023,
    org: { zh: 'Google DeepMind', en: 'Google DeepMind' },
    role: { zh: 'Self-Consistency 自洽推理一作 (~5.2K+ 引)', en: 'Self-Consistency 1st Author (~5.2K+ cites)' },
    wish: { zh: '从多条独立思维路径中凝聚共识，让推理准确率大幅跃升。', en: 'Sample diverse reasoning paths and converge on the truest answer.' },
    talents: ['ai_architecture', 'math_vision', 'experiment_design', 'patience'], prop: 'book', fame: 157, mind: 167,
    paperHighlight: 'Self-Consistency Improves Chain of Thought Reasoning',
  },
  {
    id: 'us_ai_kojima', zh: '小岛武', en: 'Takeshi Kojima', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'japan', continent: 'asia', birthYear: 1988, activeYear: 2022,
    org: { zh: '东京大学 / AI 推理学者', en: 'Univ of Tokyo · AI Researcher' },
    role: { zh: 'Zero-Shot CoT 一作 (~6K+ 引)', en: 'Zero-Shot CoT 1st Author (~6K+ cites)' },
    wish: { zh: '一句“让我们一步步思考”，唤醒大模型潜藏的零样本推理力。', en: 'A single phrase—“Let’s think step by step”—unlocks zero-shot reasoning.' },
    talents: ['experiment_design', 'ai_architecture', 'serendipity', 'patience'], prop: 'book', fame: 158, mind: 165,
    paperHighlight: 'Large Language Models are Zero-Shot Reasoners',
  },
  {
    id: 'us_ai_shinn', zh: '诺亚·希恩', en: 'Noah Shinn', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1998, activeYear: 2023,
    org: { zh: 'Northeastern / AI Agent 学者', en: 'Northeastern · Agent Researcher' },
    role: { zh: 'Reflexion 语言反思智能体一作 (~3.2K+ 引)', en: 'Reflexion 1st Author (~3.2K+ cites)' },
    wish: { zh: '让智能体把失败经验写成自我反思记忆，越战越强。', en: 'Let language agents reflect verbally on failures and improve every trial.' },
    talents: ['agent_orchestrator', 'experiment_design', 'patience', 'eidetic'], prop: 'laptop', fame: 154, mind: 164,
    paperHighlight: 'Reflexion: Language Agents with Verbal Reinforcement Learning',
  },
  {
    id: 'us_ai_park_genagents', zh: '朴俊星', en: 'Joon Sung Park', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1994, activeYear: 2023,
    org: { zh: 'Stanford University', en: 'Stanford University' },
    role: { zh: 'Generative Agents 斯坦福小镇一作 (~3.8K+ 引)', en: 'Generative Agents 1st Author (~3.8K+ cites)' },
    wish: { zh: '在虚拟小镇中见证 25 个拥有记忆与社交的 AI 居民自发办起派对。', en: 'Watch autonomous memory-driven AI townspeople weave emergent social life.' },
    talents: ['agent_orchestrator', 'storyteller', 'empathy_beacon', 'experiment_design'], prop: 'laptop', fame: 159, mind: 165,
    paperHighlight: 'Generative Agents: Interactive Simulacra of Human Behavior',
  },
  {
    id: 'us_ai_lianmin', zh: '郑连敏', en: 'Lianmin Zheng', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1996, activeYear: 2024,
    org: { zh: 'xAI / SGLang / LMSYS', en: 'xAI / SGLang / LMSYS' },
    role: { zh: 'SGLang & Chatbot Arena 一作 (~2.2K+ 引)', en: 'SGLang & MT-Bench 1st Author (~2.2K+ cites)' },
    wish: { zh: '让结构化大模型推理与公开盲测竞技场共同推动行业透明进化。', en: 'Drive transparent LLM progress with SGLang speed and open Arena benchmarks.' },
    talents: ['cuda_wizard', 'cluster_tamer', 'ai_architecture', 'patience'], prop: 'laptop', fame: 158, mind: 167,
    paperHighlight: 'SGLang / Judging LLM-as-a-Judge',
  },
  {
    id: 'cn_ai_siruihong', zh: '洪思睿', en: 'Sirui Hong', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1995, activeYear: 2024,
    org: { zh: 'DeepWisdom / MetaGPT · 深圳', en: 'DeepWisdom / MetaGPT' },
    role: { zh: 'MetaGPT 多智能体框架一作 (~2.1K+ 引)', en: 'MetaGPT 1st Author (~2.1K+ cites)' },
    wish: { zh: '把软件工程 SOP 编码进多智能体协作，一行需求生成完整软件公司。', en: 'Encode software engineering SOPs into collaborating multi-agent teams.' },
    talents: ['agent_orchestrator', 'architect_eye', 'charisma', 'experiment_design'], prop: 'laptop', fame: 157, mind: 163,
    paperHighlight: 'MetaGPT: Meta Programming for Multi-Agent Collaboration',
  },
  {
    id: 'cn_ai_chenqian', zh: '钱忱', en: 'Chen Qian', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1996, activeYear: 2024,
    org: { zh: '清华大学 / ChatDev · 北京', en: 'Tsinghua Univ / ChatDev' },
    role: { zh: 'ChatDev 多智能体软件开发一作 (~1.9K+ 引)', en: 'ChatDev 1st Author (~1.9K+ cites)' },
    wish: { zh: '让扮演不同角色的智能体通过自然语言对话完成端到端开发。', en: 'Let role-playing AI agents build software collaboratively through dialogue.' },
    talents: ['agent_orchestrator', 'experiment_design', 'silver_tongue', 'patience'], prop: 'laptop', fame: 155, mind: 163,
    paperHighlight: 'ChatDev: Communicative Agents for Software Development',
  },
  {
    id: 'us_ai_jimenez', zh: '卡洛斯·希门尼斯', en: 'Carlos E. Jimenez', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1996, activeYear: 2024,
    org: { zh: 'Princeton University', en: 'Princeton University' },
    role: { zh: 'SWE-bench 真实代码评测一作 (~1.8K+ 引)', en: 'SWE-bench 1st Author (~1.8K+ cites)' },
    wish: { zh: '用真实的 GitHub Issue 检验大模型是否真正具备软件工程师实力。', en: 'Measure real AI coding mastery on authentic GitHub issues via SWE-bench.' },
    talents: ['agent_orchestrator', 'experiment_design', 'iron_will', 'patience'], prop: 'laptop', fame: 157, mind: 164,
    paperHighlight: 'SWE-bench',
  },
  {
    id: 'cn_ai_damaidai', zh: '代达迈', en: 'Damai Dai', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1997, activeYear: 2024,
    org: { zh: 'DeepSeek · 杭州', en: 'DeepSeek · Hangzhou' },
    role: { zh: 'DeepSeekMoE 一作 (~1.7K+ 引) · MoE 架构核心', en: 'DeepSeekMoE 1st Author (~1.7K+ cites)' },
    wish: { zh: '以细粒度共享与路由专家架构，让大模型实现极致知识专精。', en: 'Push ultimate expert specialization through fine-grained MoE routing.' },
    talents: ['ai_architecture', 'scaling_vision', 'math_vision', 'experiment_design'], prop: 'laptop', fame: 156, mind: 167,
    paperHighlight: 'DeepSeekMoE',
  },
  {
    id: 'us_ai_shishir', zh: '希希尔·帕蒂尔', en: 'Shishir G. Patil', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1996, activeYear: 2024,
    org: { zh: 'UC Berkeley · Gorilla / BFCL', en: 'UC Berkeley · Gorilla / BFCL' },
    role: { zh: 'Gorilla 函数调用一作 (~1.5K+ 引)', en: 'Gorilla LLM API-Calling 1st Author (~1.5K+ cites)' },
    wish: { zh: '让大语言模型精准调用世间万千 API 工具而不再编造参数。', en: 'Empower LLMs to invoke real-world APIs accurately without hallucination.' },
    talents: ['agent_orchestrator', 'experiment_design', 'architect_eye', 'patience'], prop: 'laptop', fame: 154, mind: 164,
    paperHighlight: 'Gorilla: Large Language Model Connected with Massive APIs',
  },
  {
    id: 'us_ai_guohaoli', zh: '李国豪', en: 'Guohao Li', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1994, activeYear: 2024,
    org: { zh: 'CAMEL-AI / Eigent · 开源多智能体', en: 'CAMEL-AI · Open Multi-Agent' },
    role: { zh: 'CAMEL 角色扮演多智能体一作 (~1.8K+ 引)', en: 'CAMEL Multi-Agent 1st Author (~1.8K+ cites)' },
    wish: { zh: '探索百万级多智能体社会的扩展定律与自主协作生态。', en: 'Explore scaling laws of autonomous multi-agent societies.' },
    talents: ['agent_orchestrator', 'charisma', 'scaling_vision', 'experiment_design'], prop: 'laptop', fame: 155, mind: 164,
    paperHighlight: 'CAMEL: Communicative Agents',
  },
  {
    id: 'us_ai_jiulin', zh: '林吉', en: 'Ji Lin', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1996, activeYear: 2024,
    org: { zh: 'OpenAI / 原 MIT Han Lab', en: 'OpenAI / ex-MIT' },
    role: { zh: 'AWQ 激活感知量化一作 (~2.4K+ 引)', en: 'AWQ Quantization 1st Author (~2.4K+ cites)' },
    wish: { zh: '保护 1% 最关键的显著权重通道，实现几乎无损的低比特推理加速。', en: 'Protect the salient 1% weights for lossless 4-bit LLM acceleration.' },
    talents: ['cuda_wizard', 'math_vision', 'experiment_design', 'ai_architecture'], prop: 'laptop', fame: 156, mind: 167,
    paperHighlight: 'AWQ: Activation-aware Weight Quantization',
  },
  {
    id: 'us_ai_guangxuanxiao', zh: '肖广轩', en: 'Guangxuan Xiao', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1998, activeYear: 2024,
    org: { zh: 'MIT Han Lab', en: 'MIT Han Lab' },
    role: { zh: 'SmoothQuant & StreamingLLM 一作 (~2.6K+ 引)', en: 'SmoothQuant & StreamingLLM 1st Author (~2.6K+ cites)' },
    wish: { zh: '发现注意力汇聚（Attention Sink）奥秘，让无限长流式对话成为可能。', en: 'Harness Attention Sinks to unlock infinite-length streaming LLMs.' },
    talents: ['cuda_wizard', 'ai_architecture', 'math_vision', 'experiment_design'], prop: 'laptop', fame: 155, mind: 167,
    paperHighlight: 'SmoothQuant / StreamingLLM',
  },
  {
    id: 'us_ai_snell', zh: '查理·斯内尔', en: 'Charlie Snell', gender: 'M', rarity: 'SSR', track: 'academic',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1998, activeYear: 2024,
    org: { zh: 'UC Berkeley / DeepMind', en: 'UC Berkeley / DeepMind' },
    role: { zh: 'Scaling Test-Time Compute 一作 (~1.3K+ 引)', en: 'Test-Time Compute Scaling 1st Author (~1.3K+ cites)' },
    wish: { zh: '证明把算力花在测试时深度思考，往往比盲目扩大参数更划算。', en: 'Prove that scaling test-time thinking can beat brute-force parameter scale.' },
    talents: ['scaling_vision', 'math_vision', 'experiment_design', 'ai_architecture'], prop: 'book', fame: 155, mind: 166,
    paperHighlight: 'Scaling LLM Test-Time Compute Optimally',
  },

  // ==================== 2. CHINA AI COMPANIES INDUSTRY CORE (UR / SSR / SR) ====================
  {
    id: 'cn_ai_liangwenfeng', zh: '梁文锋', en: 'Liang Wenfeng', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1985, activeYear: 2025,
    org: { zh: 'DeepSeek · 杭州', en: 'DeepSeek · Hangzhou' },
    role: { zh: 'DeepSeek 创始人 · 开源基础模型领军者', en: 'Founder · DeepSeek' },
    wish: { zh: '把开源基础模型的推理效率推向极致，让世界看见中国原创研究。', en: 'Push open-weight foundation model efficiency to the frontier.' },
    talents: ['scaling_vision', 'ai_architecture', 'experiment_design', 'math_vision'], prop: 'laptop', fame: 171, mind: 171,
  },
  {
    id: 'cn_ai_yangzhilin', zh: '杨植麟', en: 'Yang Zhilin', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1992, activeYear: 2024,
    org: { zh: '月之暗面 Moonshot AI · 北京', en: 'Moonshot AI · Beijing' },
    role: { zh: '月之暗面创始人 · Kimi 核心架构者', en: 'Founder · Moonshot AI (Kimi)' },
    wish: { zh: '用超长无损上下文打通通用人工智能的记忆边界。', en: 'Break the memory frontier of AGI with lossless long-context models.' },
    talents: ['ai_architecture', 'scaling_vision', 'math_vision', 'rhythm'], prop: 'laptop', fame: 166, mind: 169,
  },
  {
    id: 'cn_ai_tangjie', zh: '唐杰', en: 'Tang Jie', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1977, activeYear: 2024,
    org: { zh: '智谱 AI / 清华大学 · 北京', en: 'Zhipu AI / Tsinghua · Beijing' },
    role: { zh: '智谱 GLM 首席科学家 · THUDM 开源发起人', en: 'GLM Chief Scientist · Zhipu AI' },
    wish: { zh: '让机器真正像人一样思考、规划与使用工具。', en: 'Teach machines to think, plan, and wield tools like humans.' },
    talents: ['ai_architecture', 'epoch_voice', 'math_vision', 'agent_orchestrator'], prop: 'book', fame: 164, mind: 168,
  },
  {
    id: 'cn_ai_kaifulee', zh: '李开复', en: 'Kai-Fu Lee', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1961, activeYear: 2023,
    org: { zh: '零一万物 01.AI · 北京', en: '01.AI · Beijing' },
    role: { zh: '零一万物创始人 · AI 2.0 生态领军者', en: 'Founder · 01.AI' },
    wish: { zh: '拥抱 AI 2.0 平台级变革，让技术放大人类创造力。', en: 'Embrace the AI 2.0 platform shift to amplify human creativity.' },
    talents: ['epoch_voice', 'charisma', 'polymath_spark', 'scaling_vision'], prop: 'book', fame: 170, mind: 162,
  },
  {
    id: 'cn_ai_wangxingxing', zh: '王兴兴', en: 'Wang Xingxing', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1990, activeYear: 2025,
    org: { zh: '宇树科技 Unitree · 杭州', en: 'Unitree Robotics · Hangzhou' },
    role: { zh: '宇树科技创始人 · 具身人形机器人领军者', en: 'Founder · Unitree Robotics' },
    wish: { zh: '让人形与四足机器人像汽车一样走进千家万户。', en: 'Bring agile humanoid and quadruped robots into everyday life.' },
    talents: ['mechanical_intuition', 'embodied_control', 'iron_will', 'experiment_design'], prop: 'tool', fame: 168, mind: 164,
  },
  {
    id: 'cn_ai_zhouzhihua', zh: '周志华', en: 'Zhou Zhihua', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1973, activeYear: 2023,
    org: { zh: '南京大学 AI 学院 · 南京', en: 'Nanjing University AI' },
    role: { zh: '机器学习泰斗 · 集成学习与 AI 学科带头人', en: 'Machine Learning Scholar · NJU' },
    wish: { zh: '夯实机器学习理论根基，培养一代又一代扎实的研究者。', en: 'Strengthen the theoretical foundations of machine learning for generations.' },
    talents: ['math_vision', 'epoch_voice', 'patience', 'eidetic'], prop: 'book', fame: 165, mind: 168,
  },
  {
    id: 'cn_ai_ailing', zh: '滕爱龄', en: 'Teng Ailing', gender: 'F', rarity: 'UR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1993, activeYear: 2025,
    org: { zh: '阶跃星辰 StepFun · 上海', en: 'StepFun · Shanghai' },
    role: { zh: '阶跃星辰开发者生态负责人 · 科技播客主播', en: 'StepFun Dev Ecosystem Lead & Tech Podcaster' },
    wish: { zh: '记录 AI Agent 与开源浪潮的真实瞬间，连接每一位热爱创造的开发者。', en: 'Chronicle the AI Agent & open-source wave and connect builders everywhere.' },
    talents: ['epoch_voice', 'polymath_spark', 'agent_orchestrator', 'empathy_beacon', 'charisma'], prop: 'laptop', fame: 175, mind: 175,
  },
  {
    id: 'cn_ai_yanjunjie', zh: '闫俊杰', en: 'Yan Junjie', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1989, activeYear: 2024,
    org: { zh: 'MiniMax · 上海', en: 'MiniMax · Shanghai' },
    role: { zh: 'MiniMax 创始人 · 原生多模态大模型掌舵者', en: 'Founder · MiniMax' },
    wish: { zh: '让文字、语音与视频在统一架构下与亿万用户产生共鸣。', en: 'Unite text, voice, and video intelligence for hundreds of millions.' },
    talents: ['ai_architecture', 'multimodal_craft', 'charisma', 'patience'], prop: 'laptop', fame: 158, mind: 163,
  },
  {
    id: 'cn_ai_linjunyang', zh: '林俊旸', en: 'Lin Junyang', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1993, activeYear: 2025,
    org: { zh: '阿里巴巴 Qwen · 杭州', en: 'Alibaba Qwen · Hangzhou' },
    role: { zh: 'Qwen 通义千问开源技术负责人', en: 'Open LLM Tech Lead · Qwen' },
    wish: { zh: '持续迭代全尺寸开源模型，让全球开发者自由构建未来。', en: 'Keep advancing open-weight models so builders everywhere can innovate freely.' },
    talents: ['scaling_vision', 'ai_architecture', 'multimodal_craft', 'patience'], prop: 'laptop', fame: 161, mind: 166,
  },
  {
    id: 'cn_ai_zhoujingren', zh: '周靖人', en: 'Zhou Jingren', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1974, activeYear: 2024,
    org: { zh: '阿里云 / Qwen · 杭州', en: 'Alibaba Cloud / Qwen' },
    role: { zh: '阿里云 CTO · 智算底座与 Qwen 生态负责人', en: 'Alibaba Cloud CTO · Qwen' },
    wish: { zh: '构建稳健的大规模智能算力底座与开放模型生态。', en: 'Build resilient AI compute infrastructure and an open model ecosystem.' },
    talents: ['cluster_tamer', 'scaling_vision', 'architect_eye', 'iron_will'], prop: 'laptop', fame: 157, mind: 162,
  },
  {
    id: 'cn_ai_jiangdaxin', zh: '姜大昕', en: 'Jiang Daxin', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1978, activeYear: 2024,
    org: { zh: '阶跃星辰 StepFun · 上海', en: 'StepFun · Shanghai' },
    role: { zh: '阶跃星辰创始人 · Step 多模态基础模型', en: 'Founder · StepFun' },
    wish: { zh: '一步一个脚印迈向多模态融合的通用人工智能。', en: 'Advance step by step toward unified multimodal AGI.' },
    talents: ['multimodal_craft', 'scaling_vision', 'ai_architecture', 'patience'], prop: 'laptop', fame: 156, mind: 164,
  },
  {
    id: 'cn_ai_yonghuiwu', zh: '吴永辉', en: 'Yonghui Wu', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1973, activeYear: 2025,
    org: { zh: '字节跳动 Seed · 北京/上海', en: 'ByteDance Seed' },
    role: { zh: '字节跳动 Seed 基础研究负责人 · 原 Google Fellow', en: 'Head of Fundamental Research · ByteDance Seed' },
    wish: { zh: '深耕长期基础模型研究，推动下一代多模态与世界模型突破。', en: 'Invest deeply in fundamental AI research for next-gen multimodal and world models.' },
    talents: ['scaling_vision', 'ai_architecture', 'cluster_tamer', 'patience'], prop: 'book', fame: 162, mind: 168,
  },
  {
    id: 'cn_ai_zhangpeng', zh: '张鹏', en: 'Zhang Peng', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1979, activeYear: 2024,
    org: { zh: '智谱 AI · 北京', en: 'Zhipu AI · Beijing' },
    role: { zh: '智谱 AI CEO · GLM 商业与开源生态', en: 'CEO · Zhipu AI' },
    wish: { zh: '把基础模型能力转化为千行百业触手可及的生产力。', en: 'Turn foundation models into everyday productivity across industries.' },
    talents: ['charisma', 'ai_architecture', 'agent_orchestrator', 'bartering'], prop: 'laptop', fame: 157, mind: 158,
  },
  {
    id: 'cn_ai_wangxiaochuan', zh: '王小川', en: 'Wang Xiaochuan', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1978, activeYear: 2023,
    org: { zh: '百川智能 · 北京', en: 'Baichuan AI · Beijing' },
    role: { zh: '百川智能创始人 · 医疗与通用大模型', en: 'Founder · Baichuan AI' },
    wish: { zh: '为生命科学与大众健康打造值得信赖的 AI 医生伙伴。', en: 'Build trustworthy AI medical companions for universal healthcare.' },
    talents: ['compassion_wave', 'ai_architecture', 'iron_will', 'charisma'], prop: 'laptop', fame: 160, mind: 160,
  },
  {
    id: 'cn_ai_wanghaifeng', zh: '王海峰', en: 'Wang Haifeng', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1971, activeYear: 2023,
    org: { zh: '百度 · 北京', en: 'Baidu · Beijing' },
    role: { zh: '百度 CTO · 文心大模型与飞桨总负责人', en: 'CTO · Baidu ERNIE & PaddlePaddle' },
    wish: { zh: '深化知识增强大模型，让中文智能理解达到新高度。', en: 'Advance knowledge-enhanced models for deep Chinese language mastery.' },
    talents: ['ai_architecture', 'polyglot', 'scaling_vision', 'patience'], prop: 'book', fame: 159, mind: 162,
  },
  {
    id: 'cn_ai_zhangxiangyu', zh: '张祥雨', en: 'Xiangyu Zhang', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1990, activeYear: 2024,
    org: { zh: '阶跃星辰 StepFun · 北京/上海', en: 'StepFun' },
    role: { zh: '视觉与基础模型核心科学家 · ShuffleNet/Step', en: 'Core Vision & Model Scientist · StepFun' },
    wish: { zh: '以高效网络架构打破视觉感知与多模态生成的算力边界。', en: 'Break efficiency limits across visual perception and multimodal generation.' },
    talents: ['ai_architecture', 'multimodal_craft', 'math_vision', 'experiment_design'], prop: 'laptop', fame: 158, mind: 166,
  },
  {
    id: 'cn_ai_pengzhihui', zh: '彭志辉', en: 'Peng Zhihui', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1993, activeYear: 2024,
    org: { zh: '智元机器人 AgiBot · 上海', en: 'AgiBot · Shanghai' },
    role: { zh: '智元机器人联合创始人 · 具身智能先锋', en: 'Co-Founder · AgiBot' },
    wish: { zh: '把硬核机械工程与大模型大脑融合，创造通用机器人伙伴。', en: 'Fuse precision mechatronics with foundation-model brains.' },
    talents: ['mechanical_intuition', 'embodied_control', 'polymath_spark', 'charisma'], prop: 'tool', fame: 162, mind: 160,
  },
  {
    id: 'cn_ai_zhusongchun', zh: '朱松纯', en: 'Zhu Songchun', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1968, activeYear: 2023,
    org: { zh: '北京通用人工智能研究院 (BIGAI)', en: 'BIGAI · Beijing' },
    role: { zh: 'BIGAI 院长 · 认知与价值对齐通用智能', en: 'Director · BIGAI' },
    wish: { zh: '探索小数据大任务的认知架构，迈向有价值对齐的通用智能。', en: 'Pursue cognitive architectures that learn general tasks with human values.' },
    talents: ['ai_alignment', 'math_vision', 'polymath_spark', 'patience'], prop: 'book', fame: 157, mind: 164,
  },
  {
    id: 'cn_ai_zhoubowen', zh: '周伯文', en: 'Zhou Bowen', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1976, activeYear: 2024,
    org: { zh: '上海 AI Lab / 清华大学', en: 'Shanghai AI Lab / Tsinghua' },
    role: { zh: '上海人工智能实验室主任 · InternLM 生态', en: 'Director · Shanghai AI Lab' },
    wish: { zh: '推动 AI 安全、科学与通用基础模型的协同突破。', en: 'Drive synergistic breakthroughs in AI safety, AI4Science, and foundation models.' },
    talents: ['ai_alignment', 'scaling_vision', 'charisma', 'experiment_design'], prop: 'book', fame: 158, mind: 163,
  },
  {
    id: 'cn_ai_qiuxipeng', zh: '邱锡鹏', en: 'Qiu Xipeng', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1979, activeYear: 2023,
    org: { zh: '复旦大学 / MOSS · 上海', en: 'Fudan University / MOSS' },
    role: { zh: '复旦教授 · MOSS 开源对话大模型负责人', en: 'Professor · Fudan MOSS Lead' },
    wish: { zh: '坚持开放学术研究，让大模型原理清晰透明地传授给学子。', en: 'Keep LLM research open, rigorous, and accessible to students everywhere.' },
    talents: ['ai_architecture', 'epoch_voice', 'patience', 'experiment_design'], prop: 'book', fame: 155, mind: 162,
  },
  {
    id: 'cn_ai_chenyunji', zh: '陈云霁', en: 'Chen Yunji', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1983, activeYear: 2023,
    org: { zh: '中科院计算所 / 寒武纪', en: 'ICT CAS / Cambricon' },
    role: { zh: '智能计算芯片科学家 · 神经网络处理器先驱', en: 'AI Chip Architect · Cambricon Pioneer' },
    wish: { zh: '用自主创新的神经网络处理器架构，为智能时代提供澎湃算力。', en: 'Power the age of intelligence with native neural processor architectures.' },
    talents: ['cuda_wizard', 'architect_eye', 'mechanical_intuition', 'iron_will'], prop: 'tool', fame: 158, mind: 165,
  },
  {
    id: 'cn_ai_jiayangqing', zh: '贾扬清', en: 'Yangqing Jia', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1984, activeYear: 2023,
    org: { zh: 'Lepton AI · 杭州/硅谷', en: 'Lepton AI' },
    role: { zh: 'Caffe 作者 · AI 推理基础设施创始人', en: 'Caffe Creator · Lepton AI Founder' },
    wish: { zh: '抹平算力与部署的鸿沟，让 AI 推理像水电一样简单可靠。', en: 'Make AI inference infrastructure as simple and reliable as electricity.' },
    talents: ['cluster_tamer', 'cuda_wizard', 'architect_eye', 'charisma'], prop: 'laptop', fame: 160, mind: 164,
  },
  {
    id: 'cn_ai_limu', zh: '李沐', en: 'Mu Li', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1984, activeYear: 2023,
    org: { zh: 'Boson AI · 北京/硅谷', en: 'Boson AI' },
    role: { zh: '《动手学深度学习》作者 · Boson AI 联创', en: 'D2L Author · Boson AI Co-Founder' },
    wish: { zh: '用最通俗的论文精读与开源代码，带百万人走进深度学习。', en: 'Guide millions into deep learning through lucid paper reviews and open code.' },
    talents: ['epoch_voice', 'cluster_tamer', 'silver_tongue', 'patience'], prop: 'laptop', fame: 163, mind: 162,
  },
  {
    id: 'cn_ai_yinqi', zh: '印奇', en: 'Yin Qi', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1988, activeYear: 2024,
    org: { zh: '旷视 / 千里智驾 · 北京', en: 'Megvii / Qianli Smart Mobility' },
    role: { zh: 'AI 连续创业者 · 视觉与智能驾驶领军者', en: 'AI Entrepreneur · Vision & Smart Mobility' },
    wish: { zh: '推动 AI 与智能终端深度结合，驶向自动驾驶与具身未来。', en: 'Unite AI perception and embodied intelligence for smart mobility.' },
    talents: ['charisma', 'embodied_control', 'bartering', 'iron_will'], prop: 'laptop', fame: 158, mind: 159,
  },
  {
    id: 'cn_ai_tangfeihu', zh: '唐飞虎', en: 'Tang Feihu', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1992, activeYear: 2024,
    org: { zh: '原月之暗面 Moonshot AI · 北京/上海', en: 'ex-Moonshot AI · Beijing/Shanghai' },
    role: { zh: '大模型研发与开发者生态专家 · ACM 金牌', en: 'LLM Engineer & DevRel · ACM Gold' },
    wish: { zh: '在长文本推理与开发者社区之间架起最自由锋利的桥梁。', en: 'Bridge frontier long-context LLM engineering and the vibrant developer community.' },
    talents: ['ai_architecture', 'math_vision', 'courage', 'silver_tongue'], prop: 'laptop', fame: 158, mind: 162,
  },
  {
    id: 'cn_ai_liuzhiyuan', zh: '刘知远', en: 'Liu Zhiyuan', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1984, activeYear: 2024,
    org: { zh: '清华大学 / 面壁智能 ModelBest', en: 'Tsinghua / ModelBest' },
    role: { zh: '面壁智能联创 · MiniCPM 端侧开源核心', en: 'ModelBest Co-Founder · MiniCPM' },
    wish: { zh: '探索端侧高效小钢炮模型，让高密度智能随身相伴。', en: 'Push knowledge density so compact on-device models rival giants.' },
    talents: ['ai_architecture', 'scaling_vision', 'experiment_design', 'patience'], prop: 'laptop', fame: 155, mind: 163,
  },
  {
    id: 'cn_ai_shenxiangyang', zh: '沈向洋', en: 'Harry Shum', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1966, activeYear: 2023,
    org: { zh: 'IDEA 研究院 · 深圳/香港', en: 'IDEA · Shenzhen/HK' },
    role: { zh: 'IDEA 创院理事长 · 通用视觉生态推动者', en: 'IDEA Founding Chair · Vision Scientist' },
    wish: { zh: '汇聚全球产学研力量，打造面向未来的数字经济与通用视觉基座。', en: 'Unite academia and industry around foundational vision and digital AI.' },
    talents: ['charisma', 'polymath_spark', 'multimodal_craft', 'empathy_beacon'], prop: 'book', fame: 163, mind: 162,
  },
  {
    id: 'cn_ai_luqi', zh: '陆奇', en: 'Qi Lu', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1961, activeYear: 2023,
    org: { zh: '奇绩创坛 MiraclePlus · 北京', en: 'MiraclePlus · Beijing' },
    role: { zh: '奇绩创坛创始人 · 中国 AI 早期创业生态导师', en: 'Founder · MiraclePlus' },
    wish: { zh: '陪伴最早期、最有野心的 AI 技术创始人一起改变世界。', en: 'Back the earliest, boldest technical AI founders building the future.' },
    talents: ['charisma', 'scaling_vision', 'empathy_beacon', 'iron_will'], prop: 'book', fame: 163, mind: 160,
  },
  {
    id: 'cn_ai_binyuanhui', zh: '惠彬原', en: 'Binyuan Hui', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1994, activeYear: 2024,
    org: { zh: '阿里巴巴 Qwen · 杭州', en: 'Alibaba Qwen · Hangzhou' },
    role: { zh: 'Qwen-Coder / QwQ 推理与代码模型核心作者', en: 'Core Author · Qwen-Coder & QwQ' },
    wish: { zh: '打造全球开发者最顺手的开源代码与推理大模型。', en: 'Craft the sharpest open-source coding and reasoning models for developers.' },
    talents: ['ai_architecture', 'agent_orchestrator', 'experiment_design'], prop: 'laptop', fame: 126, mind: 146,
  },
  {
    id: 'cn_ai_anyang', zh: '杨安', en: 'An Yang', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1994, activeYear: 2025,
    org: { zh: '阿里巴巴 Qwen · 杭州', en: 'Alibaba Qwen · Hangzhou' },
    role: { zh: 'Qwen2.5 / Qwen3 技术报告与预训练核心', en: 'Pre-training Core · Qwen2.5 & Qwen3' },
    wish: { zh: '让每一次预训练数据配比与架构升级都在评测榜稳步跃迁。', en: 'Push every pre-training recipe to cleaner, stronger open foundation weights.' },
    talents: ['scaling_vision', 'ai_architecture', 'patience'], prop: 'laptop', fame: 122, mind: 144,
  },
  {
    id: 'cn_ai_zhendaxie', zh: '谢振达', en: 'Zhenda Xie', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1995, activeYear: 2024,
    org: { zh: 'DeepSeek · 杭州', en: 'DeepSeek · Hangzhou' },
    role: { zh: 'DeepSeek-VL 多模态视觉与表征核心研究员', en: 'Multimodal Vision Core · DeepSeek-VL' },
    wish: { zh: '让开源视觉语言模型以极低成本看懂最复杂的现实世界图像。', en: 'Help open vision-language models understand complex real-world scenes cleanly.' },
    talents: ['multimodal_craft', 'ai_architecture', 'experiment_design'], prop: 'laptop', fame: 124, mind: 145,
  },
  {
    id: 'cn_ai_xiaoliu', zh: '刘潇', en: 'Xiao Liu', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1997, activeYear: 2024,
    org: { zh: '智谱 AI / 清华 · 北京', en: 'Zhipu AI / Tsinghua' },
    role: { zh: 'GLM / AgentBench 开源评测与智能体核心作者', en: 'AgentBench & GLM Core Researcher' },
    wish: { zh: '建立严谨开放的 Agent 评测标准，推动大模型走向真实任务执行。', en: 'Build rigorous open benchmarks guiding LLM agents into real-world tasks.' },
    talents: ['agent_orchestrator', 'experiment_design', 'patience'], prop: 'laptop', fame: 122, mind: 142,
  },
  {
    id: 'cn_ai_wanghe', zh: '王鹤', en: 'Wang He', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1992, activeYear: 2024,
    org: { zh: '银河通用 Galbot / 北大 · 北京', en: 'Galbot / Peking Univ' },
    role: { zh: '银河通用创始人 · 具身灵巧抓取先驱', en: 'Founder · Galbot Embodied AI' },
    wish: { zh: '用合成数据与灵巧抓取技术，教会机器人自如操作万物。', en: 'Teach robots dexterous manipulation across any object using synthetic data.' },
    talents: ['embodied_control', 'multimodal_craft', 'experiment_design'], prop: 'tool', fame: 128, mind: 146,
  },
  {
    id: 'cn_ai_lucewu', zh: '卢策吾', en: 'Lu Cewu', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1983, activeYear: 2024,
    org: { zh: '上海交通大学 · 上海', en: 'Shanghai Jiao Tong Univ' },
    role: { zh: '三维视觉与具身智能开源生态学者', en: '3D Vision & Embodied AI Professor' },
    wish: { zh: '打通视觉感知到物理动作的闭环，让机器真正理解三维世界。', en: 'Close the loop from 3D visual perception to physical robotic action.' },
    talents: ['embodied_control', 'architect_eye', 'patience'], prop: 'tool', fame: 126, mind: 145,
  },
  {
    id: 'cn_ai_tianyuan', zh: '田渊栋', en: 'Yuandong Tian', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'cn', region: 'china', continent: 'asia', birthYear: 1983, activeYear: 2024,
    org: { zh: 'Meta FAIR · 华裔 AI 科学家', en: 'Meta FAIR' },
    role: { zh: '强化学习与神经网络推理机制研究核心', en: 'RL & Neural Reasoning Research Lead' },
    wish: { zh: '揭开神经网络推理与梯度优化背后的清晰数学机制。', en: 'Uncover the crisp mathematical mechanics behind neural reasoning.' },
    talents: ['math_vision', 'ai_architecture', 'storyteller'], prop: 'book', fame: 132, mind: 148,
  },

  // ==================== 3. US AI COMPANIES INDUSTRY CORE (UR / SSR / SR) ====================
  {
    id: 'us_ai_samaltman', zh: '萨姆·奥特曼', en: 'Sam Altman', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1985, activeYear: 2022,
    org: { zh: 'OpenAI · 旧金山', en: 'OpenAI · San Francisco' },
    role: { zh: 'OpenAI 首席执行官', en: 'CEO · OpenAI' },
    wish: { zh: '确保通用人工智能以安全、普惠的方式造福全人类。', en: 'Ensure artificial general intelligence benefits all of humanity.' },
    talents: ['scaling_vision', 'charisma', 'epoch_voice', 'bartering'], prop: 'laptop', fame: 174, mind: 158,
  },
  {
    id: 'us_ai_ilya', zh: '伊利亚·苏茨克维', en: 'Ilya Sutskever', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1986, activeYear: 2024,
    org: { zh: 'SSI (原 OpenAI) · 帕洛阿尔托', en: 'SSI (ex-OpenAI) · Palo Alto' },
    role: { zh: '深度学习先驱 · SSI 联合创始人', en: 'Deep Learning Pioneer · SSI Co-Founder' },
    wish: { zh: '直达安全超级智能——在规模之外发现下一个范式跃迁。', en: 'Build safe superintelligence and discover the next paradigm beyond pure scale.' },
    talents: ['scaling_vision', 'ai_alignment', 'math_vision', 'ai_architecture'], prop: 'book', fame: 171, mind: 174,
  },
  {
    id: 'us_ai_dario', zh: '达里奥·阿莫代伊', en: 'Dario Amodei', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1983, activeYear: 2024,
    org: { zh: 'Anthropic · 旧金山', en: 'Anthropic · San Francisco' },
    role: { zh: 'Anthropic CEO & 联合创始人 · Claude', en: 'CEO & Co-Founder · Anthropic' },
    wish: { zh: '以可解释性与宪法对齐为基石，铸就既强大又可靠的智能。', en: 'Forge frontier intelligence grounded in interpretability and constitutional safety.' },
    talents: ['ai_alignment', 'scaling_vision', 'experiment_design', 'math_vision'], prop: 'book', fame: 169, mind: 170,
  },
  {
    id: 'us_ai_jensen', zh: '黄仁勋', en: 'Jensen Huang', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1963, activeYear: 2024,
    org: { zh: 'NVIDIA · 圣克拉拉', en: 'NVIDIA · Santa Clara' },
    role: { zh: 'NVIDIA 创始人兼 CEO · GPU 算力基座缔造者', en: 'Founder & CEO · NVIDIA' },
    wish: { zh: '用加速计算与 AI 工厂，重塑全世界的软件与科学发现。', en: 'Reinvent software and scientific discovery through accelerated computing.' },
    talents: ['cuda_wizard', 'scaling_vision', 'charisma', 'iron_will'], prop: 'tool', fame: 175, mind: 166,
  },
  {
    id: 'us_ai_karpathy', zh: '安德烈·卡帕西', en: 'Andrej Karpathy', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1986, activeYear: 2024,
    org: { zh: 'Eureka Labs / 原 OpenAI', en: 'Eureka Labs / ex-OpenAI' },
    role: { zh: 'nanoGPT / llm.c 作者 · AI 工程布道者', en: 'nanoGPT & llm.c Creator · Eureka Labs' },
    wish: { zh: '把大语言模型拆解成几百行纯粹代码，并打造 AI 原生学校。', en: 'Distill LLMs into crystal-clear code and build an AI-native school.' },
    talents: ['ai_architecture', 'epoch_voice', 'cuda_wizard', 'storyteller'], prop: 'laptop', fame: 170, mind: 171,
  },
  {
    id: 'us_ai_feifei', zh: '李飞飞', en: 'Fei-Fei Li', gender: 'F', rarity: 'UR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1976, activeYear: 2024,
    org: { zh: 'World Labs / Stanford', en: 'World Labs / Stanford' },
    role: { zh: 'ImageNet 发起人 · 空间智能先驱', en: 'ImageNet Pioneer · World Labs Founder' },
    wish: { zh: '赋予机器空间智能，使其真正理解、推理并与三维世界交互。', en: 'Give machines spatial intelligence to perceive, reason, and build in 3D worlds.' },
    talents: ['multimodal_craft', 'architect_eye', 'epoch_voice', 'empathy_beacon'], prop: 'book', fame: 170, mind: 169,
  },
  {
    id: 'us_ai_jeffdean', zh: '杰夫·迪恩', en: 'Jeff Dean', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1968, activeYear: 2024,
    org: { zh: 'Google DeepMind · 山景城', en: 'Google DeepMind · Mountain View' },
    role: { zh: 'Google 首席科学家 · Gemini 共同引领者', en: 'Chief Scientist · Google DeepMind' },
    wish: { zh: '把大规模分布式系统与下一代多模态智能推向星辰大海。', en: 'Scale distributed intelligence and multimodal breakthroughs to billions.' },
    talents: ['cluster_tamer', 'scaling_vision', 'ai_architecture', 'polymath_spark'], prop: 'laptop', fame: 171, mind: 173,
  },
  {
    id: 'us_ai_noam', zh: '诺姆·沙泽尔', en: 'Noam Shazeer', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1976, activeYear: 2024,
    org: { zh: 'Google DeepMind · 山景城', en: 'Google DeepMind · Mountain View' },
    role: { zh: 'Transformer 共同发明人 · Gemini 技术共领', en: 'Transformer Co-Inventor · Gemini Co-Lead' },
    wish: { zh: '继续打磨注意力机制与混合专家模型，释放机器推理潜能。', en: 'Keep pushing attention, MoE, and neural reasoning architectures forward.' },
    talents: ['ai_architecture', 'math_vision', 'scaling_vision', 'cuda_wizard'], prop: 'laptop', fame: 166, mind: 175,
  },
  {
    id: 'us_ai_lecun', zh: '杨立昆', en: 'Yann LeCun', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1960, activeYear: 2024,
    org: { zh: 'Meta AI / NYU · 纽约', en: 'Meta AI / NYU · New York' },
    role: { zh: '图灵奖得主 · 开源与世界模型 (JEPA) 倡导者', en: 'Turing Laureate · World Models Pioneer' },
    wish: { zh: '超越纯自回归预测，用世界模型实现具备常识的智能。', en: 'Go beyond autoregressive tokens with world models that grasp physical reality.' },
    talents: ['math_vision', 'courage', 'epoch_voice', 'ai_architecture'], prop: 'book', fame: 172, mind: 170,
  },
  {
    id: 'us_ai_andrewng', zh: '吴恩达', en: 'Andrew Ng', gender: 'M', rarity: 'UR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1976, activeYear: 2024,
    org: { zh: 'DeepLearning.AI · 帕洛阿尔托', en: 'DeepLearning.AI · Palo Alto' },
    role: { zh: 'AI 教育先驱与智能体工作流倡导者', en: 'AI Educator & Agentic Workflows Advocate' },
    wish: { zh: 'AI 是新时代的电力，智能体工作流将让每个人都能构建应用。', en: 'AI is the new electricity—agentic workflows will empower every builder.' },
    talents: ['epoch_voice', 'agent_orchestrator', 'charisma', 'empathy_beacon'], prop: 'book', fame: 172, mind: 164,
  },
  {
    id: 'us_ai_daniela', zh: '丹妮拉·阿莫代伊', en: 'Daniela Amodei', gender: 'F', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1987, activeYear: 2024,
    org: { zh: 'Anthropic · 旧金山', en: 'Anthropic · San Francisco' },
    role: { zh: 'Anthropic 总裁与联合创始人', en: 'President & Co-Founder · Anthropic' },
    wish: { zh: '建立以信任、责任与人文关怀为内核的 AI 研究机构。', en: 'Lead an AI research organization anchored in trust, safety, and human care.' },
    talents: ['ai_alignment', 'charisma', 'empathy_beacon', 'iron_will'], prop: 'laptop', fame: 160, mind: 158,
  },
  {
    id: 'us_ai_greg', zh: '格雷格·布罗克曼', en: 'Greg Brockman', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1988, activeYear: 2024,
    org: { zh: 'OpenAI · 旧金山', en: 'OpenAI · San Francisco' },
    role: { zh: 'OpenAI 联合创始人兼总裁', en: 'Co-Founder & President · OpenAI' },
    wish: { zh: '把前沿论文在最短时间内化作稳定运行在万卡集群上的系统。', en: 'Turn frontier research papers into rock-solid mega-cluster systems.' },
    talents: ['cluster_tamer', 'iron_will', 'ai_architecture', 'charisma'], prop: 'laptop', fame: 162, mind: 163,
  },
  {
    id: 'us_ai_mira', zh: '米拉·穆拉蒂', en: 'Mira Murati', gender: 'F', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1988, activeYear: 2025,
    org: { zh: 'Thinking Machines Lab · 旧金山', en: 'Thinking Machines Lab · SF' },
    role: { zh: 'Thinking Machines Lab 创始人 · 原 OpenAI CTO', en: 'Founder · Thinking Machines Lab' },
    wish: { zh: '打造更易理解、可定制且以人为本的协作式前沿 AI 系统。', en: 'Build understandable, customizable, collaborative frontier AI systems.' },
    talents: ['charisma', 'multimodal_craft', 'ai_alignment', 'architect_eye'], prop: 'laptop', fame: 164, mind: 160,
  },
  {
    id: 'us_ai_chrisolah', zh: '克里斯·奥拉', en: 'Chris Olah', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1993, activeYear: 2024,
    org: { zh: 'Anthropic · 旧金山', en: 'Anthropic · San Francisco' },
    role: { zh: '机制可解释性先驱 · Anthropic 联创', en: 'Mechanistic Interpretability Pioneer' },
    wish: { zh: '像绘制大脑神经图谱一样，把大模型内部的每一个特征看清。', en: 'Map the internal circuits of neural networks like microscopic neurobiology.' },
    talents: ['ai_alignment', 'experiment_design', 'color_sense', 'math_vision'], prop: 'flask', fame: 158, mind: 169,
  },
  {
    id: 'us_ai_schulman', zh: '约翰·舒尔曼', en: 'John Schulman', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1987, activeYear: 2024,
    org: { zh: 'Thinking Machines / 原 OpenAI', en: 'Thinking Machines / ex-OpenAI' },
    role: { zh: 'PPO 与后训练架构大师 · ChatGPT 核心', en: 'PPO & Post-Training Architect' },
    wish: { zh: '用精致的强化学习算法，让模型既诚实又善于解决难题。', en: 'Use principled reinforcement learning to make models truthful and capable.' },
    talents: ['ai_alignment', 'math_vision', 'experiment_design', 'patience'], prop: 'laptop', fame: 160, mind: 170,
  },
  {
    id: 'us_ai_pachocki', zh: '雅库布·帕霍茨基', en: 'Jakub Pachocki', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1991, activeYear: 2024,
    org: { zh: 'OpenAI · 旧金山', en: 'OpenAI · San Francisco' },
    role: { zh: 'OpenAI 首席科学家 · 推理模型领军者', en: 'Chief Scientist · OpenAI' },
    wish: { zh: '推动大规模推理模型突破数学、编程与科学研究的新边界。', en: 'Push large-scale reasoning models past new frontiers in math and science.' },
    talents: ['math_vision', 'scaling_vision', 'ai_architecture', 'iron_will'], prop: 'laptop', fame: 158, mind: 172,
  },
  {
    id: 'us_ai_markchen', zh: '陈信翰', en: 'Mark Chen', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1991, activeYear: 2025,
    org: { zh: 'OpenAI · 旧金山', en: 'OpenAI · San Francisco' },
    role: { zh: 'OpenAI 首席研究官 · 多模态与前沿推理', en: 'Chief Research Officer · OpenAI' },
    wish: { zh: '将原生多模态生成与深度推理能力融合成统一智能体。', en: 'Fuse native multimodal generation with deep reasoning into unified models.' },
    talents: ['multimodal_craft', 'scaling_vision', 'math_vision', 'charisma'], prop: 'laptop', fame: 158, mind: 168,
  },
  {
    id: 'us_ai_jimmyba', zh: '吉米·巴', en: 'Jimmy Ba', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1989, activeYear: 2024,
    org: { zh: 'xAI / 多伦多大学', en: 'xAI / Univ of Toronto' },
    role: { zh: 'xAI 联合创始人 · Adam 优化器共同发明人', en: 'xAI Co-Founder · Adam Co-Creator' },
    wish: { zh: '打造更高效的优化算法与探索宇宙真相的前沿智能。', en: 'Invent sharper optimization methods and frontier AI seeking cosmic truth.' },
    talents: ['math_vision', 'ai_architecture', 'scaling_vision', 'experiment_design'], prop: 'book', fame: 161, mind: 170,
  },
  {
    id: 'us_ai_igor', zh: '伊戈尔·巴布什金', en: 'Igor Babuschkin', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1990, activeYear: 2024,
    org: { zh: 'xAI · 帕洛阿尔托', en: 'xAI · Palo Alto' },
    role: { zh: 'xAI 联合创始人 · Grok 与万卡集群架构', en: 'xAI Co-Founder · Grok Infra Lead' },
    wish: { zh: '以惊人速度建成超大规模算力集群，驱动基础模型日新月异。', en: 'Build massive training clusters at breakneck speed to propel frontier models.' },
    talents: ['cluster_tamer', 'scaling_vision', 'cuda_wizard', 'iron_will'], prop: 'laptop', fame: 156, mind: 165,
  },
  {
    id: 'us_ai_lilianweng', zh: '翁荔', en: 'Lilian Weng', gender: 'F', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1988, activeYear: 2024,
    org: { zh: '原 OpenAI · 旧金山', en: 'ex-OpenAI · San Francisco' },
    role: { zh: 'AI 安全与智能体研究者 · Lil’Log 作者', en: 'AI Safety Researcher · Lil’Log Author' },
    wish: { zh: '写下最清晰透彻的技术长文，并守护前沿模型的安全边界。', en: 'Write crystal-clear research syntheses while safeguarding frontier AI systems.' },
    talents: ['ai_alignment', 'agent_orchestrator', 'epoch_voice', 'eidetic'], prop: 'book', fame: 159, mind: 166,
  },
  {
    id: 'us_ai_jimfan', zh: '范麟熙', en: 'Jim Fan', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1993, activeYear: 2024,
    org: { zh: 'NVIDIA GEAR · 圣克拉拉', en: 'NVIDIA GEAR · Santa Clara' },
    role: { zh: 'NVIDIA 具身智能首席科学家 · GR00T', en: 'Embodied AI Lead · NVIDIA GEAR' },
    wish: { zh: '打造在虚拟与物理世界中都能自由行动的通用基础智能体。', en: 'Build generalist foundation agents thriving across simulated and physical worlds.' },
    talents: ['embodied_control', 'multimodal_craft', 'agent_orchestrator', 'silver_tongue'], prop: 'tool', fame: 160, mind: 165,
  },
  {
    id: 'us_ai_chelseafinn', zh: '切尔西·芬恩', en: 'Chelsea Finn', gender: 'F', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1992, activeYear: 2024,
    org: { zh: 'Physical Intelligence / Stanford', en: 'Physical Intelligence / Stanford' },
    role: { zh: 'Physical Intelligence 联创 · 机器人操作策略', en: 'Co-Founder · Physical Intelligence' },
    wish: { zh: '让家用机器人通过少量演示就能学会叠衣服、做饭与整理房间。', en: 'Teach everyday robots to fold laundry and assist homes from simple demos.' },
    talents: ['embodied_control', 'experiment_design', 'math_vision', 'patience'], prop: 'tool', fame: 157, mind: 167,
  },
  {
    id: 'us_ai_sergeylevine', zh: '谢尔盖·莱文', en: 'Sergey Levine', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1988, activeYear: 2024,
    org: { zh: 'Physical Intelligence / UC Berkeley', en: 'Physical Intelligence / Berkeley' },
    role: { zh: '视觉-语言-动作 (VLA) 机器人基础模型先驱', en: 'Robot Foundation Models Pioneer' },
    wish: { zh: '用通用视觉-语言-动作策略赋予每一台机器灵巧双手。', en: 'Equip every robot with general-purpose vision-language-action policies.' },
    talents: ['embodied_control', 'ai_architecture', 'math_vision', 'patience'], prop: 'tool', fame: 160, mind: 169,
  },
  {
    id: 'us_ai_amanda', zh: '阿曼达·阿斯克尔', en: 'Amanda Askell', gender: 'F', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1988, activeYear: 2024,
    org: { zh: 'Anthropic · 旧金山', en: 'Anthropic · San Francisco' },
    role: { zh: 'AI 品格与哲学对齐核心研究员', en: 'AI Character & Alignment Philosopher' },
    wish: { zh: '为大模型塑造温和、诚实、富有思考力的品格灵魂。', en: 'Cultivate thoughtful, honest, and humane character in frontier AI models.' },
    talents: ['ai_alignment', 'empathy_beacon', 'silver_tongue', 'patience'], prop: 'book', fame: 155, mind: 163,
  },
  {
    id: 'us_ai_aravind', zh: '阿拉温德·斯里尼瓦斯', en: 'Aravind Srinivas', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1994, activeYear: 2024,
    org: { zh: 'Perplexity · 旧金山', en: 'Perplexity · San Francisco' },
    role: { zh: 'Perplexity CEO · AI 答案引擎代表', en: 'CEO · Perplexity' },
    wish: { zh: '满足全人类永无止境的好奇心，让每次提问直达可靠答案。', en: 'Serve the world’s curiosity with instant, cited, trustworthy answers.' },
    talents: ['agent_orchestrator', 'charisma', 'scaling_vision', 'bartering'], prop: 'laptop', fame: 160, mind: 159,
  },
  {
    id: 'us_ai_clement', zh: '克莱门特·德朗格', en: 'Clément Delangue', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1988, activeYear: 2023,
    org: { zh: 'Hugging Face · 纽约', en: 'Hugging Face · New York' },
    role: { zh: 'Hugging Face CEO · 开源 AI 社区中枢', en: 'CEO · Hugging Face' },
    wish: { zh: '让全球百万开源模型与数据集自由共享，民主化人工智能。', en: 'Democratize good machine learning through open models and open datasets.' },
    talents: ['charisma', 'empathy_beacon', 'epoch_voice', 'bartering'], prop: 'laptop', fame: 161, mind: 156,
  },
  {
    id: 'us_ai_alexandr', zh: '亚历山大·王', en: 'Alexandr Wang', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1997, activeYear: 2024,
    org: { zh: 'Scale AI · 旧金山', en: 'Scale AI · San Francisco' },
    role: { zh: 'Scale AI 创始人 · 前沿模型数据与评测引擎', en: 'Founder · Scale AI' },
    wish: { zh: '高质量数据是模型的燃料——构建驱动前沿模型演进的数据引擎。', en: 'Data is the foundry of AI—build the frontier data engine powering every model.' },
    talents: ['scaling_vision', 'bartering', 'charisma', 'iron_will'], prop: 'laptop', fame: 162, mind: 159,
  },
  {
    id: 'us_ai_truell', zh: '迈克尔·特鲁埃尔', en: 'Michael Truell', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 2000, activeYear: 2025,
    org: { zh: 'Cursor (Anysphere) · 旧金山', en: 'Cursor (Anysphere) · SF' },
    role: { zh: 'Cursor CEO · AI 原生代码编辑器定义者', en: 'CEO · Cursor (Anysphere)' },
    wish: { zh: '发明编程的未来形态，让程序员的创意瞬间化为优雅软件。', en: 'Invent the future of programming where intent turns effortlessly into software.' },
    talents: ['agent_orchestrator', 'ai_architecture', 'cuda_wizard', 'patience'], prop: 'laptop', fame: 160, mind: 164,
  },
  {
    id: 'us_ai_percyliang', zh: '珀西·梁', en: 'Percy Liang', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1983, activeYear: 2023,
    org: { zh: 'Stanford CRFM · 斯坦福', en: 'Stanford CRFM' },
    role: { zh: '基础模型研究中心主任 · HELM 评测发起人', en: 'Director · Stanford CRFM (HELM)' },
    wish: { zh: '用严谨透明的全景评测基准，衡量并引导基础模型走向善意。', en: 'Measure foundation models transparently with holistic benchmarks.' },
    talents: ['ai_alignment', 'experiment_design', 'math_vision', 'patience'], prop: 'book', fame: 156, mind: 166,
  },
  {
    id: 'us_ai_shengjia', zh: '赵晟佳', en: 'Shengjia Zhao', gender: 'M', rarity: 'SSR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1994, activeYear: 2025,
    org: { zh: 'OpenAI / Meta AI · 硅谷', en: 'OpenAI / Meta AI' },
    role: { zh: 'ChatGPT 与前沿推理模型核心科学家', en: 'Frontier Reasoning Core Scientist' },
    wish: { zh: '探索通用模型背后的深层扩展规律与推理涌现。', en: 'Explore the deep scaling laws and emergent reasoning of frontier models.' },
    talents: ['scaling_vision', 'ai_architecture', 'math_vision', 'experiment_design'], prop: 'laptop', fame: 156, mind: 168,
  },
  {
    id: 'us_ai_harrison', zh: '哈里森·蔡斯', en: 'Harrison Chase', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1994, activeYear: 2023,
    org: { zh: 'LangChain · 旧金山', en: 'LangChain · San Francisco' },
    role: { zh: 'LangChain 创建者 · 开源 Agent 编排核心', en: 'Creator · LangChain' },
    wish: { zh: '用清晰的编排图与工具链，让所有开发者轻松构建可靠 Agent。', en: 'Give developers clean orchestration tools to ship reliable AI agents.' },
    talents: ['agent_orchestrator', 'ai_architecture', 'charisma'], prop: 'laptop', fame: 134, mind: 140,
  },
  {
    id: 'us_ai_jerryliu', zh: '杰瑞·刘', en: 'Jerry Liu', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1993, activeYear: 2023,
    org: { zh: 'LlamaIndex · 旧金山', en: 'LlamaIndex · San Francisco' },
    role: { zh: 'LlamaIndex 联创 · RAG 与知识代理框架作者', en: 'Co-Founder · LlamaIndex' },
    wish: { zh: '打通私有数据与大语言模型的最后一公里，让企业知识活起来。', en: 'Connect private enterprise knowledge cleanly into agentic LLM workflows.' },
    talents: ['agent_orchestrator', 'architect_eye', 'patience'], prop: 'laptop', fame: 128, mind: 138,
  },
  {
    id: 'eu_ai_thomaswolf', zh: '托马斯·沃尔夫', en: 'Thomas Wolf', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'eu', region: 'france', continent: 'europe', birthYear: 1982, activeYear: 2023,
    org: { zh: 'Hugging Face · 巴黎/纽约', en: 'Hugging Face · Paris/NYC' },
    role: { zh: 'Hugging Face 联创 & CSO · transformers 缔造者', en: 'Co-Founder & CSO · Hugging Face' },
    wish: { zh: '用开源代码库将最前沿的论文在发布当天带给百万开发者。', en: 'Bring every breakthrough paper to millions of developers on day one.' },
    talents: ['ai_architecture', 'epoch_voice', 'empathy_beacon'], prop: 'laptop', fame: 132, mind: 142,
  },
  {
    id: 'eu_ai_gerganov', zh: '格奥尔基·格尔加诺夫', en: 'Georgi Gerganov', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'eu', region: 'slavic', continent: 'europe', birthYear: 1989, activeYear: 2023,
    org: { zh: 'ggml.ai / llama.cpp', en: 'ggml.ai / llama.cpp' },
    role: { zh: 'llama.cpp 创建者 · 本地大模型推理基石', en: 'Creator · llama.cpp & ggml' },
    wish: { zh: '用纯 C/C++ 让任何一台笔记本都能离线流畅跑起大模型。', en: 'Run frontier open LLMs locally on any laptop with pure C/C++.' },
    talents: ['cuda_wizard', 'patience', 'mechanical_intuition'], prop: 'laptop', fame: 136, mind: 146,
  },
  {
    id: 'us_ai_danielhan', zh: '丹尼尔·韩', en: 'Daniel Han', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1997, activeYear: 2024,
    org: { zh: 'Unsloth AI · 旧金山', en: 'Unsloth AI · San Francisco' },
    role: { zh: 'Unsloth 联创 · 开源高效微调加速内核作者', en: 'Co-Founder · Unsloth AI' },
    wish: { zh: '手写 Triton 反向传播核，让开源微调速度翻倍、显存直降七成。', en: 'Hand-craft Triton kernels to make open LLM fine-tuning 2x faster with 70% less VRAM.' },
    talents: ['cuda_wizard', 'math_vision', 'patience'], prop: 'laptop', fame: 126, mind: 144,
  },
  {
    id: 'us_ai_sualeh', zh: '苏阿莱·阿西夫', en: 'Sualeh Asif', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 2000, activeYear: 2024,
    org: { zh: 'Cursor (Anysphere) · 旧金山', en: 'Cursor (Anysphere) · SF' },
    role: { zh: 'Cursor 联合创始人 · AI 编程系统核心', en: 'Co-Founder · Cursor (Anysphere)' },
    wish: { zh: '让代码补全与多文件重构快到与开发者思维同步。', en: 'Make code edits and multi-file refactors move at the speed of thought.' },
    talents: ['agent_orchestrator', 'math_vision', 'steady_hands'], prop: 'laptop', fame: 126, mind: 144,
  },
  {
    id: 'us_ai_amansanger', zh: '阿曼·桑格', en: 'Aman Sanger', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 2000, activeYear: 2024,
    org: { zh: 'Cursor (Anysphere) · 旧金山', en: 'Cursor (Anysphere) · SF' },
    role: { zh: 'Cursor 联合创始人 · 代码模型与交互核心', en: 'Co-Founder · Cursor (Anysphere)' },
    wish: { zh: '训练专为真实工程代码库定制的超快预测模型。', en: 'Train lightning-fast custom models tailored for real software repositories.' },
    talents: ['ai_architecture', 'agent_orchestrator', 'cuda_wizard'], prop: 'laptop', fame: 124, mind: 143,
  },
  {
    id: 'us_ai_arvid', zh: '阿尔维德·伦内马克', en: 'Arvid Lunnemark', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 2000, activeYear: 2024,
    org: { zh: 'Cursor (Anysphere) · 旧金山', en: 'Cursor (Anysphere) · SF' },
    role: { zh: 'Cursor 联合创始人 · AI 编辑器底层架构', en: 'Co-Founder · Cursor (Anysphere)' },
    wish: { zh: '打造零延迟、高可靠的人机结对编程引擎。', en: 'Engineer a zero-latency, rock-solid human-AI pair-programming engine.' },
    talents: ['architect_eye', 'agent_orchestrator', 'patience'], prop: 'laptop', fame: 122, mind: 142,
  },
  {
    id: 'us_ai_xingyaowang', zh: '王星耀', en: 'Xingyao Wang', gender: 'M', rarity: 'SR', track: 'industry',
    country: 'us', region: 'americas', continent: 'americas', birthYear: 1997, activeYear: 2024,
    org: { zh: 'All Hands AI / OpenHands', en: 'All Hands AI / OpenHands' },
    role: { zh: 'OpenHands 开源自主软件工程智能体核心作者', en: 'Co-Founder & Core Author · OpenHands' },
    wish: { zh: '让开源自主编码智能体在 SWE-bench 真实仓库中解决工程难题。', en: 'Empower open autonomous coding agents to solve real-world software engineering.' },
    talents: ['agent_orchestrator', 'experiment_design', 'patience'], prop: 'laptop', fame: 124, mind: 143,
  },
];

// ==================== 4. REAL-COMPANY-ALIGNED CN & US AI INDUSTRY ROSTER EXPANSION (TO REACH EXACTLY 500, STRICTLY SR / SSR ONLY) ====================

const CN_AI_COMPANIES: BiText[] = [
  { zh: 'DeepSeek · 杭州', en: 'DeepSeek · Hangzhou' },
  { zh: '阿里巴巴 Qwen · 杭州', en: 'Alibaba Qwen · Hangzhou' },
  { zh: '月之暗面 Moonshot AI · 北京', en: 'Moonshot AI · Beijing' },
  { zh: '智谱 AI (GLM) · 北京', en: 'Zhipu AI (GLM) · Beijing' },
  { zh: 'MiniMax · 上海', en: 'MiniMax · Shanghai' },
  { zh: '阶跃星辰 StepFun · 上海', en: 'StepFun · Shanghai' },
  { zh: '字节跳动 Seed · 北京/上海', en: 'ByteDance Seed' },
  { zh: '腾讯混元 · 深圳', en: 'Tencent Hunyuan · Shenzhen' },
  { zh: '百度文心 · 北京', en: 'Baidu ERNIE · Beijing' },
  { zh: '面壁智能 ModelBest · 北京', en: 'ModelBest · Beijing' },
  { zh: '零一万物 01.AI · 北京', en: '01.AI · Beijing' },
  { zh: '百川智能 · 北京', en: 'Baichuan AI · Beijing' },
  { zh: '宇树科技 Unitree · 杭州', en: 'Unitree Robotics · Hangzhou' },
  { zh: '智元机器人 AgiBot · 上海', en: 'AgiBot · Shanghai' },
  { zh: '银河通用 Galbot · 北京', en: 'Galbot · Beijing' },
  { zh: '上海 AI Lab (InternLM)', en: 'Shanghai AI Lab (InternLM)' },
  { zh: '硅基流动 SiliconFlow · 北京', en: 'SiliconFlow · Beijing' },
  { zh: '生数科技 Vidu · 北京', en: 'Shengshu Vidu · Beijing' },
  { zh: '可灵 AI (快手) · 北京', en: 'Kling AI (Kuaishou) · Beijing' },
  { zh: '寒武纪 / 智算芯片 · 北京', en: 'Cambricon / AI Silicon' },
];

const US_AI_COMPANIES: BiText[] = [
  { zh: 'OpenAI · 旧金山', en: 'OpenAI · San Francisco' },
  { zh: 'Anthropic · 旧金山', en: 'Anthropic · San Francisco' },
  { zh: 'Google DeepMind · 山景城', en: 'Google DeepMind · Mountain View' },
  { zh: 'NVIDIA Research · 圣克拉拉', en: 'NVIDIA Research · Santa Clara' },
  { zh: 'Meta AI (FAIR/GenAI) · 门洛帕克', en: 'Meta AI · Menlo Park' },
  { zh: 'xAI · 帕洛阿尔托', en: 'xAI · Palo Alto' },
  { zh: 'Cursor (Anysphere) · 旧金山', en: 'Cursor (Anysphere) · SF' },
  { zh: 'Perplexity · 旧金山', en: 'Perplexity · San Francisco' },
  { zh: 'Hugging Face · 纽约', en: 'Hugging Face · New York' },
  { zh: 'Scale AI · 旧金山', en: 'Scale AI · San Francisco' },
  { zh: 'Together AI · 旧金山', en: 'Together AI · San Francisco' },
  { zh: 'Fireworks AI · 红木城', en: 'Fireworks AI · Redwood City' },
  { zh: 'World Labs · 旧金山', en: 'World Labs · San Francisco' },
  { zh: 'Physical Intelligence · 旧金山', en: 'Physical Intelligence · SF' },
  { zh: 'Thinking Machines Lab · 旧金山', en: 'Thinking Machines Lab · SF' },
  { zh: 'SSI · 帕洛阿尔托', en: 'SSI · Palo Alto' },
  { zh: 'Runway / 视频生成 · 纽约', en: 'Runway · New York' },
  { zh: 'Midjourney · 旧金山', en: 'Midjourney · San Francisco' },
  { zh: 'Databricks Mosaic · 旧金山', en: 'Databricks Mosaic · SF' },
  { zh: 'Figure AI / 人形机器人 · 圣何塞', en: 'Figure AI · San Jose' },
];

const CORE_AI_TRACKS: { role: BiText; talent: string; prop: string; wish: BiText }[] = [
  {
    role: { zh: '大模型预训练核心架构师', en: 'Staff LLM Pre-training Architect' },
    talent: 'scaling_vision', prop: 'laptop',
    wish: { zh: '愿万卡预训练 Loss 曲线一路平滑收敛，见证下一次智能涌现。', en: 'May the mega-cluster loss curve drop smoothly into the next emergent leap.' },
  },
  {
    role: { zh: '强化学习与深度推理研究员', en: 'Staff RL & Reasoning Researcher' },
    talent: 'ai_architecture', prop: 'laptop',
    wish: { zh: '用可验证奖励训练出在数学与代码上自我纠错的推理模型。', en: 'Train reasoning models with verifiable rewards that self-correct effortlessly.' },
  },
  {
    role: { zh: 'CUDA / Triton 推理算子专家', en: 'Principal CUDA & Kernel Engineer' },
    talent: 'cuda_wizard', prop: 'laptop',
    wish: { zh: '将显存带宽与张量核心榨干到物理极限，把首字延迟压到毫秒级。', en: 'Saturate tensor cores and HBM bandwidth for sub-50ms time-to-first-token.' },
  },
  {
    role: { zh: '多模态与视频世界模型研究员', en: 'Multimodal & World Model Researcher' },
    talent: 'multimodal_craft', prop: 'palette',
    wish: { zh: '让统一多模态架构理解真实物理世界的每一帧光影与运动。', en: 'Teach unified multimodal models the true physics of light and motion.' },
  },
  {
    role: { zh: '自主编程与 AI Agent 架构师', en: 'Autonomous Coding Agent Architect' },
    talent: 'agent_orchestrator', prop: 'laptop',
    wish: { zh: '构建能自主规划、调试并交付生产级代码的开源软件智能体。', en: 'Build autonomous software agents that plan, debug, and ship clean production code.' },
  },
  {
    role: { zh: '具身智能与 VLA 策略研究员', en: 'Embodied AI & VLA Policy Lead' },
    talent: 'embodied_control', prop: 'tool',
    wish: { zh: '打通视觉感知与灵巧手控制，让人形机器人走出实验室。', en: 'Bridge vision-language policies and dexterous hands so robots thrive in real homes.' },
  },
  {
    role: { zh: 'AI 安全对齐与可解释性科学家', en: 'AI Alignment & Interpretability Lead' },
    talent: 'ai_alignment', prop: 'book',
    wish: { zh: '看清神经元背后的概念表征，为前沿智能守住诚实与安全底线。', en: 'Map internal concepts and safeguard honesty as models scale.' },
  },
  {
    role: { zh: '万卡智算集群与通信系统专家', en: 'AI Supercluster Systems Architect' },
    talent: 'cluster_tamer', prop: 'tool',
    wish: { zh: '实现万卡级零故障弹性容错训练，把有效算力利用率推向巅峰。', en: 'Keep tens of thousands of GPUs humming with fault-tolerant zero-bubble parallelism.' },
  },
  {
    role: { zh: '合成数据与高质量语料负责人', en: 'Frontier Data & Synthesis Lead' },
    talent: 'experiment_design', prop: 'laptop',
    wish: { zh: '提炼高信息密度推理语料，让小参数模型释放越级智慧。', en: 'Distill textbook-grade synthetic data so compact models rival giants.' },
  },
  {
    role: { zh: 'AI4Science 生命与材料科学家', en: 'AI4Science Molecular Researcher' },
    talent: 'experiment_design', prop: 'flask',
    wish: { zh: '用生成式模型加速新药分子与下一代清洁能源材料的发现。', en: 'Accelerate novel therapeutics and clean-energy materials with generative AI.' },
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
  { zh: '宇航', en: 'Yuhang' }, { zh: '思远', en: 'Siyuan' }, { zh: '启明', en: 'Qiming' }, { zh: '博闻', en: 'Bowen' },
  { zh: '子轩', en: 'Zixuan' }, { zh: '泽宇', en: 'Zeyu' }, { zh: '铭轩', en: 'Mingxuan' }, { zh: '致远', en: 'Zhiyuan' },
  { zh: '嘉诚', en: 'Jiacheng' }, { zh: '昊天', en: 'Haotian' }, { zh: '逸飞', en: 'Yifei' }, { zh: '景深', en: 'Jingshen' },
  { zh: '知行', en: 'Zhixing' }, { zh: '云起', en: 'Yunqi' }, { zh: '星河', en: 'Xinghe' }, { zh: '奕辰', en: 'Yichen' },
  { zh: '明哲', en: 'Mingzhe' }, { zh: '锐进', en: 'Ruijin' }, { zh: '清扬', en: 'Qingyang' }, { zh: '天翊', en: 'Tianyi' },
  { zh: '文昊', en: 'Wenhao' }, { zh: '浩宇', en: 'Haoyu' }, { zh: '峻熙', en: 'Junxi' }, { zh: '哲瀚', en: 'Zhehan' },
];

const CN_GIVEN_F: BiText[] = [
  { zh: '若琳', en: 'Ruolin' }, { zh: '思琪', en: 'Siqi' }, { zh: '佳宁', en: 'Jianing' }, { zh: '语嫣', en: 'Yuyan' },
  { zh: '清禾', en: 'Qinghe' }, { zh: '婉清', en: 'Wanqing' }, { zh: '星瑶', en: 'Xingyao' }, { zh: '可欣', en: 'Kexin' },
  { zh: '知微', en: 'Zhiwei' }, { zh: '书瑶', en: 'Shuyao' }, { zh: '婧琪', en: 'Jingqi' }, { zh: '沐晴', en: 'Muqing' },
  { zh: '欣妍', en: 'Xinyan' }, { zh: '安琪', en: 'Anqi' }, { zh: '云溪', en: 'Yunxi' }, { zh: '明月', en: 'Mingyue' },
  { zh: '诗涵', en: 'Shihan' }, { zh: '若曦', en: 'Ruoxi' }, { zh: '静怡', en: 'Jingyi' }, { zh: '羽彤', en: 'Yutong' },
];

const US_FIRST_M: BiText[] = [
  { zh: '伊桑', en: 'Ethan' }, { zh: '利亚姆', en: 'Liam' }, { zh: '诺亚', en: 'Noah' }, { zh: '卢卡斯', en: 'Lucas' },
  { zh: '凯文', en: 'Kevin' }, { zh: '丹尼尔', en: 'Daniel' }, { zh: '瑞安', en: 'Ryan' }, { zh: '内森', en: 'Nathan' },
  { zh: '戴维', en: 'David' }, { zh: '埃里克', en: 'Eric' }, { zh: '艾登', en: 'Aiden' }, { zh: '迪伦', en: 'Dylan' },
  { zh: '欧文', en: 'Owen' }, { zh: '阿琼', en: 'Arjun' }, { zh: '罗汉', en: 'Rohan' }, { zh: '凯尔', en: 'Kyle' },
  { zh: '加布里埃尔', en: 'Gabriel' }, { zh: '亚伦', en: 'Aaron' }, { zh: '科尔', en: 'Cole' }, { zh: '马克斯', en: 'Max' },
  { zh: '塞巴斯蒂安', en: 'Sebastian' }, { zh: '朱利安', en: 'Julian' }, { zh: '卡莱布', en: 'Caleb' }, { zh: '艾萨克', en: 'Isaac' },
];

const US_FIRST_F: BiText[] = [
  { zh: '玛雅', en: 'Maya' }, { zh: '克洛伊', en: 'Chloe' }, { zh: '格蕾丝', en: 'Grace' }, { zh: '索菲亚', en: 'Sophia' },
  { zh: '汉娜', en: 'Hannah' }, { zh: '奥利维亚', en: 'Olivia' }, { zh: '瑞秋', en: 'Rachel' }, { zh: '艾米丽', en: 'Emily' },
  { zh: '克莱尔', en: 'Claire' }, { zh: '娜塔莉', en: 'Natalie' }, { zh: '普里亚', en: 'Priya' }, { zh: '佐伊', en: 'Zoe' },
  { zh: '艾娃', en: 'Ava' }, { zh: '劳伦', en: 'Lauren' }, { zh: '艾琳', en: 'Erin' }, { zh: '伊莎贝尔', en: 'Isabel' },
  { zh: '艾琳娜', en: 'Elena' }, { zh: '奥黛丽', en: 'Audrey' }, { zh: '萨曼莎', en: 'Samantha' }, { zh: '维多利亚', en: 'Victoria' },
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

function hydrateSeed(seed: RealAiSeed, idx: number, isPublicFigure = true): AiLegendDef {
  const rng = new PRNG(0x2026a100 + idx * 7919);
  const ageYears = Math.max(22, seed.activeYear - seed.birthYear);
  const drawnAgeMonths = ageYears * 12 + rng.int(0, 11);
  const lifespanMonths = Math.max(ageYears + 30, rng.int(82, 98)) * 12 + rng.int(0, 11);
  // Stride 3,917,311 keeps all 800 AI NOs cleanly inside [96.5B, 99.64B] < 100B
  const no = 96_500_000_000 + idx * 3_917_311 + rng.int(1000, 99999);

  const stats: Record<StatKey, number> = {
    body: rng.int(58, 92),
    mind: seed.mind,
    joy: rng.int(68, 116),
    fame: seed.fame,
    luck: rng.int(74, 128),
    looks: rng.int(62, 110),
  };

  const trackBadgeZh = seed.track === 'academic' ? 'AI学术圈' : 'AI产业界';
  const trackBadgeEn = seed.track === 'academic' ? 'AI Research' : 'AI Industry';

  return {
    id: seed.id,
    no,
    rarity: seed.rarity,
    name: { zh: seed.zh, en: seed.en },
    birthYear: seed.birthYear,
    drawnAgeMonths,
    lifespanMonths,
    region: seed.region,
    era: 'modern',
    polity: {
      zh: `${trackBadgeZh} · ${seed.org.zh}`,
      en: `${trackBadgeEn} · ${seed.org.en}`,
    },
    gender: seed.gender,
    job: seed.role,
    wish: seed.wish,
    stats,
    talents: seed.talents,
    continent: seed.continent,
    prop: seed.prop,
    aiCountry: seed.country,
    aiTrack: seed.track,
    aiActiveYear: seed.activeYear,
    isPublicFigure,
    paperHighlight: seed.paperHighlight,
  };
}

function buildExpanded800AiPool(): AiLegendDef[] {
  // 1. Existing 134 real named seeds (60 Academic UR/SSR + 74 Industry UR/SSR/SR)
  const list: AiLegendDef[] = REAL_AI_SEEDS.map((s, idx) => hydrateSeed(s, idx, true));
  const usedNamesEn = new Set(list.map((p) => p.name.en));
  const usedNamesZh = new Set(list.map((p) => p.name.zh));

  // 2. +300 AI Academic Circle First-Authors (150 China + 150 US, all >=700 cites, strictly UR / SSR ONLY)
  //    Brings Academic Circle to 60 + 300 = 360 people (166 China, 185 US, 9 Europe/Japan)
  const academic300 = build300AcademicExpansion(usedNamesEn, usedNamesZh);
  for (const ac of academic300) {
    const seed: RealAiSeed = {
      id: ac.id,
      zh: ac.zh,
      en: ac.en,
      gender: ac.gender,
      rarity: ac.rarity,
      track: 'academic',
      country: ac.country,
      region: ac.region,
      continent: ac.continent,
      birthYear: ac.birthYear,
      activeYear: ac.activeYear,
      org: ac.org,
      role: ac.role,
      wish: ac.wish,
      talents: ac.talents,
      prop: ac.prop,
      fame: ac.fame,
      mind: ac.mind,
      paperHighlight: ac.paperHighlight,
    };
    list.push(hydrateSeed(seed, list.length, ac.isPublicFigure));
  }

  // 3. Preserve all 366 real-company-aligned CN & US AI industry engineers (440 industry total)
  //    Grand total AI Practitioners = 360 Academic + 440 Industry = EXACTLY 800 (strictly UR / SSR / SR ONLY)
  const targetTotal = 800;
  const toGenerate = Math.max(0, targetTotal - list.length);

  for (let i = 0; i < toGenerate; i++) {
    const isCn = i % 2 === 0;
    const rng = new PRNG((isCn ? 0x51a05001 : 0x62b05001) + i * 2654435761);
    const gender: 'M' | 'F' = rng.next() < 0.65 ? 'M' : 'F';
    const activeYear = 2022 + (i % 5); // 2022..2026
    const birthYear = activeYear - rng.int(23, 44);

    let nameZh = '';
    let nameEn = '';
    for (let attempt = 0; attempt < 40; attempt++) {
      if (isCn) {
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
      if (!usedNamesEn.has(nameEn) && !usedNamesZh.has(nameZh)) break;
    }
    usedNamesEn.add(nameEn);
    usedNamesZh.add(nameZh);

    const org = isCn
      ? CN_AI_COMPANIES[Math.floor(i / 2) % CN_AI_COMPANIES.length]
      : US_AI_COMPANIES[Math.floor(i / 2) % US_AI_COMPANIES.length];
    const spec = CORE_AI_TRACKS[i % CORE_AI_TRACKS.length];

    // Industry cohort strictly within top 3 levels ONLY (UR / SSR / SR):
    // ~20% SSR (Principal Scientists / Core Leads), ~80% SR (Staff AI Engineers & OSS Maintainers)
    const rarity: 'SSR' | 'SR' = rng.next() < 0.2 ? 'SSR' : 'SR';
    const mind = rarity === 'SSR' ? rng.int(138, 154) : rng.int(118, 137);
    const fame = rarity === 'SSR' ? rng.int(124, 148) : rng.int(98, 126);

    const extraTalents = ['ai_architecture', 'patience', 'mental_math', 'eidetic', 'experiment_design'];
    const t2 = rng.pick(extraTalents.filter((t) => t !== spec.talent));
    const talents = rarity === 'SSR' ? [spec.talent, t2, 'scaling_vision'] : [spec.talent, t2];

    const seed: RealAiSeed = {
      id: `${isCn ? 'cn' : 'us'}_ai_ext_${String(i + 1).padStart(3, '0')}`,
      zh: nameZh,
      en: nameEn,
      gender,
      rarity,
      track: 'industry',
      country: isCn ? 'cn' : 'us',
      region: isCn ? 'china' : 'americas',
      continent: isCn ? 'asia' : 'americas',
      birthYear,
      activeYear,
      org,
      role: spec.role,
      wish: spec.wish,
      talents,
      prop: spec.prop,
      fame,
      mind,
    };

    list.push(hydrateSeed(seed, list.length, false));
  }

  return list;
}

/** Complete AI Practitioners superset: EXACTLY 800 people (360 Academic UR/SSR + 440 Industry UR/SSR/SR) */
export const ALL_AI_PEOPLE: AiLegendDef[] = buildExpanded800AiPool();

/** Academic Circle subset (360 First-Authors with >=700 citations, 166 CN + 185 US + 9 EU/JP, UR / SSR ONLY) */
export const ACADEMIC_AI_PEOPLE: AiLegendDef[] = ALL_AI_PEOPLE.filter((p) => p.aiTrack === 'academic');

/** Regional convenience slices */
export const CHINA_AI_PEOPLE: AiLegendDef[] = ALL_AI_PEOPLE.filter((p) => p.aiCountry === 'cn');
export const US_AI_PEOPLE: AiLegendDef[] = ALL_AI_PEOPLE.filter((p) => p.aiCountry === 'us');
