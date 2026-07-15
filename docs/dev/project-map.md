# 项目结构地图

> 层级：L2  
> 父级文档：`AGENTS.md`  
> 维护者与个人 IP：Jason Wang

## 项目目的

本文件帮助后续维护者快速理解项目结构、数据流和关键模块。

## 应用形态

应用位于 `app/`，使用 Vite、React 19、TypeScript、Tailwind CSS、Zustand、Vitest、ESLint、`iztro`、Recharts/ECharts、html2canvas 和 jsPDF。

## 运行数据流

1. 用户填写出生年月日、时辰、性别和出生地。
2. 出生日期和出生地输入被规范化。
3. 真太阳时模块根据出生地坐标校正出生时点。
4. `iztro` 生成紫微斗数命盘。
5. Zustand 保存命盘、设置和报告缓存。
6. 页面渲染命盘、年度运势、双人合盘、人生 K 线和分享卡片。
7. 知识库检索为 AI 提供结构化命理上下文。
8. PDF 导出器将报告或图表转成可下载文件。

## 目录说明

```text
app/src/components/       React 业务组件
app/src/components/ui/    基础 UI 组件
app/src/lib/              日期、排盘、真太阳时、AI、PDF 等工具
app/src/stores/           Zustand 状态
app/src/knowledge-db/     结构化知识库和检索流程
app/src/knowledge/        静态紫微斗数知识
app/tests/                测试文件
docs/dev/                 开发记忆文档
docs/plans/               产品设计文档
```

## 关键文件

- `app/src/components/BirthForm.tsx`：出生信息录入、出生地和真太阳时入口。
- `app/src/components/chart/ChartDisplay.tsx`：命盘展示。
- `app/src/components/chart/AstrolabeWheel.tsx`：中央星盘 SVG 展示，只消费命盘数据，不参与排盘计算。
- `app/src/components/chart/astrolabeGeometry.ts`：中央星盘十二地支的固定角度映射。
- `app/src/components/AIInterpretation.tsx`：本命盘 AI 解读。
- `app/src/components/fortune/YearlyFortune.tsx`：年度运势。
- `app/src/components/kline/LifeKLine.tsx`：人生 K 线。
- `app/src/components/match/MatchAnalysis.tsx`：双人合盘。
- `app/src/lib/export-pdf.ts`：PDF 导出。
- `app/src/lib/true-solar-time.ts`：真太阳时与出生地匹配。
- `app/src/lib/astro.ts`：排盘相关辅助逻辑。
- `app/src/knowledge-db/retrieval/retrieve.ts`：知识检索。

## 数据来源

- 紫微斗数排盘依赖 `iztro`。
- 出生地坐标数据来自本地 JSON。
- 命理知识来自 `src/knowledge/` 和 `src/knowledge-db/`。

## 边界规则

- 组件负责交互和展示。
- `src/lib/` 负责确定性计算和数据处理。
- `src/knowledge-db/` 负责 AI 上下文检索。
- 命理报告输出需要能够追溯到命盘结构和知识库依据。

[PROTOCOL] 当模块归属、数据流、关键文件或数据来源变化时，更新本文件。
