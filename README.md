# Echoes of 100B · 尘星千亿

> 抽取人类历史上存在过的千亿分之一个体，在旧石器时代至当代 AI 浪潮的文明星河中收集尘星回响。  
> A 100% client-side collectible gacha card game spanning 100 billion humans across history—deeply integrated with a curated real-human AI practitioner database.

🌐 **在线试玩（GitHub Pages）**：https://zgh332358.github.io/Echoes-of-100B/  
📋 **大版本更新日志**：查看 [CHANGELOG.md](./CHANGELOG.md)

---

## ✨ v2.0 核心特色

- **100% 纯前端零后端**：基于历史累积人口统计模型（1000 亿时间轴）、确定性 PRNG 与浏览器本地存储运行，开箱即玩。
- **535 位 100% 实名 AI 从业者数据库（零虚构）**：
  - 独立于历史凡人程序化生成引擎，采用纯实名数据库驱动：**AI 学术圈 315 人**（仅 `UR / SSR` 两档）+ **AI 产业界核心 220 人**（仅 `UR / SSR / SR` 三档）。
  - 取消独立 AI 专题包概率，所有 AI 从业者按地域、时代与大洲规则**深度自然融入**基础包、现代包、中国/美洲/法国/日本包、天才包、黄金包与传奇包系，史前/中世纪等历史专包严守世界观零穿帮。
- **精准 3 分钟核心节奏闭环**：
  - 渐进升级曲线、收敛型等级宝箱与 3 格特惠市场货架协同校准，杜绝奖励无限溢出与新手卡级死局，单局爽感与收尾恰到好处。
- **Lv 20 「✨ 自定义卡面工坊」**：
  - 达到 Lv 20 解锁专属卡面铸造机会（每升 10 级再 +1 次）；支持 `UR / SSR / SR / R / N` 五档稀有度实时切换、全部卡牌字段与六维属性/天赋自由定制，提供实时 3D 卡面预览与全屏过场铸造。
- **物理级抽卡与 3D 卡牌演出**：
  - 立体鼓胀箔纸卡包 + 二段物理撕包演出（顶条撕飞 + 稀有度光束喷涌）。
  - 60fps 弹簧阻尼 3D 视差倾斜、卡背翻面、全息流光、`SR / SSR / UR` 全屏专属过场动画、2×5 十连抽舞台与程序化 `84×44` 等距像素场景画。
- **全局防重抽 & 移动端全适配**：
  - 跨单抽/多卡/十连的全局防重复上下文，深度适配手机端窄屏触控与横滑卡包托盘。
- **无服务端离线分享**：
  - 支持 125-bit Base32 分享码与 2D 矩阵条码 PNG 卡图离线生成与扫码还原。

---

## 🚀 本地运行与构建

```bash
# 安装依赖
npm install

# 启动本地开发服务器
npm run dev

# 类型检查 + 生产构建 + 同步双模式 Pages 产物
npm run build
```

---

## 🌐 GitHub Pages 部署

本仓库支持 **GitHub Actions**（`.github/workflows/deploy.yml`）与 **`main / (root)` 分支直出** 双模式部署。每次执行 `npm run build` 后会自动同步 `dist/index.html` 与根目录 `index.html` + `assets/`，推送至 `main` 分支即可自动上线。
