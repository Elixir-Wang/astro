# 命盘视觉重构 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在取消左侧侧边栏的前提下，将现有命盘页改造成深蓝星空、紧凑宫位卡片和中央星盘视觉。

**Architecture:** 保留 `FunctionalAstrolabe`、`useChartStore`、`parsePalaces` 和现有 4×4 网格。新增纯展示组件 `AstrolabeWheel`，由 `ChartDisplay` 将命盘数据映射为 SVG 视觉；页面外壳和全局 CSS 只负责布局与主题，不改命理计算。

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, SVG, Vite, ESLint, Vitest。

---

### Task 1: 调整页面外壳和命盘占宽

**Files:**
- Modify: `app/src/App.tsx:43-228`
- Modify: `app/src/index.css:62-72`

- [ ] **Step 1: 保留顶部导航并移除任何左侧布局假设**

  保持现有 `header` 和桌面 `TABS`，让 `main` 直接成为全宽命盘容器；不新增 sidebar，不改 Tab 行为。

- [ ] **Step 2: 放宽主内容和命盘容器**

  将主内容容器调整为 `w-full max-w-[1720px]`，命盘展示区域使用全宽；AI 解读继续使用独立的较窄容器。

- [ ] **Step 3: 调整页面背景层次**

  将 body 基底改为深蓝黑，保留现有 `star-bg` 和 `aurora-bg`，降低整体紫色雾感，避免背景抢占宫位文字对比度。

- [ ] **Step 4: 运行构建检查外壳改动**

  Run: `cd app; npm run build`

  Expected: 构建成功，无 TypeScript 错误。

### Task 2: 重做宫位卡片视觉

**Files:**
- Modify: `app/src/components/chart/ChartDisplay.tsx:94-216`
- Modify: `app/src/index.css`

- [ ] **Step 1: 保留宫位数据字段和点击行为**

  不改变 `PalaceData`、`StarData`、`onClick` 和选中状态的接口，只调整 JSX 层级和 className。

- [ ] **Step 2: 调整宫位头部层级**

  左侧显示宫干支，右侧显示大限和宫名；命宫、身宫和普通宫位使用不同边框颜色。

- [ ] **Step 3: 提升主星和四化可读性**

  主星使用更大字号，四化继续使用禄、权、科、忌语义颜色，辅星和杂曜保持紧凑标签布局。

- [ ] **Step 4: 固定卡片底部信息**

  让长生十二神和博士十二神始终贴近卡片底部，避免星曜数量变化导致底部区域跳动。

- [ ] **Step 5: 运行 lint 检查组件改动**

  Run: `cd app; npm run lint`

  Expected: ESLint 通过。

### Task 3: 新增中央星盘视觉组件

**Files:**
- Create: `app/src/components/chart/AstrolabeWheel.tsx`
- Modify: `app/src/components/chart/ChartDisplay.tsx:220-354`
- Modify: `app/src/components/chart/index.ts`

- [ ] **Step 1: 定义中央星盘展示接口**

  使用如下接口，组件只接受已计算的命盘数据：

  ```ts
  interface AstrolabeWheelProps {
    palaces: Array<{
      branch: string
      name: string
      majorStars: Array<{ name: string }>
    }>
  }
  ```

- [ ] **Step 2: 建立 SVG 星盘图层**

  绘制同心圆、十二地支、低透明度放射线和金色星曜点；不引入新依赖。

- [ ] **Step 3: 将星曜数据映射到圆周位置**

  使用 `PALACE_POSITIONS` 的地支顺序计算十二个固定角度；每个宫位最多显示一个主星点，避免中央区域过度拥挤。

- [ ] **Step 4: 重构中央信息布局**

  中央区域采用标题、左右出生信息、中心 `AstrolabeWheel`、底部命主/身主/五行局四层结构；保留真太阳时校正和未匹配提示。

- [ ] **Step 5: 运行构建检查 SVG 和类型**

  Run: `cd app; npm run build`

  Expected: 构建成功，无 JSX/SVG 类型错误。

### Task 4: 响应式和视觉验收

**Files:**
- Modify: `app/src/components/chart/ChartDisplay.tsx`
- Modify: `app/src/index.css`

- [ ] **Step 1: 处理桌面端网格尺寸**

  在 1440px、1600px 和 1920px 宽度下保持 4 列结构，不产生横向滚动。

- [ ] **Step 2: 处理窄屏布局**

  在小于桌面断点时降低宫位字号和内边距，并允许命盘区域纵向滚动，不破坏顶部导航和移动端底部导航。

- [ ] **Step 3: 浏览器打开本地页面**

  Run: `cd app; npm run dev -- --host 127.0.0.1`

  使用浏览器检查命盘网格、中央星盘、宫位点击和导航切换。

- [ ] **Step 4: 运行完整验证**

  Run: `cd app; npm run lint; npm run test; npm run build`

  Expected: lint、测试和生产构建全部通过。

### Task 5: 同步项目文档

**Files:**
- Modify: `docs/dev/progress.md`
- Modify: `docs/dev/project-map.md`

- [ ] **Step 1: 记录命盘展示层改造状态**

  在进度文档中记录无侧栏命盘布局、中央星盘组件和已验证命令。

- [ ] **Step 2: 更新模块地图**

  将 `AstrolabeWheel.tsx` 加入命盘组件说明，说明它只负责展示，不参与排盘计算。
