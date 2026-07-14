
## 概览

紫微命理分析系统是一套基于紫微斗数命盘的现代化 Web 工具。项目把传统紫微斗数知识、真太阳时校正、结构化知识库和多模型 AI 能力整合到一个可自部署的 Web 应用中。

它不只是展示命盘，而是围绕“看得懂、用得上、方便分享”这三件事，提供个人命盘、年度运势、人生 K 线、双人合盘、分享卡片和 PDF 报告等完整分析体验。

这里的“AI 结合命理知识”不是让模型直接凭空判断，而是分成三层：

1. **命盘事实层**：根据出生信息生成可复核的紫微斗数盘面数据。
2. **命理依据层**：从项目内置知识库检索与当前命盘相关的星曜、宫位、四化、格局和运限分析原则。
3. **表达生成层**：把命盘事实和知识库依据交给 AI，让 AI 负责整理、解释和转写成普通用户能读懂的报告。

## 推算链路

系统的完整分析流程如下：

1. 用户输入阳历出生年月日、时辰、性别和出生地。
2. `app/src/lib/true-solar-time.ts` 根据出生地经度和均时差进行真太阳时校正，尽量还原实际命理时点。
3. `app/src/lib/astro.ts` 调用 `iztro` 生成紫微斗数命盘，得到十二宫、主星、辅星、四化、大限和流年等基础数据。
4. `app/src/knowledge-db/retrieval/context.ts` 根据命盘中的星曜、宫位、四化、格局和任务类型，检索本地结构化知识条目。
5. `app/src/lib/llm.ts` 将命盘事实、知识库上下文和输出要求发送给兼容 OpenAI 格式的模型接口。
6. AI 返回报告正文，前端展示结果，并支持生成分享卡片或 PDF 下载。

也就是说，AI 负责“解释与表达”，不负责凭空生成排盘事实。

## 推算依据与数据来源

### 排盘依据

命盘排盘使用开源库 `iztro`，当前项目配置见 `app/src/lib/astro.ts`：

- 年分界：正月初一，`yearDivide: normal`
- 运限分界：正月初一，`horoscopeDivide: normal`
- 子初换日：23:00 换日，`dayDivide: forward`
- 小限分界：自然年，`ageDivide: normal`
- 安星法：中州派，`algorithm: zhongzhou`

十二宫、星曜、四化、大限、流年等盘面基础结果主要来自 `iztro` 的排盘算法，而不是 AI 自行编造。

### 真太阳时依据

真太阳时校正逻辑位于 `app/src/lib/true-solar-time.ts`，出生地数据位于 `app/src/lib/birthplace-data.json`。

系统会先根据用户输入的出生地匹配本地城市/地区经纬度数据，再按下面两部分修正出生时点：

- 经度差修正：以东经 120 度作为北京时间基准，每 1 度约折算 4 分钟。
- 均时差修正：按日期计算太阳视运动造成的时间差。

校正后的时间会重新映射到紫微斗数时辰，再进入 `iztro` 排盘。若没有匹配到出生地，或用户关闭真太阳时，系统会使用原始输入时辰。

### 本地命理知识库

知识库不是临时联网抓来的，也不是模型记忆里的黑箱内容，而是随项目代码一起交付的本地 TypeScript 数据：

- `app/src/knowledge/`：较轻量的静态知识，例如星曜、宫位、四化基础解释。
- `app/src/knowledge-db/entries/`：结构化 guidance 条目，按原则、星曜、宫位、四化、组合、年度运势、合盘、人生 K 线等主题拆分。
- `app/src/knowledge-db/schema.ts`：每条知识的结构定义，包括适用任务、适用对象、主题、优先级、来源引用、来源等级、置信度和审核状态。
- `app/src/knowledge-db/sources.ts`：知识来源目录，记录项目原则、经典书目、现代讲义、交叉校验资料和作者整理说明。

结构化知识条目不是原文搬运，而是基于公开书目、常见紫微斗数口径和项目分析原则重新整理成“分析导向”。它用于提醒 AI 应关注什么、避免什么，而不是替代排盘算法。

### 书目与交叉校验来源

项目内的 `sources.ts` 记录了知识库参考来源，包括：

- 《紫微斗数全书》：作为传统体系、安星、宫位、四化、格局等基础框架参考。
- 陆斌兆、王亭之相关紫微斗数讲义：作为星曜性质、组合细节、宫位判断和中州派口径参考。
- 《紫微斗数精成》等现代整理资料：用于交叉校验常见组合和白话表达方向。
- 紫微斗数在线学习资料：用于辅助确认现代术语解释方向。
- 项目自定义分析原则：强调以命盘事实为骨架，三合星情打底，四化动态校正，本命、大限、流年分层，吉凶并陈，避免绝对断事。

这些来源主要用于建立本地知识库的解释框架。项目不会在报告里声称结论具备科学预测能力，也不会把命理建议包装成确定性判断。

### 可选联网搜索

默认分析依据是本地排盘结果和本地知识库。如果用户在设置中开启联网搜索，Kimi 可使用模型原生搜索能力，其他模型可配合 Tavily API Key 做补充检索。

联网搜索属于可选增强，不是本地知识库的默认来源。

## 为什么相对可信

项目的可信度来自“可拆解、可复核、可追溯”，而不是来自 AI 的语气：

- 排盘结果由固定算法生成，同一输入在同一配置下应得到稳定命盘。
- 真太阳时校正有明确公式和本地经纬度数据。
- 知识库在代码中可查看，可追踪到来源目录、来源等级、置信度和审核状态。
- AI 只在既有盘面和知识上下文上做组织表达，系统提示会要求它避免绝对化、恐吓式和无依据判断。
- 报告会保留命理的参考属性，不把传统术数解释伪装成科学结论。

命理结果仅供参考，不作为医疗、法律、投资或人生重大决策的唯一依据。

## 功能特性

- **精准排盘** - 基于 `iztro`，支持完整十二宫配置、传统安星逻辑和真太阳时校正
- **AI 命盘解读** - 基于命盘事实和本地知识库生成结构化命盘分析，支持多模型接入
- **年度运势** - 结合限流叠宫、年度四化与月度趋势，呈现阶段性变化
- **双人合盘** - 支持四化互飞、关系匹配与互动分析
- **人生 K 线** - 以可视化方式展示长期运势走势
- **分享卡片** - 一键生成适合传播的命格金句卡
- **PDF 下载** - 命盘解读、年度运势、人生 K 线和双人合盘均支持导出

## 技术栈

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Zustand
- ECharts / Recharts
- html2canvas / jsPDF
- `iztro`
- OpenAI-compatible LLM API

## 快速开始

```bash
git clone https://github.com/ruijayfeng/ziwei.git
cd ziwei/app
npm install
npm run dev
```

开发服务器启动后，在浏览器打开终端输出的本地地址即可。

## 常用命令

```bash
cd app
npm run dev
npm run build
npm run test
npm run lint
```

## 部署

### Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/ruijayfeng/ziwei&project-name=ziwei&root-directory=app)

点击仓库部署按钮或手动导入项目时，将 **Root Directory** 设置为 `app`。

### Cloudflare Pages

[![Deploy to Cloudflare Pages](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/ruijayfeng/ziwei)

- Framework preset: `Vite`
- Root directory: `app`
- Build command: `npm run build`
- Build output directory: `dist`

## 配置

在应用内打开设置，即可配置 LLM API。

支持接入 OpenAI-compatible 接口，也可配置以下服务：

| 服务商 | 地址 |
| --- | --- |
| Kimi | https://platform.moonshot.cn/ |
| Gemini | https://ai.google.dev/ |
| Claude | https://console.anthropic.com/ |
| DeepSeek | https://platform.deepseek.com/ |

API Key 保存在本地浏览器环境中，项目本身不提供云端后端。

## 项目结构

```text
app/
├── src/
│   ├── components/     # 业务组件
│   │   ├── chart/      # 命盘展示
│   │   ├── kline/      # 人生 K 线
│   │   ├── fortune/    # 年度运势
│   │   ├── match/      # 双人合盘
│   │   └── share/      # 分享卡片
│   ├── lib/            # 排盘、时间、AI、PDF 等领域工具
│   ├── knowledge/      # 紫微斗数静态知识
│   ├── knowledge-db/   # 结构化检索知识库
│   └── stores/         # 状态管理
└── package.json
```

## 截图

### 信息填写
<img width="1920" height="911" alt="信息填写页面" src="https://github.com/user-attachments/assets/7e7cce4f-11bd-4cbd-beee-7e6fc0c1280a" />

### 命盘展示
<img width="1920" height="911" alt="命盘展示" src="https://github.com/user-attachments/assets/756c0de6-e31c-4166-913e-c2d0afd1cf15" />

### 解读结果
<img width="1920" height="911" alt="解读结果" src="https://github.com/user-attachments/assets/3f151263-587d-4fdc-8017-e9eabdf6b47f" />

### 年度运势
<img width="1646" height="1990" alt="年度运势" src="https://github.com/user-attachments/assets/a79ba231-2e8f-4b08-a510-7eb456e40cbc" />

### 人生 K 线
<img width="1920" height="911" alt="人生 K 线" src="https://github.com/user-attachments/assets/09b64812-d247-4189-912b-0abea6051881" />

### 双人合盘
<img width="1920" height="911" alt="双人合盘" src="https://github.com/user-attachments/assets/88407e8a-7a7b-4be4-ba5d-20eaaddcd996" />

### 分享卡片
<img width="1920" height="911" alt="分享卡片" src="https://github.com/user-attachments/assets/921faecb-a35f-4386-85bf-89abf03f69d9" />

## 开源协议

GPLv3 License

## 维护者

本项目的产品表达、文案口径和个人 IP 统一归属于 **Jason Wang**。

## 致谢

- [iztro](https://github.com/SylarLong/iztro)
- [lifekline](https://github.com/AICryptoHK/lifekline)
- [ClaudeCode 镜像站](https://www.aicodemirror.com/register?invitecode=R2A5HD)

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=ruijayfeng/ziwei&type=Date)](https://star-history.com/#ruijayfeng/ziwei&Date)
