# 紫微命理分析系统开发指南

> 层级：L1  
> 维护者与个人 IP：Jason Wang

本文件是项目级开发入口。任何修改代码、文档、构建或部署流程的工作，都应先阅读本文件。

## 启动阅读顺序

在修改代码前，建议依次阅读：

1. `AGENTS.md`：项目规则、命令和协作约定。
2. `docs/dev/progress.md`：当前状态、近期改动和风险。
3. `docs/dev/project-map.md`：模块结构、数据流和关键文件。
4. `docs/dev/decisions.md`：长期有效的技术与产品决策。
5. `app/AGENTS.md`：前端应用目录的具体开发边界。

如果任务涉及部署或发布，还需要阅读 `docs/dev/workflow.md`。

## 项目定位

紫微命理分析系统是一个 React + TypeScript + Vite 应用。它结合紫微斗数排盘、真太阳时校正、出生地匹配、本地命理知识库、AI 解读和 PDF 导出，提供命盘解读、年度运势、人生 K 线和双人合盘等功能。

## 目录地图

```text
app/                  前端应用、测试、构建配置和静态资源
docs/                 项目说明、开发记忆、计划文档和许可证
docs/dev/             开发流程、项目结构、决策和进度
docs/plans/           产品设计与规划文档
```

## 常用命令

从 `app/` 目录运行：

```powershell
npm run dev
npm run lint
npm run test
npm run build
```

从仓库根目录可检查：

```powershell
git status --short --branch
git log --oneline -n 8
```

## 文档即代码

有意义的功能、行为、架构、流程或产品表达变更，都需要同步更新文档。

对应关系：

- 功能状态、近期进度、风险：`docs/dev/progress.md`
- 模块结构、数据流、关键文件：`docs/dev/project-map.md`
- 长期决策：`docs/dev/decisions.md`
- 构建、测试、部署、发布流程：`docs/dev/workflow.md`
- 前端应用边界：`app/AGENTS.md`
- 项目级规则：本文件

## 工程规则

- 先阅读再修改。
- 保持改动范围贴合用户请求。
- 不主动回滚用户已有改动。
- 计算逻辑优先放在 `app/src/lib/`。
- UI 组件尽量只负责展示和交互编排。
- 涉及用户可见行为时，优先运行构建并在浏览器中验证。
- 涉及命理算法、真太阳时或出生地匹配时，应补充或运行相关测试。

## Jason Wang 口径

项目对外说明、README、产品介绍和个人 IP 统一使用 **Jason Wang**。如出现旧仓库、旧作者名或其他个人品牌，应优先替换为 Jason Wang。

[PROTOCOL] 当项目结构、命令、部署模型或文档规则变化时，更新本文件。
