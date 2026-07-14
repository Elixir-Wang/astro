# 前端应用开发指南

> 层级：L2  
> 父级文档：`../AGENTS.md`  
> 维护者与个人 IP：Jason Wang

本目录包含紫微命理分析系统的 Vite React 前端应用。修改 `app/` 下文件前，请先了解本指南。

## 技术栈

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Zustand
- Vitest
- ESLint
- iztro
- html2canvas / jsPDF

## 常用命令

```powershell
npm run dev
npm run lint
npm run test
npm run build
```

定向测试示例：

```powershell
npm run test -- true-solar-time
npm run test -- retrieve
```

## 主要模块

- `src/main.tsx`：React 挂载入口。
- `src/App.tsx`：应用主结构和页面组织。
- `src/components/`：业务 UI 组件。
- `src/components/chart/`：紫微命盘展示。
- `src/components/fortune/`：年度运势。
- `src/components/kline/`：人生 K 线。
- `src/components/match/`：双人合盘。
- `src/components/share/`：分享卡片。
- `src/components/ui/`：基础 UI 组件。
- `src/lib/`：出生日期、排盘、真太阳时、LLM、PDF 导出等工具。
- `src/knowledge/`：静态命理知识。
- `src/knowledge-db/`：结构化知识库和检索。
- `src/stores/`：Zustand 状态边界。

## 改动规则

- UI 改动要保证非技术用户能顺畅完成录入、生成和下载。
- 真太阳时和出生地匹配不应要求用户手动填写经纬度，除非未来明确增加高级模式。
- 命理计算和数据转换优先放在 `src/lib/`，不要塞进组件。
- AI 提示词应尽量基于命盘数据和知识库，避免空泛输出。
- PDF、分享卡片等导出功能需要同时关注可读性和视觉完整性。
- 重要行为变更需要更新相应文档。

## 验证建议

- 纯 UI 改动：运行 `npm run build`，必要时浏览器验收。
- 计算逻辑改动：运行对应 Vitest 文件和 `npm run test`。
- PDF/分享图改动：实际生成文件查看字号、裁切和分页。
- 构建或依赖改动：运行 `npm run build`。

[PROTOCOL] 当前端结构、关键模块、命令或验证方式变化时，更新本文件。
